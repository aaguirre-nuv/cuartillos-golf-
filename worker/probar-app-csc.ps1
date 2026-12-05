# Prueba de la convocatoria CSC de app.html contra el Worker en local (docs/inscripciones-csc.md).
#
# Uso (PowerShell 7):  pwsh -File worker/probar-app-csc.ps1 [-PlaywrightCore <ruta a node_modules\playwright-core>]
#
# Copia el sitio (app.html, datos/, img/) a una carpeta temporal, cambia su csc2.json por uno de prueba
# (igual que probar-csc.ps1: ES abierto dentro de 15 días, FS de ayer, un elegible de ES sin altaRFGM),
# apunta WORKER de la copia al Worker local, arranca los dos servidores y recorre la pantalla con
# probar-app-csc.mjs en un Edge propio sin ventana (no usa el navegador compartido de la máquina).
# Deja dos capturas a 390 px en la carpeta temporal. No toca nada publicado ni la D1 de Cloudflare.

param([string]$PlaywrightCore = $env:PLAYWRIGHT_CORE)
$ErrorActionPreference = 'Stop'
if (-not $PlaywrightCore) {
  $PlaywrightCore = Get-ChildItem "$env:LOCALAPPDATA\npm-cache\_npx" -Recurse -Directory -Filter playwright-core -Depth 4 -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
}
if (-not $PlaywrightCore) { throw 'No encuentro playwright-core: pásalo con -PlaywrightCore' }
$repo = Split-Path $PSScriptRoot -Parent
$tmp = Join-Path $env:TEMP 'cuartillos-prueba-app-csc'
if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
New-Item -ItemType Directory -Path "$tmp\sitio" | Out-Null
$clave = 'clave-de-prueba-0123456789'
$puertoSitio = 8765; $puertoWorker = 8787
$S = "http://127.0.0.1:$puertoSitio"; $W = "http://127.0.0.1:$puertoWorker"

# ---------- copia del sitio con datos de prueba
Copy-Item (Join-Path $repo 'datos') "$tmp\sitio\datos" -Recurse
Copy-Item (Join-Path $repo 'img') "$tmp\sitio\img" -Recurse
$app = Get-Content (Join-Path $repo 'app.html') -Raw
$app = [regex]::Replace($app, "var WORKER = '[^']*';", "var WORKER = '$W';")
[System.IO.File]::WriteAllText("$tmp\sitio\app.html", $app)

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
[System.IO.File]::WriteAllText("$tmp\sitio\datos\csc2.json", ($c2 | ConvertTo-Json -Depth 50 -Compress))

# ---------- servidores y recorrido
foreach ($pt in $puertoWorker, $(if ($puertoSitio) { $puertoSitio } else { $puertoDatos })) { if (Get-NetTCPConnection -LocalPort $pt -State Listen -ErrorAction SilentlyContinue) { throw "El puerto $pt ya está ocupado por otro proceso: ciérralo antes de probar" } }
$py = Start-Process python -ArgumentList '-m', 'http.server', $puertoSitio, '--bind', '127.0.0.1' -WorkingDirectory "$tmp\sitio" -PassThru -WindowStyle Hidden
Push-Location (Join-Path $repo 'worker')
try {
  & npx wrangler d1 execute cuartillos --local --persist-to "$tmp\estado" --file esquema.sql 2>&1 | Out-Null
  $wr = Start-Process pwsh -ArgumentList '-NoProfile', '-Command',
    "npx wrangler dev --local --port $puertoWorker --persist-to '$tmp\estado' --var DATOS_URL:$S/datos/ --var ORIGEN_EXTRA:$S --var CLAVE_ALVARO:$clave --var GD_PRUEBA:1 *> '$tmp\wrangler.log'" -PassThru -WindowStyle Hidden
  $listo = $false
  for ($i = 0; $i -lt 60 -and -not $listo; $i++) {
    Start-Sleep 1
    try { Invoke-WebRequest "$W/nada" -SkipHttpErrorCheck -TimeoutSec 2 | Out-Null; $listo = $true } catch {}
  }
  if (-not $listo) { Get-Content "$tmp\wrangler.log" -Tail 20; throw 'wrangler dev no arrancó' }
  $env:PLAYWRIGHT_CORE = $PlaywrightCore
  & node (Join-Path $PSScriptRoot 'probar-app-csc.mjs') "$S/app.html" $jugA $jugB $sinAlta $clave $tmp
  # El Excel que genera la app para el campo tiene que abrirse como un Excel de verdad.
  if (Test-Path "$tmp\inscritos.xlsx") {
    & python -c "import openpyxl,sys; ws=openpyxl.load_workbook(sys.argv[1]).active; f=[[c for c in r] for r in ws.iter_rows(values_only=True)]; print('Excel: %d filas · cabecera %s · primera %s' % (len(f), f[0], f[1]))" "$tmp\inscritos.xlsx"
  } else { Write-Host 'FALLO  no se descargó el Excel' -ForegroundColor Red }
  Write-Host "Capturas: $tmp\csc-socio.png y $tmp\csc-organizador.png"
}
finally {
  Pop-Location
  if ($wr) { Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match "wrangler.*dev.*--port $puertoWorker" -or $_.ParentProcessId -eq $wr.Id } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }; Stop-Process -Id $wr.Id -Force -ErrorAction SilentlyContinue }
  if ($py) { Stop-Process -Id $py.Id -Force -ErrorAction SilentlyContinue }
}
