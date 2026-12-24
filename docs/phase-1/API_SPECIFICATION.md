# KnowSphere — REST API Specification

**Document ID:** `KS-P1-008`  
**Phase:** Phase 1 — Requirements Analysis & Project Planning  
**Version:** 1.0  
**Status:** Draft for Stakeholder Approval  
**Last Updated:** 2026-12-24  

---

## 1. API Conventions

- **Base URL Prefix:** `/api/v1/`
- **Format:** JSON (`Content-Type: application/json`), UTF-8
- **Authentication:** JWT via `Authorization: Bearer <access_token>` (DRF Simple JWT). Refresh token transport follows `UD-007` (recommended: `HttpOnly; Secure; SameSite` cookie, with documented JSON fallback during local dev if needed).
- **Versioning:** URI path versioning (`/api/v1/`).
- **Pagination Envelope (All List Endpoints):**
```json
{
  "count": 120,
  "next": "/api/v1/articles/?page=2&page_size=12",
  "previous": null,
  "results": []
}
```
- **Error Envelope (Standardized Exception Handler):**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please fix the highlighted fields.",
    "details": { "email": ["A user with this email already exists."] }
  }
}
```
- **Status Codes:** `200 OK`, `201 Created`, `204 No Content`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `429 Too Many Requests`, `500 Internal Server Error`.
- **OpenAPI Docs (Planned):** `/api/v1/schema/` and interactive Swagger UI at `/api/v1/docs/` (restricted or disabled in public prod if preferred).

> [!IMPORTANT]
> **Anti-Cheat Guarantee:** No quiz fetch, start, active attempt, or incremental save endpoint may ever return `is_correct`, `explanation`, or `correct_option_id`. Those fields are strictly serialized inside `POST /attempts/{id}/submit/` response and `GET /attempts/{id}/result/` only after status is `SUBMITTED` or `EXPIRED`.

*Note: No endpoints are implemented during Phase 1.*

---

## 2. Health Check

| Method | Endpoint | Purpose | Auth | Request / Response |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/health/` | Service & DB connectivity check | Public | **Res `200`:** `{ "status": "ok", "database": "connected", "timestamp": "..." }` |

---

## 3. Authentication (`/api/v1/auth/`)

| Method | Endpoint | Purpose | Auth | Request Body (Summary) | Response (Summary) |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register/` | Register new student (`FR-001`) | Public | `{ full_name, username, email, password, password_confirm }` | `201` `{ user: { id, full_name, username, email, role }, access }` *(+ refresh cookie or token per `UD-007`)* |
| `POST` | `/api/v1/auth/login/` | Authenticate & issue JWT (`FR-002`) | Public | `{ identifier (email or username), password }` | `200` `{ access, user: { id, username, full_name, role } }` *(+ refresh cookie/token)* |
| `POST` | `/api/v1/auth/token/refresh/` | Rotate & issue new access token | Refresh Token | Empty (cookie) or `{ refresh }` | `200` `{ access }` |
| `POST` | `/api/v1/auth/logout/` | Blacklist refresh token & clear cookie | Auth | Empty (cookie) or `{ refresh }` | `204 No Content` |
| `POST` | `/api/v1/auth/password/change/` | Change current password (`FR-040`) | Auth | `{ current_password, new_password, new_password_confirm }` | `200` `{ detail: "Password updated successfully." }` |
| `POST` | `/api/v1/auth/password/reset/` | Request reset link (`FR-041`) | Public | `{ email }` | `200` generic message *(prevents enumeration)* |
| `POST` | `/api/v1/auth/password/reset/confirm/` | Confirm reset token & set password | Public | `{ uid, token, new_password, new_password_confirm }` | `200` `{ detail: "Password has been reset." }` |

---

## 4. Users & Preferences (`/api/v1/users/`)

| Method | Endpoint | Purpose | Auth | Request Body | Response |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/v1/users/me/` | Fetch authenticated user + profile (`FR-039`) | Auth | — | `200` `{ id, email, username, full_name, role, profile: { bio, avatar_url, education_level, target_exam, current_streak, longest_streak } }` |
| `PATCH` | `/api/v1/users/me/` | Update profile fields *(excludes `role`, `is_staff`)* | Auth | `{ full_name?, profile?: { bio, avatar_url, education_level, target_exam, city_or_state } }` | `200` updated user/profile object |
| `POST` | `/api/v1/users/me/deactivate/` | Soft-deactivate own account (`FR-043`) | Auth | `{ password }` | `204 No Content` |
| `GET` | `/api/v1/users/me/preferences/` | Fetch learning preferences (`FR-042`) | Auth | — | `200` `{ preferred_category_ids, default_difficulty, daily_quiz_goal, daily_article_goal, receive_daily_digest, receive_streak_reminders }` |
| `PATCH` | `/api/v1/users/me/preferences/` | Update learning preferences | Auth | Subset of preference fields | `200` updated preferences object |

