import { Loader2 } from 'lucide-react'
import { motion } from 'motion/react'
import { cn } from '../../utils/cn'

const VARIANTS = {
  glass: 'glass-clear text-[var(--ks-text)] hover:bg-secondary/12',
  ghost: 'bg-transparent text-[var(--ks-text-secondary)] hover:bg-secondary/12',
  primary: 'bg-primary text-white hover:bg-primary-hover',
  danger: 'bg-error-soft text-[#7f1d1d] hover:bg-error hover:text-white',
}

export function IconButton({
  icon: Icon,
  label,
  variant = 'glass',
  size = 'md',
  isLoading = false,
  disabled = false,
  className = '',
  ...props
}) {
  const sizeClass = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10 min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px]'

  return (
    <motion.button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled || isLoading}
      whileTap={disabled || isLoading ? undefined : { scale: 0.94 }}
      transition={{ duration: 0.12 }}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-150',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant] || VARIANTS.glass,
        sizeClass,
        className,
      )}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon className="h-4 w-4" aria-hidden="true" />
      )}
    </motion.button>
  )
}
