<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function fail($status,$message,$retry=0){http_response_code($status);if($retry)header('Retry-After: '.$retry);echo json_encode(['error'=>$message,'retry_after'=>$retry]);exit;}
$lat=filter_input(INPUT_GET,'lat',FILTER_VALIDATE_FLOAT);$lon=filter_input(INPUT_GET,'lon',FILTER_VALIDATE_FLOAT);$r=filter_input(INPUT_GET,'radius',FILTER_VALIDATE_INT);
if($lat===null||$lat===false||$lon===null||$lon===false||$r===null||$r===false||abs($lat)>90||abs($lon)>180||$r<1||$r>54)fail(400,'Coordenadas ou raio inválidos');
if(!function_exists('curl_init'))fail(500,'Ativa cURL no php.ini');
$dir=sys_get_temp_dir().DIRECTORY_SEPARATOR.'atm111_'.hash('sha256',__DIR__);if(!is_dir($dir)&&!@mkdir($dir,0700,true)&&!is_dir($dir))fail(500,'Cache indisponível');
$lock=fopen($dir.'/lock','c');if(!$lock||!flock($lock,LOCK_EX|LOCK_NB))fail(503,'Pedido em curso',5);
$key=hash('sha256',sprintf('%.4f/%.4f/%d',$lat,$lon,$r));$file=$dir.'/'.$key.'.json';$cool=$dir.'/cooldown';
if(is_file($file)&&time()-filemtime($file)<15){$data=json_decode(file_get_contents($file),true);if(is_array($data)&&isset($data['ac'])){$data['cached']=true;echo json_encode($data);exit;}}
$until=is_file($cool)?(int)file_get_contents($cool):0;if($until>time())fail(429,'Limite temporário ADS-B.lol',$until-time());
$retry=0;$ch=curl_init('https://api.adsb.lol/v2/point/'.$lat.'/'.$lon.'/'.$r);curl_setopt_array($ch,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_CONNECTTIMEOUT=>15,CURLOPT_TIMEOUT=>25,CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_SSL_VERIFYHOST=>2,CURLOPT_USERAGENT=>'AviationTrackerMonitor/1.1.1',CURLOPT_HTTPHEADER=>['Accept: application/json'],CURLOPT_HEADERFUNCTION=>function($ch,$line)use(&$retry){if(stripos($line,'Retry-After:')===0){$v=trim(substr($line,12));$retry=ctype_digit($v)?(int)$v:max(0,(int)strtotime($v)-time());}return strlen($line);}]);
$body=curl_exec($ch);$error=curl_error($ch);$status=curl_getinfo($ch,CURLINFO_HTTP_CODE);curl_close($ch);
if($status===429){$retry=max(60,$retry);file_put_contents($cool,(string)(time()+$retry));fail(429,'Limite temporário ADS-B.lol',$retry);}if($body===false)fail(502,$error);if($status!==200)fail(502,'ADS-B.lol: HTTP '.$status);$data=json_decode($body,true);if(!is_array($data)||!isset($data['ac'])||!is_array($data['ac']))fail(502,'Resposta inválida');$data['source']='ADS-B.lol';file_put_contents($file,json_encode($data));echo json_encode($data);
