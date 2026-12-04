@echo off
setlocal
cd /d "%~dp0"
echo === JARVIS AI FIXED START ===
if exist "frontend\node_modules\.vite" rmdir /s /q "frontend\node_modules\.vite"
if not exist "node_modules" npm install
if not exist "frontend\node_modules" npm --prefix frontend install
if not exist "backend\node_modules" npm --prefix backend install
node verify-project.mjs
if errorlevel 1 pause & exit /b 1
node verify-ui.mjs
if errorlevel 1 pause & exit /b 1
echo.
echo Starting JARVIS...
npm run dev
