# KnowSphere — Public Dashboard Report

## Access Model
The Dashboard (`/dashboard`) and all companion study views (`/bookmarks`, `/history`, `/profile`) are now **directly accessible without authentication**.

## Navigation Flow
`Landing Page (/)` → click **Dashboard** in the top navigation bar → `/dashboard` loads immediately from local data services and `localStorage`.

## Supported Features
- **Overview KPIs:** Quizzes attempted, average score, best score, articles read, bookmarks count, and study streak.
- **Analytics:** Score trend and per-category accuracy computed dynamically from submitted local quiz attempts.
- **Progress Tracking:** Per-category article completion percentage.
- **Achievements:** Automatically unlocked based on local reading, quiz, and bookmark activity.
- **Bookmarks & Quiz History:** Persisted locally across refreshes in `localStorage`.
- **Preferences (`/profile`):** Local display name, learning bio, and daily study goal.
