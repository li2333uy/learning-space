import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import './home.css'

type BuildingKey = 'reader' | 'knowledge' | 'dashboard' | 'focus' | 'study'
type BuildingInfo = { key: BuildingKey; label: string; route: string; position: [number, number, number]; color: string; phase: number; scale: number }

const buildings: BuildingInfo[] = [
  { key: 'reader', label: '藏书阁 · AI陪读', route: '/reader', position: [-7.5, 3.7, -0.6], color: '#91dfff', phase: 0.4, scale: 0.9 },
  { key: 'knowledge', label: '讲道坛 · 课内知识库', route: '/knowledge', position: [0, 4.0, -5.9], color: '#ffe19a', phase: 1.2, scale: 1.42 },
  { key: 'dashboard', label: '观星台 · 工作台', route: '/dashboard', position: [7.4, 3.55, -0.7], color: '#dcb4ff', phase: 2.1, scale: 0.92 },
  { key: 'focus', label: '静室 · 番茄钟', route: '/focus', position: [5.2, 2.9, 5.5], color: '#ffb18d', phase: 2.9, scale: 0.82 },
  { key: 'study', label: '六艺坊 · 学科自学', route: '/study', position: [-4.4, 2.8, 5.0], color: '#c1f0a2', phase: 0.1, scale: 1.12 },
]

const platformData = buildings.map(({ position, phase, key, scale }) => ({ position, phase, key, scale }))

function useNoiseTexture() {
  return useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256; canvas.height = 128
    const context = canvas.getContext('2d')!
    const image = context.createImageData(canvas.width, canvas.height)
    for (let i = 0; i < image.data.length; i += 4) {
      const value = 214 + Math.floor(Math.random() * 31)
      image.data[i] = value; image.data[i + 1] = value + 4; image.data[i + 2] = value + 8; image.data[i + 3] = 90 + Math.floor(Math.random() * 75)
    }
    context.putImageData(image, 0, 0)
    const texture = new THREE.CanvasTexture(canvas)
    texture.wrapS = THREE.RepeatWrapping; texture.wrapT = THREE.RepeatWrapping; texture.repeat.set(3, 2)
    return texture
  }, [])
}

function CloudLayer({ y, speed, opacity, scale }: { y: number; speed: number; opacity: number; scale: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null)
  const texture = useNoiseTexture()
  useFrame(({ clock }) => { if (ref.current) { ref.current.position.x = Math.sin(clock.elapsedTime * speed) * 2.5; texture.offset.x = clock.elapsedTime * speed * 0.08 } })
  return <mesh ref={ref} position={[0, y, 0]} scale={scale} rotation-x={-Math.PI / 2}><planeGeometry args={[22, 16]} /><meshBasicMaterial map={texture} transparent opacity={opacity} depthWrite={false} side={THREE.DoubleSide} /></mesh>
}

function Lantern({ position, color = '#ff9d54' }: { position: [number, number, number]; color?: string }) {
  return <group position={position}><mesh><sphereGeometry args={[0.16, 12, 8]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={4} /></mesh><pointLight color={color} intensity={1.2} distance={3.6} /></group>
}

function RoofCorner({ position, rotation }: { position: [number, number, number]; rotation: number }) {
  return <mesh position={position} rotation={[0, rotation, -0.14]}><boxGeometry args={[0.12, 0.72, 0.42]} /><meshStandardMaterial color="#2b2633" roughness={0.7} /></mesh>
}

function Roof({ y, size, double = false, thatch = false }: { y: number; size: number; double?: boolean; thatch?: boolean }) {
  const roofColor = thatch ? '#9f783d' : '#292735'
  const roof = <><mesh position={[0, y, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[size * 0.75, size * 0.62, 4]} /><meshStandardMaterial color={roofColor} roughness={0.8} emissive="#171d32" emissiveIntensity={0.3} /></mesh><mesh position={[0, y + 0.32, 0]}><boxGeometry args={[size * 1.55, 0.09, 0.18]} /><meshStandardMaterial color={thatch ? '#b78b4a' : '#171725'} /></mesh>{[-1, 1].flatMap((x) => [-1, 1].map((z, index) => <RoofCorner key={`${x}-${z}`} position={[x * size * 0.57, y + 0.02, z * size * 0.57]} rotation={(index + (x > 0 ? 1 : 0)) * Math.PI / 2} />))}</>
  return <>{double && <>{roof}<group position={[0, 0.48, 0]} scale={0.82}>{roof}</group></>}{!double && roof}</>
}

function BookStacks({ size }: { size: number }) {
  return <group position={[0, 0.25, 0]}>{[-0.9, -0.35, 0.2, 0.75].map((x, index) => <group key={x} position={[x * size, 0, size * 0.65]} rotation-y={(index % 2) * 0.12}><mesh><boxGeometry args={[0.65, 0.12 + (index % 3) * 0.06, 0.42]} /><meshStandardMaterial color={index % 2 ? '#7e4e30' : '#bb8348'} /></mesh><mesh position={[0, 0.12, 0]}><boxGeometry args={[0.58, 0.08, 0.38]} /><meshStandardMaterial color="#3d5c68" /></mesh></group>)}</group>
}

function StarRing() {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.35 })
  return <group ref={ref} position={[0, 3.45, 0]} rotation-x={0.42}><mesh><torusGeometry args={[0.9, 0.045, 8, 32]} /><meshBasicMaterial color="#d7c5ff" /></mesh>{Array.from({ length: 8 }, (_, index) => { const angle = index / 8 * Math.PI * 2; return <mesh key={index} position={[Math.cos(angle) * 0.9, Math.sin(angle) * 0.9, 0]}><sphereGeometry args={[0.08, 8, 6]} /><meshBasicMaterial color="#fff5c4" /></mesh> })}</group>
}

