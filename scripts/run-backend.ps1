Param()

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -Path (Join-Path $root "..\backend")

Write-Host "Starting Go backend..." -ForegroundColor Cyan
go run ./...

