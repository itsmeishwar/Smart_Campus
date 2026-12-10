"""Rebuild the Smart Campus database with a complete, dynamic demo dataset.

Run from the backend folder:  python scripts/seed.py
WARNING: this drops and recreates every table.
"""
import sys
import os
import uuid
from datetime import datetime, timedelta

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.db.session import SessionLocal, Base, engine
from app.core.security import hash_password
from app.models.user import *  # noqa: F401,F403

Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)
db = SessionLocal()

# ---------------------------------------------------------------- institution
db.add(Institution(name="Smart Campus Institute", type="College", theme_color="#2563eb",
                   academic_year="2026/27", address="New Baneshwor, Kathmandu, Nepal"))
for key in ["attendance", "library", "notices", "roadmap", "quiz", "exam",
            "assignments", "results", "timetable", "fees"]:
    db.add(FeatureFlag(module_key=key, enabled=key in ("attendance", "library", "notices", "roadmap")))
db.commit()


def make_user(username, password, role, active=True):
    u = db.query(User).filter(User.username == username).first()
    if u:
        return u
    u = User(username=username, password_hash=hash_password(password), role=role, active=active)
    db.add(u); db.commit(); db.refresh(u)
    return u


admin = make_user("admin", "admin123", "ADMIN")
teacher_user = make_user("teacher", "teacher123", "TEACHER")
student_user = make_user("student", "student123", "STUDENT")

# ---------------------------------------------------------------- academics
dept_defs = [
    ("Computer Science", "CS", "Department of Computer Science and Engineering", True),
    ("Information Technology", "IT", "Department of Information Technology", True),
    ("Software Engineering", "SE", "Department of Software Engineering", True),
    ("Data Science", "DS", "Department of Data Science and Analytics", True),
    ("Electronics & Communication", "EC", "Department of Electronics and Communication", False),
]
depts = {}
for name, code, desc, active in dept_defs:
    d = Department(name=name, code=code, description=desc, active=active)
    db.add(d); db.commit(); db.refresh(d)
    depts[code] = d

prog_defs = [
    ("CS", "Bachelor of Computer Applications", "BCA", 6),
    ("CS", "Bachelor of Science in Computer Science", "BSc CS", 6),
    ("IT", "Bachelor of Information Technology", "BIT", 6),
    ("SE", "Bachelor of Engineering in Software", "BE Software", 8),
    ("DS", "Bachelor of Science in Data Science", "BSc DS", 6),
    ("EC", "Bachelor of Engineering in Electronics", "BE ECE", 8),
]
programs = {}
for dept_code, name, code, duration in prog_defs:
    p = Program(department_id=depts[dept_code].id, name=name, code=code,
                duration_terms=duration, active=(dept_code != "EC"))
    db.add(p); db.commit(); db.refresh(p)
    programs[code] = p

terms = {}          # (program_code, order) -> Term
sections = {}       # (program_code, term_order, section_name) -> Section
for pcode, prog in programs.items():
    for order in range(1, min(prog.duration_terms, 6) + 1):
        t = Term(program_id=prog.id, name=f"Semester {order}", order_no=order, active=True)
        db.add(t); db.commit(); db.refresh(t)
        terms[(pcode, order)] = t
        for sec_name in ("Section A", "Section B"):
            s = Section(program_id=prog.id, term_id=t.id, name=sec_name, active=True)
            db.add(s); db.commit(); db.refresh(s)
            sections[(pcode, order, sec_name)] = s

course_defs = [
    ("BCA", 1, "CS101", "Programming Fundamentals", 3),
    ("BCA", 1, "CS102", "Computer Architecture", 3),
    ("BCA", 1, "CS103", "Mathematics for Computing", 4),
    ("BCA", 1, "CS104", "Digital Logic Design", 3),
    ("BCA", 2, "CS201", "Data Structures & Algorithms", 4),
    ("BCA", 2, "CS202", "Database Management Systems", 3),
    ("BCA", 2, "CS203", "Operating Systems", 3),
    ("BCA", 2, "CS204", "Computer Networks", 3),
    ("BCA", 3, "CS301", "Software Engineering", 3),
    ("BCA", 3, "CS302", "Web Technologies", 3),
    ("BCA", 3, "CS303", "Artificial Intelligence", 4),
    ("BCA", 4, "CS401", "Machine Learning", 4),
    ("BCA", 4, "CS402", "Cloud Computing", 3),
    ("BCA", 4, "CS403", "Cybersecurity", 3),
    ("BCA", 5, "CS501", "Capstone Project", 6),
    ("BCA", 5, "CS502", "Internship", 6),
    ("BSc CS", 1, "CSC-111", "Introduction to Programming", 3),
    ("BIT", 1, "BIT-101", "Foundations of IT", 3),
    ("BE Software", 1, "SE-101", "Software Engineering Basics", 3),
    ("BSc DS", 1, "DS-101", "Data Science Foundations", 3),
]
courses = {}
for pcode, order, code, name, credits in course_defs:
    c = Course(term_id=terms[(pcode, order)].id, code=code, name=name,
               credit_hours=credits, active=True)
    db.add(c); db.commit(); db.refresh(c)
    courses[code] = c

