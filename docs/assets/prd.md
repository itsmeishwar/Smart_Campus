# Smart Campus - Product Requirements Document (PRD)

*Version 1.0 | TU BCA Final-Year Project III | Web dashboard + Android mobile app for schools, colleges, universities and private institutes*

## 1. Product overview

### 1.1 Purpose

Smart Campus is one configurable platform that lets an institution manage its people, academic structure, attendance, learning material and student guidance from a **web dashboard** (Admin, Teacher, Student) and a **mobile app** (Student, with an optional Teacher view). Both use the same backend and database, so a change made in one place appears in the other.

### 1.2 Problem

Institutions often keep student, teacher and course data in spreadsheets and paper. Attendance is slow and easy to fake, study material is scattered, and students have no clear guidance on what to learn next.

### 1.3 Goals

1. One central system for users, courses, attendance, resources and notices.
2. Secure QR attendance that is hard to share or fake.
3. Admin changes (users, courses, settings, features) show up in web and mobile without code changes.
4. One product that fits a school, college or university by configuration only.
5. Zero cost: only free tools and free tiers.
6. Three custom algorithms implemented and evaluated.

### 1.4 Non-goals for version 1

Online exams, quizzes, fee billing, parent portal, push notifications, AI prediction and timetable generation. These appear as **Coming soon** cards (section 6).

## 2. Users and roles

| Role | Who | Main needs | Platforms |
| --- | --- | --- | --- |
| Admin | Principal, office staff, IT | Set up institution, manage users and academics, view reports, control features | Web |
| Teacher | Lecturer, class teacher | Run QR attendance, upload material, post notices, see student attendance | Web (main), Mobile (optional, P1) |
| Student | Learner | Scan attendance, see courses and material, track attendance, follow a roadmap | Mobile (main), Web (extra) |

Accounts are created by the Admin only. There is no public sign-up in version 1.

## 3. Technology stack (all free)

| Layer | Technology | Notes |
| --- | --- | --- |
| Backend | Python 3.11+, FastAPI, Uvicorn | REST API with an automatic test page at /docs |
| Backend libraries | SQLAlchemy (database access), Alembic (table migrations), Pydantic (data validation), PyJWT (tokens), passlib/bcrypt (password hashing), python-multipart (file upload) |  |
| Database | MySQL Community Server | Managed with XAMPP/phpMyAdmin or MySQL Workbench |
| Web | React with Vite, React Router, Axios, TanStack Query, Tailwind CSS, Recharts, qrcode.react | One web app for all three roles |
| Mobile | Flutter (Dart), dio, flutter_secure_storage, mobile_scanner (QR), geolocator (location), Riverpod or Provider | Android first |
| File storage | Private folder on the server, path saved in MySQL | Max size and file types set in settings |
| Tools | VS Code, Android Studio, Postman, Git + GitHub, draw.io, dbdiagram.io |  |
| Demo hosting | Your laptop (backend on local network); optional free tunnel or free tier hosting | Check current free limits before relying on any host |

## 4. Architecture and how web and mobile connect

```
  React Web (Admin / Teacher / Student)      Flutter Mobile (Student / Teacher)
                      \                          /
                       \---- HTTPS + JSON ------/
                                  |
                        FastAPI Backend (JWT)
          [Auth] [Academic] [Attendance] [Library] [Notices] [Roadmap] [Settings]
                                  |
                    MySQL database        File folder
```

**Key rule:** the web and the mobile app never talk to each other or to the database. Both only call the backend API. The backend is the single source of truth and the only place where permissions are checked.

### 4.1 Where the API is used

| Moment | API call |
| --- | --- |
| User logs in | POST /api/auth/login returns a token |
| App starts or screen opens | GET /api/me/config returns role, permissions, enabled modules, institution labels and theme |
| Any list or detail screen | GET calls such as /api/teachers or /api/courses |
| Admin saves a form | POST, PUT or DELETE calls |
| Student scans QR | POST /api/attendance/check-in |
| Teacher live attendance page | GET /api/attendance/sessions/{id}/records every 3-5 seconds |
| File upload and download | multipart POST and authorized GET |

