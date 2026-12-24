# KnowSphere — Responsive Design Specification

**Document ID:** `KS-P3-009`  
**Phase:** Phase 3 — Complete UI/UX Design System  
**Last Updated:** 2026-12-24  

---

## 1. Breakpoint System

| Tier | Width Range | Tailwind Prefix | Container Padding | Primary Layout Strategy |
| --- | --- | --- | --- | --- |
| **Mobile** | `320px–767px` | default / `sm:` (`640px`) | `16px` (`px-4`) | Single-column stacking, compact top bar + drawer, bottom-sheet quiz palette |
| **Tablet** | `768px–1023px` | `md:` | `24px` (`sm:px-6`) | 2-column grids for cards/KPIs, comfortable hero stacking, collapsible filters |
| **Desktop** | `1024px–1439px` | `lg:` / `xl:` (`1280px`) | `32px` (`lg:px-8`) | Full floating glass navbar, 3-col content / 4-col categories, side rails (TOC, quiz palette) |
| **Large Desktop** | `1440px+` | `2xl:` (`1536px`) | `32px` (centered `max-w-7xl`) | Balanced whitespace around `1280px` content shell; ambient radial canvas fills viewport edge-to-edge |

---

## 2. Mobile Simplification Rules (Glass & 3D Performance)

To preserve **smooth 60 FPS scrolling and battery life** on phones:

1. **Reduced Backdrop Blur:** CSS automatically scales glass blur from `14px–22px` (desktop) down to **`10px`** on viewports `< 768px` (implemented in [globals.css](file:///C:/KnowSphere/frontend/src/styles/globals.css)).
2. **Static Cards on Touch:** Pointer-driven 3D tilt hover effects are bypassed on touch devices — tactile `:active` scale feedback (`0.98`) provides instant confirmation instead.
3. **Simplified Hero 3D Composition:** Central sphere shrinks gracefully below the hero copy, keeping ambient glow soft and removing unnecessary floating satellites that could cause horizontal overflow.
4. **Zero Parallax Hijacking:** Disable aggressive scroll-linked parallax shifts on small screens.
5. **No Horizontal Overflow:** Enforce fluid `w-full max-w-full`, clipped decorative orbs (`overflow-hidden` on hero shell), and scrollable horizontal chip rows where appropriate.

---

## 3. Touch, Typography & Image Ergonomics

- **Touch Targets:** Minimum `44×44px` interactive tap region on all mobile buttons, nav links, icon buttons, pagination links, and quiz option tiles.
- **Fluid Typography:** Display shrinks `48px → 32px`, H1 `34px → 26px`, H2 `26px → 21px`, prose stays `16px` (`line-height: 1.7`).
- **Responsive Images:** Fixed `aspect-video` (`16:9`) containers on article cards prevent layout shift (`CLS ≤ 0.1`); `object-cover` ensures clean cropping across breakpoints.
- **Quiz Options:** Full-width stacked option cards with clear spacing (`12px` gap) prevent mis-taps during timed quizzes.
