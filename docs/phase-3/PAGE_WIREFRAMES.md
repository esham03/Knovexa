# KnowSphere — Page Wireframes (Low-Fidelity Structural Blueprints)

**Document ID:** `KS-P3-007`  
**Phase:** Phase 3 — Complete UI/UX Design System  
**Last Updated:** 2026-12-24  

---

*These ASCII blueprints define information hierarchy, glass surface tiering, and responsive stacking for all **11 core views (A–K)** prior to Phase 4–12 implementation.*

---

## A. Homepage (`/`)

```text
+-----------------------------------------------------------------------+
| [LOGO]  Home  Explore v  Categories  Quizzes  Articles  Current Aff.  |
|                            [Search] [Theme] [Log In] [Sign Up]        |  <- Clear Glass floating
+-----------------------------------------------------------------------+
|  HERO (Crystal Glass Container — 7/5 Grid)                            |
|  [Overline: Learn Something New Every Day]  |      ((( 3D )))         |
|  Display Heading + concise subtitle         |    ( Knowledge )        |
|  [ Search articles, topics, quizzes...  Q ] |      ( Sphere )         |
|  [Start Daily Quiz]  [Explore Categories]   |  [50+ Guides] [Quiz]    |
+-----------------------------------------------------------------------+
|  EXPLORE CATEGORIES (4-col Frosted Tilt Grid — top 8 + "View All ->") |
|  [Indian History] [World Geo] [Polity] [Science & Tech] ...           |
+-----------------------------------------------------------------------+
|  DAILY DISCOVERY (2-col Split: 7/5)                                   |
|  +----------------------------------+ +-----------------------------+ |
|  | DAILY GK QUESTION (Crystal)      | | FACT OF THE DAY (Frosted)   | |
|  | Question stem (no key exposed!)  | | Type Pill + crisp fact copy | |
|  | (A) Option  (B) Option           | | Source link                 | |
|  | (C) Option  (D) Option           | | [Random Fact] [Bookmark]    | |
|  | [Check Answer]                   | +-----------------------------+ |
|  +----------------------------------+                                 |
+-----------------------------------------------------------------------+
|  FEATURED ARTICLES (3-col Frosted Grid, 16:9 images, reading time)    |
+-----------------------------------------------------------------------+
|  POPULAR QUIZZES (3-col Frosted Grid, difficulty pills, Q count/time) |
+-----------------------------------------------------------------------+
|  LATEST CURRENT AFFAIRS (Compact date-grouped Frosted list + sources) |
+-----------------------------------------------------------------------+
|  LEARNING MOTIVATION CTA (Smoked Glass Highlight Panel)               |
|  "Build a daily GK habit — track streaks, bookmarks & accuracy."      |
|  [Create Free Student Account]                                        |
+-----------------------------------------------------------------------+
|  FOOTER (4-col Frosted band — Brand | Learn | Practice | Platform)    |
+-----------------------------------------------------------------------+
```

---

## B. Explore Categories Page (`/categories`)

```text
+-----------------------------------------------------------------------+
| Navbar (Clear Glass)                                                  |
+-----------------------------------------------------------------------+
| Breadcrumb: Home / Categories                                         |
| H1: Explore GK Categories + concise description                       |
| [ Search categories & topics... ]   [All] [India] [World] [Science]   |
+-----------------------------------------------------------------------+
| Category Grid (4-col desktop, 2-col tablet, 1-col mobile — Tilt)      |
| Each card: 3D icon badge, title, description, subcategory/quiz counts |
+-----------------------------------------------------------------------+
| Popular Topics Chip Cloud (Frosted pill links)                        |
+-----------------------------------------------------------------------+
```

---

## C. Category Detail Page (`/categories/:slug`)

