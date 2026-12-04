param(
  [Parameter(Mandatory=$false)]
  [ValidateSet("staging","production")]
  [string]$Environment = "staging"
)

$port = if ($Environment -eq "staging") { 3001 } else { 3002 }
$url = "http://localhost:$port/health"

Write-Host "Executando smoke test em $url"
try {
  $response = Invoke-RestMethod -Uri $url -Method Get -TimeoutSec 10
  if ($response.status -ne "ok" -or $response.database -ne "connected") {
    throw "Resposta de saúde inesperada."
  }
  Write-Host "APROVADO: API e banco responderam corretamente." -ForegroundColor Green
  exit 0
}
catch {
  Write-Error "FALHA no smoke test: $($_.Exception.Message)"
  exit 1
}