---

## 5. Categories & Topics (`/api/v1/categories/`, `/api/v1/topics/`)

| Method | Endpoint | Purpose | Auth | Query Params / Body | Response |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/v1/categories/` | List active GK categories (`FR-003`) | Public | `?featured=true&page_size=20` | `200` paginated list with `id, name, slug, description, icon_name, subcategory_count, article_count, quiz_count` |
| `GET` | `/api/v1/categories/{slug}/` | Category detail with subcategories & topics (`FR-016`) | Public | — | `200` category object + nested `subcategories[]` + `topics[]` + counts |
| `GET` | `/api/v1/topics/` | List active topics | Public | `?category={slug}&subcategory={slug}&search=` | `200` paginated topics with parent category/subcategory |
| `GET` | `/api/v1/topics/{slug}/` | Topic hub details (`FR-018`) | Public | — | `200` topic metadata, breadcrumbs, and counts (`article_count, quiz_count, fact_count`) |

---

## 6. Articles (`/api/v1/articles/`)

| Method | Endpoint | Purpose | Auth | Query Params / Body | Response |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/v1/articles/` | List published articles (`FR-020`) | Public | `?category=&topic=&featured=&ordering=-published_at&page=` | `200` paginated cards: `{ id, title, slug, summary, cover_image_url, cover_image_alt, reading_time_minutes, category, topic, published_at, updated_at, is_bookmarked }` |
| `GET` | `/api/v1/articles/{slug}/` | Full article reader payload (`FR-004`, `FR-023`) | Public | — | `200` full article + `content_markdown`, `sources[]`, `cover_image_attribution`, `related_articles[]`, `is_bookmarked` |
| `GET` | `/api/v1/articles/{slug}/related/` | Fetch related articles (`FR-021`) | Public | `?limit=4` | `200` array of article summary cards |
| `POST` | `/api/v1/articles/{slug}/mark-read/` | Log reading event for DailyActivity (`FR-024`) | Auth | — | `200` `{ logged: true, articles_read_today }` |

---

## 7. Interesting Facts (`/api/v1/facts/`)

| Method | Endpoint | Purpose | Auth | Query Params / Body | Response |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/v1/facts/` | List published facts (`FR-025`) | Public | `?fact_type=&category=&topic=&page=` | `200` paginated list: `{ id, title, content, fact_type, image_url, category, source, is_bookmarked }` |
| `GET` | `/api/v1/facts/daily/` | Get today's featured fact (`FR-026`) | Public | — | `200` fact object + `featured_date` |
| `GET` | `/api/v1/facts/random/` | Discover random fact (`FR-027`) | Public | `?exclude_id=&fact_type=&category=` | `200` single fact object |

---

## 8. Current Affairs (`/api/v1/current-affairs/`)

| Method | Endpoint | Purpose | Auth | Query Params / Body | Response |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/v1/current-affairs/` | List current affairs feed (`FR-051`, `FR-052`) | Public | `?section=&date=&month=YYYY-MM&highlighted=&search=&page=` | `200` paginated entries: `{ id, headline, slug, summary, section, published_date, sources[], image_url, is_bookmarked }` |
| `GET` | `/api/v1/current-affairs/{slug}/` | Full current affairs entry | Public | — | `200` full brief + `content_markdown`, `scheme_metadata`, `sources[]`, `category`, `is_bookmarked` |
| `GET` | `/api/v1/current-affairs/months/` | Available monthly archives (`FR-054`) | Public | — | `200` `[ { month: "2026-12", entry_count: 30 }, ... ]` |
| `GET` | `/api/v1/current-affairs/monthly/{year_month}/` | Monthly digest grouped by section (`FR-054`) | Public | `year_month` format `YYYY-MM` | `200` `{ month: "2026-12", total_entries, sections: { NATIONAL: [...], ... } }` |

---

## 9. Search (`/api/v1/search/`)

