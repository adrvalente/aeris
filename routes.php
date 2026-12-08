<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function reply($status,$data){http_response_code($status);echo json_encode($data,JSON_UNESCAPED_UNICODE);exit;}
$key=strtoupper(trim((string)($_GET['callsign']??'')));
if(!preg_match('/^[A-Z0-9]{2,8}$/D',$key))reply(400,['error'=>'Indicativo inválido']);
if(!function_exists('curl_init'))reply(500,['error'=>'cURL indisponível']);
$ch=curl_init('https://api.adsbdb.com/v0/callsign/'.rawurlencode($key));
curl_setopt_array($ch,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_CONNECTTIMEOUT=>12,CURLOPT_TIMEOUT=>24,CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_SSL_VERIFYHOST=>2,CURLOPT_USERAGENT=>'AviationTrackerMonitor/1.1',CURLOPT_HTTPHEADER=>['Accept: application/json']]);
$body=curl_exec($ch);$status=curl_getinfo($ch,CURLINFO_HTTP_CODE);$err=curl_error($ch);curl_close($ch);
if($body===false)reply(502,['error'=>$err]);
if($status===404)reply(200,['origin'=>null,'destination'=>null]);
if($status!==200)reply(502,['error'=>'ADSBDB: HTTP '.$status]);
$d=json_decode($body,true);if(!is_array($d))reply(502,['error'=>'Resposta inválida']);
$r=$d['response']['flightroute']??null;
if(!is_array($r))reply(200,['origin'=>null,'destination'=>null]);
reply(200,['origin'=>$r['origin']['iata_code']??$r['origin']['icao_code']??null,'destination'=>$r['destination']['iata_code']??$r['destination']['icao_code']??null,'origin_name'=>$r['origin']['name']??null,'destination_name'=>$r['destination']['name']??null,'airline'=>$r['airline']['name']??null,'airline_icao'=>$r['airline']['icao']??null,'airline_iata'=>$r['airline']['iata']??null,'source'=>'ADSBDB','verified_live'=>false]);
