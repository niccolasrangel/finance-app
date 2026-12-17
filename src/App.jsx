import { useEffect, useState } from 'react'
import { LayoutGrid, ArrowLeftRight, Tags, Target, Moon, Sun, PanelLeftClose, PanelLeftOpen, Plus, ChevronRight, Settings2 } from 'lucide-react'
import { StoreProvider } from './store'
import { ToastProvider } from './components/ui'
import { TransactionModal } from './components/forms'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Categories from './pages/Categories'
import Goals from './pages/Goals'
import Settings from './pages/Settings'
import { SettingsProvider, useSettings } from './settings'
import { cls, WEEKDAYS, MONTHS } from './utils'

const NAV = [
  { id: 'dashboard', label: 'Visão Geral', icon: LayoutGrid, page: Dashboard },
  { id: 'transactions', label: 'Lançamentos', icon: ArrowLeftRight, page: Transactions },
  { id: 'categories', label: 'Categorias', icon: Tags, page: Categories },
  { id: 'goals', label: 'Metas', icon: Target, page: Goals },
]
const SETTINGS = { id: 'settings', label: 'Configurações', icon: Settings2, page: Settings }

export function BrandMark({ size = 32 }) {
  return (
    <svg className="brand-mark" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" className="bm-bg" />
      <path d="M17 42 27.5 31.5l7 6L47 23" className="bm-line" fill="none" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="47" cy="23" r="5" className="bm-dot" />
    </svg>
  )
}

function Shell() {
  const [route, setRoute] = useState('dashboard')
  const now = new Date()
  const [period, setPeriod] = useState({ y: now.getFullYear(), m: now.getMonth() })
  const { s, set, dark } = useSettings()
  const [collapsed, setCollapsed] = useState(() => s.startCollapsed || window.innerWidth < 1000)
  const [quick, setQuick] = useState(false)
  useEffect(() => {
    const onR = () => window.innerWidth < 1000 && setCollapsed(true)
    window.addEventListener('resize', onR)
    return () => window.removeEventListener('resize', onR)
  }, [])

  const current = [...NAV, SETTINGS].find((n) => n.id === route)
  const Page = current.page

  return (
    <div className={cls('app', collapsed && 'collapsed')}>
      <aside className="sidebar">
        <div className="brand">
          <BrandMark />
          <span className="brand-name">Finly<em>finanças pessoais</em></span>
        </div>
        <nav>
          <span className="nav-group">Controle</span>
          {NAV.map((n) => (
            <button key={n.id} className={cls('nav-item', route === n.id && 'active')} onClick={() => setRoute(n.id)} data-tip={n.label}>
              <n.icon size={18} /><span>{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <button className={cls('nav-item', route === 'settings' && 'active')} onClick={() => setRoute('settings')} data-tip="Configurações">
            <Settings2 size={18} /><span>Configurações</span>
          </button>
          <button className="nav-item" onClick={() => setCollapsed((c) => !c)} data-tip={collapsed ? 'Expandir menu' : 'Recolher menu'}>
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}<span>Recolher menu</span>
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="mobile-brand"><BrandMark size={28} /><strong>{current.label}</strong></div>
          <div className="crumbs">
            <span>Finly</span><ChevronRight size={14} /><strong>{current.label}</strong>
          </div>
          <div className="top-right">
            {s.showDate && <span className="top-date">{WEEKDAYS[now.getDay()]}, {now.getDate()} de {MONTHS[now.getMonth()].toLowerCase()} de {now.getFullYear()}</span>}
            {s.showStatus && <span className="status-pill"><i />Em memória</span>}
            <button className="icon-btn bordered only-mobile" onClick={() => setRoute('settings')} aria-label="Configurações"><Settings2 size={17} /></button>
            <button className="icon-btn bordered" onClick={() => set({ theme: dark ? 'light' : 'dark' })} aria-label="Alternar tema">
              <span className="theme-ico" key={dark ? 'd' : 'l'}>{dark ? <Sun size={17} /> : <Moon size={17} />}</span>
            </button>
          </div>
        </header>
        <main className="content">
          <Page key={route} period={period} setPeriod={setPeriod} go={setRoute} />
        </main>
      </div>

      <nav className="bottom-nav">
        {NAV.slice(0, 2).map((n) => (
          <button key={n.id} className={cls('bn-item', route === n.id && 'active')} onClick={() => setRoute(n.id)}><n.icon size={20} /><span>{n.label === 'Visão Geral' ? 'Início' : n.label}</span></button>
        ))}
        <button className="bn-add" onClick={() => setQuick(true)} aria-label="Novo lançamento"><Plus size={24} /></button>
        {NAV.slice(2).map((n) => (
          <button key={n.id} className={cls('bn-item', route === n.id && 'active')} onClick={() => setRoute(n.id)}><n.icon size={20} /><span>{n.label}</span></button>
        ))}
      </nav>

      {s.showFab && <button className="fab" onClick={() => setQuick(true)} aria-label="Novo lançamento"><Plus size={24} /></button>}
      <TransactionModal open={quick} onClose={() => setQuick(false)} />
    </div>
  )
}

export default function App() {
  return (
    <SettingsProvider>
      <StoreProvider>
        <ToastProvider>
          <Shell />
        </ToastProvider>
      </StoreProvider>
    </SettingsProvider>
  )
}
