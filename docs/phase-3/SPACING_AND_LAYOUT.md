# KnowSphere — Spacing, Layout & Elevation System

**Document ID:** `KS-P3-004`  
**Phase:** Phase 3 — Complete UI/UX Design System  
**Last Updated:** 2026-12-24  

---

## 1. Spacing Scale (4px Base Grid)

All padding, margins, and gaps align strictly to a **4px incremental grid** (matching Tailwind's default spacing tokens):

| Token | Value | Typical Usage |
| --- | :---: | --- |
| `1` | `4px` | Micro icon-to-badge spacing |
| `2` | `8px` | Chip gaps, inline metadata |
| `3` | `12px` | Form label gap, tight button group |
| `4` | `16px` | Mobile page gutter, compact card padding |
| `5` | `20px` | Standard grid gap, comfortable card inner gap |
| `6` | `24px` | Standard card padding (`p-6`), tablet page gutter |
| `8` | `32px` | Large card / modal padding, desktop gutter |
| `10` | `40px` | Hero padding (tablet), section sub-blocks |
| `12`–`16` | `48px`–`64px` | Vertical rhythm between major page sections |
| `20` | `80px` | Desktop top/bottom hero breathing room |

---

## 2. Container & Layout Dimensions

| Layout Region | Specification |
| --- | --- |
| **Global Max Content Width** | `max-w-7xl` (`1280px`) centered |
| **Article Reader Width** | `max-w-3xl` (`768px`) prose column (+ optional desktop TOC rail `260px`) |
| **Quiz Focus Width** | `max-w-3xl` (`768px`) centered card (+ optional desktop palette rail `260px`) |
| **Auth Card Width** | `max-w-md` (`448px`) centered floating frosted card |
| **Page Horizontal Gutters** | `16px` mobile (`px-4`), `24px` tablet (`sm:px-6`), `32px` desktop (`lg:px-8`) |
| **Floating Sticky Navbar** | `72px` max height (`68px` compact floating pill), `12px` top offset (`top-3`) |
| **Grid Gap Standard** | `20px`–`24px` (`gap-5` / `gap-6`) |

---

## 3. Border Radius Scale

| Token | Value | Usage |
| --- | :---: | --- |
| `control` | `10px` (`0.625rem`) | Buttons, text inputs, selects |
| `card` | `18px` (`1.125rem`) | Standard glass cards, quiz option tiles |
| `panel` | `24px` (`1.5rem`) | Modals, floating nav container, major sections |
| `hero` | `28px` (`1.75rem`) | Hero crystal glass showcase |
| `pill` | `9999px` | Badges, filter chips, theme toggle, nav active pill |

---

## 4. Borders, Shadows & Blur Calibration

| Layer | Border | Shadow | Backdrop Blur (Desktop / Mobile) |
| --- | --- | --- | --- |
| **Clear Glass** | `1px solid rgba(255,255,255,0.72)` | `0 8px 30px rgba(24,59,102,0.08)` + inset `1px` top highlight | `18px` / `10px` |
| **Frosted Glass** | `1px solid rgba(24,59,102,0.10)` | `0 12px 36px rgba(24,59,102,0.09)` + inset highlight | `14px` / `10px` |
| **Smoked Glass** | `1px solid rgba(255,255,255,0.16)` | `0 20px 50px rgba(13,33,58,0.30)` + inset highlight | `20px` / `10px` |
| **Crystal Glass** | `1px solid rgba(255,255,255,0.90)` | `0 20px 48px rgba(24,59,102,0.12)` + inset highlight | `22px` / `10px` |
| **Solid Control Border** | `1px solid #E2E8F0` (`#CBD5E1` hover) | `0 2px 8px rgba(24,59,102,0.05)` | None |

---

## 5. Responsive Column Grid Rules

| Content Type | Mobile (`320–767px`) | Tablet (`768–1023px`) | Desktop (`1024–1439px`) | Large (`1440px+`) |
| --- | :---: | :---: | :---: | :---: |
| Category Cards | 1–2 cols (`sm:2`) | 2 cols | 4 cols | 4 cols |
| Article / Quiz Cards | 1 col | 2 cols | 3 cols | 3 cols |
| Interesting Facts | 1 col | 2 cols | 3 cols | 3 cols |
| Dashboard KPI Strip | 2 cols | 2 cols | 4 cols | 4 cols |
| Hero Split | Stacked (visual below) | Stacked | `7 / 5` cols | `7 / 5` cols |
