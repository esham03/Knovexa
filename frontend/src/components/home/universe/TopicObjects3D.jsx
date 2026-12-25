import { Points, PointMaterial } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

function pseudoRandom(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

/**
 * Continuous stream of golden knowledge particles emerging from the open book
 * and spiraling gently upward toward and around the student's head.
 */
export function BookToHeadStream({ count = 140, reducedMotion = false }) {
  const pointsRef = useRef()

  const seeds = useMemo(() => {
    const arr = []
    for (let i = 0; i < count; i += 1) {
      arr.push({
        offset: pseudoRandom(i * 1.91),
        speed: 0.22 + pseudoRandom(i * 3.17) * 0.24,
        swirlRadius: 0.08 + pseudoRandom(i * 5.23) * 0.36,
        angleStart: pseudoRandom(i * 7.11) * Math.PI * 2,
        spread: (pseudoRandom(i * 9.37) - 0.5) * 0.42,
      })
    }
    return arr
  }, [count])

  const positions = useMemo(() => new Float32Array(count * 3), [count])

  useFrame(({ clock }) => {
    if (!pointsRef.current) return
    const t = reducedMotion ? 0.5 : clock.getElapsedTime()
    const attr = pointsRef.current.geometry.attributes.position
    const arr = attr.array

    for (let i = 0; i < count; i += 1) {
      const s = seeds[i]
      const progress = (t * s.speed + s.offset) % 1
      const y = -0.68 + progress * 2.55
      const funnel = Math.pow(progress, 1.15)
      const angle = s.angleStart + progress * Math.PI * 2.8 + t * 0.35
      // Arch particles gently outward around the student's face so his face stays crisp and unobstructed
      const faceClearance = Math.sin(progress * Math.PI) * 0.65
      const r = s.swirlRadius * (0.45 + funnel * 1.95) + faceClearance
      const i3 = i * 3
      arr[i3] = Math.cos(angle) * r + s.spread * (1 - progress * 0.35)
      arr[i3 + 1] = y
      arr[i3 + 2] = -0.1 + Math.sin(angle) * r * 0.52 - progress * 0.35
    }
    attr.needsUpdate = true
  })

  return (
    <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#ffda82"
        size={0.052}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        opacity={0.86}
      />
    </Points>
  )
}

/**
 * Subtle luminous halo above and behind the student's head where particles materialize.
 */
export function HeadEmergenceHalo({ reducedMotion = false }) {
  const ringRef = useRef()
  const innerRef = useRef()

  useFrame(({ clock }) => {
    if (reducedMotion) return
    const t = clock.getElapsedTime()
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.14
      const pulse = 0.96 + Math.sin(t * 1.3) * 0.04
      ringRef.current.scale.setScalar(pulse)
    }
    if (innerRef.current) {
      innerRef.current.rotation.z = -t * 0.2
      innerRef.current.material.opacity = 0.16 + Math.sin(t * 1.6) * 0.04
    }
  })

  return (
    <group position={[0, 1.38, -0.5]}>
      <mesh ref={ringRef} rotation={[Math.PI * 0.42, 0, 0]}>
        <torusGeometry args={[1.3, 0.006, 12, 96]} />
        <meshBasicMaterial
          color="#f7ca6e"
          transparent
          opacity={0.32}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={innerRef} rotation={[Math.PI * 0.36, 0.2, 0]}>
        <torusGeometry args={[0.92, 0.005, 12, 72]} />
        <meshBasicMaterial
          color="#ffe6a8"
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

/* --- 1. Science: Atom model + DNA double helix mini accent --- */
function ScienceObject() {
  const groupRef = useRef()
  const e1 = useRef()
  const e2 = useRef()
  const e3 = useRef()

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.38
    }
    if (e1.current) {
      e1.current.position.set(Math.cos(t * 1.8) * 0.34, Math.sin(t * 1.8) * 0.34, 0)
    }
    if (e2.current) {
      e2.current.position.set(Math.cos(t * 1.5 + 2.1) * 0.34, 0, Math.sin(t * 1.5 + 2.1) * 0.34)
    }
    if (e3.current) {
      e3.current.position.set(0, Math.cos(t * 2.0 + 4.2) * 0.34, Math.sin(t * 2.0 + 4.2) * 0.34)
    }
  })

  return (
    <group ref={groupRef} scale={0.95}>
      <mesh>
        <sphereGeometry args={[0.085, 20, 20]} />
        <meshStandardMaterial color="#60d9fa" emissive="#22b8e8" emissiveIntensity={1.6} roughness={0.2} />
      </mesh>
      <mesh rotation={[0.45, 0.2, 0]}>
        <torusGeometry args={[0.34, 0.012, 12, 48]} />
        <meshBasicMaterial color="#7ce2ff" transparent opacity={0.8} />
      </mesh>
      <mesh rotation={[1.4, 0.6, 0]}>
        <torusGeometry args={[0.34, 0.012, 12, 48]} />
        <meshBasicMaterial color="#a5f3fc" transparent opacity={0.75} />
      </mesh>
      <mesh rotation={[0.2, 1.4, 0.6]}>
        <torusGeometry args={[0.34, 0.012, 12, 48]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.75} />
      </mesh>
      <mesh ref={e1}>
        <sphereGeometry args={[0.032, 12, 12]} />
        <meshBasicMaterial color="#e0f7ff" />
      </mesh>
      <mesh ref={e2}>
        <sphereGeometry args={[0.032, 12, 12]} />
        <meshBasicMaterial color="#e0f7ff" />
      </mesh>
      <mesh ref={e3}>
        <sphereGeometry args={[0.032, 12, 12]} />
        <meshBasicMaterial color="#e0f7ff" />
      </mesh>
    </group>
  )
}

