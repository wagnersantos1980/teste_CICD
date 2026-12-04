param(
  [Parameter(Mandatory=$true)][string]$Image,
  [Parameter(Mandatory=$true)][string]$DbPassword,
  [Parameter(Mandatory=$true)][string]$RootPassword
)
$env:IMAGE = $Image
$env:PROD_DB_PASSWORD = $DbPassword
$env:PROD_MYSQL_ROOT_PASSWORD = $RootPassword
docker compose -f deploy/compose.production.yml up -d
if ($LASTEXITCODE -ne 0) { throw "Falha ao iniciar produção simulada." }
Write-Host "Produção simulada iniciada. Execute scripts/smoke-test.ps1 -Environment production."
