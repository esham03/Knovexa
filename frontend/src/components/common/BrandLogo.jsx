import logoImg from '../../assets/knovexa-logo.jpg'
import { cn } from '../../utils/cn'

export function BrandLogo({ showTagline = false, compact = false, inverted = false, className = '' }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <img
        src={logoImg}
        alt="KNOVEXA 3D logo"
        width={compact ? 32 : 40}
        height={compact ? 32 : 40}
        className={cn(
          'shrink-0 rounded-xl object-cover shadow-md',
          compact ? 'h-8 w-8' : 'h-10 w-10',
          inverted
            ? 'ring-1 ring-[#ffc928]/35'
            : 'ring-1 ring-[#1a3b6e]/20',
        )}
      />
      <span className="flex flex-col justify-center leading-none">
        <span
          className={cn(
            'font-heading block text-lg font-extrabold leading-none tracking-[0.06em]',
            inverted ? 'text-[#f2f4f1]' : 'text-[var(--ks-text)]',
          )}
        >
          KNOVEXA
        </span>
        {showTagline && (
          <span
            className={cn(
              'mt-1 block text-[11px] font-medium leading-none tracking-[0.03em]',
              inverted ? 'text-[#d4d7d2]/85' : 'text-[var(--ks-text-muted)]',
            )}
          >
            Ignite the Mind. Shape the Future.
          </span>
        )}
      </span>
    </span>
  )
}
