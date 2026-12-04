# JARVIS UI API Key Setup

The JARVIS Settings screen now has an **AI CONNECTION** panel. You can configure Google Gemini or OpenAI without editing `backend/.env` for normal local use.

1. Start JARVIS.
2. Log in.
3. Open **Settings**.
4. Select **Google Gemini** or **OpenAI**.
5. Paste the key.
6. Choose the model (the default is prefilled).
7. Click **Save API Key**.
8. Click **Test Connection**.
9. Go to Chat and ask a question.

The settings API only returns a masked preview; it never sends the complete API key back to the browser after saving.

For this local app, the key is stored by the backend in `backend/storage/data.json` under the logged-in local user's settings. Protect this file and never commit it to GitHub.

Environment variables remain supported as a fallback. A key saved through the UI takes precedence for the logged-in local user.
