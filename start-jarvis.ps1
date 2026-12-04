$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$root\backend'; npm run dev"
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$root\frontend'; npm run dev"
Write-Host 'JARVIS backend and frontend terminals started.' -ForegroundColor Green
Write-Host 'Backend:  http://127.0.0.1:5000' -ForegroundColor Cyan
Write-Host 'Frontend: http://127.0.0.1:5173' -ForegroundColor Cyan
