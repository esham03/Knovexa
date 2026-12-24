import { FileText, FolderTree, HelpCircle, Newspaper, Shield } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Avatar } from '../components/common/Avatar'
import { Badge } from '../components/common/Badge'
import { BrandLogo } from '../components/common/BrandLogo'
import { ToastViewport } from '../components/feedback/Toast'
import { GkAmbientBackdrop } from '../components/layout/GkAmbientBackdrop'
import { NotificationBell } from '../components/navigation/NotificationBell'
import { ThemeToggle } from '../components/navigation/ThemeToggle'
import { ADMIN_NAV_ITEMS, ROUTES } from '../config/navigation'
import { useAuth } from '../hooks'
import { cn } from '../utils/cn'

const ICON_MAP = { Shield, FolderTree, FileText, HelpCircle, Newspaper }

export function AdminLayout({ children }) {
  const { user } = useAuth()

  return (
    <div className="ks-ambient-canvas relative min-h-screen text-[var(--ks-text)]">
      <GkAmbientBackdrop />
      <div className="relative z-10">
        <header className="glass-smoked sticky top-0 z-40 w-full rounded-none border-x-0 border-t-0 text-white">
          <div className="mx-auto flex h-[66px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link to={ROUTES.HOME} aria-label="KnowSphere home" className="shrink-0 text-white [&_span]:text-white">
              <BrandLogo compact />
            </Link>
            <Badge variant="accent" className="hidden whitespace-nowrap sm:inline-flex">
              Admin Shell
            </Badge>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle compact tone="dark" />
            <NotificationBell tone="dark" />
            <Avatar name={user?.full_name || 'Admin'} size="sm" />
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        <aside className="min-w-0 lg:col-span-3" aria-label="Admin navigation">
          <nav className="glass-frosted flex w-full max-w-full gap-1.5 overflow-x-auto rounded-2xl p-2 lg:flex-col">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = ICON_MAP[item.icon] || Shield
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
