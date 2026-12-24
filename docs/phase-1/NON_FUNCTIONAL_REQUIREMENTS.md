# KnowSphere — Non-Functional Requirements

**Document ID:** `KS-P1-004`  
**Phase:** Phase 1 — Requirements Analysis & Project Planning  
**Version:** 1.0  
**Status:** Draft for Stakeholder Approval  
**Last Updated:** 2026-12-24  

---

## 1. Overview

This specification defines measurable quality attributes across 11 engineering dimensions. Each requirement carries a unique `NFR-XXX` identifier, target metric, and verification approach to guide implementation, testing, and launch sign-off (Phase 15).

---

## 2. Performance

| ID | Requirement | Measurable Target | Verification Method |
| --- | --- | --- | --- |
| `NFR-001` | **Core Web Vitals — LCP** (Largest Contentful Paint) | ≤ 2.5 seconds (75th percentile, mobile 4G profile) | Lighthouse CI / PageSpeed Insights |
| `NFR-002` | **Core Web Vitals — INP** (Interaction to Next Paint) | ≤ 200 ms | Lighthouse / Chrome DevTools |
| `NFR-003` | **Core Web Vitals — CLS** (Cumulative Layout Shift) | ≤ 0.1 | Lighthouse CI |
| `NFR-004` | **Backend API Response Time** (cached/indexed read endpoints) | p95 ≤ 300 ms, p99 ≤ 750 ms (excluding initial free-tier cold start) | API benchmark / server logs |
| `NFR-005` | **Quiz Submission Grading Time** (up to 50 questions) | p95 ≤ 500 ms | Automated load/integration test |
| `NFR-006` | **Frontend Initial Bundle Budget** | ≤ 250 KB gzipped initial JS chunk (route-based code splitting) | `vite build` bundle analysis |
| `NFR-007` | **Database Query Efficiency** | Zero N+1 queries on list/detail endpoints; `select_related` / `prefetch_related` enforced | `django-debug-toolbar` / `assertNumQueries` tests |

---

## 3. Security

| ID | Requirement | Measurable Target | Verification Method |
| --- | --- | --- | --- |
| `NFR-008` | **Password Hashing** | Django PBKDF2-SHA256 (default ≥ current Django standard) or Argon2id; zero plaintext storage | Code review & DB inspection |
| `NFR-009` | **JWT Authentication & Rotation** | Short-lived access token (15–30 min), rotating refresh token (7 days) with blacklist on logout; signed with strong env-stored secret | Auth integration tests |
| `NFR-010` | **Server-Side Quiz Evaluation & Zero Leakage** | 100% of grading executes server-side; 0 occurrences of `is_correct` or `explanation` in pre-submit API payloads | Automated serializer & API contract tests |
| `NFR-011` | **Role-Based Access Control (RBAC)** | Strict permission classes on every DRF view; deny-by-default for non-public endpoints; object-level owner checks on attempts/bookmarks/profile | Permission matrix automated test suite |
| `NFR-012` | **Input Validation & Injection Protection** | 100% parameterized ORM queries (no raw interpolated SQL); strict DRF serializer validation; XSS sanitization on rendered Markdown/HTML | Security review, Bandit/ESLint checks |
| `NFR-013` | **OWASP Top 10 Protections** | HTTPS-only in production, HSTS, strict CORS allowlist (Vercel origin(s) only), CSRF protection on cookie/admin flows, clickjacking `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` | Security headers scan + Django `check --deploy` |
| `NFR-014` | **Rate Limiting / Throttling** | Auth endpoints throttled (e.g., 5–10 req/min/IP on login/register/reset); anonymous read endpoints throttled against scraping | DRF throttle integration tests |
| `NFR-015` | **Secret Management** | Zero secrets committed to Git; `.env.example` only contains placeholders; production secrets injected via Vercel/Render dashboards | Secret scan & `.gitignore` audit |

---

## 4. Scalability

| ID | Requirement | Measurable Target | Verification Method |
| --- | --- | --- | --- |
| `NFR-016` | **Stateless API Tier** | Zero in-memory user session storage in Django; horizontal scaling ready behind Render load balancer | Architecture review |
| `NFR-017` | **Database Growth & Pagination** | Mandatory server-side pagination (default 12–20, max 100 items/page) on all collection endpoints; indexed FKs and search vectors supporting 100k+ MCQs & 10k+ articles | Load test with seeded synthetic dataset |
| `NFR-018` | **Client Caching** | TanStack Query caches static taxonomy/articles with sensible `staleTime` (e.g., 5–30 min for categories, 1–5 min for lists) to cut redundant API calls | Network audit |
| `NFR-019` | **External Media Offloading** | Static assets served via Vercel CDN; editorial images served via external object storage/CDN (`UD-004`) rather than backend disk | Deployment review |

---

## 5. Availability & Reliability

