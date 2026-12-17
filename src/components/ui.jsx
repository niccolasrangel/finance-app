import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, ChevronLeft, ChevronRight, Search, X, CalendarDays, CheckCircle2, AlertTriangle, Info } from 'lucide-react'
import { cls, MONTHS, parseISO, toISO, fmtDateLong, maskMoney, parseMoney } from '../utils'

// ---------- Presence: mantém montado durante a animação de saída ----------
function usePresence(open, ms = 180) {
  const [mounted, setMounted] = useState(open)
  const [closing, setClosing] = useState(false)
  useEffect(() => {
    if (open) { setMounted(true); setClosing(false); return }
    if (!mounted) return
    setClosing(true)
    const t = setTimeout(() => { setMounted(false); setClosing(false) }, ms)
    return () => clearTimeout(t)
  }, [open]) // eslint-disable-line
  return { mounted, closing }
}

// ---------- Modal ----------
export function Modal({ open, onClose, title, subtitle, children, footer, size = 'md', icon }) {
  const { mounted, closing } = usePresence(open, 200)
  const last = useRef({})
  if (open) last.current = { title, subtitle, children, footer, icon }
  ;({ title, subtitle, children, footer, icon } = last.current)
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape' && !document.querySelector('.popover')) onClose() }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open, onClose])
  if (!mounted) return null
  return createPortal(
    <div className={cls('modal-backdrop', closing && 'is-closing')} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={cls('modal', `modal-${size}`, closing && 'is-closing')} role="dialog" aria-modal="true">
        <div className="modal-head">
          {icon && <div className="modal-icon">{icon}</div>}
          <div className="modal-titles">
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar"><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Excluir' }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm" icon={<AlertTriangle size={18} />}
      footer={<>
        <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
        <button className="btn btn-danger" onClick={() => { onConfirm(); onClose() }}>{confirmLabel}</button>
      </>}>
      <p className="muted" style={{ margin: 0, lineHeight: 1.55 }}>{message}</p>
    </Modal>
  )
}

// ---------- Popover (portal, posicionamento fixo, nunca vaza da tela) ----------
export function Popover({ anchorRef, open, onClose, children, minWidth, matchWidth = true, className }) {
  const { mounted, closing } = usePresence(open, 140)
  const ref = useRef(null)
  const [pos, setPos] = useState({ top: -9999, left: -9999, origin: 'top' })

  const place = useCallback(() => {
    const a = anchorRef.current, p = ref.current
    if (!a || !p) return
    const r = a.getBoundingClientRect()
    const w = Math.max(matchWidth ? r.width : 0, minWidth || 0)
    const h = p.offsetHeight
    const vw = window.innerWidth, vh = window.innerHeight, gap = 6, margin = 8
    const below = vh - r.bottom - gap - margin
    const up = below < h && r.top > below
    let top = up ? r.top - gap - h : r.bottom + gap
    top = Math.max(margin, Math.min(top, vh - h - margin))
    let left = Math.min(r.left, vw - w - margin)
    left = Math.max(margin, left)
    setPos({ top, left, width: w, origin: up ? 'bottom' : 'top' })
  }, [anchorRef, minWidth, matchWidth])

  useLayoutEffect(() => { if (mounted) place() }, [mounted, place, children])
  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (ref.current?.contains(e.target) || anchorRef.current?.contains(e.target)) return
      onClose()
    }
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, onClose, place, anchorRef])

  if (!mounted) return null
  return createPortal(
    <div ref={ref} className={cls('popover', closing && 'is-closing', `from-${pos.origin}`, className)}
      style={{ top: pos.top, left: pos.left, width: pos.width }}>
      {children}
    </div>,
    document.body,
  )
}

