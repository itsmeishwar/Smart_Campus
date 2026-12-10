from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.deps import require_role, current_user
from app.models.user import (Notice, Program, Course, Student, Teacher,
                             Enrollment, CourseAssignment, User)

router = APIRouter(prefix="/api/notices", tags=["notices"])


def target_name(db, n: Notice):
    if n.target_type == "PROGRAM" and n.target_id:
        p = db.query(Program).filter(Program.id == n.target_id).first()
        return p.name if p else ""
    if n.target_type == "COURSE" and n.target_id:
        c = db.query(Course).filter(Course.id == n.target_id).first()
        return c.name if c else ""
    return "All Users"


def notice_out(db, n: Notice):
    u = db.query(User).filter(User.id == n.created_by).first() if n.created_by else None
    return {
        "id": n.id,
        "title": n.title,
        "body": n.body,
        "targetType": n.target_type,
        "targetId": n.target_id,
        "targetName": target_name(db, n),
        "createdBy": n.created_by,
        "createdByName": u.username if u else "Admin",
        "expiresAt": n.expires_at,
        "createdAt": n.created_at.date().isoformat() if n.created_at else "",
    }


class NoticeIn(BaseModel):
    title: str
    body: str
    targetType: str = "ALL"
    targetId: Optional[int] = None
    expiresAt: Optional[str] = None


def visible_notices(db, u):
    q = db.query(Notice)
    if u.role == "STUDENT":
        st = db.query(Student).filter(Student.user_id == u.id).first()
        course_ids = []
        program_id = None
        if st:
            program_id = st.program_id
            course_ids = [e.course_id for e in db.query(Enrollment).filter(Enrollment.student_id == st.id).all()]
        conds = [Notice.target_type == "ALL"]
        if program_id:
            conds.append((Notice.target_type == "PROGRAM") & (Notice.target_id == program_id))
        if course_ids:
            conds.append((Notice.target_type == "COURSE") & (Notice.target_id.in_(course_ids)))
        from sqlalchemy import or_
        q = q.filter(or_(*conds))
    elif u.role == "TEACHER":
        t = db.query(Teacher).filter(Teacher.user_id == u.id).first()
        course_ids = [a.course_id for a in db.query(CourseAssignment).filter(CourseAssignment.teacher_id == t.id).all()] if t else []
        from sqlalchemy import or_
        conds = [Notice.target_type == "ALL"]
        if course_ids:
            conds.append((Notice.target_type == "COURSE") & (Notice.target_id.in_(course_ids)))
        q = q.filter(or_(*conds))
    return q.order_by(Notice.id.desc()).all()


@router.get("")
def list_notices(u=Depends(current_user), db: Session = Depends(get_db)):
    return [notice_out(db, n) for n in visible_notices(db, u)]


@router.post("")
def create_notice(data: NoticeIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    n = Notice(title=data.title, body=data.body, target_type=data.targetType,
               target_id=data.targetId if data.targetType != "ALL" else None,
               created_by=u.id, expires_at=data.expiresAt)
    db.add(n); db.commit(); db.refresh(n)
    return notice_out(db, n)


@router.put("/{nid}")
def update_notice(nid: int, data: NoticeIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    n = db.query(Notice).filter(Notice.id == nid).first()
    if not n:
        raise HTTPException(404, "Notice not found")
    n.title, n.body, n.target_type = data.title, data.body, data.targetType
    n.target_id = data.targetId if data.targetType != "ALL" else None
    n.expires_at = data.expiresAt
    db.commit(); db.refresh(n)
    return notice_out(db, n)


@router.delete("/{nid}")
def delete_notice(nid: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    n = db.query(Notice).filter(Notice.id == nid).first()
    if n:
        db.delete(n); db.commit()
    return {"id": nid}
