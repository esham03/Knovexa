import { ArrowUp } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { ROUTES } from '../../config/navigation'
import { useTheme } from '../../hooks'
import { cn } from '../../utils/cn'
import { BrandLogo } from '../common/BrandLogo'

export function Footer() {
  const { pathname } = useLocation()
  const { isDark } = useTheme()
  const isHome = pathname === ROUTES.HOME
  const useDarkGlass = isHome && isDark

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer
      className={cn(
        'w-full rounded-none border-x-0 border-b-0 transition-colors duration-200',
        useDarkGlass
          ? 'relative z-30 border-t border-white/[0.14] bg-white/[0.03] text-stone-200 shadow-[0_-8px_32px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-md backdrop-saturate-150'
          : isHome
            ? 'relative z-30 border-t border-[#0b3048]/24 bg-[#e6f7ef]/45 text-[#072031] shadow-[0_-10px_28px_rgba(11,48,72,0.12),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-md'
            : 'glass-clear mt-16 border-t border-[#0b3048]/18',
      )}
    >
      <div className="mx-auto flex w-full max-w-[1560px] flex-col items-start justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center sm:px-6 lg:px-10">
        <div className="space-y-1.5">
          <BrandLogo showTagline inverted={useDarkGlass} />
          <p
            className={cn(
              'text-xs leading-relaxed',
              useDarkGlass ? 'text-stone-300/85' : 'text-[var(--ks-text-secondary)]',
            )}
          >
            Free General Knowledge learning platform for students, exam aspirants, and curious minds.
          </p>
          <p
            className={cn(
              'text-[11px]',
              useDarkGlass ? 'text-stone-400' : 'text-[var(--ks-text-muted)]',
            )}
          >
            © 2026 KnowSphere.
          </p>
        </div>

        <button
          type="button"
          onClick={handleBackToTop}
          className={cn(
            'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition',
            useDarkGlass
              ? 'border-white/18 bg-white/10 text-stone-100 hover:bg-white/20'
              : 'border-[#0b3048]/15 bg-white/60 text-[var(--ks-text)] hover:bg-white/90',
          )}
        >
          <span>Back to top</span>
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </footer>
  )
}
