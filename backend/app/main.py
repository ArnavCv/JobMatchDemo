from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.database import engine, Base
from app.models import candidate_swipe, contact, job, match, profile, swipe, user  # noqa: F401  (registers tables)
from app.routes.admin import router as admin_router
from app.routes.auth import router as auth_router
from app.routes.contact import router as contact_router
from app.routes.jobs import router as job_router
from app.routes.matches import router as match_router
from app.routes.profiles import router as profile_router
from app.routes.swipes import router as swipe_router
from app.routes.users import router as user_router
from app.storage import STATIC_DIR, USE_BLOB

Base.metadata.create_all(bind=engine)

DESCRIPTION = """
**Two-sided job matching.** Job seekers swipe on jobs, recruiters swipe on the candidates who liked
their jobs. When both sides like each other, it's a match and contact details are revealed.

### Demo flow
1. Run `python -m app.seed` once to load demo data. Every account's password is **`password123`**.
2. Click **Authorize** and log in (username = email), e.g. `aisha@demo.com` (job seeker).
3. `GET /jobs`: swipe feed ranked by skill fit. `POST /swipes` to like (`action: true`) or pass.
4. Log in as `rachel@techcorp.com` (recruiter). `GET /jobs/mine`, then `GET /jobs/{id}/candidates`.
5. `POST /swipes/candidates` on Aisha: **It's a match!** Both sides now see it in `GET /matches`.
"""

app = FastAPI(title="JobMatch API", description=DESCRIPTION, version="0.1.0")

# For the React frontend later (Vite / CRA dev servers)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Local uploads are served from disk. On Vercel they live in Blob storage and come back as full URLs.
if not USE_BLOB:
    STATIC_DIR.mkdir(exist_ok=True)
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

app.include_router(auth_router, prefix="/auth", tags=["Auth"])
app.include_router(user_router, prefix="/users", tags=["Users"])
app.include_router(profile_router, prefix="/profiles", tags=["Profiles"])
app.include_router(job_router, prefix="/jobs", tags=["Jobs"])
app.include_router(swipe_router, prefix="/swipes", tags=["Swipes"])
app.include_router(match_router, prefix="/matches", tags=["Matches"])
app.include_router(contact_router, prefix="/contact", tags=["Contact"])
app.include_router(admin_router, prefix="/admin", tags=["Admin"])

@app.get("/")
def root():
    return {"message": "JobMatch API Running", "docs": "/docs"}
