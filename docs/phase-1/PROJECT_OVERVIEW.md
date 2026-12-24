# KnowSphere — Project Overview

**Document ID:** `KS-P1-001`  
**Phase:** Phase 1 — Requirements Analysis & Project Planning  
**Version:** 1.0  
**Status:** Draft for Stakeholder Approval  
**Last Updated:** 2026-12-24  

---

## 1. Executive Summary

**KnowSphere** (*"Learn Something New Every Day."*) is a free, modern, responsive, full-stack educational General Knowledge (GK) web platform designed for Indian and global learners. It brings together structured GK articles, curated daily interesting facts, topic-based learning hierarchies, server-evaluated quizzes, and source-verified current affairs in one accessible learning environment.

The platform emphasizes **accuracy, daily habit formation, and exam-readiness** without clutter, paywalls, or distracting visual noise. Every factual entry, article, and current-affairs brief is backed by credible source references and undergoes editorial verification before publication.

---

## 2. Project Identity

| Attribute | Value |
| --- | --- |
| **Project Name** | KnowSphere |
| **Tagline** | Learn Something New Every Day. |
| **Project Type** | Full-stack educational web application (SPA + REST API) |
| **Primary Domain** | General Knowledge (India & World) and Current Affairs |
| **Monetization Model (MVP)** | Free public access for learners |
| **Primary Language (MVP)** | English *(multilingual expansion deferred — see `UD-009`)* |
| **Repository Root** | `C:\KnowSphere` |

---

## 3. Problem Statement & Vision

### 3.1 Problem Statement
Students and competitive exam aspirants frequently face fragmented GK resources:
- Reliable static GK theory is scattered across textbooks and ad-heavy blogs.
- Many quiz websites expose correct answers in client-side payloads or lack explanations and credible citations.
- Current-affairs updates often omit publication dates, authoritative source links, or structured monthly digests.
- Learners lack a unified free dashboard connecting daily reading, bookmarked revision material, quiz performance tracking, and habit streaks.

### 3.2 Product Vision
To become a trusted, distraction-free daily learning companion where students can read verified knowledge about India and the world, test understanding through fair server-scored quizzes, and track measurable learning progress over time.

---

## 4. Target Audience

| Audience Segment | Primary Needs | Key Platform Touchpoints |
| --- | --- | --- |
| **School Students** | Simple, engaging explanations, visual learning, curiosity-driven daily facts, foundational quizzes | Articles, Interesting Facts, Easy/Medium Quizzes, Daily GK |
| **College Students** | Broad awareness of polity, economy, science, environment, and global affairs for placements and debates | Category explorer, Current Affairs, Bookmarks, Timed Quizzes |
| **Competitive Exam Aspirants** | Accurate static GK + dated current affairs, difficulty-tiered MCQs, negative-free/timed practice, error review, monthly digests | Topic-based Quizzes, Answer Review, Monthly Summaries, Student Dashboard |
| **General Knowledge Enthusiasts** | Quick daily discovery, random facts, cross-topic exploration, streak motivation | Homepage Daily GK, Random Fact Discovery, Achievements |

---

## 5. Core Platform Pillars

1. **Structured Static GK Learning:** A three-tier taxonomy (`Category → SubCategory → Topic`) covering 16 core knowledge domains across India and the world.
2. **Verified Educational Articles:** Readable, citation-backed articles with reading time, publication/update timestamps, imagery, and related-article discovery.
3. **Daily Interesting Facts:** Bite-sized historical, scientific, Indian, and world facts with random discovery to reinforce daily engagement.
4. **Fair Quiz Engine:** Category-, topic-, difficulty-, daily-, and random-mode MCQs with server-side answer evaluation so correct answers are never exposed prior to submission.
5. **Source-Backed Current Affairs:** Dated news briefs spanning national, international, science & tech, sports, awards/appointments, and government schemes, aggregated into monthly summaries.
6. **Student Progress & Habit Loop:** Authenticated dashboard featuring quiz metrics, accuracy trends, activity streaks, bookmarks, saved questions, and achievements.
7. **Editorial Governance & Admin Control:** Role-based content workflows using Django Admin for MVP (with an optional custom React Admin CMS planned for a later phase).

