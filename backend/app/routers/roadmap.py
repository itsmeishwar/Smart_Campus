import math
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.deps import require_role, current_user
from app.models.user import (Skill, SkillPrerequisite, CareerPath, CareerPathSkill,
                             StudentSkill, Roadmap, RoadmapStage, Student)

router = APIRouter(prefix="/api/roadmap", tags=["roadmap"])


def skill_name(db, sid):
    s = db.query(Skill).filter(Skill.id == sid).first()
    return s.name if s else f"Skill {sid}"


class SkillIn(BaseModel):
    name: str
    category: str = "Technical"


class PrereqIn(BaseModel):
    skillId: int
    prerequisiteSkillId: int


class CareerPathIn(BaseModel):
    name: str


class GenerateIn(BaseModel):
    pathId: Optional[int] = None
    path: Optional[str] = None
    hoursPerWeek: int = 5


@router.get("/skills")
def list_skills(u=Depends(current_user), db: Session = Depends(get_db)):
    out = []
    for s in db.query(Skill).order_by(Skill.id).all():
        prereqs = [p.prerequisite_skill_id for p in db.query(SkillPrerequisite).filter(SkillPrerequisite.skill_id == s.id).all()]
        paths = [{"pathId": ps.path_id, "targetLevel": ps.target_level, "estHours": ps.est_hours}
                 for ps in db.query(CareerPathSkill).filter(CareerPathSkill.skill_id == s.id).all()]
        out.append({"id": s.id, "name": s.name, "category": s.category,
                    "prerequisites": prereqs, "paths": paths})
    return out


