Param()

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -Path (Join-Path $root "..\frontend")

if (-Not (Test-Path "node_modules")) {
  Write-Host "Installing frontend dependencies..." -ForegroundColor Cyan
  npm install
}

Write-Host "Starting Next.js frontend..." -ForegroundColor Cyan
npm run dev

