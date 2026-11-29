$B = "http://localhost:3000"
Write-Output "=== ADMIN JOURNEY ==="
$a = New-Object Microsoft.PowerShell.Commands.WebRequestSession
try { Invoke-RestMethod -Uri "$B/api/admin/auth" -Method Post -Body (@{username = "admin"; password = "inspire2024" } | ConvertTo-Json) -ContentType "application/json" -WebSession $a | Out-Null; Write-Output "admin login OK" } catch { Write-Output ("admin login FAIL: " + $_.Exception.Response.StatusCode.value__) }
try { $st = Invoke-RestMethod -Uri "$B/api/admin/stats" -WebSession $a; Write-Output ("stats: sales=" + $st.totalSales + " orders=" + $st.totalOrders + " pending=" + $st.pendingOrders + " quotes=" + $st.newQuotes + " customers=" + $st.customers) } catch { Write-Output ("stats FAIL " + $_.Exception.Response.StatusCode.value__) }
foreach ($m in @("orders", "quotations", "products", "coupons", "announcements", "banners", "customers", "leads")) {
  try { $r = Invoke-RestMethod -Uri "$B/api/admin/$m" -WebSession $a; Write-Output ("GET $m OK rows=" + @($r.rows).Count) } catch { Write-Output ("GET $m FAIL " + $_.Exception.Response.StatusCode.value__) }
}
# unauthorized admin check
$noauth = New-Object Microsoft.PowerShell.Commands.WebRequestSession
try { Invoke-WebRequest -UseBasicParsing "$B/api/admin/orders" -WebSession $noauth | Out-Null; Write-Output "ADMIN LEAK!!" } catch { Write-Output ("admin API blocked without login: " + $_.Exception.Response.StatusCode.value__) }
