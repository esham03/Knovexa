# KnowSphere — Security Configuration Foundation

**Document ID:** `KS-P2-005`  
**Phase:** Phase 2 — Project Architecture & Environment Setup  
**Status:** Active Baseline  
**Last Updated:** 2026-12-24  

---

## 1. Security Baseline Established in Phase 2

| Control | Configuration Location | Status |
| --- | --- | --- |
| **Environment-Based Secrets** | `config/settings/base.py`, `production.py` (`python-decouple`) | Configured; `production.py` fails fast if `SECRET_KEY`, `ALLOWED_HOSTS`, or DB vars are missing |
| **Debug Disabled in Prod** | `config/settings/production.py` (`DEBUG = False`) | Hardcoded `False` regardless of env |
| **Allowed Hosts Allowlist** | `ALLOWED_HOSTS` env var (CSV) | Enforced; no wildcard `*` default |
| **CORS Allowlist** | `django-cors-headers` (`CORS_ALLOWED_ORIGINS`) | Restricted to `http://localhost:5173,http://127.0.0.1:5173` locally; Vercel origin required in prod |
| **CSRF Trusted Origins** | `CSRF_TRUSTED_ORIGINS` env var | Configured to match allowed origins |
| **Password Validation** | `AUTH_PASSWORD_VALIDATORS` | Similarity, min length 8, common password, numeric validators enabled |
| **JWT Foundation** | `SIMPLE_JWT` + `token_blacklist` app | 30-min access TTL, 7-day rotating refresh TTL, blacklist-after-rotation enabled |
| **Default DRF Permission** | `REST_FRAMEWORK["DEFAULT_PERMISSION_CLASSES"]` | Deny-by-default (`IsAuthenticated`); only `/api/v1/health/` explicitly sets `AllowAny` |
| **TLS Database Transport** | `DATABASES["default"]["OPTIONS"]["sslmode"]` | Defaults to `require` |
| **HTTPS & Security Headers (Prod)** | `config/settings/production.py` | `SECURE_SSL_REDIRECT`, `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE`, HSTS (1 yr + preload), `X_FRAME_OPTIONS=DENY`, `SECURE_CONTENT_TYPE_NOSNIFF` |
| **Git Secret Hygiene** | Root `.gitignore` + `frontend/.gitignore` | Ignores `.env`, `.env.*` (except `.env.example`), `.venv/`, keys, SQLite DBs, build artifacts |
| **Health Endpoint Minimalism** | `config/views.py` (`HealthCheckView`) | Returns only `{ "status": "ok", "application": "KnowSphere" }` — zero secrets/versions/host info |
| **Frontend Public Env Discipline** | `frontend/src/config/env.js` | Only `VITE_API_BASE_URL` exposed to browser bundle |

---

## 2. Production Pre-Deployment Security Checklist

Before deploying KnowSphere to Render & Vercel (Phase 16):
- [ ] Generate a unique cryptographically strong `SECRET_KEY` (50+ random chars).
- [ ] Set `ALLOWED_HOSTS` to the exact Render API / custom API domain(s).
- [ ] Set `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` strictly to production HTTPS Vercel / custom domains.
- [ ] Verify `DB_SSLMODE=require` on Neon PostgreSQL.
- [ ] Configure `DJANGO_ADMIN_URL` non-default path (planned in Phase 8/11).
- [ ] Add DRF rate limiting (`THROTTLE_CLASSES`) for auth & public endpoints (Phase 8).
- [ ] Confirm `python manage.py check --deploy` passes with zero unresolved warnings.
- [ ] Finalize JWT refresh token transport (`UD-007`: `HttpOnly; Secure; SameSite` cookie recommended).

---

## 3. Explicitly Deferred Security Work

- Authentication endpoints (register, login, refresh, logout, password reset) → **Phase 8**
- Custom `User` model & RBAC permission classes → **Phase 7–8**
- Pre-submission quiz answer isolation & automated leakage tests → **Phase 9**
- Markdown/HTML XSS sanitization → **Phase 6 & 15**
