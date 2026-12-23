"""Admin dashboard: platform numbers, plus users, jobs, matches and contact messages to look after.
Only the admin account (ADMIN_EMAIL in .env) can call these."""
from collections import Counter
from datetime import date, datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.auth.oauth2 import require_role
from app.database import get_db
from app.models.candidate_swipe import CandidateSwipe
from app.models.contact import ContactMessage
from app.models.job import Job
from app.models.match import Match
from app.models.profile import Profile
from app.models.swipe import Swipe
from app.models.user import User
from app.schemas.admin import (
    AdminJob, AdminMatch, AdminMessage, AdminStats, AdminUser, DayActivity, MessageUpdate, TopJob,
)
from app.services import missing_profile_fields
from app.storage import delete_file, public_url

router = APIRouter(dependencies=[Depends(require_role("admin"))])

ACTIVITY_DAYS = 14


def count(db: Session, *criteria, model) -> int:
    return db.query(func.count(model.id)).filter(*criteria).scalar() or 0


def per_day(db: Session, model, since: datetime) -> Counter:
    rows = (
        db.query(func.date(model.created_at), func.count(model.id))
        .filter(model.created_at >= since)
        .group_by(func.date(model.created_at))
        .all()
    )
    return Counter({day: n for day, n in rows})


@router.get("/stats", response_model=AdminStats)
def stats(db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    week_ago = now - timedelta(days=7)

    profiles = db.query(Profile, User.role).join(User, User.id == Profile.user_id).filter(User.role != "admin").all()

    seeker_likes = count(db, Swipe.action.is_(True), model=Swipe)
    seeker_passes = count(db, Swipe.action.is_(False), model=Swipe)
    reviewed_likes = (
        db.query(func.count(Swipe.id))
        .join(CandidateSwipe, (CandidateSwipe.job_id == Swipe.job_id) & (CandidateSwipe.candidate_id == Swipe.user_id))
        .filter(Swipe.action.is_(True))
        .scalar() or 0
    )
    matches = count(db, Match.status == "matched", model=Match)
    total_matches = count(db, model=Match)

    # Daily activity for the chart, oldest first
    start = date.today() - timedelta(days=ACTIVITY_DAYS - 1)
    since = datetime.combine(start, datetime.min.time()).astimezone()
    signups = per_day(db, User, since)
    swipes = per_day(db, Swipe, since) + per_day(db, CandidateSwipe, since)
    new_matches = per_day(db, Match, since)
    activity = [
        DayActivity(day=d, signups=signups[d], swipes=swipes[d], matches=new_matches[d])
        for d in (start + timedelta(days=i) for i in range(ACTIVITY_DAYS))
    ]

    likes_per_job = dict(
        db.query(Swipe.job_id, func.count(Swipe.id)).filter(Swipe.action.is_(True)).group_by(Swipe.job_id).all()
    )
    matches_per_job = dict(
        db.query(Match.job_id, func.count(Match.id)).filter(Match.status == "matched").group_by(Match.job_id).all()
    )
    top = sorted(db.query(Job).all(), key=lambda j: (likes_per_job.get(j.id, 0), matches_per_job.get(j.id, 0)), reverse=True)[:5]

    return AdminStats(
        seekers=count(db, User.role == "job_seeker", model=User),
        recruiters=count(db, User.role == "recruiter", model=User),
        new_users_7d=count(db, User.role != "admin", User.created_at >= week_ago, model=User),
        complete_profiles=sum(1 for p, role in profiles if not missing_profile_fields(p, role)),
        voice_intros=sum(1 for p, _ in profiles if p.voice_note_path),
        resumes=sum(1 for p, _ in profiles if p.resume_path),
        jobs=count(db, model=Job),
        seeker_likes=seeker_likes,
        seeker_passes=seeker_passes,
        recruiter_likes=count(db, CandidateSwipe.action.is_(True), model=CandidateSwipe),
        recruiter_passes=count(db, CandidateSwipe.action.is_(False), model=CandidateSwipe),
        pending_reviews=seeker_likes - reviewed_likes,
        matches=matches,
        unmatched=total_matches - matches,
        new_matches_7d=count(db, Match.created_at >= week_ago, model=Match),
        like_rate=round(seeker_likes / (seeker_likes + seeker_passes), 3) if seeker_likes + seeker_passes else 0,
        match_rate=round(total_matches / seeker_likes, 3) if seeker_likes else 0,
        open_messages=count(db, ContactMessage.resolved.is_(False), model=ContactMessage),
        activity=activity,
        top_jobs=[
            TopJob(id=j.id, title=j.title, company=j.company,
                   likes=likes_per_job.get(j.id, 0), matches=matches_per_job.get(j.id, 0))
            for j in top
        ],
    )


# ---------- Users ----------

@router.get("/users", response_model=list[AdminUser])
def list_users(
    role: str | None = Query(None, description="job_seeker or recruiter"),
    q: str | None = Query(None, description="Search name or email"),
    db: Session = Depends(get_db),
):
    query = db.query(User, Profile).outerjoin(Profile, Profile.user_id == User.id).filter(User.role != "admin")
    if role:
        query = query.filter(User.role == role)
    if q:
        like = f"%{q.strip()}%"
        query = query.filter(or_(User.name.ilike(like), User.email.ilike(like)))
    rows = query.order_by(User.created_at.desc()).all()

    seeker_swipes = dict(db.query(Swipe.user_id, func.count(Swipe.id)).group_by(Swipe.user_id).all())
    jobs_by_recruiter = dict(db.query(Job.recruiter_id, func.count(Job.id)).group_by(Job.recruiter_id).all())
    reviews_by_recruiter = dict(
        db.query(Job.recruiter_id, func.count(CandidateSwipe.id))
        .join(CandidateSwipe, CandidateSwipe.job_id == Job.id).group_by(Job.recruiter_id).all()
    )
    seeker_matches = dict(
        db.query(Match.user_id, func.count(Match.id)).filter(Match.status == "matched").group_by(Match.user_id).all()
    )
    recruiter_matches = dict(
        db.query(Job.recruiter_id, func.count(Match.id)).join(Match, Match.job_id == Job.id)
        .filter(Match.status == "matched").group_by(Job.recruiter_id).all()
    )

    out = []
    for user, profile in rows:
        is_seeker = user.role == "job_seeker"
        out.append(AdminUser(
            id=user.id, name=user.name, email=user.email, role=user.role, created_at=user.created_at,
            headline=profile.headline if profile else None,
            location=profile.location if profile else None,
            picture_url=public_url(profile.profile_picture_path) if profile else None,
            profile_complete=not missing_profile_fields(profile, user.role),
            has_voice=bool(profile and profile.voice_note_path),
            has_resume=bool(profile and profile.resume_path),
            swipes=seeker_swipes.get(user.id, 0) if is_seeker else reviews_by_recruiter.get(user.id, 0),
            jobs=0 if is_seeker else jobs_by_recruiter.get(user.id, 0),
            matches=seeker_matches.get(user.id, 0) if is_seeker else recruiter_matches.get(user.id, 0),
        ))
    return out


@router.delete("/users/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(id: int, db: Session = Depends(get_db)):
    """Removes the account and everything tied to it (profile, jobs, swipes, matches) plus uploaded files."""
    user = db.query(User).filter(User.id == id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"User with id {id} not found")
    if user.role == "admin":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="The admin account can't be deleted")

    profile = db.query(Profile).filter(Profile.user_id == id).first()
    files = [profile.profile_picture_path, profile.resume_path, profile.voice_note_path, profile.cover_image_path] if profile else []

    db.delete(user)
    db.commit()
    for path in files:
        delete_file(path)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------- Jobs ----------

@router.get("/jobs", response_model=list[AdminJob])
def list_jobs(db: Session = Depends(get_db)):
    jobs = db.query(Job).order_by(Job.created_at.desc()).all()

    swipes = db.query(Swipe.job_id, Swipe.action, func.count(Swipe.id)).group_by(Swipe.job_id, Swipe.action).all()
    likes = {job_id: n for job_id, action, n in swipes if action}
    passes = {job_id: n for job_id, action, n in swipes if not action}
    reviewed = dict(
        db.query(Swipe.job_id, func.count(Swipe.id))
        .join(CandidateSwipe, (CandidateSwipe.job_id == Swipe.job_id) & (CandidateSwipe.candidate_id == Swipe.user_id))
        .filter(Swipe.action.is_(True)).group_by(Swipe.job_id).all()
    )
    matches = dict(
        db.query(Match.job_id, func.count(Match.id)).filter(Match.status == "matched").group_by(Match.job_id).all()
    )

    return [
        AdminJob(
            id=j.id, title=j.title, company=j.company, location=j.location, created_at=j.created_at,
            logo_url=public_url(j.logo_path),
            recruiter_name=j.recruiter.name, recruiter_email=j.recruiter.email,
            likes=likes.get(j.id, 0), passes=passes.get(j.id, 0),
            pending=likes.get(j.id, 0) - reviewed.get(j.id, 0), matches=matches.get(j.id, 0),
        )
        for j in jobs
    ]


@router.delete("/jobs/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(id: int, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Job with id {id} not found")
    db.delete(job)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---------- Matches ----------

@router.get("/matches", response_model=list[AdminMatch])
def list_matches(limit: int = Query(50, ge=1, le=200), db: Session = Depends(get_db)):
    matches = db.query(Match).order_by(Match.created_at.desc()).limit(limit).all()
    return [
        AdminMatch(
            id=m.id, status=m.status, created_at=m.created_at,
            candidate_name=m.candidate.name, recruiter_name=m.job.recruiter.name,
            job_title=m.job.title, company=m.job.company,
        )
        for m in matches
    ]


# ---------- Contact messages ----------

@router.get("/messages", response_model=list[AdminMessage])
def list_messages(db: Session = Depends(get_db)):
    return (
        db.query(ContactMessage)
        .order_by(ContactMessage.resolved, ContactMessage.created_at.desc())
        .all()
    )


@router.patch("/messages/{id}", response_model=AdminMessage)
def update_message(id: int, body: MessageUpdate, db: Session = Depends(get_db)):
    msg = db.query(ContactMessage).filter(ContactMessage.id == id).first()
    if not msg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Message with id {id} not found")
    msg.resolved = body.resolved
    db.commit()
    db.refresh(msg)
    return msg


@router.delete("/messages/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_message(id: int, db: Session = Depends(get_db)):
    msg = db.query(ContactMessage).filter(ContactMessage.id == id).first()
    if not msg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Message with id {id} not found")
    db.delete(msg)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
