from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.db.session import get_db
from app.core.deps import require_role, current_user
from app.core.security import hash_password
from app.models.user import User, Teacher, Department, CourseAssignment

router = APIRouter(prefix="/api/teachers", tags=["teachers"])


def user_for(t: Teacher):
    return t.user


def teacher_out(t: Teacher, db: Session):
    dept = db.query(Department).filter(Department.id == t.department_id).first()
    u = t.user
    return {
        "id": t.id,
        "userId": t.user_id,
        "name": t.full_name or (u.username if u else f"Teacher {t.id}"),
        "email": t.email or "",
        "phone": t.phone or "",
        "department": dept.name if dept else "",
        "departmentId": t.department_id,
        "designation": t.designation or "",
        "courseCount": db.query(CourseAssignment).filter(CourseAssignment.teacher_id == t.id).count(),
        "active": bool(u.active) if u else False,
    }


class TeacherIn(BaseModel):
    name: str
    email: str = ""
    phone: str = ""
    department: str = ""
    departmentId: Optional[int] = None
    designation: str = ""
    password: str = "teacher123"
    active: Optional[bool] = True


def make_username(db: Session, base: str) -> str:
    slug = "".join(ch for ch in base.lower().replace(" ", ".") if ch.isalnum() or ch == ".") or "teacher"
    candidate = slug
    i = 1
    while db.query(User).filter(User.username == candidate).first():
        i += 1
        candidate = f"{slug}{i}"
    return candidate


@router.get("")
def list_teachers(search: str = "", u=Depends(require_role("ADMIN", "TEACHER")), db: Session = Depends(get_db)):
    rows = db.query(Teacher).order_by(Teacher.id).all()
    out = [teacher_out(t, db) for t in rows]
    if search:
        s = search.lower()
        out = [t for t in out if s in t["name"].lower() or s in t["email"].lower()]
    return out


@router.post("")
def create_teacher(data: TeacherIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    dept_id = data.departmentId
    if not dept_id and data.department:
        dept = db.query(Department).filter(Department.name == data.department).first()
        dept_id = dept.id if dept else None
    username = make_username(db, data.email.split("@")[0] if data.email else data.name)
    user = User(username=username, password_hash=hash_password(data.password), role="TEACHER", active=bool(data.active))
    db.add(user); db.commit(); db.refresh(user)
    t = Teacher(user_id=user.id, department_id=dept_id, full_name=data.name, email=data.email, phone=data.phone, designation=data.designation)
    db.add(t); db.commit(); db.refresh(t)
    return teacher_out(t, db)


@router.put("/{tid}")
def update_teacher(tid: int, data: TeacherIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    t = db.query(Teacher).filter(Teacher.id == tid).first()
    if not t:
        raise HTTPException(404, "Teacher not found")
    dept_id = data.departmentId
    if not dept_id and data.department:
        dept = db.query(Department).filter(Department.name == data.department).first()
        dept_id = dept.id if dept else None
    t.full_name, t.email, t.phone, t.designation, t.department_id = data.name, data.email, data.phone, data.designation, dept_id
    if data.active is not None and t.user:
        t.user.active = data.active
    db.commit(); db.refresh(t)
    return teacher_out(t, db)


@router.put("/{tid}/toggle")
def toggle(tid: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    t = db.query(Teacher).filter(Teacher.id == tid).first()
    if not t:
        raise HTTPException(404, "Teacher not found")
    t.user.active = not t.user.active
    db.commit()
    return teacher_out(t, db)


@router.post("/{tid}/reset-password")
def reset(tid: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    t = db.query(Teacher).filter(Teacher.id == tid).first()
    if not t:
        raise HTTPException(404, "Teacher not found")
    t.user.password_hash = hash_password("teacher123")
    db.commit()
    return {"success": True, "temporaryPassword": "teacher123"}