| ID | Requirement | Measurable Target | Verification Method |
| --- | --- | --- | --- |
| `NFR-020` | **Production Uptime Target** | ≥ 99.5% monthly availability (production tier; accounting for free-tier cold start disclaimer if on hobby plans) | Uptime monitor (e.g., UptimeRobot / Better Stack) |
| `NFR-021` | **Health Check Endpoint** | `/api/v1/health/` verifies API responsiveness and DB connectivity without exposing sensitive config | Automated ping & deployment check |
| `NFR-022` | **Graceful Error Handling** | User-friendly fallback UI and error boundaries on frontend; structured JSON error envelopes without stack traces in production (`DEBUG=False`) | Fault-injection tests |
| `NFR-023` | **Backup & Recovery** | Automated daily PostgreSQL backups/snapshots (via Neon/Supabase); documented RPO ≤ 24 hours, RTO ≤ 4 hours | Backup policy & test restore prior to launch |

---

## 6. Maintainability

| ID | Requirement | Measurable Target | Verification Method |
| --- | --- | --- | --- |
| `NFR-024` | **Modular Architecture** | Clear separation across 10 Django apps and layered React folders; no single file exceeding reasonable cohesive responsibility | Code review |
| `NFR-025` | **Automated Testing Baseline** | Critical backend flows (auth, RBAC, quiz scoring, answer hiding, current-affairs validation) achieve ≥ 80% line coverage; key frontend flows covered by unit/component tests | `pytest` / Django test runner + Vitest |
| `NFR-026` | **Code Formatting & Linting** | Clean lint checks (`oxlint` on frontend; `ruff`/`flake8` on backend) enforced before merging | CI workflow check |
| `NFR-027` | **API Documentation** | Auto-generated OpenAPI 3 / Swagger schema (e.g., `drf-spectacular`) kept synchronized with `/api/v1/` endpoints | Schema validation check |

---

## 7. Accessibility

| ID | Requirement | Measurable Target | Verification Method |
| --- | --- | --- | --- |
| `NFR-028` | **WCAG 2.1 Level AA** | Minimum contrast ratio 4.5:1 for normal text and 3:1 for large text/UI components; color never sole conveyor of state (e.g., quiz correctness uses icons + labels + colors) | axe DevTools / contrast audit |
| `NFR-029` | **Keyboard & Screen Reader Support** | Full keyboard operability (`Tab`, `Enter`, `Space`, `Escape`), visible focus rings, semantic HTML landmarks (`header`, `nav`, `main`, `article`, `footer`), `aria-label` on icon buttons, alt text on images | Manual keyboard pass + NVDA/VoiceOver spot check |

---

## 8. Responsive Design & Device Compatibility

| ID | Requirement | Measurable Target | Verification Method |
| --- | --- | --- | --- |
| `NFR-030` | **Mobile-First Breakpoints** | Fluid layouts with zero horizontal scrolling across 360px (small mobile), 390px (modern mobile), 768px (tablet), 1024px (laptop), 1280px–1920px (desktop) | Playwright / DevTools responsive sweep |
| `NFR-031` | **Touch Target Sizing** | Interactive buttons, nav items, and quiz answer options have ≥ 44×44 px effective touch area on mobile | UI inspection |

---

## 9. SEO & Discoverability

| ID | Requirement | Measurable Target | Verification Method |
| --- | --- | --- | --- |
| `NFR-032` | **Metadata, Semantic Structure & Sitemap** | Clean slug URLs, single `<h1>` per page, dynamic `<title>` & `<meta name="description">`, Open Graph/Twitter card metadata, `robots.txt`, and `sitemap.xml` covering public articles/categories/current affairs | Lighthouse SEO score ≥ 90 |

*Note: Since React + Vite renders as an SPA, evaluate pre-rendering or dynamic meta injection strategy during Phase 15 if crawler indexing speed becomes a priority.*

---

## 10. Data Integrity

| ID | Requirement | Measurable Target | Verification Method |
| --- | --- | --- | --- |
| `NFR-033` | **Relational Constraints & Transactions** | Foreign keys, unique constraints (slugs, emails, composite bookmarks, daily activity `(user, date)`), check constraints (e.g., `percentage` 0–100, non-negative counts), and `transaction.atomic()` around registration, quiz submission, and achievement awards | DB schema & migration tests |
| `NFR-034` | **Auditability of Educational Content** | All content records carry `created_at`, `updated_at`, `created_by`, `verified_by`/`last_verified_at`, and `published_at` timestamps | Schema review |

---

## 11. Browser & Mobile Compatibility

| ID | Requirement | Measurable Target | Verification Method |
| --- | --- | --- | --- |
| `NFR-035` | **Desktop Browser Matrix** | Latest 2 stable versions of Chrome, Edge, Firefox, and Safari | Cross-browser smoke testing |
| `NFR-036` | **Mobile Browser Matrix** | Latest 2 stable versions of Chrome for Android and Safari for iOS | Real/emulated device testing |
