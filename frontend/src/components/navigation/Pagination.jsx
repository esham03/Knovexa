import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../utils/cn'

export function Pagination({ page = 1, totalPages = 1, onPageChange, className = '' }) {
  if (totalPages <= 1) return null

  const pages = []
  for (let i = 1; i <= totalPages; i += 1) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...')
    }
  }

  return (
    <nav aria-label="Pagination" className={cn('flex items-center justify-center gap-1.5', className)}>
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange?.(page - 1)}
        aria-label="Previous page"
        className="glass-clear inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      {pages.map((entry, idx) =>
        entry === '...' ? (
          <span key={`ellipsis-${idx}`} className="px-2 text-xs text-[var(--ks-text-muted)]">
            ...
          </span>
        ) : (
          <button
            key={entry}
            type="button"
            aria-current={entry === page ? 'page' : undefined}
            onClick={() => onPageChange?.(entry)}
            className={cn(
              'inline-flex h-10 min-w-[40px] cursor-pointer items-center justify-center rounded-xl px-2 text-sm font-semibold tabular-nums transition',
              entry === page
                ? 'bg-primary text-white shadow-sm'
                : 'glass-clear text-[var(--ks-text-secondary)] hover:bg-secondary/12',
            )}
          >
            {entry}
          </button>
        ),
      )}

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange?.(page + 1)}
        aria-label="Next page"
        className="glass-clear inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  )
}