// ---------- Select ----------
export function Select({ value, onChange, options, placeholder = 'Selecione', searchable = false, disabled, invalid }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [hi, setHi] = useState(0)
  const anchor = useRef(null)
  const listRef = useRef(null)
  const selected = options.find((o) => o.value === value)
  const filtered = options.filter((o) => o.label.toLowerCase().includes(q.toLowerCase()))

  useEffect(() => { if (open) { setQ(''); setHi(Math.max(0, options.findIndex((o) => o.value === value))) } }, [open]) // eslint-disable-line
  useEffect(() => { listRef.current?.querySelector(`[data-i="${hi}"]`)?.scrollIntoView({ block: 'nearest' }) }, [hi])

  const pick = (o) => { onChange(o.value); setOpen(false); anchor.current?.focus() }
  const onKey = (e) => {
    if (!open && ['ArrowDown', 'Enter', ' '].includes(e.key)) { e.preventDefault(); setOpen(true); return }
    if (!open) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(filtered.length - 1, h + 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(0, h - 1)) }
    if (e.key === 'Enter') { e.preventDefault(); filtered[hi] && pick(filtered[hi]) }
  }

  return (
    <>
      <button type="button" ref={anchor} disabled={disabled} className={cls('field select-trigger', open && 'is-open', invalid && 'is-invalid')}
        onClick={() => setOpen((o) => !o)} onKeyDown={onKey}>
        {selected ? <OptionLabel o={selected} /> : <span className="placeholder">{placeholder}</span>}
        <ChevronDown size={16} className="chev" />
      </button>
      <Popover anchorRef={anchor} open={open} onClose={() => setOpen(false)}>
        {searchable && (
          <div className="pop-search">
            <Search size={14} />
            <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setHi(0) }} onKeyDown={onKey} placeholder="Buscar..." />
          </div>
        )}
        <div className="pop-list" ref={listRef}>
          {filtered.length === 0 && <div className="pop-empty">Nada encontrado</div>}
          {filtered.map((o, i) => (
            <button type="button" key={o.value} data-i={i} className={cls('pop-item', i === hi && 'is-hi', o.value === value && 'is-sel')}
              onMouseEnter={() => setHi(i)} onClick={() => pick(o)}>
              <OptionLabel o={o} />
              {o.value === value && <Check size={15} className="pop-check" />}
            </button>
          ))}
        </div>
      </Popover>
    </>
  )
}

function OptionLabel({ o }) {
  return (
    <span className="opt-label">
      {o.color && <span className="dot" style={{ background: o.color }} />}
      {o.icon}
      <span className="ellipsis">{o.label}</span>
      {o.hint && <span className="opt-hint">{o.hint}</span>}
    </span>
  )
}

// ---------- MultiSelect ----------
export function MultiSelect({ values, onChange, options, placeholder = 'Todos', label }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const anchor = useRef(null)
  const filtered = options.filter((o) => o.label.toLowerCase().includes(q.toLowerCase()))
  const toggle = (v) => onChange(values.includes(v) ? values.filter((x) => x !== v) : [...values, v])
  const sel = options.filter((o) => values.includes(o.value))

  return (
    <>
      <button type="button" ref={anchor} className={cls('field select-trigger multi', open && 'is-open', sel.length && 'has-value')} onClick={() => { setOpen((o) => !o); setQ('') }}>
        {label && <span className="ms-label">{label}</span>}
        {sel.length === 0 && <span className="placeholder">{placeholder}</span>}
        {sel.length > 0 && (
          <span className="chips">
            {sel.slice(0, 2).map((o) => (
              <span key={o.value} className="chip">
                {o.color && <span className="dot" style={{ background: o.color }} />}
                <span className="ellipsis">{o.label}</span>
              </span>
            ))}
            {sel.length > 2 && <span className="chip chip-more">+{sel.length - 2}</span>}
          </span>
        )}
        {sel.length > 0
          ? <span className="ms-clear" role="button" onClick={(e) => { e.stopPropagation(); onChange([]) }}><X size={14} /></span>
          : <ChevronDown size={16} className="chev" />}
      </button>
      <Popover anchorRef={anchor} open={open} onClose={() => setOpen(false)} minWidth={260}>
        <div className="pop-search">
          <Search size={14} />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar..." />
        </div>
        <div className="pop-list">
          {filtered.length === 0 && <div className="pop-empty">Nada encontrado</div>}
          {filtered.map((o) => {
            const on = values.includes(o.value)
            return (
              <button type="button" key={o.value} className={cls('pop-item', on && 'is-sel')} onClick={() => toggle(o.value)}>
                <span className={cls('checkbox', on && 'on')}><Check size={12} strokeWidth={3} /></span>
                <OptionLabel o={o} />
              </button>
            )
          })}
        </div>
        <div className="pop-foot">
          <button type="button" className="link-btn" onClick={() => onChange(options.map((o) => o.value))}>Selecionar todos</button>
          <button type="button" className="link-btn" onClick={() => onChange([])}>Limpar</button>
        </div>
      </Popover>
    </>
  )
}

