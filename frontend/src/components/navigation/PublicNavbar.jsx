import { ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { ROUTES } from '../../config/navigation'
import { useTheme } from '../../hooks'
import { cn } from '../../utils/cn'
import { BrandLogo } from '../common/BrandLogo'
import { ThemeToggle } from './ThemeToggle'

export function PublicNavbar() {
  const { pathname } = useLocation()
  const { isDark } = useTheme()
  const isHome = pathname === ROUTES.HOME
  const useDarkGlass = isHome && isDark

  return (
    <header
      className={cn(
        'z-40 w-full px-2.5 pt-3 sm:px-4',
        isHome ? 'fixed top-0 left-0 right-0' : 'sticky top-0',
      )}
    >
      <nav
        aria-label="Main navigation"
        className={cn(
          'grid h-[64px] w-full grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-2xl border px-4 transition-colors duration-200 sm:px-6 lg:px-8',
          useDarkGlass
            ? 'border-white/[0.16] bg-white/[0.04] shadow-[0_8px_32px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-md backdrop-saturate-150'
            : isHome
              ? 'border-[#0b3048]/25 bg-[#e6f7ef]/45 shadow-[0_10px_30px_rgba(11,48,72,0.14),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-md'
              : 'glass-clear border-[#0b3048]/20',
        )}
      >
        <Link to={ROUTES.HOME} aria-label="KnowSphere home" className="shrink-0 justify-self-start">
          <BrandLogo inverted={useDarkGlass} />
        </Link>

        <p
          className={cn(
            'truncate text-center font-heading text-sm font-semibold tracking-[0.04em] sm:text-base',
            useDarkGlass ? 'text-amber-200' : 'text-[#0b3048]',
          )}
        >
          Learn Something New Every Day.
        </p>

        <div className="flex shrink-0 items-center gap-2 justify-self-end">
          <Link
            to={ROUTES.DASHBOARD}
            className={cn(
              'inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition',
              useDarkGlass
                ? 'border border-amber-300/35 bg-amber-300/18 text-amber-100 hover:bg-amber-300/28'
                : 'border border-[#0b3048]/20 bg-[#0b3048] text-[#b9f12f] shadow-sm hover:bg-[#082436]',
            )}
          >
            <span className="whitespace-nowrap">Let&apos;s Learn</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
          <ThemeToggle compact tone={useDarkGlass ? 'dark' : 'auto'} />
        </div>
      </nav>
    </header>
  )
}
