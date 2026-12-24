# KnowSphere — Interaction, Motion & 3D Technology Guidelines

**Document ID:** `KS-P3-008`  
**Phase:** Phase 3 — Complete UI/UX Design System  
**Last Updated:** 2026-12-24  

---

## 1. Motion Language & Timing Tokens

Motion should feel like **optical glass gliding smoothly through still air** — refined, responsive, and never bouncy or distracting.

| Token | Value | Use Case |
| --- | --- | --- |
| `--ks-duration-fast` | `150ms` | Hover color shifts, button active press, focus rings, inline errors |
| `--ks-duration-base` | `260ms` | Card 3D tilt settle, theme switch, dropdowns, mobile drawer, tabs |
| `--ks-duration-slow` | `480ms` | Ambient canvas theme fade, hero reveal, progress fills |
| `--ease-fluid` | `cubic-bezier(0.22, 1, 0.36, 1)` | Default deceleration for drawers, reveals, tilts, modals |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Subtle tactile chip/badge pop (use sparingly!) |
| `--ease-standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | Color/opacity micro-transitions |

---

## 2. Interaction Catalog

| Element | Interaction Behavior |
| --- | --- |
| **Buttons** | Hover: `-1px` subtle lift + tone deepen (`150ms`). Active: `scale(0.98)`. Loading: inline spinning icon, button disabled to prevent double submits. |
| **Magnetic CTAs (Optional Desktop)** | Subtle `±3px` cursor pull on Hero primary CTA only; disabled on touch and reduced motion. |
| **3D Category Cards** | Pointer-tracked `rotateX/rotateY` capped at `±4.5°` + soft radial specular light sheen following cursor; smooth spring return on leave (`260ms`). |
| **Standard Article / Quiz Cards** | No tilt distortion on prose-heavy cards; instead clean `-3px` elevation lift + border glow + `1.03` image zoom inside clipped frame. |
| **Dropdowns & Search Overlay** | Click-triggered `opacity` + `translateY(-6px→0)` (`180ms`). Debounced `300ms` suggestion reveal. |
| **Mobile Glass Drawer** | Slide from right (`260ms`, fluid curve) with simultaneous scrim opacity fade. |
| **Modals / Dialogs** | Scale `0.96→1` + opacity fade (`200ms`) with blurred backdrop scrim. |
| **Quiz Progression** | Smooth cross-fade/slide between questions (`200ms`), animated slim progress bar fill (`300ms`). **No jarring animations during countdown.** |
| **Scroll Reveals** | IntersectionObserver fade-up (`opacity 0→1`, `translateY 16px→0`, `420ms`, staggered `40ms`–`60ms`). **Never hijack normal browser scrolling.** |
| **Ambient 3D Hero Sphere** | Slow CSS orbital rotations (`22s` / `28s`), gentle float (`7s`), slight pointer parallax. Paused cleanly when off-screen or under `prefers-reduced-motion`. |

---

## 3. Modern 3D & Animation Library Evaluation (Phase 4+ Recommendations)

Per Phase 3 rules, **zero extra animation/3D packages were installed automatically.** Below is the compatibility evaluation against KnowSphere's **React `19.3.1` + Vite `8.4.5`** stack:

| Library | React 19 / Bundle Fit | Recommendation | Rationale |
| --- | --- | :---: | --- |
| **CSS 3D + Custom Keyframes** *(Current)* | Native, `0 KB` overhead, 60 FPS | **Adopt as Default** | Already powers KnowSphere's liquid glass, orbital hero sphere, tilt cards, shimmer skeletons, and floats cleanly. |
| **Framer Motion (`motion`)** | Check latest `motion` v12+ React 19 support; ~30–40 KB gzipped | **Recommended (Phase 4)** | Best single library for layout animations, `AnimatePresence` modal/drawer transitions, active nav pill `layoutId`, and scroll-triggered `whileInView` reveals. |
| **GSAP** | React-agnostic, powerful timelines & ScrollTrigger; ~25–45 KB gzipped | **Defer / Avoid Overlap** | Overlaps heavily with Framer Motion for UI transitions. Only adopt if complex multi-stage scroll narratives are later requested. |
| **Three.js** | Low-level WebGL (~150+ KB gzipped) | **Conditional (Optional Hero Enhancement)** | Powerful, but heavy for initial mobile load; only consider if CSS 3D hero is later upgraded to a true refractive WebGL globe — **always lazy-loaded** with static CSS fallback. |
| **React Three Fiber (R3F) + Drei** | Verify exact peer-dependency compatibility with **React `19.3.x`** (historically lags major React releases) | **Hold / Do Not Install Yet** | Risk of peer-dep friction on bleeding-edge React 19.3 + adds heavy bundle weight. Re-evaluate only when building an interactive 3D category globe. |
| **Lenis** | Lightweight smooth-scroll library (~6 KB) | **Not Recommended for MVP** | Native CSS `scroll-behavior: smooth` respects OS accessibility, scrollbar expectations, and keyboard paging without hijacking long-form reading or quizzes. |

**Lean Final Stack Recommendation:** **CSS 3D / Glass (default) + Framer Motion (`motion`, lazy-friendly)** — zero overlap, crisp 60 FPS performance, fast initial load under `NFR-006`.

---

## 4. Performance & Fallback Guardrails

- Animate **only GPU-composited properties** (`transform`, `opacity`) — avoid animating `width`, `height`, `top`, `left`, or `backdrop-filter`.
- Cap continuous decorative loops strictly to the Hero section; pause or simplify off-screen / low-power views.
- Provide static high-contrast CSS fallbacks wherever `backdrop-filter` or WebGL is unsupported.
- Globally disable looping floats, orbits, shimmers, and excessive transitions inside `@media (prefers-reduced-motion: reduce)`.
