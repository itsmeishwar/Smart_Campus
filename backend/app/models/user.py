from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Float, Text, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    username = Column(String(50), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())


class Institution(Base):
    __tablename__ = "institutions"
    id = Column(Integer, primary_key=True)
    name = Column(String(200))
    type = Column(String(50))
    logo_path = Column(String(500))
    theme_color = Column(String(20))
    academic_year = Column(String(20))
    address = Column(String(255))


class FeatureFlag(Base):
    __tablename__ = "feature_flags"
    id = Column(Integer, primary_key=True)
    module_key = Column(String(50))
    enabled = Column(Boolean, default=True)


class Department(Base):
    __tablename__ = "departments"
    id = Column(Integer, primary_key=True)
    name = Column(String(100))
    code = Column(String(20))
    description = Column(String(255))
    active = Column(Boolean, default=True)


class Program(Base):
    __tablename__ = "programs"
    id = Column(Integer, primary_key=True)
    department_id = Column(Integer, ForeignKey("departments.id"))
    name = Column(String(100))
    code = Column(String(30))
    duration_terms = Column(Integer)
    active = Column(Boolean, default=True)


class Term(Base):
    __tablename__ = "terms"
    id = Column(Integer, primary_key=True)
    program_id = Column(Integer, ForeignKey("programs.id"))
    name = Column(String(100))
    order_no = Column(Integer)
    active = Column(Boolean, default=True)


class Section(Base):
    __tablename__ = "sections"
    id = Column(Integer, primary_key=True)
    program_id = Column(Integer, ForeignKey("programs.id"))
    term_id = Column(Integer, ForeignKey("terms.id"))
    name = Column(String(50))
    active = Column(Boolean, default=True)


class Course(Base):
    __tablename__ = "courses"
    id = Column(Integer, primary_key=True)
    term_id = Column(Integer, ForeignKey("terms.id"))
    code = Column(String(20))
    name = Column(String(100))
    credit_hours = Column(Integer)
    syllabus_file = Column(String(500))
    active = Column(Boolean, default=True)


class Teacher(Base):
    __tablename__ = "teachers"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    department_id = Column(Integer, ForeignKey("departments.id"))
    full_name = Column(String(120))
    email = Column(String(120))
    phone = Column(String(30))
    designation = Column(String(80))
    user = relationship("User")


class Student(Base):
    __tablename__ = "students"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    adm_no = Column(String(40))
    roll_no = Column(String(20))
    full_name = Column(String(120))
    program_id = Column(Integer, ForeignKey("programs.id"))
    section_id = Column(Integer, ForeignKey("sections.id"))
    phone = Column(String(30))
    parent_phone = Column(String(30))
    email = Column(String(120))
    dob = Column(String(20))
    blood = Column(String(10))
    address = Column(String(255))
    gender = Column(String(20))
    valid_until = Column(String(20))
    photo_path = Column(String(500))
    user = relationship("User")


class CourseAssignment(Base):
    __tablename__ = "course_assignments"
    id = Column(Integer, primary_key=True)
    course_id = Column(Integer, ForeignKey("courses.id"))
    teacher_id = Column(Integer, ForeignKey("teachers.id"))
    section_id = Column(Integer, ForeignKey("sections.id"))


