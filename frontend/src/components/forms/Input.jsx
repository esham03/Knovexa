import { AlertCircle, Eye, EyeOff } from 'lucide-react'
import { forwardRef, useId, useState } from 'react'
import { cn } from '../../utils/cn'

export const Input = forwardRef(function Input(
  {
    label,
    type = 'text',
    error,
    helperText,
    id: providedId,
    className = '',
    containerClassName = '',
    ...props
  },
  ref,
) {
  const autoId = useId()
  const inputId = providedId || autoId
  const messageId = `${inputId}-message`
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type

  return (
    <div className={cn('space-y-1.5', containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[var(--ks-text)]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          type={resolvedType}
          aria-invalid={Boolean(error)}
          aria-describedby={error || helperText ? messageId : undefined}
          className={cn(
            'h-11 w-full rounded-[10px] border bg-[var(--ks-surface)] px-3.5 text-sm text-[var(--ks-text)] placeholder:text-[var(--ks-text-muted)] transition-colors duration-150',
            error
              ? 'border-error focus-visible:outline-error'
              : 'border-[var(--ks-border)] focus:border-secondary',
            isPassword && 'pr-11',
            'disabled:cursor-not-allowed disabled:opacity-60',
            className,
          )}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[var(--ks-text-muted)] hover:text-[var(--ks-text)]"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      {error ? (
        <p
          id={messageId}
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-error"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={messageId} className="text-xs text-[var(--ks-text-muted)]">
          {helperText}
        </p>
      ) : null}
    </div>
  )
})
