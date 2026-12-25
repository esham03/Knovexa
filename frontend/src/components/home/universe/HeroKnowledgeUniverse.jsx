import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { useTheme } from '../../../hooks'
import { cn } from '../../../utils/cn'
import { KnowledgeUniverseFallback } from './KnowledgeUniverseFallback'

const KnowledgeUniverseCanvas = lazy(() => import('./KnowledgeUniverseCanvas'))

function detectWebGLSupport() {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

export function HeroKnowledgeUniverse({ darkImageSrc, lightImageSrc, studentImageSrc }) {
  const { isDark } = useTheme()
  const sectionRef = useRef(null)
  const [webglReady, setWebglReady] = useState(() => detectWebGLSupport())
  const [reducedMotion, setReducedMotion] = useState(false)
  const [viewport, setViewport] = useState({ isMobile: false, isTablet: false })
  const [isVisible, setIsVisible] = useState(true)

  const activeImageSrc = isDark
    ? darkImageSrc || studentImageSrc
    : lightImageSrc || studentImageSrc || darkImageSrc

  useEffect(() => {
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotion = () => setReducedMotion(motionMq.matches)
    syncMotion()
    motionMq.addEventListener('change', syncMotion)

    const syncViewport = () => {
      const w = window.innerWidth
      setViewport({
        isMobile: w < 768,
        isTablet: w >= 768 && w < 1024,
      })
    }
    syncViewport()
    window.addEventListener('resize', syncViewport)

    // Pause WebGL render loop automatically when scrolled past the hero (0% GPU while reading)
    let observer
    if (sectionRef.current && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        ([entry]) => setIsVisible(Boolean(entry?.isIntersecting)),
        { threshold: 0.05 },
      )
      observer.observe(sectionRef.current)
    }

    return () => {
      motionMq.removeEventListener('change', syncMotion)
      window.removeEventListener('resize', syncViewport)
      observer?.disconnect()
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      aria-label="KNOVEXA 3D Knowledge Universe"
      className={cn(
        'relative isolate flex h-screen min-h-[580px] max-h-[960px] w-full items-center justify-center overflow-hidden pt-20 pb-4 transition-colors duration-300',
        isDark ? 'bg-[#121316]' : 'bg-[#dcebfa]',
      )}
    >
      {/* Single seamless portrait layer — no isolated z-index wrapper so mix-blend-mode melts cleanly */}
      {activeImageSrc && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 pt-20 pb-4">
          <img
            key={isDark ? 'dark-student' : 'light-student'}
            src={activeImageSrc}
            alt="Young male student sitting cross-legged holding a glowing modern tablet"
            className="h-full max-h-[760px] w-auto max-w-[1160px] object-contain object-center"
            style={{
              mixBlendMode: isDark ? 'lighten' : 'multiply',
              filter: isDark ? undefined : 'brightness(1.2) contrast(1.1)',
              maskImage: isDark
                ? 'linear-gradient(to right, transparent 0%, #000 18%, #000 82%, transparent 100%)'
                : 'radial-gradient(ellipse 62% 78% at 50% 52%, #000 48%, rgba(0,0,0,0.45) 74%, transparent 100%)',
              WebkitMaskImage: isDark
                ? 'linear-gradient(to right, transparent 0%, #000 18%, #000 82%, transparent 100%)'
                : 'radial-gradient(ellipse 62% 78% at 50% 52%, #000 48%, rgba(0,0,0,0.45) 74%, transparent 100%)',
            }}
            loading="eager"
            decoding="async"
            fetchPriority="high"
          />
        </div>
      )}

      {/* Real-time WebGL particles & realistic sideways-arched 3D topic models */}
      <div className="pointer-events-none absolute inset-0 z-20">
        {webglReady ? (
          <Suspense fallback={<KnowledgeUniverseFallback isDark={isDark} />}>
            <KnowledgeUniverseCanvas
              reducedMotion={reducedMotion}
              isMobile={viewport.isMobile}
              isTablet={viewport.isTablet}
              isDark={isDark}
              isActive={isVisible}
              onContextLost={() => setWebglReady(false)}
            />
          </Suspense>
        ) : (
          <KnowledgeUniverseFallback isDark={isDark} />
        )}
      </div>
    </section>
  )
}
