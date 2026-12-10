# Smart Campus - Project Documentation

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Logo Implementation](#logo-implementation)
3. [PRD Compliance](#prd-compliance)
4. [Local Database Connection](#local-database-connection)
5. [Authentication API Documentation](#authentication-api-documentation)
6. [Steps to Achieve PRD & Further Improvements](#steps-to-achieve-prd--further-improvements)

---

## 1. Project Overview

**Smart Campus** is a **React + Vite** web application (with Flutter mobile app planned) for educational institutions. It follows the **Product Requirements Document (PRD)** located at `docs/assets/prd.md`.

### Technology Stack (from PRD)
| Layer | Technology |
|-------|------------|
| **Frontend (Web)** | React 18 + Vite, React Router, TanStack Query, Tailwind CSS, Recharts, Lucide React |
| **Backend** | Python 3.11+, FastAPI, Uvicorn |
| **Database** | MySQL Community Server (managed via XAMPP/phpMyAdmin or MySQL Workbench) |
| **Auth** | JWT (PyJWT), bcrypt (passlib) |
| **Mobile** | Flutter (Dart), dio, flutter_secure_storage, mobile_scanner |

### Project Structure
```
Smart_Campus/
├── web/                    # React Web Application
│   ├── src/
│   │   ├── api/           # API clients (auth, teachers, students, etc.)
│   │   ├── components/    # Reusable components (Sidebar, etc.)
│   │   ├── context/       # React Context (Auth, Config)
│   │   ├── pages/         # Page components (admin/, teacher/, student/)
│   │   ├── routes/        # Routing configuration
│   │   ├── utils/         # Utility functions
│   │   ├── assets/        # Static assets (logo.png, etc.)
│   │   ├── App.jsx        # Root component
│   │   └── main.jsx       # Entry point
│   └── package.json
├── mobile/                 # Flutter Mobile App (planned)
└── docs/
    └── assets/
        ├── prd.md         # Product Requirements Document
        └── logo.png       # Institution logo
```

---

## 2. Logo Implementation ✅

### Changes Made
The logo (`docs/assets/logo.png`) has been added to:

| Page/Component | Location | Implementation |
|----------------|----------|----------------|
| **Login Page** | `web/src/pages/admin/Login.jsx` | Left panel (desktop) + Mobile header |
| **Sidebar** | `web/src/components/Sidebar.jsx` | Brand mark (replaces "SC" text) |
| **All Admin/Teacher/Student Pages** | Via Sidebar | Automatically inherited |

### Visibility Fix for White Logo
Since your logo has white elements, the following CSS filters ensure visibility on all backgrounds:

```jsx
// Login page (dark background - slate-900)
style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}

// Sidebar (light background)
style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }}
```

**The `drop-shadow` filter adds a subtle dark outline** that makes white logo text visible on both light and dark backgrounds.

### Logo File Location
- **Source:** `docs/assets/logo.png` (161 KB)
- **Copied to:** `web/src/assets/logo.png` (for Vite import)
- **Build output:** `web/dist/assets/logo-[hash].png`

---

## 3. PRD Compliance ✅

**Yes, this project follows the PRD and is built with React.**

### PRD Requirements Status (from `docs/assets/prd.md`)

| Module | PRD Priority | Status | Notes |
|--------|--------------|--------|-------|
| **M1: Login, Roles, Permissions** | P0 | ✅ **Done** | JWT auth, role-based routing, demo accounts |
| **M2: Institution Setup** | P0 | 🟡 **Partial** | ConfigContext exists, needs backend integration |
| **M3: Academic Management** | P0 | 🟡 **Partial** | Mock data + UI, needs API integration |
| **M4: QR Attendance** | P0 | 🟡 **Partial** | UI ready, needs backend algorithm |
| **M5: Learning Library** | P0 | 🟡 **Partial** | UI structure ready |
| **M6: Notices** | P0 | 🟡 **Partial** | Mock implementation |
| **M7: Student Roadmap** | P0 | 🟡 **Partial** | Algorithm defined in PRD |
| **M8: Dashboards** | P0 | ✅ **Done** | Admin/Teacher/Student dashboards with charts |
| **M9: Coming Soon Framework** | P0 | ✅ **Done** | Feature flags + locked cards |

### Key PRD Architectural Decisions Implemented
- ✅ **Single Config Endpoint** (`/api/me/config`) - `ConfigContext.jsx`
- ✅ **Role-based Access** - `ProtectedRoute.jsx` + `AuthContext.jsx`
- ✅ **Dynamic Menus** - `Sidebar.jsx` reads from config
- ✅ **TanStack Query** for data fetching & caching
- ✅ **JWT in localStorage** with Axios interceptor
- ✅ **Mock Mode** (`VITE_USE_MOCK=true`) for frontend development without backend

---

## 4. Local Database Connection

### Prerequisites
1. **Install XAMPP** (includes MySQL + phpMyAdmin)
   - Download: https://www.apachefriends.org/
   - Start MySQL service from XAMPP Control Panel

2. **Create Database**
   ```sql
   -- Via phpMyAdmin (http://localhost/phpmyadmin) or MySQL Workbench
   CREATE DATABASE smart_campus CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

### Backend Setup (FastAPI + MySQL)

#### 1. Create Backend Project Structure
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app
│   ├── config.py            # Settings (DB URL, JWT secret)
│   ├── database.py          # SQLAlchemy engine/session
│   ├── models/              # SQLAlchemy models
│   ├── schemas/             # Pydantic schemas
│   ├── api/                 # API routes
│   │   ├── auth.py
│   │   ├── teachers.py
│   │   ├── students.py
│   │   └── ...
│   ├── services/            # Business logic
│   └── utils/               # Helpers (QR, algorithms)
├── alembic/                 # Migrations
├── requirements.txt
└── .env
```

#### 2. Database Configuration (`.env`)
```env
# Database
DATABASE_URL=mysql+pymysql://root:@localhost:3306/smart_campus

# JWT
SECRET_KEY=your-super-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# App
APP_NAME=Smart Campus
DEBUG=True
```

#### 3. SQLAlchemy Models (PRD Section 9)
```python
# app/models/institution.py
from sqlalchemy import Column, Integer, String, Text
from app.database import Base

class Institution(Base):
    __tablename__ = "institution"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    type = Column(String(50))  # School, College, University
    logo_path = Column(String(500))
    theme_color = Column(String(7), default="#2563eb")
    academic_year = Column(String(20))
```

#### 4. Run Migrations
```bash
cd backend
alembic init alembic
alembic revision --autogenerate -m "Initial tables"
alembic upgrade head
```

#### 5. Start Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Connect Frontend to Backend

#### 1. Update Environment Variables
Create `web/.env.local`:
```env
VITE_API_URL=http://localhost:8000/api
VITE_USE_MOCK=false
```

#### 2. Restart Frontend Dev Server
```bash
cd web
npm run dev
```

#### 3. Verify Connection
- Open http://localhost:5173
- Login with credentials from backend (not demo accounts)
- Check browser Network tab for API calls to `localhost:8000`

---

## 5. Authentication API Documentation

### Base URL
```
Development: http://localhost:8000/api
Production:  https://your-domain.com/api
```

### Endpoints

#### POST `/auth/login`
**Login and receive JWT token**

**Request:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "admin",
    "role": "ADMIN",
    "name": "Admin User",
    "active": true
  }
}
```

**Error (401):**
```json
{
  "detail": "Invalid credentials"
}
```

#### POST `/auth/change-password`
**Change password (requires auth)**

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "current_password": "admin123",
  "new_password": "newSecurePass123"
}
```

#### GET `/me`
**Get current user profile**

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": 1,
  "username": "admin",
  "role": "ADMIN",
  "name": "Admin User",
  "active": true,
  "created_at": "2024-01-15T10:30:00"
}
```

#### GET `/me/config`
**Get institution config, permissions, enabled modules, theme**

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "user": { "id": 1, "name": "Admin User", "role": "ADMIN" },
  "institution": {
    "name": "Smart Campus Institute",
    "type": "College",
    "themeColor": "#2563eb",
    "logoPath": "/uploads/logo.png"
  },
  "labels": {
    "department": "Department",
    "program": "Program",
    "term": "Semester",
    "section": "Section",
    "course": "Course"
  },
  "features": {
    "attendance": true,
    "library": true,
    "notices": true,
    "roadmap": true,
    "quiz": false,
    "exam": false,
    "assignments": false,
    "results": false,
    "timetable": false,
    "fees": false
  },
  "sidebar": [ /* dynamic menu structure */ ]
}
```

### Frontend Integration (Already Implemented)

**`web/src/api/auth.js`:**
```javascript
export async function login(username, password) {
  if (USE_MOCK) return mock.login(username, password)
  const { data } = await client.post('/auth/login', { username, password })
  return data
}
```

**`web/src/api/client.js`:**
```javascript
// Auto-attaches JWT from localStorage
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})
```

**`web/src/context/AuthContext.jsx`:**
```javascript
const login = async (u, p) => {
  const res = await apiLogin(u, p)
  localStorage.setItem('token', res.token)
  localStorage.setItem('user', JSON.stringify(res.user))
  setToken(res.token); setUser(res.user)
  return res
}
```

---

## 6. Steps to Achieve PRD & Further Improvements

### Phase 1: Backend Foundation (Weeks 3-5 per PRD Timeline)

| Step | Task | Files to Create | PRD Reference |
|------|------|-----------------|---------------|
| 1 | FastAPI project setup | `backend/app/main.py`, `config.py`, `database.py` | Section 3, 4 |
| 2 | SQLAlchemy models (all tables) | `backend/app/models/*.py` | Section 9 |
| 3 | Alembic migrations | `backend/alembic/versions/*.py` | Section 9 |
| 4 | Auth endpoints (login, JWT, roles) | `backend/app/api/auth.py` | Section 4.2, M1 |
| 5 | Institution & Settings API | `backend/app/api/settings.py` | M2, FR2.1-2.5 |
| 6 | Academic CRUD APIs | `backend/app/api/academic.py` | M3, FR3.1-3.4 |
| 7 | People management APIs | `backend/app/api/teachers.py`, `students.py` | M3, FR3.2-3.3 |

### Phase 2: Frontend-Backend Integration (Weeks 6-8)

| Step | Task | Files to Modify |
|------|------|-----------------|
| 1 | Replace mock APIs with real calls | `web/src/api/*.js` (remove `USE_MOCK` checks) |
| 2 | Connect ConfigContext to real `/me/config` | `web/src/context/ConfigContext.jsx` |
| 3 | Implement CSV import for students | `web/src/pages/admin/Students.jsx` + backend |
| 4 | Add file upload for resources/logo | `web/src/pages/admin/Library.jsx`, `InstitutionSettings.jsx` |

### Phase 3: QR Attendance (Weeks 9-11)

| Step | Task | Algorithm (PRD Section 11) |
|------|------|----------------------------|
| 1 | Attendance session API | POST `/api/attendance/sessions` |
| 2 | **Algorithm 1: Secure QR Validation** | HMAC-SHA256, 30-sec rotating slots |
| 3 | QR generation endpoint | GET `/api/attendance/sessions/{id}/qr` |
| 4 | Student check-in API | POST `/api/attendance/check-in` |
| 5 | Live teacher page (polling) | GET `/api/attendance/sessions/{id}/records` |
| 6 | Attendance correction + audit log | PUT `/api/attendance/records/{id}` |

### Phase 4: Flutter Mobile App (Weeks 12-14)

| Screen | PRD Section | API Endpoints |
|--------|-------------|---------------|
| Login | 8.4 | POST `/auth/login`, GET `/me/config` |
| Home | 8.4 | GET `/me/config`, notices, attendance summary |
| Courses | 8.4 | GET `/api/courses`, `/api/courses/{id}/resources` |
| **Scan (QR)** | 8.4 | **POST `/api/attendance/check-in`** |
| Attendance History | 8.4 | GET `/api/students/{id}/attendance-summary` |
| Library | 8.4 | GET `/api/courses/{id}/resources` |
| Roadmap | 8.4 | GET `/api/roadmap/me`, PUT `/api/roadmap/stages/{id}/complete` |

### Phase 5: Remaining P0 Modules (Weeks 15-20)

| Module | Key Features |
|--------|--------------|
| **Library (M5)** | File upload, per-course/unit organization, visibility rules |
| **Notices (M6)** | CRUD, targeting (all/program/course), expiry dates |
| **Roadmap (M7)** | **Algorithm 2: Topological sort + priority scoring** |
| **Coming Soon (M9)** | Feature flags table, locked cards on all dashboards |

### Phase 6: P1 & Polish (Weeks 21-24)

| Feature | PRD Reference |
|---------|---------------|
| Student Web Dashboard | Section 8.3 (P1) |
| Teacher Mobile View | Section 8.5 (P1) |
| **Algorithm 3: Attendance Risk Flags** | Section 11 (P1) |
| Geofence (Haversine) | Section 11, FR4.3 |
| Testing & Bug Fixes | Section 15 |
| Final Report & Demo | Section 14, Week 23-24 |

---

## 🎯 Immediate Next Steps (This Week)

1. **Set up MySQL + Backend**
   ```bash
   # Install XAMPP, start MySQL
   # Create backend/ folder with FastAPI structure
   # Run migrations
   ```

2. **Test Backend-Frontend Connection**
   ```bash
   # Create web/.env.local with VITE_API_URL
   # Set VITE_USE_MOCK=false
   # npm run dev
   ```

3. **Implement Real Auth API**
   - Replace `mock/auth.js` with real calls
   - Test login flow with real JWT

4. **Add Institution Logo Upload**
   - Backend: File upload endpoint + save path to DB
   - Frontend: InstitutionSettings page → logo upload → updates config

---

## 📚 Key References

| Document | Location |
|----------|----------|
| **PRD (Full)** | `docs/assets/prd.md` |
| **API Overview** | PRD Section 10 |
| **Data Model** | PRD Section 9 |
| **Algorithms** | PRD Section 11 |
| **Frontend Routes** | `web/src/routes/AppRoutes.jsx` |
| **Mock Data** | `web/src/api/mock/data.js` |

---

## ⚡ Quick Commands

```bash
# Frontend dev
cd web && npm run dev

# Frontend build
cd web && npm run build

# Backend dev (after setup)
cd backend && uvicorn app.main:app --reload --port 8000

# Run migrations
cd backend && alembic upgrade head

# Create migration
cd backend && alembic revision --autogenerate -m "Description"
```

---

*Generated on: 2026-12-10*  
*Project: Smart Campus - TU BCA Final Year Project*  
*Version: 1.0*