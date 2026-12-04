#requires -Version 7
<#
.SYNOPSIS
    Monta el vídeo de presentación de la app: fotogramas de grabar.mjs + música de musica.mjs.
.DESCRIPTION
    Lee <Carpeta>\lista.txt y <Carpeta>\duracion.txt (de grabar.mjs), genera la música de esa duración y
    compone un MP4 vertical (1080 x 1920, H.264 + AAC, 30 fps) listo para WhatsApp.
.EXAMPLE
    .\herramientas\video_app\montar.ps1 -Carpeta C:\ruta\video -Salida C:\ruta\video\app-cuartillos.mp4
#>
param(
    [Parameter(Mandatory)] [string] $Carpeta,
    [Parameter(Mandatory)] [string] $Salida
)
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$dur = [double]::Parse((Get-Content (Join-Path $Carpeta 'duracion.txt') -Raw).Trim(), [cultureinfo]::InvariantCulture)
$musica = Join-Path $Carpeta 'musica.wav'
node (Join-Path $repo 'herramientas\video_app\musica.mjs') --duracion $dur --salida $musica
if ($LASTEXITCODE) { throw 'Falló la música' }
Push-Location $Carpeta
try {
    ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i lista.txt -i $musica `
        -vf 'fps=30,format=yuv420p' -c:v libx264 -preset slow -crf 20 -profile:v high `
        -c:a aac -b:a 160k -af 'volume=0.8' -t $dur -movflags +faststart $Salida
    if ($LASTEXITCODE) { throw 'Falló ffmpeg' }
} finally { Pop-Location }
$info = ffprobe -v error -show_entries format=duration,size -of default=nw=1 $Salida
"Escrito $Salida · $($info -join ' · ')"
