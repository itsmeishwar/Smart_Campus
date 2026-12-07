from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.deps import require_role
from app.models.user import Course
router = APIRouter(prefix="/api/courses", tags=["courses"])
@router.get("")
def list_courses(u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    return [{"id":c.id,"name":c.name,"code":c.code,"active":c.active} for c in db.query(Course).all()]
@router.post("")
def create_course(name: str, code: str, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    c = Course(name=name, code=code, active=True)
    db.add(c); db.commit(); db.refresh(c)
    return {"id":c.id,"name":c.name,"code":c.code,"active":c.active}
