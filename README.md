# JARVIS AI — Complete Local Digital Worker

This project is a local-first JARVIS dashboard inspired by the supplied UI reference. It includes a React/Vite frontend and Node/Express backend.

## Active features
- Futuristic dashboard UI
- Chat with OpenAI Responses API
- Optional current web search via OpenAI tool support
- Browser speech recognition and speech synthesis
- Voice commands mapped to safe local actions
- Open Website / Open VS Code / Snipping Tool
- Create Markdown documents and local email drafts
- Create Excel-compatible CSV files
- Generate activity reports
- File upload, list, delete, and text-preview analysis
- Memory center
- Tasks and realtime task progress via Socket.IO
- Agents/workers registry
- Calendar/reminders stored locally
- Settings and integration status
- JSON/CSV data export
- Local authentication with JWT
- Safe fallback/mock mode when no API key is configured

## Requirements
- Windows 10/11 recommended for local computer actions
- Node.js 20+ (Node 24 also works)
- Chrome or Edge for browser voice input
- Optional OpenAI API key for real AI and web search

## Install
From the project root:

```powershell
npm install
npm run install:all
```

## Configure OpenAI
Edit `backend/.env`:

```env
AI_PROVIDER=openai
OPENAI_API_KEY=YOUR_REAL_OPENAI_API_KEY
AI_MODEL=gpt-5.6-luna
AI_ENABLE_WEB_SEARCH=true
```

Never commit or share the API key.

OpenAI currently documents GPT-5.6 Luna as a cost-sensitive, high-volume model and lists the Responses API plus Web Search and Computer Use among supported tools. See the official model docs before selecting production models.

## Run
Single command from root:

```powershell
npm run dev
```

Or in two terminals:

```powershell
cd backend
npm run dev
```

```powershell
cd frontend
npm run dev
```

Open:

`http://127.0.0.1:5173`

Backend health:

`http://127.0.0.1:5000/api/health`

## Voice
Use Chrome/Edge. Allow microphone access. Select EN/HI/US in the command bar. JARVIS uses the browser's SpeechRecognition/SpeechSynthesis APIs for local voice interaction.

## Computer actions
Local computer actions are intentionally allowlisted. The assistant can open websites, launch VS Code (if the `code` command exists), and launch Windows Snipping Tool. It does not execute arbitrary shell commands or destructive file operations from chat.

## External integrations
The Integrations page includes connector slots for email, calendar and GitHub. The local reminder system is active without external credentials. Real Gmail/Outlook/Google Calendar/GitHub OAuth requires your own credentials and connector implementation.

## Data
Persistent local data lives in `backend/storage/data.json`. Uploaded files go to `backend/storage/uploads`; generated documents/reports go to `backend/storage/outputs`.

Use Data Export to download JSON and CSV backups.

## Important Windows fix: store.js exports
The backend uses `readStore()` and `updateStore()` from `backend/src/utils/store.js`. If you see an error such as:

`SyntaxError: The requested module '../utils/store.js' does not provide an export named 'readStore'`

make sure the project is using the included `backend/src/utils/store.js` from this package. Do not replace it with a controller file. The included store also serializes writes to prevent concurrent JSON corruption.

## Startup
From the project root:

```powershell
npm install
npm run install:all
npm run dev
```

Frontend: http://127.0.0.1:5173
Backend: http://127.0.0.1:5000
Health: http://127.0.0.1:5000/api/health

## Google Gemini provider (recommended)

Run `setup-google.bat`, then restart JARVIS. The key is stored only in `backend/.env` as `GEMINI_API_KEY`.
Default provider is `gemini` and default model is `gemini-3.6-flash`. Current questions can use Google's built-in `google_search` tool when `AI_ENABLE_WEB_SEARCH=true`.

Optional fallback: set `AI_PROVIDER=auto`, configure both keys, and JARVIS will try Gemini first and OpenAI second.
