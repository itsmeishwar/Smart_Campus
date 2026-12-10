from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.deps import require_role, current_user
from app.models.user import (CourseAssignment, Enrollment, Course, Teacher, Student,
                             Section, Program)

router = APIRouter(prefix="/api", tags=["enrollment"])


def course_brief(c: Course):
    return {"id": c.id, "code": c.code, "name": c.name, "creditHours": c.credit_hours, "termId": c.term_id}


class AssignmentIn(BaseModel):
    courseId: int
    teacherId: Optional[int] = None
    sectionId: Optional[int] = None


class EnrollmentIn(BaseModel):
    studentId: Optional[int] = None
    studentIds: Optional[list[int]] = None
    courseId: int


class EnrollmentDeleteIn(BaseModel):
    studentId: int
    courseId: int


@router.get("/course-assignments")
def list_assignments(u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    out = []
    for a in db.query(CourseAssignment).order_by(CourseAssignment.id).all():
        c = db.query(Course).filter(Course.id == a.course_id).first()
        t = db.query(Teacher).filter(Teacher.id == a.teacher_id).first()
        out.append({
            "id": a.id, "courseId": a.course_id, "course": c.name if c else "",
            "teacherId": a.teacher_id, "teacher": (t.full_name if t else ""),
            "sectionId": a.section_id,
        })
    return out


@router.post("/course-assignments")
def create_assignment(data: AssignmentIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    a = CourseAssignment(course_id=data.courseId, teacher_id=data.teacherId, section_id=data.sectionId)
    db.add(a); db.commit(); db.refresh(a)
    c = db.query(Course).filter(Course.id == a.course_id).first()
    t = db.query(Teacher).filter(Teacher.id == a.teacher_id).first()
    return {"id": a.id, "courseId": a.course_id, "course": c.name if c else "",
            "teacherId": a.teacher_id, "teacher": (t.full_name if t else ""), "sectionId": a.section_id}


@router.put("/course-assignments/{aid}")
def update_assignment(aid: int, data: AssignmentIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    a = db.query(CourseAssignment).filter(CourseAssignment.id == aid).first()
    if not a:
        raise HTTPException(404, "Assignment not found")
    a.course_id = data.courseId
    a.teacher_id = data.teacherId
    a.section_id = data.sectionId
    db.commit(); db.refresh(a)
    c = db.query(Course).filter(Course.id == a.course_id).first()
    t = db.query(Teacher).filter(Teacher.id == a.teacher_id).first()
    return {"id": a.id, "courseId": a.course_id, "course": c.name if c else "",
            "teacherId": a.teacher_id, "teacher": (t.full_name if t else ""), "sectionId": a.section_id}


@router.delete("/course-assignments/{aid}")
def delete_assignment(aid: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    a = db.query(CourseAssignment).filter(CourseAssignment.id == aid).first()
    if a:
        db.delete(a); db.commit()
    return {"id": aid}


@router.get("/enrollments")
def list_enrollments(courseId: Optional[int] = None, u=Depends(require_role("ADMIN", "TEACHER")), db: Session = Depends(get_db)):
    q = db.query(Enrollment)
    if courseId:
        q = q.filter(Enrollment.course_id == courseId)
    out = []
    for e in q.order_by(Enrollment.id).all():
        s = db.query(Student).filter(Student.id == e.student_id).first()
        c = db.query(Course).filter(Course.id == e.course_id).first()
        out.append({
            "id": e.id, "studentId": e.student_id,
            "student": (s.full_name if s else ""), "rollNo": (s.roll_no if s else ""),
            "courseId": e.course_id, "course": (c.name if c else ""),
        })
    return out


@router.post("/enrollments")
def create_enrollment(data: EnrollmentIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    ids = data.studentIds or ([data.studentId] if data.studentId else [])
    created = []
    for sid in ids:
        exists = db.query(Enrollment).filter(Enrollment.student_id == sid, Enrollment.course_id == data.courseId).first()
        if exists:
            continue
        e = Enrollment(student_id=sid, course_id=data.courseId)
        db.add(e); db.commit(); db.refresh(e)
        created.append(e.id)
    return {"created": created, "count": len(created)}


@router.delete("/enrollments")
def delete_enrollment(studentId: int, courseId: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    e = db.query(Enrollment).filter(Enrollment.student_id == studentId, Enrollment.course_id == courseId).first()
    if e:
        db.delete(e); db.commit()
    return {"studentId": studentId, "courseId": courseId}


@router.get("/courses/{cid}/students")
def course_students(cid: int, u=Depends(require_role("ADMIN", "TEACHER")), db: Session = Depends(get_db)):
    out = []
    for e in db.query(Enrollment).filter(Enrollment.course_id == cid).all():
        s = db.query(Student).filter(Student.id == e.student_id).first()
        if not s:
            continue
        out.append({"id": s.id, "name": s.full_name or (s.user.username if s.user else ""),
                    "rollNo": s.roll_no, "admNo": s.adm_no})
    return out


@router.get("/me/students")
def my_students(u=Depends(current_user), db: Session = Depends(get_db)):
    from app.routers.students import student_out
    if u.role == "TEACHER":
        t = db.query(Teacher).filter(Teacher.user_id == u.id).first()
        if not t:
            return []
        course_ids = {a.course_id for a in db.query(CourseAssignment).filter(CourseAssignment.teacher_id == t.id).all()}
        if not course_ids:
            return []
        student_ids = {e.student_id for e in db.query(Enrollment).filter(Enrollment.course_id.in_(course_ids)).all()}
        students = db.query(Student).filter(Student.id.in_(student_ids)).order_by(Student.id).all()
    elif u.role == "ADMIN":
        students = db.query(Student).order_by(Student.id).all()
    else:
        s = db.query(Student).filter(Student.user_id == u.id).first()
        students = [s] if s else []
    return [student_out(s, db) for s in students]


@router.get("/me/courses")
def my_courses(u=Depends(current_user), db: Session = Depends(get_db)):
    from app.models.user import AttendanceRecord, AttendanceSession, Department
    courses = []
    if u.role == "TEACHER":
        t = db.query(Teacher).filter(Teacher.user_id == u.id).first()
        if t:
            seen = set()
            for a in db.query(CourseAssignment).filter(CourseAssignment.teacher_id == t.id).all():
                key = (a.course_id, a.section_id)
                if key in seen:
                    continue
                seen.add(key)
                c = db.query(Course).filter(Course.id == a.course_id).first()
                if not c:
                    continue
                sec = db.query(Section).filter(Section.id == a.section_id).first()
                prog = db.query(Program).filter(Program.id == sec.program_id).first() if sec else None
                count = db.query(Enrollment).filter(Enrollment.course_id == c.id).count()
                courses.append({
                    "id": c.id, "code": c.code, "name": c.name,
                    "creditHours": c.credit_hours, "termId": c.term_id,
                    "sectionId": a.section_id,
                    "section": sec.name if sec else "",
                    "class": f"{prog.name if prog else ''} • {sec.name}" if sec else "",
                    "students": count,
                    "teacher": t.full_name or u.username,
                })
    elif u.role == "STUDENT":
        s = db.query(Student).filter(Student.user_id == u.id).first()
        if s:
            sec = db.query(Section).filter(Section.id == s.section_id).first()
            for e in db.query(Enrollment).filter(Enrollment.student_id == s.id).all():
                c = db.query(Course).filter(Course.id == e.course_id).first()
                if not c:
                    continue
                assign = db.query(CourseAssignment).filter(CourseAssignment.course_id == c.id).first()
                teacher = db.query(Teacher).filter(Teacher.id == assign.teacher_id).first() if assign else None
                sessions = db.query(AttendanceSession).filter(AttendanceSession.course_id == c.id).all()
                if sessions:
                    ids = [x.id for x in sessions]
                    recs = db.query(AttendanceRecord).filter(
                        AttendanceRecord.student_id == s.id,
                        AttendanceRecord.session_id.in_(ids)).all()
                    present = len([r for r in recs if r.status in ("PRESENT", "LATE")])
                    pct = round(present * 100 / len(sessions), 1)
                else:
                    pct = 0.0
                courses.append({
                    "id": c.id, "code": c.code, "name": c.name,
                    "creditHours": c.credit_hours, "termId": c.term_id,
                    "section": sec.name if sec else "",
                    "teacher": (teacher.full_name if teacher else ""),
                    "attendance": pct,
                })
    else:
        for c in db.query(Course).all():
            courses.append({"id": c.id, "code": c.code, "name": c.name,
                            "creditHours": c.credit_hours, "termId": c.term_id})
    return courses