```text
+-----------------------------------------------------------------------+
| Breadcrumb: Home / Categories / Indian Constitution & Polity          |
| Category Header (Crystal Glass banner: 3D icon, H1, summary, KPIs)    |
+-----------------------------------------------------------------------+
| SubCategory Tabs / Filter Pills: [All] [Fundamental Rights] [...]     |
+-----------------------------------------------------------------------+
| Topics Grid (3-col Frosted cards linking to Topic Hubs)               |
+-----------------------------------------------------------------------+
| Tabs or Sections:                                                     |
|   - Related Articles (3-col)                                          |
|   - Practice Quizzes (3-col)                                          |
|   - Related Interesting Facts (3-col)                                 |
+-----------------------------------------------------------------------+
```

---

## D. Articles Listing Page (`/articles`)

```text
+-----------------------------------------------------------------------+
| H1: Educational Articles                                              |
| [Featured Article Split Card — Crystal Glass: 16:9 image + summary]   |
+-----------------------------------------------------------------------+
| Filter Bar (Frosted): [Search...] [Category v] [Sort: Newest v]       |
+-----------------------------------------------------------------------+
| Article Grid (3-col desktop, 2-col tablet, 1-col mobile)              |
| [Card] [Card] [Card]                                                  |
| [Card] [Card] [Card]                                                  |
+-----------------------------------------------------------------------+
| Pagination:  <  1  [2]  3  ...  >                                     |
+-----------------------------------------------------------------------+
```

---

## E. Article Reading Page (`/articles/:slug`)

```text
+-----------------------------------------------------------------------+
| Breadcrumb: Home / Articles / Category / Title                        |
+-----------------------------------------------------------------------+
| Reading Progress Bar (thin Navy->Blue->Amber hairline top)            |
| Main Column (max-w-3xl High-Opacity Surface)  |  Desktop Rail (260px) |
| - Category badge & Title (H1)                 |  - Table of Contents  |
| - Author, Published, Updated, Reading Time    |    (sticky Frosted)   |
| - [Bookmark] [Copy Link]                      |  - Quick Quiz CTA     |
| - Hero Image (16:9, alt, attribution caption) |                       |
| - Introduction & Structured Sections (H2/H3)  |                       |
| - Key Takeaways Callout Box                   |                       |
| - Verified Source References Box              |                       |
+-----------------------------------------------+-----------------------+
| Related Articles (3-col Frosted Grid)                                 |
+-----------------------------------------------------------------------+
```

---

## F. Quiz Listing Page (`/quizzes`)

```text
+-----------------------------------------------------------------------+
| H1: GK Quizzes & Practice                                             |
| [Daily Quiz Crystal Banner: Date, 10 Qs, Mixed, Start ->]             |
| [Quick Stats Strip (Auth): Attempted | Avg Accuracy | Current Streak] |
+-----------------------------------------------------------------------+
| Filter Bar (Frosted): [Category v] [Difficulty: All/Easy/Med/Hard]    |
| [+ Build Custom Random Quiz Card]                                     |
+-----------------------------------------------------------------------+
| Popular Quizzes Grid (3-col Frosted cards: badges, Q count, timer)    |
+-----------------------------------------------------------------------+
```

---

## G. Quiz Interface (`/quizzes/:slug/attempt` — Distraction-Free Focus Mode)

```text
+-----------------------------------------------------------------------+
| [Logo]   Indian Polity Drill        [Timer 08:42]   [Save & Exit]     |
| [================-------------]  Question 4 of 10 (Progress Bar)      |
+-----------------------------------------------------------------------+
| Active Question Panel (max-w-3xl High-Opacity Frosted) | Desktop Rail |
| - Question #4  [Medium]  [Flag for Review]             | Palette Grid |
| - Clear, high-contrast question stem (NO answer key!)  | [1][2][3][4] |
| - (A) Option tile (min 48px, tappable full-width)      | [5][6][7][8] |
| - (B) Option tile (selected: Navy border + soft tint)  | [9][10]      |
| - (C) Option tile                                      | Legend:      |
| - (D) Option tile                                      | Ans/Skip/Flg |
| - [<- Previous]                      [Next ->] [Submit Quiz (Accent)] |
+--------------------------------------------------------+--------------+
* Mobile: Palette collapses into a compact bottom sheet toggle.
* Submit opens Smoked Glass confirmation modal warning of unanswered Qs.
* Post-submit screen switches cleanly to Score Hero + Answer Review.
```

