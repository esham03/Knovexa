import { Points, PointMaterial } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

function pseudoRandom(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

/* --- Procedural Canvas Textures for realistic PBR detail --- */

function createEarthTexture(isDark) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')

  // Deep realistic ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, 256)
  oceanGrad.addColorStop(0, isDark ? '#1e4f7a' : '#1b5f8c')
  oceanGrad.addColorStop(0.5, isDark ? '#0e3b63' : '#114d75')
  oceanGrad.addColorStop(1, isDark ? '#1e4f7a' : '#1b5f8c')
  ctx.fillStyle = oceanGrad
  ctx.fillRect(0, 0, 512, 256)

  // Stylized realistic continents
  ctx.fillStyle = isDark ? '#2f7d4e' : '#3a8754'
  const continents = [
    // North America
    [[85, 58], [130, 46], [155, 72], [142, 108], [116, 122], [96, 100]],
    // South America
    [[145, 134], [176, 148], [168, 198], [148, 224], [136, 182]],
    // Europe & Asia
    [[245, 48], [320, 42], [405, 52], [430, 86], [392, 120], [342, 126], [308, 106], [262, 92]],
    // India
    [[334, 112], [358, 114], [346, 152]],
    // Africa
    [[252, 104], [298, 102], [312, 146], [286, 196], [262, 186], [248, 138]],
    // Australia
    [[398, 174], [436, 170], [442, 202], [404, 206]],
  ]
  for (const poly of continents) {
    ctx.beginPath()
    poly.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)))
    ctx.closePath()
    ctx.fill()
  }

  // Subtle desert / mountain elevation shading
  ctx.fillStyle = isDark ? 'rgba(186, 162, 108, 0.35)' : 'rgba(196, 172, 118, 0.4)'
  ctx.beginPath()
  ctx.ellipse(278, 116, 22, 10, 0.1, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(358, 86, 28, 11, -0.1, 0, Math.PI * 2)
  ctx.fill()

  // Polar ice caps
  ctx.fillStyle = 'rgba(238, 245, 250, 0.88)'
  ctx.fillRect(0, 0, 512, 18)
  ctx.fillRect(0, 238, 512, 18)

  // Soft swirling cloud wisps
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)'
  for (let i = 0; i < 26; i += 1) {
    const cx = pseudoRandom(i * 3.7) * 512
    const cy = 24 + pseudoRandom(i * 5.9) * 208
    const rw = 22 + pseudoRandom(i * 7.1) * 44
    const rh = 5 + pseudoRandom(i * 9.3) * 9
    ctx.beginPath()
    ctx.ellipse(cx, cy, rw, rh, (pseudoRandom(i * 2.1) - 0.5) * 0.4, 0, Math.PI * 2)
    ctx.fill()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function createScrollTexture(isDark) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 192
  const ctx = canvas.getContext('2d')

  const grad = ctx.createLinearGradient(0, 0, 256, 192)
  grad.addColorStop(0, isDark ? '#ead2a1' : '#e6cfa0')
  grad.addColorStop(0.5, isDark ? '#d8b779' : '#d6b67c')
  grad.addColorStop(1, isDark ? '#c49d5e' : '#c09a5c')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 192)

  // Subtle parchment border
  ctx.strokeStyle = 'rgba(94, 58, 22, 0.35)'
  ctx.lineWidth = 4
  ctx.strokeRect(14, 14, 228, 164)

  // Handwritten script lines
  ctx.strokeStyle = 'rgba(72, 44, 18, 0.62)'
  ctx.lineWidth = 2.4
  for (let row = 0; row < 8; row += 1) {
    const y = 36 + row * 17
    const width = row === 7 ? 120 : 185 - (row % 2) * 18
    ctx.beginPath()
    ctx.moveTo(32, y)
    ctx.lineTo(32 + width, y)
    ctx.stroke()
  }

  // Wax seal stamp in bottom right
  ctx.fillStyle = '#8f1d1d'
  ctx.beginPath()
  ctx.arc(204, 146, 16, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#d4af37'
  ctx.lineWidth = 2
  ctx.stroke()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

function createCircuitTexture(isDark) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = isDark ? '#0e172a' : '#0b3048'
  ctx.fillRect(0, 0, 256, 256)

  // Gold/cyan PCB traces
  ctx.strokeStyle = isDark ? '#38bdf8' : '#b9f12f'
  ctx.lineWidth = 2.5
  for (let i = 0; i < 16; i += 1) {
    const pos = 16 + i * 15
    ctx.beginPath()
    ctx.moveTo(0, pos)
    ctx.lineTo(80 + (i % 4) * 20, pos)
    ctx.lineTo(100 + (i % 4) * 20, pos + (i % 2 === 0 ? 12 : -12))
    ctx.lineTo(256, pos + (i % 2 === 0 ? 12 : -12))
    ctx.stroke()
  }

  // Center metallic microchip die
  ctx.fillStyle = '#1e293b'
  ctx.fillRect(86, 86, 84, 84)
  ctx.strokeStyle = '#f5c96b'
  ctx.lineWidth = 3
  ctx.strokeRect(86, 86, 84, 84)

  ctx.fillStyle = isDark ? '#7dd3fc' : '#b9f12f'
  ctx.font = 'bold 28px monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('AI', 128, 130)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

/**
 * Subtle rising particle stream fanning outward behind the student's shoulders.
 */
export function BookToHeadStream({ count = 110, reducedMotion = false, isDark = true }) {
  const pointsRef = useRef()

  const seeds = useMemo(() => {
    const arr = []
    for (let i = 0; i < count; i += 1) {
      arr.push({
        offset: pseudoRandom(i * 1.91),
        speed: 0.16 + pseudoRandom(i * 3.17) * 0.18,
        side: i % 2 === 0 ? 1 : -1,
        spreadX: 0.18 + pseudoRandom(i * 5.23) * 0.55,
        depthZ: -0.35 - pseudoRandom(i * 7.11) * 0.55,
        wobble: pseudoRandom(i * 9.37) * Math.PI * 2,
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
      const y = -0.62 + progress * 2.15
      const outward = Math.pow(progress, 0.85) * (0.95 + s.spreadX * 1.8)
      const drift = Math.sin(t * 0.9 + s.wobble) * 0.08
      const i3 = i * 3
      arr[i3] = s.side * (0.12 + outward) + drift
      arr[i3 + 1] = y
      arr[i3 + 2] = s.depthZ
    }
    attr.needsUpdate = true
  })

  return (
    <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color={isDark ? '#ffc928' : '#166534'}
        size={0.125}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.NormalBlending}
        opacity={isDark ? 0.94 : 0.95}
      />
    </Points>
  )
}

const NUCLEUS_OFFSETS = [
  [0.045, 0.03, 0.02, true],
  [-0.042, 0.025, -0.02, false],
  [0.0, -0.045, 0.03, true],
  [0.02, 0.01, -0.048, false],
  [-0.025, -0.025, -0.03, true],
  [0.035, -0.02, -0.025, false],
]

const ROLLER_OFFSETS = [-0.24, 0.24]
const PIN_OFFSETS = [-0.18, -0.1, -0.02, 0.06, 0.14]
const COLUMN_OFFSETS = [-0.21, -0.126, -0.042, 0.042, 0.126, 0.21]

/* --- 1. Science: Metallic Clustered Nucleus Atom with Glassy Electron Shells --- */
function ScienceObject({ isDark, reducedMotion }) {
  const groupRef = useRef()
  const e1 = useRef()
  const e2 = useRef()
  const e3 = useRef()

  const protonColor = isDark ? '#38bdf8' : '#0b3048'
  const neutronColor = isDark ? '#f8fafc' : '#1a6284'
  const electronColor = isDark ? '#7ce2ff' : '#84c112'
  const orbitColor = isDark ? '#93c5fd' : '#1a6284'

  useFrame(({ clock }) => {
    if (reducedMotion) return
    const t = clock.getElapsedTime()
    if (groupRef.current) groupRef.current.rotation.y = t * 0.32
    if (e1.current) e1.current.position.set(Math.cos(t * 1.6) * 0.38, Math.sin(t * 1.6) * 0.38, 0)
    if (e2.current) e2.current.position.set(Math.cos(t * 1.4 + 2.1) * 0.38, 0, Math.sin(t * 1.4 + 2.1) * 0.38)
    if (e3.current) e3.current.position.set(0, Math.cos(t * 1.8 + 4.2) * 0.38, Math.sin(t * 1.8 + 4.2) * 0.38)
  })

  return (
    <group ref={groupRef} scale={0.92}>
      {/* Clustered proton/neutron nucleus */}
      {NUCLEUS_OFFSETS.map(([x, y, z, isProton], idx) => (
        <mesh key={idx} position={[x, y, z]}>
          <sphereGeometry args={[0.052, 20, 20]} />
          <meshStandardMaterial
            color={isProton ? protonColor : neutronColor}
            emissive={isProton ? (isDark ? '#0284c7' : '#0b3048') : '#000000'}
            emissiveIntensity={isDark ? 0.55 : 0.12}
            metalness={0.62}
            roughness={0.2}
          />
        </mesh>
      ))}
      {/* 3 sleek metallic orbital tracks */}
      <mesh rotation={[0.45, 0.2, 0]}>
        <torusGeometry args={[0.38, 0.008, 16, 64]} />
        <meshStandardMaterial color={orbitColor} metalness={0.75} roughness={0.2} transparent opacity={0.82} />
      </mesh>
      <mesh rotation={[1.4, 0.6, 0]}>
        <torusGeometry args={[0.38, 0.008, 16, 64]} />
        <meshStandardMaterial color={orbitColor} metalness={0.75} roughness={0.2} transparent opacity={0.78} />
      </mesh>
      <mesh rotation={[0.2, 1.4, 0.6]}>
        <torusGeometry args={[0.38, 0.008, 16, 64]} />
        <meshStandardMaterial color={orbitColor} metalness={0.75} roughness={0.2} transparent opacity={0.78} />
      </mesh>
      {/* Orbiting glowing electrons */}
      <mesh ref={e1}>
        <sphereGeometry args={[0.036, 18, 18]} />
        <meshStandardMaterial
          color={electronColor}
          emissive={electronColor}
          emissiveIntensity={isDark ? 1.2 : 0.35}
          roughness={0.15}
        />
      </mesh>
      <mesh ref={e2}>
        <sphereGeometry args={[0.036, 18, 18]} />
        <meshStandardMaterial
          color={electronColor}
          emissive={electronColor}
          emissiveIntensity={isDark ? 1.2 : 0.35}
          roughness={0.15}
        />
      </mesh>
      <mesh ref={e3}>
        <sphereGeometry args={[0.036, 18, 18]} />
        <meshStandardMaterial
          color={electronColor}
          emissive={electronColor}
          emissiveIntensity={isDark ? 1.2 : 0.35}
          roughness={0.15}
        />
      </mesh>
    </group>
  )
}

/* --- 2. History: Detailed Calligraphy Parchment Scroll + Brass Rollers + Embossed Gold Coin --- */
function HistoryObject({ isDark, reducedMotion }) {
  const groupRef = useRef()
  const scrollTexture = useMemo(() => createScrollTexture(isDark), [isDark])

  useEffect(() => () => scrollTexture.dispose(), [scrollTexture])

  useFrame(({ clock }) => {
    if (reducedMotion || !groupRef.current) return
    const t = clock.getElapsedTime()
    groupRef.current.rotation.y = Math.sin(t * 0.45) * 0.35
    groupRef.current.rotation.z = Math.sin(t * 0.7) * 0.05
  })

  return (
    <group ref={groupRef} scale={0.95}>
      {/* Textured parchment sheet */}
      <mesh>
        <boxGeometry args={[0.46, 0.34, 0.018]} />
        <meshStandardMaterial
          map={scrollTexture}
          emissiveMap={scrollTexture}
          emissive="#ffffff"
          emissiveIntensity={isDark ? 0.32 : 0.04}
          roughness={0.62}
          metalness={0.05}
        />
      </mesh>
      {/* Turned wooden & brass scroll rollers */}
      {ROLLER_OFFSETS.map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.036, 0.036, 0.39, 24]} />
            <meshStandardMaterial color="#6b4226" roughness={0.48} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.21, 0]}>
            <cylinderGeometry args={[0.022, 0.028, 0.045, 20]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.21, 0]}>
            <cylinderGeometry args={[0.028, 0.022, 0.045, 20]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      ))}
      {/* Floating embossed ancient gold coin */}
      <mesh position={[0.24, 0.28, 0.08]} rotation={[1.2, 0.4, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.018, 32]} />
        <meshStandardMaterial
          color="#e5b84b"
          emissive={isDark ? '#b47815' : '#80520d'}
          emissiveIntensity={isDark ? 0.35 : 0.05}
          metalness={0.9}
          roughness={0.18}
        />
      </mesh>
    </group>
  )
}

