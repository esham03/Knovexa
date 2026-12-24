# KnowSphere — Remaining Implementation Plan (Phases 11–15)

**Document ID:** `KS-CP-003`  
**Scope:** Phases 11, 12, 13, 14, and 15 *(extracted from `docs/phase-1/PROJECT_ROADMAP.md`; Phase 16 Deployment excluded per scope)*  
**Baseline:** Phases 1–10 complete (see `docs/combined-phases/PHASE_5_TO_10_FINAL_REPORT.md`)  
**Status:** Planning Reference Only *(No implementation started)*  
**Last Updated:** 2026-12-24  

---

## 1. Baseline Already Implemented in Phases 1–10 (Do Not Duplicate)

To avoid rewriting working functionality, Phases 11–15 build directly on the following completed foundation:

- **Backend (`C:\KnowSphere\backend\`):**
  - All 10 Django apps and all 20 core entities migrated (`accounts`, `categories`, `questions`, `articles`, `quizzes`, `results`, `bookmarks`, `current_affairs`, `achievements`, `analytics`).
  - JWT auth lifecycle (`register`, `login`, HttpOnly `ks_refresh_token` cookie rotation, `logout` blacklist, password change/reset, `users/me/`, `users/me/preferences/`, `users/me/deactivate/`).
  - RBAC permission classes (`IsOwnerOrAdmin`, `IsEditorOrAdmin`, `IsAdminRole`) in `config/permissions.py`.
  - Standardized error envelope (`config/exceptions.py`), `StandardPagination`, `/api/v1/health/`.
  - Public read APIs for Categories, Topics, Articles, Facts, basic Current Affairs list/detail, Quizzes, Daily GK Question + check, and full server-evaluated Quiz Attempts + Bookmarks + Student Dashboard analytics.
  - Idempotent `seed_demo_data` management command (16 categories, 8 topics, 6 articles, 8 facts, 4 current affairs, 20 MCQs, 5 quizzes, 6 achievements).
- **Frontend (`C:\KnowSphere\frontend\`):**
  - Liquid Glass design system (`globals.css`), Light/Dark/System themes, `PublicLayout`, `StudentLayout`, `AdminLayout` (shell), `RoleRoute`, `ProtectedRoute`, reusable UI library, `PublicNavbar`, `Footer`.
  - Full Phase 5–10 pages (`HomePage`, trust pages, `CategoriesPage`, `CategoryDetailPage`, `TopicHubPage`, `ArticlesPage`, `ArticleDetailPage`, `FactsPage`, `QuizzesPage`, `QuizDetailPage`, `QuizAttemptPage`, `QuizResultPage`, `CurrentAffairsPage` basic feed, auth pages, `DashboardPage`, `BookmarksPage`, `QuizHistoryPage`).
  - `LiveUpdateOrchestrator` abstraction (`VITE_REALTIME_ENABLED=false`, `fallback_polling` mode).

---

## 2. Phase 11: Admin Dashboard and CMS

### 1. Original Phase Title
**Phase 11: Admin Dashboard and CMS** *(from `docs/phase-1/PROJECT_ROADMAP.md`)*

### 2. Original Objectives
Empower Content Editors and Administrators to manage, verify, deduplicate, and publish platform content safely.

### 3. Detailed Functional Requirements
- **`FR-010`:** Manage platform content (CRUD, categorize, verify, publish, archive).
- **`FR-019`:** Soft deactivation (`is_active=False`) of `Category`, `SubCategory`, `Topic` without losing historical content; warn if published items exist.
- **`FR-055`:** Enforce mandatory `published_date` and ≥ 1 linked `ContentSource` before publishing `CurrentAffair` (`BR-002`).
- **`FR-058`:** Admin Analytics Overview (user counts, active learners, published vs. draft items per module, total quiz attempts, items awaiting review).
- **`FR-059`:** Content publication workflow (`DRAFT → IN_REVIEW → PUBLISHED → ARCHIVED`) with `verified_by` / `last_verified_at` tracking.
- **`FR-060`:** User & role management (`ADMIN` only; search, view, activate/deactivate, assign `EDITOR`/`ADMIN`; guard against deactivating last active superuser).
- **`FR-061`:** Duplicate question detection using existing `Question.normalized_hash` (alert editor before publishing duplicates).
- **`FR-062`:** Stale content review tracking (`next_review_date <= today` filter on `Article`, `Fact`, `Question`).

### 4. Frontend Requirements
- **MVP Baseline (per `UD-010` & `PROJECT_ROADMAP.md`):** Use customized **Django Admin** (`/admin/`) for MVP editorial CMS; no custom React CMS build is required unless `UD-010` is explicitly promoted.
- **Existing `AdminPage.jsx` / `AdminLayout.jsx`:**
  - Keep existing `RoleRoute` (`ADMIN`, `EDITOR`) and `AdminLayout` shell; optionally wire `/admin` React route to display read-only platform overview KPIs (`/api/v1/admin/analytics/overview/`) and a direct link to Django Admin, plus tidy the minor Phase 4 mobile `390px` `"Admin Shell"` badge wrap in `AdminLayout.jsx`.

### 5. Backend Requirements
- Create `admin.py` registrations across all 10 Django apps (currently none exist):
  - `questions`: `QuestionAdmin` with `QuestionOptionInline`, duplicate `normalized_hash` warning/check, stale review filter, difficulty/status filters, bulk workflow actions (`Submit for Review`, `Publish`, `Archive`).
  - `quizzes`: `QuizAdmin` with `QuizQuestionInline` and `BR-007` validation (≥ 1 published active question before `PUBLISHED`).
  - `articles`: `ContentSourceAdmin`, `ArticleAdmin`, `FactAdmin` with source verification filters and stale `next_review_date` filter.
  - `current_affairs`: `CurrentAffairAdmin` enforcing `published_date` + ≥ 1 `ContentSource` (`BR-002`).
  - `categories`: `CategoryAdmin`, `SubCategoryAdmin`, `TopicAdmin` with soft-deactivation actions and delete protection warning.
  - `accounts`: `UserAdmin` (`ADMIN` only) + `"Content Editors"` Django permission group setup (management command or migration/signal) restricting Editors from user/role/system changes.
  - `results`, `bookmarks`, `achievements`, `analytics`: Read-only / configuration admin views.
- Add `/api/v1/admin/analytics/overview/` endpoint (and optional `/api/v1/admin/*` endpoints if React CMS is enabled per `UD-010`).

### 6. Database Requirements
- **No new business models required** (all 20 entities already exist).
- Optional permission group/seed migration or management command (`setup_editorial_groups`) to create the `"Content Editors"` group cleanly.

### 7. API Requirements
- `GET /api/v1/admin/analytics/overview/` (`IsEditorOrAdmin`, scoped for Editors).
- Optional (only if `UD-010` React CMS is approved): `/api/v1/admin/{categories,topics,sources,articles,facts,questions,quizzes,current-affairs,content/stale,users}/`.

### 8. Dependencies on Previous Phases
- Depends on **Phase 7** (20 models & migrations) and **Phase 8** (RBAC `IsEditorOrAdmin`, `IsAdminRole`, custom `User` model).
- Governed by **`UD-010`** (Django Admin MVP vs. React CMS).

### 9. Expected Deliverables
- Customized Django Admin across all 10 apps with inlines, filters, duplicate alerts, and bulk workflow actions.
- `"Content Editors"` permission group + Editor/Admin onboarding guide (`docs/phase-11/`).
- Automated RBAC & validation tests (Editor cannot edit users/roles; `CurrentAffair` cannot publish without date + source).

### 10. Acceptance Criteria
- Editors can create/edit drafts, submit `IN_REVIEW`, spot duplicate `normalized_hash` questions, and filter stale content, while being blocked from user/role management.
- `CurrentAffair` without `published_date` or ≥ 1 `ContentSource` is rejected before `PUBLISHED`.
- `Quiz` without ≥ 1 published active `Question` is rejected before `PUBLISHED`.

---

## 3. Phase 12: Current Affairs and Search

### 1. Original Phase Title
**Phase 12: Current Affairs and Search** *(from `docs/phase-1/PROJECT_ROADMAP.md`)*

### 2. Original Objectives
Deliver full daily/monthly current affairs archives and fast cross-content global search.

### 3. Detailed Functional Requirements
- **`FR-009`:** Search educational content across categories, topics, articles, facts, current affairs, and quizzes.
- **`FR-051`:** Daily current affairs feed ordered by `published_date` descending, grouped/filterable by date.
- **`FR-052`:** Section filtering (`NATIONAL`, `INTERNATIONAL`, `SCIENCE_TECH`, `SPORTS`, `AWARDS_APPOINTMENTS`, `GOVERNMENT_SCHEMES`) + combined date/month/search filters.
- **`FR-053`:** Government Schemes detail view rendering structured `scheme_metadata` (policy objective, ministry, launch date, beneficiaries, official portal).
- **`FR-054`:** Monthly current affairs summaries (`YYYY-MM`) grouped by section with source citations.
- **`FR-056`:** Cross-content global search filtering (`type=all|articles|facts|current_affairs|quizzes|categories|topics`) with pagination & ranking.
- **`FR-057`:** Instant debounced search suggestions (`300ms`, max 8 results grouped by type).

### 4. Frontend Requirements
- **Extend existing `CurrentAffairsPage.jsx`:** Add section filter pills (displaying human-readable labels e.g. `Science & Tech`, `Awards & Appointments` instead of raw enum underscores), date picker, month selector, link to Monthly Digest, and `CurrentAffairDetailPage` (`/current-affairs/:slug`) showing structured `scheme_metadata` tables.
- **New `MonthlySummaryPage.jsx` (`/current-affairs/monthly/:yearMonth`):** Printable-friendly monthly digest grouped by section with source citations.
- **New `SearchPage.jsx` (`/search`):** Search bar + type tabs (`All`, `Articles`, `Facts`, `Current Affairs`, `Quizzes`, `Categories`, `Topics`) + paginated results.
- **Enhance `PublicNavbar.jsx`:** Wire top search icon/bar to debounced `/api/v1/search/suggestions/` dropdown (`300ms`, max 8 items) + Enter to `/search?q=...` (preserving Phase 4 single-line `1024px` navbar & mobile drawer).
- Update `HomePage.jsx` hero search and `ArticlesPage.jsx` search routing where appropriate without duplicating `ArticleListView`.

### 5. Backend Requirements
- **Enhance `apps/current_affairs/views.py` & `urls.py`:**
  - Add `?date=`, `?month=YYYY-MM`, `?search=` filters to existing `CurrentAffairListView`.
  - Add `CurrentAffairMonthsView` (`GET /api/v1/current-affairs/months/`) and `CurrentAffairMonthlySummaryView` (`GET /api/v1/current-affairs/monthly/{year_month}/`).
- **New Search Module (`config/search.py` or dedicated search view):**
  - `GET /api/v1/search/` & `GET /api/v1/search/suggestions/`.
  - Use PostgreSQL Full-Text Search (`SearchVector`, `SearchQuery`, `SearchRank`) + `pg_trgm` trigram similarity on Neon/PostgreSQL, with clean `icontains` fallback when running locally on SQLite (`USE_SQLITE_FOR_LOCAL_SETUP=True`).
  - Strictly filter all results to `status=PUBLISHED` / `is_active=True`.

### 6. Database Requirements
- **PostgreSQL (Neon):** Add `SearchVectorField` + `GinIndex` (or migration-managed `tsvector` + `pg_trgm` extension) on `Article`, `Fact`, `CurrentAffair`, `Quiz` (note: keep migrations portable or guard PostgreSQL-specific `CREATE EXTENSION pg_trgm` / `GinIndex` cleanly when running SQLite locally).

### 7. API Requirements
- `GET /api/v1/current-affairs/?section=&date=&month=YYYY-MM&highlighted=&search=&page=`
- `GET /api/v1/current-affairs/months/`
- `GET /api/v1/current-affairs/monthly/{year_month}/`
- `GET /api/v1/search/?q=&type=&page=&page_size=`
- `GET /api/v1/search/suggestions/?q=&limit=8`

### 8. Dependencies on Previous Phases
- Depends on **Phase 7** (models & basic `current_affairs` endpoints), **Phase 6** (card & Markdown components), and **Phase 11** (editorial publishing controls).

### 9. Expected Deliverables
- Full Current Affairs hub, detail view (with schemes metadata), and Monthly Summary pages.
- Global Search page + header autocomplete suggestions.
- Backend search & monthly archive tests (`docs/phase-12/`).

### 10. Acceptance Criteria
- Combined filters (`section` + `month` + `search`) return accurate `PUBLISHED` entries only.
- Monthly summary groups entries cleanly by section with valid source citations.
- Global search handles empty/short queries gracefully, excludes drafts, and returns suggestions in ≤ 300ms target latency.

---

## 4. Phase 13: Educational Content Population

### 1. Original Phase Title
**Phase 13: Educational Content Population** *(from `docs/phase-1/PROJECT_ROADMAP.md`)*

### 2. Original Objectives
Populate and verify the initial launch knowledge base per `docs/phase-1/CONTENT_STRATEGY.md`.

### 3. Detailed Functional Requirements
- Fulfill `CONTENT_STRATEGY.md` launch targets and `BR-001`–`BR-003`, `BR-006`, `BR-007`, `BR-010`:
  - **10–12 Tier-1 Major Categories** populated across the 16 schema categories (`UD-001`), with ≥ 2 subcategories and topics per populated category.
  - **500 Verified MCQs** (~40% Easy, ~40% Medium, ~20% Hard; 4 options, 1 correct, explanation + `ContentSource`, zero duplicate `normalized_hash`).
  - **50 Educational Articles** (600–1,200 words, structured Markdown, summary, reading time, ≥ 1 `ContentSource`, image alt/attribution if used).
  - **100 Interesting Facts** (~20 per `FactType`: `HISTORICAL`, `SCIENTIFIC`, `INDIAN`, `WORLD`, `GENERAL`, each with verified `ContentSource`).
  - **30 Current Affairs Entries** (balanced across all 6 sections, mandatory `published_date` + ≥ 1 primary `ContentSource`).
  - **25–35 Curated Quizzes** assembled from verified MCQs (category, topic, timed, and Daily Quiz seed queue).
  - **Starter `Achievement` definitions** verified and active.
- **Strict Quality Mandate:** No AI-generated fact may be published without independent human verification against Tier 1/2 authoritative sources (`BR-010`).

### 4. Frontend Requirements
- No new UI pages required; verify existing Phase 5–12 pages render the full 500 MCQ / 50 article / 100 fact / 30 current-affairs dataset cleanly with pagination, topic hubs, and filters.

### 5. Backend Requirements
- Upgrade/expand data-loading fixtures or structured JSON/YAML import management command (replacing or extending `seed_demo_data`) supporting repeatable, idempotent ingestion, duplicate `normalized_hash` pre-flight check, and `ContentSource` validation.
- Export repeatable backup fixture (`dumpdata` / JSON seed bundle excluding PII/credentials).

### 6. Database Requirements
- Populated `ContentSource`, `Category`, `SubCategory`, `Topic`, `Article`, `Fact`, `CurrentAffair`, `Question`, `QuestionOption`, `Quiz`, `QuizQuestion`, and `Achievement` tables in target PostgreSQL database.
- Verify zero duplicate `Question.normalized_hash` values and zero `CurrentAffair` published without `sources`.

### 7. API Requirements
- No new endpoints; verify existing `/api/v1/` list, pagination (`page_size`), filtering, and search endpoints perform efficiently against full launch volume.

### 8. Dependencies on Previous Phases
- Depends on **Phase 11** (editorial CMS & validation rules), **Phase 12** (current affairs & search), and `docs/phase-1/CONTENT_STRATEGY.md`.

### 9. Expected Deliverables
- Verified, human-signed-off launch dataset meeting all quantitative targets (`500` MCQs, `50` articles, `100` facts, `30` current affairs, `25–35` quizzes).
- Repeatable fixture/export script and verification audit log (`docs/phase-13/`).

### 10. Acceptance Criteria
- 100% of published launch items carry human verification (`verified_by` / `last_verified_at`) and credible `ContentSource` citations.
- 0 duplicate `Question.normalized_hash` collisions across the 500 MCQs.
- Every `Quiz` passes `BR-007` and every `CurrentAffair` passes `BR-002`.

---

## 5. Phase 14: Frontend and Backend Integration

### 1. Original Phase Title
**Phase 14: Frontend and Backend Integration** *(from `docs/phase-1/PROJECT_ROADMAP.md`)*

### 2. Original Objectives
Replace any remaining disconnected pieces or polish gaps with live `/api/v1/` integration against target PostgreSQL and refine all UX states.

*(Note: Core integration of Home, Categories, Articles, Facts, Auth, Quizzes, and Dashboard was already completed in Phases 5–10 against local SQLite. Phase 14 closes the remaining integration gaps for Phases 11–13, Neon PostgreSQL, media storage, email delivery, and live edge-case resilience.)*

### 3. Detailed Functional Requirements
- Connect Phase 12 UI (`MonthlySummaryPage`, `SearchPage`, navbar autocomplete, `CurrentAffairDetailPage`) to live `/api/v1/` endpoints.
- Connect real **Neon PostgreSQL** (`UD-002`), transactional email provider (`UD-005` for password reset), and external media CDN/storage (`UD-004`, if editorial images are added).
- Verify token refresh under concurrent API calls, optimistic/consistent bookmark updates, pagination state across back/forward navigation, and graceful error/empty/loading states across every view.
- Integrate or verify optional **Django Channels + WebSocket** backend if promoted into scope (otherwise confirm `LiveUpdateOrchestrator` remains cleanly in `fallback_polling` mode without false connected claims).

### 4. Frontend Requirements
- Ensure zero mocked data remains anywhere in production routes (`DesignSystemPreview` at `/design-system` remains an isolated showcase).
- Fix any remaining UX micro-polish items (e.g., `/articles` live debounced search vs. Enter, `AdminLayout` mobile pill spacing, Recharts initial paint sizing).
- Verify CORS + `withCredentials: true` cookie behavior across staging origins (Vercel preview ↔ Render staging).

### 5. Backend Requirements
- Connect Django `development` / `staging` settings to **Neon PostgreSQL** (`DB_SSLMODE=require`), run clean migrations from scratch, and verify query counts (`select_related` / `prefetch_related` — `NFR-007`).
- Configure `drf-spectacular` OpenAPI 3 schema (`/api/v1/schema/` & `/api/v1/docs/`) as planned in Phase 7 roadmap/NFR-027.
- Verify transactional email password reset end-to-end.

### 6. Database Requirements
- Clean schema migration on **Neon PostgreSQL** with all GIN/B-Tree indexes and `pg_trgm` extension active.
- Seed launch dataset (from Phase 13) into staging Neon database.

### 7. API Requirements
- Full `/api/v1/` contract parity verified against `docs/phase-1/API_SPECIFICATION.md` and generated OpenAPI schema.

### 8. Dependencies on Previous Phases
- Depends on **Phases 5–10** (already built), **Phase 11**, **Phase 12**, and **Phase 13** (content dataset).

### 9. Expected Deliverables
- Fully integrated staging environment (Frontend ↔ Django API ↔ Neon PostgreSQL).
- Generated OpenAPI schema & integration verification checklist (`docs/phase-14/`).

### 10. Acceptance Criteria
- Complete end-to-end learner and editor journeys execute against Neon PostgreSQL without console errors, unhandled 4xx/5xx responses, or CORS/cookie failures.
- Zero N+1 query regressions on list/detail endpoints.

---

## 6. Phase 15: Testing, Security, SEO, and Performance

### 1. Original Phase Title
**Phase 15: Testing, Security, SEO, and Performance** *(from `docs/phase-1/PROJECT_ROADMAP.md`)*

### 2. Original Objectives
Validate functional correctness, security posture, accessibility, SEO, and Core Web Vitals before production deployment.

### 3. Detailed Functional Requirements
- Satisfy all `NON_FUNCTIONAL_REQUIREMENTS.md` targets (`NFR-001` through `NFR-036`):
  - **Testing (`NFR-025`):** ≥ 80% backend line coverage on critical flows (auth, RBAC, quiz grading, zero answer leakage, current affairs validation, search); automated frontend unit & E2E smoke tests.
  - **Security (`NFR-008`–`NFR-015`):** `python manage.py check --deploy`, security headers (`HSTS`, `X-Frame-Options: DENY`, `nosniff`, CSP/CORS allowlist), rate-limit verification, XSS/input validation audit, zero secrets in Git, zero pre-submit quiz answer leakage.
  - **Performance (`NFR-001`–`NFR-007`):** Core Web Vitals (`LCP ≤ 2.5s`, `INP ≤ 200ms`, `CLS ≤ 0.1`), API p95 ≤ `300ms`, quiz grading p95 ≤ `500ms`, initial JS bundle ≤ `250 KB` gzipped (split Vite/Rolldown vendor chunks so uncompressed main chunk stays under `500 kB` warning threshold).
  - **Accessibility (`NFR-028`–`NFR-029`):** WCAG 2.2 AA contrast, keyboard navigation, screen-reader landmarks, reduced motion across all pages.
  - **SEO (`NFR-032`):** Lighthouse SEO ≥ 90, dynamic Open Graph & `<meta name="description">` per article/category/current-affair, `robots.txt`, and `sitemap.xml`.
  - **Reliability (`NFR-023`):** Execute a PostgreSQL backup restore drill on Neon before launch.

### 4. Frontend Requirements
- Configure `vite.config.js` manual `rolldownOptions.output.codeSplitting` / `manualChunks` to eliminate the >500 kB uncompressed main chunk warning.
- Add `robots.txt`, dynamic meta/Open Graph tags on public routes, and verify `sitemap.xml` linkage.
- Run `npm run lint` (`oxlint`), `node --test`, Lighthouse audit, and automated/manual Playwright responsive & keyboard checks (`1440×900`, `1024×768`, `768×1024`, `390×844`).

### 5. Backend Requirements
- Expand `pytest` / Django test suite to cover Phase 11–12 features (admin permissions, search ranking/draft exclusion, monthly summaries) and measure coverage (`coverage.py`).
- Add dynamic `/sitemap.xml` (Django `sitemaps` or custom XML endpoint covering published categories, articles, quizzes, current affairs).
- Run `manage.py check --deploy` and `assertNumQueries` benchmarks.

### 6. Database Requirements
- Verify query plans (`EXPLAIN ANALYZE`) on search, category counts, and dashboard analytics in Neon PostgreSQL.
- Perform and document a Neon branch/snapshot restore test (`RPO ≤ 24h`, `RTO ≤ 4h`).

### 7. API Requirements
- Load/latency benchmark on `/api/v1/` core read & `/attempts/{id}/submit/` endpoints.
- Rate-limit verification on `/auth/*` and `/quizzes/daily-question/check/`.

### 8. Dependencies on Previous Phases
- Depends on **Phase 14** (fully integrated staging application).

### 9. Expected Deliverables
- Comprehensive QA, Security, SEO, Performance, and Accessibility Sign-Off Reports (`docs/phase-15/`):
  - Backend coverage report (≥ 80% critical flows)
  - Lighthouse & Core Web Vitals report
  - OWASP & `check --deploy` audit log
  - Neon backup restore verification log
  - Closed Critical/High defect backlog

### 10. Acceptance Criteria
- **0 Critical or High** open defects or security findings.
- Backend critical test coverage ≥ **80%**; `oxlint` 0 warnings/errors; `vite build` clean without chunk warnings.
- Lighthouse SEO ≥ **90**, WCAG 2.2 AA audit passes on core user journeys, and Core Web Vitals meet `LCP ≤ 2.5s`, `INP ≤ 200ms`, `CLS ≤ 0.1`.

---

## 7. Summary Dependency Sequence (Phases 11–15)

```text
Phases 1–10 (Complete)
   ├──▶ Phase 11 (Admin Dashboard & CMS)
   │       └──▶ Phase 12 (Current Affairs & Search)
   │               └──▶ Phase 13 (Content Population: 500 MCQs, 50 Articles, 100 Facts, 30 CA)
   │                       └──▶ Phase 14 (Full Integration + Neon PG + OpenAPI)
   │                               └──▶ Phase 15 (Testing, Security, SEO & Performance)
```

*(Phase 16: Deployment and Launch is intentionally excluded from this plan per scope.)*
