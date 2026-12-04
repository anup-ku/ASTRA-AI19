$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$envFile = Join-Path $root 'backend\.env'

Write-Host ''
Write-Host 'JARVIS Google Gemini setup' -ForegroundColor Cyan
Write-Host 'Create your key at: https://aistudio.google.com/apikey' -ForegroundColor Gray
Write-Host ''

if (-not (Test-Path $envFile)) {
  Copy-Item (Join-Path $root 'backend\.env.example') $envFile
}

$key = Read-Host 'Paste your Google Gemini API key (AIza...)'
if ([string]::IsNullOrWhiteSpace($key)) { throw 'Gemini API key cannot be empty.' }

$text = Get-Content $envFile -Raw
$text = [regex]::Replace($text, '(?m)^AI_PROVIDER=.*$', 'AI_PROVIDER=gemini')
$text = [regex]::Replace($text, '(?m)^GEMINI_API_KEY=.*$', "GEMINI_API_KEY=$key")
$text = [regex]::Replace($text, '(?m)^GEMINI_MODEL=.*$', 'GEMINI_MODEL=gemini-3.7-flash')
Set-Content -Path $envFile -Value $text -Encoding UTF8

Write-Host ''
Write-Host 'Saved Google Gemini configuration to:' -ForegroundColor Green
Write-Host $envFile
Write-Host 'Restart the backend after this setup.' -ForegroundColor Yellow
