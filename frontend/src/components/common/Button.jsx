import { Loader2 } from 'lucide-react'
import { motion } from 'motion/react'
import { cn } from '../../utils/cn'

const VARIANTS = {
  primary: 'bg-primary text-white hover:bg-primary-hover shadow-sm',
  accent: 'bg-accent text-[#0B3048] hover:bg-accent-hover hover:text-[#0B3048] shadow-sm',
  secondary: 'glass-frosted text-[var(--ks-text)] hover:bg-primary-soft',
  outline:
    'border border-[var(--ks-border)] bg-transparent text-[var(--ks-text)] hover:bg-secondary/10',
  ghost: 'bg-transparent text-secondary hover:bg-secondary/12',
  danger: 'bg-error text-white hover:bg-[#b91c1c] shadow-sm',
}

const SIZES = {
  sm: 'h-9 px-3.5 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
}

export function Button({
  type = 'button',
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className = '',
  children,
  ...props
}) {
  const isDisabled = disabled || isLoading

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      whileTap={isDisabled ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.12 }}
      className={cn(
        'inline-flex min-w-[44px] cursor-pointer items-center justify-center gap-2 rounded-[10px] font-semibold transition-colors duration-150',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className,
      )}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : LeftIcon ? (
        <LeftIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : null}
      <span>{children}</span>
      {!isLoading && RightIcon ? (
        <RightIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : null}
    </motion.button>
  )
}
