# KnowSphere — UI/UX Design Guidelines

**Document ID:** `KS-P1-006`  
**Phase:** Phase 1 — Requirements Analysis & Project Planning  
**Version:** 1.0  
**Status:** Draft for Stakeholder Approval  
**Last Updated:** 2026-12-24  

---

## 1. Design Philosophy

KnowSphere should feel like a **calm, authoritative, modern digital textbook meets interactive learning studio**.

**Guiding Principles:**
1. **Clarity over Ornament:** Generous whitespace, scannable hierarchy, crisp cards, and readable line lengths (60–75 characters for article prose).
2. **Daily Habit Warmth:** Trustworthy Navy Blue foundations balanced by crisp Sky Blue accents and energizing Amber highlights reserved for daily challenges, streaks, and key CTAs.
3. **Mobile-First Ergonomics:** Comfortable touch targets (≥ 44px), bottom/drawer-friendly navigation, zero horizontal overflow.
4. **Zero Clutter:** No flashing banners, noisy gradients, competing neon colors, or heavy drop shadows.
5. **Accessible by Default:** WCAG 2.1 AA contrast ratios, visible keyboard focus states, and multi-modal feedback (icon + text + color).

---

## 2. Brand Identity & Color System

### 2.1 Core Brand Palette (Approved)

| Token Name | CSS / Tailwind Key | Hex | Primary Usage |
| --- | --- | --- | --- |
| **Primary (Navy Blue)** | `brand-primary` | `#183B66` | Navbar branding, primary headings, primary CTA buttons, active tabs, footer background |
| **Secondary (Blue)** | `brand-secondary` | `#4D8DCE` | Links, secondary buttons, active highlights, chart primary series, info states |
| **Accent (Orange/Amber)** | `brand-accent` | `#F59E0B` | Daily GK badge, streak flame icon, featured highlights, progress accents, subtle CTA emphasis |
| **Background** | `surface-bg` | `#F7F9FC` | Global page canvas background |
| **Card Surface** | `surface-card` | `#FFFFFF` | Content cards, quiz panels, dropdowns, modals, dashboard widgets |
| **Primary Text** | `text-primary` | `#172033` | Headings, body copy, strong labels |

### 2.2 Derived Supporting Tokens (Extending Core Palette)

These utility tokens keep visual hierarchy subtle and ensure WCAG 2.1 AA contrast without introducing distracting colors:

| Token Name | Hex | Purpose |
| --- | --- | --- |
| `brand-primary-hover` | `#122D4E` | Hover/active state for primary Navy buttons |
| `brand-primary-soft` | `#EBF1F8` | Subtle tinted pills, selected quiz option fill |
| `brand-accent-soft` | `#FEF3C7` | Soft Daily GK / Streak badge background (pair with `#92400E` text for contrast!) |
| `brand-accent-text` | `#92400E` | Accessible text on amber-tinted badges (never put white text directly on `#F59E0B`) |
| `text-secondary` | `#4B5565` | Subtitles, metadata, reading time, captions |
| `text-muted` | `#667085` | Placeholders, footer links, subtle timestamps |
| `border-default` | `#E2E8F0` | Card outlines, input borders, table dividers |
| `border-subtle` | `#EEF2F6` | Soft internal section dividers |
| `semantic-success` | `#15803D` / `#DCFCE7` (soft) | Correct quiz answers, published status, goal achieved |
| `semantic-error` | `#B91C1C` / `#FEE2E2` (soft) | Incorrect quiz answers, form validation errors |
| `semantic-info` | `#1D4ED8` / `#DBEAFE` (soft) | Neutral notices, editorial source tags |

> [!WARNING]
> **Contrast Rule:** `#183B66` on `#FFFFFF` (ratio ~11.2:1) and `#172033` on `#F7F9FC` (ratio ~15.4:1) easily exceed WCAG AAA. On `#F59E0B` (Accent Amber), always use **dark text** (`#172033`) rather than white text to maintain ≥ 4.5:1 AA contrast.

---

## 3. Typography

- **Recommended Font Pair (Google Fonts or system-fallback clean stack):**
  - **Headings / UI:** `Inter` or `Plus Jakarta Sans` (weights: 500, 600, 700), fallback `system-ui, -apple-system, sans-serif`
  - **Article Body:** `Inter` (weight: 400, 500) for clean readability on screens; generous line-height (`1.7`).
  - **Monospace (only for dates/codes/IDs if needed):** `ui-monospace, SFMono-Regular, monospace`

