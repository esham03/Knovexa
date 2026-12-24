# KnowSphere — Phase 6: GK Learning & Content System (UI)

**Scope:** Category Explorer (`/categories`), Category Detail (`/categories/:slug`), Topic Hub (`/topics/:slug`), Articles Library (`/articles`), Safe Markdown Article Reader (`/articles/:slug`), Interesting Facts (`/facts`), and basic Current Affairs feed (`/current-affairs`).

## Key Components & Safety
- [MarkdownRenderer.jsx](file:///C:/KnowSphere/frontend/src/components/content/MarkdownRenderer.jsx) + [markdown.js](file:///C:/KnowSphere/frontend/src/utils/markdown.js): Escaping-first React Markdown renderer supporting `H2/H3`, bold/italic/code, bullet lists, tables, and safe `https://` links — **zero `dangerouslySetInnerHTML`**.
- [ArticleCard.jsx](file:///C:/KnowSphere/frontend/src/components/content/ArticleCard.jsx), [CategoryIcon.jsx](file:///C:/KnowSphere/frontend/src/components/content/CategoryIcon.jsx), [BookmarkButton.jsx](file:///C:/KnowSphere/frontend/src/components/content/BookmarkButton.jsx).
- Article Reader features sticky Table of Contents, reading time, publication date, verified `ContentSource` links, copy-link, bookmark toggle, authenticated `"Mark Article as Read"` button, and related articles.
- Facts page supports type filtering (`INDIAN`, `WORLD`, `HISTORICAL`, `SCIENTIFIC`, `GENERAL`), Daily Fact spotlight, and `exclude_id` Random Discovery.
- *Deferred to Phase 12:* Full Current Affairs monthly summary digests & PostgreSQL FTS/trigram Global Search page.
