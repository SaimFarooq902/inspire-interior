$B = "http://localhost:3000"
$p = @("/", "/shop", "/customizer", "/materials", "/projects", "/contact", "/track", "/account", "/cart", "/wishlist", "/checkout", "/story", "/admin", "/admin/login")
foreach ($x in $p) {
  try { $r = Invoke-WebRequest -UseBasicParsing ($B + $x) -TimeoutSec 30 -MaximumRedirection 5; Write-Output ($r.StatusCode.ToString() + " " + $x) }
  catch { Write-Output ("ERR " + $x + " :: " + $_.Exception.Response.StatusCode.value__) }
}
# admin authed page check
$a = New-Object Microsoft.PowerShell.Commands.WebRequestSession
Invoke-RestMethod -Uri "$B/api/admin/auth" -Method Post -Body (@{username = "admin"; password = "inspire2024" } | ConvertTo-Json) -ContentType "application/json" -WebSession $a | Out-Null
