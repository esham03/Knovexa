# KnowSphere — Typography System

**Document ID:** `KS-P3-003`  
**Phase:** Phase 3 — Complete UI/UX Design System  
**Last Updated:** 2026-12-24  

---

## 1. Font Families

| Role | Primary Family | Fallback Stack | Loaded Weights |
| --- | --- | --- | --- |
| **Headings & Brand** (`--font-heading`) | `Poppins` | `"Inter", system-ui, -apple-system, sans-serif` | `500, 600, 700, 800` |
| **Interface & Article Prose** (`--font-sans`) | `Inter` | `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` | `400, 500, 600, 700` |
| **Monospace / Codes / Endpoints** (`--font-mono`) | System mono | `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` | `400, 500` |

Google Fonts are linked in [frontend/index.html](file:///C:/KnowSphere/frontend/index.html) with `preconnect` and `display=swap` to avoid invisible text flashes (FOIT).

---

## 2. Type Scale

| Style | Family | Desktop Size | Mobile Size | Weight | Line Height | Letter Spacing | Primary Use |
| --- | --- | :---: | :---: | :---: | :---: | :---: | --- |
| **Display** | Poppins | `48px` (`3rem`) | `32px` (`2rem`) | `700`–`800` | `1.10` | `-0.025em` | Hero display headline |
| **H1** | Poppins | `34px` (`2.125rem`) | `26px` (`1.625rem`) | `700` | `1.20` | `-0.02em` | Page titles, article headline |
| **H2** | Poppins | `26px` (`1.625rem`) | `21px` (`1.3125rem`) | `600`–`700` | `1.28` | `-0.015em` | Major section headings |
| **H3** | Poppins | `20px` (`1.25rem`) | `18px` (`1.125rem`) | `600` | `1.35` | `-0.01em` | Card headings, modals |
| **H4** | Poppins | `17px` (`1.0625rem`) | `16px` (`1rem`) | `600` | `1.40` | `0` | Sub-sections, widget titles |
| **Body Large** | Inter | `18px` (`1.125rem`) | `16px` (`1rem`) | `400` | `1.70` | `0` | Article prose & hero lead |
| **Body** | Inter | `15px`–`16px` | `15px` | `400` | `1.60` | `0` | Standard UI copy & quiz options |
| **Body Small** | Inter | `14px` (`0.875rem`) | `14px` | `400`–`500` | `1.50` | `0` | Card excerpts, descriptions |
| **Caption** | Inter | `12px` (`0.75rem`) | `12px` | `500` | `1.40` | `+0.01em` | Dates, reading time, source tags |
| **Overline** | Inter | `11px`–`12px` | `11px` | `600` | `1.30` | `+0.12em` | Uppercase section eyebrows |
| **Button Text** | Inter | `14px` (`0.875rem`) | `14px` | `600` | `1.20` | `+0.005em` | Buttons, nav CTAs, tabs |

---

## 3. Reading & Hierarchy Rules

- **Measure (Line Length):** Cap educational article prose at `62ch–72ch` (`max-w-3xl`) for comfortable reading.
- **Heading Order:** Strictly one `<h1>` per page; never skip levels (`h1 → h2 → h3`).
- **Tabular Numerals:** Apply `tabular-nums` to quiz timers, scores, percentages, dates, and dashboard KPIs so digits never jitter during live countdowns.
- **Minimum Readability:** Never drop informational text below `12px` (or `11px` for uppercase tracked eyebrow pills).
- **Avoid Oversized Headlines:** Keep hero Display at ≤ `48px`–`52px` on desktop and ≤ `32px`–`34px` on mobile to prevent awkward wrapping on 320px–375px screens.