function HexagramGrid({ size }: { size: number }) {
  return <group position={[0, 0.52, 0]}>{Array.from({ length: 5 }, (_, index) => { const offset = (index - 2) * size * 0.34; return <group key={index}><mesh position={[offset, 0, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.035, size * 1.6]} /><meshBasicMaterial color="#c7efad" transparent opacity={0.75} /></mesh><mesh position={[0, 0, offset]} rotation-x={-Math.PI / 2}><planeGeometry args={[size * 1.6, 0.035]} /><meshBasicMaterial color="#c7efad" transparent opacity={0.75} /></mesh></group> })}<mesh rotation-x={-Math.PI / 2}><ringGeometry args={[size * 0.48, size * 0.52, 32]} /><meshBasicMaterial color="#d8f8b8" transparent opacity={0.8} /></mesh></group>
}

function ChineseBuilding({ info, onSelect, onHover }: { info: BuildingInfo; onSelect: (info: BuildingInfo) => void; onHover: (info: BuildingInfo | null) => void }) {
  const group = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const isMain = info.key === 'knowledge'; const isThatch = info.key === 'focus'; const isReader = info.key === 'reader'; const isStar = info.key === 'dashboard'; const isStudy = info.key === 'study'
  const s = info.scale
  useFrame(({ clock }) => { if (group.current) group.current.rotation.y = Math.sin(clock.elapsedTime * 0.18 + info.phase) * 0.018 })
  return <group ref={group} scale={s} position={[0, 0.55, 0]} onPointerOver={(event) => { event.stopPropagation(); setHovered(true); onHover(info); document.body.style.cursor = 'pointer' }} onPointerOut={() => { setHovered(false); onHover(null); document.body.style.cursor = 'default' }} onClick={(event) => { event.stopPropagation(); onSelect(info) }}>
    <mesh position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[1.55, 1.7, 0.45, 16]} /><meshStandardMaterial color="#66514a" roughness={0.9} /></mesh>
    <mesh position={[0, 1.0, 0]} castShadow><boxGeometry args={[2.1, 1.45, 1.75]} /><meshStandardMaterial color={isThatch ? '#604d32' : '#48343b'} emissive={info.color} emissiveIntensity={hovered ? 0.22 : 0.07} /></mesh>
    {[-0.78, 0.78].flatMap((x) => [-0.58, 0.58].map((z) => <mesh key={`${x}-${z}`} position={[x, 1.05, z]} castShadow><cylinderGeometry args={[0.075, 0.09, 1.65, 8]} /><meshStandardMaterial color={isThatch ? '#7b6238' : '#7b5441'} /></mesh>))}
    {isStudy && <HexagramGrid size={1.8} />}
    {isReader && <BookStacks size={s} />}
    {isStar && <StarRing />}
    <Roof y={1.95} size={isMain ? 2.25 : 1.55} double={isMain} thatch={isThatch} />
    {[-0.76, 0.76].map((x) => <Lantern key={x} position={[x, 1.28, 0.98]} />)}
    {isMain && <><Lantern position={[-0.76, 1.28, -0.98]} /><Lantern position={[0.76, 1.28, -0.98]} /></>}
    <pointLight color="#ffb265" intensity={hovered ? 2.4 : 1.25} distance={5.5} position={[0, 1.25, 1.1]} />
  </group>
}

