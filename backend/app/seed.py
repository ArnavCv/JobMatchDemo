"""Load demo data so the API can be shown end-to-end in Swagger.

    python -m app.seed           # seeds an empty database
    python -m app.seed --reset   # DROPS all JobMatch tables in DATABASE_URL first, then seeds

Every demo account's password is: password123
"""
import sys
from datetime import datetime, timedelta, timezone

from app.auth.security import hash_password
from app.database import Base, SessionLocal, engine
from app.create_admin import ensure_admin
from app.models.candidate_swipe import CandidateSwipe
from app.models.contact import ContactMessage
from app.models.job import Job
from app.models.match import Match
from app.models.profile import Profile
from app.models.swipe import Swipe
from app.models.user import User
from app.services import check_for_match

PASSWORD = "password123"

RECRUITERS = [
    ("Rachel Green", "rachel@techcorp.com", "Talent Partner @ TechCorp", "Bengaluru"),
    ("Marcus Lee", "marcus@finflow.io", "Head of Engineering Hiring @ FinFlow", "Remote"),
]

SEEKERS = [
    ("Aisha Khan", "aisha@demo.com", "Backend Engineer | Python & APIs", "Bengaluru",
     "python, fastapi, postgresql, docker, git",
     "3 years building REST APIs at a logistics startup. Owned the order-tracking service end to end."),
    ("Dev Patel", "dev@demo.com", "Frontend Developer who loves design systems", "Pune",
     "react, typescript, css, figma, testing",
     "2 years at an agency shipping React apps for 10+ clients. Built a shared component library."),
    ("Sara Lopez", "sara@demo.com", "Data person: SQL, Python, ML", "Remote",
     "python, sql, pandas, machine learning, tableau",
     "MSc Data Science. 1 year as a data analyst building churn models and dashboards."),
    ("Priya Sharma", "priya@demo.com", "Full stack developer, Django and React", "Bengaluru",
     "python, django, react, postgresql, docker",
     "4 years at a SaaS company. Led the migration of a monolith to services and mentored two juniors."),
    ("Omar Haddad", "omar@demo.com", "Cloud and DevOps engineer", "Hyderabad",
     "kubernetes, aws, terraform, docker, linux, python",
     "5 years running production infrastructure. Cut cloud spend by 30% at my last role."),
    ("Lena Fischer", "lena@demo.com", "Product designer, research first", "Remote",
     "figma, ux research, prototyping, css, react",
     "3 years designing B2B products. Comfortable going from interviews to high-fidelity prototypes."),
    ("Kabir Mehta", "kabir@demo.com", "Backend engineer, Java and Python", "Mumbai",
     "java, spring, python, sql, aws, kafka",
     "6 years in fintech. Built a payment reconciliation service handling 2M transactions a day."),
]

# (recruiter email, title, company, location, skills, description)
JOBS = [
    ("rachel@techcorp.com", "Backend Engineer", "TechCorp", "Bengaluru (Hybrid)",
     "python, fastapi, postgresql, docker, aws",
     "Build and scale the APIs behind TechCorp's marketplace. You'll own services end to end."),
    ("rachel@techcorp.com", "Frontend Developer", "TechCorp", "Bengaluru (Hybrid)",
     "react, typescript, css, testing",
     "Craft fast, accessible UIs for millions of users alongside our design team."),
    ("rachel@techcorp.com", "Data Analyst", "TechCorp", "Remote",
     "sql, python, pandas, tableau",
     "Turn marketplace data into decisions. Dashboards, experiments and ad-hoc deep dives."),
    ("marcus@finflow.io", "Machine Learning Engineer", "FinFlow", "Remote",
     "python, machine learning, pytorch, sql",
     "Ship fraud-detection models to production for a fast-growing payments company."),
    ("marcus@finflow.io", "Full Stack Developer", "FinFlow", "Mumbai",
     "react, typescript, python, postgresql",
     "Own features from database to UI on our merchant dashboard."),
    ("marcus@finflow.io", "DevOps Engineer", "FinFlow", "Remote",
     "docker, kubernetes, aws, terraform",
     "Keep our payments infrastructure fast, secure and boring (in the good way)."),
    ("rachel@techcorp.com", "Mobile Developer", "TechCorp", "Bengaluru (Hybrid)",
     "react native, typescript, ios, android",
     "Build the TechCorp app used by sellers every day. Offline-first, fast and reliable."),
    ("rachel@techcorp.com", "Site Reliability Engineer", "TechCorp", "Remote",
     "kubernetes, aws, terraform, linux, python",
     "Own uptime and on-call tooling for a platform serving millions of requests a minute."),
    ("rachel@techcorp.com", "QA Automation Engineer", "TechCorp", "Pune",
     "python, selenium, testing, ci/cd",
     "Build the test suites that let us ship daily with confidence."),
    ("marcus@finflow.io", "Product Designer", "FinFlow", "Remote",
     "figma, ux research, prototyping",
     "Design the flows that move money for thousands of small businesses."),
    ("marcus@finflow.io", "Backend Engineer, Payments", "FinFlow", "Mumbai",
     "python, fastapi, postgresql, kafka",
     "Build the core ledger and payment APIs. Correctness matters more than cleverness here."),
    ("marcus@finflow.io", "Data Engineer", "FinFlow", "Remote",
     "python, sql, airflow, spark",
     "Own the pipelines that feed our risk models and finance reporting."),
]

