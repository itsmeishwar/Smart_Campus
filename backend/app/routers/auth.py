from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.db.session import get_db
from app.core.security import verify_password, create_token
from app.models.user import User
router = APIRouter(prefix="/api/auth", tags=["auth"])
class LoginIn(BaseModel):
    username: str
    password: str
@router.post("/login")
def login(data: LoginIn, db: Session = Depends(get_db)):
    u = db.query(User).filter(User.username==data.username).first()
    if not u or not u.active or not verify_password(data.password, u.password_hash):
        raise HTTPException(status_code=401, detail={"code":"INVALID_CREDENTIALS","message":"Invalid credentials"})
    return {"token": create_token(u.id, u.role), "user": {"id": u.id, "name": u.username, "role": u.role}}
@router.get("/me")
def me(u=Depends(__import__("app.core.deps", fromlist=["current_user"]).current_user)):
    return {"id": u.id, "name": u.username, "role": u.role}
