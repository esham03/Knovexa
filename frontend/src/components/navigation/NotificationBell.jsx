import { Bell, CheckCheck } from 'lucide-react'
import { useNotifications } from '../../hooks'
import { cn } from '../../utils/cn'
import { Dropdown } from '../common/Dropdown'
import { LoadingSpinner } from '../feedback/LoadingSpinner'

export function NotificationBell({ tone = 'auto', className = '' }) {
  const { notifications, unreadCount, isLoading, markAsRead, markAllAsRead } =
    useNotifications()

  return (
    <Dropdown
      align="right"
      panelRole="dialog"
      panelAriaLabel="Notifications"
      className={className}
      menuClassName="w-80 max-w-[calc(100vw-2rem)] p-0 overflow-hidden"
      trigger={({ open, toggle }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
          className={cn(
            'relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition',
            tone === 'dark'
              ? 'border border-white/20 bg-white/10 text-white hover:bg-white/20'
              : 'glass-clear text-[var(--ks-text)] hover:bg-secondary/12',
          )}
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-[#172033]">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      )}
    >
      <div className="flex items-center justify-between border-b border-[var(--ks-border)] px-4 py-3">
        <span className="text-sm font-semibold text-[var(--ks-text)]">Notifications</span>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllAsRead}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-secondary hover:underline"
          >
            <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Mark all read
          </button>
        )}
      </div>

      <div className="max-h-72 overflow-y-auto p-2">
        {isLoading ? (
          <LoadingSpinner label="Loading updates..." className="py-6" />
        ) : notifications.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <Bell className="mx-auto h-6 w-6 text-[var(--ks-text-muted)]" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-[var(--ks-text)]">All caught up</p>
            <p className="mt-1 text-xs text-[var(--ks-text-muted)]">
              Live updates will appear here once real-time delivery is connected.
            </p>
          </div>
        ) : (
          <ul className="space-y-1">
            {notifications.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => markAsRead(item.id)}
                  className={cn(
                    'w-full cursor-pointer rounded-xl px-3 py-2.5 text-left transition',
                    item.read
                      ? 'text-[var(--ks-text-secondary)] hover:bg-secondary/10'
                      : 'bg-primary-soft/70 text-[var(--ks-text)] hover:bg-primary-soft',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold">{item.title}</span>
                    {!item.read && (
                      <span
                        aria-label="Unread"
                        className="h-2 w-2 shrink-0 rounded-full bg-accent"
                      />
                    )}
                  </div>
                  {item.message && (
                    <p className="mt-0.5 line-clamp-2 text-xs text-[var(--ks-text-secondary)]">
                      {item.message}
                    </p>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Dropdown>
  )
}
