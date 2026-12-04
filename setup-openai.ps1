$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Join-Path $root 'backend'
$envFile = Join-Path $backend '.env'
$key = Read-Host 'Paste your OpenAI API key (sk-...)'
$key = $key.Trim()
if ([string]::IsNullOrWhiteSpace($key)) { throw 'No API key entered.' }
if ($key -notmatch '^sk-') { throw 'The key should normally start with sk-.' }

@"
PORT=5000
HOST=127.0.0.1
CLIENT_URL=http://127.0.0.1:5173
JWT_SECRET=jarvis-local-development-secret
AI_PROVIDER=openai
OPENAI_API_KEY=$key
AI_MODEL=gpt-5.6-luna
AI_ENABLE_WEB_SEARCH=true
AI_FALLBACK_TO_MOCK_ON_QUOTA=false
UPLOAD_DIR=storage/uploads
MAX_FILE_MB=20
"@ | Set-Content -Encoding utf8 $envFile

Push-Location $backend
node -e "import('./src/config/env.js').then(m => console.log({provider:m.env.aiProvider,model:m.env.aiModel,keyLoaded:Boolean(m.env.openaiApiKey),envFile:m.env.envPath}))"
Pop-Location
Write-Host ''
Write-Host 'Saved backend/.env. Restart JARVIS with: npm run dev'
