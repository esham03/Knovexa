# KnowSphere — Project Implementation Roadmap

**Document ID:** `KS-P1-011`  
**Phase:** Phase 1 — Requirements Analysis & Project Planning  
**Version:** 1.0  
**Status:** Draft for Stakeholder Approval  
**Last Updated:** 2026-12-24  

---

## 1. Timeline Overview

The roadmap covers all **16 structured delivery phases** across an estimated **16–18 week** end-to-end timeline for a solo developer / small student engineering team working consistently (or **10–12 weeks** for a focused full-time pair).

*Note: Phase 1 is complete only after stakeholder sign-off. **Phase 2 must not begin automatically.***

```mermaid
flowchart LR
    P1["P1: Planning (Wk 1)"] --> P2["P2: Setup (Wk 2)"]
    P2 --> P3["P3: UI/UX System (Wk 2-3)"]
    P2 --> P7["P7: Django & DB (Wk 3-5)"]
    P3 --> P4["P4: React Foundation (Wk 3-4)"]
    P4 --> P5["P5: Homepage & Public (Wk 4-5)"]
    P5 --> P6["P6: GK Content UI (Wk 5-6)"]
    P7 --> P8["P8: Auth & JWT (Wk 5-6)"]
    P8 --> P9["P9: Quiz Engine (Wk 7-8)"]
    P9 --> P10["P10: Student Dashboard (Wk 9-10)"]
    P7 --> P11["P11: Admin / CMS (Wk 7-9)"]
    P7 --> P12["P12: Current Affairs & Search (Wk 8-10)"]
    P11 --> P13["P13: Content Population (Wk 10-13)"]
    P6 --> P14["P14: Integration (Wk 11-13)"]
    P9 --> P14
    P10 --> P14
    P12 --> P14
    P13 --> P14
    P14 --> P15["P15: QA, Security, SEO (Wk 14-15)"]
    P15 --> P16["P16: Deploy & Launch (Wk 16)"]
```

### Critical Path
`P1 (Planning) → P2 (Environment Setup) → P7 (Django & PostgreSQL) → P8 (Auth & JWT) → P9 (Quiz Engine) → P10 (Dashboard) → P14 (Full Integration) → P15 (Testing, Security, Performance) → P16 (Deployment & Launch)`

**Parallelizable Track:** UI/UX Design System (`P3`), React Foundation (`P4`), Homepage (`P5`), GK Content UI (`P6`), and Content Authoring preparation (`P13` research drafts) can progress in parallel with backend phases (`P7–P9`) using mocked/contract-matched JSON from `API_SPECIFICATION.md`.

---

## 2. Detailed 16-Phase Delivery Plan

| Phase | Est. Duration | Primary Dependencies |
| --- | --- | --- |
| **Phase 1: Requirements Analysis & Planning** | Week 1 (Complete) | None |
| **Phase 2: Project Architecture & Environment Setup** | 0.5–1 week (Wk 2) | Phase 1 approved + `UD-002`/`UD-003` |
| **Phase 3: UI/UX Design System** | 1 week (Wk 2–3) | Phase 2 |
| **Phase 4: React Frontend Foundation** | 1 week (Wk 3–4) | Phase 2, Phase 3 |
| **Phase 5: Homepage & Public Pages** | 1 week (Wk 4–5) | Phase 4 |
| **Phase 6: GK Learning & Content System (UI)** | 1–1.5 weeks (Wk 5–6) | Phase 4, Phase 5 |
| **Phase 7: Django Backend & Database** | 2 weeks (Wk 3–5) | Phase 2, `DATABASE_DESIGN.md` |
| **Phase 8: Authentication & User Management** | 1.5 weeks (Wk 5–6) | Phase 7, `UD-005`/`UD-007` |
| **Phase 9: Quiz Engine** | 2 weeks (Wk 7–8) | Phase 7, Phase 8, `UD-008` |
| **Phase 10: Student Dashboard** | 1.5 weeks (Wk 9–10) | Phase 8, Phase 9 |
| **Phase 11: Admin Dashboard & CMS** | 1.5–2 weeks (Wk 7–9) | Phase 7, Phase 8, `UD-010` |
| **Phase 12: Current Affairs & Search** | 1.5 weeks (Wk 8–10) | Phase 7, Phase 11 |
| **Phase 13: Educational Content Population** | 3–4 weeks (Wk 10–13, starts earlier in prep) | Phase 11, `CONTENT_STRATEGY.md` |
| **Phase 14: Frontend & Backend Integration** | 2 weeks (Wk 11–13) | Phases 5, 6, 8, 9, 10, 12, 13 (seed) |
| **Phase 15: Testing, Security, SEO & Performance** | 2 weeks (Wk 14–15) | Phase 14 |
| **Phase 16: Deployment & Launch** | 1 week (Wk 16) | Phase 15 |