@router.post("/skills")
def create_skill(data: SkillIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    s = Skill(name=data.name, category=data.category)
    db.add(s); db.commit(); db.refresh(s)
    return {"id": s.id, "name": s.name, "category": s.category, "prerequisites": [], "paths": []}


@router.put("/skills/{sid}")
def update_skill(sid: int, data: SkillIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    s = db.query(Skill).filter(Skill.id == sid).first()
    if not s:
        raise HTTPException(404, "Skill not found")
    s.name, s.category = data.name, data.category
    db.commit(); db.refresh(s)
    return {"id": s.id, "name": s.name, "category": s.category}


@router.delete("/skills/{sid}")
def delete_skill(sid: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    s = db.query(Skill).filter(Skill.id == sid).first()
    if s:
        db.query(SkillPrerequisite).filter((SkillPrerequisite.skill_id == sid) | (SkillPrerequisite.prerequisite_skill_id == sid)).delete()
        db.query(CareerPathSkill).filter(CareerPathSkill.skill_id == sid).delete()
        db.query(RoadmapStage).filter(RoadmapStage.skill_id == sid).delete()
        db.delete(s); db.commit()
    return {"id": sid}


@router.get("/prerequisites")
def list_prereqs(u=Depends(current_user), db: Session = Depends(get_db)):
    return [{"skillId": p.skill_id, "prerequisiteSkillId": p.prerequisite_skill_id, "skill": skill_name(db, p.skill_id),
             "prerequisite": skill_name(db, p.prerequisite_skill_id)}
            for p in db.query(SkillPrerequisite).all()]


@router.post("/prerequisites")
def add_prereq(data: PrereqIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    if data.skillId == data.prerequisiteSkillId:
        raise HTTPException(400, "A skill cannot be its own prerequisite")
    existing = db.query(SkillPrerequisite).filter(
        SkillPrerequisite.skill_id == data.skillId,
        SkillPrerequisite.prerequisite_skill_id == data.prerequisiteSkillId).first()
    if existing:
        return {"skillId": data.skillId, "prerequisiteSkillId": data.prerequisiteSkillId}
    db.add(SkillPrerequisite(skill_id=data.skillId, prerequisite_skill_id=data.prerequisiteSkillId))
    db.commit()
    return {"skillId": data.skillId, "prerequisiteSkillId": data.prerequisiteSkillId}


@router.delete("/prerequisites")
def delete_prereq(skillId: int, prerequisiteSkillId: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    p = db.query(SkillPrerequisite).filter(
        SkillPrerequisite.skill_id == skillId,
        SkillPrerequisite.prerequisite_skill_id == prerequisiteSkillId).first()
    if p:
        db.delete(p); db.commit()
    return {"skillId": skillId, "prerequisiteSkillId": prerequisiteSkillId}


@router.get("/career-paths")
def list_paths(u=Depends(current_user), db: Session = Depends(get_db)):
    out = []
    for p in db.query(CareerPath).order_by(CareerPath.id).all():
        skills = db.query(CareerPathSkill).filter(CareerPathSkill.path_id == p.id).all()
        out.append({
            "id": p.id, "name": p.name,
            "skills": [{"skillId": ps.skill_id, "skill": skill_name(db, ps.skill_id),
                        "targetLevel": ps.target_level, "relevance": ps.relevance, "estHours": ps.est_hours}
                       for ps in skills],
            "totalHours": sum((ps.est_hours or 0) for ps in skills),
        })
    return out


@router.post("/career-paths")
def create_path(data: CareerPathIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    p = CareerPath(name=data.name)
    db.add(p); db.commit(); db.refresh(p)
    return {"id": p.id, "name": p.name, "skills": [], "totalHours": 0}


@router.put("/career-paths/{pid}")
def update_path(pid: int, data: CareerPathIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    p = db.query(CareerPath).filter(CareerPath.id == pid).first()
    if not p:
        raise HTTPException(404, "Career path not found")
    p.name = data.name
    db.commit(); db.refresh(p)
    return {"id": p.id, "name": p.name}


class PathSkillIn(BaseModel):
    pathId: int
    skillId: int
    targetLevel: int = 3
    relevance: float = 0.8
    estHours: int = 40


@router.post("/career-path-skills")
def add_path_skill(data: PathSkillIn, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    existing = db.query(CareerPathSkill).filter(
        CareerPathSkill.path_id == data.pathId, CareerPathSkill.skill_id == data.skillId).first()
    if existing:
        existing.target_level, existing.relevance, existing.est_hours = data.targetLevel, data.relevance, data.estHours
    else:
        db.add(CareerPathSkill(path_id=data.pathId, skill_id=data.skillId,
                               target_level=data.targetLevel, relevance=data.relevance, est_hours=data.estHours))
    db.commit()
    return {"pathId": data.pathId, "skillId": data.skillId}


@router.delete("/career-path-skills")
def delete_path_skill(pathId: int, skillId: int, u=Depends(require_role("ADMIN")), db: Session = Depends(get_db)):
    ps = db.query(CareerPathSkill).filter(CareerPathSkill.path_id == pathId, CareerPathSkill.skill_id == skillId).first()
    if ps:
        db.delete(ps); db.commit()
    return {"pathId": pathId, "skillId": skillId}


def build_stages(db, path_id, weekly_hours):
    mappings = db.query(CareerPathSkill).filter(CareerPathSkill.path_id == path_id).all()
    ordered_ids = [m.skill_id for m in mappings]
    prereqs = {}
    for m in mappings:
        rows = db.query(SkillPrerequisite).filter(SkillPrerequisite.skill_id == m.skill_id).all()
        prereqs[m.skill_id] = [r.prerequisite_skill_id for r in rows if r.prerequisite_skill_id in ordered_ids]

    remaining = list(ordered_ids)
    ordered = []
    while remaining:
        progressed = False
        for sid in list(remaining):
            if all(p in ordered for p in prereqs.get(sid, [])):
                ordered.append(sid); remaining.remove(sid); progressed = True
        if not progressed:
            ordered.extend(remaining)
            break

    by_skill = {m.skill_id: m for m in mappings}
    stages = []
    for idx, sid in enumerate(ordered):
        m = by_skill[sid]
        weeks = max(1, math.ceil((m.est_hours or 40) / max(1, weekly_hours)))
        stages.append({"skillId": sid, "skill": skill_name(db, sid), "order": idx + 1,
                       "estWeeks": weeks, "estHours": m.est_hours or 40, "completed": False})
    return stages


def roadmap_payload(db, student, roadmap: Roadmap):
    path = db.query(CareerPath).filter(CareerPath.id == roadmap.path_id).first()
    stages = db.query(RoadmapStage).filter(RoadmapStage.roadmap_id == roadmap.id).order_by(RoadmapStage.order_no).all()
    out_stages = [{"id": s.id, "skillId": s.skill_id, "skill": skill_name(db, s.skill_id),
                   "order": s.order_no, "estWeeks": s.est_weeks, "completed": bool(s.completed)} for s in stages]
    done = len([s for s in out_stages if s["completed"]])
    progress = round(done * 100 / len(out_stages)) if out_stages else 0
    total_weeks = sum(s["estWeeks"] for s in out_stages)
    return {
        "id": roadmap.id,
        "pathId": roadmap.path_id,
        "path": path.name if path else "Career Path",
        "hoursPerWeek": roadmap.weekly_hours,
        "stages": out_stages,
        "progress": progress,
        "totalWeeks": total_weeks,
        "completedStages": done,
    }


@router.get("/me")
def my_roadmap(u=Depends(require_role("STUDENT")), db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.user_id == u.id).first()
    if not student:
        raise HTTPException(404, "Student profile not found")
    roadmap = db.query(Roadmap).filter(Roadmap.student_id == student.id).order_by(Roadmap.id.desc()).first()
    paths = [{"id": p.id, "name": p.name} for p in db.query(CareerPath).order_by(CareerPath.id).all()]
    if not roadmap:
        return {"exists": False, "path": "", "stages": [], "progress": 0, "totalWeeks": 0,
                "completedStages": 0, "careerPaths": paths}
    payload = roadmap_payload(db, student, roadmap)
    payload["exists"] = True
    payload["careerPaths"] = paths
    return payload


@router.post("/generate")
def generate(data: GenerateIn, u=Depends(require_role("STUDENT")), db: Session = Depends(get_db)):
    student = db.query(Student).filter(Student.user_id == u.id).first()
    if not student:
        raise HTTPException(404, "Student profile not found")
    path = None
    if data.pathId:
        path = db.query(CareerPath).filter(CareerPath.id == data.pathId).first()
    elif data.path:
        path = db.query(CareerPath).filter(CareerPath.name == data.path).first()
    if not path:
        raise HTTPException(404, "Career path not found")

    roadmap = db.query(Roadmap).filter(Roadmap.student_id == student.id).order_by(Roadmap.id.desc()).first()
    if roadmap:
        db.query(RoadmapStage).filter(RoadmapStage.roadmap_id == roadmap.id).delete()
        roadmap.path_id = path.id
        roadmap.weekly_hours = data.hoursPerWeek
    else:
        roadmap = Roadmap(student_id=student.id, path_id=path.id, weekly_hours=data.hoursPerWeek)
        db.add(roadmap); db.commit(); db.refresh(roadmap)

    stages = build_stages(db, path.id, data.hoursPerWeek)
    for st in stages:
        db.add(RoadmapStage(roadmap_id=roadmap.id, skill_id=st["skillId"], order_no=st["order"],
                            est_weeks=st["estWeeks"], completed=False))
    db.commit(); db.refresh(roadmap)
    payload = roadmap_payload(db, student, roadmap)
    payload["exists"] = True
    payload["careerPaths"] = [{"id": p.id, "name": p.name} for p in db.query(CareerPath).order_by(CareerPath.id).all()]
    return payload


@router.put("/stages/{sid}/complete")
def complete_stage(sid: int, u=Depends(require_role("STUDENT")), db: Session = Depends(get_db)):
    st = db.query(RoadmapStage).filter(RoadmapStage.id == sid).first()
    if not st:
        raise HTTPException(404, "Stage not found")
    student = db.query(Student).filter(Student.user_id == u.id).first()
    roadmap = db.query(Roadmap).filter(Roadmap.id == st.roadmap_id).first()
    if not student or not roadmap or roadmap.student_id != student.id:
        raise HTTPException(403, "Forbidden")
    st.completed = True
    # reflect progress in the student's skill level
    ss = db.query(StudentSkill).filter(StudentSkill.student_id == student.id,
                                       StudentSkill.skill_id == st.skill_id).first()
    if ss:
        ss.current_level = max(ss.current_level or 0, 3)
    else:
        db.add(StudentSkill(student_id=student.id, skill_id=st.skill_id, current_level=3))
    db.commit(); db.refresh(st)
    return {"id": st.id, "completed": True}
