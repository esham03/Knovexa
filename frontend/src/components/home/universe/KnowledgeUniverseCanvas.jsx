import { Points, PointMaterial } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BookToHeadStream, OrbitingKnowledgeTopics } from './TopicObjects3D'

function pseudoRandom(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

function CosmicStarfield({ count = 900, reducedMotion = false, isDark = true }) {
  const pointsRef = useRef()

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      const r = 6 + pseudoRandom(i * 3.1) * 18
      const theta = pseudoRandom(i * 5.7) * Math.PI * 2
      const phi = Math.acos(2 * pseudoRandom(i * 7.3) - 1)
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72
      arr[i * 3 + 2] = -Math.abs(r * Math.cos(phi)) - 2
    }
    return arr
  }, [count])

  useFrame((_, delta) => {
    if (reducedMotion || !pointsRef.current) return
    pointsRef.current.rotation.y += delta * 0.008
    pointsRef.current.rotation.x += delta * 0.003
  })

  return (
    <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color={isDark ? '#cbd5e1' : '#336b82'}
        size={isDark ? 0.04 : 0.046}
        sizeAttenuation
        depthWrite={false}
        opacity={isDark ? 0.45 : 0.36}
      />
    </Points>
  )
}

function GoldenDustMotes({ count = 80, reducedMotion = false, isDark = true }) {
  const pointsRef = useRef()

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      const angle = pseudoRandom(i * 2.13) * Math.PI * 2
      const radius = 0.8 + pseudoRandom(i * 4.19) * 5.2
      pos[i * 3] = Math.cos(angle) * radius
      pos[i * 3 + 1] = (pseudoRandom(i * 6.41) - 0.5) * 4.8
      pos[i * 3 + 2] = (pseudoRandom(i * 8.17) - 0.5) * 3.8
    }
    return pos
  }, [count])

  useFrame((_, delta) => {
    if (reducedMotion || !pointsRef.current) return
    pointsRef.current.rotation.y += delta * 0.035
    pointsRef.current.rotation.x += delta * 0.008
  })

  return (
    <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color={isDark ? '#f5c96b' : '#2d7d74'}
        size={isDark ? 0.046 : 0.05}
        sizeAttenuation
        depthWrite={false}
        blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
        opacity={isDark ? 0.58 : 0.4}
      />
    </Points>
  )
}

const SOFT_GLOW_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const SOFT_GLOW_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;
  void main() {
    vec2 centered = vUv - 0.5;
    float d = length(centered) * 2.0;
    float alpha = pow(max(0.0, 1.0 - d), 2.8) * uIntensity;
    gl_FragColor = vec4(uColor, alpha);
  }
`

function SoftGoldenAura({ reducedMotion = false, isDark = true }) {
  const lightRef = useRef()
  const bookGlowRef = useRef()
  const headGlowRef = useRef()

  const bookGlowMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SOFT_GLOW_VERTEX,
        fragmentShader: SOFT_GLOW_FRAGMENT,
        uniforms: {
          uColor: { value: new THREE.Color('#ffd27d') },
          uIntensity: { value: 0.3 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )
  const headGlowMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SOFT_GLOW_VERTEX,
        fragmentShader: SOFT_GLOW_FRAGMENT,
        uniforms: {
          uColor: { value: new THREE.Color('#e8b254') },
          uIntensity: { value: 0.14 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )

  useFrame(({ clock }) => {
    const baseBook = isDark ? 0.3 : 0.14
    const baseHead = isDark ? 0.14 : 0.06
    const t = reducedMotion ? 0 : clock.getElapsedTime()
    const pulse = reducedMotion ? 1 : 0.9 + Math.sin(t * 1.4) * 0.08 + Math.sin(t * 3.1) * 0.02
    if (bookGlowRef.current?.material?.uniforms) {
      bookGlowRef.current.material.uniforms.uIntensity.value = baseBook * pulse
    }
    if (headGlowRef.current?.material?.uniforms) {
      headGlowRef.current.material.uniforms.uIntensity.value = baseHead * pulse
    }
    if (lightRef.current) {
      lightRef.current.intensity = (isDark ? 1.9 : 1.35) * pulse
    }
  })

  return (
    <group>
      <pointLight
        ref={lightRef}
        position={[0, -0.6, 0.5]}
        color={isDark ? '#ffd07b' : '#ffe8b8'}
        intensity={isDark ? 1.9 : 1.35}
        distance={9}
        decay={2}
      />

      <mesh ref={bookGlowRef} position={[0, -0.58, 0.12]} material={bookGlowMat}>
        <planeGeometry args={[2.8, 2.2]} />
      </mesh>

      <mesh position={[0, 0.95, -1.5]} material={headGlowMat}>
        <planeGeometry args={[6.2, 5.2]} />
      </mesh>
    </group>
  )
}

export default function KnowledgeUniverseCanvas({
  reducedMotion = false,
  isMobile = false,
  isTablet = false,
  isDark = true,
  isActive = true,
  onContextLost,
}) {
  const starCount = isMobile ? 180 : isTablet ? 280 : 420
  const dustCount = isMobile ? 35 : isTablet ? 55 : 80
  const streamCount = isMobile ? 28 : isTablet ? 42 : 60

  return (
    <Canvas
      frameloop={isActive ? 'always' : 'demand'}
      dpr={isMobile ? 1 : [1, 1.25]}
      camera={{ position: [0, 0.25, isMobile ? 7.4 : isTablet ? 6.8 : 6.1], fov: 42, near: 0.1, far: 60 }}
      gl={{
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
        stencil: false,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement
        canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          onContextLost?.()
        })
      }}
      style={{ background: 'transparent' }}
      aria-hidden="true"
    >
      <ambientLight intensity={isDark ? 1.15 : 0.78} color={isDark ? '#e8eef8' : '#f2f0e9'} />
      <directionalLight position={[-4, 5, 5]} intensity={isDark ? 1.15 : 0.95} color={isDark ? '#ffe7bd' : '#ffffff'} />
      <directionalLight position={[4, 2, 4]} intensity={isDark ? 0.85 : 0.6} color={isDark ? '#93c5fd' : '#1a6284'} />
      <pointLight position={[0, 0.5, 3.5]} intensity={isDark ? 1.2 : 0.7} color={isDark ? '#ffdf9e' : '#b9f12f'} distance={14} decay={2} />
      <fog attach="fog" args={[isDark ? '#05070b' : '#f2f0e9', 7, 28]} />

      <CosmicStarfield count={starCount} reducedMotion={reducedMotion} isDark={isDark} />
      <GoldenDustMotes count={dustCount} reducedMotion={reducedMotion} isDark={isDark} />
      <SoftGoldenAura reducedMotion={reducedMotion} isDark={isDark} />
      <BookToHeadStream count={streamCount} reducedMotion={reducedMotion} isDark={isDark} />
      <OrbitingKnowledgeTopics
        isMobile={isMobile}
        isTablet={isTablet}
        reducedMotion={reducedMotion}
        isDark={isDark}
      />
    </Canvas>
  )
}
