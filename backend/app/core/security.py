from datetime import datetime, timedelta, timezone
import jwt
from passlib.context import CryptContext
from app.core.config import settings
pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")
def hash_password(p): return pwd.hash(p)
def verify_password(p,h): return pwd.verify(p,h)
def create_token(user_id, role):
    exp = datetime.now(timezone.utc) + timedelta(minutes=settings.TOKEN_EXPIRE_MINUTES)
    return jwt.encode({"sub":str(user_id),"role":role,"exp":exp}, settings.SECRET_KEY, algorithm="HS256")
def decode_token(t):
    return jwt.decode(t, settings.SECRET_KEY, algorithms=["HS256"])
