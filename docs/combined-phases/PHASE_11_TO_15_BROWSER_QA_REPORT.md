# KnowSphere — Phase 11–15 Interactive Browser QA Report

**Date:** 2026-12-24  
**Environment:**
- **Frontend:** `http://127.0.0.1:5173` (React 19 + Vite 8 + Tailwind CSS v4)
- **Backend:** `http://127.0.0.1:8000` (Django 5.2 + DRF + SimpleJWT, `USE_SQLITE_FOR_LOCAL_SETUP=True`)
- **Viewports Tested:** `1440×900`, `1024×768`, `768×1024`, `390×844`

---

## 1. Tested Routes & Viewports

| Route | Viewport Coverage | `document.title` Verified | Overflow / Layout | Status |
|---|---|---|---|---|
| `/` (Homepage) | `1440×900`, `1024×768`, `768×1024`, `390×844` | `KnowSphere — Learn Something New Every Day.` | `scrollWidth <= innerWidth` (`1521 <= 1536` desktop; clean `390×844` mobile) | **PASS** |
| `/about`, `/editorial-policy`, `/sources`, `/privacy` | `1440×900` | Unique route titles verified | Clean layout | **PASS** |
| `/categories` | `1440×900` | `GK Categories \| KnowSphere` | All 16 domains rendered | **PASS** |
| `/articles`, `/facts` | `1440×900` | Unique route titles verified | Clean layout | **PASS** |
| `/current-affairs`, `/current-affairs/:slug`, `/current-affairs/monthly/2026-12` | `1440×900` | `Current Affairs \| KnowSphere`, `Current Affairs Brief \| KnowSphere`, `Monthly Current Affairs \| KnowSphere` | Section filters, primary source links, monthly grouping | **PASS** |
| `/search` | `1440×900` | `Search \| KnowSphere` | Debounced suggestions listbox + categorized result tabs (`All`, `Quizzes`, `Categories`) | **PASS** |
| `/register`, `/login`, `/profile` | `1440×900` | Unique route titles verified | Student registration, login, logout, profile & password form | **PASS** |
| `/quizzes`, `/attempts/:id`, `/attempts/:id/result` | `1440×900` | Unique route titles verified | Timed quiz attempt, submit modal, `100%` score, explanations, achievement toast | **PASS** |
| `/dashboard`, `/bookmarks`, `/history` | `1440×900` | Unique route titles verified | Redirects to `/login` when logged out; KPI cards, Recharts, progress bars, achievements | **PASS** |
| `/admin` (logged out) | `1440×900` | Redirected to `/login` | Protected route guard verified | **PASS** |
| `/admin` (authenticated editor/admin in browser) | — | — | Not logged in as admin/editor in browser session (verified via API RBAC tests in `test_phase11_15.py`) | **NOT VERIFIED** |

---

## 2. Visual, Theme & Navigation Checks

- **Light / Dark Theme Switching:** **PASS** — Switching between `Liquid Light` and `Smoked Dark` updated `data-theme="dark"` and foreground colors cleanly.
- **Mobile Navigation Drawer (`390×844`):** **PASS** — `Open navigation menu` opened the modal drawer with search input, links, theme toggle, notifications, and `Log In` / `Sign Up` buttons, and closed cleanly via `Close navigation menu`.
- **SEO Metadata (`/`):** **PASS** — Verified `document.title`, `meta[name="description"]`, and `link[rel="canonical"]` (`http://127.0.0.1:5173/`) present.
- **Broken Images / Links:** None observed (`brokenImages: []` on `/`).

---

## 3. Defects Discovered, Fixes Implemented & Retest Results

| # | Defect Observed | Responsible File | Fix Implemented | Retest Result |
|---|---|---|---|---|
| **1** | Unauthenticated initial load on `/` fired `POST /api/v1/auth/token/refresh/` returning `401 (Unauthorized)` in console and showing an `Unauthorized` toast. | `frontend/src/providers/AuthProvider.jsx` | Added non-sensitive `ks_has_session` client hint in `localStorage` (set on login/register, cleared on logout/clearSession) so anonymous visitors skip `/auth/token/refresh/` on mount. | **PASS** — Reloaded `/` with `ignoreCache: true`: 0 requests to `/auth/token/refresh/`, 0 `401` errors, no `Unauthorized` toast. |
| **2** | Submitting a quiz triggered a post-submit `GET /api/v1/attempts/<id>/` that returned `409 (Conflict)` in console. | `frontend/src/pages/quizzes/QuizAttemptPage.jsx` | Added `submitted` state (`enabled: !submitted` on `attemptQ`) and replaced `removeQueries` with `cancelQueries` in `submitMutation.onSuccess` before navigating to `/attempts/<id>/result`. | **PASS** — Logged in as `qa_student_2026`, completed & submitted quiz: `POST .../submit/ [200]` followed directly by `GET .../result/ [200]`, 0 `409` errors. |
| **3** | `/profile` logged `[DOM] Password field is not contained in a form` (3 occurrences). | `frontend/src/pages/auth/ProfilePage.jsx` | Wrapped Change Password inputs and submit button inside `<form>` with `autoComplete="current-password"` / `"new-password"`. | **PASS** — 0 `Password field is not contained in a form` warnings on `/profile`. |

---

## 4. Final Console & Network Hygiene (After Retest)
- **Console Errors:** `0`
- **Failed Network Requests (`4xx` / `5xx`):** `0` (23/23 API requests returned `200`/`201`)
- **Frontend Lint & Build:** `oxlint` passed with `0 warnings, 0 errors` across 98 files; `vite build` succeeded in `4.91s`.

---

## 5. Remaining Scope / Non-Browser Items
- Authenticated `/admin` browser session and Django Admin `/admin/` UI were not exercised interactively in the browser session (covered by automated RBAC tests in `backend/config/test_phase11_15.py`).
- Phase 16 (deployment, production DBs, GitHub push) was intentionally not started.
