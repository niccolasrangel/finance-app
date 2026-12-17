import { useEffect, useRef, useState } from 'react'
import { money } from '../utils'

/** Barras agrupadas: entradas x saídas por mês */
export function BarsChart({ data }) {
  const [hover, setHover] = useState(null)
  const [ready, setReady] = useState(false)
  useEffect(() => { const t = requestAnimationFrame(() => setReady(true)); return () => cancelAnimationFrame(t) }, [])
  const max = Math.max(1, ...data.flatMap((d) => [d.income, d.expense])) * 1.1
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((k) => max * k)
  return (
    <div className="bars">
      <div className="bars-axis">
        {ticks.slice().reverse().map((t, i) => <span key={i}>{t >= 1000 ? `${Math.round(t / 1000)}k` : Math.round(t)}</span>)}
      </div>
      <div className="bars-plot">
        {ticks.map((_, i) => <div key={i} className="grid-line" style={{ bottom: `${(i / 4) * 100}%` }} />)}
        {data.map((d, i) => (
          <div key={d.label} className={`bar-group ${d.current ? 'current' : ''}`} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <div className="bar-pair">
              <div className="bar in" style={{ height: ready ? `${(d.income / max) * 100}%` : 0, transitionDelay: `${i * 50}ms` }} />
              <div className="bar out" style={{ height: ready ? `${(d.expense / max) * 100}%` : 0, transitionDelay: `${i * 50 + 25}ms` }} />
            </div>
            <span className="bar-label">{d.label}</span>
            {hover === i && (
              <div className={`bar-tip ${i > data.length / 2 ? 'left' : ''}`}>
                <strong>{d.full}</strong>
                <span><i className="dot pos" />Entradas <b>{money(d.income)}</b></span>
                <span><i className="dot neg" />Saídas <b>{money(d.expense)}</b></span>
                <span className="tip-sep">Saldo <b className={d.income - d.expense >= 0 ? 'pos-t' : 'neg-t'}>{money(d.income - d.expense)}</b></span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

/** Donut de despesas por categoria */
export function Donut({ items, total, size = 168, stroke = 22, label = 'Total' }) {
  const [ready, setReady] = useState(false)
  const [hover, setHover] = useState(null)
  useEffect(() => { setReady(false); const t = setTimeout(() => setReady(true), 30); return () => clearTimeout(t) }, [total])
  const r = (size - stroke) / 2, C = 2 * Math.PI * r
  let acc = 0
  const h = hover != null ? items[hover] : null
  return (
    <div className="donut" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--track)" strokeWidth={stroke} />
        {total > 0 && items.map((it, i) => {
          const len = (it.value / total) * C
          const gap = items.length > 1 ? Math.min(3, len * 0.3) : 0
          const el = (
            <circle key={it.id} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={it.color} strokeWidth={hover === i ? stroke + 5 : stroke}
              strokeDasharray={`${ready ? Math.max(0, len - gap) : 0} ${C}`} strokeDashoffset={-acc}
              style={{ transition: `stroke-dasharray .8s cubic-bezier(.2,.8,.2,1) ${i * 60}ms, stroke-width .2s`, cursor: 'pointer' }}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} />
          )
          acc += len
          return el
        })}
      </svg>
      <div className="donut-center">
        <span>{h ? h.label : label}</span>
        <strong>{money(h ? h.value : total, true)}</strong>
        {h && <em>{Math.round((h.value / total) * 100)}%</em>}
      </div>
    </div>
  )
}

/** Anel de progresso */
export function Ring({ value, color, size = 56, stroke = 6, children }) {
  const [v, setV] = useState(0)
  useEffect(() => { const t = setTimeout(() => setV(Math.min(100, value)), 40); return () => clearTimeout(t) }, [value])
  const r = (size - stroke) / 2, C = 2 * Math.PI * r
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--track)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C - (v / 100) * C} transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)' }} />
      </svg>
      <div className="ring-c">{children}</div>
    </div>
  )
}

/** Linha suave com área (série principal + comparação opcional) */
function path(pts) {
  return pts.map((p, i) => {
    if (i === 0) return `M${p[0]},${p[1]}`
    const [px, py] = pts[i - 1], cx = (px + p[0]) / 2
    return `C${cx},${py} ${cx},${p[1]} ${p[0]},${p[1]}`
  }).join(' ')
}

export function Sparkline({ values, w = 160, h = 44, color = 'currentColor' }) {
  if (values.length < 2) return null
  const min = Math.min(...values), max = Math.max(...values), span = max - min || 1
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - 4 - ((v - min) / span) * (h - 8)])
  const d = path(pts)
  return (
    <svg className="spark" width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      <defs><linearGradient id="spk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".35" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={`${d} L${w},${h} L0,${h} Z`} fill="url(#spk)" className="spark-area" />
      <path d={d} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" className="spark-line" pathLength="1" />
      <circle cx={pts.at(-1)[0]} cy={pts.at(-1)[1]} r="3" fill={color} />
    </svg>
  )
}

export function PaceChart({ current, previous, days, labelCur = 'Este mês', labelPrev = 'Mês anterior', h = 200 }) {
  const [hover, setHover] = useState(null)
  const ref = useRef(null)
  const W = 600
  const max = Math.max(1, ...current, ...previous) * 1.1
  const xy = (arr) => arr.map((v, i) => [(i / (days - 1)) * W, h - (v / max) * (h - 10)])
  const pc = xy(current), pp = xy(previous)
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    const i = Math.round(((e.clientX - r.left) / r.width) * (days - 1))
    setHover(Math.max(0, Math.min(days - 1, i)))
  }
  const hi = hover ?? null
  return (
    <div className="pace" ref={ref} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg width="100%" height={h} viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none">
        <defs><linearGradient id="pace-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--neg)" stopOpacity=".22" /><stop offset="1" stopColor="var(--neg)" stopOpacity="0" /></linearGradient></defs>
        {[0.25, 0.5, 0.75].map((k) => <line key={k} x1="0" x2={W} y1={h * k} y2={h * k} stroke="var(--border)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />)}
        {pp.length > 1 && <path d={path(pp)} fill="none" stroke="var(--muted)" strokeWidth="1.5" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" opacity=".7" />}
        {pc.length > 1 && <>
          <path d={`${path(pc)} L${pc.at(-1)[0]},${h} L0,${h} Z`} fill="url(#pace-g)" className="pace-area" />
          <path d={path(pc)} fill="none" stroke="var(--neg)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" className="pace-line" pathLength="1" />
        </>}
        {hi != null && <line x1={(hi / (days - 1)) * W} x2={(hi / (days - 1)) * W} y1="0" y2={h} stroke="var(--border-strong)" vectorEffect="non-scaling-stroke" />}
      </svg>
      {hi != null && (
        <div className={`bar-tip pace-tip ${hi > days / 2 ? 'left' : ''}`} style={{ left: `${(hi / (days - 1)) * 100}%` }}>
          <strong>Dia {hi + 1}</strong>
          {hi < current.length && <span><i className="dot neg" />{labelCur} <b>{money(current[hi])}</b></span>}
          <span><i className="dot" style={{ background: 'var(--muted)' }} />{labelPrev} <b>{money(previous[hi] ?? 0)}</b></span>
        </div>
      )}
      <div className="pace-axis"><span>1</span><span>{Math.round(days / 2)}</span><span>{days}</span></div>
    </div>
  )
}
