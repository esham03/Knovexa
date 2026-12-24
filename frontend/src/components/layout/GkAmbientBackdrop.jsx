/**
 * Subtle General Knowledge ambient backdrop (orbital meridians, coordinate grid,
 * and Deep Midnight Teal / Vibrant Neon Lime glows) designed to refract cleanly
 * through KnowSphere's transparent liquid glass surfaces.
 */
export function GkAmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle cartographic coordinate grid */}
      <div
        className="absolute inset-0 opacity-[0.045] [data-theme=dark]:opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Top-left Deep Midnight Teal / Teal aura */}
      <div
        className="ks-float-slow absolute -left-28 -top-24 h-[34rem] w-[34rem] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(26, 98, 132, 0.24) 0%, rgba(11, 48, 72, 0.08) 55%, transparent 75%)',
        }}
      />

      {/* Top-right Vibrant Neon Lime knowledge glow */}
      <div
        className="ks-float-delayed absolute -right-24 top-12 h-[28rem] w-[28rem] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(185, 241, 47, 0.22) 0%, rgba(185, 241, 47, 0.05) 55%, transparent 75%)',
        }}
      />

      {/* Bottom-center Midnight Teal depth glow */}
      <div
        className="absolute -bottom-40 left-1/3 h-[36rem] w-[36rem] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(11, 48, 72, 0.16) 0%, rgba(26, 98, 132, 0.06) 55%, transparent 75%)',
        }}
      />

      {/* Knowledge Sphere / Orbital Meridian Rings */}
      <svg
        viewBox="0 0 800 800"
        fill="none"
        className="absolute -right-32 top-20 h-[44rem] w-[44rem] text-[var(--ks-text)] opacity-[0.075] sm:-right-16"
      >
        <circle cx="400" cy="400" r="240" stroke="currentColor" strokeWidth="1.2" strokeDasharray="6 8" />
        <circle cx="400" cy="400" r="170" stroke="currentColor" strokeWidth="1" />
        <ellipse
          cx="400"
          cy="400"
          rx="320"
          ry="115"
          transform="rotate(-24 400 400)"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <ellipse
          cx="400"
          cy="400"
          rx="320"
          ry="115"
          transform="rotate(32 400 400)"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <circle cx="678" cy="276" r="6" fill="#B9F12F" fillOpacity="0.85" />
        <circle cx="195" cy="520" r="5" fill="#1A6284" fillOpacity="0.85" />
        <circle cx="400" cy="160" r="4" fill="#B9F12F" fillOpacity="0.7" />
      </svg>
    </div>
  )
}
