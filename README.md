# JobMatch

A two-sided hiring platform built around mutual interest.

Job seekers swipe through job postings. Recruiters review the candidates who showed interest in their jobs and swipe on them in turn. A match is made only when both sides say yes, and contact details are shared only after a match.

Live at **https://jobmatch-ashy.vercel.app** (API docs at https://jobmatch-api-umber.vercel.app/docs). Demo accounts are listed below.

Mobile first, works on desktop too. Light theme, swipe cards, and an "It's a match" moment when both sides say yes.

---

## Stack

**Backend**
- FastAPI
- PostgreSQL + SQLAlchemy 2.0
- JWT auth (PyJWT), passwords hashed with Argon2 (pwdlib)
- Uploads stored on local disk and served from `/static`, or in Vercel Blob when deployed

**Frontend**
- React + TypeScript, built with Vite
- Tailwind CSS for the design tokens (colors, spacing, Montserrat)
- Motion for the swipe gestures and animations
- React Router

## How it works

```
Seeker likes a job -> shows up in that job's candidate queue
Recruiter likes the seeker back -> Match created -> both see it in /matches
```

- Seekers get a feed of jobs they haven't swiped on yet, sorted by how many of the job's required skills they have (`match_score`).
- Recruiters only ever see candidates who liked their job, never the whole user base.
- You can't swipe until your profile is filled in (headline, skills, experience for seekers, headline for recruiters).
- One swipe per job/candidate, no redoing it.
- Emails stay hidden until there's a match.
- Seekers deal with the company, not a person. Recruiter names and details are never shown to seekers, not in the feed, not on a job, not after a match. After a match the recruiter gets the seeker's email and reaches out first.
- Tap a card (or the middle button) to expand it into the full details, tap again or hit Show less to collapse it. Only a collapsed card can be swiped.
- Jobs carry what you'd expect on a proper listing: work mode, employment type, seniority, experience range, pay range in LPA, openings, responsibilities, benefits, and a company section with logo, banner, industry, size and website.
- Seeker profiles have the career side too: years of experience, work mode, notice period, work history, education, certifications, languages, portfolio and LinkedIn links, plus a banner image. Seekers can preview exactly what recruiters see.
- New matches come with an `is_new` flag for a badge. Either side can unmatch.
- Profiles can have a picture, a resume (PDF, seekers only) and an optional voice note for "tell me about yourself", recorded right in the browser.
- Contact Us messages are stored in the database.
- There's an admin dashboard for running the platform: numbers and activity, users, jobs and the Contact Us inbox.

Seeker swipes and recruiter swipes are kept in two separate tables (`swipes` and `candidate_swipes`), the match check looks at both after every like.

## Running it locally

Needs Python 3.12+ and PostgreSQL running locally. Commands below are for Windows PowerShell.

**1. Create the database**

```sql
CREATE DATABASE jobmatch_demo;
```

**2. Set up the backend**

```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

Fill in your Postgres password, a `SECRET_KEY`, and the email and password you want for the admin dashboard (`ADMIN_EMAIL`, `ADMIN_PASSWORD`) in `.env`. You can generate a key with:

```powershell
python -c "import secrets; print(secrets.token_hex(32))"
```

**3. Load demo data and start the server**

```powershell
python -m app.seed --reset
uvicorn app.main:app --reload
```

Swagger UI is at http://127.0.0.1:8000/docs

`--reset` drops and recreates the tables, so run it again whenever you want a clean demo. Without `--reset` the seed script won't touch a database that already has users in it.

The seed comes with 5 companies, 5 recruiters, 20 seekers and 22 jobs, with some likes and matches already in place so the screens aren't empty. Profile photos, banners, company logos, resumes and voice intros are all generated and kept in `backend/seed_assets/`. The seed copies them into `static/` (the photos are AI-generated faces, not real people).

The seed also creates the admin account from `.env`. To create it or change its password later without wiping anything, run `python -m app.create_admin`.

**4. Start the frontend** (in a second terminal, needs Node 20+)

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The dev server forwards `/api` and `/static` to the backend on port 8000, so there's nothing else to configure.

## Opening it on a phone

The dev server listens on your local network, so a phone on the same Wi-Fi can open it.

```powershell
cd frontend
npm run dev:https
```

Then open `https://<your-pc-ip>:5173` on the phone (`ipconfig` shows the IP). The certificate is self-signed, so Safari will warn once: tap Show Details, then visit the website.

