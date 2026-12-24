import { cn } from '../../utils/cn'

const BADGE_VARIANTS = {
  primary: 'bg-primary-soft text-primary',
  secondary: 'bg-secondary-soft text-[#1e40af]',
  accent: 'bg-accent-soft text-accent-text',
  success: 'bg-success-soft text-[#14532d]',
  warning: 'bg-warning-soft text-[#92400e]',
  error: 'bg-error-soft text-[#7f1d1d]',
  info: 'bg-info-soft text-[#1e3a8a]',
  neutral: 'bg-[var(--ks-surface-subtle)] text-[var(--ks-text-secondary)]',
}

export function Badge({
  variant = 'primary',
  icon: Icon,
  className = '',
  children,
  ...props
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold leading-5',
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.primary,
        className,
      )}
      {...props}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      {children}
    </span>
  )
}
