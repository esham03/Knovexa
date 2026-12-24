# KnowSphere — Phase 11–15 Final Verification Checklist

**Legend:** `PASS` | `FAIL` | `PARTIAL` | `BLOCKED` | `NOT VERIFIED` | `NOT APPLICABLE`

| Area | Check | Status | Evidence / Blocker |
|---|---|---|---|
| **Priority 1** | Live Django endpoints (`/health/`, `/search/`, `/suggestions/`, `/schema/`, `/docs/`, `/redoc/`, `/sitemap.xml`, `/admin/analytics/overview/`) | **PASS** | Verified `200` / `401` via live `runserver` probe |
| **Priority 1** | Live Vite `/robots.txt` & `/` preview | **PASS** | Verified `200` via `vite preview` |
| **Priority 2** | Backend test suite (`config.tests` + `config.test_phase11_15`) | **PASS** | 12/12 tests passed |
| **Priority 2** | Backend coverage ≥ 80% | **PASS** | **84%** overall coverage (`3200` stmts, `499` missed) |
| **Priority 3** | Django Admin registrations, `Content Editors` group (27 perms), `BR-002`/`BR-007`, `normalized_hash`, `next_review_date`, `/admin/analytics/overview/` | **PASS** | Verified via automated tests and `setup_editorial_groups` |
| **Priority 4** | Current Affairs filters (`?date=`, `?month=`), monthly digest, global search & suggestions (no draft leaks) | **PASS** | Verified via API tests & live probes (SQLite fallback) |
| **Priority 4** | PostgreSQL FTS (`SearchVector` / `SearchRank`) against live Neon | **BLOCKED** | Neon PostgreSQL credentials not present in workspace |
| **Priority 5** | `import_gk_corpus` idempotency, `--dry-run`, `--report-only`, `ContentSource` & `IN_REVIEW` enforcement | **PASS** | Verified via CLI and automated tests |
| **Priority 5** | Full Phase 13 numerical corpus targets (500 MCQs, 50 articles, 100 facts, 30 CA, 25 quizzes) | **PARTIAL** | 16 categories, 12 articles, 18 facts, 35 MCQs, 8 quizzes, 6 CA; gaps documented honestly |
| **Priority 6** | OpenAPI (`/schema/`, `/docs/`, `/redoc/`), local media upload validation, local console email config | **PASS** | Verified via tests and live probes |
| **Priority 6** | Live Neon, production SMTP/Resend/Brevo, and S3/R2 connectivity | **BLOCKED** | Pending production `.env` credentials |
| **Priority 7** | Interactive Browser QA across `1440×900`, `1024×768`, `768×1024`, `390×844` | **BLOCKED** | `browser` subagent quota `429 RESOURCE_EXHAUSTED` |
| **Priority 8** | Code-level WCAG 2.2 AA & frontend `oxlint` | **PARTIAL** | `oxlint` 0 errors; live screen-reader/focus-trap QA pending browser |
| **Priority 9** | Frontend build, Rolldown chunking, `robots.txt`, `/sitemap.xml`, canonical & OG meta tags | **PASS** | `vite build` 1.56s, largest chunk `448.91 kB` |
| **Priority 9** | Core Web Vitals (LCP, INP, CLS) & Lighthouse SEO score | **BLOCKED** | Pending live browser/Lighthouse run |
| **Priority 10** | `manage.py check --deploy` & OWASP/RBAC review | **PASS** | Exited `0` with 0 Django security errors |
| **Priority 11** | Local SQLite backup & `PRAGMA integrity_check` | **PASS** | `SQLite backup & integrity_check: ok` |
| **Priority 11** | Live Neon backup/restore drill | **BLOCKED** | Neon credentials not present in workspace |

---

## Reproducible Manual Browser QA Steps (When Quota Resets / Before Phase 16)
1. Start backend: `cd C:\KnowSphere\backend; $env:USE_SQLITE_FOR_LOCAL_SETUP='True'; .\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000`
2. Start frontend: `cd C:\KnowSphere\frontend; npm run dev -- --host 127.0.0.1 --port 5173`
3. Open `http://127.0.0.1:5173` in Chrome DevTools at `1440×900`, `1024×768`, `768×1024`, and `390×844`.
4. Verify zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`), Light/Dark theme persistence, `/search` debounced autocomplete, `/current-affairs` filters & `/current-affairs/monthly/2025-05`, `/dashboard` & `/admin` redirect when logged out, and run Lighthouse on `/` for LCP, INP, CLS, and SEO score.