/* --- 3. Geography: Realistic Textured Earth Globe in Brass Gimbal Cradle --- */
function GeographyObject({ isDark, reducedMotion }) {
  const globeRef = useRef()
  const earthTexture = useMemo(() => createEarthTexture(isDark), [isDark])

  useEffect(() => () => earthTexture.dispose(), [earthTexture])

  useFrame(({ clock }) => {
    if (reducedMotion || !globeRef.current) return
    globeRef.current.rotation.y = clock.getElapsedTime() * 0.28
  })

  return (
    <group scale={0.92} rotation={[0.18, 0, -0.2]}>
      {/* Earth sphere with continents, polar caps, and clouds */}
      <mesh ref={globeRef}>
        <sphereGeometry args={[0.255, 32, 32]} />
        <meshStandardMaterial
          map={earthTexture}
          emissiveMap={earthTexture}
          emissive="#ffffff"
          emissiveIntensity={isDark ? 0.42 : 0.06}
          roughness={0.42}
          metalness={0.08}
        />
      </mesh>
      {/* Subtle atmospheric halo shell */}
      <mesh>
        <sphereGeometry args={[0.272, 32, 32]} />
        <meshBasicMaterial
          color={isDark ? '#7dd3fc' : '#38bdf8'}
          transparent
          opacity={isDark ? 0.14 : 0.1}
          side={THREE.BackSide}
        />
      </mesh>
      {/* Realistic brass meridian ring */}
      <mesh>
        <torusGeometry args={[0.315, 0.014, 16, 64]} />
        <meshStandardMaterial color={isDark ? '#d4af37' : '#0b3048'} metalness={0.82} roughness={0.25} />
      </mesh>
      {/* Tilted axis pin */}
      <mesh>
        <cylinderGeometry args={[0.01, 0.01, 0.68, 12]} />
        <meshStandardMaterial color={isDark ? '#b4923f' : '#1a6284'} metalness={0.85} roughness={0.22} />
      </mesh>
    </group>
  )
}

