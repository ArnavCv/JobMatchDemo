from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.auth.oauth2 import verify_access_token
from app.database import get_db
from app.models.contact import ContactMessage
from app.schemas.contact import ContactCreate, ContactReceipt

router = APIRouter()

# Same scheme as everywhere else, but optional: logged-out visitors can write in too
optional_oauth2 = OAuth2PasswordBearer(tokenUrl="auth/login", auto_error=False)


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=ContactReceipt)
def send_message(body: ContactCreate, db: Session = Depends(get_db), token: str | None = Depends(optional_oauth2)):

    user_id = None
    if token:
        try:
            user_id = verify_access_token(token, Exception()).id
        except Exception:
            user_id = None

    msg = ContactMessage(user_id=user_id, **body.model_dump())
    db.add(msg)
    db.commit()
    db.refresh(msg)

    return {"id": msg.id, "message": "Thanks for reaching out. We'll get back to you within 2 business days."}
