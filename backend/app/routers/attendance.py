import time
import hmac
import hashlib
import secrets
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.deps import require_role, current_user
from app.core.config import settings
from app.models.user import (AttendanceSession, AttendanceRecord, AttendanceAudit,
                             Student, Teacher, Course, Section, Enrollment, User)

router = APIRouter(prefix="/api/attendance", tags=["attendance"])

SLOT_SECONDS = 30
EARTH_RADIUS_M = 6371000


def current_slot() -> int:
    return int(time.time() // SLOT_SECONDS)


def sign_slot(secret: str, session_id: int, slot: int) -> str:
    msg = f"{session_id}.{slot}".encode()
    return hmac.new(secret.encode(), msg, hashlib.sha256).hexdigest()


def haversine_m(lat1, lon1, lat2, lon2):
    from math import radians, sin, cos, asin, sqrt
    lat1, lon1, lat2, lon2 = map(radians, [lat1, lon1, lat2, lon2])
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = sin(dlat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2
    return 2 * EARTH_RADIUS_M * asin(sqrt(a))


def course_name(db, cid):
    c = db.query(Course).filter(Course.id == cid).first()
    return c.name if c else ""


def section_name(db, sid):
    s = db.query(Section).filter(Section.id == sid).first()
    return s.name if s else ""


def session_out(s: AttendanceSession, db: Session):
    recs = db.query(AttendanceRecord).filter(AttendanceRecord.session_id == s.id).all()
    present = len([r for r in recs if r.status in ("PRESENT", "LATE")])
    absent = len([r for r in recs if r.status == "ABSENT"])
    late = len([r for r in recs if r.status == "LATE"])
    start = s.start_time
    end = s.end_time
    return {
        "id": s.id,
        "courseId": s.course_id,
        "course": course_name(db, s.course_id),
        "sectionId": s.section_id,
        "section": section_name(db, s.section_id),
        "teacherId": s.teacher_id,
        "startTime": start.isoformat() if start else None,
        "endTime": end.isoformat() if end else None,
        "date": start.date().isoformat() if start else "",
        "period": (f"{start.strftime('%H:%M')} - {end.strftime('%H:%M')}" if start and end else
                   (f"{start.strftime('%H:%M')} - live" if start else "")),
        "status": s.status,
        "present": present,
        "absent": absent,
        "late": late,
        "total": len(recs),
        "rate": round(present * 100 / len(recs)) if recs else 0,
        "classLat": s.class_lat,
        "classLng": s.class_lng,
        "radiusM": s.radius_m,
    }


def record_out(db, r: AttendanceRecord):
    st = db.query(Student).filter(Student.id == r.student_id).first()
    name = (st.full_name if st else None) or (st.user.username if st and st.user else f"Student {r.student_id}")
    return {
        "id": r.id,
        "sessionId": r.session_id,
        "studentId": r.student_id,
        "studentName": name,
        "rollNo": st.roll_no if st else "",
        "status": r.status,
        "markedAt": r.marked_at.isoformat() if r.marked_at else None,
        "lat": r.lat,
        "lng": r.lng,
    }


class SessionIn(BaseModel):
    courseId: int
    sectionId: Optional[int] = None
    classLat: Optional[float] = None
    classLng: Optional[float] = None
    radiusM: Optional[int] = 100


class CheckInIn(BaseModel):
    payload: str
    lat: Optional[float] = None
    lng: Optional[float] = None
    deviceHash: Optional[str] = None


class CorrectIn(BaseModel):
    status: str
    reason: str


@router.post("/sessions")
def create_session(data: SessionIn, u=Depends(require_role("ADMIN", "TEACHER")), db: Session = Depends(get_db)):
    teacher = db.query(Teacher).filter(Teacher.user_id == u.id).first()
    teacher_id = teacher.id if teacher else None
    s = AttendanceSession(
        course_id=data.courseId,
        section_id=data.sectionId,
        teacher_id=teacher_id,
        secret_key=secrets.token_hex(32),
        status="active",
        class_lat=data.classLat,
        class_lng=data.classLng,
        radius_m=data.radiusM,
    )
    db.add(s); db.commit(); db.refresh(s)
    return session_out(s, db)


@router.get("/sessions")
def list_sessions(u=Depends(require_role("ADMIN", "TEACHER")), db: Session = Depends(get_db)):
    q = db.query(AttendanceSession).order_by(AttendanceSession.id.desc())
    if u.role == "TEACHER":
        teacher = db.query(Teacher).filter(Teacher.user_id == u.id).first()
        if teacher:
            q = q.filter(AttendanceSession.teacher_id == teacher.id)
    return [session_out(s, db) for s in q.all()]


@router.get("/sessions/{sid}")
def get_session(sid: int, u=Depends(require_role("ADMIN", "TEACHER")), db: Session = Depends(get_db)):
    s = db.query(AttendanceSession).filter(AttendanceSession.id == sid).first()
    if not s:
        raise HTTPException(404, "Session not found")
    return session_out(s, db)


@router.get("/sessions/{sid}/qr")
def get_qr(sid: int, u=Depends(require_role("ADMIN", "TEACHER")), db: Session = Depends(get_db)):
    s = db.query(AttendanceSession).filter(AttendanceSession.id == sid).first()
    if not s:
        raise HTTPException(404, "Session not found")
    if s.status != "active":
        raise HTTPException(400, "Session is not active")
    slot = current_slot()
    sig = sign_slot(s.secret_key, s.id, slot)
    payload = f"{s.id}.{slot}.{sig}"
    next_slot = (slot + 1) * SLOT_SECONDS
    return {"payload": payload, "slot": slot, "expiresIn": max(0, next_slot - int(time.time())), "sessionId": s.id}


@router.post("/check-in")
def check_in(data: CheckInIn, u=Depends(require_role("STUDENT")), db: Session = Depends(get_db)):
    try:
        parts = data.payload.split(".")
        if len(parts) != 3:
            raise ValueError
        sid, slot, sig = int(parts[0]), int(parts[1]), parts[2]
    except Exception:
        return {"success": False, "code": "INVALID_QR", "message": "The QR code could not be read."}

    session = db.query(AttendanceSession).filter(AttendanceSession.id == sid).first()
    if not session:
        return {"success": False, "code": "SESSION_NOT_FOUND", "message": "This attendance session does not exist."}
    if session.status != "active":
        return {"success": False, "code": "SESSION_CLOSED", "message": "This attendance session has ended."}

    now_slot = current_slot()
    if slot not in (now_slot, now_slot - 1):
        return {"success": False, "code": "EXPIRED", "message": "The QR code has expired. Please scan the latest code."}

    expected = sign_slot(session.secret_key, sid, slot)
    if not hmac.compare_digest(expected, sig):
        return {"success": False, "code": "INVALID_SIGNATURE", "message": "The QR code signature is invalid."}

    student = db.query(Student).filter(Student.user_id == u.id).first()
    if not student:
        return {"success": False, "code": "NOT_STUDENT", "message": "No student profile is linked to this account."}

    enrolled = db.query(Enrollment).filter(
        Enrollment.student_id == student.id,
        Enrollment.course_id == session.course_id).first()
    if not enrolled:
        return {"success": False, "code": "NOT_ENROLLED", "message": "You are not enrolled in this course."}

    existing = db.query(AttendanceRecord).filter(
        AttendanceRecord.session_id == sid,
        AttendanceRecord.student_id == student.id).first()
    if existing:
        return {"success": False, "code": "ALREADY_MARKED", "message": "Your attendance is already marked for this session."}

    if session.class_lat is not None and session.class_lng is not None and data.lat is not None and data.lng is not None:
        dist = haversine_m(session.class_lat, session.class_lng, data.lat, data.lng)
        if session.radius_m and dist > session.radius_m:
            return {"success": False, "code": "OUTSIDE_LOCATION",
                    "message": f"You are about {int(dist)} m from the classroom (limit {session.radius_m} m)."}

    rec = AttendanceRecord(session_id=sid, student_id=student.id, status="PRESENT",
                           lat=data.lat, lng=data.lng, device_hash=data.deviceHash)
    db.add(rec); db.commit(); db.refresh(rec)
    return {"success": True, "code": "PRESENT", "message": "Attendance marked present.",
            "record": record_out(db, rec)}


@router.get("/sessions/{sid}/records")
def session_records(sid: int, u=Depends(require_role("ADMIN", "TEACHER")), db: Session = Depends(get_db)):
    recs = db.query(AttendanceRecord).filter(AttendanceRecord.session_id == sid).all()
    return [record_out(db, r) for r in recs]


@router.put("/records/{rid}")
def correct_record(rid: int, data: CorrectIn, u=Depends(require_role("ADMIN", "TEACHER")), db: Session = Depends(get_db)):
    r = db.query(AttendanceRecord).filter(AttendanceRecord.id == rid).first()
    if not r:
        raise HTTPException(404, "Record not found")
    old = r.status
    r.status = data.status.upper()
    db.add(AttendanceAudit(record_id=r.id, old_status=old, new_status=r.status, changed_by=u.id, reason=data.reason))
    db.commit(); db.refresh(r)
    return record_out(db, r)


@router.post("/sessions/{sid}/end")
def end_session(sid: int, u=Depends(require_role("ADMIN", "TEACHER")), db: Session = Depends(get_db)):
    s = db.query(AttendanceSession).filter(AttendanceSession.id == sid).first()
    if not s:
        raise HTTPException(404, "Session not found")
    s.status = "ended"
    s.end_time = datetime.utcnow()
    # mark absent for enrolled students with no record
    enrolls = db.query(Enrollment).filter(Enrollment.course_id == s.course_id).all()
    marked = {r.student_id for r in db.query(AttendanceRecord).filter(AttendanceRecord.session_id == s.id).all()}
    for e in enrolls:
        if e.student_id not in marked:
            db.add(AttendanceRecord(session_id=s.id, student_id=e.student_id, status="ABSENT"))
    db.commit(); db.refresh(s)
    return session_out(s, db)


@router.get("/sessions/{sid}/audit")
def session_audit(sid: int, u=Depends(require_role("ADMIN", "TEACHER")), db: Session = Depends(get_db)):
    recs = db.query(AttendanceRecord).filter(AttendanceRecord.session_id == sid).all()
    ids = [r.id for r in recs]
    audits = db.query(AttendanceAudit).filter(AttendanceAudit.record_id.in_(ids)).all() if ids else []
    return [{"id": a.id, "recordId": a.record_id, "oldStatus": a.old_status, "newStatus": a.new_status,
             "reason": a.reason, "changedBy": a.changed_by,
             "changedAt": a.changed_at.isoformat() if a.changed_at else None} for a in audits]


@router.get("/me/records")
def my_records(u=Depends(require_role("STUDENT")), db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.user_id == u.id).first()
    if not student:
        return []
    rows = db.query(AttendanceRecord).filter(AttendanceRecord.student_id == student.id) \
        .order_by(AttendanceRecord.marked_at.desc()).all()
    out = []
    for r in rows:
        s = db.query(AttendanceSession).filter(AttendanceSession.id == r.session_id).first()
        c = db.query(Course).filter(Course.id == s.course_id).first() if s else None
        out.append({
            "id": r.id,
            "sessionId": r.session_id,
            "course": c.name if c else "",
            "courseCode": c.code if c else "",
            "date": r.marked_at.date().isoformat() if r.marked_at else "",
            "status": r.status,
            "markedAt": r.marked_at.isoformat() if r.marked_at else None,
        })
    return out
