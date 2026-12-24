# KnowSphere — Navigation Design

**Document ID:** `KS-P3-006`  
**Phase:** Phase 3 — Complete UI/UX Design System  
**Last Updated:** 2026-12-24  

---

## 1. Desktop Navigation (Floating Liquid Clear Glass Bar)

- **Visual Surface:** `.glass-clear` rounded floating bar (`rounded-2xl`, `h-[68px]`, `sticky top-3`, `max-w-7xl` inset container).
- **Border Reflection:** Subtle translucent top specular highlight separates navbar cleanly over scrolled articles and ambient gradients.
- **Structure (Left → Right):**
  1. **Brand Lockup:** KnowSphere geometric SVG mark + `KnowSphere` wordmark (links to `/`).
  2. **Primary Links (Concise — max 6 items):**
     - `Home` (`/`)
     - `Explore` (compact dropdown: Categories, Interesting Facts, Daily GK, Topics)
     - `Categories` (`/categories`)
     - `Quizzes` (`/quizzes`)
     - `Articles` (`/articles`)
     - `Current Affairs` (`/current-affairs`)
     *Keep visual grouping tight so items never wrap on `1024px` laptops — e.g., fold `Explore` or shorten labels if tight at `1024px`.*
  3. **Utility & Auth Actions:**
     - Search icon / pill trigger (expands elegant frosted command/search overlay or navigates to `/search`)
     - Day / Night theme toggle (`Liquid Light` ↔ `Smoked Dark`)
     - **Guest:** `Log In` (ghost/outline) + `Sign Up` (Primary Navy `#183B66` pill)
     - **Authenticated:** User avatar button opening frosted dropdown (`Dashboard`, `Bookmarks`, `Quiz History`, `Profile & Preferences`, `Admin` if Staff, `Log Out`).
- **Active State:** Solid `#183B66` pill with white text (or light subtle glass highlight in Dark Smoked Glass theme) sliding smoothly (`220ms` fluid curve).

---

## 2. Animated Dropdown Menus

- Triggered on **click** (never hover-only so keyboard and touch users behave identically; optional gentle hover preview on desktop).
- Surface: `.glass-frosted` (light) / `.glass-smoked` (dark), `rounded-2xl`, `p-2`, `shadow-lg`.
- Transition: `opacity 0→1`, `translateY(-6px→0)`, `scale(0.98→1)` over `180ms`.
- Accessibility: `aria-expanded`, `aria-haspopup="menu"`, `Escape` closes and returns focus to trigger, arrow-key navigation inside menu.

---

## 3. Mobile Navigation (`320px–767px`)

- **Top Compact Glass Bar:** `60px` height (`rounded-xl`, `glass-clear`).
  - Left: Compact KnowSphere SVG mark + wordmark.
  - Right: Search icon button (`44×44`), Theme toggle icon (`44×44`), Menu button (`44×44`, `aria-expanded`).
- **Slide-Over Glass Drawer:**
  - Slides from right (`260ms`, `cubic-bezier(0.22, 1, 0.36, 1)`) with blurred scrim backdrop.
  - Surface: `.glass-frosted` / `.glass-smoked` with full height and safe-area padding.
  - Contents:
    1. Search bar input (immediately reachable).
    2. Vertical touch-friendly links (`min-h-[48px]`, clear active pill indicator + icon).
    3. Bottom pinned Auth actions (`Log In` / `Sign Up` or Profile + `Dashboard` + `Log Out`).
  - Closes on scrim tap, `X` button, route navigation, or `Escape`.

---

## 4. Scroll & Sticky Behavior

- Bar floats cleanly `12px` from viewport top (`sticky top-3 z-40`).
- After scrolling past `24px`, border contrast and shadow intensify slightly for unmistakable separation over content without shifting layout height (`CLS = 0`).
- **Quiz Focus Mode** hides standard marketing links and shows only Brand mark, slim progress bar, timer badge, and `Save & Exit` to eliminate distractions.

---

## 5. Footer Navigation

- Calm `.glass-frosted` or deep navy band with 4 clean columns:
  1. KnowSphere mark, tagline, concise mission.
  2. **Learn:** Categories, Articles, Facts, Daily GK.
  3. **Practice:** Quizzes, Current Affairs, Monthly Summaries, Search.
  4. **Platform:** About, Editorial & Sources Policy, Privacy, Terms.