# ---------------------------------------------------------------- teachers
teacher_defs = [
    ("rajesh.sharma", "Dr. Rajesh Sharma", "CS", "Head of Department", "rajesh.sharma@smartcampus.edu", "+977-9841234567", True),
    ("anjali.thapa", "Prof. Anjali Thapa", "IT", "Senior Lecturer", "anjali.thapa@smartcampus.edu", "+977-9851098765", True),
    ("binod.rai", "Mr. Binod Rai", "SE", "Assistant Professor", "binod.rai@smartcampus.edu", "+977-9812345678", False),
    ("sunita.gurung", "Ms. Sunita Gurung", "DS", "Lecturer", "sunita.g@smartcampus.edu", "+977-9801122334", True),
    ("prakash.adhikari", "Dr. Prakash Adhikari", "CS", "Associate Professor", "prakash.a@smartcampus.edu", "+977-9845678901", True),
    ("priya.shrestha", "Ms. Priya Shrestha", "IT", "Assistant Professor", "priya.s@smartcampus.edu", "+977-9856789012", True),
    ("suman.kc", "Mr. Suman KC", "SE", "Lecturer", "suman.kc@smartcampus.edu", "+977-9867890123", True),
    ("nisha.bhandari", "Dr. Nisha Bhandari", "DS", "Senior Lecturer", "nisha.b@smartcampus.edu", "+977-9878901234", True),
]
teachers = []
for i, (uname, full, dept_code, designation, email, phone, active) in enumerate(teacher_defs):
    if uname == "rajesh.sharma":
        u = teacher_user
    else:
        u = make_user(uname, "teacher123", "TEACHER", active)
    t = Teacher(user_id=u.id, department_id=depts[dept_code].id, full_name=full,
                email=email, phone=phone, designation=designation)
    db.add(t); db.commit(); db.refresh(t)
    teachers.append(t)
teacher_by_name = {t.full_name: t for t in teachers}

# ---------------------------------------------------------------- students
student_defs = [
    ("student", "Aarav Shrestha", "2024-00000001", "1", "BCA", "Section A", 1, "2006-03-15", "Male"),
    ("sita.karki", "Sita Karki", "2024-00000002", "2", "BCA", "Section A", 1, "2006-07-22", "Female"),
    ("bikash.gurung", "Bikash Gurung", "2024-00000003", "3", "BCA", "Section A", 1, "2006-11-08", "Male"),
    ("maya.poudel", "Maya Poudel", "2024-00000004", "4", "BCA", "Section A", 1, "2006-01-30", "Female"),
    ("rohan.chaudhary", "Rohan Chaudhary", "2024-00000005", "1", "BCA", "Section B", 1, "2006-05-18", "Male"),
    ("pooja.thapa", "Pooja Thapa", "2024-00000006", "2", "BCA", "Section B", 1, "2006-09-12", "Female"),
    ("suman.karki", "Suman Karki", "2024-00000007", "3", "BIT", "Section A", 1, "2006-12-03", "Male"),
    ("rita.shah", "Rita Shah", "2024-00000008", "4", "BIT", "Section A", 1, "2006-04-25", "Female"),
    ("deepak.maharjan", "Deepak Maharjan", "2024-00000009", "1", "BE Software", "Section A", 1, "2005-08-14", "Male"),
    ("anjali.basnet", "Anjali Basnet", "2024-00000010", "2", "BE Software", "Section A", 1, "2005-10-30", "Female"),
    ("prakash.tamang", "Prakash Tamang", "2024-00000011", "3", "BSc DS", "Section A", 1, "2005-06-17", "Male"),
    ("sunita.limbu", "Sunita Limbu", "2024-00000012", "4", "BSc DS", "Section A", 1, "2005-02-21", "Female"),
]
students = []
for i, (uname, full, adm, roll, pcode, sec_name, term_order, dob, gender) in enumerate(student_defs):
    if uname == "student":
        u = student_user
    else:
        u = make_user(uname, "student123", "STUDENT", True)
    prog = programs[pcode]
    sec = sections.get((pcode, term_order, sec_name)) or db.query(Section).filter(Section.program_id == prog.id).first()
    s = Student(user_id=u.id, adm_no=adm, roll_no=roll, full_name=full,
                program_id=prog.id, section_id=sec.id if sec else None,
                phone=f"+977-98{i:08d}", parent_phone=f"+977-97{i:08d}",
                email=f"{uname.replace('.', '')}@student.sc.edu", dob=dob, blood="O+",
                address="Kathmandu, Nepal", gender=gender, valid_until="31 Dec 2027")
    db.add(s); db.commit(); db.refresh(s)
    students.append(s)