---

### Phase 1: Requirements Analysis and Planning *(Current Phase)*
- **Objectives:** Establish unified requirements, design direction, DB/API/architecture plans, content governance, and roadmap before writing code.
- **Tasks:** Inspect workspace; author all 12 planning documents; reconcile inconsistencies; document unresolved decisions.
- **Deliverables:** `C:\KnowSphere\docs\phase-1\` (12 complete Markdown docs).
- **Dependencies:** None.
- **Completion Criteria:** All 12 documents verified internally consistent; stakeholder review and approval granted.

### Phase 2: Project Architecture and Environment Setup
- **Objectives:** Configure clean development environments for frontend, backend, database, linting, and Git workflow.
- **Tasks:** Resolve `UD-002` (Neon/Supabase) and `UD-003` (JS vs TS); install planned frontend packages (Tailwind CSS, React Router DOM, Axios, TanStack Query, Lucide React, Recharts) into existing `frontend/`; initialize `backend/` virtualenv, Django, DRF, Simple JWT, `psycopg`, CORS, `drf-spectacular`; configure `.env.example` files and Git `.gitignore`.
- **Deliverables:** Runnable empty dev servers, verified DB connectivity, lint config, `.env.example` templates.
- **Dependencies:** Phase 1 approved.
- **Completion Criteria:** Frontend serves cleanly; Django connects to PostgreSQL and passes `manage.py check`; no secrets committed.

### Phase 3: UI/UX Design System
- **Objectives:** Translate `UI_UX_GUIDELINES.md` into Tailwind theme tokens, typography, and foundational UI wireframes/component specs.
- **Tasks:** Configure brand color tokens (`#183B66`, `#4D8DCE`, `#F59E0B`, `#F7F9FC`, `#FFFFFF`, `#172033`), typography, spacing, focus rings, button/card/badge/input styles, responsive breakpoint rules; sketch key page wireframes (Homepage, Article, Quiz, Dashboard).
- **Deliverables:** Tailwind theme configuration, reusable design token documentation/story preview page, low/mid-fi page wireframes.
- **Dependencies:** Phase 2.
- **Completion Criteria:** Contrast ratios verified (WCAG AA); reusable UI tokens ready for React components.

### Phase 4: React Frontend Foundation
- **Objectives:** Build the core SPA shell, routing, layouts, API client, and shared UI primitives.
- **Tasks:** Implement `PublicLayout`, `AuthLayout`, `QuizFocusLayout`, `DashboardLayout`; responsive Header/Drawer/Footer; `Axios` instance with interceptor scaffold; `TanStack Query` provider; `ErrorBoundary`, `Toast`, `Skeleton`, `EmptyState`, `Button`, `Card`, `Badge`, `Modal` primitives.
- **Deliverables:** Working routed SPA shell with placeholder views and responsive navigation.
- **Dependencies:** Phase 2, Phase 3.
- **Completion Criteria:** Zero console/lint errors; smooth desktop/tablet/mobile nav; code splitting configured.

### Phase 5: Homepage and Public Pages
- **Objectives:** Implement the landing page and static trust pages (About, Editorial Policy, Sources, Contact/Privacy).
- **Tasks:** Build Hero + Search bar, Featured Categories grid, Daily GK teaser, Daily Fact showcase, Latest Articles strip, Current Affairs highlight strip, Popular Quizzes showcase, and footer pages.
- **Deliverables:** Complete responsive Homepage & public informational pages connected to API contracts/mock adapters.
- **Dependencies:** Phase 4.
- **Completion Criteria:** Clean visual polish at 360px/768px/1280px; zero layout shift with skeleton loaders.

### Phase 6: GK Learning and Content System (Frontend UI)
- **Objectives:** Build browsing and reading interfaces for Categories, SubCategories, Topics, Educational Articles, and Interesting Facts.
- **Tasks:** Category Explorer, Category Detail, Topic Hub tabs, Article List + Filters, Article Reader (safe Markdown renderer, reading time, dates, source citation list, related articles, copy-link), Facts Feed + Daily Fact + Random Fact discovery.
- **Deliverables:** Full public GK reading & discovery UI components.
- **Dependencies:** Phase 4, Phase 5.
- **Completion Criteria:** All routes navigable via slugs; sanitized Markdown rendering verified; mobile readability confirmed.

