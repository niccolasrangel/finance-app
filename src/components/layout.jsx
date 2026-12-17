import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react'
import { MONTHS, shiftMonth } from '../utils'
import { useCountUp } from './ui'
import { money } from '../utils'

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="page-actions">{children}</div>}
    </div>
  )
}

export function MonthNav({ period, setPeriod }) {
  return (
    <div className="month-nav">
      <button className="icon-btn bordered" onClick={() => setPeriod(shiftMonth(period, -1))} aria-label="Mês anterior"><ChevronLeft size={17} /></button>
      <div className="month-pill" key={`${period.y}-${period.m}`}>
        <CalendarDays size={16} />
        <span>{MONTHS[period.m]} {period.y}</span>
      </div>
      <button className="icon-btn bordered" onClick={() => setPeriod(shiftMonth(period, 1))} aria-label="Próximo mês"><ChevronRight size={17} /></button>
    </div>
  )
}

export function Kpi({ icon, label, value, foot, tone, delay = 0, isMoney = true }) {
  const v = useCountUp(value)
  return (
    <div className="card kpi" style={{ animationDelay: `${delay}ms` }}>
      <div className="kpi-head"><span className="kpi-icon">{icon}</span>{label}</div>
      <div className={`kpi-value ${tone || ''}`}>{isMoney ? money(v) : `${Math.round(v)}%`}</div>
      <div className="kpi-foot">{foot}</div>
    </div>
  )
}

export function SectionHead({ title, subtitle, children }) {
  return (
    <div className="section-head">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="section-actions">{children}</div>}
    </div>
  )
}
