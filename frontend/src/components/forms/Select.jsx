import { AlertCircle, ChevronDown } from 'lucide-react'
import { forwardRef, useId } from 'react'
import { cn } from '../../utils/cn'

export const Select = forwardRef(function Select(
  {
    label,
    options = [],
    error,
    placeholder,
    id: providedId,
    className = '',
    containerClassName = '',
    ...props
  },
  ref,
) {
  const autoId = useId()
  const selectId = providedId || autoId
  const errorId = `${selectId}-error`

  return (
    <div className={cn('space-y-1.5', containerClassName)}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-[var(--ks-text)]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'h-11 w-full appearance-none rounded-[10px] border bg-[var(--ks-surface)] pl-3.5 pr-10 text-sm text-[var(--ks-text)] transition-colors',
            error ? 'border-error' : 'border-[var(--ks-border)] focus:border-secondary',
            'disabled:cursor-not-allowed disabled:opacity-60',
            className,
          )}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ks-text-muted)]"
          aria-hidden="true"
        />
      </div>
      {error && (
        <p id={errorId} role="alert" className="flex items-center gap-1.5 text-xs font-medium text-error">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
})
