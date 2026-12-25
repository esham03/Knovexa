import { useTheme } from '../../hooks'
import { cn } from '../../utils/cn'

function buildEducationPatternUri(strokeColor) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240" fill="none">
      <g stroke="${strokeColor}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
        <!-- Open Book -->
        <path d="M22 46c8-4 16-4 22 0v22c-6-4-14-4-22 0V46Z"/>
        <path d="M44 46c6-4 14-4 22 0v22c-8-4-16-4-22 0"/>
        <!-- Globe -->
        <circle cx="156" cy="52" r="18"/>
        <ellipse cx="156" cy="52" rx="8" ry="18"/>
        <line x1="138" y1="52" x2="174" y2="52"/>
        <!-- Graduation Cap -->
        <path d="M84 124l24-11 24 11-24 11-24-11Z"/>
        <path d="M92 128v10c0 4 32 4 32 0v-10"/>
        <line x1="132" y1="124" x2="132" y2="140"/>
        <!-- Atom -->
        <ellipse cx="204" cy="144" rx="19" ry="7" transform="rotate(35 204 144)"/>
        <ellipse cx="204" cy="144" rx="19" ry="7" transform="rotate(-35 204 144)"/>
        <circle cx="204" cy="144" r="2.6" fill="${strokeColor}"/>
        <!-- Lightbulb -->
        <path d="M44 196a13 13 0 1 1 16 0c-2 2-3 4-3 7H47c0-3-1-5-3-7Z"/>
        <line x1="48" y1="208" x2="56" y2="208"/>
        <!-- Ruler / Triangle -->
        <path d="M132 204l28-14v28l-28-14Z"/>
        <line x1="142" y1="204" x2="152" y2="204"/>
        <!-- Subtle Knowledge Dots -->
        <circle cx="102" cy="40" r="1.6" fill="${strokeColor}"/>
        <circle cx="212" cy="36" r="1.6" fill="${strokeColor}"/>
        <circle cx="32" cy="126" r="1.6" fill="${strokeColor}"/>
        <circle cx="108" cy="196" r="1.6" fill="${strokeColor}"/>
        <circle cx="196" cy="212" r="1.6" fill="${strokeColor}"/>
      </g>
    </svg>
  `
  return `url("data:image/svg+xml,${encodeURIComponent(svg.trim())}")`
}

const DARK_PATTERN = buildEducationPatternUri('rgba(245, 201, 107, 0.08)')
const LIGHT_PATTERN = buildEducationPatternUri('rgba(11, 48, 72, 0.08)')

export function EducationBackdropWrapper({ children }) {
  const { isDark } = useTheme()

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden transition-colors duration-300',
        isDark ? 'bg-[#080a0d]' : 'bg-[#dff3ea]',
      )}
    >
      {/* Subtle repeating education line-art watermark — faded gently behind center text */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-65"
        style={{
          backgroundImage: isDark ? DARK_PATTERN : LIGHT_PATTERN,
          backgroundSize: '240px 240px',
          backgroundRepeat: 'repeat',
          maskImage:
            'radial-gradient(ellipse 52% 48% at 50% 50%, rgba(0,0,0,0.18) 0%, #000 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 52% 48% at 50% 50%, rgba(0,0,0,0.18) 0%, #000 100%)',
        }}
      />

      <div className="relative z-10">{children}</div>
    </div>
  )
}