student_by_name = {s.full_name: s for s in students}

# ---------------------------------------------------------------- assignments
# (course_code, teacher name, program_code, term_order, section_name)
assignment_defs = [
    ("CS101", "Dr. Rajesh Sharma", "BCA", 1, "Section A"),
    ("CS102", "Dr. Rajesh Sharma", "BCA", 1, "Section A"),
    ("CS103", "Dr. Prakash Adhikari", "BCA", 1, "Section A"),
    ("CS104", "Dr. Prakash Adhikari", "BCA", 1, "Section A"),
    ("CS101", "Prof. Anjali Thapa", "BCA", 1, "Section B"),
    ("CS102", "Prof. Anjali Thapa", "BCA", 1, "Section B"),
    ("CS201", "Dr. Rajesh Sharma", "BCA", 2, "Section A"),
    ("CS202", "Dr. Prakash Adhikari", "BCA", 2, "Section A"),
    ("CS203", "Mr. Suman KC", "BCA", 2, "Section A"),
    ("CS302", "Prof. Anjali Thapa", "BCA", 3, "Section A"),
    ("CSC-111", "Dr. Rajesh Sharma", "BSc CS", 1, "Section A"),
    ("BIT-101", "Ms. Priya Shrestha", "BIT", 1, "Section A"),
    ("SE-101", "Mr. Suman KC", "BE Software", 1, "Section A"),
    ("DS-101", "Dr. Nisha Bhandari", "BSc DS", 1, "Section A"),
]
for ccode, tname, pcode, order, sec_name in assignment_defs:
    sec = sections.get((pcode, order, sec_name))
    db.add(CourseAssignment(course_id=courses[ccode].id, teacher_id=teacher_by_name[tname].id,
                            section_id=sec.id if sec else None))
db.commit()

# ---------------------------------------------------------------- enrollments
# every Section A student enrolled in their first-term courses
term1_codes = ["CS101", "CS102", "CS103", "CS104", "CSC-111", "BIT-101", "SE-101", "DS-101"]
for s in students:
    prog_code = next((c for c, p in programs.items() if p.id == s.program_id), "BCA")
    codes = ["CS101", "CS102", "CS103", "CS104"] if prog_code == "BCA" else \
            [c for c in term1_codes if courses[c].term_id in
             [t.id for (pc, o), t in terms.items() if pc == prog_code and o == 1]]
    for code in codes:
        exists = db.query(Enrollment).filter(Enrollment.student_id == s.id,
                                             Enrollment.course_id == courses[code].id).first()
        if not exists:
            db.add(Enrollment(student_id=s.id, course_id=courses[code].id))
db.commit()

# ---------------------------------------------------------------- attendance history
# Create a realistic set of completed sessions with student records so every
# attendance view (student, teacher, admin reports) has live data on first run.
demo_student = student_by_name["Aarav Shrestha"]
assignment_by_course = {}
for a in db.query(CourseAssignment).all():
    assignment_by_course.setdefault(a.course_id, a)
enrollments_by_course = {}
for e in db.query(Enrollment).all():
    enrollments_by_course.setdefault(e.course_id, []).append(e.student_id)

today = datetime.now().replace(hour=7, minute=0, second=0, microsecond=0)
session_dates = []
cursor = today
while len(session_dates) < 6:
    if cursor.weekday() != 6:  # skip Sundays
        session_dates.append(cursor)
    cursor -= timedelta(days=1)

