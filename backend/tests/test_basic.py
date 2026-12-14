import os
import atexit

# Use a throw-away SQLite database so tests never touch the real MySQL data.
TEST_DB = "test_smart_campus.db"
if os.path.exists(TEST_DB):
    os.remove(TEST_DB)
os.environ["DATABASE_URL"] = f"sqlite:///./{TEST_DB}"
os.environ["SECRET_KEY"] = "test-secret"

from fastapi.testclient import TestClient  # noqa: E402

from app.core.security import hash_password  # noqa: E402
from app.db.session import Base, SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models.user import User  # noqa: E402

Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)


def remove_test_database():
    engine.dispose()
    try:
        os.remove(TEST_DB)
    except OSError:
        pass


atexit.register(remove_test_database)

with SessionLocal() as session:
    session.add(User(username="admin", password_hash=hash_password("admin123"), role="ADMIN"))
    session.commit()

client = TestClient(app)


def login(username="admin", password="admin123"):
    return client.post("/api/auth/login", json={"username": username, "password": password})


def test_login_success():
    response = login()
    assert response.status_code == 200
    body = response.json()
    assert body["user"]["role"] == "ADMIN"
    assert body["token"]


def test_login_rejects_wrong_password():
    assert login(password="wrong").status_code == 401


def test_protected_endpoint_requires_token():
    response = client.get("/api/teachers")
    assert response.status_code in (401, 403)


def test_admin_can_list_teachers():
    token = login().json()["token"]
    response = client.get("/api/teachers", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_current_user_and_institution():
    token = login().json()["token"]
    headers = {"Authorization": f"Bearer {token}"}
    me = client.get("/api/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["role"] == "ADMIN"
    assert me.json()["name"] == "admin"
    institution = client.get("/api/institution", headers=headers)
    assert institution.status_code == 200
