# Google Gemini setup

1. Open https://aistudio.google.com/apikey and create a Gemini API key.
2. From the project root run `setup-google.bat`.
3. Paste the key when prompted. Do not commit or share the key.
4. Run `check-google.bat`.
5. Restart JARVIS with `npm run dev`.
6. The backend will use `AI_PROVIDER=gemini` and `GEMINI_MODEL=gemini-3.7-flash`.

Google currently documents the `@google/genai` JavaScript SDK, the Interactions API, `gemini-3.7-flash`, and the built-in `google_search` tool. See the official docs:
- https://ai.google.dev/gemini-api/docs/get-started
- https://ai.google.dev/gemini-api/docs/google-search
- https://ai.google.dev/gemini-api/docs/models

Optional OpenAI fallback:
- Set `OPENAI_API_KEY` and `OPENAI_MODEL`.
- Set `AI_PROVIDER=auto` to prefer Gemini and fall back to OpenAI when Gemini is unavailable.
