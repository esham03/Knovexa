import { Outlet, useLocation } from 'react-router-dom'
import { ToastViewport } from '../components/feedback/Toast'
import { Footer } from '../components/layout/Footer'
import { GkAmbientBackdrop } from '../components/layout/GkAmbientBackdrop'
import { PublicNavbar } from '../components/navigation/PublicNavbar'
import { ROUTES } from '../config/navigation'
import { useTheme } from '../hooks'

export function PublicLayout({ children }) {
  const { pathname } = useLocation()
  const { isDark } = useTheme()
  const isFullBleedLanding = pathname === ROUTES.HOME

  return (
    <div
      className={
        isFullBleedLanding
          ? isDark
            ? 'relative min-h-screen bg-[#080a0d] text-[var(--ks-text)]'
            : 'relative min-h-screen bg-[#dff3ea] text-[var(--ks-text)]'
          : 'ks-ambient-canvas relative min-h-screen text-[var(--ks-text)]'
      }
    >
      {!isFullBleedLanding && <GkAmbientBackdrop />}
      <div className="relative z-10 flex min-h-screen flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <PublicNavbar />
        <main
          id="main-content"
          className={
            isFullBleedLanding
              ? 'w-full flex-1 overflow-x-clip'
              : 'mx-auto w-full max-w-7xl flex-1 px-4 pb-8 pt-8 sm:px-6 sm:pb-10 sm:pt-10 lg:px-8'
          }
        >
          {children || <Outlet />}
        </main>
        <Footer />
        <ToastViewport />
      </div>
    </div>
  )
}
