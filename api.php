<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function fail($status, $message) { http_response_code($status); echo json_encode(['error'=>$message], JSON_UNESCAPED_UNICODE); exit; }
$lat=filter_input(INPUT_GET,'lat',FILTER_VALIDATE_FLOAT);
$lon=filter_input(INPUT_GET,'lon',FILTER_VALIDATE_FLOAT);
$r=filter_input(INPUT_GET,'radius',FILTER_VALIDATE_INT);
if ($lat===null || $lat===false || $lon===null || $lon===false || $r===null || $r===false || abs($lat)>90 || abs($lon)>180 || $r<1 || $r>54) fail(400,'Coordenadas ou raio inválidos');
if (!function_exists('curl_init')) fail(500,'Ativa a extensão cURL no php.ini e reinicia o Apache');
$errors=[];
foreach (['Airplanes.live'=>'https://api.airplanes.live/v2/point/', 'ADS-B.lol'=>'https://api.adsb.lol/v2/point/'] as $name=>$base) {
$url=$base.rawurlencode((string)$lat).'/'.rawurlencode((string)$lon).'/'.$r;
$ch=curl_init($url);
curl_setopt_array($ch,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_CONNECTTIMEOUT=>4,CURLOPT_TIMEOUT=>8,CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_SSL_VERIFYHOST=>2,CURLOPT_USERAGENT=>'AviationTrackerMonitor/1.0.2',CURLOPT_HTTPHEADER=>['Accept: application/json']]);
$body=curl_exec($ch); $error=curl_error($ch); $status=curl_getinfo($ch,CURLINFO_HTTP_CODE); curl_close($ch);
if ($body===false) { $errors[]=$name.': '.$error; continue; }
if ($status!==200) { $errors[]=$name.': HTTP '.$status; continue; }
$data=json_decode($body,true);
if (!is_array($data)||!isset($data['ac'])||!is_array($data['ac'])) { $errors[]=$name.': resposta inválida'; continue; }
$data['source']=$name; $data['diagnostics']=$errors;
echo json_encode($data,JSON_UNESCAPED_UNICODE); exit;
}
fail(502,implode(' | ',$errors));