/* --- 2. History: Ancient scroll + golden artifact coin --- */
function HistoryObject() {
  const groupRef = useRef()
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.34
      groupRef.current.rotation.z = Math.sin(t * 0.8) * 0.08
    }
  })

  return (
    <group ref={groupRef} scale={0.95}>
      {/* Ancient rolled parchment scroll — holographic translucent gold */}
      <mesh rotation={[0.25, 0, -0.35]}>
        <boxGeometry args={[0.4, 0.25, 0.025]} />
        <meshStandardMaterial
          color="#f3dca8"
          emissive="#c98e2b"
          emissiveIntensity={0.7}
          transparent
          opacity={0.78}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[-0.21, 0.075, 0]} rotation={[0.25, 0, -0.35]}>
        <cylinderGeometry args={[0.04, 0.04, 0.3, 18]} />
        <meshStandardMaterial color="#f6c85f" emissive="#b57d2c" emissiveIntensity={0.75} metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0.21, -0.075, 0]} rotation={[0.25, 0, -0.35]}>
        <cylinderGeometry args={[0.04, 0.04, 0.3, 18]} />
        <meshStandardMaterial color="#f6c85f" emissive="#b57d2c" emissiveIntensity={0.75} metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh rotation={[0.25, 0, -0.35]}>
        <torusGeometry args={[0.31, 0.008, 8, 42]} />
        <meshBasicMaterial color="#fde68a" transparent opacity={0.5} />
      </mesh>
      {/* Floating ancient gold coin */}
      <mesh position={[0.22, 0.24, 0.1]} rotation={[1.1, 0.4, 0]}>
        <cylinderGeometry args={[0.082, 0.082, 0.018, 24]} />
        <meshStandardMaterial color="#f6c85f" emissive="#d9941e" emissiveIntensity={0.95} metalness={0.88} roughness={0.18} />
      </mesh>
    </group>
  )
}

/* --- 3. Geography: Rotating Earth globe with orbital latitude ring --- */
function GeographyObject() {
  const globeRef = useRef()
  const ringRef = useRef()

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (globeRef.current) globeRef.current.rotation.y = t * 0.42
    if (ringRef.current) ringRef.current.rotation.z = t * 0.22
  })

  return (
    <group scale={0.95}>
      <group ref={globeRef}>
        <mesh>
          <sphereGeometry args={[0.24, 28, 28]} />
          <meshStandardMaterial
            color="#1f6f9f"
            emissive="#0f4c75"
            emissiveIntensity={0.7}
            roughness={0.42}
            metalness={0.18}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.246, 14, 14]} />
          <meshBasicMaterial color="#7dd3a8" wireframe transparent opacity={0.45} />
        </mesh>
      </group>
      <mesh ref={ringRef} rotation={[1.15, 0.25, 0]}>
        <torusGeometry args={[0.34, 0.01, 10, 48]} />
        <meshBasicMaterial color="#86efac" transparent opacity={0.62} />
      </mesh>
    </group>
  )
}

/* --- 4. Technology: Futuristic AI hologram core & circuit ring --- */
function TechnologyObject() {
  const outerRef = useRef()
  const innerRef = useRef()

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (outerRef.current) {
      outerRef.current.rotation.x = t * 0.35
      outerRef.current.rotation.y = t * 0.55
    }
    if (innerRef.current) {
      innerRef.current.rotation.y = -t * 0.75
    }
  })

  return (
    <group scale={0.92}>
      <mesh ref={outerRef}>
        <octahedronGeometry args={[0.28, 0]} />
        <meshBasicMaterial color="#818cf8" wireframe transparent opacity={0.85} />
      </mesh>
      <mesh ref={innerRef}>
        <boxGeometry args={[0.16, 0.16, 0.16]} />
        <meshStandardMaterial
          color="#a78bfa"
          emissive="#6366f1"
          emissiveIntensity={1.4}
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>
      <mesh rotation={[Math.PI * 0.5, 0, 0]}>
        <torusGeometry args={[0.38, 0.008, 8, 48]} />
        <meshBasicMaterial color="#c4b5fd" transparent opacity={0.55} />
      </mesh>
    </group>
  )
}

