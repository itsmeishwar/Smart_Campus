from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.db.session import get_db
from app.core.deps import require_role, current_user
from app.core.security import hash_password
from app.models.user import (User, Student, Program, Section, Course, Enrollment,
                             AttendanceRecord, AttendanceSession)

router = APIRouter(prefix="/api/students", tags=["students"])


def prog_name(db, pid):
    p = db.query(Program).filter(Program.id == pid).first()
    return p.name if p else ""


def section_name(db, sid):
    s = db.query(Section).filter(Section.id == sid).first()
    return s.name if s else ""


def attendance_percent(db, student_id):
    records = db.query(AttendanceRecord).filter(AttendanceRecord.student_id == student_id).all()
    if not records:
        return 0.0
    present = len([r for r in records if r.status in ("PRESENT", "LATE")])
    return round(present * 100.0 / len(records), 1)


def student_out(s: Student, db: Session):
    u = s.user
    return {
        "id": s.id,
        "userId": s.user_id,
        "admNo": s.adm_no or "",
        "idNo": s.adm_no or "",
        "name": s.full_name or (u.username if u else f"Student {s.id}"),
        "rollNo": s.roll_no or "",
        "program": prog_name(db, s.program_id),
        "programId": s.program_id,
        "section": section_name(db, s.section_id),
        "sectionId": s.section_id,
        "phone": s.phone or "",
        "parentPhone": s.parent_phone or "",
        "email": s.email or "",
        "dob": s.dob or "",
        "blood": s.blood or "",
        "address": s.address or "",
        "gender": s.gender or "",
        "validUntil": s.valid_until or "",
        "attendance": attendance_percent(db, s.id),
        "active": bool(u.active) if u else False,
    }


def make_username(db: Session, base: str) -> str:
    slug = "".join(ch for ch in base.lower().replace(" ", ".") if ch.isalnum() or ch == ".") or "student"
    candidate = slug
    i = 1
    while db.query(User).filter(User.username == candidate).first():
        i += 1
        candidate = f"{slug}{i}"
    return candidate


class StudentIn(BaseModel):
    name: str
    rollNo: str = ""
    admNo: str = ""
    program: str = ""
    programId: Optional[int] = None
    section: str = ""
    sectionId: Optional[int] = None
    phone: str = ""
    parentPhone: str = ""
    email: str = ""
    dob: str = ""
    blood: str = ""
    address: str = ""
    gender: str = ""
    validUntil: str = ""
    password: str = "student123"
    active: Optional[bool] = True


@router.get("")
def list_students(search: str = "", programId: Optional[int] = None, sectionId: Optional[int] = None,
                  u=Depends(require_role("ADMIN", "TEACHER")), db: Session = Depends(get_db)):
    q = db.query(Student)
    if programId:
        q = q.filter(Student.program_id == programId)
    if sectionId:
        q = q.filter(Student.section_id == sectionId)
    rows = q.order_by(Student.id).all()
    out = [student_out(s, db) for s in rows]
    if search:
        s = search.lower()
        out = [x for x in out if s in x["name"].lower() or s in x["rollNo"].lower() or s in x["admNo"].lower()]
    return out


@router.get("/me")
def my_profile(u=Depends(require_role("STUDENT")), db: Session = Depends(get_db)):
    s = db.query(Student).filter(Student.user_id == u.id).first()
    if not s:
        raise HTTPException(404, "Student profile not found")
    return student_out(s, db)


