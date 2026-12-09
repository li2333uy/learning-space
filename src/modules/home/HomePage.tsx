import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import './home.css'

type BuildingKey = 'reader' | 'knowledge' | 'dashboard' | 'focus' | 'study'
type BuildingInfo = { key: BuildingKey; label: string; route: string; position: [number, number, number]; color: string; phase: number }

const buildings: BuildingInfo[] = [
  { key: 'reader', label: '藏书阁 · AI陪读', route: '/reader', position: [-6.4, 3.2, -0.2], color: '#8bd8ff', phase: 0.4 },
  { key: 'knowledge', label: '讲道坛 · 课内知识库', route: '/knowledge', position: [6.2, 3.0, -0.4], color: '#f6d58a', phase: 1.2 },
  { key: 'dashboard', label: '观星台 · 工作台', route: '/dashboard', position: [-0.2, 4.4, -5.8], color: '#d9a7ff', phase: 2.1 },
  { key: 'focus', label: '静室 · 番茄钟', route: '/focus', position: [0.3, 3.0, 5.8], color: '#ff9c85', phase: 2.9 },
  { key: 'study', label: '六艺坊 · 学科自学', route: '/study', position: [0.1, 2.7, 0.1], color: '#b8f09b', phase: 0.1 },
]

const smallPlatforms = [
  { position: [-6.4, 2.1, -0.2] as [number, number, number], phase: 0.4 },
  { position: [6.2, 1.9, -0.4] as [number, number, number], phase: 1.2 },
  { position: [-0.2, 3.3, -5.8] as [number, number, number], phase: 2.1 },
  { position: [0.3, 1.9, 5.8] as [number, number, number], phase: 2.9 },
]


function Lantern({ position, color }: { position: [number, number, number]; color: string }) {
  return <mesh position={position}><sphereGeometry args={[0.17, 10, 8]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={3} /></mesh>
}

function Palace({ info, onSelect, onHover }: { info: BuildingInfo; onSelect: (info: BuildingInfo) => void; onHover: (info: BuildingInfo | null) => void }) {
  const ref = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.2 + info.phase) * 0.025 })
  return <group ref={ref} position={[0, 0.58, 0]} onPointerOver={(event) => { event.stopPropagation(); setHovered(true); onHover(info); document.body.style.cursor = 'pointer' }} onPointerOut={() => { setHovered(false); onHover(null); document.body.style.cursor = 'default' }} onClick={(event) => { event.stopPropagation(); onSelect(info) }}>
    <mesh castShadow position={[0, 0.9, 0]}><boxGeometry args={[2.15, 1.7, 1.8]} /><meshStandardMaterial color="#322d36" emissive={info.color} emissiveIntensity={hovered ? 0.24 : 0.04} /></mesh>
    <mesh castShadow position={[0, 1.85, 0]} rotation-y={Math.PI / 4}><coneGeometry args={[1.8, 1.05, 4]} /><meshStandardMaterial color="#172433" emissive={info.color} emissiveIntensity={hovered ? 0.2 : 0.03} roughness={0.7} /></mesh>
    <mesh position={[0, 1.95, 0]}><boxGeometry args={[2.65, 0.055, 2.65]} /><meshBasicMaterial color={info.color} transparent opacity={0.65} /></mesh>
    <pointLight color={info.color} intensity={hovered ? 1.8 : 0.65} distance={4.5} position={[0, 1.4, 1.2]} />
    <Lantern position={[-0.82, 1.0, 1.02]} color={info.color} /><Lantern position={[0.82, 1.0, 1.02]} color={info.color} />
  </group>
}

function MainIsland({ onSelect, onHover }: { onSelect: (info: BuildingInfo) => void; onHover: (info: BuildingInfo | null) => void }) {
  return <group position={[0, 0.1, 0]}><mesh receiveShadow><cylinderGeometry args={[4.6, 5.4, 0.75, 48]} /><meshStandardMaterial color="#304b3b" roughness={0.96} /></mesh><mesh receiveShadow position={[0, 1.0, 0]}><coneGeometry args={[3.9, 2.3, 24]} /><meshStandardMaterial color="#2e6849" roughness={0.88} /></mesh><mesh position={[0, 2.0, 0]}><coneGeometry args={[2.6, 1.35, 20]} /><meshStandardMaterial color="#3d7e52" roughness={0.9} /></mesh><Palace info={buildings[4]} onSelect={onSelect} onHover={onHover} /></group>
}

