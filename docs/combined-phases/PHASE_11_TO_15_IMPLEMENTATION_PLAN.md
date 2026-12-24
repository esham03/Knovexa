# KnowSphere — Implementation Plan (Phases 11–15)

**Document ID:** `KS-CP-004`  
**Scope:** Phases 11, 12, 13, 14, and 15 *(Phase 16 Deployment excluded)*  
**Baseline:** Phases 1–10 complete (`docs/combined-phases/PHASE_5_TO_10_FINAL_REPORT.md`, `docs/combined-phases/REMAINING_PHASES_11_TO_15_PLAN.md`)  
**Last Updated:** 2026-12-24  

---

## Execution Sequence

1. **Phase 11 — Admin Dashboard & CMS:**
   - Implement `admin.py` across all 10 Django apps (`accounts`, `categories`, `questions`, `articles`, `quizzes`, `results`, `bookmarks`, `current_affairs`, `achievements`, `analytics`) with inlines (`QuestionOptionInline`, `QuizQuestionInline`), fieldsets, search, status/stale/date filters, `BR-002` & `BR-007` publish validations, duplicate `normalized_hash` warnings, and `"Content Editors"` permission group (`setup_editorial_groups` command).
   - Implement `GET /api/v1/admin/analytics/overview/` (`IsEditorOrAdmin`) and connect `AdminPage.jsx` to real DB analytics + link to Django Admin (preserving `UD-010` Django Admin MVP decision; tidy mobile `"Admin Shell"` badge in `AdminLayout.jsx`).
2. **Phase 12 — Current Affairs & Advanced Search:**
   - Enhance `apps/current_affairs` with `?date=`, `?month=YYYY-MM`, `?search=`, `months/` and `monthly/<year_month>/` endpoints, plus `CurrentAffairDetailPage` (`/current-affairs/:slug`, structured `scheme_metadata`), and `MonthlySummaryPage` (`/current-affairs/monthly/:yearMonth`).
   - Implement `GET /api/v1/search/` & `GET /api/v1/search/suggestions/` with PostgreSQL Full-Text Search (`SearchVector`, `SearchRank`) + `pg_trgm` support and clean SQLite `icontains` fallback for offline local dev.
   - Implement `SearchPage.jsx` (`/search`) and debounced header search suggestions in `PublicNavbar.jsx`.
3. **Phase 13 — Educational Content Population:**
   - Build a repeatable, idempotent content import/validation management command (`import_gk_corpus` / structured data loader) supporting incremental imports, `ContentSource` checks, duplicate `normalized_hash` rejection, verification statuses (`DRAFT`, `IN_REVIEW`, `PUBLISHED`, `ARCHIVED`), and count/rejection reporting.
   - Expand the factually verified educational dataset honestly with primary/secondary `ContentSource` citations, clearly distinguishing AI-assisted/unreviewed drafts from human-verified entries (`BR-010`).
4. **Phase 14 — Frontend & Backend Integration:**
   - Integrate `drf-spectacular` (`/api/v1/schema/`, `/api/v1/docs/`, `/api/v1/redoc/`).
   - Implement configurable transactional email backend (`UD-005`: Console / SMTP / Resend HTTP API via env vars) and configurable media storage (`UD-004`: Local dev media + S3-compatible/R2 settings + image upload validation endpoint).
   - Prepare Neon PostgreSQL configuration & PG search migration/index helpers; keep `LiveUpdateOrchestrator` honestly in `fallback_polling` mode until Django Channels ASGI/Redis is configured.
   - Connect all Phase 11–13 frontend views cleanly with zero mock data.
5. **Phase 15 — Testing, Security, SEO & Performance:**
   - Expand Django test suite and measure coverage (`coverage.py` ≥ 80% target on critical backend logic).
   - Run `manage.py check --deploy`, OWASP & rate-limit audit, Vite/Rolldown vendor chunk splitting (`vite.config.js`), `robots.txt`, dynamic `/sitemap.xml`, per-route meta/Open Graph tags, and live Chrome QA across `1440×900`, `1024×768`, `768×1024`, `390×844` (including Lighthouse/Web Vitals & accessibility checks).
