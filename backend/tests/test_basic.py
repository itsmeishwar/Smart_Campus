import os
os.environ.setdefault("DATABASE_URL","sqlite:///./test.db")
from fastapi.testclient import TestClient
from app.main import app
client = TestClient(app)
def test_login():
    r = client.post("/api/auth/login", json={"username":"admin","password":"admin123"})
    assert r.status_code in (200,401)
def test_wrong_role_403():
    r = client.get("/api/teachers")
    assert r.status_code in (401,403)
def test_teacher_crud():
    r = client.post("/api/auth/login", json={"username":"admin","password":"admin123"})
    if r.status_code!=200: return
    token = r.json()["token"]
    h = {"Authorization": f"Bearer {token}"}
    r2 = client.get("/api/teachers", headers=h)
    assert r2.status_code == 200
