"""Cross-cutting business logic (Architecture doc, Section 2)."""
from sqlalchemy.orm import Session

from app.models.candidate_swipe import CandidateSwipe
from app.models.match import Match
from app.models.profile import Profile
from app.models.swipe import Swipe


# ---------- Match check ----------

def check_for_match(db: Session, candidate_id: int, job_id: int) -> Match | None:
    """Runs after every swipe (either direction).

    A match exists when BOTH:
      - the seeker liked the job          -> Swipe(user_id=candidate, job_id, action=True)
      - the recruiter liked the seeker    -> CandidateSwipe(candidate_id=candidate, job_id, action=True)
    Creates the Match row if it doesn't exist yet and returns it; returns None otherwise.
    Does not commit: the caller commits the swipe and the match together.
    """
    seeker_liked = db.query(Swipe).filter(
        Swipe.user_id == candidate_id,
        Swipe.job_id == job_id,
        Swipe.action.is_(True)
    ).first()

    recruiter_liked = db.query(CandidateSwipe).filter(
        CandidateSwipe.candidate_id == candidate_id,
        CandidateSwipe.job_id == job_id,
        CandidateSwipe.action.is_(True)
    ).first()

    if not (seeker_liked and recruiter_liked):
        return None

    existing = db.query(Match).filter(Match.user_id == candidate_id, Match.job_id == job_id).first()
    if existing:
        return existing

    match = Match(user_id=candidate_id, job_id=job_id, status="matched")
    db.add(match)
    db.flush()  # assigns match.id
    return match


# ---------- Profile completeness (Business rule 4) ----------

REQUIRED_PROFILE_FIELDS = {
    "job_seeker": ["headline", "skills", "experience"],
    "recruiter": ["headline"],
}


def missing_profile_fields(profile: Profile | None, role: str) -> list[str]:
    required = REQUIRED_PROFILE_FIELDS.get(role, [])
    if profile is None:
        return required
    return [field for field in required if not (getattr(profile, field) or "").strip()]


# ---------- Skill-based match score (for ranking feeds) ----------

def parse_skills(skills: str | None) -> set[str]:
    if not skills:
        return set()
    return {s.strip().lower() for s in skills.split(",") if s.strip()}


def skill_match(seeker_skills: str | None, job_skills: str | None) -> tuple[int, list[str]]:
    """Returns (score 0-100, matched skills): the % of the job's required skills the seeker has."""
    required = parse_skills(job_skills)
    have = parse_skills(seeker_skills)
    if not required:
        return 0, []
    matched = sorted(required & have)
    return round(100 * len(matched) / len(required)), matched
