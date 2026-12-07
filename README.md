# Smart Campus

Smart Campus is a campus-management project with a web dashboard for administrators, teachers, and students, plus an API backend. The web app can run with local mock data, so you can explore the dashboard without setting up a database. The `mobile` folder currently contains documentation only; a mobile application has not been implemented yet.

## Project structure

- `web/` — React 19 single-page application built with Vite. Includes role-based dashboards, pages for campus workflows, and mock/API data adapters.
- `backend/` — FastAPI service with JWT authentication, SQLAlchemy models, and API routes for authentication, configuration, teachers, students, courses, and dashboard statistics.
- `mobile/` — Reserved for a future mobile application.
- `docs/assets/` — Project screenshots and other visual documentation assets.

## Run the web dashboard

Requirements: Node.js 20.19+ or 22.12+ and npm. From the project root:

```powershell
cd web
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Mock mode is enabled by default, and its demo data is stored in the browser. The mock login accepts:

| Role | Username | Password |
| --- | --- | --- |
| Administrator | `admin` | `admin123` |
| Teacher | `teacher` | `teacher123` |
| Student | `student` | `student123` |

These are demo credentials, not suitable for a production deployment.

To create a production web build, run `npm run build` from `web/`. To check the web source with the configured linter, run `npm run lint`.

## Run the API backend

Requirements: Python 3.10+ and a database supported by the configured SQLAlchemy URL. The example configuration uses MySQL; see [backend/README.md](backend/README.md) for setup, database initialization, and API details. The interactive API documentation is available at `http://localhost:8000/docs` when the service is running.

The web app uses mock mode by default. To connect it to the API, set `VITE_USE_MOCK=false` and `VITE_API_URL=http://localhost:8000/api` in `web/.env`, then run both services. The API currently implements only part of the wider dashboard functionality; some web screens are placeholders or use mock data.

## Configuration and ignored files

Copy the relevant `.env.example` file to `.env` before configuring a local service. Keep local secrets and environment-specific values out of Git. The root [`.gitignore`](.gitignore) excludes environment files, dependency folders, build output, Python bytecode and caches, virtual environments, and local SQLite databases.

## Current status

The web dashboard and backend are active parts of the project. The mobile directory is not yet an application. Features visible in the dashboard may still be under development; consult the app and API source for the current implementation.