| Style | Size (Desktop / Mobile) | Weight | Line Height | Tracking |
| --- | --- | --- | --- | --- |
| Display / Hero H1 | `40px–44px` / `28px–32px` | 700 | 1.15 | `-0.02em` |
| Page Title H1 | `30px–32px` / `24px–26px` | 700 | 1.25 | `-0.015em` |
| Section Heading H2 | `22px–24px` / `20px` | 600 | 1.3 | `-0.01em` |
| Card Title H3 | `17px–18px` / `16px` | 600 | 1.35 | `0` |
| Body (Default UI) | `15px–16px` | 400 | 1.6 | `0` |
| Article Prose | `17px–18px` / `16px` | 400 | 1.75 | `0` |
| Metadata / Badge | `12px–13px` | 500 | 1.4 | `+0.01em` |

---

## 4. Layout Grid, Spacing & Elevation

- **Spacing Scale:** Standard 4px / 8px Tailwind scale (`4, 8, 12, 16, 24, 32, 48, 64px`).
- **Max Container Width:**
  - App shell & listings: `max-w-7xl` (`1280px`) with `px-4 sm:px-6 lg:px-8`.
  - Article reading column: `max-w-3xl` (`768px`) centered (with optional desktop TOC/related sidebar).
  - Quiz focus mode: `max-w-3xl` (`768px`) distraction-free card.
- **Responsive Grid Breakpoints (Tailwind defaults):**
  - Mobile `< 640px`: 1-column cards, collapsible drawer nav.
  - Tablet `768px` (`md:`): 2-column article/quiz/fact grids.
  - Desktop `1024px+` (`lg:`): 3-column article/quiz grids, 4-column category tiles.
- **Border Radius:**
  - Buttons & inputs: `8px–10px` (`rounded-lg`).
  - Content cards & quiz option rows: `12px–16px` (`rounded-xl` / `rounded-2xl`).
  - Badges & pills: `9999px` (`rounded-full`).
- **Elevation / Shadows (Subtle Only):**
  - Default card: `1px solid #E2E8F0` + `0 1px 2px rgba(23, 32, 51, 0.04)`.
  - Hover card / dropdown: `0 6px 18px rgba(24, 59, 102, 0.08)` with gentle `150ms–200ms` transition.
  - Modal / drawer: `0 16px 40px rgba(23, 32, 51, 0.16)` with soft backdrop scrim.

---

## 5. Core UI Component Patterns

### 5.1 Navigation Header
- Sticky top bar (`64px` height), crisp `#FFFFFF` surface with subtle bottom border `#E2E8F0`.
- Left: KnowSphere logo mark + wordmark (`#183B66`).
- Center: Concise primary links — `Categories`, `Articles`, `Quizzes`, `Facts`, `Current Affairs`.
- Right: Search icon/trigger, Auth buttons (`Log in` outline + `Register` solid `#183B66`) OR authenticated user menu (`Dashboard`, `Bookmarks`, `Profile`, `Log out`).
- Mobile: Logo + Search icon + Hamburger menu triggering accessible slide-over drawer.

### 5.2 Buttons & Interactive Controls
- **Primary Button:** `#183B66` bg, `#FFFFFF` text, hover `#122D4E`. Used for main actions (`Start Quiz`, `Submit Quiz`, `Create Account`).
- **Secondary Button:** `#FFFFFF` bg, `1px solid #CBD5E1` border, `#183B66` text, hover `#EBF1F8`.
- **Accent Button (Sparingly):** `#F59E0B` bg, `#172033` bold text. Used strictly for Daily GK / Daily Quiz highlight CTA.
- **Ghost / Subtle Action:** Transparent bg, `#4D8DCE` or `#4B5565` text (e.g., `Bookmark`, `Copy Link`, `Clear Filters`).
- **Disabled State:** `opacity-50`, `cursor-not-allowed`.
- **Focus Ring:** `2px` visible ring in `#4D8DCE` with `2px` offset (`focus-visible:ring-2`).

### 5.3 Cards
- **Category Card:** Lucide icon inside soft tinted square (`#EBF1F8` + `#183B66`), category title, 1–2 line summary, subtle count chip (`18 Articles • 6 Quizzes`).
- **Article Card:** 16:9 aspect-ratio image (placeholder pattern if missing, prevents CLS!), category pill, 2-line clamped title, concise excerpt, footer row (`5 min read` + `Dec 24, 2026`).
- **Fact Card:** Type pill (`SCIENTIFIC`, `INDIAN`, etc.), crisp quote-style typography, source attribution line, bookmark & random-next icon buttons.
- **Current Affairs Item:** Left date pill (`24 Dec`), section badge, crisp headline, 2–3 line summary, inline source link badge.
- **Quiz Card:** Difficulty pill (`Easy` green, `Medium` amber-text, `Hard` red), quiz title, icon metadata (`10 Questions • 10 Min`), `Start Quiz` CTA.

