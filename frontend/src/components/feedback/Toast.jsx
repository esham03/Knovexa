import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useToast } from '../../hooks'
import { cn } from '../../utils/cn'

const VARIANT_META = {
  success: { icon: CheckCircle2, color: 'text-emerald-300' },
  error: { icon: AlertCircle, color: 'text-red-300' },
  warning: { icon: AlertCircle, color: 'text-amber-300' },
  info: { icon: Info, color: 'text-sky-300' },
}

export function ToastViewport() {
  const { toasts, dismissToast } = useToast()

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2.5 sm:bottom-auto sm:left-auto sm:right-4 sm:top-24 sm:translate-x-0"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const meta = VARIANT_META[toast.variant] || VARIANT_META.info
          const Icon = meta.icon
          return (
            <motion.div
              key={toast.id}
              role={toast.variant === 'error' ? 'alert' : 'status'}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="glass-smoked pointer-events-auto flex items-start gap-3 rounded-2xl p-4 text-white"
            >
              <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', meta.color)} aria-hidden="true" />
              <div className="min-w-0 flex-1 text-sm">
                {toast.title && <p className="font-semibold">{toast.title}</p>}
                {toast.message && <p className="mt-0.5 text-xs text-slate-300">{toast.message}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
