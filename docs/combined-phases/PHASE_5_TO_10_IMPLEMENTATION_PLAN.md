# KnowSphere — Combined Implementation Plan (Phases 5–10)

**Document ID:** `KS-CP-001`  
**Scope:** Phases 5, 6, 7, 8, 9, and 10 (authoritative roadmap order & technical dependency execution)  
**Status:** Active Execution Plan  
**Last Updated:** 2026-12-24  

---

## 1. Execution Order Rationale

In the approved roadmap ([PROJECT_ROADMAP.md](file:///C:/KnowSphere/docs/phase-1/PROJECT_ROADMAP.md)), Phases 5–6 (frontend public/GK UI) run in parallel with Phases 7–8 (backend DB & Auth), converging at Phases 9–10 (Quiz Engine & Student Dashboard). To deliver **one genuinely integrated full-stack application** without building disposable mocks, we execute strictly within the Phase 5–10 boundaries in dependency order:

1. **Phase 7** (Backend models, migrations, core read APIs, error handler, demo seed command)
2. **Phase 8** (Backend JWT auth + HttpOnly refresh cookie + profile/preferences/RBAC + Frontend auth pages & real `ProtectedRoute`)
3. **Phase 9** (Backend quiz engine + zero-leakage serializers + atomic grading + Frontend quiz catalog, focus mode, timer, palette & review)
4. **Phase 5** (Homepage & Public Trust Pages wired directly to live `/api/v1/` endpoints)
5. **Phase 6** (Category Explorer, Category Detail, Topic Hub, Articles Library & safe Markdown Reader, Interesting Facts & Random Discovery wired to live APIs)
6. **Phase 10** (Backend bookmarks, `DailyActivity`, streaks, achievements, dashboard analytics + Frontend Student Dashboard with Recharts, Bookmarks & Quiz History)

---

## 2. Roadmap Scope Extracted by Phase

### Phase 5 — Homepage and Public Pages
- **Objectives:** Polished Liquid Glass landing page & public informational trust pages.
- **FRs:** `FR-011`, `FR-012` (Daily GK Question widget), `FR-013`, `FR-014`, `FR-015`.
- **Frontend Deliverables:** `HomePage` (Hero + Search, Featured Categories, Daily GK Question, Fact of the Day, Featured Articles, Popular Quizzes, Current Affairs Highlights, Learning Motivation CTA), `AboutPage`, `EditorialPolicyPage`, `SourcesPage`, `PrivacyPage`.
- **Backend Dependency:** Lightweight homepage aggregation/read endpoints from Phase 7 (`/categories/`, `/articles/`, `/facts/daily/`, `/quizzes/`, `/quizzes/daily-question/`, `/current-affairs/`).

### Phase 6 — GK Learning and Content System (UI)
- **Objectives:** Complete browsing and reading experience for Categories, SubCategories, Topics, Articles, and Interesting Facts.
- **FRs:** `FR-003`, `FR-004`, `FR-016`–`FR-028`.
- **Frontend Deliverables:** `CategoriesPage`, `CategoryDetailPage`, `TopicHubPage` (`/topics/:slug`), `ArticlesPage` (filters/search/pagination), `ArticleDetailPage` (safe Markdown rendering without raw HTML injection, reading time, dates, sources, related articles, copy-link, mark-read, bookmark), `FactsPage` (`/facts`, daily fact, random discovery, type filters).

### Phase 7 — Django Backend and Database
- **Objectives:** Implement all 10 Django apps and all 20 core conceptual entities with constraints, indexes, migrations, standardized error envelope, and core public read APIs.
- **Entities (20/20):** `User`, `StudentProfile`, `UserPreference`, `Category`, `SubCategory`, `Topic`, `Question`, `QuestionOption`, `ContentSource`, `Article`, `Fact`, `Quiz`, `QuizQuestion`, `QuizAttempt`, `AttemptAnswer`, `CurrentAffair`, `Bookmark`, `Achievement`, `UserAchievement`, `DailyActivity`.
- **API Deliverables:** `/api/v1/health/` (enhanced DB check safe response), `/categories/`, `/topics/`, `/articles/`, `/facts/`, `/current-affairs/` (read-only public endpoints to power Homepage highlights).
- **Database Note:** Models are 100% PostgreSQL-compatible (Neon target). Without live Neon credentials in this environment, local development/verification uses the approved `USE_SQLITE_FOR_LOCAL_SETUP=True` flag, explicitly disclosed.

### Phase 8 — Authentication and User Management
- **Objectives:** Real JWT authentication lifecycle, user profile, preferences, password management, and backend RBAC.
- **FRs:** `FR-001`, `FR-002`, `FR-039`–`FR-043`.
- **Backend Deliverables:** Register, Login (email or username), Refresh rotation (**HttpOnly, SameSite=Lax refresh cookie + in-memory access token — zero tokens in `localStorage`**), Logout blacklist, Password change, Password reset request/confirm (Django console email backend locally), `users/me/` GET/PATCH, `users/me/deactivate/`, `users/me/preferences/` GET/PATCH, DRF permission classes (`IsOwnerOrAdmin`, `IsEditorOrAdmin`, `IsAdminRole`), auth rate throttling.
- **Frontend Deliverables:** Real `AuthProvider` silent refresh on load, `LoginPage`, `RegisterPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `ProfilePage`, real `ProtectedRoute` redirect + `RoleRoute` enforcement.

### Phase 9 — Quiz Engine
- **Objectives:** Fair, server-evaluated MCQ quiz system across all modes with **0% pre-submission answer leakage**.
- **FRs:** `FR-005`, `FR-006`, `FR-012`, `FR-029`–`FR-038`.
- **Backend Deliverables:** Quiz catalog/detail, Daily Quiz, Daily GK Question + check, Random Quiz generator, `start/`, active attempt resume, incremental answer save, server timer validation (`BR-005`), atomic `select_for_update` grading transaction, double-submit `409` guard, attempt history, post-submission review with explanations & sources.
- **Security Split:** Separate `QuestionAttemptSerializer` (no `is_correct`/`explanation`) vs. `AttemptAnswerReviewSerializer` (returned strictly after `SUBMITTED`/`EXPIRED`).
- **Frontend Deliverables:** `QuizzesPage`, `QuizDetailPage`, `QuizAttemptPage` (focus mode, live countdown synced from server `expires_at`, question palette, flag for review, submit modal), `QuizResultPage`, `QuizHistoryPage`.

### Phase 10 — Student Dashboard
- **Objectives:** Student analytics, habit streaks, bookmarks, quiz history, learning progress, and achievement badges.
- **FRs:** `FR-007`, `FR-008`, `FR-045`–`FR-050`.
- **Backend Deliverables:** `Bookmark` list/create/toggle/delete (explicit nullable typed FKs + `CHECK` constraint enforcing exactly 1 target), `DailyActivity` updater, streak calculation, `Achievement` evaluation engine (idempotent unique `(user, achievement)`), `/dashboard/summary/`, `/dashboard/analytics/`, `/dashboard/activity/`, `/dashboard/progress/`, `/dashboard/achievements/`.
- **Frontend Deliverables:** `DashboardPage` (4 KPI cards, Recharts accuracy trend + category bar + activity bar charts, recent attempts, progress bars, achievements), `BookmarksPage` (tabbed saved Articles/Questions/Facts/Current Affairs).

---

## 3. Explicitly Deferred to Phase 11 and Later

- **Phase 11 (Admin Dashboard & CMS):** Customized Django Admin editorial queues, duplicate-hash admin alerts, custom React Admin CMS (`UD-010`).
- **Phase 12 (Current Affairs & Search):** Monthly digest archive UI, dedicated Government Schemes pages, PostgreSQL `tsvector` + `pg_trgm` global search page & header autocomplete. *(Basic public `/current-affairs/` read list is included in Phase 7 solely so Homepage highlights render real data, without building the Phase 12 full archive/FTS suite.)*
- **Phase 13 (Content Population):** Full 500 MCQ / 50 article / 100 fact / 30 current-affairs launch corpus. *(Phases 5–10 include a clearly labeled, factually verified demonstration seed command `seed_demo_data` for end-to-end verification.)*
- **Phase 14–16:** Final cross-service hardening, Lighthouse/SEO sitemap/robots tuning, Neon + Render + Vercel public deployment.
- **Real-time WebSockets (Django Channels):** Remains cleanly abstracted in `LiveUpdateOrchestrator` (`VITE_REALTIME_ENABLED=false`, **`fallback_polling` active and honestly reported**). No Redis/Daphne dependency added in Phases 5–10.

---

## 4. Minor Architectural Adjustments Documented

- **Refresh Token Cookie + In-Memory Access Token (`UD-007`):** Chosen strictly over `localStorage` to avoid XSS token exfiltration. Local Vite dev proxies `/api` or uses `withCredentials: true` against `127.0.0.1`/`localhost` (note `SameSite=Lax` works across same-site ports on `localhost`; Vite dev server will configure matching origin cleanly).
- **Safe Markdown Renderer (Zero New Packages):** Implemented via a concise, escaping-first React Markdown subset renderer supporting headings, paragraphs, bold/italic, lists, blockquotes, tables, code, and safe `https://` links — eliminating `dangerouslySetInnerHTML` XSS risk without adding extra npm dependencies.
- **Portable SQLite/PostgreSQL Constraints:** Model constraints use Django 5.2 portable `UniqueConstraint(condition=...)` and `CheckConstraint(condition=...)` so both local SQLite tests and production Neon PostgreSQL enforce identical integrity rules.
