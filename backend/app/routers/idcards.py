import base64
import json
import hmac
import hashlib
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.deps import current_user, require_role
from app.core.config import settings
from app.models.user import Student, Program, Section, Institution

router = APIRouter(prefix="/api", tags=["id-cards"])


def _b64(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).decode().rstrip("=")


def _unb64(text: str) -> bytes:
    pad = "=" * (-len(text) % 4)
    return base64.urlsafe_b64decode(text + pad)


def sign_payload(payload: dict) -> str:
    raw = _b64(json.dumps(payload, separators=(",", ":"), sort_keys=True).encode())
    sig = hmac.new(settings.SECRET_KEY.encode(), raw.encode(), hashlib.sha256).hexdigest()[:32]
    return f"{raw}.{sig}"


def verify_payload(token: str):
    try:
        raw, sig = token.rsplit(".", 1)
        expected = hmac.new(settings.SECRET_KEY.encode(), raw.encode(), hashlib.sha256).hexdigest()[:32]
        if not hmac.compare_digest(expected, sig):
            return None
        return json.loads(_unb64(raw).decode())
    except Exception:
        return None


def card_for(student: Student, db: Session):
    inst = db.query(Institution).first()
    prog = db.query(Program).filter(Program.id == student.program_id).first()
    sec = db.query(Section).filter(Section.id == student.section_id).first()
    name = student.full_name or (student.user.username if student.user else f"Student {student.id}")
    qr = sign_payload({
        "t": "student-id",
        "sid": student.id,
        "idNo": student.adm_no or "",
        "name": name,
        "roll": student.roll_no or "",
        "program": prog.name if prog else "",
        "programCode": prog.code if prog else "",
        "section": sec.name if sec else "",
    })
    return {
        "id": student.id,
        "idNo": student.adm_no or student.roll_no or f"SC-{student.id:05d}",
        "studentId": f"SC-{student.id:05d}",
        "name": name,
        "rollNo": student.roll_no or "",
        "program": prog.name if prog else "",
        "programCode": prog.code if prog else "",
        "section": sec.name if sec else "",
        "dob": student.dob or "",
        "blood": student.blood or "—",
        "bloodGroup": student.blood or "—",
        "address": student.address or "",
        "mobile": student.phone or "",
        "parentPhone": student.parent_phone or "",
        "gender": student.gender or "",
        "validUntil": student.valid_until or "31 Dec 2027",
        "status": "Ready to Print",
        "issuer": {
            "name": inst.name if inst else "Smart Campus Institute",
            "address": (inst.address if inst and inst.address else "Kathmandu, Nepal"),
            "academicYear": inst.academic_year if inst else "2026/27",
        },
        "qrData": qr,
        "qrUrl": f"{settings.FRONTEND_URL.rstrip('/')}/verify-id?data={qr}",
    }


@router.get("/id-cards")
def list_id_cards(u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    return [card_for(s, db) for s in db.query(Student).order_by(Student.id).all()]


@router.get("/id-cards/me")
def my_id_card(u=Depends(require_role("STUDENT")), db: Session = Depends(get_db)):
    s = db.query(Student).filter(Student.user_id == u.id).first()
    if not s:
        raise HTTPException(404, "Student profile not found")
    return card_for(s, db)


@router.get("/students/{sid}/id-card")
def student_id_card(sid: int, u=Depends(current_user), db: Session = Depends(get_db)):
    s = db.query(Student).filter(Student.id == sid).first()
    if not s:
        raise HTTPException(404, "Student not found")
    if u.role == "STUDENT" and s.user_id != u.id:
        raise HTTPException(403, "Forbidden")
    return card_for(s, db)


@router.get("/id-cards/verify")
def verify_card(data: str, db: Session = Depends(get_db)):
    payload = verify_payload(data)
    if not payload:
        return {"valid": False, "message": "This ID card QR code is invalid or has been tampered with."}
    student = db.query(Student).filter(Student.id == payload.get("sid")).first()
    if not student:
        return {"valid": False, "message": "No matching student record was found."}
    prog = db.query(Program).filter(Program.id == student.program_id).first()
    sec = db.query(Section).filter(Section.id == student.section_id).first()
    inst = db.query(Institution).first()
    return {
        "valid": True,
        "message": "Verified student ID card.",
        "issuer": {
            "name": inst.name if inst else "Smart Campus Institute",
            "academicYear": inst.academic_year if inst else "",
        },
        "student": {
            "id": student.id,
            "idNo": student.adm_no or "",
            "name": student.full_name or (student.user.username if student.user else ""),
            "rollNo": student.roll_no or "",
            "program": prog.name if prog else payload.get("program", ""),
            "programCode": prog.code if prog else payload.get("programCode", ""),
            "section": sec.name if sec else payload.get("section", ""),
            "blood": student.blood or "—",
            "validUntil": student.valid_until or "",
            "status": "Active" if (student.user and student.user.active) else "Inactive",
        },
    }