| Method | Endpoint | Purpose | Auth | Query Params | Response |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/v1/search/` | Global cross-content search (`FR-009`, `FR-056`) | Public | `?q=&type=all\|articles\|facts\|current_affairs\|quizzes\|categories\|topics&page=&page_size=` | `200` `{ query, counts: { articles, facts, current_affairs, quizzes, categories, topics }, results: { ... } }` |
| `GET` | `/api/v1/search/suggestions/` | Instant autocomplete suggestions (`FR-057`) | Public | `?q=&limit=8` (min 2 chars) | `200` `{ suggestions: [ { type, title, slug, subtitle } ] }` |

---

## 10. Quizzes (`/api/v1/quizzes/`)

| Method | Endpoint | Purpose | Auth | Query Params / Body | Response |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/v1/quizzes/` | List published quizzes (`FR-029`) | Public | `?category=&topic=&difficulty=&quiz_type=&featured=&page=` | `200` paginated quiz cards (`id, title, slug, description, quiz_type, difficulty, question_count, is_timed, time_limit_seconds`) |
| `GET` | `/api/v1/quizzes/daily/` | Fetch today's Daily Quiz (`FR-031`) | Public | — | `200` daily quiz card metadata *(no questions/answers)* |
| `GET` | `/api/v1/quizzes/daily-question/` | Fetch today's single Daily GK Question (`FR-012`) | Public | — | `200` `{ id, date, category, difficulty, question_text, options: [{ id, option_label, option_text }] }` *(no `is_correct`!)* |
| `POST` | `/api/v1/quizzes/daily-question/check/` | Evaluate Daily GK Question answer (`FR-012`) | Public | `{ question_id, selected_option_id }` | `200` `{ is_correct, correct_option_id, explanation, source }` |
| `GET` | `/api/v1/quizzes/{slug}/` | Quiz overview details (pre-start) | Public | — | `200` quiz metadata, rules, question count, time limit, user's past attempt count (if auth) |
| `POST` | `/api/v1/quizzes/random/start/` | Build & start dynamic random quiz (`FR-030`) | Auth *(or Policy `UD-008`)* | `{ category_slug?, topic_slug?, difficulty?, question_count: 5\|10\|15\|20, is_timed?: false }` | `201` `{ attempt_id, attempt_mode: "RANDOM", started_at, expires_at, questions: [ { id, question_order, question_text, options: [{ id, option_label, option_text }] } ] }` |

---

## 11. Quiz Attempts & Results (`/api/v1/quizzes/{slug}/start/`, `/api/v1/attempts/`)

| Method | Endpoint | Purpose | Auth | Request Body | Response |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/api/v1/quizzes/{slug}/start/` | Start a quiz attempt (`FR-005`, `FR-032`) | Auth *(or Policy `UD-008`)* | — | `201` `{ attempt_id, quiz: { title, slug, is_timed, time_limit_seconds }, started_at, expires_at, questions: [ ...no answers... ] }` |
| `GET` | `/api/v1/attempts/` | List current user's quiz history (`FR-036`) | Auth | `?category=&difficulty=&status=&page=` | `200` paginated attempt summaries (`attempt_id, quiz_title, attempt_mode, score, max_score, percentage, status, submitted_at`) |
| `GET` | `/api/v1/attempts/{attempt_id}/` | Resume active `IN_PROGRESS` attempt | Owner | — | `200` attempt state + saved `selected_option_id` per question *(still NO `is_correct` or `explanation`!)* |
| `POST` | `/api/v1/attempts/{attempt_id}/answers/` | Incrementally save an answer (`FR-033`) | Owner | `{ question_id, selected_option_id }` | `200` `{ question_id, selected_option_id, saved_at }` *(NO correctness returned)* |
| `POST` | `/api/v1/attempts/{attempt_id}/submit/` | Finalize & grade quiz server-side (`FR-006`, `FR-038`) | Owner | `{ answers?: [ { question_id, selected_option_id } ] }` | `200` full graded result + `newly_unlocked_achievements[]` (or `409` if already submitted) |
| `GET` | `/api/v1/attempts/{attempt_id}/result/` | View completed attempt review (`FR-035`) | Owner / Admin | — | `200` `{ attempt_id, score, max_score, percentage, correct_count, incorrect_count, unanswered_count, time_taken_seconds, items: [ { question_text, options[], selected_option_id, correct_option_id, is_correct, explanation, source } ] }` |

*Sample Post-Submission Review Item (ONLY returned after `SUBMITTED`/`EXPIRED`):*
```json
{
  "question_id": 412,
  "question_text": "Which article of the Indian Constitution abolishes untouchability?",
  "selected_option_id": 1646,
  "correct_option_id": 1647,
  "is_correct": false,
  "explanation": "Article 17 of the Constitution of India abolishes 'untouchability' and forbids its practice in any form.",
  "source": { "title": "Constitution of India", "publisher": "Legislative Department, GoI", "url": "https://legislative.gov.in" }
}
```

---

## 12. Bookmarks (`/api/v1/bookmarks/`)

| Method | Endpoint | Purpose | Auth | Query Params / Body | Response |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/v1/bookmarks/` | List user bookmarks (`FR-007`, `FR-047`) | Auth | `?type=ARTICLE\|QUESTION\|FACT\|CURRENT_AFFAIR&page=` | `200` paginated bookmark entries with lightweight target preview |
| `POST` | `/api/v1/bookmarks/` | Add a bookmark | Auth | `{ target_type, target_id, note? }` | `201` created bookmark object (`409` or idempotent `200` if exists) |
| `POST` | `/api/v1/bookmarks/toggle/` | Toggle bookmark state cleanly | Auth | `{ target_type, target_id }` | `200` `{ is_bookmarked: true\|false, bookmark_id: ...\|null }` |
| `DELETE` | `/api/v1/bookmarks/{id}/` | Remove a bookmark | Owner | — | `204 No Content` |

