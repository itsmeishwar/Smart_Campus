from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.db.session import get_db
from app.core.deps import current_user, require_role
from app.models.user import User, Institution, FeatureFlag

router = APIRouter(prefix="/api", tags=["config"])

MODULE_KEYS = ["attendance", "library", "notices", "roadmap", "quiz", "exam",
               "assignments", "results", "timetable", "fees"]
DEFAULT_ENABLED = ("attendance", "library", "notices", "roadmap")


def get_or_create_institution(db: Session) -> Institution:
    inst = db.query(Institution).first()
    if not inst:
        inst = Institution(name="Smart Campus", type="College", theme_color="#1d4ed8")
        db.add(inst)
        db.commit()
        db.refresh(inst)
    return inst


def institution_out(inst: Institution) -> dict:
    return {
        "id": inst.id,
        "name": inst.name or "",
        "type": inst.type or "",
        "themeColor": inst.theme_color or "#1d4ed8",
        "academicYear": inst.academic_year or "",
        "address": inst.address or "",
        "logoPath": inst.logo_path or "",
    }


def feature_map(db: Session) -> dict:
    flags = {f.module_key: f.enabled for f in db.query(FeatureFlag).all()}
    for key in MODULE_KEYS:
        flags.setdefault(key, key in DEFAULT_ENABLED)
    return flags


@router.get("/me/config")
def get_config(u=Depends(current_user), db: Session = Depends(get_db)):
    inst = get_or_create_institution(db)
    return {
        "user": {"id": u.id, "name": u.username, "role": u.role},
        "institution": {"name": inst.name, "type": inst.type, "themeColor": inst.theme_color},
        "labels": {"department": "Department", "program": "Program", "term": "Semester",
                   "section": "Section", "course": "Course"},
        "features": feature_map(db),
    }


@router.get("/me")
def me(u=Depends(current_user)):
    return {"id": u.id, "name": u.username, "role": u.role}


@router.get("/institution")
def read_institution(u=Depends(current_user), db: Session = Depends(get_db)):
    return institution_out(get_or_create_institution(db))


class InstitutionIn(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    themeColor: Optional[str] = None
    academicYear: Optional[str] = None
    address: Optional[str] = None


@router.put("/institution")
def update_institution(data: InstitutionIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    inst = get_or_create_institution(db)
    if data.name is not None:
        inst.name = data.name
    if data.type is not None:
        inst.type = data.type
    if data.themeColor is not None:
        inst.theme_color = data.themeColor
    if data.academicYear is not None:
        inst.academic_year = data.academicYear
    if data.address is not None:
        inst.address = data.address
    db.commit()
    db.refresh(inst)
    return institution_out(inst)


@router.get("/features")
def read_features(u=Depends(current_user), db: Session = Depends(get_db)):
    return feature_map(db)


class FeatureIn(BaseModel):
    enabled: bool


@router.put("/features/{key}")
def update_feature(key: str, data: FeatureIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    if key not in MODULE_KEYS:
        raise HTTPException(404, "Unknown feature")
    flag = db.query(FeatureFlag).filter(FeatureFlag.module_key == key).first()
    if flag:
        flag.enabled = data.enabled
    else:
        db.add(FeatureFlag(module_key=key, enabled=data.enabled))
    db.commit()
    return {"key": key, "enabled": data.enabled}
