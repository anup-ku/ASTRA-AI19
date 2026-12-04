@echo off
setlocal
cd /d "%~dp0backend"
node -e "import('./src/config/env.js').then(m => { console.log({provider:m.env.aiProvider, model:m.env.aiModel, keyLoaded:Boolean(m.env.openaiApiKey), webSearchEnabled:m.env.enableWebSearch, envFile:m.env.envPath}); if(m.env.aiProvider!=='openai') process.exitCode=2; else if(!m.env.openaiApiKey) process.exitCode=3; })"
if errorlevel 3 echo ERROR: OPENAI_API_KEY is missing. Run ..\setup-openai.bat
if errorlevel 2 echo ERROR: AI_PROVIDER is not openai.
pause
