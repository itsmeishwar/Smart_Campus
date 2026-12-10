from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.deps import require_role, current_user
from app.models.user import Department, Program, Term, Section, Course

router = APIRouter(prefix="/api", tags=["academic"])


def dept_out(d):
    return {"id": d.id, "name": d.name, "code": d.code, "description": d.description or "", "active": d.active}


def prog_out(p):
    return {"id": p.id, "departmentId": p.department_id, "name": p.name, "code": p.code, "durationTerms": p.duration_terms, "active": p.active}


def term_out(t):
    return {"id": t.id, "programId": t.program_id, "name": t.name, "orderNo": t.order_no, "active": t.active}


def section_out(s):
    return {"id": s.id, "programId": s.program_id, "termId": s.term_id, "name": s.name, "active": s.active}


def course_out(c):
    return {"id": c.id, "termId": c.term_id, "code": c.code, "name": c.name, "creditHours": c.credit_hours, "syllabusFile": c.syllabus_file, "active": c.active}


class DeptIn(BaseModel):
    name: str
    code: str = ""
    description: str = ""
    active: Optional[bool] = True


class ProgramIn(BaseModel):
    departmentId: Optional[int] = None
    name: str
    code: str = ""
    durationTerms: int = 6
    active: Optional[bool] = True


class TermIn(BaseModel):
    programId: Optional[int] = None
    name: str
    orderNo: int = 1
    active: Optional[bool] = True


class SectionIn(BaseModel):
    programId: Optional[int] = None
    termId: Optional[int] = None
    name: str
    active: Optional[bool] = True


class CourseIn(BaseModel):
    termId: Optional[int] = None
    code: str = ""
    name: str
    creditHours: int = 3
    active: Optional[bool] = True


# ---------------- Departments ----------------
@router.get("/departments")
def list_departments(db: Session = Depends(get_db)):
    return [dept_out(d) for d in db.query(Department).order_by(Department.id).all()]


@router.post("/departments")
def create_department(data: DeptIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    d = Department(name=data.name, code=data.code, description=data.description, active=bool(data.active))
    db.add(d); db.commit(); db.refresh(d)
    return dept_out(d)


@router.put("/departments/{did}")
def update_department(did: int, data: DeptIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    d = db.query(Department).filter(Department.id == did).first()
    if not d:
        raise HTTPException(404, "Department not found")
    d.name, d.code, d.description = data.name, data.code, data.description
    if data.active is not None:
        d.active = data.active
    db.commit(); db.refresh(d)
    return dept_out(d)


@router.delete("/departments/{did}")
def delete_department(did: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    d = db.query(Department).filter(Department.id == did).first()
    if d:
        d.active = False; db.commit()
    return {"id": did, "active": False}


# ---------------- Programs ----------------
@router.get("/programs")
def list_programs(db: Session = Depends(get_db)):
    return [prog_out(p) for p in db.query(Program).order_by(Program.id).all()]


@router.post("/programs")
def create_program(data: ProgramIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    p = Program(department_id=data.departmentId, name=data.name, code=data.code, duration_terms=data.durationTerms, active=bool(data.active))
    db.add(p); db.commit(); db.refresh(p)
    return prog_out(p)


@router.put("/programs/{pid}")
def update_program(pid: int, data: ProgramIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    p = db.query(Program).filter(Program.id == pid).first()
    if not p:
        raise HTTPException(404, "Program not found")
    p.department_id, p.name, p.code, p.duration_terms = data.departmentId, data.name, data.code, data.durationTerms
    if data.active is not None:
        p.active = data.active
    db.commit(); db.refresh(p)
    return prog_out(p)


@router.delete("/programs/{pid}")
def delete_program(pid: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    p = db.query(Program).filter(Program.id == pid).first()
    if p:
        p.active = False; db.commit()
    return {"id": pid, "active": False}


# ---------------- Terms ----------------
@router.get("/terms")
def list_terms(db: Session = Depends(get_db)):
    return [term_out(t) for t in db.query(Term).order_by(Term.order_no).all()]


@router.post("/terms")
def create_term(data: TermIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    t = Term(program_id=data.programId, name=data.name, order_no=data.orderNo, active=bool(data.active))
    db.add(t); db.commit(); db.refresh(t)
    return term_out(t)


@router.put("/terms/{tid}")
def update_term(tid: int, data: TermIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    t = db.query(Term).filter(Term.id == tid).first()
    if not t:
        raise HTTPException(404, "Term not found")
    t.program_id, t.name, t.order_no = data.programId, data.name, data.orderNo
    if data.active is not None:
        t.active = data.active
    db.commit(); db.refresh(t)
    return term_out(t)


@router.delete("/terms/{tid}")
def delete_term(tid: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    t = db.query(Term).filter(Term.id == tid).first()
    if t:
        t.active = False; db.commit()
    return {"id": tid, "active": False}


# ---------------- Sections ----------------
@router.get("/sections")
def list_sections(db: Session = Depends(get_db)):
    return [section_out(s) for s in db.query(Section).order_by(Section.id).all()]


@router.post("/sections")
def create_section(data: SectionIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    s = Section(program_id=data.programId, term_id=data.termId, name=data.name, active=bool(data.active))
    db.add(s); db.commit(); db.refresh(s)
    return section_out(s)


@router.put("/sections/{sid}")
def update_section(sid: int, data: SectionIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    s = db.query(Section).filter(Section.id == sid).first()
    if not s:
        raise HTTPException(404, "Section not found")
    s.program_id, s.term_id, s.name = data.programId, data.termId, data.name
    if data.active is not None:
        s.active = data.active
    db.commit(); db.refresh(s)
    return section_out(s)


@router.delete("/sections/{sid}")
def delete_section(sid: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    s = db.query(Section).filter(Section.id == sid).first()
    if s:
        s.active = False; db.commit()
    return {"id": sid, "active": False}


# ---------------- Courses ----------------
@router.get("/courses")
def list_courses(u=Depends(current_user), db: Session = Depends(get_db)):
    return [course_out(c) for c in db.query(Course).order_by(Course.id).all()]


@router.post("/courses")
def create_course(data: CourseIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    c = Course(term_id=data.termId, code=data.code, name=data.name, credit_hours=data.creditHours, active=bool(data.active))
    db.add(c); db.commit(); db.refresh(c)
    return course_out(c)


@router.put("/courses/{cid}")
def update_course(cid: int, data: CourseIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    c = db.query(Course).filter(Course.id == cid).first()
    if not c:
        raise HTTPException(404, "Course not found")
    c.term_id, c.code, c.name, c.credit_hours = data.termId, data.code, data.name, data.creditHours
    if data.active is not None:
        c.active = data.active
    db.commit(); db.refresh(c)
    return course_out(c)


@router.delete("/courses/{cid}")
def delete_course(cid: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    c = db.query(Course).filter(Course.id == cid).first()
    if c:
        c.active = False; db.commit()
    return {"id": cid, "active": False}
