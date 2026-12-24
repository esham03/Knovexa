import { cn } from '../../utils/cn'

export function Tabs({ items = [], activeKey, onChange, ariaLabel = 'Tabs', className = '' }) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'glass-clear inline-flex max-w-full gap-1 overflow-x-auto rounded-full p-1',
        className,
      )}
    >
      {items.map((item) => {
        const isActive = item.key === activeKey
        return (
          <button
            key={item.key}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange?.(item.key)}
            className={cn(
              'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-150',
              isActive
                ? 'bg-primary text-white shadow-sm'
                : 'text-[var(--ks-text-secondary)] hover:bg-secondary/12',
            )}
          >
            {item.icon && <item.icon className="h-4 w-4" aria-hidden="true" />}
            <span>{item.label}</span>
          </button>
        )
      })}
    </div>
  )
}
