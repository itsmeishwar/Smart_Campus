# Smart Campus Web Dashboard

The web client is a React single-page application built with Vite. It runs in offline demo mode by default and provides administrator, teacher, and student dashboards with browser-local sample data.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Install and run

From this directory:

```powershell
npm install
npm run dev
```

Open the URL Vite prints in the terminal, normally `http://localhost:5173`.

## Demo accounts

Offline mode is enabled by default. Sign in with one of these local demo accounts:

| Role | Username | Password |
| --- | --- | --- |
| Administrator | `admin` | `admin123` |
| Teacher | `teacher` | `teacher123` |
| Student | `student` | `student123` |

Demo data and changes made in the UI are stored in this browser's local storage. No API server, database, or PowerShell startup script is required. The demo accounts and local data are for development and demonstration only.

## Scripts

- `npm run dev` — start the Vite development server (first stops any previous Vite dev server for this project, see Troubleshooting)
- `npm run build` — create an optimized build in `dist/`
- `npm run preview` — preview the production build locally
- `npm run lint` — run Oxlint
- `npm run clean:vite` — stop a leftover Vite process and clear its lock (`node_modules/.vite/lock`)

## Troubleshooting

**`Found another Vite dev process for this project ... (PID ...)` / `vite:command-lock` error on startup**

Vite 8 refuses to start a second dev server for the same project while one is already running (or its lock record was left behind by a server that was closed abruptly). The `dev`, `preview`, and `build` scripts above run `scripts/clean-vite.mjs` first, which stops the previous Vite process recorded for this project and removes the stale lock, then starts normally — so just re-running `npm run dev` works. To clear a stuck lock manually: `npm run clean:vite`. If a port is still reported in use, stop the old server with Ctrl+C in its terminal, or close that terminal window.
