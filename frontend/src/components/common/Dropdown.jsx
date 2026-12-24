import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '../../utils/cn'

export function Dropdown({
  trigger,
  align = 'right',
  panelRole = 'menu',
  panelAriaLabel,
  className = '',
  menuClassName = '',
  children,
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false)
      }
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <div ref={containerRef} className={cn('relative inline-block', className)}>
      {typeof trigger === 'function'
        ? trigger({ open, toggle: () => setOpen((prev) => !prev), close })
        : (
            <div onClick={() => setOpen((prev) => !prev)}>{trigger}</div>
          )}

      <AnimatePresence>
        {open && (
          <motion.div
            role={panelRole}
            aria-label={panelAriaLabel}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'glass-frosted absolute z-40 mt-2 min-w-[210px] rounded-2xl p-2',
              align === 'left' ? 'left-0' : 'right-0',
              menuClassName,
            )}
          >
            {typeof children === 'function' ? children({ close }) : children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