### 4.2 Login and security flow

1. Client sends username and password. Backend checks the bcrypt hash.
2. Backend returns a short-lived access token (JWT) containing user id and role.
3. Client sends the token in the Authorization header on every request. Mobile stores it in secure storage.
4. Backend checks role and ownership on every endpoint. A student calling a teacher endpoint gets 403.
5. If an admin deactivates a user, the next request fails and the app returns to the login screen.

## 5. Dynamic behavior (core requirement)

The goal: when an admin changes teachers, students, courses or options, the web and mobile apps reflect it without anyone editing code.

### 5.1 Design rules

1. **No hard-coded lists.** Departments, programs, terms, courses, skills and menu items always come from the database through the API.
2. **One config endpoint.** GET /api/me/config returns what the current user may see: role, permissions, enabled modules, labels (for example Semester or Term) and theme color. Menus and screens are built from this response.
3. **Fresh data on open.** Each screen loads from the API when opened and supports pull-to-refresh on mobile. The web uses TanStack Query to refetch on page focus and after any save.
4. **Live pages poll.** The teacher attendance page refreshes every 3-5 seconds. (WebSocket and push notifications are Coming soon.)
5. **Soft changes.** Records have an active flag and updated_at. Deactivating hides an item everywhere instead of breaking old data.
6. **Audit.** Important changes (attendance corrections, role changes, setting changes) are saved in an audit log.

### 5.2 Examples

| Admin action on web | What happens in the database | Web result | Mobile result |
| --- | --- | --- | --- |
| Adds a new teacher | New user + teacher row | Appears in Teachers table and course assignment dropdowns | Appears in the teacher list and course detail on next load |
| Adds a course to Semester 4 | New course row | Visible in Academic Structure | Student sees it under Courses and Library after enrollment |
| Enrolls a student in a course | New enrollment row | Course student list updates | Student's Courses tab shows it |
| Deactivates a student | active = false | Student greyed out in lists | Next request fails, app logs out |
| Turns Online Exam off or on | Feature flag changes | Menu item shows lock or opens | Mobile tab shows lock or opens after config refresh |
| Changes term label from Semester to Year | Setting changes | Labels update | Labels update after config refresh |
| Teacher starts attendance | New session row | Live QR page | Scanner accepts the QR |
| Teacher uploads a PDF | Resource row + file | Appears in Library | Student sees it under that course and unit |
| Admin posts a notice | Notice row | Notice list | Notice list and Home card |

### 5.3 Limits of version 1

Changes appear on the next load, refresh or poll, usually within seconds. Instant push updates are a future feature.

## 6. Scope and priority

| Priority | Meaning |
| --- | --- |
| P0 | Must be done for submission |
| P1 | Build if time allows |
| Coming soon | Visible locked card, built in later versions |

| Module | Priority |
| --- | --- |
| M1 Login, roles, permissions | P0 |
| M2 Institution setup and customization | P0 |
| M3 Academic management | P0 |
| M4 QR attendance and reports | P0 |
| M5 Learning Library | P0 |
| M6 Notices | P0 |
| M7 Student roadmap (lite) | P0 (fixed skill list is acceptable) |
| M8 Dashboards and charts | P0 (basic) |
| M9 Coming soon framework | P0 |
| Student web dashboard | P1 |
| Teacher mobile view | P1 |
| Geofence (Haversine) check | P1 |
| Attendance risk flags | P1 |
| Quiz, online exam, assignments, results, timetable, fees, parent portal, push notifications, ML prediction, PDF/Excel export | Coming soon |

## 7. Modules and functional requirements

### M1: Login, roles and permissions

- FR1.1 Admin, Teacher and Student can log in and log out on web and mobile.
- FR1.2 Passwords are stored hashed. Users can change their password.
- FR1.3 Admin creates, edits, activates and deactivates accounts.
- FR1.4 Backend enforces permissions per endpoint.
- FR1.5 Failed logins show a clear message. A deactivated user cannot log in.

**Permission summary**

