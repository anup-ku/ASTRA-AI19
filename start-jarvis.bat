@echo off
setlocal
cd /d "%~dp0"

echo === JARVIS AI ===
echo Installing/refreshing dependencies...
call npm install
if errorlevel 1 goto :error
call npm --prefix backend install
if errorlevel 1 goto :error
call npm --prefix frontend install
if errorlevel 1 goto :error

echo Starting JARVIS frontend + backend...
call npm run dev
exit /b %errorlevel%

:error
echo.
echo JARVIS setup failed. Read the error above.
pause
exit /b 1
