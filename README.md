# Smart Campus

Campus-management system with role-based dashboards for administrators, teachers and students.
The React web app talks to a FastAPI backend backed by a **local MySQL** database. There is no
mock/offline data path.

## Project structure

```
Smart_Campus/
├── backend/              FastAPI + SQLAlchemy + MySQL
│   ├── app/
│   │   ├── core/         config, security, auth dependencies
│   │   ├── db/           engine + session
│   │   ├── models/       SQLAlchemy models
│   │   └── routers/      API endpoints (/api/*)
│   ├── scripts/          seed.py, list_routes.py
│   └── requirements.txt
└── web/                  React 19 + Vite
    └── src/
        ├── api/          one module per REST resource (fetch client)
        ├── components/   shared UI (Sidebar, Topbar, Modal, Toast, ...)
        ├── config/       navigation for each role
        ├── context/      auth, config, theme
        ├── layouts/      admin / teacher / student shells
        ├── pages/        admin / teacher / student screens
        ├── routes/       route table
        └── theme/        colour palettes
```

## 1. Database

MySQL must be running with a `smart_campus` database. Configure the connection in `backend/.env`:

```ini
DATABASE_URL=mysql+pymysql://root:@localhost:3306/smart_campus
SECRET_KEY=change-me
TOKEN_EXPIRE_MINUTES=60
```

## 2. Backend

```powershell
cd backend
pip install -r requirements.txt
python scripts/seed.py      # optional: creates tables and demo rows
python -m uvicorn app.main:app --port 8000
```

API docs: `http://localhost:8000/docs`

## 3. Web

```powershell
cd web
npm install
npm run dev
```

Open `http://localhost:5173`. The app reads `VITE_API_URL` from `web/.env`
(default `http://localhost:8000/api`).

### Accounts (created by `seed.py`)

| Role | Username | Password |
| --- | --- | --- |
| Administrator | `admin` | `admin123` |
| Teacher | `teacher` | `teacher123` |
| Student | `student` | `student123` |

These are seed credentials — change them before any real deployment.

## Implemented modules

Every screen below is backed by MySQL tables and real endpoints:

| Area | Admin | Teacher | Student |
| --- | --- | --- | --- |
| Dashboard | ✓ | ✓ | ✓ |
| Academic structure | ✓ | – | – |
| Teachers / Students | ✓ | ✓ (own students) | – |
| Enrollment | ✓ | – | – |
| Attendance | Reports | Start session + records | Own attendance |
| Library | ✓ | ✓ | ✓ |
| Notices | ✓ | ✓ | ✓ |
| Skills / Roadmap | Skills catalog | – | Roadmap |
| ID Cards | Issue / verify | – | – |
| Institution settings | ✓ | – | – |
| Audit log | ✓ | – | – |

Exam, results, timetable, payroll, fee and quiz screens are **not implemented** because the
database has no tables for them; they were removed rather than shipped as mock UI.
