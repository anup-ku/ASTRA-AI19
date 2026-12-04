@echo off
setlocal
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-google.ps1"
if errorlevel 1 (
  echo.
  echo Google Gemini setup failed. Read the error above.
  pause
  exit /b 1
)
echo.
echo Google Gemini configuration saved successfully.
echo Restart JARVIS with: npm run dev
pause
