# KnowSphere — Project Requirements

**Document ID:** `KS-P1-002`  
**Phase:** Phase 1 — Requirements Analysis & Project Planning  
**Version:** 1.0  
**Status:** Draft for Stakeholder Approval  
**Last Updated:** 2026-12-24  

---

## 1. Purpose

This document translates KnowSphere's vision into a structured business and product requirements baseline. It documents every core platform module, the canonical GK taxonomy, high-level business rules, constraints, assumptions, and unresolved decisions requiring stakeholder sign-off before Phase 2 begins.

Detailed testable requirements live in [FUNCTIONAL_REQUIREMENTS.md](file:///C:/KnowSphere/docs/phase-1/FUNCTIONAL_REQUIREMENTS.md) and [NON_FUNCTIONAL_REQUIREMENTS.md](file:///C:/KnowSphere/docs/phase-1/NON_FUNCTIONAL_REQUIREMENTS.md).

---

## 2. Core Platform Feature Modules

### A. Homepage
The homepage serves as the primary discovery hub and must immediately communicate KnowSphere's value while keeping cognitive load low:
- Modern, clean educational landing page with clear navigation header and footer
- Hero section with tagline (*"Learn Something New Every Day."*) and global search bar
- Featured GK categories grid (linking directly into category explorers)
- Daily GK Question widget (teaser card linking to interactive answer attempt/check)
- Interesting Facts showcase (daily featured fact + quick random-fact trigger)
- Latest Educational Articles grid (thumbnail, category badge, reading time, publication date)
- Current Affairs highlights strip (recent dated entries with category tags)
- Popular Quizzes showcase (difficulty badge, question count, duration)
- Global search entry point with keyboard accessibility
- Clear Login and Registration CTAs (replaced by user menu & Dashboard link when authenticated)

### B. GK Categories & Learning Taxonomy
A strict three-level hierarchy supports structured exploration: `Category → SubCategory → Topic`. Each level carries a unique slug, short description, icon/visual identifier, sort order, and active/published flag.

| # | Category Name | Slug | Scope Overview | MVP Launch Tier* |
| --- | --- | --- | --- | --- |
| 1 | Indian History | `indian-history` | Ancient, Medieval, Modern, Freedom Struggle | Tier 1 (Core 12) |
| 2 | World History | `world-history` | Civilizations, Revolutions, World Wars, Modern Era | Tier 1 (Core 12) |
| 3 | Indian Geography | `indian-geography` | Physiography, Rivers, Climate, Soils, States | Tier 1 (Core 12) |
| 4 | World Geography | `world-geography` | Continents, Oceans, Straits, Mountains, Capitals | Tier 1 (Core 12) |
| 5 | Indian Constitution and Polity | `indian-constitution-and-polity` | Fundamental Rights, Parliament, Judiciary, Amendments | Tier 1 (Core 12) |
| 6 | Science and Technology | `science-and-technology` | Physics, Chemistry, Biology, Computing, Innovations | Tier 1 (Core 12) |
| 7 | Space and Astronomy | `space-and-astronomy` | Solar System, ISRO, NASA, Missions, Telescopes | Tier 1 (Core 12) |
| 8 | Environment and Ecology | `environment-and-ecology` | Biodiversity, Climate Change, Protected Areas, Treaties | Tier 1 (Core 12) |
| 9 | Sports | `sports` | Olympics, Cricket, Major Tournaments, Terminology | Tier 1 (Core 12) |
| 10 | Awards and Honours | `awards-and-honours` | Bharat Ratna, Padma, Nobel, Booker, Sports Awards | Tier 1 (Core 12) |
| 11 | Economy | `economy` | Macro/Micro basics, Indian Economy, Banking, Budget | Tier 1 (Core 12) |
| 12 | International Organizations | `international-organizations` | UN, WHO, IMF, World Bank, WTO, BRICS, G20 | Tier 1 (Core 12) |
| 13 | Books and Authors | `books-and-authors` | Classic & modern Indian and world literature | Tier 2 (Full 16) |
| 14 | Important Personalities | `important-personalities` | Leaders, Scientists, Reformers, Pioneers | Tier 2 (Full 16) |
| 15 | Art and Culture | `art-and-culture` | Dances, Music, Architecture, Festivals, UNESCO Heritage | Tier 2 (Full 16) |
| 16 | General Knowledge | `general-knowledge` | Firsts, Superlatives, Important Days, Symbols, Misc. | Tier 2 (Full 16) |

*\*Reconciliation Note (`UD-001`): The taxonomy supports all 16 categories from day one. Tier 1 vs. Tier 2 distinguishes the 10–12 initial content-population target from the full 16-category catalog.*

### C. Educational Articles
- Topic-linked educational articles covering Indian and world knowledge
- Structured, easy-to-understand explanations (headings, lists, tables, callouts)
- Relevant images and illustrations with descriptive alt text and attribution
- Related articles recommendations (same topic/subcategory/category)
- Automatically calculated or editor-confirmed reading time (minutes)
- Publication date (`published_at`) and last-updated timestamp (`updated_at`)
- One or more linked credible source references (`ContentSource`)
- Support for editorial states (`DRAFT`, `IN_REVIEW`, `PUBLISHED`, `ARCHIVED`)
- Safe HTML/Markdown rendering sanitized against XSS

### D. Interesting Facts
- Curated daily featured fact (`featured_date`)
- Classification by fact type: `HISTORICAL`, `SCIENTIFIC`, `INDIAN`, `WORLD`, `GENERAL`
- Optional link to Category / Topic and credible `ContentSource`
- Random fact discovery endpoint (avoiding repeating the immediately preceding fact when possible)
- Shareable/bookmarkable bite-sized cards

### E. Quiz System
- Multiple-choice questions (typically 4 options; 1 correct option for MVP)
- Quiz modes:
  - Category-based quizzes
  - Topic-based quizzes
  - Difficulty-filtered quizzes (`EASY`, `MEDIUM`, `HARD`)
  - Timed quizzes (server-tracked `started_at` and enforced time budget)
  - Daily quiz (`DAILY` type linked to a calendar date)
  - Random-question practice quizzes (dynamically assembled without exposing answers)
- Instant feedback upon submission
- Final score, total questions, correct/incorrect/unanswered counts, and accuracy percentage
- Post-submission answer review displaying selected option, correct option, explanation, and source reference
- Persistent quiz history for authenticated students

> [!IMPORTANT]
> **Non-Negotiable Quiz Security Rule:** Correct answer flags (`is_correct`), answer keys, and post-answer explanations must **never** be serialized or transmitted to the frontend before the quiz attempt is officially submitted on the server.

### F. User Authentication & Accounts
- Student registration with unique email/username and strong password rules
- Login, logout (with refresh token blacklisting/invalidation), and JWT access/refresh lifecycle
- User profile viewing and editing (name, avatar URL, bio, target exam/education level)
- Password change (authenticated) and password reset workflow *(email provider pending — `UD-005`)*
- Student learning preferences (preferred categories, default quiz difficulty, daily goal, UI/email notification preferences)

### G. Student Dashboard
- Summary KPI cards: total quizzes attempted, average accuracy %, current & longest learning streak, bookmarked items count
- Quiz performance charts (Recharts): accuracy trend over time, performance breakdown by category, difficulty distribution
- Recent learning activity feed and daily activity heatmap/bar view (`DailyActivity`)
- Bookmarked articles management
- Saved questions (bookmarked MCQs) management
- Saved facts and current affairs management
- Topic/category learning progress indicators
- Achievement badge system (earned vs. locked badges with unlock criteria and timestamps)

### H. Current Affairs
- Daily current-affairs entries with mandatory `published_date` and at least one credible `ContentSource`
- Structured sections/categories:
  - National News (`NATIONAL`)
  - International News (`INTERNATIONAL`)
  - Science & Technology Updates (`SCIENCE_TECH`)
  - Sports Updates (`SPORTS`)
  - Awards & Appointments (`AWARDS_APPOINTMENTS`)
  - Government Schemes (`GOVERNMENT_SCHEMES`)
  - Economy & Environment *(optional sub-tag or mapped cleanly to topic)*
- Filtering by date, date range, month/year, and section
- Monthly current-affairs summary pages (aggregated by `YYYY-MM`, grouped by section with editorial overview)

### I. Admin & Content Management
- Authenticated admin portal login (restricted to `ADMIN` and `EDITOR` roles)
- Analytics overview (users, published items, quizzes taken, draft queue, stale content flags)
- Full CRUD for Categories, SubCategories, Topics, Questions/Options, Quizzes, Articles, Facts, Current Affairs, Content Sources, Achievements
- User account management (view, deactivate/reactivate, role assignment — `ADMIN` only)
- Publication workflow controls (`DRAFT → IN_REVIEW → PUBLISHED → ARCHIVED`) and review tracking
- **MVP Implementation Strategy:** Django Admin customized with filters, search, inlines, bulk actions, and permission groups. A custom React Admin Dashboard is planned as Phase 11 / post-MVP enhancement (`UD-010`).

---

## 3. Business Rules

| ID | Rule | Affected Modules |
| --- | --- | --- |
| `BR-001` | Only items with status `PUBLISHED` and `published_at <= now` are visible to Guest and Student users. | Articles, Facts, Current Affairs, Quizzes, Questions |
| `BR-002` | Every `CurrentAffair` entry must have a `published_date` and ≥ 1 linked `ContentSource` before transitioning to `PUBLISHED`. | Current Affairs, Admin |
| `BR-003` | Every `Article` and `Fact` should have ≥ 1 verified `ContentSource` before publication; editorial checklist requires verification sign-off. | Articles, Facts, Admin |
| `BR-004` | Quiz questions must never return `is_correct` or `explanation` in any active/unsubmitted quiz API response. | Quizzes, Attempts, Questions |
| `BR-005` | Timed quiz attempts validate elapsed time against `time_limit_seconds` plus a small network grace window (e.g., 10 seconds) on submission. Late submissions are auto-closed and graded on saved answers. | Quizzes, Results |
| `BR-006` | Duplicate questions within the same topic must be screened using normalized text fingerprinting prior to publication. | Questions, Content Workflow |
| `BR-007` | Each `Quiz` must contain ≥ 1 active, `PUBLISHED` question before it can be marked `PUBLISHED`. | Quizzes |
| `BR-008` | Users may only view, update, or delete their own `QuizAttempt` records, `Bookmark` entries, `UserPreference`, and `StudentProfile`. | Accounts, Results, Bookmarks |
| `BR-009` | Deleted/deactivated categories containing published content must be soft-deactivated (`is_active=False`) rather than cascading hard deletion. | Categories, Data Integrity |
| `BR-010` | AI-generated draft content is treated strictly as `DRAFT` / unverified until a human editor verifies facts against authoritative sources. | Content Strategy, Admin |

---

## 4. Constraints

1. **Fixed Technology Stack:** Must use the exact frontend, backend, database, and hosting technologies listed in [PROJECT_OVERVIEW.md](file:///C:/KnowSphere/docs/phase-1/PROJECT_OVERVIEW.md).
2. **Phase 1 Boundary:** No application code, installs, migrations, or deployments occur in Phase 1.
3. **Existing Workspace Preservation:** Existing `C:\KnowSphere\frontend\` template files must remain intact.
4. **Free-Tier Deployment Compatibility:** Hosting architecture (Vercel + Render + Neon/Supabase) must account for Render free/starter cold starts, stateless ephemeral filesystems (no local media uploads in production), and PostgreSQL connection pooling limits.
5. **Accuracy Mandate:** Content must never claim unverified facts as confirmed; every current-affairs entry requires date + source.

---

## 5. Key Assumptions

| ID | Assumption | Impact if Changed |
| --- | --- | --- |
| `A-001` | MVP operates solely in English; text encoding is UTF-8 throughout to support proper nouns and future localization. | UI i18n framework and duplicated content fields would be required. |
| `A-002` | Initial editorial administration uses customized Django Admin before deciding on a custom React Admin CMS. | Front-end scope and timeline increase if React CMS moves into MVP. |
| `A-003` | Image/media assets will be hosted on an external object storage/CDN service rather than Render's ephemeral local disk. | File upload pipeline requires storage adapter setup in Phase 7. |
| `A-004` | Email-based password reset uses a transactional email provider configured via environment variables. | Without an email service, password reset falls back to admin-assisted recovery during early testing. |
| `A-005` | Search runs on PostgreSQL Full-Text Search (`tsvector` + GIN index) and trigram matching (`pg_trgm`) for MVP scale. | External search engine required only if corpus exceeds ~100k documents. |
| `A-006` | All timestamps are stored in UTC in PostgreSQL and displayed in the user's locale (default IST `Asia/Kolkata` awareness for India daily quiz/current affairs dates). | Date-boundary logic for "Daily GK" and "Daily Current Affairs" must be explicit. |

---

## 6. Unresolved Decisions (Decision Log)

These decisions require stakeholder confirmation prior to or during Phase 2. None block Phase 1 completion.

| ID | Topic | Options | Recommended Default | Owner / Target Phase |
| --- | --- | --- | --- | --- |
| `UD-001` | MVP Launch Category Content Count | (a) Populate all 16 categories at launch, or (b) Launch 12 Tier-1 categories first (keeping all 16 in schema) | (b) Define all 16 categories in DB; prioritize populating 12 Tier-1 categories for MVP launch, then fill Tier 2 | Product Owner (Phase 13) |
| `UD-002` | Managed PostgreSQL Host | Neon vs. Supabase PostgreSQL | Neon (branching + serverless scaling) or Supabase (bundled Storage/Auth options; note we use Django JWT, not Supabase Auth) | Tech Lead (Phase 2) |
| `UD-003` | Frontend Language | JavaScript/JSX (matches existing `C:\KnowSphere\frontend\` scaffold) vs. TypeScript | Keep JavaScript/JSX for velocity (consistent with current scaffold), revisit TS migration if team scales | Tech Lead (Phase 2) |
| `UD-004` | Media & Image Storage | Cloudinary vs. Cloudflare R2 / AWS S3 vs. Supabase Storage | Cloudflare R2 or Cloudinary (generous free tier + image optimization/CDN) | Tech Lead (Phase 7) |
| `UD-005` | Transactional Email Provider | Resend vs. Brevo vs. SendGrid vs. SMTP | Resend or Brevo (simple API, free starter tier) | Tech Lead (Phase 8) |
| `UD-006` | Media Licensing Policy | Public domain / CC-BY / original SVGs / stock | Strict registry of license + attribution on `ContentSource` or image metadata | Editorial Lead (Phase 13) |
| `UD-007` | JWT Refresh Token Storage | `HttpOnly; Secure; SameSite` cookie vs. JSON response body | `HttpOnly; Secure; SameSite=Lax/None` cookie for refresh token + in-memory access token (evaluate cross-origin Vercel↔Render domain config) | Security / Tech Lead (Phase 8) |
| `UD-008` | Guest Quiz Submissions | Allow anonymous server-graded preview (no history) vs. login-required for full quizzes | Allow Guest to attempt **Daily GK Question** and sample short quizzes (no DB history); require login for saved history, timed exams, and dashboard tracking | Product Owner (Phase 9) |
| `UD-009` | Multilingual Support | English-only vs. Hindi + English | English-only MVP; design schema cleanly for future translation table if needed | Product Owner (Post-MVP) |
| `UD-010` | Custom React Admin Dashboard | Django Admin only for MVP vs. full React CMS in Phase 11 | Customized Django Admin for MVP launch; React Admin dashboard scoped as v1.1 unless required earlier | Product Owner (Phase 11) |
| `UD-011` | Daily Date Boundary Timezone | UTC vs. IST (`Asia/Kolkata`) | Use `Asia/Kolkata` (IST) calendar date for "Daily GK", "Daily Quiz", and "Daily Current Affairs" keys while storing timestamps in UTC | Product Owner (Phase 7) |
| `UD-012` | Article Markup Format | Markdown (rendered safely on client/server) vs. sanitized rich HTML | Markdown stored in DB + sanitized HTML rendering to ease editorial reviews and Git-friendly backups | Tech Lead (Phase 6/7) |
