import { cn } from '../../utils/cn'

export function Skeleton({ className = '', rounded = 'rounded-xl', ...props }) {
  return (
    <div
      aria-hidden="true"
      className={cn('ks-shimmer h-4 w-full', rounded, className)}
      {...props}
    />
  )
}
