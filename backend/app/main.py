from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import (auth, config, teachers, students, dashboard, academic,
                         attendance, enrollment, idcards, library, notices, roadmap)
from app.core.deps import current_user
from app.db.session import Base, engine

app = FastAPI(title="Smart Campus API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(config.router)
app.include_router(teachers.router)
app.include_router(students.router)
app.include_router(academic.router)
app.include_router(attendance.router)
app.include_router(enrollment.router)
app.include_router(idcards.router)
app.include_router(library.router)
app.include_router(notices.router)
app.include_router(roadmap.router)
app.include_router(dashboard.router)

Base.metadata.create_all(bind=engine)


@app.get("/api/me")
def me(u=Depends(current_user)):
    return {"id": u.id, "name": u.username, "role": u.role}