---

## 6. Approved Technology Stack

No changes may be made to this stack without documented technical justification and explicit stakeholder approval.

| Layer | Technology | Role |
| --- | --- | --- |
| **Frontend Framework** | React.js (existing scaffold: `^19.3.1`) | Component-based SPA UI |
| **Build Tool** | Vite (existing scaffold: `^8.4.5`) | Dev server, HMR, production bundling |
| **Styling** | Tailwind CSS | Utility-first design system and responsive layout |
| **Routing** | React Router DOM | Client-side routing and route guards |
| **HTTP Client** | Axios | API communication and JWT interceptors |
| **Server State** | TanStack Query | Caching, synchronization, loading/error states |
| **Icons** | Lucide React | Consistent vector iconography |
| **Charts** | Recharts | Student dashboard & analytics visualizations |
| **Backend Language** | Python | Server-side application logic |
| **Backend Framework** | Django | Core framework, ORM, migrations, Django Admin |
| **API Framework** | Django REST Framework (DRF) | Versioned REST API (`/api/v1/`) |
| **Authentication** | DRF Simple JWT | Stateless JWT access/refresh token authentication |
| **Database** | PostgreSQL | Relational storage, indexing, full-text search |
| **Frontend Hosting** | Vercel | Static SPA hosting and CDN |
| **Backend Hosting** | Render | Managed Python web service hosting |
| **Database Hosting** | Neon or Supabase PostgreSQL | Managed PostgreSQL *(exact selection pending — `UD-002`)* |

---

## 7. Existing Workspace Baseline

Inspection of `C:\KnowSphere` on 2026-12-24 confirmed the following pre-existing files (all preserved untouched during Phase 1):

