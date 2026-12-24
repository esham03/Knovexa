import { cn } from '../../utils/cn'

const VARIANT_CLASSES = {
  clear: 'glass-clear',
  frosted: 'glass-frosted',
  smoked: 'glass-smoked',
  crystal: 'glass-crystal',
}

export function GlassPanel({
  as: Component = 'section',
  variant = 'frosted',
  className = '',
  children,
  ...props
}) {
  return (
    <Component
      className={cn(
        'rounded-[24px] p-6 sm:p-8',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.frosted,
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  )
}
