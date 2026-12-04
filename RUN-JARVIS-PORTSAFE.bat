@echo off
setlocal
cd /d "%~dp0"

echo ========================================
echo JARVIS AI - PORT SAFE START
echo Backend  : http://127.0.0.1:5000
echo Frontend : http://127.0.0.1:5173
echo ========================================

call npm run check:ports
if errorlevel 1 (
  echo.
  echo Port check failed. Stop the process using port 5000 or 5173.
  pause
  exit /b 1
)

call npm run dev
exit /b %errorlevel%
