# JARVIS AI Port Configuration

The project uses fixed localhost ports for a simple Windows development setup:

- Backend API: `127.0.0.1:5000`
- Frontend/Vite: `127.0.0.1:5173`
- Socket.IO: `http://127.0.0.1:5000`
- Frontend API base: `http://127.0.0.1:5000`

## Checks

Run:

```powershell
npm run check:ports
```

The command stops before startup if either required port is already in use.

## URLs

Frontend:
`http://127.0.0.1:5173/`

Backend:
`http://127.0.0.1:5000/`

Health:
`http://127.0.0.1:5000/api/health`

Ready:
`http://127.0.0.1:5000/api/ready`

Config status:
`http://127.0.0.1:5000/api/config-status`
