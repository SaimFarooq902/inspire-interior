$B = "http://localhost:3000"
function Try-Call($name, $scriptBlock) {
  try { $r = & $scriptBlock; Write-Output ("OK   {0} => {1}" -f $name, ($r | ConvertTo-Json -Depth 4 -Compress)) }
  catch {
    $code = ""
    if ($_.Exception.Response) { $code = $_.Exception.Response.StatusCode.value__ }
    $body = ""
    try {
      $sr = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
      $body = $sr.ReadToEnd()
    }
    catch {}
    Write-Output ("FAIL {0} => {1} {2}" -f $name, $code, $body)
  }
}

Write-Output "=== PAGE STATUS ==="
foreach ($p in @('/', '/shop', '/customizer', '/materials', '/projects', '/contact', '/track', '/account', '/cart', '/wishlist', '/checkout', '/story', '/admin/login')) {
  try { $r = Invoke-WebRequest -UseBasicParsing ($B + $p) -TimeoutSec 30; Write-Output ("{0} {1}" -f $r.StatusCode, $p) } catch { Write-Output ("ERR {0} {1}" -f $_.Exception.Response.StatusCode.value__, $p) }
}

$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$J = "application/json"

Try-Call "account/register" { Invoke-RestMethod -Uri "$B/api/account" -Method Post -Body (@{action = "register"; name = "Test Buyer"; email = "buyer@test.ae"; password = "password123"; phone = "0501234567" } | ConvertTo-Json) -ContentType $J -WebSession $s }
Try-Call "cart add" { Invoke-RestMethod -Uri "$B/api/cart" -Method Post -Body (@{productId = 1; qty = 2 } | ConvertTo-Json) -ContentType $J -WebSession $s }
Try-Call "cart get" { Invoke-RestMethod -Uri "$B/api/cart" -WebSession $s }
Try-Call "coupon" { Invoke-RestMethod -Uri "$B/api/coupon" -Method Post -Body (@{code = "WELCOME10"; subtotal = 25800 } | ConvertTo-Json) -ContentType $J -WebSession $s }
Try-Call "checkout" { Invoke-RestMethod -Uri "$B/api/checkout" -Method Post -Body (@{name = "Test Buyer"; email = "buyer@test.ae"; phone = "0501234567"; address = "Villa 9"; emirate = "Dubai"; couponCode = "WELCOME10"; paymentMethod = "bank" } | ConvertTo-Json) -ContentType $J -WebSession $s }
Try-Call "track" { Invoke-RestMethod -Uri "$B/api/track?number=ORD-XXX&email=buyer@test.ae" }
Try-Call "quotation" { Invoke-RestMethod -Uri "$B/api/quotation" -Method Post -Body (@{name = "Test Buyer"; email = "buyer@test.ae"; productType = "Solid Wood Door"; material = "American Walnut"; width = 100; height = 240; qty = 1; estimate = 5000 } | ConvertTo-Json) -ContentType $J -WebSession $s }
Try-Call "lead" { Invoke-RestMethod -Uri "$B/api/lead" -Method Post -Body (@{kind = "contact"; name = "Test Buyer"; email = "buyer@test.ae"; message = "Hello" } | ConvertTo-Json) -ContentType $J -WebSession $s }
Try-Call "newsletter" { Invoke-RestMethod -Uri "$B/api/newsletter" -Method Post -Body (@{email = "buyer@test.ae" } | ConvertTo-Json) -ContentType $J }

$a = New-Object Microsoft.PowerShell.Commands.WebRequestSession
Try-Call "admin auth" { Invoke-RestMethod -Uri "$B/api/admin/auth" -Method Post -Body (@{username = "admin"; password = "inspire2024" } | ConvertTo-Json) -ContentType $J -WebSession $a }
Try-Call "admin stats" { Invoke-RestMethod -Uri "$B/api/admin/stats" -WebSession $a }
Try-Call "admin orders" { Invoke-RestMethod -Uri "$B/api/admin/orders" -WebSession $a }
Try-Call "admin quotations" { Invoke-RestMethod -Uri "$B/api/admin/quotations" -WebSession $a }
Try-Call "admin coupons" { Invoke-RestMethod -Uri "$B/api/admin/coupons" -WebSession $a }
Try-Call "admin announcements" { Invoke-RestMethod -Uri "$B/api/admin/announcements" -WebSession $a }
