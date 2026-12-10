# Prueba de /comite/reuniones contra el Worker en local (Reuniones del comité, 2026-12-10;
# diseño en docs/superpowers/specs/2026-12-10-reuniones-design.md).
#
# Uso (PowerShell 7, desde la raíz del repo):  pwsh -File worker/probar-reuniones.ps1 [-Pantalla]
#
# Con -Pantalla, además, sirve una copia del sitio apuntada al Worker local y recorre la pantalla con
# probar-app-reuniones.mjs en un Edge propio sin ventana (necesita playwright-core: -PlaywrightCore).
#
# Arranca `wrangler dev --local` con una D1 vacía en una carpeta temporal (esquema.sql) y dos claves
# de prueba (alvaro y alfonso). No toca nada publicado ni la D1 de Cloudflare.

param([switch]$Pantalla, [string]$PlaywrightCore = $env:PLAYWRIGHT_CORE)
$ErrorActionPreference = 'Stop'
$tmp = Join-Path $env:TEMP 'cuartillos-prueba-reuniones'
if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
New-Item -ItemType Directory -Path $tmp | Out-Null
$puerto = 8789
$W = "http://127.0.0.1:$puerto/comite/reuniones"
$cA = 'clave-alvaro-de-prueba-0123'; $cF = 'clave-alfonso-de-prueba-0123'
$fallos = 0
function Comprobar($nombre, $ok) { if ($ok) { "  ok  $nombre" } else { "  MAL $nombre"; $script:fallos++ } }
function Pedir($clave, $cuerpo, [string]$query = '') {
  $h = @{}; if ($clave) { $h.Authorization = "Bearer $clave" }
  $p = @{ Uri = $W + $query; Headers = $h; SkipHttpErrorCheck = $true; StatusCodeVariable = 'st' }
  if ($cuerpo) {
    $p.Method = 'Post'; $p.ContentType = 'application/json; charset=utf-8'
    $p.Body = [System.Text.Encoding]::UTF8.GetBytes(($cuerpo | ConvertTo-Json -Compress -Depth 5))
  }
  $r = Invoke-RestMethod @p
  [pscustomobject]@{ Estado = $st; Json = $r }
}

