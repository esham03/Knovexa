import { cn } from '../../utils/cn'

export function BrandLogo({ showTagline = false, compact = false, className = '' }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg
        width={compact ? 28 : 34}
        height={compact ? 28 : 34}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="36" height="36" rx="10" fill="#0B3048" />
        <circle cx="18" cy="18" r="8.5" stroke="#F2F0E9" strokeOpacity="0.92" strokeWidth="1.6" />
        <ellipse
          cx="18"
          cy="18"
          rx="13"
          ry="5.2"
          transform="rotate(-24 18 18)"
          stroke="#2A7BA3"
          strokeWidth="1.6"
        />
        <circle cx="27.2" cy="13.8" r="2.6" fill="#B9F12F" />
      </svg>
      <span className="leading-tight">
        <span className="font-heading block text-base font-bold tracking-tight text-[var(--ks-text)]">
          KnowSphere
        </span>
        {showTagline && (
          <span className="block text-[11px] text-[var(--ks-text-muted)]">
            Learn Something New Every Day.
          </span>
        )}
      </span>
    </span>
  )
}
