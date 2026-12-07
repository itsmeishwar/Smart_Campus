from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.db.session import get_db
from app.core.deps import require_role
from app.models.user import User, Student
router = APIRouter(prefix="/api/students", tags=["students"])
class StudentIn(BaseModel):
    name: str; rollNo: str; program: str = ""; section: str = ""
@router.get("")
def list_students(u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    return [{"id":s.id,"name":s.user.username,"rollNo":s.roll_no,"program":"","section":"","attendance":80} for s in db.query(Student).all()]
@router.post("")
def create_student(data: StudentIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    user = User(username=data.name.lower().replace(" ",""), password_hash=__import__("app.core.security",fromlist=["hash_password"]).hash_password("student123"), role="STUDENT", active=True)
    db.add(user); db.commit(); db.refresh(user)
    s = Student(user_id=user.id, roll_no=data.rollNo)
    db.add(s); db.commit(); db.refresh(s)
    return {"id":s.id,"name":data.name,"rollNo":data.rollNo}
