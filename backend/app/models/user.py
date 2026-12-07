from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Float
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
    theme_color = Column(String(20))
    academic_year = Column(String(20))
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
    active = Column(Boolean, default=True)
class Program(Base):
    __tablename__ = "programs"
    id = Column(Integer, primary_key=True)
    department_id = Column(Integer, ForeignKey("departments.id"))
    name = Column(String(100))
    duration_terms = Column(Integer)
class Term(Base):
    __tablename__ = "terms"
    id = Column(Integer, primary_key=True)
    program_id = Column(Integer, ForeignKey("programs.id"))
    name = Column(String(100))
    order_no = Column(Integer)
class Section(Base):
    __tablename__ = "sections"
    id = Column(Integer, primary_key=True)
    program_id = Column(Integer, ForeignKey("programs.id"))
    term_id = Column(Integer, ForeignKey("terms.id"))
    name = Column(String(50))
class Course(Base):
    __tablename__ = "courses"
    id = Column(Integer, primary_key=True)
    term_id = Column(Integer, ForeignKey("terms.id"))
    code = Column(String(20))
    name = Column(String(100))
    credit_hours = Column(Integer)
    active = Column(Boolean, default=True)
class Teacher(Base):
    __tablename__ = "teachers"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    department_id = Column(Integer, ForeignKey("departments.id"))
    phone = Column(String(20))
class Student(Base):
    __tablename__ = "students"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    roll_no = Column(String(20))
    program_id = Column(Integer, ForeignKey("programs.id"))
    section_id = Column(Integer, ForeignKey("sections.id"))
    phone = Column(String(20))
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
class AuditLog(Base):
    __tablename__ = "audit_log"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    action = Column(String(100))
    entity = Column(String(50))
    entity_id = Column(Integer)