Push-Location (Join-Path (Split-Path $PSScriptRoot -Parent) 'worker')
$wr = $null; $py = $null
try {
  & npx wrangler d1 execute cuartillos --local --persist-to "$tmp\estado" --file esquema.sql 2>&1 | Out-Null
  $wr = Start-Process pwsh -ArgumentList '-NoProfile', '-Command',
    "npx wrangler dev --local --port $puerto --persist-to '$tmp\estado' --var CLAVE_ALVARO:$cA --var CLAVE_ALFONSO:$cF --var ORIGEN_EXTRA:http://127.0.0.1:8767 *> '$tmp\wrangler.log'" -PassThru -WindowStyle Hidden
  $listo = $false
  foreach ($i in 1..60) { Start-Sleep -Milliseconds 500; try { Invoke-WebRequest "http://127.0.0.1:$puerto/" -SkipHttpErrorCheck | Out-Null; $listo = $true; break } catch {} }
  if (-not $listo) { Get-Content "$tmp\wrangler.log" -Tail 20; throw 'wrangler dev no arrancó' }

  Comprobar 'sin clave, 401' ((Pedir $null $null).Estado -eq 401)
  $r = Pedir $cF $null
  Comprobar 'vacía al empezar' ($r.Estado -eq 200 -and @($r.Json.reuniones).Count -eq 0 -and @($r.Json.pendientes).Count -eq 0)

  # Resumen grande (30 puntos de 1.000 con «ñ»: pasa de 20.000 bytes), con salto de línea y HTML.
  $trozo = "ñandú`n<b>&"
  $trat = @(1..29 | ForEach-Object { 'ñ' * 1000 }) + @(('x' * 990) + $trozo)
  $sub = @{ accion = 'subir'; fecha = '2026-12-10'; titulo = 'La app nueva'; asistentes = 'Álvaro, David'
    tratados = $trat
    pendientes = @(@{ texto = 'Preguntar en Las Huertas'; quien = 'Álvaro Nieto'; para = '2026-12-12' },
                   @{ texto = 'Cuadrar las bolas'; estado = 'resuelto'; nota = 'recuento de David' }) }
  $r = Pedir $cA $sub
  $re = @($r.Json.reuniones)[0]; $pe = @($r.Json.pendientes)
  Comprobar 'subir: 200, una reunión subida por Álvaro' ($r.Estado -eq 200 -and $re.subida_por -eq 'alvaro' -and $r.Json.id -eq $re.id)
  Comprobar 'subir: tratados idénticos (30, con tildes y el final intacto)' (@($re.tratados).Count -eq 30 -and $re.tratados[0] -eq ('ñ' * 1000) -and $re.tratados[29].EndsWith($trozo) -and $re.tratados[29].Length -eq 1000)
  $res = $pe | Where-Object { $_.texto -eq 'Cuadrar las bolas' }
  $abi = $pe | Where-Object { $_.texto -eq 'Preguntar en Las Huertas' }
  Comprobar 'subir: pendiente resuelto, por quien sube, con nota' ($res.estado -eq 'resuelto' -and $res.resuelto_por -eq 'alvaro' -and $res.nota -eq 'recuento de David' -and $res.reunion -eq $re.id)
  Comprobar 'subir: pendiente abierto con quién y para' ($abi.estado -eq 'abierto' -and $abi.quien -eq 'Álvaro Nieto' -and $abi.para -eq '2026-12-12' -and $abi.creado_por -eq 'alvaro')

  $r = Pedir $cF $null
  Comprobar 'GET de Alfonso: la ve igual' ($r.Estado -eq 200 -and @(@($r.Json.reuniones)[0].tratados).Count -eq 30 -and @($r.Json.pendientes).Count -eq 2)

  Comprobar 'misma fecha y título, 409' ((Pedir $cA $sub).Estado -eq 409)
  $mal = $sub.Clone(); $mal.titulo = 'Otra'; $mal.tratados = @(1..31 | ForEach-Object { 'punto' })
  Comprobar '31 tratados, 400' ((Pedir $cA $mal).Estado -eq 400)
  $mal = $sub.Clone(); $mal.titulo = 'Otra'; $mal.tratados = @('a'); $mal.fecha = '10/12/2026'
  Comprobar 'fecha mal escrita, 400' ((Pedir $cA $mal).Estado -eq 400)
  $mal = $sub.Clone(); $mal.titulo = 'Otra'; $mal.tratados = 'no es lista'
  Comprobar 'tratados que no son lista, 400' ((Pedir $cA $mal).Estado -eq 400)
  Comprobar 'para «mañana», 400' ((Pedir $cA @{ accion = 'pendiente'; texto = 'x'; para = 'mañana' }).Estado -eq 400)
  Comprobar 'pendiente de 1.001, 400' ((Pedir $cA @{ accion = 'pendiente'; texto = ('x' * 1001) }).Estado -eq 400)

  $r = Pedir $cF @{ accion = 'pendiente'; texto = 'Llevar las gorras' }
  $g = @($r.Json.pendientes) | Where-Object { $_.texto -eq 'Llevar las gorras' }
  Comprobar 'pendiente suelto de Alfonso, sin reunión' ($r.Estado -eq 200 -and $g.creado_por -eq 'alfonso' -and $null -eq $g.reunion -and $g.estado -eq 'abierto')

  $r = Pedir $cF @{ accion = 'resolver'; id = $abi.id; nota = 'hay salón' }
  $x = @($r.Json.pendientes) | Where-Object { $_.id -eq $abi.id }
  Comprobar 'resolver: por Alfonso, con nota' ($x.estado -eq 'resuelto' -and $x.resuelto_por -eq 'alfonso' -and $x.nota -eq 'hay salón')
  $r = Pedir $cA @{ accion = 'resolver'; id = $abi.id }
  $x = @($r.Json.pendientes) | Where-Object { $_.id -eq $abi.id }
  Comprobar 'resolver otra vez: 200 y sigue de Alfonso' ($r.Estado -eq 200 -and $x.resuelto_por -eq 'alfonso')
  $r = Pedir $cA @{ accion = 'reabrir'; id = $abi.id }
  $x = @($r.Json.pendientes) | Where-Object { $_.id -eq $abi.id }
  Comprobar 'reabrir: abierto y sin quién lo resolvió' ($x.estado -eq 'abierto' -and $null -eq $x.resuelto_por)
  Comprobar 'resolver uno que no existe, 404' ((Pedir $cA @{ accion = 'resolver'; id = 999 }).Estado -eq 404)

  $r = Pedir $cA @{ accion = 'reemplazar'; id = $re.id; titulo = 'La app nueva y el comité' }
  Comprobar 'reemplazar: cambia el título y conserva los pendientes' ($r.Estado -eq 200 -and @($r.Json.reuniones)[0].titulo -eq 'La app nueva y el comité' -and @($r.Json.pendientes).Count -eq 3)
  Comprobar 'reemplazar una que no existe, 404' ((Pedir $cA @{ accion = 'reemplazar'; id = 999; titulo = 'x' }).Estado -eq 404)
  $r = Pedir $cA @{ accion = 'subir'; fecha = '2026-12-10'; titulo = 'Segunda'; tratados = @('a') }
  Comprobar 'reemplazar con fecha y título de otra reunión, 409' ((Pedir $cA @{ accion = 'reemplazar'; id = $r.Json.id; titulo = 'La app nueva y el comité' }).Estado -eq 409)
  Comprobar 'acción inventada, 400' ((Pedir $cA @{ accion = 'borrar'; id = $re.id }).Estado -eq 400)

  # Temas (lista fija) y «editar».
  $r = Pedir $cA @{ accion = 'subir'; fecha = '2026-12-11'; titulo = 'Con temas'; tratados = @('a')
    pendientes = @(@{ texto = 'Contestar al Santander'; quien = 'David'; tema = 'final' }) }
  $ct = @($r.Json.pendientes) | Where-Object { $_.texto -eq 'Contestar al Santander' }
  Comprobar 'subir con tema: vuelve con su tema' ($r.Estado -eq 200 -and $ct.tema -eq 'final')
  Comprobar 'subir con tema desconocido, 400' ((Pedir $cA @{ accion = 'subir'; fecha = '2026-12-12'; titulo = 'Tema malo'; tratados = @('a'); pendientes = @(@{ texto = 'x'; tema = 'cena' }) }).Estado -eq 400)
  $r = Pedir $cA @{ accion = 'pendiente'; texto = 'Cajas del coche'; tema = 'premios' }
  Comprobar 'pendiente suelto con tema' ((@($r.Json.pendientes) | Where-Object { $_.texto -eq 'Cajas del coche' }).tema -eq 'premios')
  Comprobar 'pendiente con tema desconocido, 400' ((Pedir $cA @{ accion = 'pendiente'; texto = 'x'; tema = 'cena' }).Estado -eq 400)
  $r = Pedir $cF @{ accion = 'editar'; id = $ct.id; tema = 'federacion'; quien = 'Alfonso'; para = '2026-12-20' }
  $e = @($r.Json.pendientes) | Where-Object { $_.id -eq $ct.id }
  Comprobar 'editar: cambia tema, quién y fecha, y no estado ni texto' ($r.Estado -eq 200 -and $e.tema -eq 'federacion' -and $e.quien -eq 'Alfonso' -and $e.para -eq '2026-12-20' -and $e.estado -eq 'abierto' -and $e.texto -eq 'Contestar al Santander')
  $r = Pedir $cA @{ accion = 'editar'; id = $ct.id; tema = '' }
  Comprobar 'editar con tema vacío lo quita' ($null -eq (@($r.Json.pendientes) | Where-Object { $_.id -eq $ct.id }).tema)
  Comprobar 'editar sin nada que cambiar, 400' ((Pedir $cA @{ accion = 'editar'; id = $ct.id }).Estado -eq 400)
  Comprobar 'editar uno que no existe, 404' ((Pedir $cA @{ accion = 'editar'; id = 999; tema = 'final' }).Estado -eq 404)
  Comprobar 'editar con tema desconocido, 400' ((Pedir $cA @{ accion = 'editar'; id = $ct.id; tema = 'cena' }).Estado -eq 400)

  # Guion de subida (herramientas/subir_reunion.py) contra este Worker local.
  $guion = Join-Path (Split-Path $PSScriptRoot -Parent) 'herramientas\subir_reunion.py'
  [System.IO.File]::WriteAllText("$tmp\clave.txt", "$cF`n")
  $res = @{ fecha = '2026-11-25'; titulo = 'Comida de la junta'; asistentes = 'Los tres'
    tratados = @('Balance: ñandú', 'Material'); pendientes = @(@{ texto = 'Gorras'; quien = 'David'; para = '2026-12-19' },
      @{ texto = 'Bolas'; estado = 'resuelto'; nota = 'hecho' }) }
  [System.IO.File]::WriteAllText("$tmp\resumen.json", ($res | ConvertTo-Json -Depth 5), [System.Text.UTF8Encoding]::new($false))
  $antes = @((Pedir $cA $null).Json.reuniones).Count
  $o = & python $guion --resumen "$tmp\resumen.json" --worker "http://127.0.0.1:$puerto" --clave-fichero "$tmp\clave.txt" --simular 2>&1 | Out-String
  Comprobar 'guion --simular: sale bien, resume y no sube' ($LASTEXITCODE -eq 0 -and $o -match 'Comida de la junta' -and $o -match '1 abierto' -and $o -match '1 resuelto' -and @((Pedir $cA $null).Json.reuniones).Count -eq $antes)
  $o = & python $guion --resumen "$tmp\resumen.json" --worker "http://127.0.0.1:$puerto" --clave-fichero "$tmp\clave.txt" 2>&1 | Out-String
  $r = Pedir $cA $null
  $nueva = @($r.Json.reuniones) | Where-Object { $_.titulo -eq 'Comida de la junta' }
  Comprobar 'guion: la sube, por Alfonso, con tildes y pendientes' ($LASTEXITCODE -eq 0 -and $nueva.subida_por -eq 'alfonso' -and $nueva.tratados[0] -eq 'Balance: ñandú' -and @(@($r.Json.pendientes) | Where-Object { $_.reunion -eq $nueva.id }).Count -eq 2)
  Comprobar 'guion: no enseña la clave' ($o -notmatch [regex]::Escape($cF))
  $o = & python $guion --resumen "$tmp\resumen.json" --worker "http://127.0.0.1:$puerto" --clave-fichero "$tmp\clave.txt" 2>&1 | Out-String
  Comprobar 'guion: subirla otra vez falla y dice por qué' ($LASTEXITCODE -ne 0 -and $o -match 'ya est.{1,2} subida')
  $res.titulo = 'Otra'; $res.tratados = @(1..31 | ForEach-Object { 'x' })
  [System.IO.File]::WriteAllText("$tmp\mal.json", ($res | ConvertTo-Json -Depth 5), [System.Text.UTF8Encoding]::new($false))
  $o = & python $guion --resumen "$tmp\mal.json" --worker "http://127.0.0.1:$puerto" --clave-fichero "$tmp\clave.txt" --simular 2>&1 | Out-String
  Comprobar 'guion --simular: 31 temas, falla sin llamar' ($LASTEXITCODE -ne 0 -and $o -match '30')
  $cambios = @(@{ id = $ct.id; tema = 'final' }, @{ id = $g.id; quien = 'David'; tema = 'premios' })
  [System.IO.File]::WriteAllText("$tmp\editar.json", (ConvertTo-Json -InputObject $cambios -Depth 5), [System.Text.UTF8Encoding]::new($false))
  $o = & python $guion --editar "$tmp\editar.json" --worker "http://127.0.0.1:$puerto" --clave-fichero "$tmp\clave.txt" 2>&1 | Out-String
  $r = Pedir $cA $null
  $e1 = @($r.Json.pendientes) | Where-Object { $_.id -eq $ct.id }; $e2 = @($r.Json.pendientes) | Where-Object { $_.id -eq $g.id }
  Comprobar 'guion --editar: aplica los dos cambios' ($LASTEXITCODE -eq 0 -and $e1.tema -eq 'final' -and $e2.quien -eq 'David' -and $e2.tema -eq 'premios')
  [System.IO.File]::WriteAllText("$tmp\editar-mal.json", (ConvertTo-Json -InputObject @(@{ id = $ct.id; tema = 'cena' }) -Depth 5), [System.Text.UTF8Encoding]::new($false))
  $o = & python $guion --editar "$tmp\editar-mal.json" --worker "http://127.0.0.1:$puerto" --clave-fichero "$tmp\clave.txt" --simular 2>&1 | Out-String
  Comprobar 'guion --editar --simular: tema desconocido falla sin llamar' ($LASTEXITCODE -ne 0 -and $o -match 'cena' -and (@((Pedir $cA $null).Json.pendientes) | Where-Object { $_.id -eq $ct.id }).tema -eq 'final')

  if ($Pantalla) {
    if (-not $PlaywrightCore) { $PlaywrightCore = Get-ChildItem "$env:LOCALAPPDATA\npm-cache\_npx" -Recurse -Directory -Filter playwright-core -Depth 4 -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName }
    if (-not $PlaywrightCore) { throw 'No encuentro playwright-core: pásalo con -PlaywrightCore' }
    & npx wrangler d1 execute cuartillos --local --persist-to "$tmp\estado" --command "DELETE FROM reuniones_pendientes; DELETE FROM reuniones;" 2>&1 | Out-Null
    $r = Pedir $cA @{ accion = 'subir'; fecha = '2026-12-10'; titulo = 'La app nueva'; asistentes = 'Álvaro, David y Alfonso'
      tratados = @('Entrada al comité: David entra con su clave', "La Final: Santander o Las Huertas`nDecide el fin de semana; ñandú")
      pendientes = @(@{ texto = 'Preguntar en Las Huertas'; quien = 'Álvaro Nieto'; para = '2026-12-01'; tema = 'final' },
                     @{ texto = 'Sesión de GitHub con David'; quien = 'Álvaro y David'; tema = 'app' },
                     @{ texto = 'Revisar las cajas' }) }
    if ($r.Estado -ne 200) { throw "no se pudo subir la reunión de prueba: $($r.Estado)" }
    $repo = Split-Path $PSScriptRoot -Parent
    New-Item -ItemType Directory -Path "$tmp\sitio" | Out-Null
    Copy-Item (Join-Path $repo 'datos') "$tmp\sitio\datos" -Recurse
    Copy-Item (Join-Path $repo 'img') "$tmp\sitio\img" -Recurse
    $app = Get-Content (Join-Path $repo 'app.html') -Raw
    $app = [regex]::Replace($app, "var WORKER = '[^']*';", "var WORKER = 'http://127.0.0.1:$puerto';")
    [System.IO.File]::WriteAllText("$tmp\sitio\app.html", $app)
    $py = Start-Process python -ArgumentList '-m', 'http.server', 8767, '--bind', '127.0.0.1' -WorkingDirectory "$tmp\sitio" -PassThru -WindowStyle Hidden
    Start-Sleep 1
    $env:PLAYWRIGHT_CORE = $PlaywrightCore
    & node (Join-Path $PSScriptRoot 'probar-app-reuniones.mjs') 'http://127.0.0.1:8767/app.html' $cA $tmp
    if ($LASTEXITCODE) { $fallos++ }
    "Capturas: $tmp\reuniones.png y $tmp\reunion.png"
  }
}
finally {
  if ($py) { Stop-Process -Id $py.Id -Force -ErrorAction SilentlyContinue }
  if ($wr) { Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match "wrangler.*dev.*--port $puerto" -or $_.ParentProcessId -eq $wr.Id } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }; Stop-Process -Id $wr.Id -Force -ErrorAction SilentlyContinue }
  Pop-Location
}
if ($fallos) { "$fallos comprobaciones fallidas"; exit 1 } else { 'Todas las comprobaciones bien.' }