for course_id, student_ids in enrollments_by_course.items():
    assign = assignment_by_course.get(course_id)
    if not assign:
        continue
    for offset, day in enumerate(session_dates):
        start = day.replace(hour=7 + (course_id % 3), minute=0)
        sess = AttendanceSession(
            course_id=course_id, section_id=assign.section_id, teacher_id=assign.teacher_id,
            start_time=start, end_time=start + timedelta(minutes=45),
            secret_key=uuid.uuid4().hex, status="ended",
            class_lat=27.6930, class_lng=85.3420, radius_m=100,
        )
        db.add(sess); db.commit(); db.refresh(sess)
        for sid in student_ids:
            if sid == demo_student.id:
                absent = offset == 3
                late = offset == 1
            elif sid == 2:
                absent = offset in (0, 2, 4)
                late = False
            elif sid == 3:
                absent = offset in (1, 4)
                late = offset == 0
            else:
                bucket = (sid * 7 + offset * 3 + course_id) % 10
                absent = bucket == 0
                late = bucket == 1
            status = "ABSENT" if absent else ("LATE" if late else "PRESENT")
            db.add(AttendanceRecord(
                session_id=sess.id, student_id=sid, status=status,
                marked_at=start + timedelta(minutes=5 if late else 2),
                lat=27.6931, lng=85.3421,
            ))
        db.commit()

# ---------------------------------------------------------------- skills / careers
skill_defs = [
    ("Programming Fundamentals", "Technical"), ("Data Structures", "Technical"),
    ("Algorithms", "Technical"), ("Database Design", "Technical"), ("SQL", "Technical"),
    ("Web Development", "Technical"), ("HTML/CSS", "Technical"), ("JavaScript", "Technical"),
    ("React", "Technical"), ("Node.js", "Technical"), ("Machine Learning", "Technical"),
    ("Python", "Technical"), ("Data Visualization", "Technical"), ("Communication", "Soft Skills"),
    ("Teamwork", "Soft Skills"), ("Problem Solving", "Soft Skills"), ("Critical Thinking", "Soft Skills"),
    ("Time Management", "Soft Skills"),
]
skills = {}
for name, cat in skill_defs:
    sk = Skill(name=name, category=cat)
    db.add(sk); db.commit(); db.refresh(sk)
    skills[name] = sk

prereq_defs = [
    ("Data Structures", "Programming Fundamentals"), ("Algorithms", "Data Structures"),
    ("Database Design", "Programming Fundamentals"), ("SQL", "Database Design"),
    ("Web Development", "Programming Fundamentals"), ("HTML/CSS", "Web Development"),
    ("JavaScript", "HTML/CSS"), ("React", "JavaScript"), ("Node.js", "JavaScript"),
    ("Machine Learning", "Python"), ("Python", "Programming Fundamentals"),
    ("Data Visualization", "Machine Learning"),
]
for a, b in prereq_defs:
    db.add(SkillPrerequisite(skill_id=skills[a].id, prerequisite_skill_id=skills[b].id))
db.commit()

path_defs = ["Full Stack Developer", "Data Scientist", "Software Engineer", "DevOps Engineer", "Mobile App Developer"]
paths = {}
for name in path_defs:
    p = CareerPath(name=name)
    db.add(p); db.commit(); db.refresh(p)
    paths[name] = p

path_skill_defs = [
    ("Full Stack Developer", "Programming Fundamentals", 4, 0.9, 40),
    ("Full Stack Developer", "Data Structures", 4, 0.8, 60),
    ("Full Stack Developer", "Algorithms", 3, 0.7, 50),
    ("Full Stack Developer", "Web Development", 5, 0.95, 80),
    ("Full Stack Developer", "HTML/CSS", 4, 0.9, 40),
    ("Full Stack Developer", "JavaScript", 5, 0.95, 60),
    ("Full Stack Developer", "React", 4, 0.8, 50),
    ("Full Stack Developer", "Node.js", 3, 0.6, 40),
    ("Full Stack Developer", "Communication", 3, 0.5, 20),
    ("Full Stack Developer", "Teamwork", 3, 0.5, 20),
    ("Data Scientist", "Programming Fundamentals", 3, 0.6, 30),
    ("Data Scientist", "Machine Learning", 5, 0.95, 100),
    ("Data Scientist", "Python", 5, 0.95, 80),
    ("Data Scientist", "Data Visualization", 4, 0.8, 50),
    ("Data Scientist", "Database Design", 3, 0.7, 40),
    ("Data Scientist", "SQL", 4, 0.8, 40),
    ("Data Scientist", "Problem Solving", 4, 0.6, 30),
    ("Data Scientist", "Critical Thinking", 4, 0.6, 30),
]
for path_name, skill_name, level, relevance, hours in path_skill_defs:
    db.add(CareerPathSkill(path_id=paths[path_name].id, skill_id=skills[skill_name].id,
                           target_level=level, relevance=relevance, est_hours=hours))
