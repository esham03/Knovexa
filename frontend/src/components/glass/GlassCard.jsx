import { cn } from '../../utils/cn'

const VARIANT_CLASSES = {
  clear: 'glass-clear',
  frosted: 'glass-frosted',
  smoked: 'glass-smoked',
  crystal: 'glass-crystal',
}

export function GlassCard({
  as: Component = 'div',
  variant = 'frosted',
  interactive = false,
  className = '',
  children,
  ...props
}) {
  return (
    <Component
      className={cn(
        'rounded-[18px] p-6 transition-all duration-200',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.frosted,
        interactive && 'hover:-translate-y-0.5 hover:shadow-[var(--ks-shadow-md)]',
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  )
}
