import { useId, useState } from 'react'
import { cn } from '../../utils/cn'

export function Tooltip({ content, position = 'top', children, className = '' }) {
  const [visible, setVisible] = useState(false)
  const tooltipId = useId()

  const posClass =
    position === 'bottom'
      ? 'top-full mt-2 left-1/2 -translate-x-1/2'
      : 'bottom-full mb-2 left-1/2 -translate-x-1/2'

  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      <span aria-describedby={visible ? tooltipId : undefined}>{children}</span>
      {visible && content && (
        <span
          id={tooltipId}
          role="tooltip"
          className={cn(
            'glass-smoked pointer-events-none absolute z-50 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium text-white',
            posClass,
          )}
        >
          {content}
        </span>
      )}
    </span>
  )
}
