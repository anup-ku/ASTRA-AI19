# JARVIS AI — Complete Run Guide

## 1) Install Node.js
Use Node.js 20+ (Node 24 is fine).

## 2) Open the project
Open the extracted project root in VS Code. The root must contain `frontend`, `backend`, and `package.json`.

## 3) Install dependencies
From the root terminal:

```powershell
npm install
npm run install:all
```

Or double-click `RUN_JARVIS.bat` to auto-install missing dependencies and start both servers.

## 4) Configure OpenAI (optional but required for real AI/current web data)
Open `backend/.env` and set:

```env
AI_PROVIDER=openai
OPENAI_API_KEY=YOUR_REAL_OPENAI_API_KEY
AI_MODEL=gpt-5.6-luna
AI_ENABLE_WEB_SEARCH=true
```

OpenAI currently documents GPT-5.6 Luna as the cost-sensitive, high-volume GPT-5.6 model and lists the Responses API and Web Search among its supported capabilities. See the official model guidance at https://developers.openai.com/api/docs/models/gpt-5.6-luna and https://developers.openai.com/api/docs/models.

## 5) Start
From the project root:

```powershell
npm run dev
```

You should see:

- Backend: `http://127.0.0.1:5000`
- Frontend: `http://127.0.0.1:5173`

Open the frontend URL in Chrome or Edge.

## 6) Login
Create a local JARVIS account on first launch. The current storage is local and JSON-based.

## 7) Voice
Allow microphone permission in Chrome/Edge. The Voice page and command bar use browser speech recognition and speech synthesis. Select EN, HI or US voice language.

## 8) Dashboard actions that really execute locally
- Open Website: opens an HTTP/HTTPS URL in the default browser.
- Open VS Code: launches the `code` command if installed.
- Create Document: writes a Markdown document to `backend/storage/outputs`.
- Write Email: writes a local email draft to `backend/storage/outputs`.
- Analyze Files: lists and previews supported text-like uploads and returns metadata for other files.
- Create Excel: creates Excel-compatible CSV output.
- Generate Report: creates a local Markdown activity report.
- Take Screenshot: launches Windows Snipping Tool on Windows.
- Reminders: create local persistent reminders.

The system does **not** execute arbitrary shell commands or destructive actions from chat.

## 9) Online data
Enable Web in the command bar or ask a time-sensitive question such as:

`What is the latest technology news today?`

When Web Search is enabled and the configured model/tool is available, the backend requests the OpenAI Web Search tool through the Responses API.

## 10) Data location
- Database: `backend/storage/data.json`
- Uploads: `backend/storage/uploads`
- Generated outputs: `backend/storage/outputs`

Use Data Export to download JSON/CSV backups.

## 11) If OpenAI returns errors
- 401: replace the API key and restart the backend.
- 429 rate limit: wait and retry; this project already retries short-lived rate-limit responses.
- 429 quota/billing: check API project billing/credits; code cannot bypass unavailable quota.

## 12) External integrations
The Integrations page provides local connector slots for Email, Calendar and GitHub. Real external sending/sync requires the user's own OAuth/API credentials and should be configured before use.