function Bridges() {
  return <>{smallPlatforms.map((platform, index) => { const distance = Math.hypot(platform.position[0], platform.position[2]); const angle = Math.atan2(platform.position[2], platform.position[0]); return <mesh key={index} position={[platform.position[0] / 2, 1.65, platform.position[2] / 2]} rotation-y={-angle}><boxGeometry args={[distance, 0.07, 0.18]} /><meshBasicMaterial color="#8ee7dc" transparent opacity={0.48} /></mesh> })}</>
}

function Waterfall({ position, scale }: { position: [number, number, number]; scale: [number, number, number] }) {
  const material = useRef<THREE.ShaderMaterial>(null)
  useFrame(({ clock }) => { if (material.current) material.current.uniforms.time.value = clock.elapsedTime })
  return <mesh position={position} scale={scale}><planeGeometry args={[1, 1, 1, 12]} /><shaderMaterial ref={material} transparent uniforms={{ time: { value: 0 } }} vertexShader="varying vec2 vUv; void main(){ vUv=uv; vec3 p=position; p.x += sin(uv.y*8.0 + time)*0.03; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0); }" fragmentShader="uniform float time; varying vec2 vUv; void main(){ float flow=0.5+0.5*sin(vUv.y*18.0-time*3.2); gl_FragColor=vec4(0.45,0.88,1.0,(0.24+flow*0.3)*(1.0-vUv.y*0.45)); }" /></mesh>
}

function Clouds() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const clouds = useMemo(() => Array.from({ length: 90 }, (_, index) => ({ angle: index * 2.41, radius: 6 + (index % 9) * 0.9, y: -1.35 + (index % 5) * 0.12, scale: 0.6 + (index % 4) * 0.2 })), [])
  useFrame(({ clock }) => { if (!ref.current) return; clouds.forEach((cloud, index) => { const angle = cloud.angle + clock.elapsedTime * (0.008 + (index % 3) * 0.002); dummy.position.set(Math.cos(angle) * cloud.radius, cloud.y + Math.sin(clock.elapsedTime * 0.25 + index) * 0.08, Math.sin(angle) * cloud.radius); dummy.scale.set(cloud.scale * 1.5, 0.14, cloud.scale); dummy.updateMatrix(); ref.current!.setMatrixAt(index, dummy.matrix) }); ref.current.instanceMatrix.needsUpdate = true })
  return <instancedMesh ref={ref} args={[undefined, undefined, clouds.length]}><circleGeometry args={[1, 20]} /><meshBasicMaterial color="#e4f1ed" transparent opacity={0.17} depthWrite={false} /></instancedMesh>
}

function Cranes() {
  const group = useRef<THREE.Group>(null)
  useFrame(({ clock }) => { if (group.current) group.current.children.forEach((bird, index) => { const angle = clock.elapsedTime * 0.22 + index * 2.2; bird.position.set(Math.cos(angle) * (9 + index), 5.8 + Math.sin(angle * 2) * 0.6, Math.sin(angle) * (5.5 + index)); bird.rotation.y = -angle + Math.PI / 2 }) })
  return <group ref={group}>{[0, 1, 2].map((index) => <group key={index}><mesh><sphereGeometry args={[0.22, 8, 6]} /><meshStandardMaterial color="#f7faf8" /></mesh><mesh position={[0.35, 0.02, 0]} rotation-z={-0.28}><coneGeometry args={[0.05, 0.9, 5]} /><meshStandardMaterial color="#f7faf8" /></mesh><mesh position={[0, -0.05, 0.25]} rotation-z={0.55}><coneGeometry args={[0.02, 0.7, 5]} /><meshStandardMaterial color="#f7faf8" /></mesh></group>)}</group>
}