/* --- 4. Technology: Realistic Silicon AI Processor Chip with Gold Pins --- */
function TechnologyObject({ isDark, reducedMotion }) {
  const groupRef = useRef()
  const circuitTexture = useMemo(() => createCircuitTexture(isDark), [isDark])

  useEffect(() => () => circuitTexture.dispose(), [circuitTexture])

  useFrame(({ clock }) => {
    if (reducedMotion || !groupRef.current) return
    const t = clock.getElapsedTime()
    groupRef.current.rotation.y = Math.sin(t * 0.5) * 0.45
    groupRef.current.rotation.x = 0.25 + Math.cos(t * 0.4) * 0.12
  })

  return (
    <group ref={groupRef} scale={0.95}>
      {/* Main PCB board */}
      <mesh>
        <boxGeometry args={[0.48, 0.48, 0.045]} />
        <meshStandardMaterial
          map={circuitTexture}
          emissiveMap={circuitTexture}
          emissive="#ffffff"
          emissiveIntensity={isDark ? 0.55 : 0.08}
          metalness={0.35}
          roughness={0.28}
        />
      </mesh>
      {/* Gold metallic pins on all 4 sides */}
      {PIN_OFFSETS.map((p) => (
        <group key={p}>
          <mesh position={[p, 0.265, 0]}>
            <boxGeometry args={[0.022, 0.055, 0.02]} />
            <meshStandardMaterial color="#e5b84b" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[p, -0.265, 0]}>
            <boxGeometry args={[0.022, 0.055, 0.02]} />
            <meshStandardMaterial color="#e5b84b" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0.265, p, 0]}>
            <boxGeometry args={[0.055, 0.022, 0.02]} />
            <meshStandardMaterial color="#e5b84b" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[-0.265, p, 0]}>
            <boxGeometry args={[0.055, 0.022, 0.02]} />
            <meshStandardMaterial color="#e5b84b" metalness={0.92} roughness={0.18} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* --- 5. Politics & Governance: Classical Marble Parliament Building --- */
function PoliticsObject({ isDark, reducedMotion }) {
  const groupRef = useRef()

  useFrame(({ clock }) => {
    if (reducedMotion || !groupRef.current) return
    groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.38) * 0.42
  })

  const marble = isDark ? '#ece5d6' : '#f1ede4'
  const trim = isDark ? '#d4af37' : '#0b3048'

  return (
    <group ref={groupRef} scale={0.92} position={[0, -0.05, 0]}>
      {/* Stepped stone plinth */}
      <mesh position={[0, -0.18, 0]}>
        <boxGeometry args={[0.62, 0.045, 0.34]} />
        <meshStandardMaterial color={trim} roughness={0.42} metalness={0.25} />
      </mesh>
      <mesh position={[0, -0.14, 0]}>
        <boxGeometry args={[0.56, 0.038, 0.29]} />
        <meshStandardMaterial color={marble} roughness={0.38} />
      </mesh>
      {/* Inner recessed hall */}
      <mesh position={[0, -0.01, -0.02]}>
        <boxGeometry args={[0.48, 0.22, 0.16]} />
        <meshStandardMaterial color={isDark ? '#b8ad99' : '#d8d2c5'} roughness={0.55} />
      </mesh>
      {/* Fluted classical colonnade */}
      {COLUMN_OFFSETS.map((x) => (
        <mesh key={x} position={[x, -0.01, 0.095]}>
          <cylinderGeometry args={[0.02, 0.024, 0.22, 16]} />
          <meshStandardMaterial color={marble} roughness={0.32} />
        </mesh>
      ))}
      {/* Cornice entablature */}
      <mesh position={[0, 0.115, 0]}>
        <boxGeometry args={[0.54, 0.042, 0.27]} />
        <meshStandardMaterial color={marble} roughness={0.35} />
      </mesh>
      {/* Drum & Rotunda Dome */}
      <mesh position={[0, 0.165, 0]}>
        <cylinderGeometry args={[0.155, 0.165, 0.075, 28]} />
        <meshStandardMaterial color={marble} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.155, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={trim} metalness={0.62} roughness={0.24} />
      </mesh>
      {/* Finial spire */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.006, 0.014, 0.09, 10]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.18} />
      </mesh>
    </group>
  )
}

