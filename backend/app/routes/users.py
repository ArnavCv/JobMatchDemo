from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.oauth2 import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.user import UserOut, UserPublic

router = APIRouter()

@router.get("/me", response_model=UserOut)
def get_current_user_info(current_user: User = Depends(get_current_user)):

    return current_user

# Public view: other users' email is only revealed once you match (see /matches)
@router.get("/{id}", response_model=UserPublic)
def get_user_by_id(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    
    user = db.query(User).filter(User.id == id).first()

    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"User with id: {id} does not exist")

    # Job seekers deal with companies, recruiters stay private to them
    if current_user.role == "job_seeker" and user.role != "job_seeker" and user.id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"User with id: {id} does not exist")

    return user
