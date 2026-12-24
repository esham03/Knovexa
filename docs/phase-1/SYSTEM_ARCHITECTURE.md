# KnowSphere — System Architecture Plan

**Document ID:** `KS-P1-009`  
**Phase:** Phase 1 — Requirements Analysis & Project Planning  
**Version:** 1.0  
**Status:** Draft for Stakeholder Approval  
**Last Updated:** 2026-12-24  

---

## 1. High-Level Architecture

KnowSphere adopts a **decoupled client-server architecture** separating a React SPA frontend (served via CDN) from a stateless Django REST Framework backend API backed by PostgreSQL.

```mermaid
flowchart LR
    User["Learner / Editor Browser"]
    Vercel["Vercel CDN (React + Vite SPA)"]
    Render["Render Web Service (Django + DRF + Gunicorn)"]
    DB[("Neon or Supabase PostgreSQL")]
    Media["External Object Storage / CDN (UD-004)"]
    Email["Transactional Email Service (UD-005)"]

    User -->|"HTTPS (SPA Assets)"| Vercel
    User -->|"HTTPS /api/v1/ (JSON + JWT)"| Render
    Render -->|"TLS Pooled Connection (psycopg)"| DB
    User -->|"HTTPS (Optimized Images)"| Media
    Render -->|"Upload / Signed URL"| Media
    Render -->|"Password Reset / Notices"| Email
```

*Note: No backend files, React components, or deployments are created during Phase 1.*

---

## 2. Planned Repository Structure

```text
C:\KnowSphere\
├── docs\
│   └── phase-1\                   # Phase 1 planning & requirements (created now)
├── frontend\                      # Existing Vite + React scaffold (expanded in Phase 2+)
│   ├── public\
│   ├── src\
│   │   ├── api\                   # Axios client, interceptors, endpoint constants
│   │   ├── assets\                # Static logos, SVGs, illustrations
│   │   ├── components\            # Reusable UI primitives & domain widgets
│   │   │   ├── common\            # Button, Card, Badge, Modal, Skeleton, Toast, ErrorBoundary
│   │   │   ├── navigation\        # Header, MobileDrawer, Footer, Breadcrumbs
│   │   │   ├── home\              # HeroSearch, DailyGKWidget, FeaturedCategories
│   │   │   ├── content\           # ArticleCard, FactCard, CurrentAffairCard, SourceList
│   │   │   ├── quiz\              # QuizCard, QuestionPanel, Timer, Palette, ResultReview
│   │   │   └── dashboard\         # KpiCard, Charts (Recharts), AchievementBadge
│   │   ├── context\               # AuthContext, ToastContext (lightweight client state)
│   │   ├── hooks\                 # Custom hooks (useAuth, useDebounce, useQuizTimer, queries)
│   │   ├── layouts\               # PublicLayout, AuthLayout, QuizFocusLayout, DashboardLayout
│   │   ├── pages\                 # Route-level page components (lazy-loaded)
│   │   ├── routes\                # Router definitions & ProtectedRoute guards
│   │   ├── services\              # API wrappers grouped by domain (authService, quizService...)
│   │   ├── utils\                 # Date formatting, constants, validators, safe markdown helpers
│   │   ├── App.jsx
│   │   ├── index.css              # Tailwind directives + brand CSS tokens
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── backend\                       # Planned Django project (created in Phase 2/7)
    ├── config\                    # settings (base/dev/prod), urls.py, wsgi.py, asgi.py
    ├── apps\
    │   ├── accounts\              # User, StudentProfile, UserPreference, JWT auth
    │   ├── categories\            # Category, SubCategory, Topic
    │   ├── questions\             # Question, QuestionOption, Daily GK, duplicate hash
    │   ├── articles\              # ContentSource, Article, Fact, search indexing
    │   ├── quizzes\               # Quiz, QuizQuestion, random quiz builder
    │   ├── results\               # QuizAttempt, AttemptAnswer, grading engine
    │   ├── bookmarks\             # Bookmark (typed FKs)
    │   ├── current_affairs\       # CurrentAffair, monthly summaries
    │   ├── achievements\          # Achievement, UserAchievement, evaluation service
    │   └── analytics\             # DailyActivity, streak calculator, dashboard aggregates
    ├── manage.py
    ├── requirements.txt           # Pinned dependencies (or pyproject.toml)
    └── .env.example
```

---

## 3. Backend Modular Architecture (10 Django Apps)

Each Django app follows a consistent internal pattern to keep views thin and business logic testable:
- `models.py` — ORM entities, constraints, indexes, model-level validation
- `serializers.py` — strict read/write DRF serializers (separate **pre-submit** vs. **post-submit** quiz serializers!)
- `services.py` — transactional business logic (e.g., `start_quiz_attempt()`, `grade_quiz_attempt()`, `evaluate_achievements()`, `update_daily_activity()`)
- `views.py` — DRF APIView / ViewSets enforcing permissions, filtering, pagination
- `urls.py` — app-level routes mounted under `/api/v1/`
- `admin.py` — customized Django Admin with filters, inlines, review queues, bulk actions
- `permissions.py` — domain-specific permission classes (or shared in `config/permissions.py`)
- `tests/` — unit, API contract, RBAC, and anti-leak security tests

### 3.1 Cross-App Dependency Flow
- `accounts` and `categories` are foundational layers (minimal outward dependencies).
- `articles` defines `ContentSource` (reused by `questions`, `articles`, `current_affairs`).
- `quizzes` consumes `questions` and `categories`.
- `results` consumes `quizzes` and `questions`, and calls `analytics.services` + `achievements.services` synchronously inside `transaction.atomic()` upon submission.
- `bookmarks` references `articles`, `questions`, and `current_affairs`.
- `config` aggregates `/api/v1/health/`, OpenAPI schema (`drf-spectacular`), global exception handler, and root search orchestration.

