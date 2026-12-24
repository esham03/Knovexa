import { Bookmark, ClipboardCheck, History, LayoutDashboard, User } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Avatar } from '../components/common/Avatar'
import { BrandLogo } from '../components/common/BrandLogo'
import { ToastViewport } from '../components/feedback/Toast'
import { GkAmbientBackdrop } from '../components/layout/GkAmbientBackdrop'
import { NotificationBell } from '../components/navigation/NotificationBell'
import { ThemeToggle } from '../components/navigation/ThemeToggle'
import { ROUTES, STUDENT_NAV_ITEMS } from '../config/navigation'
import { useAuth } from '../hooks'
import { cn } from '../utils/cn'

const ICON_MAP = {
  LayoutDashboard,
  Bookmark,
  History,
  User,
  ClipboardCheck,
}

export function StudentLayout({ children }) {
  const { user } = useAuth()

  return (
    <div className="ks-ambient-canvas relative min-h-screen text-[var(--ks-text)]">
      <GkAmbientBackdrop />
      <div className="relative z-10">
        <header className="glass-clear sticky top-0 z-40 w-full rounded-none border-x-0 border-t-0">
          <div className="mx-auto flex h-[66px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to={ROUTES.HOME} aria-label="KnowSphere home">
            <BrandLogo compact />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <NotificationBell />
            <Link
              to={ROUTES.DASHBOARD}
              className="inline-flex items-center gap-2 rounded-full pl-1 pr-2.5 py-1 hover:bg-secondary/12"
            >
              <Avatar name={user?.full_name || 'Student'} size="sm" />
              <span className="hidden text-xs font-semibold sm:inline">
                {user?.full_name || 'Student Preview'}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        <aside className="min-w-0 lg:col-span-3" aria-label="Student navigation">
          <nav className="glass-frosted flex w-full max-w-full gap-1.5 overflow-x-auto rounded-2xl p-2 lg:flex-col">
            {STUDENT_NAV_ITEMS.map((item) => {
              const Icon = ICON_MAP[item.icon] || LayoutDashboard
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                      isActive
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-[var(--ks-text-secondary)] hover:bg-secondary/12',
                    )
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
        </aside>

        <main id="main-content" className="min-w-0 lg:col-span-9">
          {children || <Outlet />}
        </main>
      </div>
      <ToastViewport />
      </div>
    </div>
  )
}
