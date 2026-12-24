# KnowSphere — Phase 9: Quiz Engine

**Scope:** Server-evaluated MCQ quizzes across standard, category, timed, daily, and random modes with **0% pre-submission answer leakage**.

## Security & Transactional Design
- **Pre-Submit Allowlist Serializers (`apps/quizzes/serializers.py`):** `OptionPreSubmitSerializer` exposes only `id`, `option_label`, `option_text`. `QuestionPreSubmitSerializer` never exposes `is_correct`, `explanation`, or `correct_option_id`.
- **Atomic Grading (`apps/results/services.py`):** `submit_and_grade_attempt()` wraps grading inside `transaction.atomic()` with `select_for_update()` locking, validates server timer (`expires_at + 10s grace` → marks `EXPIRED`), rejects double submission with HTTP `409 Conflict`, updates `DailyActivity` + streaks, and evaluates achievements.
- **Owner Isolation:** Attempt resume, answer save, submit, and result endpoints restrict access strictly to the owner (or `ADMIN`), returning `404` for other users' UUIDs.

## Endpoints
- `GET /api/v1/quizzes/`, `GET /api/v1/quizzes/daily/`, `GET /api/v1/quizzes/daily-question/`, `POST /api/v1/quizzes/daily-question/check/`, `POST /api/v1/quizzes/random/start/`, `GET /api/v1/quizzes/{slug}/`, `POST /api/v1/quizzes/{slug}/start/`
- `GET /api/v1/attempts/`, `GET /api/v1/attempts/{id}/`, `POST /api/v1/attempts/{id}/answers/`, `POST /api/v1/attempts/{id}/submit/`, `GET /api/v1/attempts/{id}/result/`

## Frontend Views
`QuizzesPage` (catalog + Daily Quiz + Random Quiz builder), `QuizDetailPage`, `QuizAttemptPage` (Focus Mode, live server-synced countdown, question palette, flag for review, Smoked Glass submit confirmation modal), `QuizResultPage` (score hero, breakdown, explanations, verified sources).
