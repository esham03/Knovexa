import { Link, useLocation } from 'react-router-dom'
import { ROUTES } from '../../config/navigation'
import { cn } from '../../utils/cn'
import { BrandLogo } from '../common/BrandLogo'
import { ThemeToggle } from './ThemeToggle'

export function PublicNavbar() {
  const { pathname } = useLocation()
  const isDarkGlass = pathname === ROUTES.HOME

  return (
    <header
      className={cn(
        'w-full rounded-none border-x-0 border-t-0 transition-colors duration-200',
        isDarkGlass
          ? 'fixed top-0 left-0 right-0 z-40 border-b border-white/[0.12] bg-[#080d16]/35 shadow-[0_10px_36px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-2xl backdrop-saturate-150'
          : 'glass-clear sticky top-0 z-40',
      )}
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto grid h-[68px] w-full max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-6 lg:px-10"
      >
        <Link to={ROUTES.HOME} aria-label="KnowSphere home" className="shrink-0 justify-self-start">
          <BrandLogo inverted={isDarkGlass} />
        </Link>

        <p
          className={cn(
            'truncate text-center font-heading text-xs font-medium tracking-[0.08em] sm:text-sm',
            isDarkGlass ? 'text-amber-200/90' : 'text-[var(--ks-text-secondary)]',
          )}
        >
          Learn Something New Every Day.
        </p>

        <div className="flex shrink-0 items-center justify-self-end">
          <ThemeToggle compact tone={isDarkGlass ? 'dark' : 'auto'} />
        </div>
      </nav>
    </header>
  )
}
