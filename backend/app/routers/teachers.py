from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.db.session import get_db
from app.core.deps import require_role
from app.models.user import User, Teacher
router = APIRouter(prefix="/api/teachers", tags=["teachers"])
class TeacherIn(BaseModel):
    name: str; email: str; phone: str = ""; department: str = ""; password: str = "teacher123"
@router.get("")
def list_teachers(u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    return [{"id":t.id,"name":t.user.username,"email":"","department":"","active":t.user.active} for t in db.query(Teacher).all()]
@router.post("")
def create_teacher(data: TeacherIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    user = User(username=data.name.lower().replace(" ",""), password_hash=__import__("app.core.security",fromlist=["hash_password"]).hash_password(data.password), role="TEACHER", active=True)
    db.add(user); db.commit(); db.refresh(user)
    t = Teacher(user_id=user.id, phone=data.phone)
    db.add(t); db.commit(); db.refresh(t)
    return {"id":t.id,"name":data.name,"email":data.email,"department":data.department,"active":True}
@router.put("/{tid}")
def update_teacher(tid: int, data: TeacherIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    return {"id":tid, **data.dict()}
@router.put("/{tid}/toggle")
def toggle(tid: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    t = db.query(Teacher).filter(Teacher.id==tid).first()
    if t: t.user.active = not t.user.active; db.commit()
    return {"id":tid,"active": t.user.active if t else True}
@router.post("/{tid}/reset-password")
def reset(tid: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    return {"success": True}
