@echo off
setlocal
cd /d "%~dp0"
if not exist node_modules (echo Installing root dependencies... & npm install)
if not exist frontend\node_modules (echo Installing frontend dependencies... & npm --prefix frontend install)
if not exist backend\node_modules (echo Installing backend dependencies... & npm --prefix backend install)
echo.
echo Starting JARVIS AI...
npm run dev