---

## 13. Student Dashboard & Achievements (`/api/v1/dashboard/`)

| Method | Endpoint | Purpose | Auth | Query Params | Response |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/v1/dashboard/summary/` | KPI cards & streak summary (`FR-008`, `FR-045`) | Auth | — | `200` `{ total_quizzes_attempted, total_questions_answered, overall_accuracy, current_streak, longest_streak, articles_read, bookmarks_count, daily_goal_status }` |
| `GET` | `/api/v1/dashboard/analytics/` | Chart datasets for Recharts (`FR-046`) | Auth | `?range=7d\|30d\|90d` | `200` `{ accuracy_trend: [...], category_performance: [...], difficulty_breakdown: [...] }` |
| `GET` | `/api/v1/dashboard/activity/` | DailyActivity log (`FR-050`) | Auth | `?days=30` | `200` `[ { activity_date, quizzes_completed, questions_answered, articles_read, goal_met } ]` |
| `GET` | `/api/v1/dashboard/progress/` | Per-category learning progress (`FR-048`) | Auth | — | `200` `[ { category, articles_read, total_articles, quizzes_completed, total_quizzes, progress_pct } ]` |
| `GET` | `/api/v1/dashboard/achievements/` | Earned & locked badges (`FR-049`) | Auth | — | `200` `{ earned: [...], locked: [ { code, name, description, criteria_threshold, current_value } ] }` |

---

## 14. Admin & Editorial Endpoints (`/api/v1/admin/`)

For MVP, **Django Admin** (`/admin/`) handles core CRUD operations. The endpoints below define the contract for editorial analytics and the optional future custom React Admin CMS (`UD-010`).

| Method | Endpoint | Purpose | Auth | Notes |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/admin/analytics/overview/` | Platform KPIs & draft queues (`FR-058`) | Editor (scoped) / Admin | Users, published counts, drafts in review, stale content count, quiz attempts |
| `GET/POST/PATCH/DELETE` | `/api/v1/admin/categories/` & `/{id}/` | Category CRUD & soft deactivate (`FR-019`) | Admin | Blocks hard delete if published content linked |
| `GET/POST/PATCH/DELETE` | `/api/v1/admin/topics/` & `/{id}/` | SubCategory/Topic CRUD | Admin | Manages taxonomy tree |
| `GET/POST/PATCH/DELETE` | `/api/v1/admin/sources/` & `/{id}/` | `ContentSource` CRUD | Editor / Admin | Authoritative source registry |
| `GET/POST/PATCH` | `/api/v1/admin/articles/` & `/{id}/` | Article CRUD & workflow (`FR-059`) | Editor / Admin | Enforces editorial status permissions |
| `GET/POST/PATCH` | `/api/v1/admin/facts/` & `/{id}/` | Fact CRUD & daily scheduling | Editor / Admin | Requires source before publish |
| `GET/POST/PATCH` | `/api/v1/admin/questions/` & `/{id}/` | Question + Options CRUD (`FR-061`) | Editor / Admin | Flags duplicate `normalized_hash` |
| `GET/POST/PATCH` | `/api/v1/admin/quizzes/` & `/{id}/` | Quiz & QuizQuestion builder | Editor / Admin | Validates ≥ 1 published question (`BR-007`) |
| `GET/POST/PATCH` | `/api/v1/admin/current-affairs/` & `/{id}/` | Current Affairs CRUD (`FR-055`) | Editor / Admin | Enforces `published_date` + ≥ 1 source |
| `GET/PATCH` | `/api/v1/admin/content/stale/` | Review overdue items (`FR-062`) | Editor / Admin | Filters `next_review_date <= today` |
| `GET/PATCH` | `/api/v1/admin/users/` & `/{id}/` | User listing, activation, role management (`FR-060`) | Admin only | Prevents deactivating last superuser |

---

## 15. Security & Throttling Summary

| Endpoint Group | Throttle Rate (Initial Target) | Special Controls |
| --- | --- | --- |
| `/auth/login/`, `/auth/register/`, `/auth/password/reset/` | 5–10 req/min per IP | Generic error messages; audit log failed logins |
| `/quizzes/daily-question/check/` | 20 req/min per IP | Server-side check only |
| Public `GET` endpoints | 120 req/min per IP (anon) | Pagination max `page_size=100` |
| Authenticated `POST/PATCH/DELETE` | 60 req/min per user | Owner check + CSRF/CORS + strict serializer allowlist |
