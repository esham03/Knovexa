import { Link, useLocation } from 'react-router-dom'
import { ROUTES } from '../../config/navigation'
import { cn } from '../../utils/cn'
import { BrandLogo } from '../common/BrandLogo'

export function Footer() {
  const { pathname } = useLocation()
  const isDarkGlass = pathname === ROUTES.HOME

  return (
    <footer
      className={cn(
        'w-full rounded-none border-x-0 border-b-0 transition-colors duration-200',
        isDarkGlass
          ? 'relative z-30 border-t border-white/[0.12] bg-[#080d16]/45 text-stone-200 shadow-[0_-10px_36px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl backdrop-saturate-150'
          : 'glass-frosted mt-16 border-t',
      )}
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo showTagline inverted={isDarkGlass} />
            <p
              className={cn(
                'text-xs leading-relaxed',
                isDarkGlass ? 'text-stone-300/80' : 'text-[var(--ks-text-muted)]',
              )}
            >
              Free General Knowledge learning platform for students, exam aspirants,
              and curious minds.
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <p
              className={cn(
                'font-heading text-xs font-semibold uppercase tracking-wider',
                isDarkGlass ? 'text-amber-300/90' : 'text-secondary',
              )}
            >
              Explore
            </p>
            <ul
              className={cn(
                'space-y-1.5',
                isDarkGlass ? 'text-stone-200/85' : 'text-[var(--ks-text-secondary)]',
              )}
            >
              <li><Link to={ROUTES.CATEGORIES} className={isDarkGlass ? 'hover:text-white' : 'hover:text-secondary'}>Categories</Link></li>
              <li><Link to={ROUTES.ARTICLES} className={isDarkGlass ? 'hover:text-white' : 'hover:text-secondary'}>Articles</Link></li>
              <li><Link to={ROUTES.FACTS} className={isDarkGlass ? 'hover:text-white' : 'hover:text-secondary'}>Interesting Facts</Link></li>
              <li><Link to={ROUTES.QUIZZES} className={isDarkGlass ? 'hover:text-white' : 'hover:text-secondary'}>Quizzes</Link></li>
            </ul>
          </div>

          <div className="space-y-2 text-sm">
            <p
              className={cn(
                'font-heading text-xs font-semibold uppercase tracking-wider',
                isDarkGlass ? 'text-amber-300/90' : 'text-secondary',
              )}
            >
              Learning
            </p>
            <ul
              className={cn(
                'space-y-1.5',
                isDarkGlass ? 'text-stone-200/85' : 'text-[var(--ks-text-secondary)]',
              )}
            >
              <li><Link to={ROUTES.CURRENT_AFFAIRS} className={isDarkGlass ? 'hover:text-white' : 'hover:text-secondary'}>Current Affairs</Link></li>
              <li><Link to={ROUTES.DASHBOARD} className={isDarkGlass ? 'hover:text-white' : 'hover:text-secondary'}>Student Dashboard</Link></li>
              <li><Link to={ROUTES.BOOKMARKS} className={isDarkGlass ? 'hover:text-white' : 'hover:text-secondary'}>Bookmarks</Link></li>
              <li><Link to={ROUTES.QUIZ_HISTORY} className={isDarkGlass ? 'hover:text-white' : 'hover:text-secondary'}>Quiz History</Link></li>
            </ul>
          </div>

          <div className="space-y-2 text-sm">
            <p
              className={cn(
                'font-heading text-xs font-semibold uppercase tracking-wider',
                isDarkGlass ? 'text-amber-300/90' : 'text-secondary',
              )}
            >
              Trust & Info
            </p>
            <ul
              className={cn(
                'space-y-1.5',
                isDarkGlass ? 'text-stone-200/85' : 'text-[var(--ks-text-secondary)]',
              )}
            >
              <li><Link to={ROUTES.ABOUT} className={isDarkGlass ? 'hover:text-white' : 'hover:text-secondary'}>About KnowSphere</Link></li>
              <li><Link to={ROUTES.EDITORIAL_POLICY} className={isDarkGlass ? 'hover:text-white' : 'hover:text-secondary'}>Editorial Policy</Link></li>
              <li><Link to={ROUTES.SOURCES} className={isDarkGlass ? 'hover:text-white' : 'hover:text-secondary'}>Trusted Sources</Link></li>
              <li><Link to={ROUTES.PRIVACY} className={isDarkGlass ? 'hover:text-white' : 'hover:text-secondary'}>Privacy</Link></li>
            </ul>
          </div>
        </div>

        <div
          className={cn(
            'mt-8 flex flex-wrap items-center justify-between gap-2 border-t pt-5 text-xs',
            isDarkGlass
              ? 'border-white/[0.12] text-stone-300/75'
              : 'border-[var(--ks-border)] text-[var(--ks-text-muted)]',
          )}
        >
          <span>© 2026 KnowSphere.</span>
          <span>Learn Something New Every Day.</span>
        </div>
      </div>
    </footer>
  )
}
