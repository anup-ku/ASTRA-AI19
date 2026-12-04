# JARVIS + Google Gemini

## Ports
- Frontend: http://127.0.0.1:5173
- Backend: http://127.0.0.1:5000
- Health: http://127.0.0.1:5000/api/health
- Config status: http://127.0.0.1:5000/api/config-status

## Install
```powershell
npm install
npm run install:all
```

## Configure Google
```powershell
.\setup-google.bat
```

Then verify:
```powershell
.\check-google.bat
```

## Run
```powershell
npm run dev
```

Open:
http://127.0.0.1:5173

## Provider modes
- `gemini`: Gemini only
- `openai`: OpenAI only
- `auto`: Gemini first, OpenAI fallback
- `mock`: offline fallback only

Google key belongs in:
`backend/.env`

Variable:
`GEMINI_API_KEY=...`

Never put the secret in the frontend or commit it to GitHub.
