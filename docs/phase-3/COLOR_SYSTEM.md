# KnowSphere — Color System (Light Liquid Glass & Dark Smoked Glass)

**Document ID:** `KS-P3-002`  
**Phase:** Phase 3 — Complete UI/UX Design System  
**Last Updated:** 2026-12-24  

---

## 1. Core Brand Palette (Approved)

| Role | Token (`@theme`) | Hex | Purpose |
| --- | --- | --- | --- |
| **Primary Navy** | `--color-primary` | `#183B66` | Primary CTAs, headings, logo mark, active nav pills |
| **Secondary Blue** | `--color-secondary` | `#4D8DCE` | Links, focus rings, orbital accents, secondary highlights |
| **Accent Orange** | `--color-accent` | `#F59E0B` | Daily GK highlights, streak indicators, key interactive accents |
| **Main Background** | `--color-background` | `#F7F9FC` | Light ambient canvas base |
| **Surface** | `--color-surface` | `#FFFFFF` | Solid cards, inputs, prose sheets |
| **Subtle Surface** | `--color-surface-subtle` | `#F0F4F9` | Soft section bands, icon tiles |
| **Primary Text** | `--color-text-primary` | `#172033` | Headings & primary body copy |
| **Secondary Text** | `--color-text-secondary` | `#64748B` | Subtitles, metadata *(use `#475569` on frosted surfaces for extra AA headroom)* |
| **Muted Text** | `--color-text-muted` | `#94A3B8` | Placeholders, disabled text, decorative icons |

## 2. Supporting Semantic Colors

| Semantic Role | Base | Soft Background | Accessible Text on Soft | Hover / Active |
| --- | --- | --- | --- | --- |
| **Success** | `#16A34A` | `#DCFCE7` | `#14532D` | `#15803D` |
| **Warning** | `#D97706` | `#FEF3C7` | `#92400E` | `#B45309` |
| **Error** | `#DC2626` | `#FEE2E2` | `#7F1D1D` | `#B91C1C` |
| **Information** | `#2563EB` | `#DBEAFE` | `#1E3A8A` | `#1D4ED8` |

*No unrelated neon purples, magentas, or cyans are permitted anywhere in the interface.*

---

## 3. Interaction State Scales

| Base Color | Default | Hover | Active / Pressed | Soft Tint | Disabled |
| --- | --- | --- | --- | --- | --- |
| **Primary Navy** | `#183B66` | `#122D4E` | `#0D213A` | `#EBF1F8` | `#183B66` at `45%` opacity |
| **Secondary Blue** | `#4D8DCE` | `#3B7BBD` | `#2E66A3` | `#E6F0FA` | `#4D8DCE` at `45%` opacity |
| **Accent Orange** | `#F59E0B` | `#D97706` | `#B45309` | `#FEF3C7` | `#F59E0B` at `45%` opacity |
| **Border** | `#E2E8F0` | `#CBD5E1` | `#4D8DCE` | `#F0F4F9` | `#E2E8F0` at `60%` opacity |
| **Focus Ring** | `#4D8DCE` (`2px`, offset `2px`) | — | — | — | — |

---

## 4. Dual Glass Theme Tokens (`globals.css`)

| CSS Custom Property | Light Liquid Glass (`:root`) | Dark Smoked Glass (`[data-theme="dark"]`) |
| --- | --- | --- |
| `--ks-bg` | `#F7F9FC` | `#0B1628` |
| `--ks-surface` | `#FFFFFF` | `#12233D` |
| `--ks-surface-subtle` | `#F0F4F9` | `#182E4F` |
| `--ks-text` | `#172033` | `#F1F5F9` |
| `--ks-text-secondary` | `#475569` | `#CBD5E1` |
| `--ks-text-muted` | `#64748B` | `#94A3B8` |
| `--ks-border` | `rgba(24, 59, 102, 0.12)` | `rgba(255, 255, 255, 0.12)` |
| `--glass-clear-bg` | `rgba(255, 255, 255, 0.56)` | `rgba(18, 35, 61, 0.48)` |
| `--glass-frosted-bg` | `rgba(255, 255, 255, 0.72)` | `rgba(18, 35, 61, 0.68)` |
| `--glass-smoked-bg` | `rgba(15, 32, 56, 0.80)` | `rgba(7, 15, 29, 0.86)` |
| Ambient Radial A (Blue) | `rgba(77, 141, 206, 0.16)` | `rgba(77, 141, 206, 0.22)` |
| Ambient Radial B (Navy) | `rgba(24, 59, 102, 0.10)` | `rgba(24, 59, 102, 0.48)` |
| Ambient Radial C (Amber) | `rgba(245, 158, 11, 0.10)` | `rgba(245, 158, 11, 0.13)` |

Theme switches smoothly over `260ms`–`480ms` (`cubic-bezier(0.22, 1, 0.36, 1)`) via the root `data-theme` attribute (and persists to `localStorage` once implemented in Phase 4).

---

## 5. Contrast Verification Matrix

| Foreground / Background Pair | Approx. Ratio | WCAG 2.2 AA Status |
| --- | :---: | :---: |
| `#172033` on `#FFFFFF` / `#F7F9FC` | ~15.4:1 | **PASS (AAA)** |
| `#FFFFFF` on `#183B66` | ~11.2:1 | **PASS (AAA)** |
| `#172033` on `#F59E0B` (Accent button) | ~7.6:1 | **PASS (AAA)** |
| `#92400E` on `#FEF3C7` (Warning/Daily badge) | ~6.4:1 | **PASS (AA/AAA)** |
| `#475569` on `#F7F9FC` | ~7.1:1 | **PASS (AAA)** |
| `#64748B` on `#FFFFFF` | ~4.8:1 | **PASS (AA)** |
| `#F1F5F9` on `#0B1628` (Dark theme primary) | ~16.5:1 | **PASS (AAA)** |
| `#CBD5E1` on `#12233D` (Dark theme secondary) | ~10.4:1 | **PASS (AAA)** |
| `#FFFFFF` on `#F59E0B` | ~2.1:1 | **FAIL — Prohibited** *(always use `#172033` text on `#F59E0B`)* |
| `#94A3B8` body text on `#FFFFFF` | ~2.5:1 | **FAIL — Restricted** *(decorative, disabled, or placeholder only)* |
