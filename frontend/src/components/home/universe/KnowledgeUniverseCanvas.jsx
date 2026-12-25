import { Points, PointMaterial } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BookToHeadStream, OrbitingKnowledgeTopics } from './TopicObjects3D'

function pseudoRandom(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

function CosmicStarfield({ count = 900, reducedMotion = false }) {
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
        color="#d8e3ef"
        size={0.045}
        sizeAttenuation
        depthWrite={false}
        opacity={0.55}
      />
    </Points>
  )
}

function GoldenDustMotes({ count = 220, reducedMotion = false }) {
  const pointsRef = useRef()

  const { basePositions, phases, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const ph = new Float32Array(count)
    const sp = new Float32Array(count)
    for (let i = 0; i < count; i += 1) {
      const angle = pseudoRandom(i * 2.13) * Math.PI * 2
      const radius = 0.6 + pseudoRandom(i * 4.19) * 5.4
      pos[i * 3] = Math.cos(angle) * radius
      pos[i * 3 + 1] = (pseudoRandom(i * 6.41) - 0.52) * 5.2
      pos[i * 3 + 2] = (pseudoRandom(i * 8.17) - 0.5) * 4.2
      ph[i] = pseudoRandom(i * 11.3) * Math.PI * 2
      sp[i] = 0.14 + pseudoRandom(i * 13.7) * 0.24
    }
    return { basePositions: pos, phases: ph, speeds: sp }
  }, [count])

  const positions = useMemo(() => new Float32Array(basePositions), [basePositions])

  useFrame(({ clock }) => {
    if (reducedMotion || !pointsRef.current) return
    const t = clock.getElapsedTime()
    const attr = pointsRef.current.geometry.attributes.position
    const arr = attr.array

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3
      const phase = phases[i]
      const speed = speeds[i]
      const rise = ((basePositions[i3 + 1] + 2.6 + t * speed * 0.45) % 5.4) - 2.7
      arr[i3] = basePositions[i3] + Math.sin(t * 0.35 + phase) * 0.14
      arr[i3 + 1] = rise
      arr[i3 + 2] = basePositions[i3 + 2] + Math.cos(t * 0.28 + phase) * 0.1
    }
    attr.needsUpdate = true
  })

  return (
    <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#f5c96b"
        size={0.055}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        opacity={0.72}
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

function SoftGoldenAura({ reducedMotion = false }) {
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
          uIntensity: { value: 0.34 },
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
          uIntensity: { value: 0.16 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )

  useFrame(({ clock }) => {
    if (reducedMotion) return
    const t = clock.getElapsedTime()
    const pulse = 0.9 + Math.sin(t * 1.4) * 0.08 + Math.sin(t * 3.1) * 0.02
    if (bookGlowRef.current?.material?.uniforms) {
      bookGlowRef.current.material.uniforms.uIntensity.value = 0.34 * pulse
    }
    if (headGlowRef.current?.material?.uniforms) {
      headGlowRef.current.material.uniforms.uIntensity.value = 0.16 * pulse
    }
    if (lightRef.current) {
      lightRef.current.intensity = 1.9 * pulse
    }
  })

  return (
    <group>
      {/* Warm dynamic primary light from the open book */}
      <pointLight
        ref={lightRef}
        position={[0, -0.6, 0.5]}
        color="#ffd07b"
        intensity={1.9}
        distance={9}
        decay={2}
      />

      {/* Feathered soft radial glow directly over the book pages (zero hard edges) */}
      <mesh ref={bookGlowRef} position={[0, -0.58, 0.12]} material={bookGlowMat}>
        <planeGeometry args={[2.8, 2.2]} />
      </mesh>

      {/* Soft distant atmospheric warmth behind the student's head & shoulders */}
      <mesh ref={headGlowRef} position={[0, 0.95, -1.5]} material={headGlowMat}>
        <planeGeometry args={[6.2, 5.2]} />
      </mesh>
    </group>
  )
}

function ParallaxRig({ pointerRef, reducedMotion = false }) {
  useFrame(({ camera }) => {
    if (reducedMotion) return
    const targetX = pointerRef.current.x * 0.38
    const targetY = pointerRef.current.y * 0.22
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.045)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.045)
    camera.lookAt(0, 0.15, 0)
  })
  return null
}

export default function KnowledgeUniverseCanvas({
  pointerRef,
  reducedMotion = false,
  isMobile = false,
  isTablet = false,
  onContextLost,
}) {
  const starCount = isMobile ? 420 : isTablet ? 700 : 1050
  const dustCount = isMobile ? 80 : isTablet ? 140 : 220
  const streamCount = isMobile ? 75 : isTablet ? 110 : 160

  return (
    <Canvas
      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0.25, isMobile ? 7.4 : isTablet ? 6.8 : 6.1], fov: 42, near: 0.1, far: 60 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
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
      <ambientLight intensity={0.28} color="#9db8db" />
      <directionalLight position={[-4, 5, 3]} intensity={0.62} color="#ffdfa8" />
      <directionalLight position={[4, 2, -2]} intensity={0.42} color="#5fa6d1" />
      <pointLight position={[0, 1.5, 1.5]} intensity={1.15} color="#ffd07b" distance={10} decay={2} />
      <fog attach="fog" args={['#05070b', 7, 28]} />

      <CosmicStarfield count={starCount} reducedMotion={reducedMotion} />
      <GoldenDustMotes count={dustCount} reducedMotion={reducedMotion} />
      <SoftGoldenAura reducedMotion={reducedMotion} />
      <BookToHeadStream count={streamCount} reducedMotion={reducedMotion} />
      <OrbitingKnowledgeTopics
        isMobile={isMobile}
        isTablet={isTablet}
        reducedMotion={reducedMotion}
      />
      <ParallaxRig pointerRef={pointerRef} reducedMotion={reducedMotion} />
    </Canvas>
  )
}