class ProfileIn(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    dob: Optional[str] = None
    blood: Optional[str] = None


@router.put("/me/profile")
def update_my_profile(data: ProfileIn, u=Depends(require_role("STUDENT")), db: Session = Depends(get_db)):
    s = db.query(Student).filter(Student.user_id == u.id).first()
    if not s:
        raise HTTPException(404, "Student profile not found")
    if data.name is not None:
        s.full_name = data.name
    if data.email is not None:
        s.email = data.email
    if data.phone is not None:
        s.phone = data.phone
    if data.address is not None:
        s.address = data.address
    if data.dob is not None:
        s.dob = data.dob
    if data.blood is not None:
        s.blood = data.blood
    db.commit(); db.refresh(s)
    return student_out(s, db)


@router.get("/{sid}")
def get_student(sid: int, u=Depends(current_user), db: Session = Depends(get_db)):
    s = db.query(Student).filter(Student.id == sid).first()
    if not s:
        raise HTTPException(404, "Student not found")
    if u.role == "STUDENT" and s.user_id != u.id:
        raise HTTPException(403, "Forbidden")
    return student_out(s, db)


@router.post("")
def create_student(data: StudentIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    prog_id = data.programId
    if not prog_id and data.program:
        p = db.query(Program).filter(Program.name == data.program).first()
        prog_id = p.id if p else None
    sec_id = data.sectionId
    if not sec_id and data.section:
        sec = db.query(Section).filter(Section.name == data.section).first()
        sec_id = sec.id if sec else None
    username = make_username(db, data.email.split("@")[0] if data.email else data.name)
    user = User(username=username, password_hash=hash_password(data.password), role="STUDENT", active=bool(data.active))
    db.add(user); db.commit(); db.refresh(user)
    s = Student(user_id=user.id, adm_no=data.admNo or data.rollNo, roll_no=data.rollNo, full_name=data.name,
                program_id=prog_id, section_id=sec_id, phone=data.phone, parent_phone=data.parentPhone,
                email=data.email, dob=data.dob, blood=data.blood, address=data.address,
                gender=data.gender, valid_until=data.validUntil)
    db.add(s); db.commit(); db.refresh(s)
    return student_out(s, db)


@router.put("/{sid}")
def update_student(sid: int, data: StudentIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    s = db.query(Student).filter(Student.id == sid).first()
    if not s:
        raise HTTPException(404, "Student not found")
    prog_id = data.programId
    if not prog_id and data.program:
        p = db.query(Program).filter(Program.name == data.program).first()
        prog_id = p.id if p else None
    sec_id = data.sectionId
    if not sec_id and data.section:
        sec = db.query(Section).filter(Section.name == data.section).first()
        sec_id = sec.id if sec else None
    s.adm_no = data.admNo or data.rollNo or s.adm_no
    s.roll_no, s.full_name, s.program_id, s.section_id = data.rollNo, data.name, prog_id, sec_id
    s.phone, s.parent_phone, s.email, s.dob, s.blood = data.phone, data.parentPhone, data.email, data.dob, data.blood
    s.address, s.gender, s.valid_until = data.address, data.gender, data.validUntil
    if data.active is not None and s.user:
        s.user.active = data.active
    db.commit(); db.refresh(s)
    return student_out(s, db)


@router.put("/{sid}/toggle")
def toggle(sid: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    s = db.query(Student).filter(Student.id == sid).first()
    if not s:
        raise HTTPException(404, "Student not found")
    s.user.active = not s.user.active
    db.commit()
    return student_out(s, db)


@router.delete("/{sid}")
def delete_student(sid: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    s = db.query(Student).filter(Student.id == sid).first()
    if not s:
        raise HTTPException(404, "Student not found")
    if s.user:
        s.user.active = False
    db.commit()
    return {"id": sid, "active": False}


@router.get("/{sid}/attendance-summary")
def attendance_summary(sid: int, u=Depends(current_user), db: Session = Depends(get_db)):
    s = db.query(Student).filter(Student.id == sid).first()
    if not s:
        raise HTTPException(404, "Student not found")
    if u.role == "STUDENT" and s.user_id != u.id:
        raise HTTPException(403, "Forbidden")
    enrolls = db.query(Enrollment).filter(Enrollment.student_id == sid).all()
    courses = []
    for e in enrolls:
        c = db.query(Course).filter(Course.id == e.course_id).first()
        if not c:
            continue
        sessions = db.query(AttendanceSession).filter(AttendanceSession.course_id == c.id).all()
        if not sessions:
            pct = 0.0
        else:
            session_ids = [x.id for x in sessions]
            recs = db.query(AttendanceRecord).filter(
                AttendanceRecord.student_id == sid,
                AttendanceRecord.session_id.in_(session_ids)).all()
            present = len([r for r in recs if r.status in ("PRESENT", "LATE")])
            pct = round(present * 100.0 / len(sessions), 1)
        courses.append({"courseId": c.id, "name": c.name, "code": c.code, "percent": pct})
    overall = attendance_percent(db, sid)
    return {"studentId": sid, "overall": overall, "courses": courses}
