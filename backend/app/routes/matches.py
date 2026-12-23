from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.auth.oauth2 import get_current_user
from app.database import get_db
from app.models.job import Job
from app.models.match import Match
from app.models.profile import Profile
from app.models.user import User
from app.schemas.job import JobOut
from app.schemas.match import MatchOut
from app.services import skill_match

router = APIRouter()


def is_participant(match: Match, user: User) -> bool:
    return match.user_id == user.id or match.job.recruiter_id == user.id


def to_match_out(db: Session, match: Match, viewer: User) -> MatchOut:
    profile = db.query(Profile).filter(Profile.user_id == match.user_id).first()
    score, _ = skill_match(profile.skills if profile else None, match.job.skills)
    is_new = not (match.seeker_seen if viewer.role == "job_seeker" else match.recruiter_seen)

    return MatchOut.model_validate({
        "id": match.id, "status": match.status, "is_new": is_new, "created_at": match.created_at,
        "job": JobOut.for_viewer(match.job, viewer.role), "candidate": match.candidate, "candidate_profile": profile,
        "recruiter": None if viewer.role == "job_seeker" else match.job.recruiter, "match_score": score,
    }, from_attributes=True)


def get_match_or_error(db: Session, id: int, current_user: User) -> Match:
    match = db.query(Match).filter(Match.id == id).first()

    if not match or not is_participant(match, current_user):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Match with id: {id} not found")

    return match


@router.get("/", response_model=List[MatchOut])
def list_my_matches(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    include_unmatched: bool = Query(False),
    mark_seen: bool = Query(True, description="Set false to peek (e.g. for a match popup) without clearing 'is_new'"),
):
    """Your matches, newest first. Opening this list clears the 'is_new' badge (it's returned as true once)."""

    query = db.query(Match).join(Job, Job.id == Match.job_id)

    if current_user.role == "job_seeker":
        query = query.filter(Match.user_id == current_user.id)
    else:
        query = query.filter(Job.recruiter_id == current_user.id)

    if not include_unmatched:
        query = query.filter(Match.status == "matched")

    matches = query.order_by(Match.created_at.desc()).all()
    result = [to_match_out(db, m, current_user) for m in matches]

    if not mark_seen:
        return result

    # Mark as seen for this side
    for m in matches:
        if current_user.role == "job_seeker":
            m.seeker_seen = True
        else:
            m.recruiter_seen = True
    db.commit()

    return result


@router.get("/new-count")
def count_new_matches(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """For a badge on the Matches tab, without marking anything as seen."""

    query = db.query(Match).join(Job, Job.id == Match.job_id).filter(Match.status == "matched")

    if current_user.role == "job_seeker":
        query = query.filter(Match.user_id == current_user.id, Match.seeker_seen.is_(False))
    else:
        query = query.filter(Job.recruiter_id == current_user.id, Match.recruiter_seen.is_(False))

    return {"new_matches": query.count()}


@router.get("/{id}", response_model=MatchOut)
def get_match(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):

    match = get_match_or_error(db, id, current_user)
    return to_match_out(db, match, current_user)


@router.post("/{id}/unmatch", response_model=MatchOut)
def unmatch(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Either side can unmatch. The row is kept with status='unmatched' (swipes can't be redone)."""

    match = get_match_or_error(db, id, current_user)

    if match.status == "unmatched":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Already unmatched")

    match.status = "unmatched"
    db.commit()
    db.refresh(match)

    return to_match_out(db, match, current_user)
