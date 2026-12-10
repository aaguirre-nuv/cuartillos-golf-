# Prueba de /comite/propuestas contra el Worker en local (idea de Alfonso Hidalgo, 2026-12-10).
#
# Uso (PowerShell 7, desde la raíz del repo):  pwsh -File worker/probar-propuestas.ps1 [-Pantalla]
#
# Con -Pantalla, además, sirve una copia del sitio apuntada al Worker local y recorre la pantalla con
# probar-app-propuestas.mjs en un Edge propio sin ventana (necesita playwright-core: -PlaywrightCore).
#
# Arranca `wrangler dev --local` con una D1 vacía en una carpeta temporal (esquema.sql) y dos claves
# de prueba (alvaro y alfonso), y comprueba: sin clave da 401; nueva, comentario y cambio de estado,
# con el autor sacado de la clave; textos vacíos, estado inventado y propuesta inexistente se rechazan.
# No toca nada publicado ni la D1 de Cloudflare.

param([switch]$Pantalla, [string]$PlaywrightCore = $env:PLAYWRIGHT_CORE)
$ErrorActionPreference = 'Stop'
$tmp = Join-Path $env:TEMP 'cuartillos-prueba-propuestas'
if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
New-Item -ItemType Directory -Path $tmp | Out-Null
$puerto = 8788
$W = "http://127.0.0.1:$puerto/comite/propuestas"
$cA = 'clave-alvaro-de-prueba-0123'; $cF = 'clave-alfonso-de-prueba-0123'
$fallos = 0
function Comprobar($nombre, $ok) { if ($ok) { "  ok  $nombre" } else { "  MAL $nombre"; $script:fallos++ } }
function Pedir($clave, $cuerpo) {
  $h = @{}; if ($clave) { $h.Authorization = "Bearer $clave" }
  $p = @{ Uri = $W; Headers = $h; SkipHttpErrorCheck = $true; StatusCodeVariable = 'st' }
  if ($cuerpo) { $p.Method = 'Post'; $p.ContentType = 'application/json'; $p.Body = ($cuerpo | ConvertTo-Json -Compress) }
  $r = Invoke-RestMethod @p
  [pscustomobject]@{ Estado = $st; Json = $r }
}

