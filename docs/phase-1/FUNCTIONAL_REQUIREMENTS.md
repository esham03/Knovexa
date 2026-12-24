# KnowSphere — Functional Requirements Specification

**Document ID:** `KS-P1-003`  
**Phase:** Phase 1 — Requirements Analysis & Project Planning  
**Version:** 1.0  
**Status:** Draft for Stakeholder Approval  
**Last Updated:** 2026-12-24  

---

## 1. Conventions

- **Requirement ID Format:** `FR-XXX` (3-digit sequential identifier).
- **IDs `FR-001` through `FR-010`** map directly to the core baseline requirements specified in the project brief.
- **Priorities:**
  - **Critical:** Mandatory for MVP launch and platform correctness/security.
  - **High:** Core user value expected at MVP launch.
  - **Medium:** Important enhancement that strengthens usability/retention; included in MVP if schedule permits.
  - **Low:** Desirable polish or deferred post-MVP enhancement.
- **Roles:** `Guest`, `Student`, `Content Editor`, `Admin`, or `All` (see [USER_ROLES_AND_PERMISSIONS.md](file:///C:/KnowSphere/docs/phase-1/USER_ROLES_AND_PERMISSIONS.md)).

---

## 2. Core Baseline Functional Requirements (`FR-001` – `FR-010`)

| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| --- | --- | --- | --- | --- |
| `FR-001` | **User Registration:** Visitors can create a student account using full name, username, email, and password. | Guest | Critical | Validates unique email/username (case-insensitive) and password policy; creates `User` (`role=STUDENT`), `StudentProfile`, and `UserPreference` atomically; returns HTTP `201` without password hash; duplicate email returns HTTP `400` with clear field error. |
| `FR-002` | **User Authentication:** Users can log in with email/username and password, refresh JWT tokens, and log out securely. | All | Critical | Valid credentials issue short-lived JWT access token and refresh token; invalid credentials return generic HTTP `401`; refresh rotates token; logout blacklists refresh token; expired/revoked tokens are rejected. |
| `FR-003` | **Browse GK Categories:** Users can browse active GK categories, subcategories, and topics in a structured hierarchy. | All | Critical | Displays ordered active categories with descriptions, icons, and published content counts; clicking a category lists its subcategories and topics; unpublished/inactive items are excluded for Guest and Student. |
| `FR-004` | **Read Educational Articles:** Users can open and read published educational articles with rich structured formatting, images, reading time, dates, and source references. | All | Critical | Renders sanitized article content, hero/inline images with alt text, reading time, `published_at`, `updated_at`, category/topic breadcrumbs, and linked `ContentSource` citations; returns HTTP `404` for drafts or missing slugs. |
| `FR-005` | **Attempt Quizzes:** Users can start and complete quizzes, selecting one option per MCQ and submitting answers to the backend. | Guest* / Student | Critical | Starting a quiz creates an attempt (or loads active question list); **no `is_correct` flag or explanation is returned prior to submission**; answers can be updated before submit; Guest access follows `UD-008`. |
| `FR-006` | **View Quiz Results:** Users receive server-computed score, percentage, breakdown, and post-submission answer review. | Guest* / Student | Critical | Submission triggers server-side grading inside a DB transaction; returns score, total, correct/incorrect/unanswered counts, percentage, time taken, and per-question review with correct option, explanation, and source. |
| `FR-007` | **Bookmark Content:** Authenticated students can bookmark and unbookmark articles, questions, facts, and current affairs entries. | Student | High | Toggle endpoint creates/deletes bookmark scoped to authenticated user; prevents duplicate bookmarks on same target item; returns current bookmark state; unauthenticated request returns HTTP `401`. |
| `FR-008` | **Track Learning Progress:** Authenticated students can view aggregated quiz performance, accuracy, streaks, and activity trends. | Student | High | Dashboard displays total quizzes attempted, average accuracy %, category-wise accuracy, daily activity log (`DailyActivity`), and current/longest streak calculated purely from persisted attempts and reading activity. |
| `FR-009` | **Search Educational Content:** Users can search across categories, topics, articles, facts, current affairs, and quizzes by keyword. | All | High | Query returns grouped/tabbed paginated results with snippet highlights and category tags; handles empty/short queries gracefully; filters strictly to `PUBLISHED` records for non-editorial users; supports keyword + type filter. |
| `FR-010` | **Manage Platform Content:** Editors and Admins can create, edit, categorize, verify, publish, and archive platform content. | Content Editor, Admin | Critical | Role-protected management interface (Django Admin for MVP) supports full CRUD for categories, topics, articles, facts, questions, quizzes, current affairs, and sources; enforces validation rules (`BR-001`–`BR-007`). |

---

## 3. Homepage & Discovery (`FR-011` – `FR-015`)

| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| --- | --- | --- | --- | --- |
| `FR-011` | **Landing Page Showcase:** Homepage displays hero banner, featured categories, Daily GK Question, Interesting Facts, latest articles, current affairs highlights, and popular quizzes. | All | Critical | Single aggregated endpoint or parallel cached queries render all sections; empty sections degrade gracefully with non-broken placeholders; mobile-first responsive layout verified at 360px, 768px, and 1280px+. |
| `FR-012` | **Daily GK Question Widget:** Homepage displays one curated Daily GK Question per calendar day allowing quick answer checking. | All | High | Serves the active question assigned for the current date (with fallback to latest featured question); validates selected option via backend endpoint returning correctness and short explanation *only after* user selects and submits. |
| `FR-013` | **Navigation Header & Footer:** Persistent responsive navigation with links to Categories, Articles, Facts, Quizzes, Current Affairs, Search, and Auth/Dashboard controls. | All | Critical | Desktop bar and mobile drawer expose all core routes; active route is highlighted; authenticated users see profile avatar/dropdown and Dashboard link; Guests see Login and Register buttons. |
| `FR-014` | **SEO Metadata & Friendly URLs:** Public pages use descriptive slug-based URLs, dynamic `<title>`, meta descriptions, and Open Graph tags. | All | Medium | Articles (`/articles/:slug`), categories (`/categories/:slug`), topics, quizzes, and current affairs expose clean readable slugs and unique page metadata. |
| `FR-015` | **Shareable Content Links:** Users can copy direct links to articles, facts, and current-affairs items. | All | Low | One-click copy-link button copies canonical URL and shows non-intrusive toast confirmation. |

---

## 4. GK Categories & Topics (`FR-016` – `FR-019`)

| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| --- | --- | --- | --- | --- |
| `FR-016` | **SubCategory & Topic Hierarchy:** Categories organize content into SubCategories and individual Topics with breadcrumbs. | All | High | Navigating `Category → SubCategory → Topic` displays accurate breadcrumb links and lists associated published articles, facts, and quizzes. |
| `FR-017` | **Category Content Counts & Filtering:** Category cards and detail views display counts of published articles, quizzes, and facts, and support sorting/filtering. | All | Medium | Counts reflect only `PUBLISHED` items; topic views allow sorting by newest, oldest, or reading time/difficulty. |
| `FR-018` | **Topic Cross-Linking:** Viewing a Topic links learners to both educational articles and practice quizzes tagged to that topic. | All | High | Topic page includes tabs/sections for Articles, Practice Quizzes, and Facts so learners can study and immediately test understanding. |
| `FR-019` | **Soft Deactivation of Taxonomy:** Admins can deactivate a Category, SubCategory, or Topic without losing historical content. | Admin | High | Setting `is_active=False` hides the node from public navigation while retaining DB relations; warns admin if published items exist under it. |

---

## 5. Educational Articles (`FR-020` – `FR-024`)

| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| --- | --- | --- | --- | --- |
| `FR-020` | **Article Listing & Filters:** Users can browse paginated articles filtered by category, subcategory, topic, featured status, and sort order. | All | Critical | Supports pagination (`page`, `page_size`), filtering query params, and returns card metadata (title, slug, summary, thumbnail, category, reading time, `published_at`). |
| `FR-021` | **Related Articles:** Each article page suggests 3–5 relevant published articles. | All | Medium | Prioritizes articles sharing the same `Topic`, then `SubCategory`, then `Category`, excluding the current article. |
| `FR-022` | **Reading Time & Timestamps:** Articles display estimated reading time, initial publication date, and last-updated date. | All | Medium | Reading time auto-calculates at ~200 words/min when saved if not manually overridden; displays `Updated` badge when `updated_at` differs significantly from `published_at`. |
| `FR-023` | **Source References Display:** Article footer renders all linked `ContentSource` citations with clickable external URLs (`rel="noopener noreferrer"`). | All | High | Displays source title, publisher, access/verification date, and link; opens external links safely in new tab. |
| `FR-024` | **Reading Progress Event:** Authenticated users viewing an article for a minimal threshold record reading activity toward daily learning logs. | Student | Low | Optional lightweight `POST` logs article read in `DailyActivity` (idempotent per user/article/day) without blocking page render. |

---

## 6. Interesting Facts (`FR-025` – `FR-028`)

| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| --- | --- | --- | --- | --- |
| `FR-025` | **Browse & Filter Facts:** Users can browse interesting facts filtered by fact type (`HISTORICAL`, `SCIENTIFIC`, `INDIAN`, `WORLD`, `GENERAL`) and category. | All | High | Paginated list returns fact text, short title, type badge, optional image, category tag, and source reference. |
| `FR-026` | **Daily Featured Fact:** Platform surfaces a designated daily interesting fact on the Homepage and Facts page. | All | High | Selects fact where `featured_date` equals current date (fallback to latest featured published fact if unset). |
| `FR-027` | **Random Fact Discovery:** Users can click "Discover Random Fact" to fetch another verified published fact. | All | High | Endpoint accepts optional `exclude_id` so the immediately preceding fact is not returned again when multiple facts exist. |
| `FR-028` | **Fact Source Citation:** Every published fact displays its linked `ContentSource` citation. | All | High | Fact card/modal shows publisher and reference link or book/document citation when URL is unavailable. |

---

## 7. Quiz System (`FR-029` – `FR-038`)

| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| --- | --- | --- | --- | --- |
| `FR-029` | **Quiz Catalog & Filtering:** Users can browse published quizzes filtered by category, topic, quiz type (`STANDARD`, `DAILY`, `TOPIC`, `CATEGORY`, `TIMED`), and difficulty (`EASY`, `MEDIUM`, `HARD`). | All | Critical | Paginated listing shows title, description, category/topic, difficulty, question count, time limit, and attempt count. |
| `FR-030` | **Dynamic Random Quiz Generator:** Users can start an ad-hoc quiz selecting optional category, difficulty, and question count (e.g., 5, 10, 15, 20). | Guest* / Student | High | Server randomly selects active `PUBLISHED` questions matching filters; returns error with available count if fewer matching questions exist; creates tracked attempt session without exposing answer keys. |
| `FR-031` | **Daily Quiz:** Platform provides one featured Daily Quiz per calendar day. | Guest* / Student | High | Returns active quiz with `quiz_type=DAILY` matching current date (with graceful fallback message if not yet published); records daily completion for streaks. |
| `FR-032` | **Timed Quiz Enforcement:** Timed quizzes display a live countdown and auto-submit when time expires. | Student (Guest*) | High | Server records `started_at` and computes `expires_at = started_at + time_limit_seconds`; client syncs countdown from server timestamp; submissions after `expires_at + grace_seconds` are marked `EXPIRED` and graded on already-saved answers. |
| `FR-033` | **Question Navigation & Auto-Save:** During an attempt, users can move between questions, flag for review (UI state), see answered/unanswered indicators, and optionally save answers incrementally. | Guest* / Student | Medium | Incremental answer save (`POST .../answers`) persists selection per question on the server for authenticated attempts without returning correctness. |
| `FR-034` | **Strict Pre-Submission Answer Protection:** Quiz start/detail/question endpoints must never leak correct options or explanations. | All | Critical | DRF serializers exclude `is_correct`, `explanation`, and answer-revealing metadata for all non-editorial endpoints until attempt status is `SUBMITTED` or `EXPIRED`. Verified by automated security tests. |
| `FR-035` | **Answer Review & Explanations:** Completed attempt results show every question, user's chosen option, correct option, status (Correct/Incorrect/Unanswered), explanation, and source citation. | Attempt Owner | Critical | Only the owner (or Admin) can view an attempt's review; another user's attempt ID returns HTTP `403`/`404`. |
| `FR-036` | **Quiz Attempt History:** Authenticated students can view a paginated history of past quiz attempts with scores, percentages, dates, and links to full reviews. | Student | High | Filterable by category, difficulty, and date range; ordered newest first; clicking an attempt opens full review (`FR-035`). |
| `FR-037` | **Retake Quiz:** Users can start a fresh attempt of a previously completed quiz without overwriting past attempt records. | Student | Medium | Creates a new `QuizAttempt` row linked to the same `Quiz`; past attempts remain immutable for history and analytics accuracy. |
| `FR-038` | **Prevent Double Submission:** Submitting an already-submitted quiz attempt is idempotent and does not duplicate stats or achievements. | All | Critical | Backend checks attempt status inside `select_for_update()` transaction; returns existing result or HTTP `409 Conflict` if already finalized. |

---

## 8. Authentication, Profile & Preferences (`FR-039` – `FR-044`)

| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| --- | --- | --- | --- | --- |
| `FR-039` | **View & Update Profile:** Authenticated users can view and update full name, avatar, bio, education level, and target exam. | Student, Editor, Admin | High | Validates field lengths and safe image URL/upload; role/privilege fields (`is_staff`, `is_superuser`, `role`) are strictly read-only on self-profile endpoint. |
| `FR-040` | **Change Password:** Authenticated users can change their password by confirming their current password. | Student, Editor, Admin | Critical | Verifies `current_password`, enforces Django password validators on `new_password`, updates hash, and revokes existing refresh tokens if configured. |
| `FR-041` | **Password Reset Request & Confirm:** Users who forgot their password can request a time-limited reset token via email and set a new password. | Guest | High | Endpoint always returns generic HTTP `200` (prevents email enumeration); token expires after configured window (e.g., 1 hour) and is single-use. *(Requires email service — `UD-005`.)* |
| `FR-042` | **Student Preferences:** Users can configure preferred GK categories, default quiz difficulty, daily quiz goal, and digest/reminder flags. | Student | Medium | Saves to `UserPreference`; preferences personalize homepage/quiz recommendations and daily goal progress bars. |
| `FR-043` | **Account Deactivation / Deletion Request:** Users can deactivate their account (soft delete) after password confirmation. | Student | Medium | Sets `is_active=False`, invalidates refresh tokens, revokes login; personal data deletion follows documented retention policy. |
| `FR-044` | **Email Verification (Post-MVP / Optional):** Optionally send a verification email link upon registration. | Student | Low | Stores `email_verified` boolean; unverified users may still browse and practice until enforcement is turned on. |

---

## 9. Student Dashboard & Achievements (`FR-045` – `FR-050`)

| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| --- | --- | --- | --- | --- |
| `FR-045` | **Dashboard KPI Summary:** Shows total quizzes attempted, total questions answered, overall accuracy %, active streak, longest streak, articles read, and bookmarks count. | Student | High | Computed server-side via optimized aggregate queries; zero division handled cleanly (`0.0%` when no attempts exist). |
| `FR-046` | **Performance Charts:** Displays interactive Recharts visualizations for accuracy over time and category-wise strengths/weaknesses. | Student | High | Charts are responsive, keyboard/screen-reader captioned, and render helpful empty states when no attempts exist. |
| `FR-047` | **Saved Bookmarks & Questions Tabs:** Dashboard organizes bookmarked articles, saved MCQs, saved facts, and saved current affairs with quick open/remove actions. | Student | High | Filterable by bookmark target type; supports pagination and instant removal with optimistic UI rollback on API error. |
| `FR-048` | **Learning Progress Tracker:** Displays progress bars per GK category based on quizzes attempted and articles read. | Student | Medium | Shows percentage and counts clearly against published content in each category. |
| `FR-049` | **Achievements Engine:** Automatically evaluates and awards achievement badges (e.g., First Quiz, 7-Day Streak, 90% Accuracy, Category Explorer) when qualifying milestones are reached. | Student | Medium | Idempotent unique constraint `(user, achievement)` prevents duplicate awards; displays earned date, badge icon, and progress toward locked badges. |
| `FR-050` | **Daily Learning Activity Log:** Tracks per-day counts of quizzes completed, questions answered, and articles read in `DailyActivity`. | Student | High | Powers streak computation and activity chart; updates atomically upon quiz submission and article-read events. |

---

## 10. Current Affairs (`FR-051` – `FR-055`)

| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| --- | --- | --- | --- | --- |
| `FR-051` | **Daily Current Affairs Feed:** Displays current-affairs entries ordered by `published_date` descending, grouped or filterable by date. | All | Critical | Each card shows headline, summary, section badge, `published_date`, and primary source name. |
| `FR-052` | **Section Filtering:** Users can filter current affairs by `NATIONAL`, `INTERNATIONAL`, `SCIENCE_TECH`, `SPORTS`, `AWARDS_APPOINTMENTS`, and `GOVERNMENT_SCHEMES`. | All | High | API query param `section` filters accurately; combined filters (`section` + `month` + `year` + `search`) work seamlessly. |
| `FR-053` | **Government Schemes Detail View:** Dedicated filter/tag highlighting policy objective, launch date/ministry, target beneficiaries, and official portal source. | All | Medium | Displays structured scheme details in scannable summary table when metadata is populated. |
| `FR-054` | **Monthly Current Affairs Summaries:** Provides month-by-month archive pages (`YYYY-MM`) aggregating all published entries grouped by section. | All | High | Returns list of available months with entry counts; monthly view renders ordered sections with source citations. |
| `FR-055` | **Mandatory Date & Source Enforcement:** System rejects publishing any `CurrentAffair` lacking `published_date` or ≥ 1 linked `ContentSource`. | Content Editor, Admin | Critical | Model/admin/serializer validation blocks transition to `PUBLISHED` with descriptive error message. |

---

## 11. Search (`FR-056` – `FR-057`)

| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| --- | --- | --- | --- | --- |
| `FR-056` | **Cross-Content Filtering & Pagination:** Global search supports filtering by content type (`all`, `articles`, `facts`, `current_affairs`, `quizzes`, `categories`, `topics`) and paginates each type. | All | High | Uses PostgreSQL full-text search ranking (`ts_rank`) + trigram fallback for minor typos; sanitized input prevents SQL injection. |
| `FR-057` | **Instant Search Suggestions:** Typing ≥ 2 characters in the search bar shows debounced quick suggestions. | All | Low | 300ms debounce, max 8 suggestions grouped by type; clicking navigates directly to target item. |

---

## 12. Admin & Editorial Governance (`FR-058` – `FR-062`)

| ID | Requirement Description | User Role | Priority | Acceptance Criteria |
| --- | --- | --- | --- | --- |
| `FR-058` | **Admin Analytics Overview:** Admin dashboard displays counts of users, active learners, published vs. draft items per module, total quiz attempts, and content awaiting review. | Admin, Content Editor (scoped) | High | Read-only aggregate metrics endpoint and Django Admin summary view; restricted strictly to `ADMIN`/`EDITOR` roles. |
| `FR-059` | **Content Publication Workflow:** Supports lifecycle states `DRAFT → IN_REVIEW → PUBLISHED → ARCHIVED` with reviewer attribution and review timestamps. | Content Editor, Admin | Critical | Editors can draft and submit for review; Admins (and authorized Editors per RBAC) publish/archive; non-published items never leak to public APIs. |
| `FR-060` | **User & Role Management:** Admins can search, view, activate/deactivate accounts, and manage Content Editor/Admin role assignments. | Admin | High | Restricted strictly to `ADMIN` role; prevents accidental self-lockout of last active superuser. |
| `FR-061` | **Duplicate Question Detection:** Question creation/import flags exact or high-similarity normalized question texts in the same category/topic. | Content Editor, Admin | Medium | Saves `text_hash` (normalized SHA-256) and alerts editor before publishing duplicates. |
| `FR-062` | **Stale Content Review Tracking:** Supports `next_review_date` / `last_verified_at` fields on articles, facts, and questions so editors can filter outdated material for periodic review. | Content Editor, Admin | Medium | Django Admin filter shows items past `next_review_date` so dynamic GK (e.g., office-holders, rankings, schemes) stays accurate. |
