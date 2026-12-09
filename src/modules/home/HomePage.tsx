import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import './home.css'

const IMAGE_WIDTH = 3840
const IMAGE_HEIGHT = 1222
type ModuleKey = 'reader' | 'knowledge' | 'dashboard' | 'focus' | 'study'
type Station = { key: ModuleKey; name: string; route: string; description: string; imagePoint: { x: number; y: number }; tone: string }
type Viewport = { width: number; height: number; scale: number; worldWidth: number; maxOffset: number }

const stations: Station[] = [
  { key: 'reader', name: '藏书阁', route: '/reader', description: '让 AI 陪你读懂每一页书。', imagePoint: { x: 420, y: 560 }, tone: '#9fe5ff' },
  { key: 'knowledge', name: '讲道坛', route: '/knowledge', description: '沉淀课内知识，随时温故知新。', imagePoint: { x: 1420, y: 540 }, tone: '#ffdf9b' },
  { key: 'dashboard', name: '观星台', route: '/dashboard', description: '在一处看见你的学习全景。', imagePoint: { x: 2220, y: 650 }, tone: '#dfb8ff' },
  { key: 'focus', name: '静室', route: '/focus', description: '用番茄钟守住一段专注时光。', imagePoint: { x: 2880, y: 700 }, tone: '#ffb08d' },
  { key: 'study', name: '六艺坊', route: '/study', description: '从六门学科开始自己的修行。', imagePoint: { x: 3380, y: 860 }, tone: '#c5f1a5' },
]

function FireflyCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => { const canvas = ref.current; const ctx = canvas?.getContext('2d'); if (!canvas || !ctx) return; const particles = Array.from({ length: 8 }, (_, i) => ({ x: Math.random(), y: Math.random(), speed: .00008 + Math.random() * .00014, phase: i * 1.8, size: 1 + Math.random() * 2 })); let frame = 0; const resize = () => { const ratio = Math.min(devicePixelRatio || 1, 2); canvas.width = innerWidth * ratio; canvas.height = innerHeight * ratio; canvas.style.width = `${innerWidth}px`; canvas.style.height = `${innerHeight}px`; ctx.setTransform(ratio, 0, 0, ratio, 0, 0) }; const draw = (time: number) => { ctx.clearRect(0, 0, innerWidth, innerHeight); particles.forEach((p) => { p.y -= p.speed * 16; if (p.y < -.04) p.y = 1.04; const x = p.x * innerWidth + Math.sin(time * .0005 + p.phase) * 12; const y = p.y * innerHeight; const pulse = (.55 + Math.sin(time * .002 + p.phase) * .35) * .7; const glow = ctx.createRadialGradient(x, y, 0, x, y, p.size * 4); glow.addColorStop(0, `rgba(190,230,200,${pulse})`); glow.addColorStop(1, 'rgba(107,181,137,0)'); ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, p.size * 4, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = `rgba(190,230,200,${pulse})`; ctx.beginPath(); ctx.arc(x, y, p.size, 0, Math.PI * 2); ctx.fill() }); frame = requestAnimationFrame(draw) }; resize(); addEventListener('resize', resize); frame = requestAnimationFrame(draw); return () => { cancelAnimationFrame(frame); removeEventListener('resize', resize) } }, [])
  return <canvas ref={ref} className="scroll-particles" aria-hidden="true" />
}

function FlyingCranes() {
  return <div className="flying-cranes" aria-hidden="true">{[0, 1].map((index) => <span key={index} className={`flying-crane crane-${index}`}><svg viewBox="0 0 120 48"><path d="M5 27 C24 4 42 7 58 22 C70 4 92 1 115 14 C91 13 78 21 65 32 C48 47 27 42 5 27Z" /></svg></span>)}</div>
}

function FallbackList() {
  const navigate = useNavigate()
  return <div className="scroll-fallback"><p className="scroll-kicker">云上学宫 · 御剑而行</p><h1>个性化交互学习空间</h1><p>在窄屏或减少动态效果模式下，直接选择学习入口。</p><div className="fallback-stations">{stations.map((station) => <button key={station.key} onClick={() => navigate(station.route)}><strong>{station.name}</strong><span>{station.description}</span><em>进入 →</em></button>)}</div></div>
}

