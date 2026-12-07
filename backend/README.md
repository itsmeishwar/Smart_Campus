# Smart Campus API

The backend is a FastAPI application. It provides JWT-based login, current-user and campus configuration endpoints, teacher and student management, course endpoints, and administrator dashboard statistics. SQLAlchemy persists application data in the database configured by `DATABASE_URL`.

## Requirements

- Python 3.10 or later
- MySQL by default, or another SQLAlchemy database supported by the installed driver

## Setup on Windows

From the project root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` and set `DATABASE_URL` to a database that is running and accessible. The example expects a local MySQL server and a database named `smart_campus`; create that database before seeding. Do not commit the local `.env` file or production credentials.

Initialize the database and create the demo accounts:

```powershell
python scripts/seed.py
```

Start the development API server:

```powershell
python -m uvicorn app.main:app --reload
```

The API is served at `http://localhost:8000`. Interactive OpenAPI documentation is at `http://localhost:8000/docs`.

## Authentication

Send `POST /api/auth/login` with JSON containing `username` and `password`. A successful response contains a bearer token and user details. Supply that token as `Authorization: Bearer <token>` for protected endpoints.

The seed script creates demo accounts:

| Role | Username | Password |
| --- | --- | --- |
| Administrator | `admin` | `admin123` |
| Teacher | `teacher` | `teacher123` |
| Student | `student` | `student123` |

Use demo credentials only for local development.

## Main endpoints

- `POST /api/auth/login` — authenticate and return a token
- `GET /api/auth/me` and `GET /api/me` — get the authenticated user
- `GET /api/me/config` — retrieve institution settings and feature flags
- `/api/teachers` — teacher operations
- `/api/students` — student operations
- `/api/courses` — course operations
- `GET /api/dashboard/stats` — administrator dashboard statistics

See `/docs` for request and response schemas. The API is a work in progress and does not yet back every screen in the web dashboard.

## Tests

Run the backend tests from this directory after installing the requirements:

```powershell
python -m pytest
```
