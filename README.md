# KnowSphere

**Tagline:** *Learn Something New Every Day.*

KnowSphere is a free, modern, responsive full-stack educational General Knowledge (GK) web platform built for school students, college students, competitive exam aspirants, and GK enthusiasts.

> **Current Project Status:** Phase 2 (Project Architecture & Environment Setup) complete. Business models, authentication flows, homepage UI, quizzes, and content APIs are intentionally deferred to upcoming phases.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React, Vite, JavaScript + JSX, Tailwind CSS (`@tailwindcss/vite`), React Router DOM, Axios, TanStack Query, Lucide React, Recharts, React Hook Form, Zod |
| **Backend** | Python 3.11+, Django, Django REST Framework, DRF Simple JWT, `django-cors-headers`, `django-filter`, `psycopg[binary]`, `python-decouple`, Pillow, Gunicorn, WhiteNoise |
| **Database** | Neon PostgreSQL (SSL required) |
| **Deployment** | Vercel (Frontend), Render (Backend), Neon (PostgreSQL) |

---

## Folder Structure

```text
C:\KnowSphere\
├── frontend\               # React + Vite SPA
│   ├── public\
│   ├── src\
│   │   ├── api\            # Axios API client (/api/v1/)
│   │   ├── assets\
│   │   ├── components\     # common/, layout/, navigation/, ui/
│   │   ├── config\         # Centralized env config
│   │   ├── context\
│   │   ├── hooks\
│   │   ├── layouts\
│   │   ├── pages\
│   │   ├── services\
│   │   ├── styles\         # Tailwind CSS + brand tokens
│   │   ├── utils\
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── backend\                # Django + DRF REST API
│   ├── config\             # Split settings (base/dev/prod), urls, health view
│   ├── apps\               # 10 modular apps (accounts..analytics)
│   ├── requirements.txt
│   ├── .env.example
│   └── manage.py
├── docs\
│   ├── phase-1\            # Approved Phase 1 planning & specifications (12 docs)
│   └── phase-2\            # Phase 2 architecture & setup docs (7 docs)
├── scripts\                # Helper scripts (future automation)
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** 20+ (tested on `v24.19.0`) & **npm** 10+
- **Python** 3.11+ (tested on `3.11.9`)
- **Git**
- A **Neon PostgreSQL** database (required for DB migrations and production; optional for initial Phase 2 offline server check)

---

## Local Setup Instructions (Windows PowerShell)

### 1. Frontend Setup

```powershell
cd C:\KnowSphere\frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

### 2. Backend Setup

```powershell
cd C:\KnowSphere\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend\.env` locally with your own secret key and Neon PostgreSQL credentials (never commit `.env`!).

Run system checks and start the API server:

```powershell
python manage.py check
python manage.py runserver
```

Backend runs at `http://127.0.0.1:8000`.

### 3. API Health Check

Open or query:

```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/v1/health/"
```

Expected JSON response:

```json
{
  "status": "ok",
  "application": "KnowSphere"
}
```

---

## Environment Variables

### Frontend (`frontend/.env.example`)
| Variable | Local Default | Production Note |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://127.0.0.1:8000/api/v1` | Set to Render API URL + `/api/v1` in Vercel |

### Backend (`backend/.env.example`)
| Variable | Purpose | Production Requirement |
| --- | --- | --- |
| `DEBUG` | Django debug mode | Must be `False` (enforced in `production.py`) |
| `SECRET_KEY` | Cryptographic signing key | Unique high-entropy random secret |
| `ALLOWED_HOSTS` | Permitted hostnames (CSV) | Your Render domain & custom API domain |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `DB_SSLMODE` | Neon PostgreSQL connection | Copy from Neon console; keep `DB_SSLMODE=require` |
| `CORS_ALLOWED_ORIGINS` | Permitted frontend origins (CSV) | Your Vercel domain(s) |
| `CSRF_TRUSTED_ORIGINS` | Trusted CSRF origins (CSV) | Your Vercel / Render HTTPS domain(s) |
| `JWT_ACCESS_TOKEN_LIFETIME_MINUTES` | Access token TTL | Default `30` |
| `JWT_REFRESH_TOKEN_LIFETIME_DAYS` | Refresh token TTL | Default `7` |

> **Never commit `.env` files or paste real credentials into source control.**

---

## Neon PostgreSQL Configuration

1. Create a project and database named `knowsphere` in the [Neon Console](https://neon.tech/).
2. Copy the host, database name, user, and password into your local `backend\.env` with `DB_PORT=5432` and `DB_SSLMODE=require`.
3. Once configured, verify connectivity and apply Django's built-in framework migrations (no business models exist yet in Phase 2):
   ```powershell
   cd C:\KnowSphere\backend
   .\.venv\Scripts\Activate.ps1
   python manage.py migrate
   ```

---

## Deployment Architecture Overview

- **Frontend (Vercel):** Builds `frontend/` via `npm run build`, serves static SPA assets over global CDN with `VITE_API_BASE_URL` pointing to Render.
- **Backend (Render):** Runs `gunicorn config.wsgi:application` with `DJANGO_SETTINGS_MODULE=config.settings.production` and WhiteNoise serving Django Admin static files.
- **Database (Neon PostgreSQL):** Managed serverless PostgreSQL connected securely over TLS (`sslmode=require`).

---

## Documentation

- **Phase 1 (Planning & Specs):** [docs/phase-1/](file:///C:/KnowSphere/docs/phase-1/PROJECT_OVERVIEW.md)
- **Phase 2 (Environment & Setup):** [docs/phase-2/](file:///C:/KnowSphere/docs/phase-2/PHASE_2_COMPLETION_REPORT.md)
