# Detiene PostgreSQL conservando los volumenes y los datos.
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Push-Location $root
try {
  & docker compose stop db
  if ($LASTEXITCODE -ne 0) { throw 'No se pudo detener PostgreSQL. Comprueba Docker Desktop.' }
  Write-Host 'PostgreSQL detenido. Los datos se conservan en el volumen Docker.'
  Write-Host 'Para volver a iniciarlo: .\scripts\startDatabase.ps1'
} finally { Pop-Location }
