const pending=new Map();
const cooldown=new Map();
const json=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8',...extra}});
function retrySeconds(r){const v=r.headers.get('Retry-After');return Math.max(60,Number(v)||Math.ceil((Date.parse(v)-Date.now())/1000)||0);}
async function upstream(url,provider){
 const until=cooldown.get(provider)||0;if(until>Date.now())return json({error:provider+' rate limit',retry_after:Math.ceil((until-Date.now())/1000)},429,{'Retry-After':String(Math.ceil((until-Date.now())/1000))});
 let r;try{r=await fetch(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(24000)});}catch{return json({error:provider+' connection failure'},502);}
 if(r.status===429){const s=retrySeconds(r);cooldown.set(provider,Date.now()+s*1000);return json({error:provider+' rate limit',retry_after:s},429,{'Retry-After':String(s)});}
 if(provider==='ADSBDB'&&r.status===404)return json({origin:null,destination:null});
 if(!r.ok)return json({error:provider+' HTTP '+r.status},502);
 let d;try{d=await r.json()}catch{return json({error:'Invalid upstream JSON'},502);}
 if(provider==='ADS-B.lol')return Array.isArray(d.ac)?json({...d,source:provider}):json({error:'Invalid aircraft response'},502);
 const a=d?.response?.flightroute;return json({origin:a?.origin?.iata_code??a?.origin?.icao_code??null,destination:a?.destination?.iata_code??a?.destination?.icao_code??null,origin_name:a?.origin?.name??null,destination_name:a?.destination?.name??null,airline:a?.airline?.name??null,airline_icao:a?.airline?.icao??null,airline_iata:a?.airline?.iata??null,source:provider,verified_live:false});
}
export default {async fetch(req,env,ctx){
 const origin=req.headers.get('Origin');const allowed=env.ALLOWED_ORIGIN||'https://adrvalente.github.io';
 const cors={'Access-Control-Allow-Origin':allowed,'Access-Control-Allow-Methods':'GET, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Expose-Headers':'Retry-After','Vary':'Origin'};
 const finish=r=>{const h=new Headers(r.headers);for(const [k,v] of Object.entries(cors))h.set(k,v);h.set('Cache-Control','no-store');return new Response(r.body,{status:r.status,headers:h});};
 if(origin&&origin!==allowed)return finish(json({error:'Origin not allowed'},403));
 if(req.method==='OPTIONS')return finish(new Response(null,{status:204}));
 if(req.method!=='GET')return finish(json({error:'Method not allowed'},405));
 const u=new URL(req.url),p=u.searchParams;let target,provider,key,ttl;
 if(u.pathname==='/health')return finish(json({ok:true,version:'1.3.4',mode:'cloud'}));
 if(u.pathname==='/aircraft'){
  const lat=Number(p.get('lat')),lon=Number(p.get('lon')),radius=Number(p.get('radius'));
  if(['lat','lon','radius'].some(k=>!p.get(k)?.trim())||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180||!Number.isInteger(radius)||radius<1||radius>54)return finish(json({error:'Invalid coordinates or radius'},400));
  const a=lat.toFixed(4),b=lon.toFixed(4);key=`aircraft/${a}/${b}/${radius}`;target=`https://api.adsb.lol/v2/point/${a}/${b}/${radius}`;provider='ADS-B.lol';ttl=30;
 }else if(u.pathname==='/route'){
  const c=(p.get('callsign')||'').trim().toUpperCase();if(!/^[A-Z0-9]{2,8}$/.test(c))return finish(json({error:'Invalid callsign'},400));
  key='route/'+c;target='https://api.adsbdb.com/v0/callsign/'+c;provider='ADSBDB';ttl=900;
 }else return finish(json({error:'Not found'},404));
 const cache=caches.default;const cacheKey=new Request(`${u.origin}/_cache/${key}`);
 const hit=await cache.match(cacheKey);if(hit){const d=await hit.json();return finish(json({...d,cached:true}));}
 if(!pending.has(key)){const task=(async()=>{const r=await upstream(target,provider);const body=await r.text();const headers=Object.fromEntries(r.headers);if(r.ok){const stored=new Response(body,{status:r.status,headers:{...headers,'Cache-Control':`public, max-age=${ttl}`}});await cache.put(cacheKey,stored).catch(()=>{});}return {body,status:r.status,headers};})();pending.set(key,task);task.finally(()=>pending.delete(key)).catch(()=>{});}
 try{const r=await pending.get(key);return finish(new Response(r.body,{status:r.status,headers:r.headers}));}catch{return finish(json({error:'Worker failure'},502));}
}};
