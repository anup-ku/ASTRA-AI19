# JARVIS AI — OpenAI + Voice + Online Data + Export

## 1) OpenAI setup

1. Copy `backend/.env.example` to `backend/.env`.
2. Put your real API key in `OPENAI_API_KEY`.
3. Keep `AI_PROVIDER=openai`.
4. Keep `AI_MODEL=gpt-5.6` unless your OpenAI project uses another available model.
5. Keep `AI_ENABLE_WEB_SEARCH=true` for current web research.
6. Restart the backend after editing `.env`.

**Never put the OpenAI API key in the frontend.**

## 2) Run

From the project root:

```powershell
npm install
npm run install:all
npm run dev
```

Or use the included `start-jarvis.bat`.

Frontend: `http://127.0.0.1:5173`
Backend: `http://127.0.0.1:5000`
Health: `http://127.0.0.1:5000/api/health`

## 3) Voice

Use Chrome or Edge. Allow microphone access. Click the microphone button and speak. JARVIS sends the transcript to `/api/chat` and speaks the answer with browser speech synthesis when auto-speak is enabled.

## 4) Online data

Use the Web toggle in the command bar. For current questions such as news, prices, weather, schedules, or recent events, JARVIS can offer the OpenAI `web_search` tool. Search-grounded responses include source links when they are returned by the API.

## 5) Data export

Open **Data Export** in the left sidebar after login.

You can download:
- Complete JSON backup
- Conversations CSV
- Tasks CSV
- Memory CSV

Conversation messages are saved to local storage after authenticated chat calls.

Uploaded files stay under `backend/storage/uploads`.

The complete JSON export intentionally excludes password hashes.

## 6) Mock mode

Without a valid `OPENAI_API_KEY`, the app intentionally falls back to mock mode. This is useful for testing the UI without API costs.
