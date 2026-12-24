import { cn } from '../../utils/cn'
import { Breadcrumbs } from '../navigation/Breadcrumbs'

export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbs,
  actions,
  className = '',
}) {
  return (
    <header className={cn('space-y-3', className)}>
      {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">
              {eyebrow}
            </p>
          )}
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[var(--ks-text)] sm:text-3xl">
            {title}
          </h1>
          {description && (
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--ks-text-secondary)] sm:text-base">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </header>
  )
}
