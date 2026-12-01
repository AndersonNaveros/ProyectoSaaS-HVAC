param(
  [switch]$Publico,
  [string[]]$CorreosPermitidos
)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Push-Location $root
try {
  if (-not $Publico -and (-not $CorreosPermitidos -or $CorreosPermitidos.Count -eq 0)) {
    throw 'Indica -CorreosPermitidos "profesor@universidad.edu" para acceso por correo o -Publico para una demostracion publica con datos ficticios.'
  }
  if (-not (Get-Command cloudflared -ErrorAction SilentlyContinue)) {
    throw 'cloudflared no esta instalado. Instala con: winget install --id Cloudflare.cloudflared --exact. Luego abre una nueva terminal.'
  }
  $api = 'http://127.0.0.1:8080/api/catalog'
  try { $null = Invoke-RestMethod -Uri $api -Method Get -TimeoutSec 10 }
  catch { throw 'El backend no responde en 8080. En otra terminal ejecuta .\scripts\startDatabase.ps1 y .\scripts\startBackend.ps1. Detalle: ' + $_.Exception.Message }

  Write-Host 'Compilando el frontend actual...'
  Push-Location (Join-Path $root 'frontend')
  try { & npm.cmd run build; if ($LASTEXITCODE -ne 0) { throw 'Fallo la compilacion de React.' } }
  finally { Pop-Location }

  Write-Host 'Iniciando Caddy en 127.0.0.1:8090...'
  & docker compose -f .\deploy\previewCompose.yml up -d
  if ($LASTEXITCODE -ne 0) { throw 'Fallo el inicio de Caddy. Revisa Docker Desktop.' }
  try { $null = Invoke-RestMethod -Uri 'http://127.0.0.1:8090/api/catalog' -Method Get -TimeoutSec 12 }
  catch { throw 'Caddy no puede consultar el backend. Revisa docker compose -f .\deploy\previewCompose.yml logs --tail=80' }

  Write-Host 'Servidor de vista previa verificado. El enlace HTTPS aparecera a continuacion.'
  $arguments = @('tunnel', '--url', 'http://127.0.0.1:8090')
  if ($Publico) {
    Write-Warning 'Demo publica: cualquier persona con el enlace puede abrir el sitio. Usa SOLO cuentas y registros ficticios.'
  } else {
    foreach ($correo in $CorreosPermitidos) {
      if ($correo -notmatch '^[^@\s]+@[^@\s]+\.[^@\s]+$') { throw "Correo invalido: $correo" }
      $arguments += @('--allowed-mail', $correo)
    }
  }
  & cloudflared @arguments
} finally {
  Pop-Location
}
