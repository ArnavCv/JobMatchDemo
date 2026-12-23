"""Create (or reset the password of) the single admin account from ADMIN_EMAIL / ADMIN_PASSWORD in .env.

Usage, from backend/:
    python -m app.create_admin
"""
import os

from dotenv import load_dotenv
from sqlalchemy.orm import Session

from app.auth.security import hash_password
from app.models.user import User

load_dotenv()


def ensure_admin(db: Session) -> User | None:
    email = os.getenv("ADMIN_EMAIL")
    password = os.getenv("ADMIN_PASSWORD")
    if not email or not password:
        return None

    admin = db.query(User).filter(User.email == email).first()
    if admin:
        admin.role = "admin"
        admin.password_hash = hash_password(password)
    else:
        admin = User(name="Admin", email=email, password_hash=hash_password(password), role="admin")
        db.add(admin)
    db.commit()
    db.refresh(admin)
    return admin


if __name__ == "__main__":
    from app.database import SessionLocal

    db = SessionLocal()
    try:
        admin = ensure_admin(db)
        if admin:
            print(f"Admin ready: {admin.email}")
        else:
            print("Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env first.")
    finally:
        db.close()
