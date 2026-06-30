$connections = Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue
if (-not $connections) {
  Write-Host "Port 5000 is free."
  exit 0
}

$connections | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object {
  Write-Host "Stopping process $_ on port 5000"
  Stop-Process -Id $_ -Force
}
