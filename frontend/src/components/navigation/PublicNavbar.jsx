import { AnimatePresence, motion } from 'motion/react'
import { Menu, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { PUBLIC_NAV_ITEMS, ROUTES } from '../../config/navigation'
import { useAuth } from '../../hooks'
import { cn } from '../../utils/cn'
import { Avatar } from '../common/Avatar'
import { BrandLogo } from '../common/BrandLogo'
import { Button } from '../common/Button'
import { IconButton } from '../common/IconButton'
import { SearchInput } from '../forms/SearchInput'
import { NotificationBell } from './NotificationBell'
import { ThemeToggle } from './ThemeToggle'

export function PublicNavbar() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!drawerOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [drawerOpen])

  const handleSearch = (value) => {
    const trimmed = (value || '').trim()
    setDrawerOpen(false)
    navigate(trimmed ? `${ROUTES.SEARCH}?q=${encodeURIComponent(trimmed)}` : ROUTES.SEARCH)
  }

  return (
    <>
      <header className="glass-clear sticky top-0 z-40 w-full rounded-none border-x-0 border-t-0">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:gap-3 lg:px-8"
        >
          <Link to={ROUTES.HOME} aria-label="KnowSphere home" className="shrink-0">
            <BrandLogo />
          </Link>

          <div className="hidden items-center gap-0.5 lg:flex xl:gap-1">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'whitespace-nowrap shrink-0 rounded-full px-2.5 py-1.5 text-sm font-medium transition-colors duration-150 xl:px-3.5',
                    isActive
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-[var(--ks-text-secondary)] hover:bg-secondary/12',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <IconButton
              icon={Search}
              label="Search content"
              className="hidden sm:inline-flex"
              onClick={() => navigate(ROUTES.SEARCH)}
            />
            <ThemeToggle compact />
            <NotificationBell className="hidden sm:inline-block" />

            {isAuthenticated ? (
              <Link
                to={ROUTES.DASHBOARD}
                aria-label="Open student dashboard"
                className="hidden shrink-0 items-center gap-2 rounded-full pl-1 pr-3 py-1 transition hover:bg-secondary/12 sm:inline-flex"
              >
                <Avatar name={user?.full_name || user?.username} size="sm" />
                <span className="whitespace-nowrap text-xs font-semibold text-[var(--ks-text)]">Dashboard</span>
              </Link>
            ) : (
              <div className="hidden shrink-0 items-center gap-1.5 sm:flex xl:gap-2">
                <Link to={ROUTES.LOGIN} className="shrink-0">
                  <Button variant="ghost" size="sm" className="whitespace-nowrap px-3">
                    Log In
                  </Button>
                </Link>
                <Link to={ROUTES.REGISTER} className="shrink-0">
                  <Button variant="primary" size="sm" className="whitespace-nowrap px-3">
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              className="glass-clear inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[var(--ks-text)] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-[#0B1628]/45 backdrop-blur-sm lg:hidden"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-frosted ml-auto flex h-full w-full max-w-xs flex-col p-5"
            >
              <div className="flex items-center justify-between">
                <BrandLogo compact />
                <IconButton
                  icon={X}
                  label="Close navigation menu"
                  onClick={() => setDrawerOpen(false)}
                />
              </div>

              <SearchInput
                id="mobile-drawer-search"
                name="mobileSearch"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClear={() => setSearchQuery('')}
                onSubmit={handleSearch}
                placeholder="Search articles, quizzes..."
                className="mt-5"
              />

              <nav className="mt-5 flex flex-1 flex-col gap-1" aria-label="Mobile links">
                {PUBLIC_NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex min-h-[48px] items-center rounded-xl px-3.5 text-sm font-medium transition',
                        isActive
                          ? 'bg-primary text-white'
                          : 'text-[var(--ks-text-secondary)] hover:bg-secondary/12',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                <NavLink
                  to={ROUTES.ABOUT}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-[48px] items-center rounded-xl px-3.5 text-sm font-medium transition',
                      isActive
                        ? 'bg-primary text-white'
                        : 'text-[var(--ks-text-secondary)] hover:bg-secondary/12',
                    )
                  }
                >
                  About
                </NavLink>
                <NavLink
                  to={ROUTES.DESIGN_SYSTEM}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-[48px] items-center rounded-xl px-3.5 text-sm font-medium transition',
                      isActive
                        ? 'bg-primary text-white'
                        : 'text-[var(--ks-text-secondary)] hover:bg-secondary/12',
                    )
                  }
                >
                  Design System
                </NavLink>
              </nav>

              <div className="mt-4 flex flex-col gap-2 border-t border-[var(--ks-border)] pt-4">
                <div className="flex items-center justify-between pb-1">
                  <span className="text-xs font-medium text-[var(--ks-text-muted)]">
                    Theme & Updates
                  </span>
                  <div className="flex items-center gap-2">
                    <ThemeToggle compact />
                    <NotificationBell />
                  </div>
                </div>
                {isAuthenticated ? (
                  <Link to={ROUTES.DASHBOARD} onClick={() => setDrawerOpen(false)} className="w-full">
                    <Button className="w-full">Open Dashboard</Button>
                  </Link>
                ) : (
                  <>
                    <Link to={ROUTES.LOGIN} onClick={() => setDrawerOpen(false)} className="w-full">
                      <Button variant="outline" className="w-full">
                        Log In
                      </Button>
                    </Link>
                    <Link to={ROUTES.REGISTER} onClick={() => setDrawerOpen(false)} className="w-full">
                      <Button variant="primary" className="w-full">
                        Sign Up
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
