# KnowSphere — Local Data Structure

## Static Knowledge Dataset
File: `frontend/src/data/knowledgeData.js`

| Export | Count | Purpose |
|---|---:|---|
| `CATEGORIES` | 8 | Core GK domains (Science, History, Geography, Technology, Politics & Governance, Economy, Environment, Art & Culture) |
| `TOPICS` | 12 | Topic hubs linked to categories via `category_slug` |
| `ARTICLES` | 10 | Source-cited Markdown articles with reading time & difficulty |
| `FACTS` | 8 | Daily & random interesting GK facts |
| `CURRENT_AFFAIRS` | 5 | Monthly current affairs briefs (`2026-12`, `2026-11`) |
| `QUIZZES` | 3 | Multi-question MCQ quizzes with options, answers, and explanations |
| `DAILY_QUESTION` | 1 | Instant daily GK question |
| `ACHIEVEMENTS` | 4 | Milestone definitions evaluated locally |

## Browser `localStorage` Schema
File: `frontend/src/data/localStore.js`

| Key | Type | Contents |
|---|---|---|
| `ks_bookmarks_v1` | `Array<Object>` | Saved articles/quizzes/items |
| `ks_quiz_attempts_v1` | `Array<Object>` | In-progress and submitted quiz attempts & scores |
| `ks_articles_read_v1` | `Array<string>` | Slugs of read articles |
| `ks_activity_v1` | `Record<YYYY-MM-DD, number>` | Daily study activity counters |
| `ks_learner_profile_v1` | `Object` | Local display name, bio, and daily goal |