| Function | Admin | Teacher | Student |
| --- | --- | --- | --- |
| Settings, feature toggles | Yes | No | No |
| Manage teachers and students | Yes | No | No |
| Manage departments, programs, terms, courses | Yes | No | No |
| Assign teachers, enroll students | Yes | No | No |
| Start attendance, show QR | Yes | Own courses | No |
| Scan attendance | No | No | Yes |
| Correct attendance (logged) | Yes | Own courses | No |
| View attendance | All | Own courses | Own |
| Upload resources | All | Own courses | No |
| View resources | All | Own courses | Enrolled courses |
| Post notices | All | Own courses | No |
| Manage skill catalog | Yes | Suggest | No |
| Use roadmap | No | View students | Own |

### M2: Institution setup and customization

- FR2.1 Admin sets institution name, logo, theme color and academic year.
- FR2.2 Admin picks a type preset (School, College, University) that changes labels (Grade/Program, Term/Semester, Subject/Course, Section/Batch).
- FR2.3 Admin turns modules on or off. Off modules show as Coming soon.
- FR2.4 Admin sets rules: QR validity seconds, minimum attendance percentage, geofence on or off and radius, allowed upload types and size.
- FR2.5 All of the above are delivered to web and mobile through /api/me/config.

Generic academic structure: **Institution > Department > Program > Term > Section > Course**.

### M3: Academic management

- FR3.1 CRUD for departments, programs, terms, sections and courses.
- FR3.2 CRUD for teachers and students, with search and filters. Students can be imported from CSV with an error report for bad rows.
- FR3.3 Assign teachers to courses and sections. Enroll sections or individual students in courses.
- FR3.4 Deactivate instead of delete when a record has history.

### M4: QR attendance and reports

- FR4.1 Teacher starts a session for a course, section and date. The system creates a secret key for it.
- FR4.2 The web shows a QR that changes every 30 seconds. The QR contains no personal data.
- FR4.3 Student scans in the mobile app. The backend checks signature, time slot, active session, enrollment, duplicate, and (if enabled) location.
- FR4.4 The student sees success or the exact reason for failure.
- FR4.5 Teacher sees live present count and student list. Teacher ends the session, and absent students are marked automatically.
- FR4.6 Teacher or admin can correct a status with a required reason, saved in the audit log.
- FR4.7 Students see attendance percentage per course and history. Admin and teacher see reports with filters and CSV export.
- FR4.8 Students below the minimum percentage are highlighted.

### M5: Learning Library

- FR5.1 Admin and teachers upload PDFs, notes, syllabus files or links per course and unit, with a title, description and visibility.
- FR5.2 Students browse by term, then course, then unit, and can search and bookmark.
- FR5.3 Files are served only to authorized users. Only upload material you may legally share.

### M6: Notices

- FR6.1 Admin posts notices to everyone, a program or a course. Teachers post to their courses.
- FR6.2 Notices have an optional expiry date. Students see them on the Home screen and in a Notices list.

### M7: Student roadmap (lite)

- FR7.1 Admin keeps a skill catalog: skills, prerequisites, career paths and linked resources.
- FR7.2 Student chooses a career path, rates current skill levels and sets weekly study hours.
- FR7.3 The system finds gaps, adds missing prerequisites, orders stages and estimates weeks.
- FR7.4 Student marks stages complete and sees a progress bar.

### M8: Dashboards and charts

- FR8.1 Admin dashboard: totals, today's attendance, 7 and 30 day trend, low attendance list, recent notices and uploads.
- FR8.2 Teacher dashboard: today's classes, quick Start Attendance, course summaries.
- FR8.3 Student home: overall attendance, warning card, today's courses, latest notices.

### M9: Coming soon framework

- FR9.1 A feature flag table controls each future module.
- FR9.2 Locked modules show an icon, name, one-line description and a Planned for v2 badge on every dashboard and on the mobile Home screen.
- FR9.3 Turning a flag on later requires no menu redesign.
- FR9.4 Cards: Quiz and Practice, Online Examination, Assignments, Results and Report Cards, Timetable, Fee Records, Parent Portal, Push Notifications, AI Risk Prediction, PDF/Excel Reports.

## 8. Pages and screens

### 8.1 Web: Admin

