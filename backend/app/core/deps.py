from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.security import decode_token
from app.models.user import User
security = HTTPBearer()
def current_user(creds: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    try:
        payload = decode_token(creds.credentials)
    except Exception:
        raise HTTPException(status_code=401, detail={"code":"UNAUTHORIZED","message":"Invalid token"})
    u = db.query(User).filter(User.id==int(payload["sub"])).first()
    if not u or not u.active:
        raise HTTPException(status_code=401, detail={"code":"UNAUTHORIZED","message":"Inactive user"})
    return u
def require_role(*roles):
    def checker(u=Depends(current_user)):
        if u.role not in roles:
            raise HTTPException(status_code=403, detail={"code":"FORBIDDEN","message":"Wrong role"})
        return u
    return checker
