@echo off
setlocal
cd /d "%~dp0"

echo ======================================
echo JARVIS AI - Windows Launcher
echo ======================================

if not exist "backend\.env" goto :needenv
for /f "delims=" %%A in ('powershell -NoProfile -Command "(Get-Content 'backend\.env' | Where-Object {$_ -match '^OPENAI_API_KEY='}) -replace '^OPENAI_API_KEY=',''"') do set KEY=%%A
if "%KEY%"=="" goto :needenv

goto :run

:needenv
echo.
echo OPENAI_API_KEY is not configured.
echo Running setup-openai.bat...
call "%~dp0setup-openai.bat"
if errorlevel 1 exit /b 1

:run
echo Starting JARVIS...
call npm run dev
exit /b %errorlevel%