function Scene({ onSelect, onHover }: { onSelect: (info: BuildingInfo) => void; onHover: (info: BuildingInfo | null) => void }) {
  const { camera } = useThree()
  const controls = useRef<any>(null)
  const flight = useRef<THREE.Vector3 | null>(null)
  const resumeTimer = useRef<number | undefined>(undefined)
  useEffect(() => { camera.position.set(13, 8.5, 15); camera.lookAt(0, 2, 0) }, [camera])
  useFrame(({ clock }) => { if (!flight.current && controls.current?.autoRotate) controls.current.target.set(Math.sin(clock.elapsedTime * 0.08) * 0.25, 1.7, 0); if (flight.current) { camera.position.lerp(flight.current, 0.06); if (camera.position.distanceTo(flight.current) < 0.08) flight.current = null } })
  const select = (info: BuildingInfo) => { flight.current = new THREE.Vector3(info.position[0] + 4.2, info.position[1] + 2.4, info.position[2] + 4.2); if (controls.current) controls.current.autoRotate = false; onSelect(info) }
  const onStart = () => { if (resumeTimer.current) window.clearTimeout(resumeTimer.current); if (controls.current) controls.current.autoRotate = false }
  const onEnd = () => { resumeTimer.current = window.setTimeout(() => { if (controls.current) controls.current.autoRotate = true }, 2800) }
  return <><color attach="background" args={['#07132d']} /><fog attach="fog" args={['#07132d', 15, 34]} /><ambientLight intensity={0.45} color="#8099c7" /><directionalLight position={[-7, 10, 5]} intensity={1.7} color="#b8d5ff" castShadow /><pointLight position={[-11, 10, -18]} intensity={3.4} color="#a9c9ff" distance={26} /><mesh position={[-11, 10, -18]}><sphereGeometry args={[2.3, 32, 32]} /><meshBasicMaterial color="#d7e7ff" /></mesh><mesh position={[-11, 10, -18]}><sphereGeometry args={[3.1, 32, 32]} /><meshBasicMaterial color="#9fc5ff" transparent opacity={0.08} depthWrite={false} /></mesh><MainIsland onSelect={select} onHover={onHover} /><Bridges />{smallPlatforms.map((platform, index) => <FloatingPlatform key={buildings[index].key} position={platform.position} phase={platform.phase}><Palace info={buildings[index]} onSelect={select} onHover={onHover} /></FloatingPlatform>)}<Waterfall position={[-2.9, 0.4, 1.4]} scale={[1.1, 4.2, 1]} /><Waterfall position={[2.6, 0.15, 1.7]} scale={[0.85, 3.3, 1]} /><Waterfall position={[0.6, -0.15, -3.65]} scale={[0.75, 3.0, 1]} /><Clouds /><Cranes /><OrbitControls ref={controls} enableDamping dampingFactor={0.07} minDistance={8} maxDistance={28} maxPolarAngle={Math.PI * 0.48} autoRotate autoRotateSpeed={0.28} onStart={onStart} onEnd={onEnd} /></>
}

function FloatingPlatform({ position, phase, children }: { position: [number, number, number]; phase: number; children?: ReactNode }) {
  const group = useRef<THREE.Group>(null)
  useFrame(({ clock }) => { if (group.current) group.current.position.y = position[1] + Math.sin(clock.elapsedTime * 0.55 + phase) * 0.16 })
  return <group ref={group} position={position}><mesh receiveShadow rotation-x={Math.PI / 2}><cylinderGeometry args={[2.05, 2.3, 0.55, 32]} /><meshStandardMaterial color="#263d3b" roughness={0.95} /></mesh><mesh position={[0, -0.45, 0]}><coneGeometry args={[1.65, 2.6, 8]} /><meshStandardMaterial color="#182a2b" roughness={1} /></mesh>{children}</group>
}

function ModuleListFallback() { const navigate = useNavigate(); return <div className="home-fallback"><p className="home-kicker">云上学宫</p><h1>个性化交互学习空间</h1><p>当前设备无法启用 WebGL，先从模块列表进入学习空间。</p><div className="fallback-grid">{buildings.map((item) => <button key={item.key} onClick={() => navigate(item.route)}>{item.label}<span>进入模块 →</span></button>)}</div></div> }

export function HomePage() {
  const navigate = useNavigate()
  const [hovered, setHovered] = useState<BuildingInfo | null>(null)
  const [webgl, setWebgl] = useState(true)
  const navigateTimer = useRef<number | undefined>(undefined)
  useEffect(() => { try { const canvas = document.createElement('canvas'); setWebgl(Boolean(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))) } catch { setWebgl(false) } return () => { if (navigateTimer.current) window.clearTimeout(navigateTimer.current); document.body.style.cursor = 'default' } }, [])
  const select = (info: BuildingInfo) => { if (navigateTimer.current) window.clearTimeout(navigateTimer.current); navigateTimer.current = window.setTimeout(() => navigate(info.route), 1000) }
  if (!webgl) return <ModuleListFallback />
  return <div className="home-portal"><Canvas shadows dpr={[1, 2]} camera={{ position: [13, 8.5, 15], fov: 45 }} gl={{ antialias: true }} fallback={<ModuleListFallback />}><Scene onSelect={select} onHover={setHovered} /></Canvas><div className="home-title"><p className="home-kicker">云上学宫</p><h1>个性化交互学习空间</h1><p>月照仙山，万卷与星河相伴</p></div><div className="home-hint">拖拽环视 · 悬停查看 · 点击进入</div>{hovered && <div className="module-hover-card" style={{ '--module-glow': hovered.color } as CSSProperties}><span className="hover-dot" />{hovered.label}<small>点击进入</small></div>}</div>
}
