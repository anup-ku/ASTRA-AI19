# JARVIS API

GET `/api/health`
GET `/api/system`
POST `/api/chat` body `{message, history}`
GET `/api/workers`
GET `/api/tasks`
POST `/api/tasks` body `{title, worker}` (JWT)
GET `/api/memories` (JWT)
POST `/api/memories` body `{content, category}` (JWT)
DELETE `/api/memories/:id` (JWT)
GET `/api/files` (JWT)
POST `/api/files/upload` multipart field `files` (JWT)
DELETE `/api/files/:name` (JWT)
POST `/api/auth/register`
POST `/api/auth/login`

Socket events:
- `jarvis:status`
- `dashboard:ready`
- `task:update`
