from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.deps import require_role
from app.models.user import (User, Teacher, Student, Course, Section, Program,
                             Enrollment, AttendanceSession, AttendanceRecord,
                             Notice, Resource, AttendanceAudit)
router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


def student_percent(db: Session, student_id: int) -> float:
    enrolls = db.query(Enrollment).filter(Enrollment.student_id == student_id).all()
    total = 0
    present = 0
    for e in enrolls:
        sessions = db.query(AttendanceSession).filter(AttendanceSession.course_id == e.course_id).all()
        if not sessions:
            continue
        ids = [s.id for s in sessions]
        recs = db.query(AttendanceRecord).filter(
            AttendanceRecord.student_id == student_id,
            AttendanceRecord.session_id.in_(ids)).all()
        total += len(sessions)
        present += len([r for r in recs if r.status in ("PRESENT", "LATE")])
    return round(present * 100.0 / total, 1) if total else 0.0


@router.get("/stats")
def stats(u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    now = datetime.now()
    today = now.date()

    sessions = db.query(AttendanceSession).all()
    today_sessions = [s for s in sessions if s.start_time and s.start_time.date() == today]
    if today_sessions:
        ids = [s.id for s in today_sessions]
        recs = db.query(AttendanceRecord).filter(AttendanceRecord.session_id.in_(ids)).all()
        marked = len(recs)
        present = len([r for r in recs if r.status in ("PRESENT", "LATE")])
        today_attendance = round(present * 100 / marked) if marked else 0
    else:
        today_attendance = 0

    trend = []
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        day_sessions = [s for s in sessions if s.start_time and s.start_time.date() == day]
        if day_sessions:
            ids = [s.id for s in day_sessions]
            recs = db.query(AttendanceRecord).filter(AttendanceRecord.session_id.in_(ids)).all()
            marked = len(recs)
            present = len([r for r in recs if r.status in ("PRESENT", "LATE")])
            value = round(present * 100 / marked) if marked else 0
        else:
            value = 0
        trend.append({"day": day.strftime("%a"), "value": value})

    low = []
    programs = {p.id: p.name for p in db.query(Program).all()}
    sections = {s.id: s.name for s in db.query(Section).all()}
    for s in db.query(Student).all():
        pct = student_percent(db, s.id)
        if pct < 75:
            low.append({
                "id": s.id,
                "name": s.full_name or (s.user.username if s.user else f"Student {s.id}"),
                "admNo": s.adm_no or "",
                "program": programs.get(s.program_id, ""),
                "section": sections.get(s.section_id, ""),
                "attendance": pct,
                "status": "Critical" if pct < 60 else "At Risk",
            })
    low.sort(key=lambda x: x["attendance"])

    notices = db.query(Notice).order_by(Notice.id.desc()).limit(5).all()
    recent_notices = [{
        "id": n.id,
        "title": n.title,
        "body": n.body,
        "date": n.created_at.strftime("%d %b %Y") if n.created_at else "",
    } for n in notices]

    course_rows = []
    courses = {c.id: c for c in db.query(Course).all()}
    by_course = {}
    for s in sessions:
        by_course.setdefault(s.course_id, []).append(s)
    for cid, cs in by_course.items():
        c = courses.get(cid)
        if not c:
            continue
        ids = [s.id for s in cs]
        recs = db.query(AttendanceRecord).filter(AttendanceRecord.session_id.in_(ids)).all()
        marked = len(recs)
        present = len([r for r in recs if r.status in ("PRESENT", "LATE")])
        pct = round(present * 100 / marked) if marked else 0
        course_rows.append({"course": c.code or c.name, "present": pct, "absent": 100 - pct})
    course_rows.sort(key=lambda x: x["course"])
    course_rows = course_rows[:6]

    activity = []

    def add(item, ts):
        item["_ts"] = ts
        activity.append(item)

    for s in db.query(AttendanceSession).order_by(AttendanceSession.start_time.desc()).limit(3).all():
        c = courses.get(s.course_id)
        add({"id": f"a{s.id}", "action": "Attendance session started", "entity": c.name if c else "Course", "time": s.start_time.strftime("%d %b %H:%M") if s.start_time else "", "type": "attendance"}, s.start_time)
    for n in db.query(Notice).order_by(Notice.created_at.desc(), Notice.id.desc()).limit(2).all():
        add({"id": f"n{n.id}", "action": "Notice published", "entity": n.title, "time": n.created_at.strftime("%d %b %H:%M") if n.created_at else "", "type": "notice"}, n.created_at)
    for r in db.query(Resource).order_by(Resource.created_at.desc(), Resource.id.desc()).limit(2).all():
        add({"id": f"r{r.id}", "action": "Resource uploaded", "entity": r.title, "time": r.created_at.strftime("%d %b %H:%M") if r.created_at else "", "type": "library"}, r.created_at)
    for s in db.query(Student).order_by(Student.id.desc()).limit(2).all():
        created = s.user.created_at if s.user else None
        add({"id": f"s{s.id}", "action": "Student enrolled", "entity": s.full_name or "", "time": created.strftime("%d %b %H:%M") if created else "", "type": "student"}, created)
    for t in db.query(Teacher).order_by(Teacher.id.desc()).limit(1).all():
        created = t.user.created_at if t.user else None
        add({"id": f"t{t.id}", "action": "Teacher added", "entity": t.full_name or "", "time": created.strftime("%d %b %H:%M") if created else "", "type": "teacher"}, created)

    activity.sort(key=lambda x: x["_ts"] or datetime.min, reverse=True)
    activity = activity[:8]
    for a in activity:
        a.pop("_ts", None)

    return {
        "totalStudents": db.query(Student).count(),
        "totalTeachers": db.query(Teacher).count(),
        "activeCourses": db.query(Course).filter(Course.active == True).count(),
        "todayAttendance": today_attendance,
        "trend": trend,
        "lowAttendance": low,
        "recentNotices": recent_notices,
        "attendanceByCourse": course_rows,
        "recentActivity": activity[:8],
        "libraryResources": db.query(Resource).count(),
        "pendingApprovals": 0,
    }


@router.get("/audit")
def audit(u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    logs = []
    users = {x.id: x.username for x in db.query(User).all()}

    def add(date, user_label, action, entity, entity_id, details):
        logs.append({
            "createdAt": date.isoformat() if date else None,
            "userId": 0,
            "userName": user_label or "System",
            "action": action,
            "entity": entity,
            "entityId": entity_id,
            "details": details,
        })

    for s in db.query(Student).all():
        created = s.user.created_at if s.user else None
        add(created, s.full_name or (s.user.username if s.user else ""), "CREATE", "STUDENT", s.id, f"Student profile {s.adm_no or ''} created")
    for t in db.query(Teacher).all():
        created = t.user.created_at if t.user else None
        add(created, t.full_name or (t.user.username if t.user else ""), "CREATE", "TEACHER", t.id, f"Teacher {t.full_name or ''} added to faculty")
    for c in db.query(Course).all():
        add(None, "Admin", "CREATE", "COURSE", c.id, f"Course {c.code or ''} - {c.name or ''} created")
    for n in db.query(Notice).all():
        add(n.created_at, users.get(n.created_by, "Admin"), "CREATE", "NOTICE", n.id, f"Notice '{n.title}' published")
    for r in db.query(Resource).all():
        add(r.created_at, users.get(r.uploaded_by, "Faculty"), "CREATE", "RESOURCE", r.id, f"Resource '{r.title}' uploaded")
    for s in db.query(AttendanceSession).all():
        add(s.start_time, users.get(s.teacher_id, "Teacher"), "CREATE", "ATTENDANCE", s.id, f"Attendance session for course #{s.course_id} started")
    for a in db.query(AttendanceAudit).all():
        add(a.changed_at, users.get(a.changed_by, "System"), "UPDATE", "ATTENDANCE", a.record_id,
            f"Attendance corrected {a.old_status or ''} -> {a.new_status or ''}" + (f" ({a.reason})" if a.reason else ""))

    logs.sort(key=lambda x: x["createdAt"] or "", reverse=True)
    return logs[:200]