### 5.4 Quiz Interface (Focus Mode)
- Distraction-free layout with top slim progress bar (`Question 4 of 10`), timer badge (amber below 2 min, red below 30 sec with `aria-live="polite"`), and `Save & Exit` option.
- Options presented as large full-width tappable cards (`≥ 48px` height) with letter chips (`A`, `B`, `C`, `D`), clear selected border (`#183B66` + `#EBF1F8`), and keyboard shortcut hints (`1`–`4`, optional).
- Bottom action bar: `Previous`, `Flag for Review`, `Next`, and `Submit Quiz` (triggers confirmation modal if unanswered questions remain).
- Question Palette grid (sidebar on desktop, collapsible bottom sheet on mobile) showing Answered / Unanswered / Flagged states using both color and border/icon markers.
- **Post-Submission Results Screen:** Summary score hero card (circular/bar score meter + accuracy % + time taken + retry/review CTAs), followed by accordion/stacked answer review displaying `Your Answer`, `Correct Answer`, Explanation box, and `ContentSource` citation.

### 5.5 Student Dashboard & Charts (Recharts)
- 4-column top KPI strip: Total Quizzes, Average Accuracy %, Current Streak (with `#F59E0B` flame icon), Saved Items.
- Clean Recharts visuals adhering strictly to palette (`#183B66`, `#4D8DCE`, `#F59E0B`, `#15803D`):
  - Accuracy Trend Line/Area Chart (over last 10–30 attempts)
  - Category Accuracy Horizontal Bar Chart (highlights weakest vs. strongest subjects)
  - Daily Activity Bar Chart (7 / 30 day toggle)
- Always wrap charts in responsive containers and provide clear accessible titles and zero-data empty states encouraging the first quiz.

### 5.6 Form Elements & States
- Visible persistent `<label>` above every input (never placeholder-only).
- Inline validation messages below fields (`#B91C1C` with alert icon).
- Consistent states across every async view: **Loading** (subtle skeleton cards matching final dimensions to avoid CLS), **Empty** (friendly Lucide icon + concise explanation + helpful CTA), **Error** (clear message + `Retry` button).

---

## 6. Key Page Blueprints (Information Architecture)

| Route (Planned) | Page Purpose | Primary Layout Sections |
| --- | --- | --- |
| `/` | Homepage | Hero + Search → Featured Categories → Daily GK Question & Daily Fact split → Latest Articles → Current Affairs Highlights → Popular Quizzes → Footer |
| `/categories` | Category Explorer | Search/filter header → 16-category card grid |
| `/categories/:slug` | Category Detail | Breadcrumb → Summary banner → SubCategories tabs/grid → Topic cards, Featured Articles & Quizzes |
| `/topics/:slug` | Topic Hub | Breadcrumb → Tabs: Articles / Practice Quizzes / Facts |
| `/articles` & `/articles/:slug` | Article Library & Reader | Filter sidebar/bar + card grid; Reader: Header + Metadata + Hero image + Prose + Source references + Bookmark + Related articles |
| `/facts` | Interesting Facts | Daily featured banner + Random Fact card + Type filter chips + Masonry/grid feed |
| `/quizzes` | Quiz Catalog | Quick Random Quiz builder card + Daily Quiz banner + Filterable quiz grid |
| `/quizzes/:slug/attempt` | Active Quiz Session | Distraction-free focus header, timer, MCQ card, question palette, submit modal |
| `/attempts/:id/result` | Quiz Results & Review | Score hero card + breakdown + per-question review with explanations & sources |
| `/current-affairs` | Current Affairs Hub | Month/section filter pills + Date-grouped feed + Monthly Summaries link |
| `/current-affairs/monthly/:ym` | Monthly Summary | Printable-friendly digest grouped by section with source list |
| `/search` | Global Search | Search bar + Content-type tabs + paginated highlighted results |
| `/login` & `/register` | Authentication | Centered clean auth card with inline validation |
| `/dashboard` | Student Dashboard | KPI row + Recharts charts + Recent attempts + Progress + Achievements |
| `/bookmarks` | Saved Content | Tabs: Articles / Questions / Facts / Current Affairs |
| `/profile` | Profile & Preferences | Tabbed forms: Profile Details / Learning Preferences / Security (Password & Deactivation) |

---

## 7. Interaction & Motion Guidelines

- **Purposeful & Subtle:** Transitions limited to `150ms–250ms` ease-out (hover elevation, dropdown fade, drawer slide, tab indicator, progress bar fill).
- **Reduced Motion:** Respect `prefers-reduced-motion: reduce` globally in CSS/Tailwind.
- **Toast Feedback:** Brief non-blocking corner toasts (`3–4s`) for bookmarks, copy-link, profile save, and password update actions.