---

## H. Current Affairs Page (`/current-affairs`)

```text
+-----------------------------------------------------------------------+
| H1: Current Affairs & Updates                                         |
| Section Pills: [All] [National] [Intl] [Sci-Tech] [Sports] [Awards]   |
|                [Govt Schemes]                                         |
| Date Controls: [Date Picker] [Month: Dec 2026 v] [Monthly Digest ->]  |
+-----------------------------------------------------------------------+
| Date-Grouped Feed (Frosted Cards)                                     |
| -- 24 December 2026 --                                                |
| [Date Pill | Section Badge | Headline | Summary | Source Link]        |
| [Date Pill | Section Badge | Headline | Summary | Source Link]        |
+-----------------------------------------------------------------------+
```

---

## I. Authentication Pages (`/login`, `/register`, `/forgot-password`, `/reset-password`)

```text
+-----------------------------------------------------------------------+
| Minimal Auth Layout: Floating Ambient Canvas + Centered Logo above    |
| +-------------------------------------------------------------------+ |
| | Frosted Glass Auth Card (max-w-md, rounded-3xl, p-8)              | |
| | Title (e.g., Welcome back) + short subtitle                       | |
| | [Email / Username Input]                                          | |
| | [Password Input w/ visibility toggle]                             | |
| | [Forgot password link]                                            | |
| | [Primary Navy Full-Width Submit Button]                           | |
| | Inline validation / server error alert (icon + text)              | |
| | Divider + "New here? Create a free account"                       | |
| +-------------------------------------------------------------------+ |
+-----------------------------------------------------------------------+
```

---

## J. Student Dashboard (`/dashboard`)

```text
+-----------------------------------------------------------------------+
| Welcome back, [Student Name]  •  Keep your streak alive!              |
+-----------------------------------------------------------------------+
| KPI Strip (4-col Frosted):                                            |
| [Quizzes Taken] [Avg Accuracy %] [Current Streak] [Saved Bookmarks]   |
+-----------------------------------------------------------------------+
| Charts Row (2-col Frosted panels wrapping Recharts):                  |
| [Accuracy Trend Line/Area Chart]  |  [Category Accuracy Bar Chart]    |
+-----------------------------------+-----------------------------------+
| Middle Row (7/5):                                                     |
| [Recent Quiz Attempts Table]      |  [Daily Activity & Goals]         |
+-----------------------------------+-----------------------------------+
| Bottom Tabs: [Learning Progress]  [Bookmarks]  [Achievements Badges]  |
+-----------------------------------------------------------------------+
```

---

## K. Admin Dashboard (`/admin/` Django Admin MVP + Future React CMS Concept)

```text
+-----------------------------------------------------------------------+
| Admin Top Bar (Smoked Navy Header distinguishing staff mode clearly)  |
| [KnowSphere Admin]   [Search...]        [Admin Badge] [Exit to Site]  |
+-----------------------------------------------------------------------+
| Side Nav (Frosted)  |  Content Area                                   |
| - Overview Stats    |  KPI Row: [Users] [Published] [In Review] [Stale]|
| - Categories/Topics |  Editorial Queue Table (Draft -> Review -> Pub) |
| - Questions/MCQs    |  Quick Actions: [+ Add MCQ] [+ Add Article]     |
| - Articles          |                 [+ Add Current Affair]          |
| - Quizzes           |  Recent Verification & Duplicate Alerts         |
| - Current Affairs   |                                                 |
| - Sources           |                                                 |
| - Users & Roles     |                                                 |
+---------------------+-------------------------------------------------+
```
