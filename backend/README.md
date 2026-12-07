# Backend

## Setup
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python scripts/seed.py
uvicorn app.main:app --reload

Docs: http://localhost:8000/docs
Login: POST /api/auth/login with {"username":"admin","password":"admin123"}
