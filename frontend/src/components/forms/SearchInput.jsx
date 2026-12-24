import { Search, X } from 'lucide-react'
import { useId } from 'react'
import { cn } from '../../utils/cn'

export function SearchInput({
  id,
  name,
  value = '',
  onChange,
  onClear,
  onSubmit,
  placeholder = 'Search categories, articles, quizzes...',
  ariaLabel = 'Search KnowSphere',
  className = '',
  ...props
}) {
  const autoId = useId()
  const inputId = id || autoId
  const inputName = name || inputId
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && onSubmit) {
      onSubmit(value)
    }
  }

  return (
    <div
      role="search"
      className={cn(
        'glass-frosted flex h-11 items-center gap-2.5 rounded-2xl px-3.5 transition-shadow duration-150 focus-within:ring-2 focus-within:ring-secondary',
        className,
      )}
    >
      <Search className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
      <input
        id={inputId}
        name={inputName}
        type="search"
        value={value}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full bg-transparent text-sm text-[var(--ks-text)] outline-none placeholder:text-[var(--ks-text-muted)]"
        {...props}
      />
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ks-text-muted)] hover:bg-secondary/12 hover:text-[var(--ks-text)]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
