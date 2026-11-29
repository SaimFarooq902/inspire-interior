$B = "http://localhost:3000"
Write-Output "=== CUSTOMER JOURNEY (fresh) ==="
$s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$email = "buyer$(Get-Random -Maximum 99999)@test.ae"
$reg = Invoke-RestMethod -Uri "$B/api/account" -Method Post -Body (@{action = "register"; name = "Test Buyer"; email = $email; password = "password123"; phone = "0501234567" } | ConvertTo-Json) -ContentType "application/json" -WebSession $s
Write-Output ("registered: " + $reg.customer.email)
Invoke-RestMethod -Uri "$B/api/account" -Method Post -Body (@{action = "login"; email = $email; password = "password123" } | ConvertTo-Json) -ContentType "application/json" -WebSession $s | Out-Null
Write-Output "login OK"
Invoke-RestMethod -Uri "$B/api/cart" -Method Post -Body (@{productId = 13; qty = 2 } | ConvertTo-Json) -ContentType "application/json" -WebSession $s | Out-Null
Write-Output "cart add OK"
$c = Invoke-RestMethod -Uri "$B/api/coupon" -Method Post -Body (@{code = "WELCOME10"; subtotal = 25800 } | ConvertTo-Json) -ContentType "application/json" -WebSession $s
Write-Output ("coupon valid: " + $c.valid + " discount: " + $c.discount)
$co = Invoke-RestMethod -Uri "$B/api/checkout" -Method Post -Body (@{name = "Test Buyer"; email = $email; phone = "0501234567"; address = "Villa 9"; emirate = "Dubai"; couponCode = "WELCOME10"; paymentMethod = "bank" } | ConvertTo-Json) -ContentType "application/json" -WebSession $s
Write-Output ("order: " + $co.orderNumber + " total: " + $co.total)
$pay = Invoke-RestMethod -Uri "$B/api/payment" -Method Post -Body (@{orderNumber = $co.orderNumber } | ConvertTo-Json) -ContentType "application/json" -WebSession $s
Write-Output ("payment: " + $pay.status + " :: " + $pay.message)
$tr = Invoke-RestMethod -Uri ("$B/api/track?number=" + $co.orderNumber + "&email=" + $email)
Write-Output ("track stage: " + $tr.order.status + " idx " + $tr.order.stageIndex)
try { Invoke-RestMethod -Uri ("$B/api/track?number=" + $co.orderNumber + "&email=wrong@x.ae") | Out-Null; Write-Output "LEAK!!" } catch { Write-Output ("cross-customer tracking blocked: " + $_.Exception.Response.StatusCode.value__) }
$q = Invoke-RestMethod -Uri "$B/api/quotation" -Method Post -Body (@{name = "Test Buyer"; email = $email; productType = "Solid Wood Door"; material = "American Walnut"; width = 100; height = 240; qty = 1; estimate = 5000 } | ConvertTo-Json) -ContentType "application/json" -WebSession $s
Write-Output ("quotation ref: " + $q.ref)
Invoke-RestMethod -Uri "$B/api/lead" -Method Post -Body (@{kind = "contact"; name = "Test Buyer"; email = $email; message = "Hello" } | ConvertTo-Json) -ContentType "application/json" -WebSession $s | Out-Null
Invoke-RestMethod -Uri "$B/api/newsletter" -Method Post -Body (@{email = $email } | ConvertTo-Json) -ContentType "application/json" | Out-Null
Write-Output "lead + newsletter OK"

Write-Output "=== ADMIN JOURNEY ==="
$a = New-Object Microsoft.PowerShell.Commands.WebRequestSession
Invoke-RestMethod -Uri "$B/api/admin/auth" -Method Post -Body (@{username = "admin"; password = "inspire2024" } | ConvertTo-Json) -ContentType "application/json" -WebSession $a | Out-Null
$st = Invoke-RestMethod -Uri "$B/api/admin/stats" -WebSession $a
Write-Output ("stats: sales=" + $st.totalSales + " orders=" + $st.totalOrders + " pending=" + $st.pendingOrders + " quotes=" + $st.newQuotes + " customers=" + $st.customers)
$orders = Invoke-RestMethod -Uri "$B/api/admin/orders" -WebSession $a
$newOrder = ($orders.rows | Where-Object { $_.number -eq $co.orderNumber })[0]
$v = Invoke-RestMethod -Uri "$B/api/admin/payments/verify" -Method Post -Body (@{orderId = $newOrder.id; decision = "paid"; reference = "TRN-TEST-1" } | ConvertTo-Json) -ContentType "application/json" -WebSession $a
Write-Output ("payment verified: " + $v.paymentStatus)
$pv = Invoke-RestMethod -Uri "$B/api/admin/orders" -Method Patch -Body (@{id = $newOrder.id; status = "production" } | ConvertTo-Json) -ContentType "application/json" -WebSession $a
Write-Output ("order status set to: " + $pv.row.status)
$tr2 = Invoke-RestMethod -Uri ("$B/api/track?number=" + $co.orderNumber + "&email=" + $email)
Write-Output ("customer sees stage: " + $tr2.order.status + " / production: " + $tr2.order.production.stage)
$quotes = Invoke-RestMethod -Uri "$B/api/admin/quotations" -WebSession $a
$qRow = ($quotes.rows | Where-Object { $_.email -eq $email })[0]
Invoke-RestMethod -Uri "$B/api/admin/quotations" -Method Patch -Body (@{id = $qRow.id; adminPrice = 5200; status = "priced" } | ConvertTo-Json) -ContentType "application/json" -WebSession $a | Out-Null
Invoke-RestMethod -Uri "$B/api/admin/quotations" -Method Patch -Body (@{id = $qRow.id; status = "converted" } | ConvertTo-Json) -ContentType "application/json" -WebSession $a | Out-Null
Write-Output ("quotation " + $qRow.ref + " priced and converted to order")
$nc = Invoke-RestMethod -Uri "$B/api/admin/coupons" -Method Post -Body (@{code = "TEST$(Get-Random -Maximum 999)"; type = "percent"; value = 20; minOrder = 500; active = $true } | ConvertTo-Json) -ContentType "application/json" -WebSession $a
Write-Output ("created coupon: " + $nc.row.code)
$na = Invoke-RestMethod -Uri "$B/api/admin/announcements" -Method Post -Body (@{text = "Flash test announcement"; ctaText = "Go"; ctaHref = "/shop"; active = $true; sortOrder = 5 } | ConvertTo-Json) -ContentType "application/json" -WebSession $a
Write-Output ("created announcement id: " + $na.row.id)
Invoke-RestMethod -Uri ("$B/api/admin/announcements?id=" + $na.row.id) -Method Delete -WebSession $a | Out-Null
Write-Output "announcement delete OK"
$pc = Invoke-RestMethod -Uri "$B/api/payment" -Method Post -Body (@{orderNumber = $co.orderNumber } | ConvertTo-Json) -ContentType "application/json" -WebSession $s
Write-Output ("card payment honest state: " + $pc.status)
$noauth = New-Object Microsoft.PowerShell.Commands.WebRequestSession
try { Invoke-WebRequest -UseBasicParsing "$B/api/admin/orders" -WebSession $noauth | Out-Null; Write-Output "ADMIN LEAK!!" } catch { Write-Output ("admin API blocked without login: " + $_.Exception.Response.StatusCode.value__) }
