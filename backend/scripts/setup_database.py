"""Create the Smart Campus database, tables and demo data when they are missing.

Safe to run repeatedly: existing tables and rows are never dropped or changed.
Demo accounts are created only when the database has no users at all.

Run from the project root:
    backend\\.venv\\Scripts\\python.exe backend\\scripts\\setup_database.py
"""
import os
import subprocess
import sys

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BACKEND_DIR)

from sqlalchemy.engine import make_url  # noqa: E402

from app.core.config import settings  # noqa: E402
from app.db.session import Base, SessionLocal, engine  # noqa: E402
from app.models.user import User  # noqa: E402  (registers every model with Base)


def create_database_if_missing() -> None:
    """MySQL needs the database itself to exist before tables can be created."""
    url = make_url(settings.DATABASE_URL)
    if url.get_backend_name() != "mysql" or not url.database:
        return

    import pymysql

    connection = pymysql.connect(
        host=url.host or "127.0.0.1",
        port=url.port or 3306,
        user=url.username or "root",
        password=url.password or "",
        charset="utf8mb4",
        autocommit=True,
    )
    try:
        name = url.database.replace("`", "``")
        with connection.cursor() as cursor:
            cursor.execute(
                f"CREATE DATABASE IF NOT EXISTS `{name}` "
                "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
    finally:
        connection.close()


def main() -> int:
    create_database_if_missing()
    Base.metadata.create_all(bind=engine)

    session = SessionLocal()
    try:
        users = session.query(User).count()
    finally:
        session.close()

    if users:
        print(f"DATABASE_OK users={users}")
        return 0

    print("DATABASE_EMPTY - creating tables and demo data ...")
    seed = os.path.join(BACKEND_DIR, "scripts", "seed.py")
    result = subprocess.run([sys.executable, seed], cwd=BACKEND_DIR)
    if result.returncode != 0:
        return result.returncode

    print("DATABASE_SEEDED")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as error:  # noqa: BLE001 - report a short, actionable message
        print(f"DATABASE_ERROR: {error}", file=sys.stderr)
        print(
            "Is MySQL running and are the credentials in backend/.env correct?",
            file=sys.stderr,
        )
        raise SystemExit(1)
