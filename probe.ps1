try {
  $r = Invoke-WebRequest -UseBasicParsing http://localhost:3000/ -TimeoutSec 20
  Write-Output ("UP " + $r.StatusCode)
} catch {
  Write-Output ("DOWN " + $_.Exception.Message)
}
