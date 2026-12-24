# KnowSphere — Real-Time Event Contract

**Document ID:** `KS-P4-009`  
**Phase:** Phase 4 — React Frontend Foundation  
**Last Updated:** 2026-12-24  

---

## 1. Standard JSON Envelope

```json
{
  "type": "content.article.published",
  "timestamp": "2026-12-24T14:30:00Z",
  "payload": {
    "id": 101,
    "slug": "fundamental-rights-india",
    "title": "Fundamental Rights in the Indian Constitution",
    "category_slug": "indian-constitution-and-polity",
    "published_at": "2026-12-24T14:30:00Z"
  }
}
```

Malformed envelopes or unknown `type` values are rejected cleanly by `validateEventEnvelope()`.

## 2. Canonical Event Registry (7 Events)

| Event Name | Scope | Required Payload Fields | TanStack Query Invalidations |
| --- | :---: | --- | --- |
| `content.article.published` | Public | `id`, `slug`, `title`, `category_slug`, `published_at` | `['articles']`, `['categories']`, `['articles', 'detail', slug]` |
| `content.article.updated` | Public | `id`, `slug`, `updated_at` | `['articles']`, `['articles', 'detail', slug]` |
| `content.quiz.published` | Public | `id`, `slug`, `title`, `difficulty`, `published_at` | `['quizzes']`, `['categories']`, `['quizzes', 'detail', slug]` |
| `content.current_affair.published` | Public | `id`, `slug`, `headline`, `section`, `published_date` | `['current-affairs']`, `['current-affairs', 'months']` |
| `notification.created` | Private (`user_{id}`) | `id`, `title`, `created_at` *(optional `message`, `severity`)* | `['notifications']`, `['notifications', 'unread-count']` |
| `user.progress.updated` | Private (`user_{id}`) | `user_id`, `updated_at` | `['dashboard', 'summary' \| 'analytics' \| 'activity' \| 'progress' \| 'achievements']` |
| `system.announcement.created` | Public | `id`, `title`, `severity`, `created_at` | `['announcements']`, `['notifications']` |

## 3. Channel Group Isolation (Backend Target)

- **Public Broadcast Group:** `knowsphere_public` — receives only `content.*` and `system.announcement.created`.
- **Private User Group:** `knowsphere_user_<user_id>` — receives only that user's `notification.created` and `user.progress.updated`.
