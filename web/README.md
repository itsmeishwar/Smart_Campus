# Smart Campus Web Dashboard

The web client is a React single-page application built with Vite. It provides administrator, teacher, and student layouts, with dashboard pages for campus workflows such as courses, attendance, notices, library resources, and student roadmaps. Some pages are still placeholders.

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

Mock mode is enabled by default. Sign in with one of these local demo accounts:

| Role | Username | Password |
| --- | --- | --- |
| Administrator | `admin` | `admin123` |
| Teacher | `teacher` | `teacher123` |
| Student | `student` | `student123` |

Mock data is held in browser storage and is for development and demonstration only.

## Connect to the API

Create `web/.env` from `.env.example`, then configure:

```dotenv
VITE_USE_MOCK=false
VITE_API_URL=http://localhost:8000/api
```

Start the backend separately; its setup instructions are in [../backend/README.md](../backend/README.md). The API currently supports only a subset of the web client's functionality, so some screens and operations may remain unavailable or use mock behavior.

Vite reads environment variables at startup. Restart the dev server after changing `.env`.

## Scripts

- `npm run dev` — start the Vite development server
- `npm run build` — create an optimized build in `dist/`
- `npm run preview` — preview the production build locally
- `npm run lint` — run Oxlint
