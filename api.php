<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function fail($status, $message) { http_response_code($status); echo json_encode(['error'=>$message], JSON_UNESCAPED_UNICODE); exit; }
$lat=filter_input(INPUT_GET,'lat',FILTER_VALIDATE_FLOAT);
$lon=filter_input(INPUT_GET,'lon',FILTER_VALIDATE_FLOAT);
$r=filter_input(INPUT_GET,'radius',FILTER_VALIDATE_INT);
if ($lat===null || $lat===false || $lon===null || $lon===false || $r===null || $r===false || abs($lat)>90 || abs($lon)>180 || $r<1 || $r>54) fail(400,'Coordenadas ou raio inválidos');
if (!function_exists('curl_init')) fail(500,'Ativa a extensão cURL no php.ini e reinicia o Apache');
$url='https://api.airplanes.live/v2/point/'.rawurlencode((string)$lat).'/'.rawurlencode((string)$lon).'/'.$r;
$ch=curl_init($url);
curl_setopt_array($ch,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_CONNECTTIMEOUT=>5,CURLOPT_TIMEOUT=>15,CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_SSL_VERIFYHOST=>2,CURLOPT_USERAGENT=>'AviationTrackerMonitor/1.0.1',CURLOPT_HTTPHEADER=>['Accept: application/json']]);
$body=curl_exec($ch); $error=curl_error($ch); $status=curl_getinfo($ch,CURLINFO_HTTP_CODE); curl_close($ch);
if ($body===false) fail(502,'Ligação à API: '.$error);
if ($status!==200) fail(502,'Airplanes.live devolveu HTTP '.$status);
$data=json_decode($body,true);
if (!is_array($data)||!isset($data['ac'])||!is_array($data['ac'])) fail(502,'Resposta inválida da API');
echo json_encode($data,JSON_UNESCAPED_UNICODE);
