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
        'z-40 w-full px-2 pt-3 sm:px-3',
        isHome ? 'fixed top-0 left-0 right-0' : 'sticky top-0',
      )}
    >
      <nav
        aria-label="Main navigation"
        className={cn(
          'grid h-[64px] w-full grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-2xl border px-3.5 transition-colors duration-200 sm:px-4',
          useDarkGlass
            ? 'border-[#f2f4f1]/20 bg-[#121316]/52 shadow-[0_8px_32px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(242,244,241,0.22)] backdrop-blur-md backdrop-saturate-150'
            : isHome
              ? 'border-[#1a3b6e]/20 bg-[#dcebfa]/62 shadow-[0_10px_30px_rgba(26,59,110,0.12),inset_0_1px_1px_rgba(255,255,255,0.92)] backdrop-blur-md'
              : 'glass-clear border-[var(--ks-border)]',
        )}
      >
        <Link to={ROUTES.HOME} aria-label="KNOVEXA home" className="inline-flex shrink-0 items-center justify-self-start">
          <BrandLogo inverted={useDarkGlass} />
        </Link>

        <p
          className={cn(
            'hidden truncate text-center font-heading font-bold tracking-[0.02em] sm:block sm:text-lg lg:text-[21px]',
            useDarkGlass ? 'text-[#ffc928]' : 'text-[#13294b]',
          )}
        >
          Ignite the Mind. Shape the Future.
        </p>

        <div className="flex shrink-0 items-center gap-2.5 justify-self-end">
          <Link
            to={ROUTES.DASHBOARD}
            className={cn(
              'inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition',
              useDarkGlass
                ? 'border border-[#ffc928]/45 bg-[#ffc928] text-[#1c1d20] hover:bg-[#f5bc16]'
                : 'border border-[#1a3b6e]/20 bg-[#1a3b6e] text-[#f5b69e] shadow-sm hover:bg-[#132c52]',
            )}
          >
            <span className="whitespace-nowrap">Let&apos;s Learn</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  )
}
