$a = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$login = Invoke-WebRequest -UseBasicParsing -Uri http://localhost:3000/api/admin/auth -Method Post -Body (@{username = "admin"; password = "inspire2024" } | ConvertTo-Json) -ContentType "application/json" -WebSession $a
Write-Output ("Login: " + $login.StatusCode)
$adm = Invoke-WebRequest -UseBasicParsing -Uri http://localhost:3000/admin -WebSession $a
Write-Output ("Admin page: " + $adm.StatusCode + " len " + $adm.Content.Length + " hasStudio=" + ($adm.Content -match 'Content Studio'))
$prods = Invoke-RestMethod -Uri http://localhost:3000/api/admin/products
Write-Output ("Products rows: " + $prods.rows.Count)
# create a banner
$nb = Invoke-RestMethod -Uri http://localhost:3000/api/admin/banners -Method Post -Body (@{title = "Admin Test Banner"; subtitle = "Created from admin API"; image = "https://images.unsplash.com/photo-1512455177061-36ecf6ea53dc?w=800"; style = "craft"; visible = $true; sortOrder = 9; slot = "home"; ctaText = "Learn more"; ctaHref = "/story" } | ConvertTo-Json) -ContentType "application/json" -WebSession $a
Write-Output ("Created banner id: " + $nb.row.id)
$patch = Invoke-RestMethod -Uri ("http://localhost:3000/api/admin/banners") -Method Patch -Body (@{id = $nb.row.id; title = "Admin Test Banner EDITED" } | ConvertTo-Json) -ContentType "application/json" -WebSession $a
Write-Output ("Patched title: " + $patch.row.title)
$del = Invoke-RestMethod -Uri ("http://localhost:3000/api/admin/banners?id=" + $nb.row.id) -Method Delete -WebSession $a
Write-Output ("Deleted: " + $del.ok)
# unauth redirect check
try { Invoke-WebRequest -UseBasicParsing http://localhost:3000/admin -MaximumRedirection 0 | Out-Null; Write-Output "NO REDIRECT (bad)" } catch { Write-Output ("Unauth admin blocked: " + $_.Exception.Response.StatusCode.value__ ) }
