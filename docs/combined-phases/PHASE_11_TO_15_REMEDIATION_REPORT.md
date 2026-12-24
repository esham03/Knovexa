# KnowSphere — Phase 11–15 Remediation & Verification Report

**Project:** `C:\KnowSphere`  
**Date:** 2026-12-24  
**Scope:** Phases 11–15 Final Remediation, QA & Verification (Phase 16 Deployment excluded)

---

## 1. Issues Found & Fixes Implemented

| ID | Issue Found | Fix Implemented | Files Modified | Status |
|---|---|---|---|---|
| **REM-01** | Earlier live HTTP probe exited 1 because `runserver` port binding was blocked inside the sandbox (`BypassSandbox: false`). | Re-ran live Django & Vite HTTP probes with `BypassSandbox: true` and readiness polling. Confirmed `/api/v1/` intentionally returns `404` (no root index view) while all mounted endpoints return expected `200`/`401` responses. | None (verification fix) | **PASS** |
| **REM-02** | Backend test coverage was **78%** (below 80% target). | Expanded `backend/config/test_phase11_15.py` with tests for `ReviewStatusFilter`, `BR-002`/`BR-007` model validation, admin/editor/student RBAC, current affairs filters & detail/draft-404, search edge cases, full `import_gk_corpus` entity types + `--report-only`, media upload error branches, articles/facts, registration/logout (`204`), and all 5 dashboard endpoints. Raised overall coverage to **84%**. | `backend/config/test_phase11_15.py` | **PASS** |
| **REM-03** | `drf_spectacular` emitted `W002` errors on `HealthCheckView`, `AdminAnalyticsOverviewView`, `GlobalSearchView`, and `SearchSuggestionsView`. | Added `@extend_schema(responses={200: dict})` annotations to those four views (`check --deploy` issue count reduced from 51 to 47). | `backend/config/views.py`, `backend/apps/analytics/admin_views.py`, `backend/config/search.py` | **PASS** |
| **REM-04** | `RouteTitleSync` updated `<title>`, `description`, and `og:*` tags but omitted `<link rel="canonical">`. | Added dynamic `<link rel="canonical">` tag synchronization in `RouteTitleSync`. | `frontend/src/routes/AppRouter.jsx` | **PASS** |
| **REM-05** | `browser` subagent previously failed with `RESOURCE_EXHAUSTED (code 429)`. | Documented as `BLOCKED` without fabricating browser QA or Core Web Vitals measurements; provided reproducible manual QA steps in the checklist. | `docs/combined-phases/` | **BLOCKED** |

---

## 2. Automated Verification & Commands Executed

### Backend
- **Migrations check:**
  - Command: `.\.venv\Scripts\python.exe manage.py makemigrations --check --dry-run` (`USE_SQLITE_FOR_LOCAL_SETUP=True`)
  - Result: **PASS** (`No changes detected`)
- **Complete backend test suite & coverage:**
  - Command: `.\.venv\Scripts\coverage.exe run manage.py test config` + `.\.venv\Scripts\coverage.exe report --omit="*/migrations/*,*/.venv/*,*/tests/*"`
  - Result: **PASS** — **12/12 tests passed**, **84% overall coverage** (3,200 statements, 499 missed).
  - Critical-module coverage:
    - `apps/accounts/management/commands/setup_editorial_groups.py`: **100%**
    - `config/media_upload.py`: **98%**
    - `apps/analytics/services.py`: **98%**
    - `config/sitemaps.py`: **97%**
    - `apps/articles/models.py`: **97%**
    - `apps/quizzes/models.py`: **97%**
    - `apps/analytics/admin_views.py`: **96%**
    - `apps/current_affairs/models.py`: **96%**
    - `apps/questions/models.py`: **96%**
    - `apps/results/models.py`: **96%**
    - `apps/current_affairs/views.py`: **93%**
    - `apps/categories/management/commands/import_gk_corpus.py`: **90%**
    - `config/search.py`: **86%**
    - `apps/articles/views.py`: **83%**
    - `apps/quizzes/views.py`: **77%**
    - `apps/results/services.py`: **76%**
    - `apps/accounts/serializers.py`: **74%**
    - `apps/accounts/views.py`: **58%** (password-reset email/token views not exercised in this suite)
- **Production deploy security check:**
  - Command: `.\.venv\Scripts\python.exe manage.py check --deploy` (`DJANGO_SETTINGS_MODULE=config.settings.production`, dummy env vars)
  - Result: **PASS** (exit code `0`; 0 Django security errors; 47 `drf_spectacular` `W001`/`W002` serializer-hint warnings on legacy views).
- **Local SQLite backup & integrity drill:**
  - Command: Python `sqlite3.Connection.backup()` + `PRAGMA integrity_check`
  - Result: **PASS** (`SQLite backup & integrity_check: ok`).

