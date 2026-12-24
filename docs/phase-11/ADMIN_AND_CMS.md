# Phase 11 — Admin Dashboard & CMS

## 1. Scope & Architecture Decision (`UD-010`)
- **Primary CMS:** Django Admin (`/admin/`) configured across all 10 Django applications (`accounts`, `categories`, `questions`, `articles`, `quizzes`, `results`, `bookmarks`, `current_affairs`, `achievements`, `analytics`).
- **React Admin Shell:** `/admin` (`AdminPage.jsx`) consumes `GET /api/v1/admin/analytics/overview/` (`IsEditorOrAdmin`) and links directly to Django Admin (`/admin/`), avoiding a duplicate React CRUD CMS.

## 2. Implemented Features
- **Django Admin Registrations:** All models registered with `list_display`, `list_filter`, `search_fields`, `readonly_fields`, `date_hierarchy`, `fieldsets`, and inline editors (`StudentProfileInline`, `UserPreferenceInline`, `SubCategoryInline`, `TopicInline`, `QuestionOptionInline`, `QuizQuestionInline`).
- **Publishing Workflow & Business Rules:**
  - `BR-002`: `CurrentAffairAdmin` enforces `published_date` and at least one `ContentSource` before publishing.
  - `BR-007`: `QuizAdmin` enforces at least one `PUBLISHED` active question before publishing.
  - `ArticleAdmin` & `FactAdmin` validate `ContentSource` attribution before publishing.
- **Duplicate Detection:** `QuestionAdmin` exposes `DuplicateQuestionFilter` and displays admin warnings on `normalized_hash` collisions without deleting existing questions.
- **Stale Review Tracking:** `ReviewStatusFilter` (`apps/articles/admin_filters.py`) filters `overdue`, `upcoming_30`, and `unverified` items via `next_review_date` and `last_verified_at`.
- **RBAC Group:** `python manage.py setup_editorial_groups` idempotently provisions the `Content Editors` group (27 scoped permissions across content apps, excluding destructive user/superuser management).
- **Admin Analytics API:** `GET /api/v1/admin/analytics/overview/` returns live database counts by status, stale review counts, and duplicate hash group counts.
