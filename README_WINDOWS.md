# JARVIS AI - Windows Run Guide

## 1. Install dependencies
Run these commands from the project root:

```powershell
npm install
npm --prefix frontend install
npm --prefix backend install
```

## 2. Configure OpenAI
Copy `backend/.env.example` to `backend/.env` and set:

```env
AI_PROVIDER=openai
OPENAI_API_KEY=your_real_key
AI_MODEL=gpt-5.6-luna
AI_ENABLE_WEB_SEARCH=true
```

Keep the key in the backend only. Never put it in frontend `.env`.

## 3. Start both apps
From the project root:

```powershell
npm run dev
```

Or use two terminals:

```powershell
cd backend
npm run dev
```

```powershell
cd frontend
npm run dev
```

## 4. Browser URLs
Frontend: http://127.0.0.1:5173
Backend: http://127.0.0.1:5000
Health: http://127.0.0.1:5000/api/health
Ready: http://127.0.0.1:5000/api/ready

## 5. If the screen is blank
Open F12 -> Console. The project includes an ErrorBoundary, so the first red error identifies the broken component.

## 6. Voice
Use Chrome or Edge. Allow microphone access. Browser STT/TTS works without a separate speech key. For cloud voice/realtime later, use a dedicated realtime speech integration.

## 7. Data export
After login use Data Export to download JSON or CSV copies of your local JARVIS data.

## 8. Verify project files
From the root:

```powershell
npm run verify
```

## 9. Chat error you previously saw
If you ever see `saveConversationMessage is not defined`, make sure you are using the included `backend/src/controllers/core.controller.js` and `backend/src/services/data.service.js` together. This package already contains both pieces and `npm run verify` checks the backend JavaScript files.

## 10. Important fix in this build
The backend previously crashed with:
`TypeError: argument handler must be a function`
when `/api/tasks/:id/cancel` and other routes referenced controller functions that were missing.
This build includes every handler referenced by `backend/src/routes/core.routes.js`, including task cancel, file analyze, actions, reminders, settings, integrations, and stats.

After extracting this build, always run:

```powershell
npm run verify
```

You should see:
`JARVIS project verification passed.`

## Blank/white browser screen fix
If the browser previously showed a completely white screen, the frontend had an invalid Lucide icon import an unsupported icon import in `StatusCards.jsx`. This build replaces it with the valid `Bot` icon. Run `npm run verify:ui` from the project root before `npm run dev`.
