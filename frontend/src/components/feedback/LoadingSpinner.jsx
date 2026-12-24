import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/cn'

export function LoadingSpinner({ label = 'Loading...', fullScreen = false, className = '' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center gap-3 text-sm text-[var(--ks-text-secondary)]',
        fullScreen ? 'min-h-[60vh] px-4 py-12' : 'py-8',
        className,
      )}
    >
      <Loader2 className="h-6 w-6 animate-spin text-secondary" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
