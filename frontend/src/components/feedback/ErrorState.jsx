import { AlertTriangle, RotateCcw } from 'lucide-react'
import { cn } from '../../utils/cn'
import { Button } from '../common/Button'

export function ErrorState({
  title = 'Something went wrong',
  message = 'Unable to load this section right now. Please try again.',
  onRetry,
  className = '',
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-error/25 bg-error-soft/75 px-6 py-10 text-center text-[#7f1d1d]',
        className,
      )}
    >
      <AlertTriangle className="h-7 w-7 text-error" aria-hidden="true" />
      <h3 className="font-heading mt-3 text-lg font-semibold">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm">{message}</p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          leftIcon={RotateCcw}
          onClick={onRetry}
          className="mt-5 border-[#7f1d1d]/30 text-[#7f1d1d] hover:bg-error/10"
        >
          Try Again
        </Button>
      )}
    </div>
  )
}
