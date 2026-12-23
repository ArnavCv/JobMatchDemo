"""Load demo data so the app looks alive straight away: companies, jobs, people with photos,
resumes and voice intros, plus a month of swipes and matches. Content lives in app/seed_data.py,
files in backend/seed_assets/.

    python -m app.seed           # seeds an empty database
    python -m app.seed --reset   # DROPS all JobMatch tables in DATABASE_URL first, then seeds

Every demo account's password is: password123
"""
import mimetypes
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

from app.auth.security import hash_password
from app.create_admin import ensure_admin
from app.database import Base, SessionLocal, engine
from app.models.candidate_swipe import CandidateSwipe
from app.models.contact import ContactMessage
from app.models.job import Job
from app.models.match import Match
from app.models.profile import Profile
from app.models.swipe import Swipe
from app.models.user import User
from app.seed_data import (
    COMPANIES, CONTACT_MESSAGES, JOBS, RECRUITER_SWIPES, RECRUITERS, SEEKER_SWIPES, SEEKERS, UNMATCHED,
)
from app.services import check_for_match
from app.storage import store_bytes

PASSWORD = "password123"
ASSETS = Path(__file__).resolve().parent.parent / "seed_assets"


_stored: dict[tuple[str, str, str], str] = {}


def asset(kind: str, name: str | None, folder: str) -> str | None:
    """Copy a file from seed_assets/<kind>/ into storage under <folder>/ and return its stored path.
    Seeded files get a fixed name, so re-seeding overwrites them instead of piling up copies."""
    if not name:
        return None
    key = (kind, name, folder)
    if key not in _stored:
        src = ASSETS / kind / name
        if not src.exists():
            return None
        content_type = "audio/mp4" if src.suffix == ".m4a" else mimetypes.guess_type(src.name)[0]
        _stored[key] = store_bytes(src.read_bytes(), f"{folder}/seed-{name}", content_type, overwrite=True)
    return _stored[key]


def days_ago(days: float) -> datetime:
    return datetime.now(timezone.utc) - timedelta(days=days)


def main() -> None:
    reset = "--reset" in sys.argv
    print(f"Database: {engine.url.render_as_string(hide_password=True)}")

    if reset:
        print("Dropping and recreating all tables...")
        Base.metadata.drop_all(bind=engine)

    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        if db.query(User).count() > 0:
            print("Database already has users. Re-run with --reset to wipe it and load fresh demo data.")
            return

        users: dict[str, User] = {}
        joined: list[User] = []

        for name, email, headline, location, company, avatar in RECRUITERS:
            u = User(name=name, email=email, password_hash=hash_password(PASSWORD), role="recruiter")
            db.add(u)
            db.flush()
            db.add(Profile(
                user_id=u.id, headline=headline, location=location,
                profile_picture_path=asset("avatars", avatar, "profile_pics"),
                cover_image_path=asset("covers", COMPANIES[company]["cover"], "covers"),
            ))
            users[email] = u
            joined.append(u)

        for s in SEEKERS:
            u = User(name=s["name"], email=s["email"], password_hash=hash_password(PASSWORD), role="job_seeker")
            db.add(u)
            db.flush()
            slug = s["email"].split("@")[0]
            db.add(Profile(
                user_id=u.id, headline=s["headline"], location=s["location"], skills=s["skills"],
                experience=s["experience"], years_experience=s["years"], work_history=s["work_history"],
                education=s["education"], certifications=s["certifications"] or None, languages=s["languages"],
                work_mode=s["work_mode"], availability=s["availability"], portfolio_url=s["portfolio"] or None,
                profile_picture_path=asset("avatars", s["avatar"], "profile_pics"),
                cover_image_path=asset("covers", s["cover"], "covers"),
                resume_path=asset("resumes", f"{slug}.pdf", "resumes") if s["resume"] else None,
                voice_note_path=asset("voice", f"{slug}.m4a", "voice_notes") if s["voice"] else None,
            ))
            users[s["email"]] = u
            joined.append(u)

        jobs: dict[str, Job] = {}
        for j in JOBS:
            c = COMPANIES[j["company"]]
            job = Job(
                recruiter_id=users[j["recruiter"]].id, title=j["title"], company=j["company"], location=j["location"],
                skills=j["skills"], description=j["description"], employment_type=j["type"], work_mode=j["mode"],
                seniority=j["seniority"], experience_min=j["exp"][0], experience_max=j["exp"][1],
                salary_min=j["salary"][0], salary_max=j["salary"][1], openings=j["openings"],
                responsibilities=j["responsibilities"], benefits=j["benefits"],
                company_about=c["about"], company_size=c["size"], industry=c["industry"], company_website=c["website"],
                logo_path=asset("logos", c["logo"], "logos"), cover_image_path=asset("covers", c["cover"], "covers"),
            )
            db.add(job)
            db.flush()
            jobs[j["title"]] = job

        for email, title, liked in SEEKER_SWIPES:
            db.add(Swipe(user_id=users[email].id, job_id=jobs[title].id, action=liked))
        db.flush()

        for email, title, liked in RECRUITER_SWIPES:
            db.add(CandidateSwipe(job_id=jobs[title].id, candidate_id=users[email].id, action=liked))
            db.flush()
            match = check_for_match(db, candidate_id=users[email].id, job_id=jobs[title].id)
            if match:
                # Pre-existing history: don't pop up as a brand new match on first login
                match.seeker_seen = match.recruiter_seen = True
                if (email, title) in UNMATCHED:
                    match.status = "unmatched"

        for name, email, topic, message, resolved in CONTACT_MESSAGES:
            db.add(ContactMessage(name=name, email=email, topic=topic, message=message, resolved=resolved,
                                  user_id=users[email].id if email in users else None))
        db.flush()

        # Spread the history over the last month so the admin dashboard has a real timeline
        for i, u in enumerate(joined):
            u.created_at = days_ago(30 - i * 1.1)
        for i, j in enumerate(jobs.values()):
            j.created_at = days_ago(24 - i * 0.6)
        swipes = db.query(Swipe).order_by(Swipe.id).all()
        for i, sw in enumerate(swipes):
            sw.created_at = days_ago(13.5 - i * (13 / len(swipes)))
        # A recruiter's decision comes a little while after the like it answers
        recruiter_swipes = db.query(CandidateSwipe).order_by(CandidateSwipe.id).all()
        liked_at = {(sw.user_id, sw.job_id): sw.created_at for sw in swipes}
        for i, cs in enumerate(recruiter_swipes):
            after_like = liked_at[(cs.candidate_id, cs.job_id)] + timedelta(hours=5 + i * 3)
            cs.created_at = min(after_like, days_ago(0.05))
        for m in db.query(Match).all():
            cs = next(c for c in recruiter_swipes if c.job_id == m.job_id and c.candidate_id == m.user_id)
            m.created_at = cs.created_at
        for i, c in enumerate(db.query(ContactMessage).order_by(ContactMessage.id)):
            c.created_at = days_ago(0.3 + (len(CONTACT_MESSAGES) - i) * 1.4)

        db.commit()

        admin = ensure_admin(db)
        if admin:
            print(f"Admin dashboard login: {admin.email} (password from ADMIN_PASSWORD in .env)")

        print(f"\nSeeded {len(users)} users, {len(jobs)} jobs, {len(swipes)} swipes, "
              f"{db.query(Match).count()} match(es). Password for every account: {PASSWORD}\n")
        print(f"  {'id':>3}  {'role':<11} email")
        for u in users.values():
            print(f"  {u.id:>3}  {u.role:<11} {u.email}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
