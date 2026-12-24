# KnowSphere — Backend Architecture (Phase 2 Foundation)

**Document ID:** `KS-P2-003`  
**Phase:** Phase 2 — Project Architecture & Environment Setup  
**Status:** Active Baseline  
**Last Updated:** 2026-12-24  

---

## 1. Directory Structure

```text
C:\KnowSphere\backend\
├── .venv\                      # Local Python 3.11.9 virtual environment (gitignored)
├── config\
│   ├── __init__.py
│   ├── asgi.py                 # ASGI entry point (defaults to production settings)
│   ├── urls.py                 # Root URL routing (/admin/, /api/v1/health/)
│   ├── views.py                # HealthCheckView (/api/v1/health/)
│   ├── wsgi.py                 # WSGI entry point for Gunicorn (production settings)
│   └── settings\
│       ├── __init__.py
│       ├── base.py             # Shared settings, apps, middleware, DRF, JWT, DB
│       ├── development.py      # Local dev overrides + opt-in offline SQLite guard
│       └── production.py       # Strict env fail-fast, DEBUG=False, HTTPS/HSTS headers
├── apps\
│   ├── __init__.py
│   ├── accounts\               # Accounts & Authentication (AppConfig ready)
│   ├── categories\             # GK Categories & Topics (AppConfig ready)
│   ├── questions\              # Question Bank (AppConfig ready)
│   ├── articles\               # Educational Articles, Facts & Sources (AppConfig ready)
│   ├── quizzes\                # Quizzes (AppConfig ready)
│   ├── results\                # Quiz Attempts & Results (AppConfig ready)
│   ├── bookmarks\              # Bookmarks & Saved Content (AppConfig ready)
│   ├── current_affairs\        # Current Affairs (AppConfig ready)
│   ├── achievements\           # Achievements & Badges (AppConfig ready)
│   └── analytics\              # Learning Activity & Analytics (AppConfig ready)
├── .env.example
├── manage.py                   # Defaults to config.settings.development
└── requirements.txt            # Pinned Python 3.11 dependency set
```

---

## 2. Split Settings Architecture

| Module | `DJANGO_SETTINGS_MODULE` | Key Behavior |
| --- | --- | --- |
| `base.py` | Imported only | Shared apps, middleware, PostgreSQL config, DRF/JWT defaults, UTC timezone, WhiteNoise static storage |
| `development.py` | Default in `manage.py` | `DEBUG=True`, browsable DRF API renderer, optional `USE_SQLITE_FOR_LOCAL_SETUP=True` offline fallback |
| `production.py` | Default in `wsgi.py` / `asgi.py` | Hardcoded `DEBUG=False`, JSON-only renderer, strict required env vars (fail fast), HTTPS/HSTS/cookie/frame hardening |

---

## 3. Modular App Packages (Phase 2 Scope)

All **10 approved Django apps** from Phase 1 are registered in `LOCAL_APPS` inside `config/settings/base.py` via explicit `AppConfig` classes (`__init__.py` + `apps.py`).

Per Phase 2 rules:
- **No business models, migrations, serializers, views, or URLs** have been created inside `apps/*`.
- Empty placeholder files (`models.py`, `views.py`, `tests.py`) were intentionally omitted until their respective implementation phases (Phase 7+).

---

## 4. API Foundation & Health Check Endpoint

- **Versioned Prefix:** `/api/v1/` mounted in `config/urls.py`.
- **Implemented Endpoint:** `GET /api/v1/health/` (`HealthCheckView` in `config/views.py`)
  - Auth: `AllowAny`, `authentication_classes = []` (overrides global `IsAuthenticated` default).
  - Response (`200 OK`):
    ```json
    {
      "status": "ok",
      "application": "KnowSphere"
    }
    ```
  - Exposes **zero** secrets, database details, stack versions, or internal paths.

---

## 5. Middleware Stack Order

1. `SecurityMiddleware`
2. `WhiteNoiseMiddleware` (serves Django Admin static assets cleanly on Render)
3. `CorsMiddleware` (placed above `CommonMiddleware` per `django-cors-headers` docs)
4. `SessionMiddleware`
5. `CommonMiddleware`
6. `CsrfViewMiddleware`
7. `AuthenticationMiddleware`
8. `MessageMiddleware`
9. `XFrameOptionsMiddleware`

---

## 6. Deployment Readiness Notes

- **WSGI Entry Point:** `gunicorn config.wsgi:application`
- **Static Files:** `STATIC_ROOT = BASE_DIR / "staticfiles"` with `CompressedManifestStaticFilesStorage` (WhiteNoise).
- **Migrations Policy:** Zero business migrations created in Phase 2. Initial Django framework migrations run only after Neon PostgreSQL is connected (or custom `User` model is added at the start of Phase 7 to avoid swapping `AUTH_USER_MODEL` later).
