import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from app.db.session import SessionLocal, Base, engine
from app.core.security import hash_password
from app.models.user import *
Base.metadata.create_all(bind=engine)
db = SessionLocal()
if not db.query(Institution).first():
    db.add(Institution(name="Smart Campus Institute", type="College", theme_color="#2563eb", academic_year="2026"))
for k in ["attendance","library","notices","roadmap","quiz","exam","assignments","results","timetable","fees"]:
    db.add(FeatureFlag(module_key=k, enabled=k in ("attendance","library","notices","roadmap")))
# users
for uname,pw,role in [("admin","admin123","ADMIN"),("teacher","teacher123","TEACHER"),("student","student123","STUDENT")]:
    if not db.query(User).filter(User.username==uname).first():
        db.add(User(username=uname, password_hash=hash_password(pw), role=role, active=True))
db.commit()
print("seeded")
db.close()
