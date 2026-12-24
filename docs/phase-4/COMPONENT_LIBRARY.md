# KnowSphere — Reusable Component Library (Phase 4)

**Document ID:** `KS-P4-004`  
**Phase:** Phase 4 — React Frontend Foundation  
**Last Updated:** 2026-12-24  

---

All **24 required reusable UI components** (plus `BrandLogo` and `ErrorBoundary`) live under `frontend/src/components/` using Lucide React icons and centralized Phase 3 design tokens.

| # | Component | File | Key Props & Capabilities |
| --- | --- | --- | --- |
| 1 | `Button` | `common/Button.jsx` | `variant` (`primary`, `accent`, `secondary`, `outline`, `ghost`, `danger`), `size`, `isLoading`, `leftIcon`/`rightIcon`, tactile `motion` press |
| 2 | `IconButton` | `common/IconButton.jsx` | Mandatory `label` (`aria-label`), `glass`/`ghost`/`primary`/`danger`, loading state, mobile `44px` tap target |
| 3 | `GlassCard` | `glass/GlassCard.jsx` | `variant` (`clear`, `frosted`, `smoked`, `crystal`), `interactive` hover lift, polymorphic `as` |
| 4 | `GlassPanel` | `glass/GlassPanel.jsx` | Large `rounded-[24px]` section surface supporting all 4 glass tiers |
| 5 | `Badge` | `common/Badge.jsx` | 8 semantic tones (`primary`, `secondary`, `accent`, `success`, `warning`, `error`, `info`, `neutral`) + optional icon |
| 6 | `Input` | `forms/Input.jsx` | `forwardRef` (React Hook Form ready), persistent `<label>`, password visibility toggle, `aria-invalid` + error alert |
| 7 | `SearchInput` | `forms/SearchInput.jsx` | `role="search"`, frosted container, Enter submit, clear button |
| 8 | `Select` | `forms/Select.jsx` | `forwardRef`, accessible `<label>`, custom chevron, inline validation |
| 9 | `Modal` | `feedback/Modal.jsx` | Smoked Glass dialog, `AnimatePresence`, Escape close, focus restore, `aria-modal` |
| 10 | `Dropdown` | `common/Dropdown.jsx` | Click-to-toggle, outside-click & Escape close, `motion` pop animation |
| 11 | `Tooltip` | `common/Tooltip.jsx` | Hover/focus tooltip with `role="tooltip"` and `aria-describedby` |
| 12 | `Tabs` | `common/Tabs.jsx` | `tablist`/`tab`, `aria-selected`, scrollable on narrow mobile |
| 13 | `Skeleton` | `feedback/Skeleton.jsx` | `.ks-shimmer` placeholder shapes (`aria-hidden`) |
| 14 | `LoadingSpinner` | `feedback/LoadingSpinner.jsx` | `role="status"`, `aria-live="polite"`, optional `fullScreen` |
| 15 | `EmptyState` | `feedback/EmptyState.jsx` | Frosted card with icon, title, description, optional CTA |
| 16 | `ErrorState` | `feedback/ErrorState.jsx` | `role="alert"`, icon + message + optional Retry action |
| 17 | `ToastViewport` | `feedback/Toast.jsx` | Smoked Glass live region consuming `ToastProvider`, error persistence |
| 18 | `ProgressBar` | `feedback/ProgressBar.jsx` | `role="progressbar"`, Navy→Blue→Amber gradient fill, optional percentage |
| 19 | `PageHeader` | `layout/PageHeader.jsx` | Eyebrow, `<h1>`, description, breadcrumbs, action slot |
| 20 | `Breadcrumbs` | `navigation/Breadcrumbs.jsx` | `<nav aria-label="Breadcrumb">`, `aria-current="page"` |
| 21 | `Pagination` | `navigation/Pagination.jsx` | Ellipsis windowing, disabled boundary controls, `tabular-nums` |
| 22 | `ThemeToggle` | `navigation/ThemeToggle.jsx` | `Liquid Light` / `Smoked Dark` / `System` selector |
| 23 | `NotificationBell` | `navigation/NotificationBell.jsx` | Unread badge count, mark read/all read, empty & loading states |
| 24 | `Avatar` | `common/Avatar.jsx` | Image avatar or crisp initials fallback |
| + | `BrandLogo` | `common/BrandLogo.jsx` | Geometric SVG orbital knowledge mark (zero emoji) |
| + | `ErrorBoundary` | `feedback/ErrorBoundary.jsx` | Class error boundary with reset recovery |
