import { Link } from 'react-router-dom'
import { ROUTES } from '../../config/navigation'
import { BrandLogo } from '../common/BrandLogo'

export function Footer() {
  return (
    <footer className="mx-auto mt-16 max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
      <div className="glass-frosted rounded-3xl px-6 py-8 sm:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo showTagline />
            <p className="text-xs leading-relaxed text-[var(--ks-text-muted)]">
              Free General Knowledge learning platform for students, exam aspirants,
              and curious minds.
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <p className="font-heading text-xs font-semibold uppercase tracking-wider text-secondary">
              Explore
            </p>
            <ul className="space-y-1.5 text-[var(--ks-text-secondary)]">
              <li><Link to={ROUTES.CATEGORIES} className="hover:text-secondary">Categories</Link></li>
              <li><Link to={ROUTES.ARTICLES} className="hover:text-secondary">Articles</Link></li>
              <li><Link to={ROUTES.FACTS} className="hover:text-secondary">Interesting Facts</Link></li>
              <li><Link to={ROUTES.QUIZZES} className="hover:text-secondary">Quizzes</Link></li>
            </ul>
          </div>

          <div className="space-y-2 text-sm">
            <p className="font-heading text-xs font-semibold uppercase tracking-wider text-secondary">
              Learning
            </p>
            <ul className="space-y-1.5 text-[var(--ks-text-secondary)]">
              <li><Link to={ROUTES.CURRENT_AFFAIRS} className="hover:text-secondary">Current Affairs</Link></li>
              <li><Link to={ROUTES.DASHBOARD} className="hover:text-secondary">Student Dashboard</Link></li>
              <li><Link to={ROUTES.BOOKMARKS} className="hover:text-secondary">Bookmarks</Link></li>
              <li><Link to={ROUTES.QUIZ_HISTORY} className="hover:text-secondary">Quiz History</Link></li>
            </ul>
          </div>

          <div className="space-y-2 text-sm">
            <p className="font-heading text-xs font-semibold uppercase tracking-wider text-secondary">
              Trust & Info
            </p>
            <ul className="space-y-1.5 text-[var(--ks-text-secondary)]">
              <li><Link to={ROUTES.ABOUT} className="hover:text-secondary">About KnowSphere</Link></li>
              <li><Link to={ROUTES.EDITORIAL_POLICY} className="hover:text-secondary">Editorial Policy</Link></li>
              <li><Link to={ROUTES.SOURCES} className="hover:text-secondary">Trusted Sources</Link></li>
              <li><Link to={ROUTES.PRIVACY} className="hover:text-secondary">Privacy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ks-border)] pt-5 text-xs text-[var(--ks-text-muted)]">
          <span>© 2026 KnowSphere.</span>
          <span>Learn Something New Every Day.</span>
        </div>
      </div>
    </footer>
  )
}
