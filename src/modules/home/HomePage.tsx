import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import './home.css'

type ModuleKey = 'reader' | 'knowledge' | 'dashboard' | 'focus' | 'study'
type Hotspot = { key: ModuleKey; name: string; route: string; description: string; position: { left: string; top: string }; tone: string }

const hotspots: Hotspot[] = [
  { key: 'reader', name: '藏书阁', route: '/reader', description: '让 AI 陪你读懂每一页书。', position: { left: '20%', top: '46%' }, tone: '#9fe5ff' },
  { key: 'knowledge', name: '讲道坛', route: '/knowledge', description: '沉淀课内知识，随时温故知新。', position: { left: '51%', top: '34%' }, tone: '#ffdf9b' },
  { key: 'dashboard', name: '观星台', route: '/dashboard', description: '在一处看见你的学习全景。', position: { left: '78%', top: '34%' }, tone: '#dfb8ff' },
  { key: 'focus', name: '静室', route: '/focus', description: '用番茄钟守住一段专注时光。', position: { left: '79%', top: '68%' }, tone: '#ffb08d' },
  { key: 'study', name: '六艺坊', route: '/study', description: '从六门学科开始自己的修行。', position: { left: '27%', top: '68%' }, tone: '#c5f1a5' },
]

function FireflyCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return
    const particles = Array.from({ length: 46 }, (_, index) => ({ x: Math.random(), y: Math.random(), speed: 0.00008 + Math.random() * 0.00016, drift: (Math.random() - 0.5) * 0.00018, size: 1 + Math.random() * 2.4, phase: index * 1.7, alpha: 0.35 + Math.random() * 0.55 }))
    let frame = 0
    const resize = () => { const ratio = Math.min(window.devicePixelRatio || 1, 2); canvas.width = window.innerWidth * ratio; canvas.height = window.innerHeight * ratio; canvas.style.width = `${window.innerWidth}px`; canvas.style.height = `${window.innerHeight}px`; context.setTransform(ratio, 0, 0, ratio, 0, 0) }
    const draw = (time: number) => {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight)
      particles.forEach((particle) => { particle.y -= particle.speed * 16; particle.x += Math.sin(time * 0.00035 + particle.phase) * particle.drift; if (particle.y < -0.04) particle.y = 1.04; if (particle.x < -0.04) particle.x = 1.04; if (particle.x > 1.04) particle.x = -0.04; const pulse = 0.65 + Math.sin(time * 0.002 + particle.phase) * 0.35; const x = particle.x * window.innerWidth; const y = particle.y * window.innerHeight; const glow = context.createRadialGradient(x, y, 0, x, y, particle.size * 7); glow.addColorStop(0, `rgba(255,235,158,${particle.alpha * pulse})`); glow.addColorStop(1, 'rgba(255,183,57,0)'); context.fillStyle = glow; context.beginPath(); context.arc(x, y, particle.size * 7, 0, Math.PI * 2); context.fill(); context.fillStyle = `rgba(255,232,157,${particle.alpha * pulse})`; context.beginPath(); context.arc(x, y, particle.size, 0, Math.PI * 2); context.fill() })
      frame = requestAnimationFrame(draw)
    }
    resize(); window.addEventListener('resize', resize); frame = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={canvasRef} className="firefly-layer" aria-hidden="true" />
}

function CloudDrift({ className }: { className: string }) { return <div className={`cloud-drift ${className}`} aria-hidden="true" /> }

export function HomePage() {
  const navigate = useNavigate()
  const backgroundRef = useRef<HTMLDivElement>(null)
  const cloudRef = useRef<HTMLDivElement>(null)
  const target = useRef({ x: 0, y: 0 })
  const current = useRef({ x: 0, y: 0 })
  const animationFrame = useRef<number | undefined>(undefined)
  const navigationTimer = useRef<number | undefined>(undefined)
  const [hovered, setHovered] = useState<ModuleKey | null>(null)
  const [entering, setEntering] = useState<ModuleKey | null>(null)

  useEffect(() => {
    const animate = () => { current.current.x += (target.current.x - current.current.x) * 0.055; current.current.y += (target.current.y - current.current.y) * 0.055; if (backgroundRef.current) backgroundRef.current.style.transform = `translate3d(${current.current.x}px, ${current.current.y}px, 0) scale(1.045)`; if (cloudRef.current) cloudRef.current.style.transform = `translate3d(${current.current.x * -0.6}px, ${current.current.y * -0.45}px, 0)`; animationFrame.current = requestAnimationFrame(animate) }
    animationFrame.current = requestAnimationFrame(animate)
    return () => { if (animationFrame.current) cancelAnimationFrame(animationFrame.current); if (navigationTimer.current) window.clearTimeout(navigationTimer.current) }
  }, [])

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => { const x = (event.clientX / window.innerWidth - 0.5) * -20; const y = (event.clientY / window.innerHeight - 0.5) * -14; target.current = { x, y } }
  const enterModule = (hotspot: Hotspot) => { if (navigationTimer.current) window.clearTimeout(navigationTimer.current); setEntering(hotspot.key); navigationTimer.current = window.setTimeout(() => navigate(hotspot.route), 820) }

  return <div className={`home-portal ${entering ? 'is-entering' : ''}`} onPointerMove={handlePointerMove} onPointerLeave={() => { target.current = { x: 0, y: 0 } }}>
    <div ref={backgroundRef} className="panorama-layer" />
    <div ref={cloudRef} className="cloud-layer"><CloudDrift className="cloud-one" /><CloudDrift className="cloud-two" /><CloudDrift className="cloud-three" /><CloudDrift className="cloud-four" /></div>
    <FireflyCanvas />
    <div className="home-vignette" aria-hidden="true" />
    <div className="home-title"><p className="home-kicker">云上学宫 · 月夜天宫</p><h1>个性化交互学习空间</h1><p className="home-title-subtitle">一念入云海，万卷映星河</p></div>
    <div className="hotspot-layer">{hotspots.map((hotspot) => <button key={hotspot.key} type="button" className={`hotspot hotspot-${hotspot.key} ${hovered === hotspot.key ? 'is-hovered' : ''} ${entering && entering !== hotspot.key ? 'is-dimmed' : ''}`} style={{ left: hotspot.position.left, top: hotspot.position.top, '--hotspot-tone': hotspot.tone } as CSSProperties} onMouseEnter={() => setHovered(hotspot.key)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(hotspot.key)} onBlur={() => setHovered(null)} onClick={() => enterModule(hotspot)} aria-label={`进入${hotspot.name}`}><span className="hotspot-orb"><span className="hotspot-pulse" /></span><span className="hotspot-name">{hotspot.name}</span><span className="hotspot-card"><strong>{hotspot.name}</strong><small>{hotspot.description}</small><em>进入 →</em></span></button>)}</div>
    <div className="home-hint">移动鼠标环视仙境 · 悬停查看 · 点击进入</div>
  </div>
}
