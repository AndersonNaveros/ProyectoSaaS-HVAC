# Inicia PostgreSQL de HVAC sin borrar volumenes ni datos.
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Push-Location $root
try {
  if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw 'Docker no esta disponible. Instala o abre Docker Desktop.'
  }
  & docker info --format '{{.ServerVersion}}' *> $null
  if ($LASTEXITCODE -ne 0) {
    throw 'Docker Desktop no esta listo. Abre Docker Desktop, espera a que inicie el motor y vuelve a ejecutar este script.'
  }
  & docker compose version *> $null
  if ($LASTEXITCODE -ne 0) { throw 'No se encontro Docker Compose. Comprueba Docker Desktop.' }

  if (-not (Test-Path (Join-Path $root '.env'))) {
    throw 'No existe el archivo .env. Comprueba la configuracion local antes de crear un contenedor.'
  }
  Write-Host 'Iniciando PostgreSQL para HVAC Solutions...'
  & docker compose up -d db
  if ($LASTEXITCODE -ne 0) {
    Write-Host 'No se pudo iniciar la base de datos. Revisa los puertos y los registros:'
    & docker compose ps
    & docker compose logs --tail=30 db
    throw 'Docker Compose no pudo levantar PostgreSQL.'
  }
  $id = (& docker compose ps -q db | Out-String).Trim()
  if (-not $id) { throw 'El servicio db no tiene un contenedor. Revisa docker compose ps -a.' }
  $healthy = $false
  for ($i=0; $i -lt 30; $i++) {
    $health = (& docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' $id | Out-String).Trim()
    if ($health -eq 'healthy') { $healthy = $true; break }
    if ($health -eq 'unhealthy' -or $health -eq 'exited') { break }
    Start-Sleep -Seconds 2
  }
  & docker compose ps
  if (-not $healthy) {
    Write-Host 'PostgreSQL no llego al estado saludable. Ultimos registros:'
    & docker compose logs --tail=30 db
    throw 'Revisa el estado de PostgreSQL antes de iniciar Spring Boot.'
  }
  Write-Host 'PostgreSQL esta saludable. Ya puedes iniciar el backend con .\scripts\startBackend.ps1'
} finally { Pop-Location }
