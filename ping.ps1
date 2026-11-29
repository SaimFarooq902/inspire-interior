$B = "http://localhost:3000"
try {
  $r = Invoke-WebRequest -UseBasicParsing "$B/" -TimeoutSec 90
  Write-Output ("UP " + $r.StatusCode)
} catch {
  Write-Output ("DOWN " + $_.Exception.Message)
}
