# Smart Campus

Smart Campus is a campus-management project with a web dashboard for administrators, teachers, and students. The web app runs with browser-local demo data and does not require the API backend or a database. The `mobile` folder currently contains documentation only; a mobile application has not been implemented yet.

## Project structure

- `web/` — React 19 single-page application built with Vite. Includes role-based dashboards and local demo data.
- `backend/` — Optional FastAPI service retained for separate backend development; the web app does not connect to it.
- `mobile/` — Reserved for a future mobile application.
- `docs/assets/` — Project screenshots and other visual documentation assets.

## Run the web dashboard

Requirements: Node.js 20.19+ or 22.12+ and npm. From the project root:

```powershell
cd web
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). The dev script automatically stops any previous Vite server left running for this project and clears its Vite 8 lock record, so re-running `npm run dev` after an abrupt terminal close is safe. Offline mode is enabled by default, and its demo data and edits are stored in the browser. No backend, MySQL, or PowerShell startup script is needed. The mock login accepts:

| Role | Username | Password |
| --- | --- | --- |
| Administrator | `admin` | `admin123` |
| Teacher | `teacher` | `teacher123` |
| Student | `student` | `student123` |

These are demo credentials, not suitable for a production deployment.

To create a production web build, run `npm run build` from `web/`. To check the web source with the configured linter, run `npm run lint`.

## Optional API backend

The `backend/` directory is retained for separate development, but the web app does not use it. See [backend/README.md](backend/README.md) only if you intend to develop the API independently.

## Configuration and ignored files

Copy the relevant `.env.example` file to `.env` before configuring a local service. Keep local secrets and environment-specific values out of Git. The root [`.gitignore`](.gitignore) excludes environment files, dependency folders, build output, Python bytecode and caches, virtual environments, and local SQLite databases.

## Graphify for AI coding assistants

This repository includes the Graphify Agent Skill in `.agents/skills/graphify/`, the cross-framework Agent Skills location. Compatible coding assistants can use it across operating systems. VS Code Copilot also has repository instructions in `.github/copilot-instructions.md`.

Install the Graphify CLI once per machine with `uv tool install graphifyy` or `pipx install graphifyy`. Graphify requires Python 3.11.5–3.14; Python 3.15 is not supported. On Windows with Python 3.15 as the default, install with a supported interpreter, for example:

```powershell
py -3.14 -m pipx install --python C:\Python314\python.exe graphifyy
```

In a compatible assistant, run `/graphify .` from the repository root to build the project knowledge graph. This generates local graph output; it does not change the Smart Campus app.

## Current status

The web dashboard and backend are active parts of the project. The mobile directory is not yet an application. Features visible in the dashboard may still be under development; consult the app and API source for the current implementation.