Push-Location (Join-Path (Split-Path $PSScriptRoot -Parent) 'worker')
$wr = $null
try {
  & npx wrangler d1 execute cuartillos --local --persist-to "$tmp\estado" --file esquema.sql 2>&1 | Out-Null
  $wr = Start-Process pwsh -ArgumentList '-NoProfile', '-Command',
    "npx wrangler dev --local --port $puerto --persist-to '$tmp\estado' --var CLAVE_ALVARO:$cA --var CLAVE_ALFONSO:$cF --var ORIGEN_EXTRA:http://127.0.0.1:8766 *> '$tmp\wrangler.log'" -PassThru -WindowStyle Hidden
  $listo = $false
  foreach ($i in 1..60) { Start-Sleep -Milliseconds 500; try { Invoke-WebRequest "http://127.0.0.1:$puerto/" -SkipHttpErrorCheck | Out-Null; $listo = $true; break } catch {} }
  if (-not $listo) { Get-Content "$tmp\wrangler.log" -Tail 20; throw 'wrangler dev no arrancó' }

  Comprobar 'sin clave, 401' ((Pedir $null $null).Estado -eq 401)
  Comprobar 'clave mala, 401' ((Pedir 'clave-que-no-existe-000' $null).Estado -eq 401)
  $r = Pedir $cF $null
  Comprobar 'vacía al empezar' ($r.Estado -eq 200 -and @($r.Json.propuestas).Count -eq 0)

  $r = Pedir $cF @{ accion = 'nueva'; texto = "Pestaña de propuestas`ncon dos líneas y tildes: ñandú" }
  $p = @($r.Json.propuestas)[0]
  Comprobar 'nueva: la apunta Alfonso, abierta' ($r.Estado -eq 200 -and $p.autor -eq 'alfonso' -and $p.estado -eq 'abierta')
  Comprobar 'nueva: texto intacto (salto de línea y tildes)' ($p.texto -eq "Pestaña de propuestas`ncon dos líneas y tildes: ñandú")

  $r = Pedir $cA @{ accion = 'comentar'; id = $p.id; texto = 'Buena idea' }
  $p2 = @($r.Json.propuestas)[0]
  Comprobar 'comentario de Álvaro' ($r.Estado -eq 200 -and @($p2.comentarios).Count -eq 1 -and $p2.comentarios[0].autor -eq 'alvaro')

  $r = Pedir $cA @{ accion = 'estado'; id = $p.id; estado = 'hecha' }
  $p3 = @($r.Json.propuestas)[0]
  Comprobar 'estado hecha, por Álvaro' ($r.Estado -eq 200 -and $p3.estado -eq 'hecha' -and $p3.estado_por -eq 'alvaro')

  Comprobar 'texto vacío, 400' ((Pedir $cA @{ accion = 'nueva'; texto = '   ' }).Estado -eq 400)
  Comprobar 'texto de más de 4.000, 400' ((Pedir $cA @{ accion = 'nueva'; texto = ('x' * 4001) }).Estado -eq 400)
  Comprobar 'estado inventado, 400' ((Pedir $cA @{ accion = 'estado'; id = $p.id; estado = 'borrada' }).Estado -eq 400)
  Comprobar 'comentar una que no existe, 404' ((Pedir $cA @{ accion = 'comentar'; id = 999; texto = 'x' }).Estado -eq 404)
  Comprobar 'acción inventada, 400' ((Pedir $cA @{ accion = 'borrar'; id = $p.id }).Estado -eq 400)

  $r = Pedir $cA @{ accion = 'nueva'; texto = 'Segunda' }
  Comprobar 'la más reciente, primero' (@($r.Json.propuestas)[0].texto -eq 'Segunda' -and @($r.Json.propuestas).Count -eq 2)

  if ($Pantalla) {
    if (-not $PlaywrightCore) { $PlaywrightCore = Get-ChildItem "$env:LOCALAPPDATA\npm-cache\_npx" -Recurse -Directory -Filter playwright-core -Depth 4 -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName }
    if (-not $PlaywrightCore) { throw 'No encuentro playwright-core: pásalo con -PlaywrightCore' }
    # D1 limpia para la pantalla: se vacían las dos tablas que acaba de llenar la prueba de la API.
    & npx wrangler d1 execute cuartillos --local --persist-to "$tmp\estado" --command "DELETE FROM propuestas_comentarios; DELETE FROM propuestas;" 2>&1 | Out-Null
    $repo = Split-Path $PSScriptRoot -Parent
    New-Item -ItemType Directory -Path "$tmp\sitio" | Out-Null
    Copy-Item (Join-Path $repo 'datos') "$tmp\sitio\datos" -Recurse
    Copy-Item (Join-Path $repo 'img') "$tmp\sitio\img" -Recurse
    $app = Get-Content (Join-Path $repo 'app.html') -Raw
    $app = [regex]::Replace($app, "var WORKER = '[^']*';", "var WORKER = 'http://127.0.0.1:$puerto';")
    [System.IO.File]::WriteAllText("$tmp\sitio\app.html", $app)
    $py = Start-Process python -ArgumentList '-m', 'http.server', 8766, '--bind', '127.0.0.1' -WorkingDirectory "$tmp\sitio" -PassThru -WindowStyle Hidden
    Start-Sleep 1
    $env:PLAYWRIGHT_CORE = $PlaywrightCore
    & node (Join-Path $PSScriptRoot 'probar-app-propuestas.mjs') 'http://127.0.0.1:8766/app.html' $cA $tmp
    if ($LASTEXITCODE) { $fallos++ }
    "Capturas: $tmp\propuestas-nueva.png y $tmp\propuestas-aceptada.png"
  }
}
finally {
  if ($py) { Stop-Process -Id $py.Id -Force -ErrorAction SilentlyContinue }
  if ($wr) { Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match "wrangler.*dev.*--port $puerto" -or $_.ParentProcessId -eq $wr.Id } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }; Stop-Process -Id $wr.Id -Force -ErrorAction SilentlyContinue }
  Pop-Location
}
if ($fallos) { "$fallos comprobaciones fallidas"; exit 1 } else { 'Todas las comprobaciones bien.' }