# Seeker swipes on jobs: (seeker email, job title, liked?)
SEEKER_SWIPES = [
    ("dev@demo.com", "Frontend Developer", True),      # pending in Rachel's queue
    ("dev@demo.com", "Full Stack Developer", True),    # pending in Marcus's queue
    ("dev@demo.com", "DevOps Engineer", False),
    ("sara@demo.com", "Data Analyst", True),           # Rachel likes back -> match
    ("sara@demo.com", "Machine Learning Engineer", True),  # pending in Marcus's queue
    ("sara@demo.com", "Frontend Developer", False),
    # A few candidates already waiting in Rachel's Backend Engineer queue
    ("priya@demo.com", "Backend Engineer", True),
    ("priya@demo.com", "Full Stack Developer", True),
    ("omar@demo.com", "Backend Engineer", True),
    ("omar@demo.com", "DevOps Engineer", True),
    ("omar@demo.com", "Site Reliability Engineer", True),
    ("lena@demo.com", "Frontend Developer", True),
    ("lena@demo.com", "Product Designer", True),
    ("kabir@demo.com", "Backend Engineer", True),
    ("kabir@demo.com", "Backend Engineer, Payments", True),
    ("kabir@demo.com", "Data Engineer", False),
]

# Recruiter swipes on candidates: (candidate email, job title, liked?)
RECRUITER_SWIPES = [
    ("sara@demo.com", "Data Analyst", True),
    ("omar@demo.com", "DevOps Engineer", True),
]

# Messages from the Contact Us page: (name, email, topic, message, resolved?)
CONTACT_MESSAGES = [
    ("Neha Gupta", "neha.gupta@example.com", "recruiting", "We're a 40 person startup in Pune. Can we post more than five roles at once, and is there a team plan?", False),
    ("Rohan Das", "rohan.das@example.com", "support", "My voice intro uploads from my laptop but not from my phone. It just keeps loading.", False),
    ("Dev Patel", "dev@demo.com", "privacy", "If I unmatch with a recruiter, do they still keep my email address?", True),
]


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
        for name, email, headline, location in RECRUITERS:
            u = User(name=name, email=email, password_hash=hash_password(PASSWORD), role="recruiter")
            db.add(u)
            db.flush()
            db.add(Profile(user_id=u.id, headline=headline, location=location))
            users[email] = u

        for name, email, headline, location, skills, experience in SEEKERS:
            u = User(name=name, email=email, password_hash=hash_password(PASSWORD), role="job_seeker")
            db.add(u)
            db.flush()
            db.add(Profile(user_id=u.id, headline=headline, location=location, skills=skills, experience=experience))
            users[email] = u

        jobs: dict[str, Job] = {}
        for recruiter_email, title, company, location, skills, description in JOBS:
            j = Job(recruiter_id=users[recruiter_email].id, title=title, company=company,
                    location=location, skills=skills, description=description)
            db.add(j)
            db.flush()
            jobs[title] = j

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

        for name, email, topic, message, resolved in CONTACT_MESSAGES:
            db.add(ContactMessage(name=name, email=email, topic=topic, message=message, resolved=resolved,
                                  user_id=users[email].id if email in users else None))
        db.flush()

        # Spread the history over the last few weeks so the admin dashboard has a real timeline
        for i, u in enumerate(users.values()):
            u.created_at = days_ago(24 - i * 2.5)
        for i, j in enumerate(jobs.values()):
            j.created_at = days_ago(20 - i * 1.3)
        for i, sw in enumerate(db.query(Swipe).order_by(Swipe.id)):
            sw.created_at = days_ago(9 - i * 0.5)
        for i, cs in enumerate(db.query(CandidateSwipe).order_by(CandidateSwipe.id)):
            cs.created_at = days_ago(2 - i)
        for i, m in enumerate(db.query(Match).order_by(Match.id)):
            m.created_at = days_ago(2 - i)
        for i, c in enumerate(db.query(ContactMessage).order_by(ContactMessage.id)):
            c.created_at = days_ago(0.3 + (2 - i) * 1.7)

        db.commit()

        admin = ensure_admin(db)
        if admin:
            print(f"Admin dashboard login: {admin.email} (password from ADMIN_PASSWORD in .env)")

        print(f"\nSeeded {len(users)} users, {len(jobs)} jobs, {db.query(Swipe).count()} swipes, "
              f"{db.query(Match).count()} match(es). Password for every account: {PASSWORD}\n")
        print(f"  {'id':>3}  {'role':<11} email")
        for u in users.values():
            print(f"  {u.id:>3}  {u.role:<11} {u.email}")
        print("\n  Jobs:")
        for j in jobs.values():
            print(f"  {j.id:>3}  {j.title} @ {j.company}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