class Enrollment(Base):
    __tablename__ = "enrollments"
    id = Column(Integer, primary_key=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    course_id = Column(Integer, ForeignKey("courses.id"))


class AttendanceSession(Base):
    __tablename__ = "attendance_sessions"
    id = Column(Integer, primary_key=True)
    course_id = Column(Integer, ForeignKey("courses.id"))
    section_id = Column(Integer, ForeignKey("sections.id"))
    teacher_id = Column(Integer, ForeignKey("teachers.id"))
    start_time = Column(DateTime, server_default=func.now())
    end_time = Column(DateTime, nullable=True)
    secret_key = Column(String(64), nullable=False)
    status = Column(String(20), default="active")
    class_lat = Column(Float, nullable=True)
    class_lng = Column(Float, nullable=True)
    radius_m = Column(Integer, nullable=True)


class AttendanceRecord(Base):
    __tablename__ = "attendance_records"
    __table_args__ = (UniqueConstraint("session_id", "student_id", name="uq_session_student"),)
    id = Column(Integer, primary_key=True)
    session_id = Column(Integer, ForeignKey("attendance_sessions.id"))
    student_id = Column(Integer, ForeignKey("students.id"))
    status = Column(String(20))
    marked_at = Column(DateTime, server_default=func.now())
    lat = Column(Float, nullable=True)
    lng = Column(Float, nullable=True)
    device_hash = Column(String(128))


class AttendanceAudit(Base):
    __tablename__ = "attendance_audit"
    id = Column(Integer, primary_key=True)
    record_id = Column(Integer, ForeignKey("attendance_records.id"))
    old_status = Column(String(20))
    new_status = Column(String(20))
    changed_by = Column(Integer, ForeignKey("users.id"))
    reason = Column(Text)
    changed_at = Column(DateTime, server_default=func.now())


class Resource(Base):
    __tablename__ = "resources"
    id = Column(Integer, primary_key=True)
    course_id = Column(Integer, ForeignKey("courses.id"))
    unit_no = Column(Integer)
    title = Column(String(200))
    type = Column(String(20))
    file_path = Column(String(500))
    link = Column(String(500))
    visibility = Column(String(20), default="ENROLLED")
    uploaded_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, server_default=func.now())


class Bookmark(Base):
    __tablename__ = "bookmarks"
    id = Column(Integer, primary_key=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    resource_id = Column(Integer, ForeignKey("resources.id"))


class Notice(Base):
    __tablename__ = "notices"
    id = Column(Integer, primary_key=True)
    title = Column(String(200))
    body = Column(Text)
    target_type = Column(String(20), default="ALL")
    target_id = Column(Integer, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"))
    expires_at = Column(String(20), nullable=True)
    created_at = Column(DateTime, server_default=func.now())


class Skill(Base):
    __tablename__ = "skills"
    id = Column(Integer, primary_key=True)
    name = Column(String(100))
    category = Column(String(50))


class SkillPrerequisite(Base):
    __tablename__ = "skill_prerequisites"
    skill_id = Column(Integer, ForeignKey("skills.id"), primary_key=True)
    prerequisite_skill_id = Column(Integer, ForeignKey("skills.id"), primary_key=True)


class CareerPath(Base):
    __tablename__ = "career_paths"
    id = Column(Integer, primary_key=True)
    name = Column(String(100))


class CareerPathSkill(Base):
    __tablename__ = "career_path_skills"
    path_id = Column(Integer, ForeignKey("career_paths.id"), primary_key=True)
    skill_id = Column(Integer, ForeignKey("skills.id"), primary_key=True)
    target_level = Column(Integer)
    relevance = Column(Float)
    est_hours = Column(Integer)


class StudentSkill(Base):
    __tablename__ = "student_skills"
    student_id = Column(Integer, ForeignKey("students.id"), primary_key=True)
    skill_id = Column(Integer, ForeignKey("skills.id"), primary_key=True)
    current_level = Column(Integer)


class Roadmap(Base):
    __tablename__ = "roadmaps"
    id = Column(Integer, primary_key=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    path_id = Column(Integer, ForeignKey("career_paths.id"))
    weekly_hours = Column(Integer)
    generated_at = Column(DateTime, server_default=func.now())


class RoadmapStage(Base):
    __tablename__ = "roadmap_stages"
    id = Column(Integer, primary_key=True)
    roadmap_id = Column(Integer, ForeignKey("roadmaps.id"))
    skill_id = Column(Integer, ForeignKey("skills.id"))
    order_no = Column(Integer)
    est_weeks = Column(Integer)
    completed = Column(Boolean, default=False)


class AuditLog(Base):
    __tablename__ = "audit_log"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    action = Column(String(100))
    entity = Column(String(50))
    entity_id = Column(Integer)
    details = Column(String(500))
    created_at = Column(DateTime, server_default=func.now())
