import { createContext, useContext, useEffect, useState } from 'react'

export const ACCENTS = [
  { id: 'green', label: 'Verde', c: '#10b981', c2: '#059669' },
  { id: 'blue', label: 'Azul', c: '#3b82f6', c2: '#2563eb' },
  { id: 'violet', label: 'Violeta', c: '#8b5cf6', c2: '#7c3aed' },
  { id: 'rose', label: 'Rosa', c: '#f43f5e', c2: '#e11d48' },
  { id: 'amber', label: 'Âmbar', c: '#eab308', c2: '#ca8a04' },
  { id: 'orange', label: 'Laranja', c: '#f97316', c2: '#ea580c' },
  { id: 'mono', label: 'Neutro', c: 'var(--text)', c2: 'var(--text-2)' },
]

export const DEFAULTS = {
  theme: 'system', accent: 'green', brand: 2, radius: 6, density: 'normal', fontSize: 14,
  stroke: 1.5, motion: true, iconMotion: true, privacy: false,
  startCollapsed: false, showDate: true, showStatus: true, showFab: true,
}

const KEY = 'finly.settings'
const OLD_KEY = 'pulse.settings'
const Ctx = createContext(null)
export const useSettings = () => useContext(Ctx)

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY) || '{}')
    // preferências de antes da marca Finly: adota o novo verde uma única vez
    if (saved.brand !== 2) Object.assign(saved, { accent: DEFAULTS.accent, brand: 2 })
    return { ...DEFAULTS, ...saved }
  } catch { return DEFAULTS }
}

export function SettingsProvider({ children }) {
  const [s, setS] = useState(load)
  const [sysDark, setSysDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = (e) => setSysDark(e.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const dark = s.theme === 'dark' || (s.theme === 'system' && sysDark)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(s))
    const el = document.documentElement
    const a = ACCENTS.find((x) => x.id === s.accent) || ACCENTS[0]
    el.dataset.theme = dark ? 'dark' : 'light'
    el.dataset.density = s.density
    el.dataset.motion = s.motion ? 'on' : 'off'
    el.dataset.iconMotion = s.iconMotion ? 'on' : 'off'
    el.dataset.privacy = s.privacy ? 'on' : 'off'
    el.dataset.accent = s.accent
    el.style.setProperty('--accent', a.c)
    el.style.setProperty('--accent-2', a.c2)
    el.style.setProperty('--r', `${s.radius}px`)
    el.style.setProperty('--r-sm', `${Math.max(0, s.radius - 1)}px`)
    el.style.setProperty('--fs', `${s.fontSize}px`)
    el.style.setProperty('--stroke', s.stroke)
  }, [s, dark])

  const set = (patch) => setS((p) => ({ ...p, ...patch }))
  const reset = () => setS(DEFAULTS)
  return <Ctx.Provider value={{ s, set, reset, dark }}>{children}</Ctx.Provider>
}
