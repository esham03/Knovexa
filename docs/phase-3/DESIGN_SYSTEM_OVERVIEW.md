# KnowSphere — Design System Overview

**Document ID:** `KS-P3-001`  
**Phase:** Phase 3 — Complete UI/UX Design System *(with Premium 3D + Liquid Clear Glass + Motion Upgrade)*  
**Version:** 2.0 (Upgraded Visual Direction)  
**Status:** Draft for Stakeholder Approval  
**Last Updated:** 2026-12-24  

---

## 1. Design Vision

KnowSphere pairs **authoritative educational clarity** with a **refined Liquid Clear Glass + 3D Depth visual language**. Every surface should feel like polished optical glass layered over calm ambient light — never a generic template, noisy neon dashboard, or cluttered ad portal.

**Core Principles:**
1. **Content First, Optical Polish Second:** Educational articles, MCQs, and current affairs always carry strong contrast and crisp readability. Transparency and blur support hierarchy rather than obscuring text.
2. **Restrained 3D Depth:** Layered shadows, subtle perspective tilt, orbital geometry, and specular highlights convey spatial depth and curiosity without distracting students during study or quizzes.
3. **Dual Glass Themes:** Full parity between the **Light Liquid Glass** default theme and the **Dark Smoked Glass** night theme with smooth token transitions.
4. **Performance-Conscious Craft:** CSS 3D, GPU-composited transforms, reduced mobile blur, lazy-loaded WebGL only where justified, and strict `prefers-reduced-motion` compliance.
5. **Accessible Elegance:** WCAG 2.2 AA contrast, keyboard navigation, visible focus rings, icon+text status pairing, and ≥ 44px touch targets.

---

## 2. Brand Identity & Logo Specification

| Attribute | Specification |
| --- | --- |
| **Brand Name** | **KnowSphere** (capital `K`, capital `S`; rendered in `Poppins`, weight `700`) |
| **Tagline** | *Learn Something New Every Day.* |
| **Personality** | Intelligent, curious, trustworthy, modern, student-friendly, professional, informative |
| **Logo Mark** | Clean geometric SVG knowledge mark: rounded Navy square (`#183B66`), crisp white globe circle, tilted Blue orbital ellipse (`#4D8DCE`), and Accent Orange spark/node (`#F59E0B`). **Zero emoji used.** |
| **Wordmark Pairing** | `32×32px` mark + `10px` gap + `KnowSphere` (`Poppins 700`, tight `-0.02em` tracking). |
| **Favicon Concept** | Same geometric orbital-sphere SVG at `32×32` / `16×16` (`public/favicon.svg`) ensuring crisp legibility down to browser tab size. |
| **Clear Space & Min Size** | Minimum mark width `24px`; minimum clear space `0.5×` mark height around lockup. |

---

## 3. Four Calibrated Liquid Glass Material Tiers

| Tier | Utility Class (`globals.css`) | Visual Character | Strategic Usage |
| --- | --- | --- | --- |
| **1. Clear Glass** | `.glass-clear` | High transparency, crisp top specular highlight, thin white translucent border, `blur(18px)` desktop | Floating sticky navbar, subtle icon triggers, compact footer strip |
| **2. Frosted Glass** | `.glass-frosted` | Balanced translucent fill (`72%` white light / `68%` navy dark), `blur(14px)` desktop | Content cards (articles, quizzes, categories, facts), search inputs, filter bars |
| **3. Smoked Glass** | `.glass-smoked` | Deep translucent navy (`80%` light / `86%` dark), bright light text, crisp edge highlight, `blur(20px)` | Confirmation modals, high-contrast spotlight chips, dark theme floating panels |
| **4. Crystal Glass** | `.glass-crystal` | Subtle directional specular gradient, brightest rim reflection, `blur(22px)` | Hero showcase container, central 3D knowledge sphere, featured highlight card |

> **Anti-Slop Rule:** Never apply maximum transparency everywhere. Article body reading columns and active quiz question stems sit on **high-opacity frosted or solid surface layers** so students never struggle to read long-form text.

---

## 4. Document Index (`docs/phase-3/`)

| # | Document | Scope |
| --- | --- | --- |
| 1 | [DESIGN_SYSTEM_OVERVIEW.md](file:///C:/KnowSphere/docs/phase-3/DESIGN_SYSTEM_OVERVIEW.md) | Vision, brand/logo identity, glass material tiers |
| 2 | [COLOR_SYSTEM.md](file:///C:/KnowSphere/docs/phase-3/COLOR_SYSTEM.md) | Light Liquid Glass & Dark Smoked Glass palettes, scales, contrast |
| 3 | [TYPOGRAPHY_SYSTEM.md](file:///C:/KnowSphere/docs/phase-3/TYPOGRAPHY_SYSTEM.md) | Inter + Poppins scale, mobile tuning, weights, line heights |
| 4 | [SPACING_AND_LAYOUT.md](file:///C:/KnowSphere/docs/phase-3/SPACING_AND_LAYOUT.md) | 4px spacing scale, grid, radii, elevation, glass blur rules |
| 5 | [COMPONENT_SPECIFICATIONS.md](file:///C:/KnowSphere/docs/phase-3/COMPONENT_SPECIFICATIONS.md) | Full specs for nav, buttons, cards, content, forms, feedback |
| 6 | [NAVIGATION_DESIGN.md](file:///C:/KnowSphere/docs/phase-3/NAVIGATION_DESIGN.md) | Desktop floating glass bar, dropdowns, mobile glass drawer |
| 7 | [PAGE_WIREFRAMES.md](file:///C:/KnowSphere/docs/phase-3/PAGE_WIREFRAMES.md) | Low-fidelity wireframes for all 11 core screens (A–K) |
| 8 | [INTERACTION_GUIDELINES.md](file:///C:/KnowSphere/docs/phase-3/INTERACTION_GUIDELINES.md) | 3D motion, easing, scroll choreography, tech library evaluation |
| 9 | [RESPONSIVE_DESIGN.md](file:///C:/KnowSphere/docs/phase-3/RESPONSIVE_DESIGN.md) | 4 breakpoints, mobile glass/3D simplification, touch rules |
| 10 | [ACCESSIBILITY_GUIDELINES.md](file:///C:/KnowSphere/docs/phase-3/ACCESSIBILITY_GUIDELINES.md) | WCAG 2.2 AA rules, contrast, keyboard, focus, reduced motion |
| 11 | [PHASE_3_COMPLETION_REPORT.md](file:///C:/KnowSphere/docs/phase-3/PHASE_3_COMPLETION_REPORT.md) | Verification checklist, lint/build output, modified files |

---

## 5. Isolated Interactive Preview

An isolated preview route is implemented at **`/design-system`** ([DesignSystemPreview.jsx](file:///C:/KnowSphere/frontend/src/preview/DesignSystemPreview.jsx)) — leaving the Phase 2 setup/health-check screen intact at `/` — demonstrating Clear/Frosted/Smoked/Crystal glass, 3D hero sphere, tilt category cards, buttons, interactive search, glass modal, theme switching, alerts, progress bar, and skeletons.
