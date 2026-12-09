(()=>{
 const cloud=location.protocol==='https:' && location.hostname.endsWith('.github.io');
 const mode=cloud?'Cloud Mode':'Local Mode';
 function endpoint(kind,params={}){
  const query=new URLSearchParams(params);
  if(!cloud)return `${kind==='aircraft'?'api':'routes'}.php?${query}`;
  const base=window.AERIS_CONFIG?.workerUrl;
  if(!base)throw Error('Cloudflare Worker URL missing (cloud-config.js)');
  const u=new URL(base);if(u.protocol!=='https:')throw Error('Worker URL must use HTTPS');
  return `${u.href.replace(/\/$/,'')}/${kind}?${query}`;
 }
 async function request(kind,params,timeout=35000){
  const r=await fetch(endpoint(kind,params),{signal:AbortSignal.timeout(timeout),cache:'no-store'});
  let data;try{data=await r.json()}catch{data={error:'Invalid JSON response'}}
  if(!r.ok){const e=Error(data.error||`HTTP ${r.status}`);e.status=r.status;e.retry=Number(r.headers.get('Retry-After'))||Number(data.retry_after)||0;throw e;}
  return data;
 }
 window.AerisConnection={cloud,mode,endpoint,request};
})();
