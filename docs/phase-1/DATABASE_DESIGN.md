# KnowSphere — Conceptual Database Design

**Document ID:** `KS-P1-007`  
**Phase:** Phase 1 — Requirements Analysis & Project Planning  
**Version:** 1.0  
**Status:** Draft for Stakeholder Approval  
**Last Updated:** 2026-12-24  

---

## 1. Design Principles & Database Target

- **RDBMS:** PostgreSQL (hosted on Neon or Supabase PostgreSQL — `UD-002`).
- **Scope:** Conceptual logical design for all **20 core entities** required for KnowSphere MVP. **No Django models or migrations are created in Phase 1.**
- **Naming Conventions:** Snake_case table/column names; explicit `db_table` conventions aligned with the 10 planned Django apps (`accounts`, `categories`, `questions`, `articles`, `quizzes`, `results`, `bookmarks`, `current_affairs`, `achievements`, `analytics`).
- **Keys:** `BIGINT` / `BigAutoField` surrogate PKs for internal joins (or `UUID` specifically considered for public-facing attempt IDs like `QuizAttempt` to prevent enumeration — recommended note below).
- **Timestamps:** All timestamps stored as `TIMESTAMPTZ` (UTC). Calendar-date keys (`published_date`, `featured_date`, `activity_date`) follow `UD-011` (IST `Asia/Kolkata` boundary).
- **Enumerated Statuses:** Editorial content uses unified lifecycle states: `DRAFT`, `IN_REVIEW`, `PUBLISHED`, `ARCHIVED`.

---

## 2. Entity-to-Django-App Mapping

All 20 core entities map cleanly into the 10 proposed Django applications:

| Django App | Entities Owned |
| --- | --- |
| `accounts` | `User`, `StudentProfile`, `UserPreference` |
| `categories` | `Category`, `SubCategory`, `Topic` |
| `questions` | `Question`, `QuestionOption` |
| `articles` | `ContentSource`, `Article`, `Fact` *(Note: `ContentSource` is shared across apps via FK; `Fact` may later split to a dedicated app if scope expands)* |
| `quizzes` | `Quiz`, `QuizQuestion` |
| `results` | `QuizAttempt`, `AttemptAnswer` |
| `current_affairs` | `CurrentAffair` |
| `bookmarks` | `Bookmark` |
| `achievements` | `Achievement`, `UserAchievement` |
| `analytics` | `DailyActivity` |

---

