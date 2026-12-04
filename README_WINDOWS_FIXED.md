# JARVIS AI - Windows Fixed Build

## The white-screen fix

The previous UI crash came from importing `Robot` from `lucide-react`. This build uses the valid `Bot` icon instead.

The 404 favicon warning is also fixed by adding `frontend/public/favicon.svg`.

## First run

From the project root:

```powershell
npm install
npm run install:all
npm run verify
npm run verify:ui
npm run dev
```

Or double-click `RUN-FIXED.bat`.

## Browser

Frontend: http://127.0.0.1:5173/
Backend:  http://127.0.0.1:5000/
Health:   http://127.0.0.1:5000/api/health

## If an old Vite module is cached

Stop Vite, then run:

```powershell
Remove-Item -Recurse -Force frontend\node_modules\.vite -ErrorAction SilentlyContinue
npm run dev
```

Then hard refresh the browser with `Ctrl+Shift+R`.

## OpenAI

Create `backend/.env` from `backend/.env.example` and configure your API key there. Never place the key in frontend code or commit it to Git.

## Note

This package has been source-checked for the previous `Robot` import issue. A full dependency installation/browser build could not be completed in this environment because `npm install` timed out, so perform the included verification scripts on your Windows machine.

## Fixed Ports

This release is standardized on Backend `5000` and Frontend `5173`.
Run `npm run check:ports` before `npm run dev` if you suspect a port conflict.
