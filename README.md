# Smart Campus

Campus management system with role-based dashboards for administrators, teachers and students.
The React web app talks to a FastAPI backend backed by a local MySQL database. Every screen uses
real API data; there is no mock or offline mode.

## Requirements

- Windows 10/11
- Node.js 20.19+ (Node 22 LTS recommended)
- Python 3.10+
- XAMPP with MySQL (port 3306)

## Start the app

Open the project folder in a terminal and run:

```bash
npm run dev
```

That one command:

1. starts MySQL through XAMPP when it is installed in a standard location and is not running yet,
2. creates `backend/.venv` and installs Python packages on the first run,
3. creates the `smart_campus` database, tables and demo accounts only when the database is empty,
4. starts the API at <http://localhost:8000>,
5. starts the web app at <http://localhost:5173> and opens it in your browser.

Press **Ctrl+C** in the same terminal to stop both servers. No PowerShell startup scripts are
used, and the command only stops the two servers it started itself.

If MySQL is installed in a non-standard folder, start it from the XAMPP Control Panel first;
everything else still runs with `npm run dev`.

### First-run setup only

```bash
npm run setup
```

This performs the installation and database checks without starting the servers.

## Accounts

Demo accounts created when the database is empty:

| Role | Username | Password |
| --- | --- | --- |
| Administrator | `admin` | `admin123` |
| Teacher | `teacher` | `teacher123` |
| Student | `student` | `student123` |

Change these credentials before any real deployment.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the API and web app (recommended) |
| `npm run setup` | Install dependencies and prepare the database |
| `npm run build` | Production build of the web app (`web/dist`) |
| `npm run lint` | Lint the web source |
| `npm run test:api` | Run backend tests against a temporary SQLite database |
| `npm run db:seed` | Rebuild all tables and demo data (**destructive**) |

## Project structure

```
Smart_Campus/
├── backend/                  FastAPI + SQLAlchemy + MySQL
│   ├── app/
│   │   ├── core/             configuration, security, auth dependencies
│   │   ├── db/               engine + session
│   │   ├── models/           SQLAlchemy models
│   │   └── routers/          API endpoints (/api/*)
│   ├── scripts/              setup_database.py, seed.py, list_routes.py
│   └── requirements.txt
├── scripts/dev.mjs           development runner used by `npm run dev`
├── web/                      React 19 + Vite
│   └── src/
│       ├── api/              one module per REST resource
│       ├── components/       shared UI (sidebar, topbar, modal, tables)
│       ├── config/           navigation for each role
│       ├── context/          auth, configuration, theme
│       ├── layouts/          admin / teacher / student shells
│       ├── pages/            screens for each role
│       ├── routes/           route table
│       └── theme/            colour palettes
├── package.json              project commands
└── README.md
```

Dependency folders (`.venv`, `node_modules`) are created by `npm run dev` and are ignored by Git.

## Configuration

Backend settings live in `backend/.env`:

```ini
DATABASE_URL=mysql+pymysql://root:@localhost:3306/smart_campus
SECRET_KEY=change-me
TOKEN_EXPIRE_MINUTES=60
FRONTEND_URL=http://localhost:5173
```

`backend/.env.example` is copied automatically on the first run. The web app reads
`VITE_API_URL` from `web/.env` (default `http://localhost:8000/api`).

## Implemented modules

| Area | Admin | Teacher | Student |
| --- | --- | --- | --- |
| Dashboard | Yes | Yes | Yes |
| Academic structure | Yes | - | - |
| Teachers / Students | Yes | Own students | - |
| Enrollment | Yes | - | - |
| Attendance | Reports | Sessions + records | Own attendance |
| Library | Yes | Yes | Yes |
| Notices | Yes | Yes | Yes |
| Skills / Roadmap | Skills catalog | - | Roadmap |
| ID Cards | Issue / verify | - | - |
| Institution settings | Yes | - | - |
| Audit log | Yes | - | - |

Exam, results, timetable, payroll, fee and quiz screens are not included because the database has
no tables for them.

## Troubleshooting

- **MySQL is not running** - start MySQL in the XAMPP Control Panel, or set `XAMPP_HOME` to the
  XAMPP folder before running `npm run dev`.
- **Port 8000 or 5173 already in use** - the runner reuses a server that is already listening.
  If it is a stale server from an old session, close that terminal first.
- **Login says invalid credentials** - the database may contain different data. Run
  `npm run db:seed` to rebuild the demo data (this deletes existing rows).
- **Python not found** - install Python 3.10+ and enable "Add python.exe to PATH".