## 3. Conceptual Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o| STUDENT_PROFILE : "has"
    USER ||--o| USER_PREFERENCE : "has"
    USER ||--o{ QUIZ_ATTEMPT : "takes"
    USER ||--o{ BOOKMARK : "saves"
    USER ||--o{ USER_ACHIEVEMENT : "earns"
    USER ||--o{ DAILY_ACTIVITY : "logs"
    USER ||--o{ ARTICLE : "authors/verifies"
    USER ||--o{ QUESTION : "authors/verifies"
    USER ||--o{ CURRENT_AFFAIR : "authors/verifies"

    CATEGORY ||--o{ SUB_CATEGORY : "contains"
    SUB_CATEGORY ||--o{ TOPIC : "contains"

    CATEGORY ||--o{ ARTICLE : "classifies"
    TOPIC ||--o{ ARTICLE : "tags"
    CATEGORY ||--o{ FACT : "classifies"
    TOPIC ||--o{ FACT : "tags"
    CATEGORY ||--o{ QUESTION : "classifies"
    TOPIC ||--o{ QUESTION : "tags"
    CATEGORY ||--o{ QUIZ : "classifies"
    TOPIC ||--o{ QUIZ : "tags"
    CATEGORY ||--o{ CURRENT_AFFAIR : "optional link"

    CONTENT_SOURCE ||--o{ ARTICLE : "cites (via M2M)"
    CONTENT_SOURCE ||--o{ FACT : "cites (via FK/M2M)"
    CONTENT_SOURCE ||--o{ QUESTION : "cites (via FK)"
    CONTENT_SOURCE ||--o{ CURRENT_AFFAIR : "cites (via M2M)"

    QUESTION ||--o{ QUESTION_OPTION : "has options"
    QUIZ ||--o{ QUIZ_QUESTION : "includes"
    QUESTION ||--o{ QUIZ_QUESTION : "appears in"

    QUIZ ||--o{ QUIZ_ATTEMPT : "attempted via"
    QUIZ_ATTEMPT ||--o{ ATTEMPT_ANSWER : "records"
    QUESTION ||--o{ ATTEMPT_ANSWER : "answers"
    QUESTION_OPTION ||--o{ ATTEMPT_ANSWER : "selected choice"

    ACHIEVEMENT ||--o{ USER_ACHIEVEMENT : "awarded as"
```

*Note: M2M links (e.g., `Article ↔ ContentSource`, `CurrentAffair ↔ ContentSource`, `UserPreference ↔ Category` for preferred categories) use standard Django junction tables.*

---

## 4. Detailed Entity Catalog (20 Core Entities)

### 4.1 Accounts Domain (`accounts`)

#### 1. `User` (Custom User Model extending `AbstractBaseUser` + `PermissionsMixin`)
- **Purpose:** Core authentication identity and RBAC role assignment.
- **PK:** `id` (`BIGINT`)
- **Important Fields:** `email` (`VARCHAR(254)`, unique, indexed), `username` (`VARCHAR(50)`, unique, indexed), `password` (hashed), `full_name` (`VARCHAR(120)`), `role` (`ENUM: STUDENT | EDITOR | ADMIN`, default `STUDENT`), `is_active` (`BOOL`), `is_staff` (`BOOL`), `is_superuser` (`BOOL`), `email_verified` (`BOOL`, default `False`), `date_joined` (`TIMESTAMPTZ`), `last_login` (`TIMESTAMPTZ`, nullable).
- **Relationships:** 1:1 with `StudentProfile`, 1:1 with `UserPreference`; 1:N with `QuizAttempt`, `Bookmark`, `UserAchievement`, `DailyActivity`; optional attribution FK from content entities.

#### 2. `StudentProfile`
- **Purpose:** Non-auth learner profile metadata.
- **PK:** `id` (`BIGINT`)
- **FK:** `user_id → User.id` (`UNIQUE`, `ON DELETE CASCADE`)
- **Important Fields:** `bio` (`TEXT`, optional), `avatar_url` (`URL`, optional), `education_level` (`ENUM: SCHOOL | COLLEGE | GRADUATE | EXAM_ASPIRANT | OTHER`, optional), `target_exam` (`VARCHAR(120)`, optional), `city_or_state` (`VARCHAR(80)`, optional), `current_streak` (`INT`, default `0`), `longest_streak` (`INT`, default `0`), `last_active_date` (`DATE`, nullable), `updated_at` (`TIMESTAMPTZ`).
- **Relationships:** 1:1 with `User`.

#### 3. `UserPreference`
- **Purpose:** Stores personalized learning settings and notification preferences.
- **PK:** `id` (`BIGINT`)
- **FK:** `user_id → User.id` (`UNIQUE`, `ON DELETE CASCADE`); M2M `preferred_categories → Category`
- **Important Fields:** `default_difficulty` (`ENUM: ANY | EASY | MEDIUM | HARD`, default `ANY`), `daily_quiz_goal` (`INT`, default `1`, check ≥ 1), `daily_article_goal` (`INT`, default `1`), `receive_daily_digest` (`BOOL`, default `False`), `receive_streak_reminders` (`BOOL`, default `False`), `updated_at` (`TIMESTAMPTZ`).
- **Relationships:** 1:1 with `User`; M:N with `Category`.

---

### 4.2 Taxonomy Domain (`categories`)

#### 4. `Category`
- **Purpose:** Top-level GK domain (16 canonical categories).
- **PK:** `id` (`BIGINT`)
- **Important Fields:** `name` (`VARCHAR(100)`, unique), `slug` (`VARCHAR(120)`, unique, indexed), `description` (`TEXT`), `icon_name` (`VARCHAR(60)` — Lucide icon identifier), `color_token` (`VARCHAR(30)`, optional), `display_order` (`INT`, default `0`), `is_featured` (`BOOL`, default `False`), `is_active` (`BOOL`, default `True`), `created_at`, `updated_at`.
- **Relationships:** 1:N with `SubCategory`, `Article`, `Fact`, `Question`, `Quiz`, `CurrentAffair` (optional); M:N with `UserPreference`.

#### 5. `SubCategory`
- **Purpose:** Second-level grouping within a `Category` (e.g., *Indian History → Modern History*).
- **PK:** `id` (`BIGINT`)
- **FK:** `category_id → Category.id` (`ON DELETE PROTECT` / soft-deactivate via `is_active`)
- **Important Fields:** `name` (`VARCHAR(120)`), `slug` (`VARCHAR(140)`, unique within category or globally unique), `description` (`TEXT`), `display_order` (`INT`), `is_active` (`BOOL`, default `True`), `created_at`, `updated_at`.
- **Constraints:** `UNIQUE (category_id, name)` and `UNIQUE (category_id, slug)`.
- **Relationships:** N:1 with `Category`; 1:N with `Topic`.

#### 6. `Topic`
- **Purpose:** Granular study unit (e.g., *Modern History → Revolt of 1857*).
- **PK:** `id` (`BIGINT`)
- **FK:** `subcategory_id → SubCategory.id` (`ON DELETE PROTECT`)
- **Important Fields:** `name` (`VARCHAR(150)`), `slug` (`VARCHAR(170)`, unique, indexed), `description` (`TEXT`), `display_order` (`INT`), `is_active` (`BOOL`, default `True`), `created_at`, `updated_at`.
- **Relationships:** N:1 with `SubCategory`; 1:N with `Article`, `Fact`, `Question`, `Quiz`.

---

### 4.3 Questions & Options Domain (`questions`)

#### 7. `Question`
- **Purpose:** Reusable MCQ bank powering static quizzes, random quizzes, and Daily GK Question.
- **PK:** `id` (`BIGINT`)
- **FK:** `category_id → Category.id` (`PROTECT`), `topic_id → Topic.id` (`SET_NULL`, nullable), `source_id → ContentSource.id` (`SET_NULL`, nullable), `created_by_id → User.id` (`SET_NULL`, nullable), `verified_by_id → User.id` (`SET_NULL`, nullable)
- **Important Fields:** `question_text` (`TEXT`), `normalized_hash` (`CHAR(64)`, indexed — SHA-256 of normalized text for duplicate detection `FR-061`), `difficulty` (`ENUM: EASY | MEDIUM | HARD`, indexed), `explanation` (`TEXT` — hidden pre-submission!), `question_type` (`ENUM: MCQ`, future-extensible), `status` (`ENUM: DRAFT | IN_REVIEW | PUBLISHED | ARCHIVED`, indexed), `daily_featured_date` (`DATE`, nullable, unique where not null — powers Daily GK Question), `last_verified_at` (`TIMESTAMPTZ`, nullable), `next_review_date` (`DATE`, nullable), `is_active` (`BOOL`, default `True`), `created_at`, `updated_at`.
- **Relationships:** N:1 with `Category`, `Topic`, `ContentSource`; 1:N with `QuestionOption`, `QuizQuestion`, `AttemptAnswer`.

#### 8. `QuestionOption`
- **Purpose:** Answer choices for a `Question`.
- **PK:** `id` (`BIGINT`)
- **FK:** `question_id → Question.id` (`ON DELETE CASCADE`)
- **Important Fields:** `option_label` (`VARCHAR(4)` — e.g., `A`, `B`, `C`, `D`), `option_text` (`TEXT`), `is_correct` (`BOOL`, default `False` — **NEVER exposed before quiz submission**), `display_order` (`INT`).
- **Constraints:** Partial unique index: `UNIQUE (question_id) WHERE is_correct = TRUE` (enforces exactly 1 correct answer for single-choice MCQs at DB level); `UNIQUE (question_id, option_label)`.
- **Relationships:** N:1 with `Question`; referenced by `AttemptAnswer.selected_option_id`.

---

### 4.4 Content & Sources Domain (`articles`)

#### 9. `ContentSource`
- **Purpose:** Centralized registry of authoritative references reused across articles, facts, questions, and current affairs.
- **PK:** `id` (`BIGINT`)
- **Important Fields:** `title` (`VARCHAR(255)`), `publisher` (`VARCHAR(150)` — e.g., *NCERT*, *PIB*, *ISRO*, *RBI*, *Britannica*), `source_type` (`ENUM: GOVERNMENT | ACADEMIC | TEXTBOOK | NEWS | INTERNATIONAL_ORG | BOOK | OTHER`), `url` (`URL`, nullable), `publication_date` (`DATE`, nullable), `accessed_date` (`DATE`, nullable), `reliability_tier` (`ENUM: PRIMARY | SECONDARY | TERTIARY`, default `PRIMARY`), `license_note` (`VARCHAR(150)`, optional), `created_at`, `updated_at`.
- **Relationships:** M:N with `Article`, `CurrentAffair`; 1:N with `Fact`, `Question` (optional FK or M2M).

#### 10. `Article`
- **Purpose:** Structured, source-cited educational article.
- **PK:** `id` (`BIGINT`)
- **FK:** `category_id → Category.id` (`PROTECT`), `topic_id → Topic.id` (`SET_NULL`, nullable), `author_id → User.id` (`SET_NULL`, nullable), `verified_by_id → User.id` (`SET_NULL`, nullable); M2M `sources → ContentSource`
- **Important Fields:** `title` (`VARCHAR(220)`), `slug` (`VARCHAR(240)`, unique, indexed), `summary` (`VARCHAR(400)`), `content_markdown` (`TEXT` — `UD-012`), `cover_image_url` (`URL`, nullable), `cover_image_alt` (`VARCHAR(200)`, nullable), `cover_image_attribution` (`VARCHAR(200)`, nullable), `reading_time_minutes` (`SMALLINT`, check ≥ 1), `status` (`ENUM: DRAFT | IN_REVIEW | PUBLISHED | ARCHIVED`, indexed), `is_featured` (`BOOL`, default `False`), `view_count` (`INT`, default `0`), `published_at` (`TIMESTAMPTZ`, nullable, indexed), `last_verified_at` (`TIMESTAMPTZ`, nullable), `next_review_date` (`DATE`, nullable), `search_vector` (`TSVECTOR`, GIN indexed), `created_at`, `updated_at`.
- **Relationships:** N:1 with `Category`, `Topic`, `User`; M:N with `ContentSource`.

#### 11. `Fact`
- **Purpose:** Bite-sized verified interesting facts and daily discovery.
- **PK:** `id` (`BIGINT`)
- **FK:** `category_id → Category.id` (`SET_NULL`, nullable), `topic_id → Topic.id` (`SET_NULL`, nullable), `source_id → ContentSource.id` (`PROTECT`/nullable on draft), `created_by_id → User.id` (`SET_NULL`, nullable), `verified_by_id → User.id` (`SET_NULL`, nullable)
- **Important Fields:** `title` (`VARCHAR(180)`, optional short hook), `content` (`TEXT`), `fact_type` (`ENUM: HISTORICAL | SCIENTIFIC | INDIAN | WORLD | GENERAL`, indexed), `image_url` (`URL`, nullable), `featured_date` (`DATE`, nullable, unique where not null), `status` (`ENUM: DRAFT | IN_REVIEW | PUBLISHED | ARCHIVED`, indexed), `last_verified_at` (`TIMESTAMPTZ`, nullable), `next_review_date` (`DATE`, nullable), `search_vector` (`TSVECTOR`, GIN indexed), `created_at`, `updated_at`.
- **Relationships:** N:1 with `Category`, `Topic`, `ContentSource`, `User`.

---

### 4.5 Quizzes Domain (`quizzes`)

#### 12. `Quiz`
- **Purpose:** Defined quiz collections (standard, category, topic, timed, daily).
- **PK:** `id` (`BIGINT`)
- **FK:** `category_id → Category.id` (`SET_NULL`, nullable), `topic_id → Topic.id` (`SET_NULL`, nullable), `created_by_id → User.id` (`SET_NULL`, nullable)
- **Important Fields:** `title` (`VARCHAR(200)`), `slug` (`VARCHAR(220)`, unique, indexed), `description` (`TEXT`), `quiz_type` (`ENUM: STANDARD | DAILY | CATEGORY | TOPIC | TIMED | RANDOM_TEMPLATE`, indexed), `difficulty` (`ENUM: EASY | MEDIUM | HARD | MIXED`, indexed), `is_timed` (`BOOL`, default `False`), `time_limit_seconds` (`INT`, nullable, check > 0 when `is_timed`), `daily_date` (`DATE`, nullable, unique where `quiz_type='DAILY'`), `passing_percentage` (`DECIMAL(5,2)`, default `60.00`), `status` (`ENUM: DRAFT | IN_REVIEW | PUBLISHED | ARCHIVED`, indexed), `is_featured` (`BOOL`, default `False`), `published_at` (`TIMESTAMPTZ`, nullable), `search_vector` (`TSVECTOR`, GIN indexed), `created_at`, `updated_at`.
- **Relationships:** N:1 with `Category`, `Topic`, `User`; 1:N with `QuizQuestion`, `QuizAttempt`.

#### 13. `QuizQuestion`
- **Purpose:** Ordered junction linking `Quiz` and `Question` with optional quiz-specific point weight.
- **PK:** `id` (`BIGINT`)
- **FK:** `quiz_id → Quiz.id` (`ON DELETE CASCADE`), `question_id → Question.id` (`ON DELETE PROTECT`)
- **Important Fields:** `display_order` (`INT`, default `1`), `marks` (`DECIMAL(5,2)`, default `1.00`).
- **Constraints:** `UNIQUE (quiz_id, question_id)`.
- **Relationships:** N:1 with `Quiz`, `Question`.

---

### 4.6 Quiz Results Domain (`results`)

#### 14. `QuizAttempt`
- **Purpose:** Tracks a user's attempt session, server timer, and immutable graded result.
- **PK:** `id` (`UUID` recommended to prevent sequential ID enumeration; or `BIGINT` + public `uuid` column)
- **FK:** `user_id → User.id` (`ON DELETE CASCADE`, nullable only if Guest DB attempts are enabled per `UD-008`), `quiz_id → Quiz.id` (`SET_NULL`, nullable for dynamic random quizzes)
- **Important Fields:** `attempt_mode` (`ENUM: QUIZ | RANDOM | DAILY`), `status` (`ENUM: IN_PROGRESS | SUBMITTED | EXPIRED`, indexed), `total_questions` (`INT`), `correct_count` (`INT`, default `0`), `incorrect_count` (`INT`, default `0`), `unanswered_count` (`INT`, default `0`), `score` (`DECIMAL(7,2)`, default `0`), `max_score` (`DECIMAL(7,2)`), `percentage` (`DECIMAL(5,2)`, check 0–100), `time_limit_seconds` (`INT`, nullable), `started_at` (`TIMESTAMPTZ`), `expires_at` (`TIMESTAMPTZ`, nullable), `submitted_at` (`TIMESTAMPTZ`, nullable), `time_taken_seconds` (`INT`, nullable).
- **Indexes:** `(user_id, submitted_at DESC)`, `(quiz_id, status)`.
- **Relationships:** N:1 with `User`, `Quiz`; 1:N with `AttemptAnswer`.

#### 15. `AttemptAnswer`
- **Purpose:** Records each question included in an attempt (especially crucial for dynamic random quizzes) and the user's answer/result.
- **PK:** `id` (`BIGINT`)
- **FK:** `attempt_id → QuizAttempt.id` (`ON DELETE CASCADE`), `question_id → Question.id` (`ON DELETE PROTECT`), `selected_option_id → QuestionOption.id` (`SET_NULL`, nullable if unanswered)
- **Important Fields:** `question_order` (`INT`), `is_correct` (`BOOL`, nullable while `IN_PROGRESS`, populated on submission), `marks_awarded` (`DECIMAL(5,2)`, default `0`), `answered_at` (`TIMESTAMPTZ`, nullable).
- **Constraints:** `UNIQUE (attempt_id, question_id)`.
- **Relationships:** N:1 with `QuizAttempt`, `Question`, `QuestionOption`.

---

### 4.7 Current Affairs Domain (`current_affairs`)

#### 16. `CurrentAffair`
- **Purpose:** Dated, source-verified news brief supporting daily feeds and monthly summaries.
- **PK:** `id` (`BIGINT`)
- **FK:** `category_id → Category.id` (`SET_NULL`, nullable), `created_by_id → User.id` (`SET_NULL`, nullable), `verified_by_id → User.id` (`SET_NULL`, nullable); M2M `sources → ContentSource`
- **Important Fields:** `headline` (`VARCHAR(220)`), `slug` (`VARCHAR(240)`, unique, indexed), `summary` (`VARCHAR(500)`), `content_markdown` (`TEXT`), `section` (`ENUM: NATIONAL | INTERNATIONAL | SCIENCE_TECH | SPORTS | AWARDS_APPOINTMENTS | GOVERNMENT_SCHEMES`, indexed), `published_date` (`DATE`, **mandatory**, indexed), `summary_month` (`CHAR(7)` e.g., `2026-12`, indexed — derived/maintained from `published_date` for fast monthly rollups), `image_url` (`URL`, nullable), `scheme_metadata` (`JSONB`, nullable — optional structured fields for ministry/beneficiaries/launch date), `status` (`ENUM: DRAFT | IN_REVIEW | PUBLISHED | ARCHIVED`, indexed), `is_highlighted` (`BOOL`, default `False`), `last_verified_at` (`TIMESTAMPTZ`, nullable), `search_vector` (`TSVECTOR`, GIN indexed), `created_at`, `updated_at`.
- **Business Validation (`BR-002`):** Transition to `PUBLISHED` blocked unless `published_date` is set AND ≥ 1 `ContentSource` is linked.
- **Relationships:** N:1 with `Category`, `User`; M:N with `ContentSource`.

---

### 4.8 Bookmarks Domain (`bookmarks`)

#### 17. `Bookmark`
- **Purpose:** Lets students save Articles, Questions (MCQs), Facts, or Current Affairs items in one normalized table.
- **PK:** `id` (`BIGINT`)
- **FK:** `user_id → User.id` (`ON DELETE CASCADE`); target via Django `ContentType` (`content_type_id`, `object_id`) **OR** explicit nullable typed FKs (`article_id`, `question_id`, `fact_id`, `current_affair_id`) with a PostgreSQL `CHECK` constraint enforcing *exactly one* non-null target.
  - *Recommended Design Choice:* Explicit nullable typed FKs + `CHECK` constraint preserves strict referential integrity (`ON DELETE CASCADE` on targets) and fast joins with zero generic-relation overhead!
- **Important Fields:** `target_type` (`ENUM: ARTICLE | QUESTION | FACT | CURRENT_AFFAIR`), `article_id`, `question_id`, `fact_id`, `current_affair_id` (nullable FKs), `note` (`VARCHAR(300)`, optional personal note), `created_at` (`TIMESTAMPTZ`).
- **Constraints:** Partial unique indexes per `(user_id, <target_fk>) WHERE <target_fk> IS NOT NULL`.
- **Relationships:** N:1 with `User` and target entity.

---

### 4.9 Achievements Domain (`achievements`)

#### 18. `Achievement`
- **Purpose:** Catalog of unlockable learning badges and milestone criteria.
- **PK:** `id` (`BIGINT`)
- **Important Fields:** `code` (`VARCHAR(60)`, unique — e.g., `FIRST_QUIZ`, `STREAK_7_DAYS`, `ACCURACY_90`), `name` (`VARCHAR(100)`), `description` (`VARCHAR(300)`), `icon_name` (`VARCHAR(60)`), `criteria_type` (`ENUM: QUIZZES_COMPLETED | QUESTIONS_CORRECT | STREAK_DAYS | HIGH_ACCURACY | ARTICLES_READ | CATEGORIES_EXPLORED`), `criteria_threshold` (`INT`, check ≥ 1), `points` (`INT`, default `10`), `is_active` (`BOOL`, default `True`), `created_at`.
- **Relationships:** 1:N with `UserAchievement`.

#### 19. `UserAchievement`
- **Purpose:** Records each achievement earned by a user.
- **PK:** `id` (`BIGINT`)
- **FK:** `user_id → User.id` (`ON DELETE CASCADE`), `achievement_id → Achievement.id` (`ON DELETE CASCADE`)
- **Important Fields:** `earned_at` (`TIMESTAMPTZ`).
- **Constraints:** `UNIQUE (user_id, achievement_id)`.
- **Relationships:** N:1 with `User`, `Achievement`.

---

### 4.10 Analytics Domain (`analytics`)

#### 20. `DailyActivity`
- **Purpose:** Aggregated per-user, per-day activity counters powering streaks, daily goals, and dashboard charts.
- **PK:** `id` (`BIGINT`)
- **FK:** `user_id → User.id` (`ON DELETE CASCADE`)
- **Important Fields:** `activity_date` (`DATE`, indexed), `quizzes_completed` (`INT`, default `0`, check ≥ 0), `questions_answered` (`INT`, default `0`, check ≥ 0), `correct_answers` (`INT`, default `0`, check ≥ 0), `articles_read` (`INT`, default `0`, check ≥ 0), `facts_viewed` (`INT`, default `0`, check ≥ 0), `goal_met` (`BOOL`, default `False`), `updated_at` (`TIMESTAMPTZ`).
- **Constraints:** `UNIQUE (user_id, activity_date)`.
- **Relationships:** N:1 with `User`.

---

## 5. Key Indexing & PostgreSQL Optimization Strategy

| Table | Index Type | Columns | Purpose |
| --- | --- | --- | --- |
| `articles_article` | GIN | `search_vector` | Fast full-text search across title/summary/body |
| `articles_fact` | GIN | `search_vector` | Fact keyword search |
| `current_affairs_currentaffair` | GIN | `search_vector` | Current affairs search |
| `current_affairs_currentaffair` | B-Tree | `(status, published_date DESC)`, `(summary_month, section)` | Daily feed & monthly digest queries |
| `questions_question` | B-Tree | `(category_id, difficulty, status)`, `(normalized_hash)` | Random quiz selection & duplicate detection |
| `results_quizattempt` | B-Tree | `(user_id, status, submitted_at DESC)` | Dashboard KPIs & history pagination |
| `bookmarks_bookmark` | B-Tree + Partial Unique | `(user_id, target_type, created_at DESC)` | Fast tabbed bookmark lists without duplicates |
| `analytics_dailyactivity` | Unique B-Tree | `(user_id, activity_date DESC)` | Streak & 30-day activity charts |

*Additional Extension:* Enable PostgreSQL `pg_trgm` for typo-tolerant search suggestions (`FR-057`) where supported by Neon/Supabase.

---

## 6. Data Integrity & Deletion Policy

- **Soft Deactivation over Hard Delete:** `User` (`is_active=False`), `Category`/`SubCategory`/`Topic` (`is_active=False`), and published educational content (`status=ARCHIVED`) preserve historical quiz attempts and learning analytics.
- **Immutable Quiz History:** Completed `QuizAttempt` and `AttemptAnswer` records are never overwritten when a user retakes a quiz or when a question is later edited (consider flagging edited questions or freezing question snapshots only if question wording changes fundamentally post-MVP).
- **Backup Policy:** Daily automated snapshots managed by Neon/Supabase PostgreSQL; restore drill verified before public launch (`NFR-023`).
