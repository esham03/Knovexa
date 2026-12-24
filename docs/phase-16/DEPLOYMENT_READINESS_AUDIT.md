# Phase 16 — Deployment Readiness Audit

**Date:** 2026-12-24  
**Target Stack:** Vercel (Frontend) · Render (Backend) · Neon PostgreSQL (Database)  
**Overall Deployment Readiness:** **CONDITIONAL** (Codebase & security config are ready; cloud resource provisioning, `.env` secrets, `pg_trgm` extension, S3/R2 storage package, and editorial content review remain pending manual execution).

---

## 1. Local Configuration Findings & Safe Fixes Applied

| Component | Audit Finding | Safe Fix Applied |
|---|---|---|
| **Vercel SPA Routing** | `frontend/vercel.json` was missing; direct reloads on `/categories`, `/articles/:slug`, `/dashboard`, or `/admin` on Vercel would return `404`. | Created `frontend/vercel.json` rewriting non-asset/non-SEO routes to `/index.html`. |
| **Render / Neon `DATABASE_URL`** | `config/settings/production.py` previously required `DB_HOST`, `DB_USER`, `DB_PASSWORD` separately and did not parse `DATABASE_URL`. | Updated `production.py` using stdlib `urllib.parse` to accept either `DATABASE_URL` (defaulting `sslmode=require`) or `DB_*` variables. |
| **WSGI & Static Files** | `config/wsgi.py` defaults to `config.settings.production`; WhiteNoise `CompressedManifestStaticFilesStorage` is configured for Django Admin assets. | Verified; Render build command must run `python manage.py collectstatic --noinput`. |
| **Cross-Origin JWT Cookies** | `production.py` configures `REFRESH_COOKIE_SECURE=True`, `REFRESH_COOKIE_SAMESITE=None`, and `CORS_ALLOW_CREDENTIALS=True`. | Verified; `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` must be updated on Render after obtaining the Vercel URL. |
| **S3 / R2 Media Storage (`UD-004`)** | `USE_S3_MEDIA_STORAGE` env vars exist in `base.py`, but `STORAGES["default"]` still uses `FileSystemStorage` (`django-storages`/`boto3` not installed). | Documented as a **known limitation**: local filesystem uploads on Render are ephemeral across redeploys until `django-storages[s3]` + R2/S3 credentials are added. |
| **PostgreSQL `pg_trgm`** | `config/search.py` implements `SearchVector`/`SearchRank` for PostgreSQL, but no `TrigramExtension` migration exists yet. | Documented exact Neon SQL (`CREATE EXTENSION IF NOT EXISTS pg_trgm;`) and migration steps in `NEON_DATABASE_SETUP_GUIDE.md`. |

---

## 2. Platform Readiness Summary
- **Vercel Frontend:** **READY** (`npm run build` clean, `vercel.json` added, `VITE_API_BASE_URL` centralized in `src/config/env.js`).
- **Render Backend:** **READY** (`wsgi.py` -> `production.py`, `gunicorn==27.0.1`, `whitenoise==6.12.0`, `check --deploy` 0 issues, `/api/v1/health/` live).
- **Neon PostgreSQL:** **CONDITIONAL** (`psycopg==3.3.11` & `sslmode=require` ready; requires manual Neon project creation, `pg_trgm` extension, and `migrate`).
