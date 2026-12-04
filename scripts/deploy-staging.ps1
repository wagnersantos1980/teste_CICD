param(
  [Parameter(Mandatory=$true)][string]$Image,
  [Parameter(Mandatory=$true)][string]$DbPassword,
  [Parameter(Mandatory=$true)][string]$RootPassword
)
$env:IMAGE = $Image
$env:STAGING_DB_PASSWORD = $DbPassword
$env:STAGING_MYSQL_ROOT_PASSWORD = $RootPassword
docker compose -f deploy/compose.staging.yml up -d
if ($LASTEXITCODE -ne 0) { throw "Falha ao iniciar staging." }
Write-Host "Staging iniciado. Execute scripts/smoke-test.ps1 -Environment staging."