HTTPS is only needed for recording voice intros, since browsers only allow the microphone on secure pages. Everything else also works with plain `npm run dev` and `http://`. If the page doesn't load on the phone, allow Node.js through Windows Firewall for private networks.

## Deploying on Vercel

The frontend and backend go up as two separate Vercel projects from the same repo. The frontend forwards `/api/*` to the backend (see `frontend/vercel.json`), so the browser only ever talks to one domain and there's no CORS setup.

On Vercel the disk is read-only, so uploads (photos, banners, logos, resumes, voice intros) go to Vercel Blob instead. That kicks in automatically when `BLOB_READ_WRITE_TOKEN` is set. Locally nothing changes, files still land in `backend/static/`.

**1. Backend**

- Add New Project, import the repo, set **Root Directory** to `backend`. `backend/vercel.json` sets the framework to FastAPI (entrypoint `app/main.py`) and runs it in Singapore, next to the database.
- Once it's deployed, put its production URL in `frontend/vercel.json` (right now that's `https://jobmatch-api-umber.vercel.app`).
- In the project's **Storage** tab:
  - add a **Neon** Postgres database (Singapore is the closest region to India), which sets `DATABASE_URL`
  - create a **Blob** store with **public** access, which sets `BLOB_READ_WRITE_TOKEN`
- Under **Settings → Environment Variables** add `SECRET_KEY`, `TOKEN_EXPIRE_MINUTES` (e.g. `240` so you don't get logged out mid demo), `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
- Deploy. `https://jobmatch-api.vercel.app/docs` should open Swagger.

**2. Load the demo data**

Run the seed from your own machine, pointed at the hosted database and Blob store. Either copy the two values from the backend project's Environment Variables page, or run `vercel env pull` inside `backend/` to get them in `.env.local`:

```powershell
cd backend
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:DATABASE_URL = "<Neon connection string>"
$env:BLOB_READ_WRITE_TOKEN = "<Blob token>"
python -m app.seed --reset
```

Values set in the terminal win over `.env`, so this doesn't touch your local database. It uploads the seed photos, banners, resumes and voice intros to Blob and creates the admin account from your `.env`. Close the terminal afterwards so the next local run doesn't go to production.

**3. Frontend**

- Add another project from the same repo, **Root Directory** `frontend`. Vercel detects Vite, nothing else to set.
- Deploy and open the URL on the phone. It's HTTPS, so voice recording works without the self-signed certificate step.

Limits worth knowing: Vercel caps request bodies at 4.5 MB, so pictures, banners and resumes are limited to 4 MB.

## Demo accounts

Password for all of them is `password123`.

| Email | Role | Notes |
|---|---|---|
| rachel@techcorp.com | recruiter | TechCorp, 6 jobs. Backend Engineer has 5 candidates waiting |
| marcus@finflow.io | recruiter | FinFlow |
| ananya@nimbushealth.in | recruiter | Nimbus Health |
| vikram@orbitlogistics.in | recruiter | Orbit Logistics |
| meera@brightpath.in | recruiter | Brightpath Learning |
| aisha@demo.com | job_seeker | Backend dev, hasn't swiped yet, best one to demo with |
| sara@demo.com | job_seeker | Data person, already matched with TechCorp |
| priya, omar, dev, lena, grace, emma ... `@demo.com` | job_seeker | 20 seekers in total, most with likes, some with matches, voice intros and resumes |

## Admin dashboard

Log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `backend/.env` and you land on `/admin` instead of the swipe screens.

- **Overview**: users, jobs, matches and match rate, daily activity for the last two weeks, how many likes turn into matches, most liked jobs, profile completeness, latest matches.
- **Users**: search and filter by role, see profile status and activity, remove an account.
- **Jobs**: every posted job with its likes, passes, pending reviews and matches. Jobs can be taken down.
- **Messages**: the Contact Us inbox. Reply by email, mark as resolved, delete.

You can't sign up as an admin. The only admin account is the one in `.env`.

## Demo flow

Best with two screens, e.g. the phone as the job seeker and a laptop as the recruiter.

1. Phone: log in as `aisha@demo.com`. Swipe right on **Backend Engineer** at TechCorp.
2. Laptop: log in as `rachel@techcorp.com`. Aisha is in the Backend Engineer review queue. Swipe right.
3. Both screens show **It's a match!** (Aisha's phone picks it up within about 10 seconds). Rachel now sees Aisha's email on the match page, Aisha sees TechCorp and that their team will get in touch.

