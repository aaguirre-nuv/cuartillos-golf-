# Prueba en local de las inscripciones CSC del Worker (docs/inscripciones-csc.md).
#
# Uso (PowerShell 7, desde cualquier carpeta):  pwsh -File worker/probar-csc.ps1
#
# Monta un csc2.json de prueba a partir del real (datos/csc2.json) con dos encuentros sin jugar:
#   ES · 'PRUEBA-ES', dentro de 15 días (abierto), y uno de los elegibles de ES sin altaRFGM.
#   FS · 'PRUEBA-FS', de ayer (abierto pero ya pasado).
# Lo sirve en http://127.0.0.1:8766/, arranca `wrangler dev` en local con una D1 vacía en una carpeta
# temporal y una clave de organizador de prueba, pasa los casos y lo para todo al terminar.
# No toca la D1 de Cloudflare ni nada publicado.

$ErrorActionPreference = 'Stop'
$repo = Split-Path $PSScriptRoot -Parent
$tmp = Join-Path $env:TEMP 'cuartillos-prueba-csc'
if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
New-Item -ItemType Directory -Path $tmp | Out-Null
$clave = 'clave-de-prueba-0123456789'
$puertoDatos = 8766; $puertoWorker = 8787
$W = "http://127.0.0.1:$puertoWorker"

# ---------- csc2.json de prueba
$c2 = Get-Content (Join-Path $repo 'datos\csc2.json') -Raw | ConvertFrom-Json -Depth 50
$hoy = (Get-Date).Date
$nuevo = {
  param($id, $fecha)
  [pscustomobject]@{ id = $id; insId = $id; fase = 'liga'; grupo = $null; jornada = 99; vuelta = $null
    fecha = $fecha.ToString('yyyy-MM-dd'); campo = 'Campo de prueba'
    equipos = @([pscustomobject]@{ nombre = 'Cuartillos'; puntos = $null; ups = $null },
                [pscustomobject]@{ nombre = 'Rival de prueba'; puntos = $null; ups = $null })
    partidos = @(); formatoPrevisto = [pscustomobject]@{ fourball = 2; individual = 2 } }
}
$ES = $c2.ligas | Where-Object id -eq 'ES'; $FS = $c2.ligas | Where-Object id -eq 'FS'
$ES.encuentros = @($ES.encuentros) + (& $nuevo 'PRUEBA-ES' $hoy.AddDays(15))
$FS.encuentros = @($FS.encuentros) + (& $nuevo 'PRUEBA-FS' $hoy.AddDays(-1))
$conAlta = @($ES.elegibles | Where-Object altaRFGM)
$jugA = $conAlta[0].nombre; $jugB = $conAlta[1].nombre
$sinAlta = $conAlta[2].nombre; $conAlta[2].altaRFGM = $null
$jugFS = (@($FS.elegibles | Where-Object altaRFGM))[0].nombre
New-Item -ItemType Directory -Path "$tmp\datos" | Out-Null
[System.IO.File]::WriteAllText("$tmp\datos\csc2.json", ($c2 | ConvertTo-Json -Depth 50 -Compress))

