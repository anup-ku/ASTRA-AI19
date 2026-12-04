# JARVIS Socket 400 + Chat 429 Fix

## Socket 400
The frontend and backend now use **WebSocket only** on localhost. This avoids stale Socket.IO polling sessions returning 400 after a backend restart.

Backend: `5000`
Frontend: `5173`

If a backend restart occurs, refresh the browser once.

## Chat 429
The dashboard now:
- prevents duplicate/in-flight chat requests;
- enforces a 1.2 second client session cooldown on the backend;
- polls dashboard system/task data every 15 seconds instead of every 5 seconds.

A provider-level `429` (for example `insufficient_quota`) cannot be solved by frontend code. It means the configured Gemini/OpenAI project has no available quota/credits or has hit its provider rate limit. Configure a second provider and use `AI_PROVIDER=auto` to allow fallback.
