from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.deps import current_user
from app.models.user import User, Institution, FeatureFlag
router = APIRouter(prefix="/api", tags=["config"])
@router.get("/me/config")
def get_config(u=Depends(current_user), db: Session = Depends(get_db)):
    inst = db.query(Institution).first()
    flags = db.query(FeatureFlag).all()
    features = {f.module_key: f.enabled for f in flags}
    # fill defaults
    for k in ["attendance","library","notices","roadmap","quiz","exam","assignments","results","timetable","fees"]:
        features.setdefault(k, k in ("attendance","library","notices","roadmap"))
    return {
        "user": {"id": u.id, "name": u.username, "role": u.role},
        "institution": {"name": inst.name if inst else "Smart Campus", "type": inst.type if inst else "College", "themeColor": inst.theme_color if inst else "#2563eb"},
        "labels": {"department":"Department","program":"Program","term":"Semester","section":"Section","course":"Course"},
        "features": features,
    }
@router.get("/me")
def me(u=Depends(current_user)):
    return {"id": u.id, "name": u.username, "role": u.role}
