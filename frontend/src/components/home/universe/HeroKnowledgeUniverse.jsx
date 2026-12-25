import { Suspense, lazy, useEffect, useRef, useState } from 'react'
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

export function HeroKnowledgeUniverse({ studentImageSrc }) {
  const containerRef = useRef(null)
  const pointerRef = useRef({ x: 0, y: 0 })
  const [parallax, setParallax] = useState({ x: 0, y: 0 })
  const [webglReady, setWebglReady] = useState(() => detectWebGLSupport())
  const [reducedMotion, setReducedMotion] = useState(false)
  const [viewport, setViewport] = useState({ isMobile: false, isTablet: false })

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

    return () => {
      motionMq.removeEventListener('change', syncMotion)
      window.removeEventListener('resize', syncViewport)
    }
  }, [])

  const handlePointerMove = (e) => {
    if (reducedMotion || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * -2
    pointerRef.current.x = Math.max(-1, Math.min(1, nx))
    pointerRef.current.y = Math.max(-1, Math.min(1, ny))
    setParallax({ x: pointerRef.current.x, y: pointerRef.current.y })
  }

  const handlePointerLeave = () => {
    pointerRef.current.x = 0
    pointerRef.current.y = 0
    setParallax({ x: 0, y: 0 })
  }

  const studentTransform = reducedMotion
    ? 'translate3d(0, 0, 0)'
    : `translate3d(${(parallax.x * -10).toFixed(1)}px, ${(parallax.y * 6).toFixed(1)}px, 0)`

  return (
    <section
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="KnowSphere 3D Knowledge Universe"
      className="relative isolate flex h-screen min-h-[600px] w-full items-center justify-center overflow-hidden bg-[#05070b]"
    >
      {/* Layer 1: Deep cosmic atmospheric radial base */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 65% at 50% 58%, rgba(48, 36, 20, 0.46) 0%, rgba(12, 16, 28, 0.88) 46%, #05070b 86%)',
        }}
      />

      {/* Layer 2: Photorealistic student centerpiece reading glowing book */}
      <div
        className="pointer-events-none absolute inset-0 z-10 flex items-end justify-center overflow-hidden"
        style={{
          transform: studentTransform,
          transition: reducedMotion ? 'none' : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div
          className={`relative h-full w-full max-w-[1440px] ${
            reducedMotion ? '' : 'ks-student-breathe'
          }`}
        >
          {studentImageSrc && (
            <img
              src={studentImageSrc}
              alt="Young male student sitting cross-legged in a dark cosmic space reading a glowing golden hardcover book"
              className="h-full w-full object-cover object-center sm:object-[50%_46%]"
              style={{
                mixBlendMode: 'lighten',
                maskImage:
                  'radial-gradient(ellipse 74% 86% at 50% 54%, #000 56%, rgba(0,0,0,0.65) 76%, transparent 100%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 74% 86% at 50% 54%, #000 56%, rgba(0,0,0,0.65) 76%, transparent 100%)',
              }}
              loading="eager"
              decoding="async"
            />
          )}

          {/* Warm dynamic golden book glow overlay synced with WebGL beam */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 top-[60%] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl ${
              reducedMotion ? '' : 'ks-book-glow-pulse'
            }`}
            style={{
              background:
                'radial-gradient(circle, rgba(255, 212, 118, 0.38) 0%, rgba(235, 162, 52, 0.14) 48%, transparent 74%)',
            }}
          />
        </div>
      </div>

      {/* Layer 3: Real-time WebGL starfield, golden book-to-head stream & 6 orbiting 3D topic objects */}
      <div className="pointer-events-none absolute inset-0 z-20">
        {webglReady ? (
          <Suspense fallback={<KnowledgeUniverseFallback />}>
            <KnowledgeUniverseCanvas
              pointerRef={pointerRef}
              reducedMotion={reducedMotion}
              isMobile={viewport.isMobile}
              isTablet={viewport.isTablet}
              onContextLost={() => setWebglReady(false)}
            />
          </Suspense>
        ) : (
          <KnowledgeUniverseFallback />
        )}
      </div>

      {/* Layer 4: Subtle cinematic edge vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, transparent 46%, rgba(5, 7, 11, 0.45) 82%, rgba(5, 7, 11, 0.88) 100%)',
        }}
      />
    </section>
  )
}
