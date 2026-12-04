@echo off
setlocal
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-openai.ps1"
if errorlevel 1 (
  echo.
  echo OpenAI setup failed. Read the error above.
  pause
  exit /b 1
)
echo.
echo OpenAI configuration saved successfully.
echo Restart JARVIS with: npm run dev
pause
