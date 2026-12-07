from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.deps import require_role
from app.models.user import User, Teacher, Student, Course
router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])
@router.get("/stats")
def stats(u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    return {"totalStudents": db.query(Student).count(), "totalTeachers": db.query(Teacher).count(), "activeCourses": db.query(Course).filter(Course.active==True).count(), "todayAttendance": 78, "trend": [{"day":"Mon","value":72}], "lowAttendance": [], "recentNotices": []}
