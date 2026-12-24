# KnowSphere — Environment Setup

**Document ID:** `KS-P2-001`  
**Phase:** Phase 2 — Project Architecture & Environment Setup  
**Status:** Complete  
**Last Updated:** 2026-12-24  

---

## 1. Verified Host Runtimes

| Runtime / Tool | Verified Version | Notes |
| --- | --- | --- |
| **Operating System** | Windows (PowerShell 5.1) | Commands verified in Windows PowerShell |
| **Node.js** | `v24.19.0` | LTS/modern runtime |
| **npm** | `11.17.0` | Zero-vulnerability audit on frontend dependencies |
| **Python (default `python`)** | `3.11.9` (64-bit) | Used to build `backend\.venv` |
| **Python (`py -3.12`)** | `3.12` (also present) | Not used; venv pinned to Python `3.11.9` |

---

## 2. Installed Frontend Dependencies (`C:\KnowSphere\frontend\package.json`)

### Production Dependencies
- `react`: `^19.3.1` *(preserved)*
- `react-dom`: `^19.3.1` *(preserved)*
- `tailwindcss`: `^4.3.5`
- `@tailwindcss/vite`: `^4.3.5`
- `react-router-dom`: `^7.18.8`
- `axios`: `^1.23.0`
- `@tanstack/react-query`: `^5.108.9`
- `lucide-react`: `^1.96.0`
- `recharts`: `^3.11.3`
- `react-hook-form`: `^7.94.0`
- `zod`: `^4.6.7`

### Dev Dependencies *(preserved)*
- `vite`: `^8.4.5`
- `@vitejs/plugin-react`: `^6.3.1`
- `@vitejs/devtools`, `@vitejs/devtools-rolldown`, `@vitejs/devtools-vite`: `^0.9.2`
- `oxlint`: `^1.98.0`
- `@types/react`: `^19.3.4`, `@types/react-dom`: `^19.3.0`

---

## 3. Installed Backend Dependencies (`C:\KnowSphere\backend\requirements.txt`)

Installed inside `C:\KnowSphere\backend\.venv` (Python `3.11.9`):

| Package | Version | Purpose |
| --- | --- | --- |
| `Django` | `5.2.20` | Core web framework (LTS) |
| `djangorestframework` | `3.18.3` | REST API framework (`/api/v1/`) |
| `djangorestframework_simplejwt` | `5.5.1` | JWT authentication foundation |
| `django-cors-headers` | `4.9.0` | Strict CORS allowlist handling |
| `django-filter` | `26.2` | DRF filtering backend |
| `psycopg` / `psycopg-binary` | `3.3.11` | PostgreSQL v3 adapter for Neon |
| `python-decouple` | `3.8` | Environment variable management |
| `pillow` | `13.0.0` | Image processing support |
| `gunicorn` | `27.0.1` | Production WSGI server (Render) |
| `whitenoise` | `6.12.0` | Static asset serving for Django Admin |

Transitive dependencies pinned in `requirements.txt`: `asgiref==3.14.0`, `PyJWT==2.15.1`, `sqlparse==0.6.1`, `typing_extensions==4.16.0`, `tzdata==2026.6`.

---

## 4. Environment Variable Files Created

Only **template** files are committed (no real `.env` files exist in the repository):
- [frontend/.env.example](file:///C:/KnowSphere/frontend/.env.example) — defines `VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1`
- [backend/.env.example](file:///C:/KnowSphere/backend/.env.example) — defines `DEBUG`, `SECRET_KEY`, `ALLOWED_HOSTS`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `DB_SSLMODE`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS`, JWT lifetime defaults, and commented local-only `USE_SQLITE_FOR_LOCAL_SETUP` option.

---

## 5. Manual Configuration Required Before Database/Deployment Work

1. Copy `frontend/.env.example` → `frontend/.env` (optional locally since default matches `127.0.0.1:8000/api/v1`).
2. Copy `backend/.env.example` → `backend/.env` and supply:
   - A unique local `SECRET_KEY`.
   - Real Neon PostgreSQL credentials (`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT=5432`, `DB_SSLMODE=require`).
3. Before Render/Vercel deployment (Phase 16), configure production environment variables in Vercel and Render dashboards (never commit them).
