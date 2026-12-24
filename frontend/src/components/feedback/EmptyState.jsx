import { Inbox } from 'lucide-react'
import { cn } from '../../utils/cn'

export function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  titleAs: TitleTag = 'h3',
  description = 'Check back soon or try adjusting your filters.',
  action = null,
  className = '',
}) {
  return (
    <div
      className={cn(
        'glass-frosted flex flex-col items-center justify-center rounded-2xl px-6 py-12 text-center',
        className,
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <TitleTag className="font-heading mt-4 text-lg font-semibold text-[var(--ks-text)]">
        {title}
      </TitleTag>
      <p className="mt-1.5 max-w-md text-sm text-[var(--ks-text-secondary)]">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
