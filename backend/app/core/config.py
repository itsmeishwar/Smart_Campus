from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    DATABASE_URL: str = "mysql+pymysql://root:@localhost:3306/smart_campus"
    SECRET_KEY: str = "change-me"
    TOKEN_EXPIRE_MINUTES: int = 60
    FRONTEND_URL: str = "http://localhost:5173"
    # Always read backend/.env, whatever directory the process is started from.
    model_config = SettingsConfigDict(env_file=BACKEND_DIR / ".env")
settings = Settings()