| Page | Sections |
| --- | --- |
| Login | Username, password, error message |
| Dashboard | Stat cards, attendance trend chart, low attendance list, recent notices and uploads |
| Institution Settings | Profile and logo, type preset, label preview, feature toggles, attendance rules |
| Academic Structure | Tabs: Departments, Programs, Terms, Sections, Courses; add, edit, deactivate |
| Teachers | Search table, add form, edit, activate or deactivate, reset password, assigned courses |
| Students | Filters (program, term, section), add form, CSV import, profile with attendance summary |
| Enrollment | Assign teacher to course, enroll section or students |
| Library | All resources, filters, upload, show or hide, delete |
| Attendance Reports | Filters, per-student percentage, flags, CSV export |
| Skills Catalog | Skills, prerequisites, career paths, linked resources |
| Notices | Create, target, expiry |
| Audit Log | Who changed what and when |
| Coming Soon | Locked module cards |

### 8.2 Web: Teacher

| Page | Sections |
| --- | --- |
| Dashboard | Today's classes, Start Attendance, course summaries, notices |
| My Courses | Course cards; course page tabs: Students, Sessions, Resources, Notices |
| Start Attendance | Course, section, date, optional classroom location |
| Live Session | Large rotating QR with countdown, live present list and counters, End Session |
| Attendance Records | Sessions list, session detail, correct status with reason |
| Library | Upload and manage files and links per unit |
| Students | Enrolled students, attendance percentage, risk flag |
| Notices | Post to a course |
| Coming Soon | Locked cards |

### 8.3 Web: Student (extra, P1)

| Page | Sections |
| --- | --- |
| Dashboard | Attendance summary, warning, today's courses, notices |
| My Courses | Course list and details |
| Attendance | Percentage per course, history list |
| Library | Browse, search, open PDFs, bookmarks |
| Roadmap | Skill form, generated stages, progress |
| Notices and Profile | List, change password |
| Coming Soon | Quiz, exam and other locked cards |

These pages reuse the same API endpoints as the mobile app. QR scanning stays mobile-only.

### 8.4 Mobile: Student (Flutter)

| Screen | Sections |
| --- | --- |
| Login | Username, password, stay signed in |
| Home | Overall attendance, warning card, today's courses, latest notices, Coming soon strip |
| Courses | Enrolled courses with teacher; detail shows syllabus, attendance and resources |
| Scan | Camera, scan, result screen (Success, Expired, Already marked, Not enrolled, Outside location) |
| Attendance History | Per-course percentage, list of present, absent, late |
| Library | Term, course, unit, open PDF, search, bookmark |
| Roadmap | Career path, skill ratings, stages, progress |
| Notices | List with unread badge |
| Profile | Details, change password, logout |

### 8.5 Mobile: Teacher (optional, P1)

Dashboard, my courses, start and end a session, live present list, post a notice.

## 9. Data model (MySQL)

| Table | Key columns |
| --- | --- |
| institution | id, name, type, logo_path, theme_color, academic_year |
| settings | id, key, value |
| feature_flags | id, module_key, enabled |
| users | id, username, password_hash, role, active, created_at, updated_at |
| departments | id, name, code, active |
| programs | id, department_id, name, duration_terms |
| terms | id, program_id, name, order_no |
| sections | id, program_id, term_id, name |
| courses | id, term_id, code, name, credit_hours, syllabus_file, active |
| teachers | id, user_id, department_id, phone |
| students | id, user_id, roll_no, program_id, section_id, phone |
| course_assignments | id, course_id, teacher_id, section_id |
| enrollments | id, student_id, course_id |
| attendance_sessions | id, course_id, section_id, teacher_id, start_time, end_time, secret_key, status, class_lat, class_lng, radius_m |
| attendance_records | id, session_id, student_id, status, marked_at, lat, lng, device_hash, unique(session_id, student_id) |
| attendance_audit | id, record_id, old_status, new_status, changed_by, reason, changed_at |
| resources | id, course_id, unit_no, title, type, file_path, link, visibility, uploaded_by, created_at |
| bookmarks | id, student_id, resource_id |
| notices | id, title, body, target_type, target_id, created_by, expires_at |
| skills | id, name, category |
| skill_prerequisites | skill_id, prerequisite_skill_id |
| career_paths | id, name |
| career_path_skills | path_id, skill_id, target_level, relevance, est_hours |
| student_skills | student_id, skill_id, current_level |
| roadmaps | id, student_id, path_id, weekly_hours, generated_at |
| roadmap_stages | id, roadmap_id, skill_id, order_no, est_weeks, completed |
| audit_log | id, user_id, action, entity, entity_id, created_at |

