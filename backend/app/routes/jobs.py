from typing import List, Literal

from fastapi import APIRouter, Depends, File, status, HTTPException, Response, Query, UploadFile
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.auth.oauth2 import get_current_user, require_role
from app.database import get_db
from app.models.candidate_swipe import CandidateSwipe
from app.models.job import Job
from app.models.match import Match
from app.models.profile import Profile
from app.models.swipe import Swipe
from app.models.user import User
from app.schemas.job import JobCard, JobCreate, JobUpdate, JobOut, JobWithStats
from app.schemas.swipe import CandidateCard
from app.services import skill_match
from app.storage import IMAGE_TYPES, delete_file, save_upload

router = APIRouter()


def get_owned_job_or_error(db: Session, id: int, current_user: User) -> Job:
    job = db.query(Job).filter(Job.id == id).first()

    if job == None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Job with ID: {id} not found")

    if job.recruiter_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You can only manage your own jobs")

    return job


@router.get("/", response_model=List[JobCard])
def list_jobs(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("job_seeker")),
    limit: int = Query(10, ge=1, le=100),
    search: str | None = Query(None, description="Filter by title, company, location or skill"),
):
    """The job seeker's swipe feed: jobs you haven't swiped on yet, best skill fit first."""

    swiped_job_ids = db.query(Swipe.job_id).filter(Swipe.user_id == current_user.id)
    query = db.query(Job).filter(Job.id.not_in(swiped_job_ids))

    if search:
        pattern = f"%{search}%"
        query = query.filter(or_(
            Job.title.ilike(pattern), Job.company.ilike(pattern),
            Job.location.ilike(pattern), Job.skills.ilike(pattern)
        ))

    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()
    seeker_skills = profile.skills if profile else None

    # Scored in Python: fine at demo scale, move to SQL / a search index when the job count grows
    cards = []
    for job in query.all():
        score, matched = skill_match(seeker_skills, job.skills)
        job_out = JobOut.for_viewer(job, current_user.role).model_dump(exclude={"logo_url", "cover_image_url"})
        cards.append(JobCard.model_validate({**job_out, "match_score": score, "matched_skills": matched}))

    cards.sort(key=lambda c: (c.match_score, c.created_at), reverse=True)
    return cards[:limit]


@router.get("/mine", response_model=List[JobWithStats])
def list_my_jobs(db: Session = Depends(get_db), current_user: User = Depends(require_role("recruiter"))):
    """A recruiter's own postings with their pipeline: likes received, still to review, matches."""

    jobs = db.query(Job).filter(Job.recruiter_id == current_user.id).order_by(Job.created_at.desc()).all()

    result = []
    for job in jobs:
        likes = db.query(Swipe).filter(Swipe.job_id == job.id, Swipe.action.is_(True)).count()
        reviewed = db.query(CandidateSwipe).filter(CandidateSwipe.job_id == job.id).count()
        matches = db.query(Match).filter(Match.job_id == job.id, Match.status == "matched").count()
        result.append(JobWithStats.model_validate({
            **JobOut.model_validate(job).model_dump(exclude={"logo_url", "cover_image_url"}),
            "likes": likes, "pending_review": likes - reviewed, "matches": matches
        }))

    return result


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=JobOut)
def create_job(job: JobCreate, db: Session = Depends(get_db), current_user: User = Depends(require_role("recruiter"))):
    
    new_job = Job(recruiter_id=current_user.id, **job.model_dump())

    # Same company as your last post: reuse its logo and banner so you don't upload them every time
    previous = db.query(Job).filter(Job.recruiter_id == current_user.id).order_by(Job.created_at.desc()).first()
    if previous and previous.company == new_job.company:
        new_job.logo_path, new_job.cover_image_path = previous.logo_path, previous.cover_image_path

    db.add(new_job)
    db.commit()
    db.refresh(new_job)
    return new_job

@router.get("/{id}", response_model=JobOut)
def get_job(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    
    job = db.query(Job).filter(Job.id == id).first()
    
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail = f"Job with id: {id} not found")
    
    return JobOut.for_viewer(job, current_user.role)

@router.get("/{id}/candidates", response_model=List[CandidateCard])
def list_candidates(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("recruiter")),
    show: Literal["pending", "all"] = Query("pending", description="pending = not reviewed yet (your swipe queue)"),
):
    """The recruiter's swipe queue for one job. Only seekers who liked this job appear (business rule 3)."""

    job = get_owned_job_or_error(db, id, current_user)

    rows = (
        db.query(Swipe, User, Profile, CandidateSwipe)
        .join(User, User.id == Swipe.user_id)
        .outerjoin(Profile, Profile.user_id == User.id)
        .outerjoin(CandidateSwipe, (CandidateSwipe.job_id == Swipe.job_id) & (CandidateSwipe.candidate_id == Swipe.user_id))
        .filter(Swipe.job_id == job.id, Swipe.action.is_(True))
        .all()
    )

    cards = []
    for swipe, user, profile, decision in rows:
        if show == "pending" and decision is not None:
            continue
        score, matched = skill_match(profile.skills if profile else None, job.skills)
        cards.append(CandidateCard.model_validate({
            "user": user, "profile": profile, "match_score": score, "matched_skills": matched,
            "liked_at": swipe.created_at, "recruiter_decision": decision.action if decision else None,
        }, from_attributes=True))

    cards.sort(key=lambda c: c.match_score, reverse=True)
    return cards

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(id: int, db: Session = Depends(get_db), current_user: User = Depends(require_role("recruiter"))):
    
    get_owned_job_or_error(db, id, current_user)

    # Swipes, candidate swipes and matches for this job go with it (ON DELETE CASCADE)
    db.query(Job).filter(Job.id == id).delete(synchronize_session=False)
    db.commit()
    
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@router.put("/{id}", response_model=JobOut)
def update_job(id: int, updated_job: JobUpdate, db: Session = Depends(get_db), current_user: User = Depends(require_role("recruiter"))):
    
    get_owned_job_or_error(db, id, current_user)

    job_query = db.query(Job).filter(Job.id == id)
    job_query.update(updated_job.model_dump(), synchronize_session=False) # type: ignore
    db.commit()
    
    return job_query.first()


async def replace_job_image(db: Session, id: int, current_user: User, file: UploadFile, field: str, folder: str) -> Job:
    job = get_owned_job_or_error(db, id, current_user)
    new_path = await save_upload(file, folder, IMAGE_TYPES)
    old_path = getattr(job, field)
    setattr(job, field, new_path)
    db.flush()
    # Jobs from one company can share a logo/banner file: only delete it when nothing uses it any more
    if old_path and not db.query(Job).filter(getattr(Job, field) == old_path).first():
        delete_file(old_path)
    db.commit()
    db.refresh(job)
    return job


@router.post("/{id}/logo", response_model=JobOut)
async def upload_job_logo(id: int, file: UploadFile = File(..., description="Company logo, JPG or PNG, max 5 MB"), db: Session = Depends(get_db), current_user: User = Depends(require_role("recruiter"))):
    return await replace_job_image(db, id, current_user, file, "logo_path", "logos")


@router.post("/{id}/cover", response_model=JobOut)
async def upload_job_cover(id: int, file: UploadFile = File(..., description="Banner for the job card, JPG or PNG, max 5 MB"), db: Session = Depends(get_db), current_user: User = Depends(require_role("recruiter"))):
    return await replace_job_image(db, id, current_user, file, "cover_image_path", "covers")
