#requires -Version 7
<#
.SYNOPSIS
    Monta el vídeo de presentación de la app: fotogramas de grabar.mjs + música de musica.mjs.
.DESCRIPTION
    Lee <Carpeta>\lista.txt y <Carpeta>\duracion.txt (de grabar.mjs), genera la música de esa duración y
    compone un MP4 vertical (1080 x 1920, H.264 + AAC, 30 fps) listo para WhatsApp.
    Con -Musica usa esa pista (se recorta a la duración del vídeo, con fundido de entrada y de salida) en
    lugar de generarla. La del vídeo de 2026 es «Breezy Strings (Light Disco Beat)», de 9JackJack8, en
    Pixabay (https://pixabay.com/music/disco-breezy-strings-light-disco-beat-644464/, licencia de
    contenido de Pixabay: uso libre en obras, sin atribución; no se puede redistribuir la pista suelta,
    por eso el MP3 NO va al repo). SHA-256 del MP3 bajado el 2026-12-04:
    4ADA48898400D6625B6C3ABAEEA43294508928E2AFC88A25F97D05C0DC7711BE.
.EXAMPLE
    .\herramientas\video_app\montar.ps1 -Carpeta C:\ruta\video -Salida C:\ruta\video\app-cuartillos.mp4 `
        -Musica "$env:LOCALAPPDATA\cuartillos-video\musica\breezy-strings-light-disco-beat.mp3"
#>
param(
    [Parameter(Mandatory)] [string] $Carpeta,
    [Parameter(Mandatory)] [string] $Salida,
    [string] $Musica
)
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$dur = [double]::Parse((Get-Content (Join-Path $Carpeta 'duracion.txt') -Raw).Trim(), [cultureinfo]::InvariantCulture)
if ($Musica) {
    if (-not (Test-Path $Musica)) { throw "No existe la música $Musica" }
    $musica = (Resolve-Path $Musica).Path
} else {
    $musica = Join-Path $Carpeta 'musica.wav'
    node (Join-Path $repo 'herramientas\video_app\musica.mjs') --duracion $dur --salida $musica
    if ($LASTEXITCODE) { throw 'Falló la música' }
}
$finFundido = [math]::Max(0, $dur - 2.5).ToString('0.00', [cultureinfo]::InvariantCulture)
$af = "afade=t=in:st=0:d=0.6,afade=t=out:st=${finFundido}:d=2.5,volume=0.8"
Push-Location $Carpeta
try {
    ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i lista.txt -i $musica `
        -vf 'fps=30,format=yuv420p' -c:v libx264 -preset slow -crf 20 -profile:v high `
        -c:a aac -b:a 160k -af $af -t $dur -movflags +faststart $Salida
    if ($LASTEXITCODE) { throw 'Falló ffmpeg' }
} finally { Pop-Location }
$info = ffprobe -v error -show_entries format=duration,size -of default=nw=1 $Salida
"Escrito $Salida · $($info -join ' · ')"
