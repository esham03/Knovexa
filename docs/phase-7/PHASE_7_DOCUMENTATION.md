# KnowSphere — Phase 7: Django Backend & Database

**Scope:** All **10 modular Django apps** and all **20 core database entities** with portable constraints, indexes, migrations, standardized DRF error handler, pagination, and public read APIs.

## Database Entities (20/20 Implemented & Migrated)
- `accounts`: `User` (custom `AUTH_USER_MODEL`), `StudentProfile`, `UserPreference`
- `categories`: `Category`, `SubCategory`, `Topic`
- `questions`: `Question` (SHA-256 `normalized_hash` duplicate detection), `QuestionOption` (partial unique constraint enforcing single correct option)
- `articles`: `ContentSource`, `Article` (auto `reading_time_minutes`), `Fact`
- `quizzes`: `Quiz`, `QuizQuestion`
- `results`: `QuizAttempt` (UUID PK), `AttemptAnswer`
- `current_affairs`: `CurrentAffair` (`BR-002` validation requiring `published_date` + source)
- `bookmarks`: `Bookmark` (explicit typed nullable FKs + `CHECK` constraint enforcing exactly 1 target)
- `achievements`: `Achievement`, `UserAchievement`
- `analytics`: `DailyActivity`

## Shared Infrastructure
- [exceptions.py](file:///C:/KnowSphere/backend/config/exceptions.py): Standardized `{ "error": { code, message, details } }` envelope.
- [permissions.py](file:///C:/KnowSphere/backend/config/permissions.py): `IsOwnerOrAdmin`, `IsEditorOrAdmin`, `IsAdminRole`.
- [pagination.py](file:///C:/KnowSphere/backend/config/pagination.py): `StandardPagination` (default `12`, max `100`).
- [seed_demo_data.py](file:///C:/KnowSphere/backend/apps/categories/management/commands/seed_demo_data.py): Idempotent factually verified demonstration seed (`16` categories, `8` topics, `6` articles, `8` facts, `4` current affairs, `20` MCQs, `5` quizzes, `6` achievements; zero fake credentials).

## Database Target Disclosure
- Models & migrations are 100% PostgreSQL-compatible (Neon target). Without live Neon credentials in this workspace, local verification executed against the approved `USE_SQLITE_FOR_LOCAL_SETUP=True` SQLite backend.
