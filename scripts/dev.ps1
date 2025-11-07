Param()

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendScript = Join-Path $scriptDir "run-backend.ps1"
$frontendScript = Join-Path $scriptDir "run-frontend.ps1"

Write-Host "Launching backend and frontend in separate PowerShell windows..." -ForegroundColor Cyan

Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", $backendScript
Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", $frontendScript

Write-Host "Processes started." -ForegroundColor Green