/* --- 6. General Knowledge: Realistic Glass Lightbulb with Glowing Tungsten Filament --- */
function GeneralKnowledgeObject({ isDark, reducedMotion }) {
  const groupRef = useRef()

  useFrame(({ clock }) => {
    if (reducedMotion || !groupRef.current) return
    const t = clock.getElapsedTime()
    groupRef.current.rotation.y = t * 0.28
    groupRef.current.rotation.z = Math.sin(t * 0.6) * 0.06
  })

  return (
    <group ref={groupRef} scale={0.94}>
      {/* Clear glossy glass outer bulb (lightweight — avoids extra transmission render pass) */}
      <mesh position={[0, 0.1, 0]}>
        <sphereGeometry args={[0.185, 22, 22]} />
        <meshStandardMaterial
          color={isDark ? '#fff7d6' : '#f0f9d4'}
          roughness={0.12}
          metalness={0.22}
          transparent
          opacity={isDark ? 0.42 : 0.62}
        />
      </mesh>
      {/* Glowing inner tungsten filament */}
      <mesh position={[0, 0.11, 0]}>
        <torusGeometry args={[0.055, 0.009, 12, 32]} />
        <meshStandardMaterial
          color={isDark ? '#ffdf6b' : '#b9f12f'}
          emissive={isDark ? '#f59e0b' : '#6ea808'}
          emissiveIntensity={isDark ? 2.2 : 1.1}
        />
      </mesh>
      {/* Filament support stem */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.012, 0.022, 0.14, 12]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Glass neck taper */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.11, 0.082, 0.08, 24]} />
        <meshStandardMaterial color={isDark ? '#e2e8f0' : '#cbd5e1'} roughness={0.25} metalness={0.15} transparent opacity={0.75} />
      </mesh>
      {/* Ribbed brass screw base */}
      <mesh position={[0, -0.125, 0]}>
        <cylinderGeometry args={[0.078, 0.068, 0.09, 24]} />
        <meshStandardMaterial color={isDark ? '#d4af37' : '#0b3048'} metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.185, 0]}>
        <cylinderGeometry args={[0.05, 0.032, 0.035, 20]} />
        <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  )
}

