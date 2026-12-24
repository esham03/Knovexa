/**
 * Lightweight className concatenation helper (ignores falsy values).
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}
