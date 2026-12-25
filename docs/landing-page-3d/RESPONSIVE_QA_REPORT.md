# KnowSphere — Landing Page Responsive QA Report

## Viewports Targeted
- Desktop: `1440 × 900` — Full 3D scene with 6 sideways-arched topic models, 4-column feature grid, 2-column About split layout.
- Laptop / Landscape Tablet: `1024 × 768` — Scaled 3D models (`0.62`), 4-column feature grid, 2-column About split layout.
- Portrait Tablet: `768 × 1024` — Reduced particle counts, 2-column feature grid, stacked About layout.
- Mobile: `390 × 844` — 4 streamlined 3D topic models (`0.44`), single-column feature cards, stacked About section, zero horizontal overflow (`overflow-x-clip`).

## Accessibility & Motion
- Respects `prefers-reduced-motion` across CSS animations, Three.js particle drift, and Motion scroll reveals (`<MotionConfig reducedMotion="user">`).
- Visible focus indicators on all clickable feature cards.
- Graceful non-WebGL fallback (`KnowledgeUniverseFallback`) for low-capability devices.
