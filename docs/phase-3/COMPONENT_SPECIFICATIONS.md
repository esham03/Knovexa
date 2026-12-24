# KnowSphere — Component Specifications

**Document ID:** `KS-P3-005`  
**Phase:** Phase 3 — Complete UI/UX Design System  
**Last Updated:** 2026-12-24  

---

## 1. Conventions

Every reusable UI component follows a consistent 7-part contract:
**Purpose · Appearance & Glass Material · Variants · States · Interaction · Responsive Behavior · Accessibility**.

All components consume centralized tokens from [globals.css](file:///C:/KnowSphere/frontend/src/styles/globals.css) — zero scattered hardcoded hex codes.

---

## 2. Navigation Components

| Component | Material | Variants & Key States | Interaction & Responsive | Accessibility |
| --- | --- | --- | --- | --- |
| **Brand Logo** | Solid SVG + Poppins text | Full lockup / Mark-only / Dark-mode inverse | Links to `/`; subtle hover scale (`1.02`) | `aria-label="KnowSphere home"`, `aria-hidden` on SVG |
| **Desktop Navbar** | `.glass-clear` | Guest / Authenticated / Scrolled | Sticky floating (`top-3`), active Navy pill, hidden `< 1024px` or condensed `< 768px` | `<nav aria-label="Main navigation">`, `aria-current="page"` |
| **Mobile Navigation Drawer** | `.glass-frosted` / `.glass-smoked` | Open / Closed | Slide-over from right (`260ms`), scrim click or `Escape` closes | Focus trap, `aria-expanded` on trigger, `role="dialog"` |
| **Search Bar** | `.glass-frosted` | Inline pill / Hero large / Command overlay | Debounced suggestions dropdown (`300ms`), clear `X`, Enter submits to `/search` | `role="search"`, persistent `aria-label`, `aria-activedescendant` |
| **Category Navigation** | `.glass-frosted` pills | Horizontal scroll mobile / Wrap grid desktop | Smooth active transition, shows icon + label | Arrow/Tab navigable, `aria-pressed` or link semantics |
| **User Profile Menu** | `.glass-frosted` / `.glass-smoked` | Collapsed / Expanded | Click opens dropdown; `Escape` closes | `aria-haspopup="menu"`, returns focus to avatar button |
| **Auth Buttons** | Outline + Primary Navy | Desktop compact / Mobile full-width | Subtle lift on hover, pressed scale (`0.98`) | Clear verb labels (`Log in`, `Sign up`) |

---

## 3. Buttons

**Base:** Height `40px` (`sm: 36px`, `lg: 44px`), `rounded-[10px]`, `font-semibold 14px`, `min-w-[44px]` touch target on mobile.

| Variant | Appearance | Hover / Active | Disabled / Loading |
| --- | --- | --- | --- |
| **Primary** | `#183B66` bg, `#FFFFFF` text, subtle shadow | `#122D4E`, `-1px` lift / `#0D213A`, scale `0.98` | `45%` opacity, `cursor-not-allowed` / spinner replaces leading icon |
| **Secondary (Accent)** | `#F59E0B` bg, `#172033` bold text *(never white text)* | `#D97706` + `#FFFFFF` text / `#B45309` | Same |
| **Outline** | Transparent/glass fill, `1px solid #183B66/30` | `#183B66/8` tint | Muted border & text |
| **Ghost** | Transparent, `#4D8DCE` or secondary text | `#4D8DCE/12` pill tint | `45%` opacity |
| **Danger** | `#DC2626` bg, `#FFFFFF` text | `#B91C1C` / `#991B1B` | `45%` opacity |
| **Icon Button** | `40×40px` (`44×44px` mobile), `.glass-clear` circular | Subtle ring + light sheen | Mandatory `aria-label` required |

**Focus State (All):** `2px solid #4D8DCE` outline with `2px` offset (`:focus-visible`).

---

## 4. Cards (All Use `rounded-[18px]` & Layered Depth)

| Card Component | Material | Structure & Key Visuals | Hover / 3D Behavior | Mobile / A11y |
| --- | --- | --- | --- | --- |
| **Category Card** | `.glass-frosted` | Dimensional icon badge (gradient brand tint), Title (`H3`), 1–2 line summary, count metadata, `Explore →` | Perspective tilt (`±4.5°`) + cursor-tracked specular sheen | Tilt disabled on touch/reduced motion; whole card or title link |
| **Article Card** | `.glass-frosted` | Fixed `16:9` cover image (prevents CLS!), category pill, 2-line title, 2-line excerpt, reading time + date footer | Gentle `-3px` lift + stronger border highlight + `1.03` image zoom | `alt` text on image; semantic `<article>` |
| **Interesting Fact Card** | `.glass-crystal` / `.glass-frosted` | Fact type pill, crisp quote copy, source attribution line, Bookmark & Random icon buttons | Soft ambient shimmer border on hover | `aria-label="Bookmark fact"` on icon buttons |
| **Quiz Card** | `.glass-frosted` | Difficulty badge, quiz title, icon metadata (`10 Qs • 10 Min`), `Start Quiz` button | Subtle `-3px` lift + shadow deepen | Clear start target `≥ 44px` height |
| **Current Affairs Card** | `.glass-frosted` | Left date pill (`24 Dec`), section badge, headline, summary, primary `ContentSource` link chip | Subtle border tint + shift chevron | `<time dateTime="...">`; external link `rel="noopener noreferrer"` |
| **Daily Question Card** | `.glass-crystal` + Amber badge | Featured badge, question stem, 4 tappable options, `Check Answer` CTA *(never reveals key pre-submit!)* | Selected option shifts to `#EBF1F8` + `#183B66` border | `<fieldset>`/`<legend>` radio semantics |
| **Achievement Card** | `.glass-frosted` (earned) / subtle muted (locked) | Dimensional medal icon (subtle 3D sheen when earned), name, criteria text, progress bar or earned date | Gentle tilt sheen on earned badges | Text label `"Earned"` / `"Locked"` (not color alone) |
| **Statistics (KPI) Card** | `.glass-frosted` | Icon badge, concise label, large `tabular-nums` metric, small trend/delta chip | Subtle border reflection | Screen-reader friendly summary `<dl>` |

---

## 5. Content Components

- **Section Heading:** Optional uppercase Overline (`#4D8DCE`), `Poppins` `H2`, concise subtitle, optional right-aligned `View all →` link.
- **Breadcrumbs:** `<nav aria-label="Breadcrumb">` with ChevronRight dividers; current page marked `aria-current="page"`.
- **Category Badge:** Soft tinted pill (`#EBF1F8` / `#183B66` light; `#4D8DCE/20` / `#93C5FD` dark).
- **Difficulty Badge:** `Easy` (`#DCFCE7`/`#15803D`), `Medium` (`#FEF3C7`/`#92400E`), `Hard` (`#FEE2E2`/`#B91C1C`) — always includes text label.
- **Reading-Time & Date Labels:** Clock/Calendar Lucide icon (`14px`) + `Caption` text (`tabular-nums`).
- **Author & Source Attribution:** Dedicated muted metadata box at article/fact/current-affairs footer listing author/editor, `last_verified_at`, and clickable external `ContentSource` links.
- **Pagination:** Numbered buttons (`min 40px`, `44px` mobile), `Prev`/`Next`, active `#183B66` pill, `aria-label="Pagination"`.
- **Empty State:** Frosted centered panel with calm Lucide icon, short explanation, and helpful next-step CTA.
- **Loading Skeleton:** `.ks-shimmer` shapes matching final card heights/aspect ratios (zero CLS!).
- **Error State:** Clear red-tinted frosted alert box with icon, human-readable message, and `Retry` button.

---

## 6. Form Components (React Hook Form + Zod Compatible)

| Component | Surface & Height | States & Rules | Accessibility |
| --- | --- | --- | --- |
| **Text / Password Input** | Solid/frosted `#FFFFFF` (`#12233D` dark), `h-11`, `rounded-[10px]` | Default, Focus (`#4D8DCE` ring), Error (`#DC2626` border + icon message), Disabled | Persistent `<label htmlFor>`, `aria-invalid`, `aria-describedby` |
| **Password Toggle** | Trailing eye icon inside input | Show / Hide password | `aria-label="Show password"` / `"Hide password"` |
| **Search Input** | `.glass-frosted`, `rounded-2xl` | Empty, Typing, Suggestions open, Clearable | `type="search"`, clear button labeled |
| **Select** | Styled native/accessible listbox | Closed, Open, Error, Disabled | Keyboard arrow + Enter/Escape support |
| **Checkbox / Radio** | `20×20px` custom visual, `44px` clickable row | Unchecked, Checked (`#183B66`), Indeterminate, Focus, Disabled | Native `<input>` inside `<label>` for guaranteed screen-reader behavior |
| **Textarea** | `min-h-[112px]`, vertical resize | Counter optional, validation below | Linked `<label>` and error message |
| **Validation Message** | Inline below input, `#DC2626` text + `AlertCircle` icon | Appears smoothly (`150ms`) | `role="alert"` on submit errors |

---

## 7. Feedback Components

| Component | Material | Behavior | Accessibility |
| --- | --- | --- | --- |
| **Toast Notification** | `.glass-smoked` | Top-right (desktop) / bottom-center (mobile); auto-dismiss `3.5s` (errors persist until closed); icon + message + close `X` | `aria-live="polite"` (`assertive` for critical errors) |
| **Confirmation Dialog / Modal** | `.glass-smoked` over blurred scrim | Spring scale-in (`0.96→1`, `200ms`); Escape & scrim click close | `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus trap & restore |
| **Tooltip** | Compact `.glass-smoked` pill | Show on hover/focus (`200ms` delay) — never hold essential instructions | `role="tooltip"`, `aria-describedby` |
| **Progress Bar** | Slim rounded track (`8px`–`10px`), Navy→Blue→Amber gradient fill | Smooth width transition (`300ms`) | `role="progressbar"`, `aria-valuenow/min/max` |
| **Inline Alert** | Soft semantic tint + subtle border + icon | Info / Success / Warning / Error | Always pairs icon + text prefix + color |
