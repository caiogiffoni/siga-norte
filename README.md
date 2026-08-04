# Siga Norte — PDF Wallet

![CI](https://github.com/caiogiffoni/siga-norte/actions/workflows/ci.yml/badge.svg)

A simple corporate travel document wallet. Admins upload PDFs (flight tickets, hotel vouchers, car rentals) and assign them to users. Users can only view and download the documents assigned to them.

> **Status:** MVP. Auth, admin upload, user viewer, local file storage, and backend tests are working. Cloud storage (S3/R2) and TTL cleanup are the next steps.

---

## What it does

- **Admin** logs in, creates users, activates/deactivates them, and uploads PDFs per category.
- **User** logs in and sees only their own documents, with an in-browser PDF preview.
- Files are stored with an `expires_at` date and can be cleaned up automatically later.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 + React 19 + Chakra UI v3 + Tailwind CSS v4 |
| Backend | FastAPI + Uvicorn |
| Database | PostgreSQL + SQLAlchemy 2.0 (async) |
| Auth | bcrypt + PyJWT |
| File storage | Local filesystem for dev; Cloudflare R2 / AWS S3 ready via `backend/app/storage.py` |

---

## Project structure

```
siga-norte/
├── frontend/          # Next.js app
│   ├── src/app/       # Pages (login, admin, client)
│   └── src/lib/api.ts # API client with JWT handling
├── backend/           # FastAPI app
│   ├── app/           # Models, schemas, auth, storage, routes
│   ├── .env.example   # Environment template
│   └── docker-compose.yml  # Local PostgreSQL
├── plan.md            # Full technical plan
└── Makefile           # Shortcuts for common commands
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) (LTS)
- [Git](https://git-scm.com/)
- Python 3.12+ (the Makefile creates a virtualenv automatically)
- Docker (only for the local PostgreSQL container)

---

## Local setup

```bash
# 1. Clone and enter the project
git clone <repo-url>
cd siga-norte

# 2. Install frontend dependencies and create the Python virtualenv
make install
make backend-install

# 3. Set up the backend environment
cp backend/.env.example backend/.env

# 4. Start PostgreSQL
make db-up

# 5. Start the FastAPI backend (terminal 1)
make backend-dev

# 6. Start the Next.js frontend (terminal 2)
make dev

# Or start both in a single terminal
make dev-all
```

Open [http://localhost:3000/login](http://localhost:3000/login).

### Default admin credentials

These are defined in `backend/.env`:

- **Email:** `admin@example.com`
- **Password:** `admin123`

> Change these before deploying to production.

---

## Useful commands

| Command | What it does |
|---|---|
| `make install` | Install frontend dependencies |
| `make backend-install` | Install backend dependencies in the Python virtualenv |
| `make db-up` | Start the local PostgreSQL container |
| `make dev` | Start the Next.js dev server |
| `make backend-dev` | Start the FastAPI dev server |
| `make dev-all` | Start both dev servers in one terminal |
| `make build` | Build the frontend for production |
| `make lint` | Run ESLint on the frontend |
| `make test` | Run the backend test suite (needs `make db-up`) |

---

## Environment variables

Copy `backend/.env.example` to `backend/.env` and fill in:

| Variable | Required? | Description |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `SECRET_KEY` | yes | Long random string used to sign JWTs |
| `ADMIN_EMAIL` | yes | Email of the first admin user |
| `ADMIN_PASSWORD` | yes | Password of the first admin user |
| `S3_ENDPOINT` | no | S3-compatible endpoint (R2, MinIO, etc.) |
| `S3_BUCKET` | no | Bucket name |
| `S3_ACCESS_KEY` | no | Access key |
| `S3_SECRET_KEY` | no | Secret key |
| `S3_REGION` | no | Region, e.g. `auto` for R2 |
| `DOCUMENT_TTL_DAYS` | no | Days until a document expires (default: 365) |
| `CORS_ORIGINS` | no | Comma-separated list of allowed frontend origins |

When S3 credentials are missing, uploaded files are saved to `backend/uploads/` so the app works locally without any cloud account.

---

## Switching providers later

- **Database:** change only `DATABASE_URL`. SQLAlchemy abstracts the Postgres host.
- **File storage:** fill in the S3 credentials. The rest of the code uses `backend/app/storage.py`, so only that small module needs to know about the provider.
- **Hosting:** the frontend and backend are separate, so you can deploy the backend on Railway/Render/AWS and the frontend on Vercel, or keep everything on AWS.

---

## Deployment (short version)

1. Provision a PostgreSQL database (Neon, Supabase, AWS RDS, etc.).
2. Create an S3-compatible bucket (Cloudflare R2 or AWS S3) with a lifecycle rule to delete objects after `DOCUMENT_TTL_DAYS`.
3. Deploy the backend container to your platform of choice and set the environment variables.
4. Deploy the frontend to Vercel (or Netlify) and set `NEXT_PUBLIC_API_URL` to the backend URL.

See `plan.md` for a more detailed deployment and cost comparison.

---

## Next steps

The main items still open are in `plan.md`:

- Configure real cloud storage (R2/S3) and test it.
- Add Alembic migrations.
- Implement the daily TTL cleanup job.
- Add rate limiting, stronger password rules, and audit logging.
- Production deployment.

## Tests

Backend tests cover login, role-based access, admin user management, document upload/download, and access control:

```bash
make db-up   # start PostgreSQL first
make test
```

## Continuous Integration

Every push and pull request to `main` runs the full pipeline on GitHub Actions:

- Frontend lint (`make lint`)
- Frontend production build (`make build`)
- Backend test suite (`make test`) against a real PostgreSQL service

See `.github/workflows/ci.yml`.
