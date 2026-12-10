from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.deps import require_role, current_user
from app.models.user import (Resource, Bookmark, Course, Teacher, Student,
                             Enrollment, User)

router = APIRouter(prefix="/api", tags=["library"])


def course_for(db, cid):
    return db.query(Course).filter(Course.id == cid).first()


def uploader_name(db, uid):
    t = db.query(Teacher).filter(Teacher.user_id == uid).first()
    if t and t.full_name:
        return t.full_name
    u = db.query(User).filter(User.id == uid).first()
    return u.username if u else ""


def resource_out(r: Resource, db: Session):
    c = course_for(db, r.course_id)
    return {
        "id": r.id,
        "courseId": r.course_id,
        "course": c.name if c else "",
        "courseCode": c.code if c else "",
        "unitNo": r.unit_no,
        "unit": r.unit_no,
        "title": r.title,
        "type": (r.type or "PDF").upper(),
        "filePath": r.file_path,
        "link": r.link,
        "visibility": r.visibility,
        "status": "Published" if r.visibility != "DRAFT" else "Draft",
        "uploadedBy": r.uploaded_by,
        "teacher": uploader_name(db, r.uploaded_by) if r.uploaded_by else "",
        "uploaded": r.created_at.date().isoformat() if r.created_at else "",
        "size": r.file_path and "—" or "—",
        "downloads": 0,
    }


class ResourceIn(BaseModel):
    courseId: int
    title: str
    type: str = "PDF"
    unitNo: Optional[int] = None
    filePath: Optional[str] = None
    link: Optional[str] = None
    visibility: str = "ENROLLED"


def visible_resources(db: Session, u) -> list[Resource]:
    q = db.query(Resource)
    if u.role == "STUDENT":
        st = db.query(Student).filter(Student.user_id == u.id).first()
        if not st:
            return []
        course_ids = [e.course_id for e in db.query(Enrollment).filter(Enrollment.student_id == st.id).all()]
        if not course_ids:
            return []
        q = q.filter(Resource.course_id.in_(course_ids))
        q = q.filter(Resource.visibility != "DRAFT")
    elif u.role == "TEACHER":
        t = db.query(Teacher).filter(Teacher.user_id == u.id).first()
        from app.models.user import CourseAssignment
        if t:
            ids = [a.course_id for a in db.query(CourseAssignment).filter(CourseAssignment.teacher_id == t.id).all()]
            own = [r.id for r in db.query(Resource).filter(Resource.uploaded_by == u.id).all()]
            if ids:
                q = q.filter((Resource.course_id.in_(ids)) | (Resource.id.in_(own)))
            elif own:
                q = q.filter(Resource.id.in_(own))
    return q.order_by(Resource.id.desc()).all()


@router.get("/resources")
def list_resources(courseId: Optional[int] = None, u=Depends(current_user), db: Session = Depends(get_db)):
    rows = visible_resources(db, u)
    if courseId:
        rows = [r for r in rows if r.course_id == courseId]
    return [resource_out(r, db) for r in rows]


@router.post("/resources")
def create_resource(data: ResourceIn, u=Depends(require_role("ADMIN", "TEACHER")), db: Session = Depends(get_db)):
    r = Resource(course_id=data.courseId, unit_no=data.unitNo, title=data.title,
                 type=data.type, file_path=data.filePath, link=data.link,
                 visibility=data.visibility, uploaded_by=u.id)
    db.add(r); db.commit(); db.refresh(r)
    return resource_out(r, db)


@router.put("/resources/{rid}")
def update_resource(rid: int, data: ResourceIn, u=Depends(require_role("ADMIN", "TEACHER")), db: Session = Depends(get_db)):
    r = db.query(Resource).filter(Resource.id == rid).first()
    if not r:
        raise HTTPException(404, "Resource not found")
    r.course_id, r.title, r.type = data.courseId, data.title, data.type
    r.unit_no, r.file_path, r.link, r.visibility = data.unitNo, data.filePath, data.link, data.visibility
    db.commit(); db.refresh(r)
    return resource_out(r, db)


@router.delete("/resources/{rid}")
def delete_resource(rid: int, u=Depends(require_role("ADMIN", "TEACHER")), db: Session = Depends(get_db)):
    r = db.query(Resource).filter(Resource.id == rid).first()
    if r:
        db.query(Bookmark).filter(Bookmark.resource_id == rid).delete()
        db.delete(r); db.commit()
    return {"id": rid}


@router.get("/bookmarks")
def list_bookmarks(u=Depends(require_role("STUDENT")), db: Session = Depends(get_db)):
    st = db.query(Student).filter(Student.user_id == u.id).first()
    if not st:
        return []
    rows = db.query(Bookmark).filter(Bookmark.student_id == st.id).all()
    return [resource_out(db.query(Resource).filter(Resource.id == b.resource_id).first(), db)
            for b in rows if db.query(Resource).filter(Resource.id == b.resource_id).first()]


@router.post("/resources/{rid}/bookmark")
def toggle_bookmark(rid: int, u=Depends(require_role("STUDENT")), db: Session = Depends(get_db)):
    st = db.query(Student).filter(Student.user_id == u.id).first()
    if not st:
        raise HTTPException(404, "Student profile not found")
    existing = db.query(Bookmark).filter(Bookmark.student_id == st.id, Bookmark.resource_id == rid).first()
    if existing:
        db.delete(existing); db.commit()
        return {"resourceId": rid, "bookmarked": False}
    db.add(Bookmark(student_id=st.id, resource_id=rid)); db.commit()
    return {"resourceId": rid, "bookmarked": True}