# ---------- servidores
foreach ($pt in $puertoWorker, $(if ($puertoSitio) { $puertoSitio } else { $puertoDatos })) { if (Get-NetTCPConnection -LocalPort $pt -State Listen -ErrorAction SilentlyContinue) { throw "El puerto $pt ya está ocupado por otro proceso: ciérralo antes de probar" } }
$py = Start-Process python -ArgumentList '-m', 'http.server', $puertoDatos, '--bind', '127.0.0.1' -WorkingDirectory "$tmp\datos" -PassThru -WindowStyle Hidden
Push-Location (Join-Path $repo 'worker')
try {
  & npx wrangler d1 execute cuartillos --local --persist-to "$tmp\estado" --file esquema.sql 2>&1 | Out-Null
  $wr = Start-Process pwsh -ArgumentList '-NoProfile', '-Command',
    "npx wrangler dev --local --port $puertoWorker --persist-to '$tmp\estado' --var DATOS_URL:http://127.0.0.1:$puertoDatos/ --var CLAVE_ALVARO:$clave *> '$tmp\wrangler.log'" -PassThru -WindowStyle Hidden
  $listo = $false
  for ($i = 0; $i -lt 60 -and -not $listo; $i++) {
    Start-Sleep 1
    try { Invoke-WebRequest "$W/nada" -SkipHttpErrorCheck -TimeoutSec 2 | Out-Null; $listo = $true } catch {}
  }
  if (-not $listo) { Get-Content "$tmp\wrangler.log" -Tail 20; throw 'wrangler dev no arrancó' }

  # ---------- casos
  $fallos = 0
  function Llamar($metodo, $ruta, $cuerpo, $cabeceras) {
    $p = @{ Method = $metodo; Uri = "$W$ruta"; SkipHttpErrorCheck = $true; Headers = ($cabeceras ?? @{}) }
    if ($null -ne $cuerpo) { $p.Body = ($cuerpo | ConvertTo-Json -Depth 5 -Compress); $p.ContentType = 'application/json; charset=utf-8' }
    $r = Invoke-WebRequest @p
    [pscustomobject]@{ Status = [int]$r.StatusCode; Json = ($r.Content | ConvertFrom-Json -Depth 20) }
  }
  function Caso($nombre, $r, $esperado, [scriptblock]$extra) {
    $ok = $r.Status -eq $esperado
    if ($ok -and $extra) { $ok = [bool](& $extra $r.Json) }
    $txt = if ($r.Json.error) { " ($($r.Json.error))" } else { '' }
    Write-Host ("{0}  {1} → {2}{3}" -f ($(if ($ok) { 'OK   ' } else { 'FALLO' }), $nombre, $r.Status, $txt))
    if (-not $ok) { $script:fallos++ }
  }
  $org = @{ Authorization = "Bearer $clave" }
  $insES = { param($j) @($j.ligas.ES.'PRUEBA-ES'.inscritos | ForEach-Object nombre) }

  Caso 'listado vacío' (Llamar GET '/csc/inscripciones') 200 { param($j) $j.temporada -eq $c2.temporada -and -not $j.ligas.ES }
  Caso "apuntar $jugA" (Llamar POST '/csc/apuntar' @{ liga = 'ES'; encuentro = 'PRUEBA-ES'; jugador = $jugA }) 200 { param($j) (& $insES $j) -contains $jugA }
  Caso "apuntar $jugB" (Llamar POST '/csc/apuntar' @{ liga = 'ES'; encuentro = 'PRUEBA-ES'; jugador = $jugB }) 200 { param($j) (& $insES $j).Count -eq 2 }
  Caso 'apuntar otra vez al mismo' (Llamar POST '/csc/apuntar' @{ liga = 'ES'; encuentro = 'PRUEBA-ES'; jugador = $jugA }) 409
  Caso 'apuntar a alguien que no es elegible' (Llamar POST '/csc/apuntar' @{ liga = 'ES'; encuentro = 'PRUEBA-ES'; jugador = 'Fulano de Tal' }) 403
  Caso "apuntar sin altaRFGM ($sinAlta)" (Llamar POST '/csc/apuntar' @{ liga = 'ES'; encuentro = 'PRUEBA-ES'; jugador = $sinAlta }) 403
  Caso 'apuntar a un encuentro ya jugado (ESQF)' (Llamar POST '/csc/apuntar' @{ liga = 'ES'; encuentro = 'ESQF'; jugador = $jugA }) 409
  Caso 'apuntar a un encuentro de ayer (FS)' (Llamar POST '/csc/apuntar' @{ liga = 'FS'; encuentro = 'PRUEBA-FS'; jugador = $jugFS }) 409
  Caso 'liga desconocida' (Llamar POST '/csc/apuntar' @{ liga = 'XX'; encuentro = 'PRUEBA-ES'; jugador = $jugA }) 400
  Caso 'cuerpo que no es JSON' ([pscustomobject]@{ Status = [int](Invoke-WebRequest -Method POST "$W/csc/apuntar" -Body 'hola' -ContentType 'application/json' -SkipHttpErrorCheck).StatusCode; Json = $null }) 400
  Caso "quitar a $jugB" (Llamar POST '/csc/quitar' @{ liga = 'ES'; encuentro = 'PRUEBA-ES'; jugador = $jugB }) 200 { param($j) (& $insES $j) -notcontains $jugB }
  Caso 'quitar otra vez' (Llamar POST '/csc/quitar' @{ liga = 'ES'; encuentro = 'PRUEBA-ES'; jugador = $jugB }) 404
  Caso 'org sin clave' (Llamar GET '/csc/org/quien') 401
  Caso 'org con clave mala' (Llamar GET '/csc/org/quien' $null @{ Authorization = 'Bearer otra-clave-cualquiera' }) 401
  Caso 'org con clave buena' (Llamar GET '/csc/org/quien' $null $org) 200 { param($j) $j.organizador -eq 'alvaro' }
  Caso 'acceso del comité con clave buena' (Llamar GET '/comite/quien' $null $org) 200 { param($j) $j.organizador -eq 'alvaro' }
  Caso 'acceso del comité sin clave' (Llamar GET '/comite/quien') 401
  Caso 'fichas de campos sin clave' (Llamar GET '/comite/campos') 401
  Caso 'fichas de campos con clave (vacías)' (Llamar GET '/comite/campos' $null $org) 200 { param($j) @($j.campos).Count -eq 0 }
  Caso 'guardar una ficha' (Llamar POST '/comite/campos' @{ campo = 'Layos'; correos = @(@{ correo = 'Reservas@Prueba.es'; nota = 'reservas' }); telefono = '600000000' } $org) 200 { param($j) $j.campos[0].correos[0].correo -eq 'reservas@prueba.es' -and $j.campos[0].por -eq 'alvaro' }
  Caso 'ficha con un correo mal escrito' (Llamar POST '/comite/campos' @{ campo = 'Layos'; correos = @(@{ correo = 'esto no es un correo' }) } $org) 400
  Caso "org apunta a $sinAlta (sin altaRFGM)" (Llamar POST '/csc/org/apuntar' @{ liga = 'ES'; encuentro = 'PRUEBA-ES'; jugador = $sinAlta } $org) 200 { param($j) (& $insES $j) -contains $sinAlta }
  Caso 'org apunta en un encuentro ya jugado (ESQF)' (Llamar POST '/csc/org/apuntar' @{ liga = 'ES'; encuentro = 'ESQF'; jugador = $jugA } $org) 200 { param($j) @($j.ligas.ES.ESQF.inscritos).Count -eq 1 }
  Caso 'org quita en ESQF' (Llamar POST '/csc/org/quitar' @{ liga = 'ES'; encuentro = 'ESQF'; jugador = $jugA } $org) 200 { param($j) -not $j.ligas.ES.ESQF -or @($j.ligas.ES.ESQF.inscritos).Count -eq 0 }
  Caso 'org encuentro desconocido' (Llamar POST '/csc/org/apuntar' @{ liga = 'ES'; encuentro = 'NOEXISTE'; jugador = $jugA } $org) 404
  $par = @(@{ tipo = 'fourball'; jugadores = @($jugA, $sinAlta) }, @{ tipo = 'individual'; jugadores = @($jugA) })
  Caso 'org guarda asignación' (Llamar POST '/csc/org/parejas' @{ liga = 'ES'; encuentro = 'PRUEBA-ES'; parejas = $par } $org) 200 { param($j) @($j.ligas.ES.'PRUEBA-ES'.parejas).Count -eq 2 -and $j.ligas.ES.'PRUEBA-ES'.parejasPor -eq 'alvaro' }
  Caso 'org asignación mal formada' (Llamar POST '/csc/org/parejas' @{ liga = 'ES'; encuentro = 'PRUEBA-ES'; parejas = @(@{ tipo = 'fourball'; jugadores = @($jugA) }) } $org) 400
  Caso 'socio no puede usar rutas de org' (Llamar POST '/csc/org/quitar' @{ liga = 'ES'; encuentro = 'PRUEBA-ES'; jugador = $jugA }) 401
  Caso 'golfdirecto sigue respondiendo (torneo inexistente → 404 o 502)' ([pscustomobject]@{ Status = [int](Invoke-WebRequest "$W/golfdirecto/000000000000000000000000" -SkipHttpErrorCheck).StatusCode; Json = $null }) 502

  # histórico: la baja no borra la fila
  $filas = & npx wrangler d1 execute cuartillos --local --persist-to "$tmp\estado" --json --command "SELECT jugador, alta_por, baja_por FROM inscripciones ORDER BY id" 2>$null | Out-String | ConvertFrom-Json
  $n = @($filas[0].results).Count
  Caso "histórico: $n filas (2 socios, 1 org en PRUEBA-ES, 1 org en ESQF con baja)" ([pscustomobject]@{ Status = $n; Json = $null }) 4

  Write-Host ''
  if ($fallos) { Write-Host "$fallos caso(s) fallidos" -ForegroundColor Red } else { Write-Host 'Todos los casos OK' -ForegroundColor Green }
}
finally {
  Pop-Location
  if ($wr) { Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match "wrangler.*dev.*--port $puertoWorker" -or $_.ParentProcessId -eq $wr.Id } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }; Stop-Process -Id $wr.Id -Force -ErrorAction SilentlyContinue }
  if ($py) { Stop-Process -Id $py.Id -Force -ErrorAction SilentlyContinue }
}