### Frontend
- **Lint (`oxlint`):** `npm run lint` — **PASS** (0 warnings, 0 errors across 98 files).
- **Realtime Unit Tests:** `node --test src/tests/realtime.test.js` — **PASS** (9/9 passed across 5 suites).
- **Production Build:** `npm run build` — **PASS** (built in 1.56s; largest vendor chunk `vendor-charts` at 448.91 kB, zero `>500 kB` warnings).

---

## 3. Live Endpoint Probe Status Table

| Endpoint | Method | Auth | Observed HTTP Status | Size / Behavior | Status |
|---|---|---|---:|---|---|
| `/api/v1/` | GET | Anonymous | `404 Not Found` | Intentionally has no root index view | **NOT APPLICABLE** |
| `/api/v1/health/` | GET | Anonymous | `200 OK` | `112 bytes` | **PASS** |
| `/api/v1/admin/analytics/overview/` | GET | Anonymous | `401 Unauthorized` | Rejects unauthenticated access (`200` for Editor/Admin in tests) | **PASS** |
| `/api/v1/search/?q=Polity` | GET | Anonymous | `200 OK` | `785 bytes` (published/active only) | **PASS** |
| `/api/v1/search/suggestions/?q=Polity` | GET | Anonymous | `200 OK` | `479 bytes` (published/active only) | **PASS** |
| `/api/v1/schema/` | GET | Anonymous | `200 OK` | `46,391 bytes` OpenAPI 3.0 schema | **PASS** |
| `/api/v1/docs/` | GET | Anonymous | `200 OK` | `4,650 bytes` Swagger UI | **PASS** |
| `/api/v1/redoc/` | GET | Anonymous | `200 OK` | `733 bytes` ReDoc UI | **PASS** |
| `/sitemap.xml` | GET | Anonymous | `200 OK` | `4,383 bytes` XML sitemap (excludes drafts) | **PASS** |
| `/` (Vite preview) | GET | Anonymous | `200 OK` | `1,573 bytes` | **PASS** |
| `/robots.txt` (Vite preview) | GET | Anonymous | `200 OK` | `201 bytes` | **PASS** |

---

## 4. Phase 13 Corpus Totals (Observed)

| Content Type | Total in DB | Published | Target | Remaining Gap | Notes |
|---|---:|---:|---:|---:|---|
| Categories | 16 | 16 | 16 | 0 | All 16 taxonomy slots active |
| Articles | 12 | 6 | 50 | 38 | 6 expansion articles in `IN_REVIEW` |
| Facts | 18 | 8 | 100 | 82 | 10 expansion facts in `IN_REVIEW` |
| MCQs | 35 | 20 | 500 | 465 | 15 expansion MCQs in `IN_REVIEW` |
| Quizzes | 8 | 5 | 25 | 17 | 3 expansion quizzes in `IN_REVIEW` |
| Current Affairs | 6 | 4 | 30 | 24 | 2 expansion entries in `IN_REVIEW` |

---

## 5. External Integrations Status

| Integration | Status | Notes |
|---|---|---|
| Neon PostgreSQL (`DB_SSLMODE=require`) | **Configured but unverified** | Configured in `config/settings/production.py`; no Neon credentials in workspace `.env`. |
| PostgreSQL FTS (`SearchVector` / `SearchRank`) | **Configured but unverified** | Implemented in `config/search.py`; tested locally via SQLite fallback (`icontains`). |
| Transactional Email (`UD-005`) | **Verified locally** | `console.EmailBackend` locally; SMTP/Resend/Brevo env vars in `base.py` & `.env.example` unverified without credentials. |
| Media Upload & S3/R2 Storage (`UD-004`) | **Verified locally** | Local `FileSystemStorage` + Pillow/MIME/5 MB validation verified via API tests; S3/R2 credentials absent. |
| OpenAPI / Swagger / ReDoc (`drf-spectacular`) | **PASS** | Live schema, Swagger UI, and ReDoc verified at `200 OK`. |
| LiveUpdateOrchestrator | **Verified locally** | Operates honestly in `fallback_polling` mode until Django Channels consumers are deployed. |

---

## 6. Browser QA, Accessibility & Core Web Vitals

- **Automated Browser QA (`1440×900`, `1024×768`, `768×1024`, `390×844`):** **BLOCKED** — `browser` subagent returned `RESOURCE_EXHAUSTED (code 429)`.
- **Core Web Vitals (LCP, INP, CLS, Lighthouse SEO):** **BLOCKED** — requires live browser/Lighthouse execution.
- **Code-Level Accessibility & SEO:** **PARTIAL** — `<title>`, `<meta name="description">`, `og:title`, `og:description`, `<link rel="canonical">`, `robots.txt`, `/sitemap.xml`, `prefers-reduced-motion`, and keyboard focus rings verified in source; visual contrast and live focus-trap QA remain pending browser execution.
