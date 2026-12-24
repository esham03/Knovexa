import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from '../../hooks'
import { Dropdown } from '../common/Dropdown'
import { cn } from '../../utils/cn'

const OPTIONS = [
  { key: 'light', label: 'Liquid Light', icon: Sun },
  { key: 'dark', label: 'Smoked Dark', icon: Moon },
  { key: 'system', label: 'System', icon: Monitor },
]

export function ThemeToggle({ compact = false, tone = 'auto', className = '' }) {
  const { mode, isDark, setThemeMode } = useTheme()
  const ActiveIcon = mode === 'system' ? Monitor : isDark ? Moon : Sun
  const isDarkSurface = tone === 'dark'

  return (
    <Dropdown
      align="right"
      className={className}
      trigger={({ open, toggle }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label="Change theme"
          className={cn(
            'inline-flex h-10 min-w-[40px] cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-xs font-semibold transition',
            isDarkSurface
              ? 'border border-white/20 bg-white/10 text-white hover:bg-white/20'
              : 'glass-clear text-[var(--ks-text)] hover:bg-secondary/12',
            compact && 'w-10 px-0',
          )}
        >
          <ActiveIcon
            className={cn(
              'h-4 w-4',
              isDark || isDarkSurface ? 'text-accent' : 'text-primary',
            )}
            aria-hidden="true"
          />
          {!compact && <span className="hidden sm:inline capitalize">{mode}</span>}
        </button>
      )}
    >
      {({ close }) => (
        <div className="space-y-1">
          {OPTIONS.map((option) => {
            const Icon = option.icon
            const selected = mode === option.key
            return (
              <button
                key={option.key}
                role="menuitemradio"
                aria-checked={selected}
                type="button"
                onClick={() => {
                  setThemeMode(option.key)
                  close()
                }}
                className={cn(
                  'flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition',
                  selected
                    ? 'bg-primary text-white font-semibold'
                    : 'text-[var(--ks-text-secondary)] hover:bg-secondary/12',
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{option.label}</span>
              </button>
            )
          })}
        </div>
      )}
    </Dropdown>
  )
}