The login screen has quick-fill buttons for the demo accounts in development.

## Trying the flow in Swagger

Click **Authorize** and log in with the email as the username.

1. As `aisha@demo.com`: `GET /jobs` to see the feed, then `POST /swipes` with `{"job_id": 1, "action": true}`
2. As `rachel@techcorp.com`: `GET /jobs/mine`, then `GET /jobs/1/candidates`, Aisha should be in there
3. Still as Rachel: `POST /swipes/candidates` with `{"job_id": 1, "candidate_id": 6, "action": true}`, response comes back with `is_match: true`
4. `GET /matches` as either of them

## Endpoints

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login` |
| Users | `GET /users/me`, `GET /users/{id}` |
| Profiles | `POST /profiles`, `GET /profiles/me`, `PUT /profiles/me`, `POST /profiles/me/picture`, `POST /profiles/me/cover`, `POST /profiles/me/resume`, `POST/DELETE /profiles/me/voice-note` |
| Jobs | `GET /jobs` (seeker feed), `GET /jobs/mine`, `POST /jobs`, `GET/PUT/DELETE /jobs/{id}`, `GET /jobs/{id}/candidates`, `POST /jobs/{id}/logo`, `POST /jobs/{id}/cover` |
| Swipes | `POST /swipes` (seeker), `POST /swipes/candidates` (recruiter) |
| Matches | `GET /matches`, `GET /matches/new-count`, `GET /matches/{id}`, `POST /matches/{id}/unmatch` |
| Contact | `POST /contact` |
| Admin | `GET /admin/stats`, `GET /admin/users`, `DELETE /admin/users/{id}`, `GET /admin/jobs`, `DELETE /admin/jobs/{id}`, `GET /admin/matches`, `GET /admin/messages`, `PATCH/DELETE /admin/messages/{id}` |

Upload limits: pictures, banners and logos jpg/png up to 4 MB, resumes PDF up to 4 MB, voice notes webm/ogg/m4a/mp3 up to 2 MB.

## Project structure

```
backend/
├── app/
│   ├── main.py          # app setup, routers, static files
│   ├── database.py      # engine, session, Base
│   ├── services.py      # match check, profile completeness, skill score
│   ├── storage.py       # upload validation + saving
│   ├── seed.py          # loads the demo data
│   ├── seed_data.py     # the demo companies, people, jobs and swipes
│   ├── create_admin.py  # admin account from .env
│   ├── auth/            # hashing, JWT, current user, role checks
│   ├── models/          # SQLAlchemy tables
│   ├── schemas/         # Pydantic request/response models
│   └── routes/          # one router per resource
├── seed_assets/         # photos, banners, logos, resumes and voice intros for the seed
├── .env.example
└── requirements.txt
frontend/
├── src/
│   ├── App.tsx          # routes
│   ├── index.css        # theme tokens: colors, font, shadows
│   ├── lib/             # API client, types, formatting helpers
│   ├── context/         # auth session, toasts, match celebration
│   ├── components/      # layout (sidebar, bottom tabs), swipe deck, cards, voice recorder, UI pieces
│   └── pages/           # Discover, Matches, Profile, recruiter pages, admin dashboard, About/Terms/Contact
└── vite.config.ts       # dev server + API proxy
```

## Not in yet

- Chat, push/email notifications (new matches are picked up by polling)
- Undo for swipes
- Alembic migrations, tables are created with `create_all` for now
- Tests
