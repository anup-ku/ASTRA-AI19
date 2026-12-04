# OpenAI setup for JARVIS

1. Create an API key in the OpenAI API dashboard.
2. Copy `backend/.env.example` to `backend/.env`.
3. Put your key in `OPENAI_API_KEY=`.
4. Keep `AI_PROVIDER=openai`.
5. Keep `AI_ENABLE_WEB_SEARCH=true` to let JARVIS use current web data for time-sensitive questions.
6. From the backend folder run `npm install` and then `npm run dev`.

Example questions:
- What is the latest news about NVIDIA?
- What is the current USD to INR rate?
- What is today's weather in Delhi?
- Explain this JavaScript error.

The API key stays on the backend. Never put it in `frontend/.env` or browser JavaScript.
