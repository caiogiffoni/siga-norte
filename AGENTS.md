# AGENTS.md

> Guide for AI coding agents working on this repository.

## Project overview

**Siga Norte** is a corporate travel document wallet (passagens aéreas, hotéis, carros). Admins upload PDFs and assign them to users; users can only view/download the documents assigned to them.

The project is an MVP with two parts:

- **Frontend:** Next.js 15 + React 19 + Chakra UI v3.
- **Backend:** FastAPI + SQLAlchemy 2.0 (async) + PostgreSQL.

## Repository layout

```
├── frontend/            # Next.js app
│   ├── src/app/         # App Router pages
│   │   ├── page.tsx
│   │   ├── login/page.tsx
│   │   ├── admin/page.tsx
│   │   ├── client/page.tsx
│   │   └── signup/page.tsx
│   ├── src/lib/api.ts   # Fetch wrapper + JWT helpers
│   ├── src/assets/      # Images/SVGs
│   └── src/components/ui/  # Chakra providers + toaster
├── backend/             # FastAPI app
│   ├── app/
│   │   ├── main.py          # FastAPI entry point
│   │   ├── config.py        # Pydantic settings
│   │   ├── database.py      # SQLAlchemy engine + session
│   │   ├── models.py        # User, Document, DocumentRecipient
│   │   ├── schemas.py       # Pydantic request/response models
│   │   ├── auth.py          # bcrypt + PyJWT helpers
│   │   ├── storage.py       # File storage abstraction (local / S3 / R2)
│   │   ├── seed.py          # First admin user seed
│   │   └── routers/         # auth, admin, documents routes
│   ├── .env.example
│   ├── docker-compose.yml   # Local PostgreSQL
│   ├── requirements.txt
│   └── .venv/               # Python virtualenv (gitignored)
├── plan.md              # Full technical plan + cost estimates
├── README.md            # Human-friendly setup guide
└── Makefile             # Shortcuts for frontend/backend commands
```

## Technology stack

### Frontend

- Next.js 15.3.8 (App Router)
- React 19, TypeScript 5
- Chakra UI v3 (`@chakra-ui/react`)
- Tailwind CSS v4
- `react-hook-form`, `react-icons`
- npm (`package-lock.json`)

### Backend

- FastAPI + Uvicorn
- SQLAlchemy 2.0 with `asyncpg`
- PostgreSQL
- bcrypt + PyJWT
- boto3 (for S3-compatible storage when configured)
- Python virtualenv in `backend/.venv`

## Build and run commands

All commands can be run from the repository root:

```bash
make install            # install frontend dependencies
make backend-install    # install backend dependencies in backend/.venv
make db-up              # start local PostgreSQL container
make dev                # start Next.js dev server
make backend-dev        # start FastAPI dev server
make dev-all            # start both dev servers in one terminal
make build              # build frontend for production
make lint               # run ESLint on the frontend
make test               # run backend pytest suite
```

Backend dev server runs on `http://localhost:8001` (port 8000 was already in use on the original machine).

## Code style guidelines

### Frontend

- TypeScript strict mode is enabled. Avoid `any`.
- Use `@/*` path alias for imports from `src/*`.
- Most route pages are `'use client'` because they use Chakra + `useRouter` / `useForm`.
- Use Tailwind utilities where they suffice.
- For the dark navy glassmorphism theme, use inline `style={{}}` for gradients, `backdropFilter`, and translucent borders.
  - Background gradient: `linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #0f172a 100%)`.
  - Card surfaces: `rgba(255,255,255,0.06–0.08)` + `backdropFilter: blur(...)` + `border: 1px solid rgba(255,255,255,0.1–0.15)`.
- Prefer Chakra v3 compound components: `Card.Root`, `Card.Body`, `Field.Root`, etc.
- Import images through the central `Images` object in `src/assets/images.tsx`.
- All backend calls go through `src/lib/api.ts`, which adds the JWT token automatically.

### Backend

- Use Pydantic v2 models for request/response validation (`app/schemas.py`).
- Keep route handlers thin; business logic should live in dependencies and helper functions.
- Database access is async via `AsyncSession` from `app/database.py`.
- All file storage goes through `app/storage.py` so the provider can be swapped (local filesystem ↔ S3/R2) without touching routes.
- Use FastAPI dependencies for auth: `get_current_user` and `get_current_admin`.
- Secrets and config come from `app/config.py` (Pydantic Settings) reading `backend/.env`.

## Routes

| Route | Purpose |
|---|---|
| `/` | Service selection dashboard |
| `/login` | Login form (calls `/api/auth/login`) |
| `/admin` | Admin portal: users, upload PDFs |
| `/client` | User document viewer |
| `/signup` | Unused placeholder; users are created by admins |

## API overview (FastAPI)

- `POST /api/auth/login` → JWT
- `GET /api/auth/me` → current user
- `/api/admin/*` → admin only
- `/api/documents` → current user's documents
- `GET /api/documents/:id/download` → stream PDF

## Testing instructions

- `make lint` must pass.
- `make build` must pass TypeScript and Next.js build.
- `make test` must pass the backend pytest suite (run `make db-up` first).
- Pull requests run the same checks automatically via `.github/workflows/ci.yml`.
- After backend changes, restart `make backend-dev` and smoke-test the affected endpoint with `curl` or the frontend.

## Deployment

- Frontend: Vercel / Netlify / static host.
- Backend: Railway / Render / AWS ECS / any container platform.
- Database: Neon / Supabase / AWS RDS / managed PostgreSQL.
- Storage: Cloudflare R2 or AWS S3 with a lifecycle rule matching `DOCUMENT_TTL_DAYS`.

See `plan.md` for provider recommendations, cost estimates, and an AWS-only option.

## Security considerations

- `.env*` files are gitignored. Do not commit secrets.
- Default admin credentials are in `backend/.env`; change them before production.
- JWT secret (`SECRET_KEY`) must be long and random in production.
- Uploaded files are validated as PDFs and limited to 20 MB in `app/routers/admin.py`.
- Storage files are not public; users must authenticate and be a document recipient to download.
- When S3/R2 credentials are missing, the backend falls back to `backend/uploads/` for local development only.