Use foreign keys and indexes on student_id, course_id and session_id.

## 10. API overview

All endpoints use JSON, JWT and a standard error format (code, message). FastAPI generates the full documentation at /docs, and a Postman collection is kept for testing.

| Area | Endpoints |
| --- | --- |
| Auth | POST /api/auth/login, POST /api/auth/change-password, GET /api/me, GET /api/me/config |
| Settings | GET/PUT /api/institution, GET /api/features, PUT /api/features/{key}, GET/PUT /api/settings |
| Academic | CRUD /api/departments, /programs, /terms, /sections, /courses |
| People | CRUD /api/teachers, /api/students, POST /api/students/import |
| Enrollment | POST /api/course-assignments, POST /api/enrollments, GET /api/courses/{id}/students |
| Attendance | POST /api/attendance/sessions, GET /api/attendance/sessions/{id}/qr, POST /api/attendance/check-in, GET /api/attendance/sessions/{id}/records, PUT /api/attendance/records/{id}, POST /api/attendance/sessions/{id}/end |
| Reports | GET /api/reports/attendance, GET /api/students/{id}/attendance-summary, GET /api/reports/flags |
| Library | POST /api/resources, GET /api/courses/{id}/resources, GET /api/resources/{id}/download, DELETE /api/resources/{id} |
| Notices | CRUD /api/notices, GET /api/notices/mine |
| Roadmap | CRUD /api/skills, /api/career-paths, POST /api/roadmap/generate, GET /api/roadmap/me, PUT /api/roadmap/stages/{id}/complete |

## 11. Custom algorithms (written by you in Python)

**Algorithm 1: Secure QR validation.** The QR payload is sessionId.timeSlot.signature, where timeSlot = floor(epoch seconds / 30) and the signature is HMAC-SHA256 of sessionId and timeSlot using the session secret (Python hmac and hashlib). The backend accepts the current and previous slot, then checks session active, enrollment, duplicate (database unique rule inside a transaction) and, if enabled, distance with the Haversine formula against the classroom radius. GPS is weak indoors, so use a generous radius or flag instead of reject. Evaluate: valid acceptance, expired rejection, duplicate prevention, unauthorized rejection and response time.

**Algorithm 2: Roadmap generator.** Levels: Beginner 1, Basic 2, Intermediate 3, Advanced 4, Expert 5. Gap = target minus current. Build a prerequisite graph, add missing prerequisites, order with Kahn's topological sort (report cycles), and rank within the same level by Priority = 0.4 x gap + 0.3 x relevance + 0.2 x interest + 0.1 x prerequisite readiness (all normalized 0 to 1, weights adjustable). Weeks = estimated hours / weekly hours. Evaluate with test profiles: prerequisite order never violated, and runtime on 100+ skills.

**Algorithm 3: Attendance risk and anomaly flags (P1).** Flag students whose attendance is below the minimum or has dropped sharply in the last 4 weeks. Flag sessions with many check-ins from one device hash, repeated check-ins in the last seconds before expiry, or locations far from the group (z-score). Output a ranked list with the reason.

**Optional later (ML):** logistic regression or KNN for academic risk using scikit-learn after you understand the data, training and evaluation.

## 12. Non-functional requirements

| Area | Requirement |
| --- | --- |
| Security | Hashed passwords, JWT expiry, role checks on every endpoint, input validation, private file access, no raw tokens in logs, no personal data in QR |
| Performance | Normal API responses under 2 seconds on a laptop server with demo data (about 500 students); QR check-in under 3 seconds |
| Usability | Simple navigation, clear error messages, responsive web layout, readable fonts on mobile |
| Reliability | Database unique rules and transactions for attendance, daily MySQL backup, GitHub backup |
| Compatibility | Recent Chrome or Edge for web, Android 8+ for mobile |
| Cost | Free tools and free tiers only |
| Maintainability | Layered backend (routes, services, models), API docs, consistent naming |