// Wide, spacious sideways arch flanking the student with generous breathing room
const TOPIC_NODES = [
  { key: 'science', x: 3.15, y: 1.05, z: -0.2, Component: ScienceObject },
  { key: 'history', x: 3.55, y: -0.05, z: -0.1, Component: HistoryObject },
  { key: 'geography', x: 3.05, y: -1.15, z: 0.0, Component: GeographyObject },
  { key: 'technology', x: -3.05, y: -1.15, z: 0.0, Component: TechnologyObject },
  { key: 'politics', x: -3.55, y: -0.05, z: -0.1, Component: PoliticsObject },
  { key: 'general', x: -3.15, y: 1.05, z: -0.2, Component: GeneralKnowledgeObject },
]

export function OrbitingKnowledgeTopics({
  isMobile = false,
  isTablet = false,
  reducedMotion = false,
  isDark = true,
}) {
  const scaleFactor = isMobile ? 0.44 : isTablet ? 0.62 : 0.78
  const visibleNodes = isMobile
    ? [TOPIC_NODES[0], TOPIC_NODES[1], TOPIC_NODES[4], TOPIC_NODES[5]]
    : TOPIC_NODES

  return (
    <group scale={scaleFactor} position={[0, -0.08, -0.12]}>
      {visibleNodes.map(({ key, x, y, z, Component }, idx) => (
        <FloatingTopicNode
          key={key}
          baseX={x}
          baseY={y}
          baseZ={z}
          phase={idx * 1.15}
          reducedMotion={reducedMotion}
        >
          <Component isDark={isDark} reducedMotion={reducedMotion} />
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
      baseY + Math.sin(t * 0.95 + phase) * 0.1,
      baseZ,
    )
  })

  return (
    <group ref={ref} position={[baseX, baseY, baseZ]}>
      {children}
    </group>
  )
}
