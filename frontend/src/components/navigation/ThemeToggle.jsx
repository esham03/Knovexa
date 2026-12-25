import { useTheme } from '../../hooks'
import { cn } from '../../utils/cn'

/**
 * Interactive Solar Eclipse Light/Dark theme toggle switch.
 * Clicking smoothly slides the eclipse shadow across the radiant sun.
 */
export function ThemeToggle({ className = '' }) {
  const { isDark, setThemeMode } = useTheme()

  const handleToggle = () => {
    setThemeMode(isDark ? 'light' : 'dark')
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'group relative inline-flex h-10 w-[76px] shrink-0 cursor-pointer items-center overflow-hidden rounded-full border-2 p-0.5 transition-all duration-500 focus-visible:outline-2 focus-visible:outline-offset-2',
        isDark
          ? 'border-[#f2f4f1]/28 shadow-[inset_0_2px_8px_rgba(0,0,0,0.85),0_0_16px_rgba(255,201,40,0.18)] focus-visible:outline-[#ffc928]'
          : 'border-[#1a3b6e]/25 shadow-[inset_0_2px_6px_rgba(26,59,110,0.28),0_2px_10px_rgba(26,59,110,0.12)] focus-visible:outline-[#1a3b6e]',
        className,
      )}
      style={{
        background: isDark
          ? 'linear-gradient(135deg, #0b0f1a 0%, #1d2233 52%, #4a3520 100%)'
          : 'linear-gradient(135deg, #6ba9f0 0%, #9ac6f7 55%, #f5c6a8 100%)',
      }}
    >
      {/* Subtle diagonal rays / starlight backdrop */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: isDark ? 1 : 0,
          backgroundImage:
            'radial-gradient(circle at 18% 30%, rgba(255,255,255,0.85) 1px, transparent 1.6px), radial-gradient(circle at 30% 72%, rgba(255,235,180,0.7) 1px, transparent 1.6px), radial-gradient(circle at 82% 28%, rgba(255,255,255,0.75) 1px, transparent 1.5px), radial-gradient(circle at 74% 70%, rgba(255,220,150,0.6) 0.9px, transparent 1.4px)',
        }}
      />

      {/* Radiant sun corona glow — symmetric left (Light) / right (Dark) */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute h-7 w-7 rounded-full transition-all duration-500 ease-out',
          isDark
            ? 'left-[38px] bg-[#fff4c2] shadow-[0_0_14px_4px_rgba(255,201,40,0.85),0_0_3px_1px_#ffffff]'
            : 'left-[6px] bg-gradient-to-br from-[#fff5cc] via-[#ffd059] to-[#f59e0b] shadow-[0_0_14px_3px_rgba(255,208,89,0.7)]',
        )}
      />

      {/* Sliding eclipse moon disc docked cleanly on the right edge in Dark Mode */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute h-[28px] w-[28px] rounded-full transition-all duration-500 ease-[cubic-bezier(0.34,1.25,0.64,1)]',
          isDark
            ? 'left-[43px] scale-100 bg-[#0d1016] shadow-[inset_2px_0_5px_rgba(255,220,140,0.28)]'
            : 'left-[-30px] scale-75 bg-[#0d1016]/0',
        )}
      />

      {/* Bright diamond flare spark on eclipse left rim */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute left-[38px] top-[7px] h-1.5 w-1.5 rounded-full bg-white transition-all duration-500',
          isDark
            ? 'scale-100 opacity-95 shadow-[0_0_8px_2px_#ffffff,0_0_14px_4px_rgba(255,201,40,0.75)]'
            : 'scale-0 opacity-0',
        )}
      />
    </button>
  )
}