---

## 4. Frontend Modular Architecture (React + Vite)

### 4.1 State Management Split
- **Server State (TanStack Query):** All fetched data (categories, articles, facts, current affairs, quiz lists, attempt history, dashboard metrics, bookmarks). Eliminates redundant network requests and handles caching, retries, background refetch, and invalidation cleanly.
- **Global Client State (React Context):** Minimal surface — `AuthContext` (authenticated user info, in-memory access token if `UD-007` cookie flow is chosen, login/logout helpers) and `ToastContext` (transient notifications).
- **Local UI State (`useState`/`useReducer`):** Form inputs, filter drawers, modals, active quiz question index, flagged questions.

### 4.2 API Client & Token Refresh Flow
- Single configured Axios instance (`src/api/client.js`) reading `VITE_API_BASE_URL`.
- Request interceptor attaches `Authorization: Bearer <access_token>`.
- Response interceptor handles HTTP `401` once via a queued single-flight call to `POST /api/v1/auth/token/refresh/`:
  - If refresh succeeds → retries original failed request(s) transparently.
  - If refresh fails → clears auth state and redirects gracefully to `/login` when on a protected route.

### 4.3 Route Protection & Code Splitting
- Public routes load directly inside `PublicLayout`.
- Protected routes (`/dashboard`, `/bookmarks`, `/profile`, `/attempts/:id/result` for student attempts) wrap in `ProtectedRoute`.
- Heavy pages (e.g., `DashboardPage` importing Recharts, `ArticleDetailPage` importing Markdown renderer) use `React.lazy()` + `<Suspense>` to keep the initial JS bundle under `250 KB` gzipped (`NFR-006`).

---

## 5. Key Runtime Sequence Flows

### 5.1 Secure Quiz Attempt & Server-Side Evaluation

```mermaid
sequenceDiagram
    participant UI as React Quiz UI
    participant API as DRF API (/api/v1)
    participant DB as PostgreSQL

    UI->>API: POST /quizzes/{slug}/start/
    API->>DB: Create QuizAttempt (IN_PROGRESS, started_at, expires_at)
    API->>DB: Fetch questions & options (EXCLUDING is_correct & explanation)
    API-->>UI: 201 Created (attempt_id, questions[], options[])

    loop During Attempt
        UI->>API: POST /attempts/{id}/answers/ (question_id, option_id)
        API->>DB: Upsert AttemptAnswer (is_correct remains NULL)
        API-->>UI: 200 OK (saved confirmation only)
    end

    UI->>API: POST /attempts/{id}/submit/
    API->>DB: BEGIN TRANSACTION (SELECT ... FOR UPDATE on attempt)
    API->>DB: Validate timer (expires_at + grace), grade against QuestionOption.is_correct
    API->>DB: Update QuizAttempt (score, %, SUBMITTED/EXPIRED)
    API->>DB: Update DailyActivity & StudentProfile streaks
    API->>DB: Evaluate & insert newly earned UserAchievement rows
    API->>DB: COMMIT
    API-->>UI: 200 OK (full result + correct answers + explanations + sources + new badges)
```

---

## 6. Deployment & Environment Architecture

| Environment | Frontend | Backend | Database | Notes |
| --- | --- | --- | --- | --- |
| **Local Dev** | `vite` (`localhost:5173`) | `manage.py runserver` (`localhost:8000`) | Local PostgreSQL or Neon dev branch | `DEBUG=True`, local CORS allowlist |
| **Staging / Preview** | Vercel Preview URLs | Render Preview / staging service | Neon branch or staging DB | Smoke tests & QA sign-off |
| **Production** | Vercel (`HTTPS` + global CDN + SPA rewrite) | Render Web Service (`gunicorn` + `whitenoise` for Django Admin static assets) | Neon or Supabase PostgreSQL (`SSL required`, pooled URL) | `DEBUG=False`, strict CORS/CSRF/HSTS |

### 6.1 Required Environment Variables (Planned — No Secrets in Git)
- **Backend (`backend/.env.example`):** `DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, `ALLOWED_HOSTS`, `DATABASE_URL`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS`, `JWT_ACCESS_MINUTES`, `JWT_REFRESH_DAYS`, `DJANGO_ADMIN_URL`, `MEDIA_STORAGE_*` (`UD-004`), `EMAIL_*` (`UD-005`).
- **Frontend (`frontend/.env.example`):** `VITE_API_BASE_URL`, `VITE_SITE_URL`.

### 6.2 Render / Free-Tier Operational Considerations
- Render's local filesystem is ephemeral → **zero user/editorial media stored on disk** (`NFR-019`).
- Free-tier web services may spin down after inactivity → frontend displays a clean retry/loading message if the first API request takes longer; uptime pings or paid tier considered for public launch.
- Use `whitenoise` so Django Admin CSS/JS serves reliably without a separate Nginx server.
- Enable `conn_max_age` or transaction pooler compatible with Neon/Supabase serverless PostgreSQL.

---

## 7. Security Boundaries & Trust Zones

1. **Public Browser (Untrusted):** Holds only public content, active user's display profile, and short-lived access token. Never trusts client-computed scores or roles.
2. **API Boundary (DRF):** Enforces HTTPS, CORS, rate limiting, JWT verification, RBAC permissions, serializer field allowlists, and parameterized queries.
3. **Database Boundary (PostgreSQL):** Accessed solely by the backend over TLS using least-privilege credentials; relational constraints act as a final line of integrity defense.