db.commit()

# seed the demo student's baseline skills
for name, level in [("Programming Fundamentals", 3), ("HTML/CSS", 2), ("SQL", 2)]:
    db.add(StudentSkill(student_id=student_by_name["Aarav Shrestha"].id,
                        skill_id=skills[name].id, current_level=level))
db.commit()

# seed a starter roadmap so the student dashboard has live progress on first run
from app.routers.roadmap import build_stages  # noqa: E402
demo_roadmap = Roadmap(student_id=student_by_name["Aarav Shrestha"].id,
                       path_id=paths["Full Stack Developer"].id, weekly_hours=6)
db.add(demo_roadmap); db.commit(); db.refresh(demo_roadmap)
for idx, st in enumerate(build_stages(db, demo_roadmap.path_id, demo_roadmap.weekly_hours)):
    db.add(RoadmapStage(roadmap_id=demo_roadmap.id, skill_id=st["skillId"], order_no=st["order"],
                        est_weeks=st["estWeeks"], completed=(idx == 0)))
db.commit()

# ---------------------------------------------------------------- resources
resource_defs = [
    ("CS101", 1, "Introduction to Programming", "PDF", "/resources/cs101_unit1.pdf"),
    ("CS101", 2, "Variables and Data Types", "PDF", "/resources/cs101_unit2.pdf"),
    ("CS101", 3, "Control Structures", "VIDEO", None),
    ("CS102", 1, "CPU Architecture", "PDF", "/resources/cs102_unit1.pdf"),
    ("CS102", 2, "Memory Hierarchy", "PDF", "/resources/cs102_unit2.pdf"),
    ("CS201", 1, "Arrays and Linked Lists", "PDF", "/resources/cs201_unit1.pdf"),
    ("CS201", 2, "Stacks and Queues", "VIDEO", None),
    ("CS202", 1, "Relational Model", "PDF", "/resources/cs202_unit1.pdf"),
]
for code, unit, title, rtype, path in resource_defs:
    db.add(Resource(course_id=courses[code].id, unit_no=unit, title=title, type=rtype,
                    file_path=path, link=("https://youtube.com/watch?v=demo" if rtype == "VIDEO" else None),
                    visibility="ENROLLED", uploaded_by=teacher_user.id))
db.commit()

# ---------------------------------------------------------------- notices
notice_defs = [
    ("Final Examination Schedule", "The final examination for Fall 2026 starts from Dec 15. Check the portal for details.", "ALL", None, "2026-12-20"),
    ("Winter Vacation Announcement", "The institute will remain closed from Dec 24 to Jan 2 for winter break.", "ALL", None, "2027-01-05"),
    ("Guest Lecture: AI in Education", "Join us for an insightful session by Dr. Smith on Dec 10 at the main hall.", "ALL", None, "2026-12-15"),
    ("Assignment 3 Due Date Extended", "The due date for Assignment 3 (Data Structures) has been extended to Dec 18.", "COURSE", courses["CS201"].id, "2026-12-18"),
    ("Lab Schedule Change", "Computer Lab 2 will be unavailable on Dec 12. All lab sessions moved to Lab 3.", "PROGRAM", programs["BCA"].id, "2026-12-13"),
]
for title, body, ttype, tid, expires in notice_defs:
    db.add(Notice(title=title, body=body, target_type=ttype, target_id=tid,
                  created_by=admin.id, expires_at=expires))
db.commit()

print("Seeded Smart Campus database:")
print(f"  departments: {db.query(Department).count()}")
print(f"  programs:    {db.query(Program).count()}")
print(f"  courses:     {db.query(Course).count()}")
print(f"  teachers:    {db.query(Teacher).count()}")
print(f"  students:    {db.query(Student).count()}")
print(f"  skills:      {db.query(Skill).count()}")
print(f"  resources:   {db.query(Resource).count()}")
print(f"  notices:     {db.query(Notice).count()}")
print("  logins: admin/admin123  teacher/teacher123  student/student123")
db.close()
