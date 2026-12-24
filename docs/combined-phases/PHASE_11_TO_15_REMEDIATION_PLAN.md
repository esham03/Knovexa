# KnowSphere — Phase 11–15 Remediation Plan

**Date:** 2026-12-24  
**Scope:** Phases 11–15 Remediation, QA & Verification (Phase 16 Deployment excluded)

---

## 1. Verified Working Features (Baseline)
- **Migrations & Models:** `manage.py makemigrations --check --dry-run` reports `No changes detected` across all 10 Django apps and 20 models.
- **Django Admin & Editorial Group:** All models registered in Django Admin; `setup_editorial_groups` creates `"Content Editors"` with 27 scoped permissions.
- **Content Importer:** `import_gk_corpus` runs idempotently, validates `ContentSource` and `BR-002`/`BR-007`, deduplicates via `normalized_hash`/slug, and defaults new entries to `IN_REVIEW`.
- **Frontend Build & Lint:** `oxlint` passes with 0 warnings/errors across 98 files; `realtime.test.js` passes 9/9; `vite build` succeeds with Rolldown vendor chunk splitting (`vendor-charts` 448.91 kB, zero `>500 kB` warnings).
- **Automated Backend Tests:** 12/12 existing tests pass (`config.tests` + `config.test_phase11_15`).

---

## 2. Defects, Gaps & Risks Discovered During Inspection

| ID | Priority | Finding | Remediation Action |
|---|---|---|---|
| **REM-01** | Priority 1 | Previous live HTTP probe exited 1 because `runserver` port binding was blocked inside the network-restricted sandbox (`BypassSandbox: false`). | Re-run live Django & Vite HTTP probes with `BypassSandbox: true` and verify every endpoint (`/api/v1/health/`, `/api/v1/admin/analytics/overview/`, `/api/v1/search/`, `/api/v1/search/suggestions/`, `/api/v1/schema/`, `/api/v1/docs/`, `/api/v1/redoc/`, `/sitemap.xml`, `/robots.txt`). Document `/api/v1/` root behavior. |
| **REM-02** | Priority 2 | Overall backend coverage is **78%** (target **≥ 80%**), with uncovered branches in `accounts/views.py` (58%), `analytics/views.py` (49%), `articles/views.py` (57%), `import_gk_corpus.py` (46%), `articles/admin.py` (44%), `current_affairs/admin.py` (39%), and `questions/admin.py` (49%). | Add meaningful unit & integration tests covering auth lifecycle, dashboard analytics, article/fact views, admin actions/filters (`BR-002`, `BR-007`, duplicate hash, stale review), media upload edge cases, and `import_gk_corpus` full entity types + `--report-only` + rejections. |
| **REM-03** | Priority 6 | `drf_spectacular` emits `W001`/`W002` warnings for `APIView` classes without `serializer_class` or `@extend_schema` on Phase 11–12/14 views (`HealthCheckView`, `AdminAnalyticsOverviewView`, `GlobalSearchView`, `SearchSuggestionsView`). | Add lightweight response serializers / `@extend_schema` annotations on those views so OpenAPI schema docs are complete and clean. |
| **REM-04** | Priority 9 | `RouteTitleSync` in `AppRouter.jsx` updates `<title>`, `meta[name="description"]`, `og:title`, and `og:description`, but does not yet set `<link rel="canonical">`. | Add `<link rel="canonical">` management in `RouteTitleSync`. |
| **REM-05** | Priority 7 | Previous `browser` subagent failed with `RESOURCE_EXHAUSTED (code 429)`. | Re-attempt `browser` subagent or record `BLOCKED` status honestly with reproducible manual QA steps if quota remains exhausted. |
| **REM-06** | Priority 5/6/11 | No `.env` exists for Neon PostgreSQL, SMTP/Resend/Brevo, or S3/R2; Phase 13 corpus is at 16 categories, 12 articles, 18 facts, 35 MCQs, 8 quizzes, 6 current affairs. | Keep integrations configured via env vars without faking live connectivity; document Neon backup/restore procedure and validate local SQLite backup/restore; report exact corpus counts and prioritized acquisition plan. |

---

## 3. Execution Order
1. Verify live HTTP probes (`REM-01`).
2. Fix `RouteTitleSync` canonical URL (`REM-04`) and `drf_spectacular` schema annotations on key views (`REM-03`).
3. Expand backend test suite (`REM-02`) and re-run `coverage`, `check --deploy`, `oxlint`, `realtime.test.js`, `vite build`, and SQLite backup/restore validation.
4. Attempt Browser QA (`REM-05`) and finalize `PHASE_11_TO_15_REMEDIATION_REPORT.md` & `PHASE_11_TO_15_FINAL_VERIFICATION_CHECKLIST.md`.