### Phase 7: Django Backend and Database
- **Objectives:** Implement the 10 modular Django apps, all 20 database entities, migrations, constraints, indexes, and public read APIs.
- **Tasks:** Scaffold 10 apps; implement custom `User` model first (before first migration!); implement remaining models, partial unique indexes, `CHECK` constraints, `tsvector` search vectors; configure `drf-spectacular` OpenAPI schema, standardized error handler, pagination, throttling, and `/api/v1/health/`.
- **Deliverables:** Migrated PostgreSQL schema, OpenAPI schema, seed fixture loader, unit tests for model constraints.
- **Dependencies:** Phase 2, `DATABASE_DESIGN.md`.
- **Completion Criteria:** Migrations run cleanly from scratch; `BR-001`–`BR-007` model validations tested; zero N+1 queries on core list views.

### Phase 8: Authentication and User Management
- **Objectives:** Implement complete JWT auth lifecycle, profile management, preferences, and RBAC permission classes.
- **Tasks:** Register, login, refresh rotation, logout blacklist, password change, password reset (`UD-005`), profile & preferences APIs, deactivation; DRF permission classes (`IsOwnerOrAdmin`, `IsEditorOrAdmin`, `IsAdminRole`); React `AuthContext`, Login/Register/Forgot/Reset/Profile pages, `ProtectedRoute`.
- **Deliverables:** End-to-end authenticated user flow with automated RBAC test suite.
- **Dependencies:** Phase 7, Phase 4, `UD-005`, `UD-007`.
- **Completion Criteria:** Refresh rotation & logout blacklist verified; role tampering blocked; auth throttling active.

### Phase 9: Quiz Engine
- **Objectives:** Deliver secure, server-graded MCQ quiz workflows across all quiz modes.
- **Tasks:** Backend pre-submit vs. post-submit serializers, quiz start/random builder/Daily Quiz/Daily GK Question check, incremental save, server timer validation (`BR-005`), atomic grading transaction (`select_for_update`), double-submit guard; Frontend quiz catalog, Random Quiz builder, Focus Mode UI, countdown timer, question palette, submit modal, Results & Answer Review page.
- **Deliverables:** Complete quiz engine (backend + UI) + automated **zero-answer-leakage** tests.
- **Dependencies:** Phase 7, Phase 8, `UD-008`.
- **Completion Criteria:** 0 pre-submit leakage of `is_correct`/`explanation`; accurate scoring/percentage/timer expiry; clean mobile quiz ergonomics.

### Phase 10: Student Dashboard
- **Objectives:** Deliver progress tracking, bookmarks, history, streaks, and achievements.
- **Tasks:** Backend `DailyActivity` updater, streak logic, achievement evaluation service, bookmark toggle/list APIs, dashboard summary/analytics/progress APIs; Frontend Dashboard KPIs, Recharts visualizations (accuracy trend, category breakdown, activity bars), Quiz History table, Bookmarks manager, Achievements gallery.
- **Deliverables:** Fully interactive student analytics & habit dashboard.
- **Dependencies:** Phase 8, Phase 9.
- **Completion Criteria:** Empty states render cleanly for new users; charts are responsive and match brand palette; bookmarks prevent duplicates.

### Phase 11: Admin Dashboard and CMS
- **Objectives:** Empower Editors and Admins to manage, verify, deduplicate, and publish platform content safely.
- **Tasks:** Customized Django Admin (inlines for `QuestionOption` & `QuizQuestion`, editorial status filters, stale-review filter, duplicate `normalized_hash` alert, mandatory source validation, bulk actions, `"Content Editors"` permission group, summary analytics view); optional custom React Admin dashboard only if approved in `UD-010`.
- **Deliverables:** Production-ready editorial CMS inside Django Admin + Editor/Admin onboarding guide.
- **Dependencies:** Phase 7, Phase 8, `UD-010`.
- **Completion Criteria:** Editors cannot modify users/roles; `CurrentAffair` cannot publish without date + source; duplicate question alert verified.

### Phase 12: Current Affairs and Search
- **Objectives:** Deliver daily/monthly current affairs and fast cross-content global search.
- **Tasks:** Backend current affairs filter/monthly summary APIs, PostgreSQL FTS + `pg_trgm` global search + suggestions endpoints; Frontend Current Affairs hub, section filters, Government Schemes detail display, Monthly Summary digest page, Global Search page with type tabs, debounced header autocomplete.
- **Deliverables:** End-to-end current affairs archive and full-text search.
- **Dependencies:** Phase 7, Phase 11.
- **Completion Criteria:** Combined filters work smoothly; search highlights & excludes drafts; typo tolerance verified.