// ---------- DatePicker ----------
export function DatePicker({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const anchor = useRef(null)
  const sel = parseISO(value)
  const [view, setView] = useState({ y: sel.getFullYear(), m: sel.getMonth() })
  useEffect(() => { if (open) setView({ y: sel.getFullYear(), m: sel.getMonth() }) }, [open]) // eslint-disable-line

  const first = new Date(view.y, view.m, 1)
  const start = new Date(view.y, view.m, 1 - first.getDay())
  const days = Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i))
  const todayS = toISO(new Date())
  const move = (d) => { const n = new Date(view.y, view.m + d, 1); setView({ y: n.getFullYear(), m: n.getMonth() }) }

  return (
    <>
      <button type="button" ref={anchor} className={cls('field select-trigger', open && 'is-open')} onClick={() => setOpen((o) => !o)}>
        <span className="opt-label"><CalendarDays size={15} className="muted" /><span className="ellipsis">{fmtDateLong(value)}</span></span>
        <ChevronDown size={16} className="chev" />
      </button>
      <Popover anchorRef={anchor} open={open} onClose={() => setOpen(false)} minWidth={280} matchWidth={false}>
        <div className="cal">
          <div className="cal-head">
            <button type="button" className="icon-btn sm" onClick={() => move(-1)}><ChevronLeft size={16} /></button>
            <strong>{MONTHS[view.m]} {view.y}</strong>
            <button type="button" className="icon-btn sm" onClick={() => move(1)}><ChevronRight size={16} /></button>
          </div>
          <div className="cal-grid">
            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => <span key={i} className="cal-wd">{d}</span>)}
            {days.map((d) => {
              const iso = toISO(d)
              return (
                <button type="button" key={iso}
                  className={cls('cal-day', d.getMonth() !== view.m && 'out', iso === todayS && 'today', iso === value && 'sel')}
                  onClick={() => { onChange(iso); setOpen(false) }}>{d.getDate()}</button>
              )
            })}
          </div>
          <div className="pop-foot">
            <button type="button" className="link-btn" onClick={() => { onChange(todayS); setOpen(false) }}>Hoje</button>
          </div>
        </div>
      </Popover>
    </>
  )
}

// ---------- MoneyInput ----------
export function MoneyInput({ value, onChange, autoFocus, invalid, big }) {
  return (
    <div className={cls('field money', invalid && 'is-invalid', big && 'big')}>
      <span className="prefix">R$</span>
      <input inputMode="numeric" autoFocus={autoFocus} placeholder="0,00" value={maskMoney(value)}
        onChange={(e) => onChange(parseMoney(e.target.value))} />
    </div>
  )
}

// ---------- Segmented ----------
export function Segmented({ value, onChange, options, size }) {
  const ref = useRef(null)
  const [ind, setInd] = useState({ left: 0, width: 0 })
  useLayoutEffect(() => {
    const el = ref.current?.querySelector('.is-active')
    if (el) setInd({ left: el.offsetLeft, width: el.offsetWidth })
  }, [value, options.length])
  return (
    <div className={cls('segmented', size)} ref={ref}>
      <span className="seg-ind" style={{ transform: `translateX(${ind.left}px)`, width: ind.width }} />
      {options.map((o) => (
        <button type="button" key={o.value} className={cls(o.value === value && 'is-active', o.tone)} onClick={() => onChange(o.value)}>
          {o.icon}{o.label}
        </button>
      ))}
    </div>
  )
}

// ---------- Field wrapper ----------
export function Field({ label, children, error, hint }) {
  return (
    <div className="form-field">
      <span className="form-label">{label}{hint && <em>{hint}</em>}</span>
      {children}
      <span className={cls('form-error', error && 'show')}>{error || ' '}</span>
    </div>
  )
}

// ---------- Progress ----------
export function Progress({ value, color, height = 8 }) {
  const [w, setW] = useState(0)
  useEffect(() => { const t = requestAnimationFrame(() => setW(Math.min(100, value))); return () => cancelAnimationFrame(t) }, [value])
  return (
    <div className="progress" style={{ height }}>
      <div className="progress-bar" style={{ width: `${w}%`, background: color }} />
    </div>
  )
}

// ---------- Count up ----------
export function useCountUp(target, ms = 700) {
  const [v, setV] = useState(target)
  const from = useRef(0)
  useEffect(() => {
    const start = performance.now(), a = from.current
    let raf
    const step = (t) => {
      const k = Math.min(1, (t - start) / ms)
      const e = 1 - Math.pow(1 - k, 3)
      setV(a + (target - a) * e)
      if (k < 1) raf = requestAnimationFrame(step)
      else from.current = target
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); from.current = target }
  }, [target, ms])
  return v
}

// ---------- Toasts ----------
const ToastCtx = createContext(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const push = useCallback((msg, tone = 'success') => {
    const id = Math.random()
    setItems((l) => [...l, { id, msg, tone }])
    setTimeout(() => setItems((l) => l.map((t) => (t.id === id ? { ...t, out: true } : t))), 2600)
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 2900)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      {createPortal(
        <div className="toasts">
          {items.map((t) => (
            <div key={t.id} className={cls('toast', t.tone, t.out && 'out')}>
              {t.tone === 'success' ? <CheckCircle2 size={17} /> : <Info size={17} />}
              {t.msg}
            </div>
          ))}
        </div>,
        document.body,
      )}
    </ToastCtx.Provider>
  )
}

export function Empty({ icon, title, text, action }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <strong>{title}</strong>
      {text && <p>{text}</p>}
      {action}
    </div>
  )
}

export function Switch({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={cls('switch', on && 'on')} onClick={() => onChange(!on)}>
      <span />
    </button>
  )
}
