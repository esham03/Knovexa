import { cn } from '../../utils/cn'

export function ProgressBar({ value = 0, max = 100, label = 'Progress', showValue = false, className = '' }) {
  const safeMax = max > 0 ? max : 100
  const pct = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)))

  return (
    <div className={cn('space-y-1.5', className)}>
      {(showValue || label) && (
        <div className="flex items-center justify-between text-xs font-medium text-[var(--ks-text-secondary)]">
          <span>{label}</span>
          {showValue && <span className="tabular-nums">{pct}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 w-full overflow-hidden rounded-full bg-secondary/15"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary via-secondary to-accent transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