function FloatingPlatform({ position, phase, scale, children }: { position: [number, number, number]; phase: number; scale: number; children?: ReactNode }) {
  const group = useRef<THREE.Group>(null)
  useFrame(({ clock }) => { if (group.current) group.current.position.y = position[1] + Math.sin(clock.elapsedTime * 0.45 + phase) * 0.18 })
  return <group ref={group} position={position} scale={scale}><mesh receiveShadow><cylinderGeometry args={[2.15, 2.45, 0.58, 32]} /><meshStandardMaterial color="#345644" roughness={0.92} /></mesh><mesh position={[0, -0.5, 0]}><coneGeometry args={[1.7, 2.8, 10]} /><meshStandardMaterial color="#18322d" roughness={1} /></mesh>{children}</group>
}

function MainIsland({ onSelect, onHover }: { onSelect: (info: BuildingInfo) => void; onHover: (info: BuildingInfo | null) => void }) {
  return <group><mesh receiveShadow><cylinderGeometry args={[5.25, 6.1, 0.8, 48]} /><meshStandardMaterial color="#365d47" roughness={0.94} /></mesh><mesh position={[0, 1.0, 0]} receiveShadow><coneGeometry args={[4.25, 2.8, 24]} /><meshStandardMaterial color="#397952" roughness={0.86} /></mesh><mesh position={[0, 2.1, 0]}><coneGeometry args={[2.85, 1.45, 20]} /><meshStandardMaterial color="#55925d" roughness={0.9} /></mesh><ChineseBuilding info={buildings[4]} onSelect={onSelect} onHover={onHover} /></group>
}

function Bridges() {
  return <>{platformData.map((platform, index) => { const length = Math.hypot(platform.position[0], platform.position[2]); const angle = Math.atan2(platform.position[2], platform.position[0]); return <mesh key={platform.key} position={[platform.position[0] / 2, 2.0, platform.position[2] / 2]} rotation-y={-angle}><boxGeometry args={[length, 0.09, 0.2]} /><meshBasicMaterial color={index % 2 ? '#ffd992' : '#93e9df'} transparent opacity={0.62} /></mesh> })}</>
}

function Moon() {
  const texture = useMemo(() => { const canvas = document.createElement('canvas'); canvas.width = 128; canvas.height = 128; const ctx = canvas.getContext('2d')!; const gradient = ctx.createRadialGradient(64, 64, 2, 64, 64, 64); gradient.addColorStop(0, 'rgba(255,255,255,1)'); gradient.addColorStop(0.24, 'rgba(235,245,255,.85)'); gradient.addColorStop(1, 'rgba(137,183,255,0)'); ctx.fillStyle = gradient; ctx.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(canvas) }, [])
  return <group position={[-10.5, 11.2, -15]}><mesh><sphereGeometry args={[2.9, 32, 32]} /><meshBasicMaterial color="#f4f7ff" /></mesh><sprite scale={[9, 9, 1]}><spriteMaterial map={texture} transparent depthWrite={false} opacity={0.6} /></sprite><sprite scale={[5.8, 5.8, 1]}><spriteMaterial map={texture} transparent depthWrite={false} opacity={0.9} /></sprite><pointLight color="#d4e8ff" intensity={5.5} distance={32} /></group>
}

function Waterfall({ position, scale }: { position: [number, number, number]; scale: [number, number, number] }) {
  const texture = useMemo(() => { const canvas = document.createElement('canvas'); canvas.width = 32; canvas.height = 256; const ctx = canvas.getContext('2d')!; const gradient = ctx.createLinearGradient(0, 0, 0, 256); gradient.addColorStop(0, 'rgba(232,250,255,.9)'); gradient.addColorStop(0.45, 'rgba(116,207,255,.55)'); gradient.addColorStop(1, 'rgba(164,229,255,.08)'); ctx.fillStyle = gradient; ctx.fillRect(0, 0, 32, 256); return new THREE.CanvasTexture(canvas) }, [])
  const ref = useRef<THREE.Mesh>(null)
  useEffect(() => { texture.wrapT = THREE.RepeatWrapping; texture.repeat.set(1, 2) }, [texture])
  useFrame(({ clock }) => { texture.offset.y = -clock.elapsedTime * 0.35; if (ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.5) * 0.04 })
  const mist = useMemo(() => new Float32Array(Array.from({ length: 42 }, () => (Math.random() - 0.5) * 1.6)), [])
  return <group position={position}><mesh ref={ref} scale={scale}><planeGeometry args={[1, 1, 1, 8]} /><meshBasicMaterial map={texture} transparent opacity={0.78} depthWrite={false} side={THREE.DoubleSide} /></mesh><points position={[0, -scale[1] * 0.52, 0]}><bufferGeometry><bufferAttribute attach="attributes-position" args={[mist, 3]} /></bufferGeometry><pointsMaterial color="#e9fbff" size={0.11} transparent opacity={0.7} depthWrite={false} /></points></group>
}

