from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, config, teachers, students, courses, dashboard
app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.include_router(auth.router)
app.include_router(config.router)
app.include_router(teachers.router)
app.include_router(students.router)
app.include_router(courses.router)
app.include_router(dashboard.router)
@app.get("/api/me")
def me(u=Depends(__import__("app.core.deps",fromlist=["current_user"]).current_user)):
    return {"id":u.id,"name":u.username,"role":u.role}