## 13. How we work (process)

1. **API first.** Design each feature's endpoints, build and test them in /docs and Postman, then build the web and mobile screens.
2. **Vertical slices.** Finish one feature across database, API, web and mobile before starting the next. Start with Teachers (the simplest full path), then Courses, then Attendance.
3. **Git.** One main branch plus a branch per feature. Commit small and often, push to GitHub daily.
4. **Weekly cycle.** Plan the week, build, test, write a short note in a project diary (useful for the report).
5. **Demo-ready every month.** Keep a working build and demo data (1 institution, 3 teachers, 30 students, 3 courses).
6. **Scope control.** New ideas go to the Coming soon list, not into the current sprint.

## 14. Timeline (24 weeks)

| Weeks | Goal | Output |
| --- | --- | --- |
| 1-2 | Planning | Requirements, ERD, wireframes, GitHub repo, tools installed |
| 3-5 | Backend foundation | FastAPI project, MySQL tables, login with JWT, roles, settings and academic APIs |
| 6-8 | Admin web | React app, login, dashboard shell, academic structure, teachers, students, CSV import, enrollment |
| 9-11 | Attendance | Sessions, rotating QR, validation algorithm, live teacher page, corrections |
| 12-14 | Flutter app | Login, home, courses, QR scan, attendance history |
| 15-16 | Library | Upload, storage, visibility rules, web and mobile screens |
| 17-19 | Roadmap | Skill catalog, generator algorithm, student screens |
| 20 | Notices and Coming soon | Notices, feature flags, locked cards on all dashboards |
| 21-22 | Testing | Test cases executed, bug fixes, algorithm results |
| 23-24 | Finish | Final report, diagrams, demo data, viva practice, backup demo video |

If you have only 4 months, compress weeks 1-14 slightly, keep the roadmap as a fixed list, and drop P1 items. Never drop attendance, login or academic management.

## 15. Testing and success metrics

**Testing**

- Unit tests (pytest): HMAC and time slot, Haversine, Kahn sort, gap scoring, risk rules.
- API tests: Postman collection, including wrong-role access returning 403.
- Integration tests: enrollment and attendance flow, including two simultaneous check-ins by one student.
- Functional tests: a test-case table (ID, steps, expected result, actual result, pass or fail) for web and mobile.
- Security tests: tampered or expired token, expired QR, file access without permission.
- Usability test with 3-5 classmates.

**Success metrics**

| Metric | Target |
| --- | --- |
| P0 modules working end to end | 100% |
| Admin change visible in mobile after refresh | Yes, for all examples in section 5.2 |
| Duplicate attendance accepted | 0 |
| Expired or tampered QR accepted | 0 |
| Wrong-role access allowed | 0 |
| Planned test cases passed | 90% or more |

## 16. Risks, assumptions and open questions

| Risk | Answer |
| --- | --- |
| Scope grows | Keep the P0 list fixed; new ideas go to Coming soon |
| Backend language is new (Python) | Spend the first 2 weeks on a small login and list example before building features |
| GPS inaccurate indoors | Make geofence optional or flag-only |
| Free hosting is slow or sleeps | Demo from the laptop and record a backup video |
| Book copyright | Upload only your own notes and permitted material |
| Data loss | Daily MySQL dump and GitHub backup |

**Assumptions:** one institution per installation; the admin creates all accounts; internet or local network is available in class; students use Android phones.

**Open questions:** 4 or 6 months available; whether the supervisor needs a specific TU report template; whether the teacher mobile view is needed for the demo.

## 17. Future versions

- **v2:** quizzes and practice, online exams, assignments and grading, results and report cards, timetable, push notifications (Firebase), PDF and Excel export.
- **v3:** parent portal, fee records, real-time updates with WebSocket, ML risk prediction, resource recommendation (TF-IDF and cosine similarity), multi-institution support, multi-language.