function Scene({ onSelect, onHover }: { onSelect: (info: BuildingInfo) => void; onHover: (info: BuildingInfo | null) => void }) {
  const { camera } = useThree(); const controls = useRef<any>(null); const flight = useRef<THREE.Vector3 | null>(null); const resumeTimer = useRef<number | undefined>(undefined)
  useEffect(() => { camera.position.set(20, 14.5, 23); camera.lookAt(0, 2.4, 0) }, [camera])
  useFrame(({ clock }) => { if (!flight.current && controls.current?.autoRotate) controls.current.target.set(Math.sin(clock.elapsedTime * 0.06) * 0.3, 2.2, 0); if (flight.current) { camera.position.lerp(flight.current, 0.055); if (camera.position.distanceTo(flight.current) < 0.08) flight.current = null } })
  const select = (info: BuildingInfo) => { flight.current = new THREE.Vector3(info.position[0] + 5.5, info.position[1] + 3.2, info.position[2] + 5.5); if (controls.current) controls.current.autoRotate = false; onSelect(info) }
  const onStart = () => { if (resumeTimer.current) window.clearTimeout(resumeTimer.current); if (controls.current) controls.current.autoRotate = false }
  const onEnd = () => { resumeTimer.current = window.setTimeout(() => { if (controls.current) controls.current.autoRotate = true }, 2800) }
  return <><color attach="background" args={['#091531']} /><fog attach="fog" args={['#091531', 18, 42]} /><ambientLight intensity={1.05} color="#a9bbdd" /><directionalLight position={[-8, 14, -10]} intensity={3.2} color="#d5e8ff" castShadow /><directionalLight position={[0, -8, 2]} intensity={2.2} color="#5a9bdf" /><Moon /><MainIsland onSelect={select} onHover={onHover} /><Bridges />{platformData.map((platform, index) => <FloatingPlatform key={platform.key} position={platform.position} phase={platform.phase} scale={platform.scale}><ChineseBuilding info={buildings[index]} onSelect={select} onHover={onHover} /></FloatingPlatform>)}<Waterfall position={[-3.9, -0.5, 1.5]} scale={[1.1, 5.4, 1]} /><Waterfall position={[3.45, -0.4, 1.25]} scale={[0.9, 4.7, 1]} /><CloudLayer y={-2.0} speed={0.018} opacity={0.37} scale={[1.6, 1, 1]} /><CloudLayer y={-2.7} speed={-0.011} opacity={0.28} scale={[1.8, 1, 1]} /><CloudLayer y={-3.35} speed={0.007} opacity={0.23} scale={[2.1, 1, 1]} /><OrbitControls ref={controls} enableDamping dampingFactor={0.07} minDistance={13} maxDistance={37} maxPolarAngle={Math.PI * 0.46} autoRotate autoRotateSpeed={0.25} onStart={onStart} onEnd={onEnd} /></>
}

function ModuleListFallback() { const navigate = useNavigate(); return <div className="home-fallback"><p className="home-kicker">云上学宫</p><h1>个性化交互学习空间</h1><p>当前设备无法启用 WebGL，先从模块列表进入学习空间。</p><div className="fallback-grid">{buildings.map((item) => <button key={item.key} onClick={() => navigate(item.route)}>{item.label}<span>进入模块 →</span></button>)}</div></div> }

export function HomePage() {
  const navigate = useNavigate(); const [hovered, setHovered] = useState<BuildingInfo | null>(null); const [webgl, setWebgl] = useState(true); const navigateTimer = useRef<number | undefined>(undefined)
  useEffect(() => { try { const canvas = document.createElement('canvas'); setWebgl(Boolean(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))) } catch { setWebgl(false) } return () => { if (navigateTimer.current) window.clearTimeout(navigateTimer.current); document.body.style.cursor = 'default' } }, [])
  const select = (info: BuildingInfo) => { if (navigateTimer.current) window.clearTimeout(navigateTimer.current); navigateTimer.current = window.setTimeout(() => navigate(info.route), 1000) }
  if (!webgl) return <ModuleListFallback />
  return <div className="home-portal"><Canvas shadows dpr={[1, 2]} camera={{ position: [20, 14.5, 23], fov: 47 }} gl={{ antialias: true }} fallback={<ModuleListFallback />}><Scene onSelect={select} onHover={setHovered} /></Canvas><div className="home-title"><p className="home-kicker">云上学宫</p><h1>个性化交互学习空间</h1><p>月照仙山，万卷与星河相伴</p></div><div className="home-hint">拖拽环视 · 悬停查看 · 点击进入</div>{hovered && <div className="module-hover-card" style={{ '--module-glow': hovered.color } as CSSProperties}><span className="hover-dot" />{hovered.label}<small>点击进入</small></div>}</div>
}