/* --- 5. Politics & Governance: Miniature classical parliament dome --- */
function PoliticsObject() {
  const groupRef = useRef()

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.28
    }
  })

  const columnOffsets = [-0.18, -0.09, 0, 0.09, 0.18]

  return (
    <group ref={groupRef} scale={0.92} position={[0, -0.05, 0]}>
      {/* Base steps */}
      <mesh position={[0, -0.14, 0]}>
        <boxGeometry args={[0.52, 0.06, 0.28]} />
        <meshStandardMaterial color="#f5e6c8" emissive="#c49a45" emissiveIntensity={0.35} roughness={0.4} />
      </mesh>
      {/* Classical colonnade pillars */}
      {columnOffsets.map((x) => (
        <mesh key={x} position={[x, -0.01, 0.06]}>
          <cylinderGeometry args={[0.022, 0.024, 0.2, 10]} />
          <meshStandardMaterial color="#faeed6" emissive="#d4a64a" emissiveIntensity={0.4} roughness={0.35} />
        </mesh>
      ))}
      {/* Architrave */}
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[0.48, 0.045, 0.24]} />
        <meshStandardMaterial color="#f3d99d" emissive="#b88424" emissiveIntensity={0.45} roughness={0.35} />
      </mesh>
      {/* Dome */}
      <mesh position={[0, 0.12, 0]}>
        <sphereGeometry args={[0.16, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#f8dca0" emissive="#d49b35" emissiveIntensity={0.55} metalness={0.5} roughness={0.3} />
      </mesh>
      {/* Spire */}
      <mesh position={[0, 0.31, 0]}>
        <cylinderGeometry args={[0.008, 0.014, 0.08, 8]} />
        <meshBasicMaterial color="#ffe49e" />
      </mesh>
    </group>
  )
}

/* --- 6. General Knowledge: Glowing lightbulb & orbiting ring --- */
function GeneralKnowledgeObject() {
  const groupRef = useRef()

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.36
      groupRef.current.rotation.x = Math.sin(t * 0.9) * 0.1
    }
  })

  return (
    <group ref={groupRef} scale={0.95}>
      <mesh position={[0, 0.08, 0]}>
        <sphereGeometry args={[0.17, 22, 22]} />
        <meshStandardMaterial
          color="#ffe99f"
          emissive="#f5b82e"
          emissiveIntensity={1.65}
          transparent
          opacity={0.92}
          roughness={0.18}
        />
      </mesh>
      <mesh position={[0, -0.09, 0]}>
        <cylinderGeometry args={[0.075, 0.06, 0.1, 16]} />
        <meshStandardMaterial color="#b48d46" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.155, 0]}>
        <cylinderGeometry args={[0.05, 0.04, 0.04, 14]} />
        <meshStandardMaterial color="#6b7280" metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.08, 0]} rotation={[0.5, 0.2, 0]}>
        <torusGeometry args={[0.28, 0.008, 8, 42]} />
        <meshBasicMaterial color="#fde68a" transparent opacity={0.62} />
      </mesh>
    </group>
  )
}

// Symmetrical sideways arch flanking both sides of the student (clear of head/face)
const TOPIC_NODES = [
  { key: 'science', x: 2.28, y: 1.05, z: -0.2, Component: ScienceObject },
  { key: 'history', x: 2.52, y: 0.02, z: -0.1, Component: HistoryObject },
  { key: 'geography', x: 2.08, y: -0.95, z: 0.0, Component: GeographyObject },
  { key: 'technology', x: -2.08, y: -0.95, z: 0.0, Component: TechnologyObject },
  { key: 'politics', x: -2.52, y: 0.02, z: -0.1, Component: PoliticsObject },
  { key: 'general', x: -2.28, y: 1.05, z: -0.2, Component: GeneralKnowledgeObject },
]

export function OrbitingKnowledgeTopics({ isMobile = false, isTablet = false, reducedMotion = false }) {
  const scaleFactor = isMobile ? 0.56 : isTablet ? 0.78 : 0.94
  const visibleNodes = isMobile
    ? [TOPIC_NODES[0], TOPIC_NODES[1], TOPIC_NODES[4], TOPIC_NODES[5]]
    : TOPIC_NODES

  return (
    <group scale={scaleFactor} position={[0, -0.05, -0.1]}>
      {visibleNodes.map(({ key, x, y, z, Component }, idx) => (
        <FloatingTopicNode
          key={key}
          baseX={x}
          baseY={y}
          baseZ={z}
          phase={idx * 1.15}
          reducedMotion={reducedMotion}
        >
          <Component />
        </FloatingTopicNode>
      ))}
    </group>
  )
}

function FloatingTopicNode({ baseX, baseY, baseZ, phase, reducedMotion, children }) {
  const ref = useRef()

  useFrame(({ clock }) => {
    if (!ref.current) return
    if (reducedMotion) {
      ref.current.position.set(baseX, baseY, baseZ)
      return
    }
    const t = clock.getElapsedTime()
    ref.current.position.set(
      baseX,
      baseY + Math.sin(t * 1.05 + phase) * 0.14,
      baseZ,
    )
  })

  return (
    <group ref={ref} position={[baseX, baseY, baseZ]}>
      {children}
    </group>
  )
}
