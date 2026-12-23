from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.auth.oauth2 import get_current_user, require_role
from app.database import get_db
from app.models.profile import Profile
from app.models.user import User
from app.schemas.profile import MyProfileOut, ProfileCreate, ProfileOut, ProfileUpdate
from app.services import missing_profile_fields
from app.storage import AUDIO_TYPES, IMAGE_TYPES, MAX_VOICE_NOTE_BYTES, PDF_TYPES, delete_file, save_upload

router = APIRouter()


def to_my_profile(profile: Profile, role: str) -> MyProfileOut:
    missing = missing_profile_fields(profile, role)
    data = ProfileOut.model_validate(profile).model_dump()
    return MyProfileOut.model_validate({**data, "is_complete": not missing, "missing_fields": missing})


def get_own_profile_or_404(db: Session, user: User) -> Profile:
    profile = db.query(Profile).filter(Profile.user_id == user.id).first()

    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="You have not created a profile yet. POST /profiles first")

    return profile


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=MyProfileOut)
def create_profile(profile: ProfileCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):

    existing = db.query(Profile).filter(Profile.user_id == current_user.id).first()

    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Profile already exists, use PUT /profiles/me to update it")

    new_profile = Profile(user_id=current_user.id, **profile.model_dump())
    db.add(new_profile)
    db.commit()
    db.refresh(new_profile)

    return to_my_profile(new_profile, current_user.role)


@router.get("/me", response_model=MyProfileOut)
def get_my_profile(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):

    profile = get_own_profile_or_404(db, current_user)
    return to_my_profile(profile, current_user.role)


@router.put("/me", response_model=MyProfileOut)
def update_profile(updated_profile: ProfileUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):

    profile = get_own_profile_or_404(db, current_user)

    for field, value in updated_profile.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)

    return to_my_profile(profile, current_user.role)


@router.post("/me/picture", response_model=MyProfileOut)
async def upload_profile_picture(file: UploadFile = File(..., description="JPG or PNG, max 4 MB"), db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):

    profile = get_own_profile_or_404(db, current_user)

    new_path = await save_upload(file, "profile_pics", IMAGE_TYPES)
    delete_file(profile.profile_picture_path)
    profile.profile_picture_path = new_path
    db.commit()
    db.refresh(profile)

    return to_my_profile(profile, current_user.role)


@router.post("/me/cover", response_model=MyProfileOut)
async def upload_cover_image(file: UploadFile = File(..., description="Banner behind your card, JPG or PNG, max 4 MB"), db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):

    profile = get_own_profile_or_404(db, current_user)

    new_path = await save_upload(file, "covers", IMAGE_TYPES)
    delete_file(profile.cover_image_path)
    profile.cover_image_path = new_path
    db.commit()
    db.refresh(profile)

    return to_my_profile(profile, current_user.role)


@router.post("/me/resume", response_model=MyProfileOut)
async def upload_resume(file: UploadFile = File(..., description="PDF, max 4 MB"), db: Session = Depends(get_db), current_user: User = Depends(require_role("job_seeker"))):

    profile = get_own_profile_or_404(db, current_user)

    new_path = await save_upload(file, "resumes", PDF_TYPES)
    delete_file(profile.resume_path)
    profile.resume_path = new_path
    db.commit()
    db.refresh(profile)

    return to_my_profile(profile, current_user.role)


@router.post("/me/voice-note", response_model=MyProfileOut)
async def upload_voice_note(file: UploadFile = File(..., description="Optional 'Tell me about yourself' clip, ~60s. webm, ogg, m4a/mp4 or mp3, max 2 MB"), db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Optional voice intro shown on your card. Both roles can add one (recruiters: pitch the team).
    The ~60s limit is enforced by the recorder in the frontend, the 2 MB cap here is the backstop."""

    profile = get_own_profile_or_404(db, current_user)

    new_path = await save_upload(file, "voice_notes", AUDIO_TYPES, max_bytes=MAX_VOICE_NOTE_BYTES)
    delete_file(profile.voice_note_path)
    profile.voice_note_path = new_path
    db.commit()
    db.refresh(profile)

    return to_my_profile(profile, current_user.role)


@router.delete("/me/voice-note", response_model=MyProfileOut)
def delete_voice_note(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):

    profile = get_own_profile_or_404(db, current_user)

    if not profile.voice_note_path:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="You don't have a voice note")

    delete_file(profile.voice_note_path)
    profile.voice_note_path = None
    db.commit()
    db.refresh(profile)

    return to_my_profile(profile, current_user.role)