export function HomePage() {
  const navigate = useNavigate(); const portalRef = useRef<HTMLDivElement>(null); const worldRef = useRef<HTMLDivElement>(null); const cloudRef = useRef<HTMLDivElement>(null); const targetProgress = useRef(0); const progressRef = useRef(0); const frameRef = useRef<number | undefined>(undefined); const timerRef = useRef<number | undefined>(undefined); const drag = useRef<{ x: number; pointerId: number } | null>(null); const lastInput = useRef(0)
  const [viewport, setViewport] = useState<Viewport>({ width: 0, height: 0, scale: 1, worldWidth: IMAGE_WIDTH, maxOffset: IMAGE_WIDTH }); const [progress, setProgress] = useState(0); const [reduced, setReduced] = useState(false); const [hovered, setHovered] = useState<ModuleKey | null>(null); const [entering, setEntering] = useState<ModuleKey | null>(null); const [fogOrigin, setFogOrigin] = useState({ x: 0, y: 0 })

  useLayoutEffect(() => { const portal = portalRef.current; if (!portal) return; const update = () => { const width = portal.clientWidth; const height = portal.clientHeight; const scale = height / IMAGE_HEIGHT; const worldWidth = IMAGE_WIDTH * scale; setViewport({ width, height, scale, worldWidth, maxOffset: Math.max(worldWidth - width, 0) }) }; update(); const observer = new ResizeObserver(update); observer.observe(portal); return () => observer.disconnect() }, [])
  useEffect(() => { const query = matchMedia('(prefers-reduced-motion: reduce)'); const update = () => setReduced(query.matches || innerWidth < 768); update(); addEventListener('resize', update); query.addEventListener('change', update); return () => { removeEventListener('resize', update); query.removeEventListener('change', update) } }, [])
  useEffect(() => { const tick = () => { if (Date.now() - lastInput.current > 3200 && targetProgress.current < 1) targetProgress.current = Math.min(1, targetProgress.current + .00006); const next = progressRef.current + (targetProgress.current - progressRef.current) * .075; progressRef.current = Math.abs(next - targetProgress.current) < .0004 ? targetProgress.current : next; setProgress(progressRef.current); frameRef.current = requestAnimationFrame(tick) }; frameRef.current = requestAnimationFrame(tick); return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current) } }, [])
  useEffect(() => { const portal = portalRef.current; if (!portal) return; const wheel = (event: WheelEvent) => { event.preventDefault(); lastInput.current = Date.now(); targetProgress.current = Math.max(0, Math.min(1, targetProgress.current + event.deltaY / Math.max(viewport.height * 5, 1))) }; const keydown = (event: KeyboardEvent) => { if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); lastInput.current = Date.now(); targetProgress.current = Math.min(1, targetProgress.current + .08) } if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); lastInput.current = Date.now(); targetProgress.current = Math.max(0, targetProgress.current - .08) } }; portal.addEventListener('wheel', wheel, { passive: false }); addEventListener('keydown', keydown); document.body.style.overflow = 'hidden'; return () => { portal.removeEventListener('wheel', wheel); removeEventListener('keydown', keydown); document.body.style.overflow = '' } }, [viewport.height])

  const offset = -progress * viewport.maxOffset
  const seekTo = (station: Station) => { lastInput.current = Date.now(); const centerProgress = ((station.imagePoint.x * viewport.scale) - viewport.width / 2) / Math.max(viewport.maxOffset, 1); targetProgress.current = Math.max(0, Math.min(1, centerProgress)) }
  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => { lastInput.current = Date.now(); drag.current = { x: event.clientX, pointerId: event.pointerId }; event.currentTarget.setPointerCapture(event.pointerId) }
  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => { if (!drag.current || drag.current.pointerId !== event.pointerId) return; lastInput.current = Date.now(); targetProgress.current = Math.max(0, Math.min(1, targetProgress.current - (event.clientX - drag.current.x) / Math.max(viewport.maxOffset, 1))); drag.current.x = event.clientX }
  const handlePointerUp = () => { drag.current = null }
  const enterStation = (station: Station) => { if (timerRef.current) window.clearTimeout(timerRef.current); const x = station.imagePoint.x * viewport.scale + offset; const y = station.imagePoint.y * viewport.scale; setFogOrigin({ x, y }); setEntering(station.key); timerRef.current = window.setTimeout(() => navigate(station.route), 1200) }
  const worldStyle = { width: `${viewport.worldWidth}px`, transform: `translate3d(${offset}px, 0, 0)`, transformOrigin: entering ? `${hotspotOriginX(entering, viewport)}px ${hotspotOriginY(entering, viewport)}px` : 'center center' }
  if (reduced) return <FallbackList />
  return <div ref={portalRef} className={`scroll-portal ${entering ? 'is-entering' : ''}`} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp}>
    <div ref={worldRef} className={`scroll-world ${entering ? 'is-zooming' : ''}`} style={worldStyle}><img className="scroll-image" src="/bg-scroll.jpg" alt="黄昏仙宫横向长卷" />{stations.map((station) => { const distance = Math.abs(station.imagePoint.x * viewport.scale + offset - viewport.width / 2) / Math.max(viewport.width * .7, 1); const focus = Math.max(0, 1 - distance); return <button key={station.key} type="button" className={`scroll-station ${hovered === station.key ? 'is-hovered' : ''} ${entering && entering !== station.key ? 'is-dimmed' : ''}`} style={{ left: `${station.imagePoint.x * viewport.scale}px`, top: `${station.imagePoint.y * viewport.scale}px`, opacity: .25 + focus * .75, transform: `translate(-50%, -50%) scale(${.8 + focus * .35})`, '--station-tone': station.tone } as CSSProperties} onPointerDown={(event) => event.stopPropagation()} onMouseEnter={() => setHovered(station.key)} onMouseLeave={() => setHovered(null)} onFocus={() => setHovered(station.key)} onBlur={() => setHovered(null)} onClick={() => enterStation(station)}><span className="station-float"><span className="station-plaque"><span className="station-name">{station.name}</span></span><span className="station-card"><strong>{station.name}</strong><small>{station.description}</small><em>进入 →</em></span></span></button> })}</div>
    <div ref={cloudRef} className="flight-clouds" aria-hidden="true"><div className="flight-cloud cloud-left" /><div className="flight-cloud cloud-middle" /><div className="flight-cloud cloud-right" /><div className="mist-ribbon mist-ribbon-one" /><div className="mist-ribbon mist-ribbon-two" /></div><div className="sky-beams" aria-hidden="true"><span /><span /></div><div className="petal-layer" aria-hidden="true">{Array.from({ length: 7 }, (_, index) => <i key={index} className={`petal petal-${index}`} />)}</div><FlyingCranes /><FireflyCanvas /><div className="scroll-vignette" aria-hidden="true" />
    <div className={`scroll-intro ${progress > .06 ? 'is-gone' : ''}`}><h1>个性化交互学习空间</h1></div><div className="scroll-hint">滚动鼠标 · 御剑飞行</div>
    <div className="flight-route"><div className="route-track"><span className="route-fill" style={{ width: `${progress * 100}%` }} />{stations.map((station) => <button key={station.key} className={progress >= station.imagePoint.x / IMAGE_WIDTH ? 'is-lit' : ''} style={{ left: `${station.imagePoint.x / IMAGE_WIDTH * 100}%` }} onClick={() => seekTo(station)} aria-label={`前往${station.name}`} />)}</div></div>
    {entering && <div className="travel-fog" style={{ '--fog-x': `${fogOrigin.x}px`, '--fog-y': `${fogOrigin.y}px` } as CSSProperties} aria-hidden="true" />}
  </div>
}

function hotspotOriginX(key: ModuleKey, viewport: Viewport) { const station = stations.find((item) => item.key === key); return (station?.imagePoint.x ?? 0) * viewport.scale }
function hotspotOriginY(key: ModuleKey, viewport: Viewport) { const station = stations.find((item) => item.key === key); return (station?.imagePoint.y ?? 0) * viewport.scale }
