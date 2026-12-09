import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { HomePage } from './modules/home/HomePage'
import { ReaderPage } from './modules/reader/ReaderPage'
import { KnowledgePage } from './modules/knowledge/KnowledgePage'
import { DashboardPage } from './modules/dashboard/DashboardPage'
import { FocusPage } from './modules/focus/FocusPage'
import { StudyPage } from './modules/study/StudyPage'
import { SubjectPage } from './modules/study/SubjectPage'
function AppLayout() {
  const location = useLocation()
  if (location.pathname === '/') return <Routes><Route path="/" element={<HomePage />} /></Routes>
  return <div className="min-h-screen bg-slate-950 text-slate-100"><header className="border-b border-white/10 px-6 py-4"><nav className="mx-auto flex max-w-6xl items-center justify-between"><Link to="/" className="text-lg font-semibold text-cyan-300">learning-space</Link><div className="flex gap-4 text-sm"><Link to="/study">学科自学</Link><Link to="/reader">AI陪读</Link><Link to="/dashboard">工作台</Link></div></nav></header><main className="page-fade-in mx-auto max-w-6xl px-6 py-12"><Routes><Route path="/reader" element={<ReaderPage />} /><Route path="/knowledge" element={<KnowledgePage />} /><Route path="/dashboard" element={<DashboardPage />} /><Route path="/focus" element={<FocusPage />} /><Route path="/study" element={<StudyPage />} /><Route path="/study/:subject" element={<SubjectPage />} /></Routes></main></div>
}
export default function App() { return <BrowserRouter><AppLayout /></BrowserRouter> }
