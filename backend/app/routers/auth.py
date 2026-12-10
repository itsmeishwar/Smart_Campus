from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.db.session import get_db
from app.core.security import verify_password, create_token
from app.models.user import User, Teacher, Student
router = APIRouter(prefix="/api/auth", tags=["auth"])


def display_name(db: Session, u: User) -> str:
    if u.role == "TEACHER":
        t = db.query(Teacher).filter(Teacher.user_id == u.id).first()
        if t and t.full_name:
            return t.full_name
    if u.role == "STUDENT":
        s = db.query(Student).filter(Student.user_id == u.id).first()
        if s and s.full_name:
            return s.full_name
    return u.username


class LoginIn(BaseModel):
    username: str
    password: str


@router.post("/login")
def login(data: LoginIn, db: Session = Depends(get_db)):
    u = db.query(User).filter(User.username == data.username).first()
    if not u or not u.active or not verify_password(data.password, u.password_hash):
        raise HTTPException(status_code=401, detail={"code": "INVALID_CREDENTIALS", "message": "Invalid credentials"})
    return {"token": create_token(u.id, u.role), "user": {"id": u.id, "name": display_name(db, u), "role": u.role}}


@router.get("/me")
def me(u=Depends(__import__("app.core.deps", fromlist=["current_user"]).current_user), db: Session = Depends(get_db)):
    return {"id": u.id, "name": display_name(db, u), "role": u.role}
