# JARVIS AI - Windows Run Guide

## First install
From the project root:

```powershell
npm install
npm --prefix backend install
npm --prefix frontend install
```

Create `backend/.env` from `.env.example`.

## Recommended start
Double-click `start-jarvis.bat`.

Or run:

```powershell
.\start-jarvis.ps1
```

## Manual start
Terminal 1:

```powershell
cd backend
npm run dev
```

Terminal 2:

```powershell
cd frontend
npm run dev
```

## URLs
Backend: http://127.0.0.1:5000/
Health: http://127.0.0.1:5000/api/health
Frontend: http://127.0.0.1:5173/

The frontend now talks directly to the backend at `http://127.0.0.1:5000` by default, so a stopped backend will no longer produce repeated Vite proxy errors. Instead, JARVIS shows a normal connection error.

Set `VITE_API_URL` and `VITE_SOCKET_URL` only when your backend uses a different address.
