import { Outlet } from 'react-router-dom'
import { ToastViewport } from '../components/feedback/Toast'
import { Footer } from '../components/layout/Footer'
import { GkAmbientBackdrop } from '../components/layout/GkAmbientBackdrop'
import { PublicNavbar } from '../components/navigation/PublicNavbar'

export function PublicLayout({ children }) {
  return (
    <div className="ks-ambient-canvas relative min-h-screen text-[var(--ks-text)]">
      <GkAmbientBackdrop />
      <div className="relative z-10">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <PublicNavbar />
        <main
          id="main-content"
          className="mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-6 sm:pb-10 sm:pt-10 lg:px-8"
        >
          {children || <Outlet />}
        </main>
        <Footer />
        <ToastViewport />
      </div>
    </div>
  )
}
