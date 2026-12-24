# KnowSphere — Accessibility Guidelines (WCAG 2.2 AA)

**Document ID:** `KS-P3-010`  
**Phase:** Phase 3 — Complete UI/UX Design System  
**Last Updated:** 2026-12-24  

---

## 1. Visual & Glass Readability Standards

Glassmorphism can silently harm contrast if left unchecked. KnowSphere enforces strict rules:

- **Contrast Thresholds (WCAG 2.2 AA):**
  - Normal text (`< 18px` regular): **≥ 4.5:1** contrast against its *effective rendered background* (including translucent glass overlays over gradients!).
  - Large text (`≥ 24px` or `≥ 19px` bold) & UI component boundaries/icons: **≥ 3.0:1**.
- **Prohibited Pairs:** Never render white text on Accent Orange (`#F59E0B`); never use Muted Slate (`#94A3B8`) for body copy on white surfaces.
- **Article Prose & Active Quizzes:** Always render long-form reading text and MCQ stems on high-opacity frosted or solid surfaces (`≥ 72%` opacity light / `≥ 68%` dark) — never Clear Glass over high-contrast imagery.
- **Color Independence:** Statuses (Correct / Incorrect / Unanswered / Flagged / Easy / Medium / Hard / Errors) **always** combine **icon + explicit text label + color**.

---

## 2. Keyboard Navigation & Focus Visibility

- Every interactive control (nav links, dropdowns, theme toggle, search, cards, quiz options, pagination, modals, drawer close) is reachable via `Tab` / `Shift+Tab`.
- **Visible Focus Indicator (WCAG 2.2 SC 2.4.11 / 2.4.7):** Global `:focus-visible` rule applies a crisp `2px solid #4D8DCE` ring with `2px` offset (`globals.css`). Never apply `outline: none` without a visible replacement.
- **Skip Link (Phase 4 Layout):** Include a `"Skip to main content"` link visible on focus at the top of `PublicLayout`.
- **Escape Behavior:** Closes modals, mobile drawer, search suggestions, and open dropdowns, restoring focus to the triggering element.

---

## 3. Semantics, Screen Readers & Forms

- **Landmarks:** `<header>`, `<nav aria-label="...">`, `<main>`, `<article>`, `<aside>`, `<footer>`.
- **Headings:** Single `<h1>` per page; logical nesting without skipping levels.
- **Forms:** Every input pairs a visible `<label htmlFor="...">` (never placeholder-only). Inline validation sets `aria-invalid="true"` and connects error text via `aria-describedby`.
- **Live Regions:** Quiz timer updates sparingly (`aria-live="polite"` at milestones, not every second); toast notifications use `aria-live="polite"` (`assertive` for critical errors).
- **Dialogs:** `role="dialog"`, `aria-modal="true"`, `aria-labelledby` pointing to modal heading, focus trapped inside while open.
- **Images & Icons:** Decorative SVGs/Lucide icons carry `aria-hidden="true"`; meaningful editorial images require concise descriptive `alt` text (stored alongside image metadata in DB).

---

## 4. Target Size, Zoom & Motion Safety

- **Target Size (WCAG 2.2 SC 2.5.8 & Mobile Best Practice):** Enforce ≥ `24×24px` minimum everywhere and **≥ `44×44px`** for primary mobile touch controls.
- **Text Zoom & Reflow:** Interface remains usable at **200% browser zoom** and `320px` CSS width without horizontal scrolling or clipped labels.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` globally disables looping orbital/floating/shimmer animations, cursor tilt, and smooth-scroll motion.