### Phase 13: Educational Content Population
- **Objectives:** Populate and verify the initial launch knowledge base per `CONTENT_STRATEGY.md`.
- **Tasks:** Seed 16 categories (prioritize 12 Tier-1 — `UD-001`), author & fact-check 500 MCQs, 50 educational articles, 100 interesting facts, 30 current-affairs entries, 25–35 curated quizzes, and starter `Achievement` definitions; link verified `ContentSource` citations and licensed images.
- **Deliverables:** Verified, published launch dataset + repeatable backup/fixture export.
- **Dependencies:** Phase 11, `CONTENT_STRATEGY.md`.
- **Completion Criteria:** 100% of published launch records have human verification sign-off and source attribution; 0 duplicate question hashes.

### Phase 14: Frontend and Backend Integration
- **Objectives:** Replace all remaining mocks with live `/api/v1/` integration and refine UX states.
- **Tasks:** Wire every page & hook to TanStack Query + live Django API; verify pagination, filters, optimistic bookmark updates, token refresh under concurrent calls, error banners, and empty/loading states across all flows; handle CORS and cookie credentials seamlessly.
- **Deliverables:** Fully integrated staging application connected to staging PostgreSQL.
- **Dependencies:** Phases 5, 6, 8, 9, 10, 12, 13 (minimum seed dataset).
- **Completion Criteria:** Complete end-to-end journeys pass without console or 4xx/5xx surprises.

### Phase 15: Testing, Security, SEO, and Performance
- **Objectives:** Validate functional correctness, security posture, accessibility, SEO, and Core Web Vitals.
- **Tasks:** Run backend test suite (≥ 80% coverage on critical flows), frontend component & E2E smoke tests (Playwright/manual matrix), OWASP security audit (`django check --deploy`, header scan, rate limits, XSS sanitization, zero-leakage check), Lighthouse & Web Vitals tuning, WCAG AA keyboard/contrast audit, `sitemap.xml`/`robots.txt`/Open Graph metadata, backup restore test.
- **Deliverables:** Test report, security checklist sign-off, Lighthouse report, resolved bug backlog.
- **Dependencies:** Phase 14.
- **Completion Criteria:** All Critical/High defects closed; Core Web Vitals, SEO ≥ 90, and accessibility targets met.

### Phase 16: Deployment and Launch
- **Objectives:** Deploy KnowSphere reliably to production and establish post-launch monitoring.
- **Tasks:** Provision Neon/Supabase production DB & run migrations; deploy Django API to Render (Gunicorn, Whitenoise, env vars, health check); deploy React build to Vercel (custom domain, SPA rewrite, env vars); seed production baseline data; configure uptime monitoring and error tracking; execute post-deploy smoke test across desktop & mobile.
- **Deliverables:** Live production KnowSphere app, deployment runbook, monitoring dashboard, launch checklist sign-off.
- **Dependencies:** Phase 15.
- **Completion Criteria:** Live HTTPS site operational, health check green, Daily GK/Quiz/Auth/Search verified in production, daily backups confirmed.

---

## 3. Project Risks & Mitigation Matrix

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| **Content bottleneck (500 MCQs + 50 articles)** | High | High | Start research/drafting in parallel during Phases 5–10; use Tier-1 12-category rollout (`UD-001`) |
| **Scope creep (custom React CMS / gamification)** | Medium | High | Defer custom React Admin (`UD-010`) and social features to post-MVP; enforce Django Admin for MVP |
| **Cross-origin JWT refresh cookie issues (Vercel↔Render)** | Medium | Medium | Prototype auth cookie behavior early in Phase 8 staging deployment; verify `SameSite`/`CORS_ALLOW_CREDENTIALS` |
| **Render free-tier cold start UX delay** | Medium | Low–Med | Show clean loading state; use uptime ping only within provider rules or upgrade plan for public launch |
| **Factual errors / outdated GK** | Medium | High | Enforce `CONTENT_STRATEGY.md` verification checklist, `ContentSource` mandate, and `next_review_date` audits |
| **Pre-submission quiz answer leakage** | Low | Critical | Dedicated serializer split + automated CI contract test checking JSON keys on all pre-submit routes |
