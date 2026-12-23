from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.oauth2 import require_role
from app.database import get_db
from app.models.candidate_swipe import CandidateSwipe
from app.models.job import Job
from app.models.profile import Profile
from app.models.swipe import Swipe
from app.models.user import User
from app.schemas.swipe import CandidateSwipeCreate, SwipeCreate, SwipeOut, SwipeResult
from app.services import check_for_match, missing_profile_fields

router = APIRouter()


def ensure_profile_complete(db: Session, user: User) -> None:
    """Business rule 4: no swiping until the profile is filled in."""
    profile = db.query(Profile).filter(Profile.user_id == user.id).first()
    missing = missing_profile_fields(profile, user.role)

    if missing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Complete your profile before swiping. Missing: {', '.join(missing)}"
        )


def build_result(swipe, match) -> SwipeResult:
    if match:
        message = "It's a match! Contact details are now visible in /matches"
    elif swipe.action:
        message = "Liked. You'll match if the other side likes you back"
    else:
        message = "Passed"

    return SwipeResult(
        swipe=SwipeOut(id=swipe.id, job_id=swipe.job_id, action=swipe.action, created_at=swipe.created_at),
        is_match=match is not None,
        match_id=match.id if match else None,
        message=message,
    )


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=SwipeResult)
def create_swipe(swipe: SwipeCreate, db: Session = Depends(get_db), current_user: User = Depends(require_role("job_seeker"))):
    """Job seeker swipes on a job. action: true = like, false = pass."""

    ensure_profile_complete(db, current_user)

    job = db.query(Job).filter(Job.id == swipe.job_id).first()

    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Job with id: {swipe.job_id} not found")

    already_swiped = db.query(Swipe).filter(Swipe.user_id == current_user.id, Swipe.job_id == swipe.job_id).first()

    if already_swiped:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=f"You have already swiped on job {swipe.job_id}")

    new_swipe = Swipe(user_id=current_user.id, job_id=swipe.job_id, action=swipe.action)
    db.add(new_swipe)
    db.flush()

    # Normally no-op on this side (recruiters can only like seekers who liked first), kept for symmetry
    match = check_for_match(db, candidate_id=current_user.id, job_id=swipe.job_id) if swipe.action else None

    db.commit()
    db.refresh(new_swipe)

    return build_result(new_swipe, match)


@router.post("/candidates", status_code=status.HTTP_201_CREATED, response_model=SwipeResult)
def swipe_candidate(swipe: CandidateSwipeCreate, db: Session = Depends(get_db), current_user: User = Depends(require_role("recruiter"))):
    """Recruiter swipes on a candidate for one of their jobs. Get candidates from GET /jobs/{id}/candidates."""

    ensure_profile_complete(db, current_user)

    job = db.query(Job).filter(Job.id == swipe.job_id).first()

    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Job with id: {swipe.job_id} not found")

    if job.recruiter_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only review candidates for your own jobs")

    # Business rule 3: recruiters only see (and swipe on) seekers who liked their job
    candidate_liked = db.query(Swipe).filter(
        Swipe.user_id == swipe.candidate_id, Swipe.job_id == swipe.job_id, Swipe.action.is_(True)
    ).first()

    if not candidate_liked:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=f"User {swipe.candidate_id} has not liked job {swipe.job_id}")

    already_swiped = db.query(CandidateSwipe).filter(
        CandidateSwipe.job_id == swipe.job_id, CandidateSwipe.candidate_id == swipe.candidate_id
    ).first()

    if already_swiped:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=f"You have already reviewed user {swipe.candidate_id} for job {swipe.job_id}")

    new_swipe = CandidateSwipe(job_id=swipe.job_id, candidate_id=swipe.candidate_id, action=swipe.action)
    db.add(new_swipe)
    db.flush()

    match = check_for_match(db, candidate_id=swipe.candidate_id, job_id=swipe.job_id) if swipe.action else None

    db.commit()
    db.refresh(new_swipe)

    return build_result(new_swipe, match)
