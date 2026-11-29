$B = "http://localhost:3000"
# Probe whether the [region] catch-all matches /uae at all.
# /shop is a static page; /uae should hit our dynamic route.
try {
  $r = Invoke-WebRequest -UseBasicParsing "$B/uae" -TimeoutSec 30
  Write-Output ("/uae -> " + $r.StatusCode)
}
catch {
  Write-Output ("/uae -> ERR " + $_.Exception.Response.StatusCode.value__)
}
try {
  $r2 = Invoke-WebRequest -UseBasicParsing "$B/shop" -TimeoutSec 30
  Write-Output ("/shop -> " + $r2.StatusCode)
}
catch {
  Write-Output ("/shop -> ERR")
}
