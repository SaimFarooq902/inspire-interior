foreach ($p in @('/', '/shop', '/checkout', '/cart', '/wishlist', '/story', '/admin/login')) {
  try {
    $r = Invoke-WebRequest -UseBasicParsing ("http://localhost:3000" + $p) -TimeoutSec 25
    Write-Output ("{0} {1}" -f $r.StatusCode, $p)
  }
  catch { Write-Output ("ERR " + $p) }
}
