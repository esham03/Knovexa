import { ArrowUp, Eye } from 'lucide-react'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ROUTES } from '../../config/navigation'
import { useTheme } from '../../hooks'
import { cn } from '../../utils/cn'
import { BrandLogo } from '../common/BrandLogo'

function getOrIncrementLocalVisitCount() {
  if (typeof window === 'undefined') return 1
  try {
    const countKey = 'knovexa_visit_count_v1'
    const sessionKey = 'knovexa_visit_counted_session_v1'
    let count = Number(window.localStorage.getItem(countKey) || '0')
    if (!Number.isFinite(count) || count < 0) count = 0
    if (!window.sessionStorage.getItem(sessionKey)) {
      count += 1
      window.localStorage.setItem(countKey, String(count))
      window.sessionStorage.setItem(sessionKey, '1')
    }
    return Math.max(1, count)
  } catch {
    return 1
  }
}

export function Footer() {
  const { pathname } = useLocation()
  const { isDark } = useTheme()
  const isHome = pathname === ROUTES.HOME
  const useDarkGlass = isHome && isDark
  const [visitCount] = useState(() => getOrIncrementLocalVisitCount())

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer
      className={cn(
        'relative z-30 w-full px-2 pb-2 pt-1.5 sm:px-3',
        isHome
          ? isDark
            ? 'bg-[#121316]'
            : 'bg-[#dcebfa]'
          : 'mt-12',
      )}
    >
      <div
        className={cn(
          'grid w-full grid-cols-1 items-center gap-2 rounded-2xl border-[1.5px] px-4 py-2 transition-colors duration-200 sm:px-5 sm:py-2.5 md:grid-cols-[1fr_auto_1fr]',
          useDarkGlass
            ? 'border-[#f2f4f1]/45 bg-[#121316]/58 text-[#f2f4f1] shadow-[0_8px_32px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(242,244,241,0.28)] backdrop-blur-md backdrop-saturate-150'
            : isHome
              ? 'border-[#1a3b6e]/45 bg-[#dcebfa]/68 text-[#13294b] shadow-[0_10px_30px_rgba(26,59,110,0.14),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-md'
              : 'glass-clear border-[var(--ks-border)] text-[var(--ks-text)]',
        )}
      >
        {/* Left: Brand logo + supporting line */}
        <div className="flex flex-col items-start gap-0.5 leading-tight md:justify-self-start">
          <BrandLogo compact inverted={useDarkGlass} />
          <p
            className={cn(
              'text-[11px] font-semibold tracking-[0.04em]',
              useDarkGlass ? 'text-[#ffc928]' : 'text-[#1a3b6e]',
            )}
          >
            Knowledge. Innovation. Intelligence.
          </p>
        </div>

        {/* Center: Copyright and developer credit */}
        <div className="text-left leading-tight md:justify-self-center md:text-center">
          <p
            className={cn(
              'text-xs font-semibold',
              useDarkGlass ? 'text-[#f2f4f1]' : 'text-[#13294b]',
            )}
          >
            © 2026 KNOVEXA. All rights reserved.
          </p>
          <p
            className={cn(
              'text-[11px] font-medium',
              useDarkGlass ? 'text-[#d4d7d2]/85' : 'text-[#2c476e]',
            )}
          >
            Designed &amp; Developed by Esham Chari
          </p>
        </div>

        {/* Right: Local visitor counter + Back to top */}
        <div className="flex flex-wrap items-center justify-between gap-2 md:justify-end md:justify-self-end">
          <div
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border-[1.5px] px-3 py-1 text-xs font-semibold',
              useDarkGlass
                ? 'border-[#f2f4f1]/35 bg-[#191b1f]/85 text-[#f2f4f1]'
                : 'border-[#1a3b6e]/35 bg-white/75 text-[#13294b]',
            )}
            title="Visits recorded locally in this browser"
          >
            <Eye
              className={cn('h-3.5 w-3.5', useDarkGlass ? 'text-[#ffc928]' : 'text-[#3b7dd8]')}
              aria-hidden="true"
            />
            <span>Visitors: {visitCount.toLocaleString()}</span>
          </div>
          <button
            type="button"
            onClick={handleBackToTop}
            className={cn(
              'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] px-3 py-1 text-xs font-semibold transition',
              useDarkGlass
                ? 'border-[#f2f4f1]/35 bg-white/10 text-[#f2f4f1] hover:bg-white/20'
                : 'border-[#1a3b6e]/35 bg-white/75 text-[#13294b] hover:bg-white/95',
            )}
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  )
}
