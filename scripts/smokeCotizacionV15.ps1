# Prueba de cotización real contra el backend local. CREA UN REGISTRO DE PRUEBA.
# Ejecutar únicamente en la base local con datos ficticios.
$ErrorActionPreference = 'Stop'
$base = 'http://127.0.0.1:8080/api'
Write-Host 'Verificando API de catálogo...' -ForegroundColor Cyan
$all = @(Invoke-RestMethod -Uri "$base/catalog" -Method Get)
$item = $all | Where-Object { $_.id -and $_.type -in @('PRODUCT','SERVICE') } | Select-Object -First 1
if (-not $item) { throw 'No existe un producto o servicio activo en la API de catálogo.' }
$payload = @{
  idempotencyKey = [guid]::NewGuid().ToString()
  contactName = 'Prueba automatizada V1.5'
  contactPhone = '999999999'
  contactEmail = 'prueba@example.invalid'
  companyName = 'Empresa de prueba'
  location = 'Lima (simulado)'
  notes = 'Solicitud ficticia generada para verificar el flujo V1.5'
  preferredContact = 'WHATSAPP'
  lines = @(@{ catalogItemId = [long]$item.id; quantity = 1 })
}
Write-Host 'Registrando solicitud de prueba en PostgreSQL...' -ForegroundColor Cyan
$created = Invoke-RestMethod -Uri "$base/solicitudes" -Method Post -ContentType 'application/json' -Body ($payload | ConvertTo-Json -Depth 8)
if (-not $created.code -or -not $created.token) { throw 'El backend no devolvio el codigo y token de seguimiento.' }
$tracked = Invoke-RestMethod -Uri "$base/tracking/lookup" -Method Post -ContentType 'application/json' -Body (@{token=$created.token} | ConvertTo-Json)
if ($tracked.code -ne $created.code -or @($tracked.lines).Count -lt 1) { throw 'La consulta de seguimiento no coincide con la solicitud creada.' }
Write-Host 'OK: catálogo conectado' -ForegroundColor Green
Write-Host 'OK: solicitud almacenada mediante API y PostgreSQL' -ForegroundColor Green
Write-Host 'OK: seguimiento disponible mediante token privado' -ForegroundColor Green
Write-Host "Referencia de prueba: $($created.code)" -ForegroundColor Green
Write-Host 'Nota: se creo un registro ficticio en la base local. El token privado no se imprime.'