| Path | Status / Contents |
| --- | --- |
| `C:\KnowSphere\frontend\` | Initial React + Vite JavaScript template (`react@^19.3.1`, `react-dom@^19.3.1`, `vite@^8.4.5`, `@vitejs/plugin-react@^6.3.1`, `oxlint@^1.98.0`) |
| `C:\KnowSphere\frontend\package.json` | Does **not** yet include Tailwind CSS, React Router DOM, Axios, TanStack Query, Lucide React, or Recharts (deferred to Phase 2+) |
| `C:\KnowSphere\backend\` | Not yet created (deferred to Phase 2/7) |
| `C:\KnowSphere\docs\phase-1\` | Created during Phase 1 for all planning documentation |

> [!NOTE]
> Zero packages were installed and zero application source files were modified or created during Phase 1.

---

## 8. Project Scope & Phased Boundaries

### 8.1 In Scope (MVP — Phases 1–16)
- Public landing page, GK category/subcategory/topic browsing, articles, interesting facts, current affairs, monthly summaries, and search
- 16-category taxonomy schema (see `UD-001` regarding initial content population count)
- Server-evaluated MCQ quiz engine (category, topic, difficulty, timed, daily, random) with post-submission review
- Student registration, login/logout, JWT authentication, profile, password management, preferences
- Student dashboard with analytics, bookmarks, saved questions, learning progress, and achievements
- Editorial content management via Django Admin with role-based permissions (`Guest`, `Student`, `Content Editor`, `Administrator`)
- Initial curated content launch targets (500 MCQs, 50 articles, 100 facts, 30 current-affairs entries)

### 8.2 Explicitly Out of Scope (MVP)
- Native iOS/Android mobile apps *(responsive mobile-first web app only)*
- Live multiplayer quiz battles, leaderboards, or social forums/comments
- Paid subscriptions, payment gateways, or ad networks
- Automated unverified AI-generated fact publishing
- Offline-first PWA sync or downloadable PDF mock-test generator *(candidates for post-MVP v1.2+)*
- Real-time push notifications

---

## 9. Success Metrics & KPIs

| Metric | Launch Target (90 Days Post-Launch) | Measurement Method |
| --- | --- | --- |
| **Verified Content Baseline** | 500 MCQs, 50 articles, 100 facts, 30 current affairs | Admin analytics & audit checklist |
| **Quiz Answer Security** | 0% pre-submission answer leakage | Automated API response audit tests |
| **Core Web Vitals** | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 | Lighthouse / CrUX |
| **API Latency (p95)** | ≤ 300 ms for standard read endpoints | Backend logs / monitoring |
| **Accessibility** | WCAG 2.1 AA compliance on core user flows | Automated axe/Lighthouse + keyboard checks |
| **Learner Engagement** | ≥ 40% of registered students completing ≥ 3 quizzes | Analytics (`QuizAttempt` aggregates) |
| **Daily Habit Loop** | ≥ 20% 7-day returning active students | `DailyActivity` retention query |

---

## 10. Key Phase 1 Document Index

| # | Document | Purpose |
| --- | --- | --- |
| 1 | [PROJECT_OVERVIEW.md](file:///C:/KnowSphere/docs/phase-1/PROJECT_OVERVIEW.md) | Vision, audience, stack, baseline, scope, KPIs |
| 2 | [PROJECT_REQUIREMENTS.md](file:///C:/KnowSphere/docs/phase-1/PROJECT_REQUIREMENTS.md) | Feature inventory, taxonomy, business rules, assumptions, unresolved decisions |
| 3 | [FUNCTIONAL_REQUIREMENTS.md](file:///C:/KnowSphere/docs/phase-1/FUNCTIONAL_REQUIREMENTS.md) | Traceable `FR-001`–`FR-062` specifications with acceptance criteria |
| 4 | [NON_FUNCTIONAL_REQUIREMENTS.md](file:///C:/KnowSphere/docs/phase-1/NON_FUNCTIONAL_REQUIREMENTS.md) | Measurable quality attributes (`NFR-001`–`NFR-036`) |
| 5 | [USER_ROLES_AND_PERMISSIONS.md](file:///C:/KnowSphere/docs/phase-1/USER_ROLES_AND_PERMISSIONS.md) | Role definitions, RBAC rules, permission matrix |
| 6 | [UI_UX_GUIDELINES.md](file:///C:/KnowSphere/docs/phase-1/UI_UX_GUIDELINES.md) | Brand colors, typography, layout, components, accessibility |
| 7 | [DATABASE_DESIGN.md](file:///C:/KnowSphere/docs/phase-1/DATABASE_DESIGN.md) | 20 conceptual entities, constraints, indexes, Mermaid ER diagram |
| 8 | [API_SPECIFICATION.md](file:///C:/KnowSphere/docs/phase-1/API_SPECIFICATION.md) | `/api/v1/` REST contract, payloads, error envelope, security rules |
| 9 | [SYSTEM_ARCHITECTURE.md](file:///C:/KnowSphere/docs/phase-1/SYSTEM_ARCHITECTURE.md) | React + Django modular architecture, data flows, deployment topology |
| 10 | [CONTENT_STRATEGY.md](file:///C:/KnowSphere/docs/phase-1/CONTENT_STRATEGY.md) | Editorial workflow, verification, deduplication, staleness review |
| 11 | [PROJECT_ROADMAP.md](file:///C:/KnowSphere/docs/phase-1/PROJECT_ROADMAP.md) | 16-phase delivery plan, dependencies, timeline, critical path |
| 12 | [PHASE_1_COMPLETION_REPORT.md](file:///C:/KnowSphere/docs/phase-1/PHASE_1_COMPLETION_REPORT.md) | Verification checklist, cross-doc audit, readiness sign-off |
