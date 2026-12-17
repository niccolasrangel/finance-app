import { useMemo, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, PiggyBank, Plus, ArrowRight, Receipt, Eye, EyeOff, TrendingUp, TrendingDown, Flame, RotateCcw, Wallet } from 'lucide-react'
import { useStore, ACCOUNTS } from '../store'
import { PageHeader, MonthNav, Kpi } from '../components/layout'
import { BarsChart, Donut, Ring, Sparkline, PaceChart } from '../components/charts'
import { Progress, Empty, Segmented, MultiSelect, useCountUp } from '../components/ui'
import { TransactionModal } from '../components/forms'
import { Icon } from '../icons'
import { money, inMonth, shiftMonth, monthKey, MONTHS, MONTHS_SHORT, fmtDate, pct, cls } from '../utils'

const RANGES = [
  { value: 1, label: 'Mês' },
  { value: 3, label: '3M' },
  { value: 6, label: '6M' },
  { value: 12, label: '12M' },
]
const VIEWS = [
  { value: 'expense', label: 'Saídas' },
  { value: 'income', label: 'Entradas' },
]
const sum = (l, type) => l.filter((t) => t.type === type).reduce((a, t) => a + t.amount, 0)
const daysIn = (y, m) => new Date(y, m + 1, 0).getDate()

function BalanceCard({ total, monthResult, spark, accounts, delay }) {
  const [hidden, setHidden] = useState(false)
  const v = useCountUp(total)
  return (
    <div className="hero-card anim" style={{ animationDelay: `${delay}ms` }}>
      <div className="hero-glow" />
      <div className="hero-top">
        <span className="hero-label"><Wallet size={15} />Saldo total</span>
        <button className="hero-eye" onClick={() => setHidden((h) => !h)} aria-label={hidden ? 'Mostrar saldo' : 'Ocultar saldo'}>
          {hidden ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      <div className={cls('hero-value', hidden && 'is-hidden')}>{hidden ? 'R$ ••••••' : money(v)}</div>
      <div className="hero-sub">
        <span className={cls('hero-chip', monthResult >= 0 ? 'up' : 'down')}>
          {monthResult >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          {hidden ? '••••' : `${monthResult >= 0 ? '+' : '−'} ${money(Math.abs(monthResult))}`}
        </span>
        <span>resultado no mês</span>
      </div>
      <div className="hero-spark"><Sparkline values={spark} color="var(--accent)" /></div>
      <div className="hero-accounts">
        {accounts.map((a) => (
          <div key={a.name} className="hero-acc">
            <span className="ellipsis">{a.name}</span>
            <b className="ellipsis">{hidden ? '••••' : money(a.value, true)}</b>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Dashboard({ period, setPeriod, go }) {
  const { transactions, catById, goals, budgets } = useStore()
  const [modal, setModal] = useState(null)
  const [range, setRange] = useState(1)
  const [accs, setAccs] = useState([])
  const [view, setView] = useState('expense')

  const base = useMemo(() => (accs.length ? transactions.filter((t) => accs.includes(t.account)) : transactions), [transactions, accs])
  const inRange = (end, n) => {
    const start = shiftMonth(end, -(n - 1))
    const a = monthKey(start.y, start.m), b = monthKey(end.y, end.m)
    return base.filter((t) => { const k = t.date.slice(0, 7); return k >= a && k <= b })
  }
  const cur = useMemo(() => inRange(period, range), [base, period, range]) // eslint-disable-line
  const prev = useMemo(() => inRange(shiftMonth(period, -range), range), [base, period, range]) // eslint-disable-line

  const income = sum(cur, 'income'), expense = sum(cur, 'expense'), result = income - expense
  const pIncome = sum(prev, 'income'), pExpense = sum(prev, 'expense')
  const savings = income > 0 ? Math.max(0, (result / income) * 100) : 0
  const delta = (a, b) => (b ? Math.round(((a - b) / b) * 100) : 0)
  const rangeLabel = range === 1 ? MONTHS[period.m] : `últimos ${range} meses`
  const cmpLabel = range === 1 ? 'vs. mês anterior' : `vs. ${range} meses anteriores`

  // Saldo acumulado até o fim do período
  const endKey = monthKey(period.y, period.m)
  const upTo = base.filter((t) => t.date.slice(0, 7) <= endKey)
  const total = sum(upTo, 'income') - sum(upTo, 'expense')
  const monthTx = base.filter((t) => inMonth(t.date, period.y, period.m))
  const monthResult = sum(monthTx, 'income') - sum(monthTx, 'expense')
  const spark = Array.from({ length: 8 }, (_, i) => {
    const p = shiftMonth(period, i - 7), k = monthKey(p.y, p.m)
    const l = base.filter((t) => t.date.slice(0, 7) <= k)
    return sum(l, 'income') - sum(l, 'expense')
  })
  const accountBalances = (accs.length ? accs : ACCOUNTS).map((name) => {
    const l = upTo.filter((t) => t.account === name)
    return { name, value: sum(l, 'income') - sum(l, 'expense') }
  })

  const nBars = Math.max(6, range)
  const series = Array.from({ length: nBars }, (_, i) => {
    const p = shiftMonth(period, i - (nBars - 1))
    const l = base.filter((t) => inMonth(t.date, p.y, p.m))
    return { label: MONTHS_SHORT[p.m], full: `${MONTHS[p.m]} ${p.y}`, income: sum(l, 'income'), expense: sum(l, 'expense'), current: i >= nBars - range }
  })

  const viewTotal = view === 'expense' ? expense : income
  const byCat = Object.values(cur.filter((t) => t.type === view).reduce((acc, t) => {
    const c = catById[t.categoryId]; if (!c) return acc
    acc[c.id] = acc[c.id] || { id: c.id, label: c.name, color: c.color, icon: c.icon, value: 0, count: 0 }
    acc[c.id].value += t.amount; acc[c.id].count++
    return acc
  }, {})).sort((a, b) => b.value - a.value)

  // Ritmo de gastos: acumulado dia a dia, mês atual x anterior
  const pm = shiftMonth(period, -1)
  const cumulative = (y, m, n) => {
    const l = base.filter((t) => t.type === 'expense' && inMonth(t.date, y, m))
    let acc = 0
    return Array.from({ length: n }, (_, d) => { acc += l.filter((t) => +t.date.slice(8) === d + 1).reduce((a, t) => a + t.amount, 0); return acc })
  }
  const dim = daysIn(period.y, period.m)
  const now = new Date()
  const isCurrent = now.getFullYear() === period.y && now.getMonth() === period.m
  const curPace = cumulative(period.y, period.m, isCurrent ? now.getDate() : dim)
  const prevPace = cumulative(pm.y, pm.m, dim)
  const spentSoFar = curPace.at(-1) || 0, prevSameDay = prevPace[curPace.length - 1] || 0
  const projected = isCurrent && curPace.length ? (spentSoFar / curPace.length) * dim : spentSoFar

  const topExpenses = [...cur].filter((t) => t.type === 'expense').sort((a, b) => b.amount - a.amount).slice(0, 4)
  const recent = [...cur].filter((t) => t.type === view).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6)
  const filtered = range !== 1 || accs.length > 0 || view !== 'expense'

  const Delta = ({ v, invert }) => {
    if (!v) return <span className="muted">sem variação</span>
    const good = invert ? v < 0 : v > 0
    return <span><b className={good ? 'pos-t' : 'neg-t'}>{v > 0 ? '+' : ''}{v}%</b> <span className="muted">{cmpLabel}</span></span>
  }
  const TxRow = ({ t }) => {
    const c = catById[t.categoryId]
    return (
      <li onClick={() => setModal({ initial: t })}>
        <span className="cat-badge" style={{ '--c': c?.color }}><Icon name={c?.icon} size={16} /></span>
        <div className="tx-main">
          <strong className="ellipsis">{t.description}</strong>
          <span className="muted ellipsis">{c?.name} · {t.account} · {fmtDate(t.date)}</span>
        </div>
        <span className={cls('amount', t.type === 'income' ? 'pos-t' : '')}>{t.type === 'income' ? '+' : '−'} {money(t.amount)}</span>
      </li>
    )
  }

  return (
    <div className="page">
      <PageHeader title="Olá! 👋" subtitle="Aqui está o resumo das suas finanças">
        <MonthNav period={period} setPeriod={setPeriod} />
        <button className="btn btn-primary" onClick={() => setModal({})}><Plus size={16} />Novo lançamento</button>
      </PageHeader>

      <div className="filter-bar anim">
        <Segmented value={range} onChange={setRange} options={RANGES} />
        <div className="filter-acc"><MultiSelect values={accs} onChange={setAccs} options={ACCOUNTS.map((a) => ({ value: a, label: a }))} placeholder="Todas as contas" label="Contas" /></div>
        <Segmented value={view} onChange={setView} options={VIEWS.map((o) => ({ ...o, tone: o.value === 'expense' ? 'neg' : 'pos' }))} />
        {filtered && <button className="btn btn-ghost sm filter-reset" onClick={() => { setRange(1); setAccs([]); setView('expense') }}><RotateCcw size={14} />Limpar</button>}
      </div>

      <div className="hero-grid">
        <BalanceCard total={total} monthResult={monthResult} spark={spark} accounts={accountBalances} delay={0} />
        <div className="hero-kpis">
          <Kpi delay={60} icon={<ArrowDownLeft size={16} />} label={`Entradas · ${rangeLabel}`} value={income} tone="pos-t" foot={<Delta v={delta(income, pIncome)} />} />
          <Kpi delay={110} icon={<ArrowUpRight size={16} />} label={`Saídas · ${rangeLabel}`} value={expense} foot={<Delta v={delta(expense, pExpense)} invert />} />
          <Kpi delay={160} icon={<PiggyBank size={16} />} label="Taxa de poupança" value={savings} isMoney={false} tone="accent-t"
            foot={<span className="muted">{money(result)} ficaram com você</span>} />
          <Kpi delay={210} icon={<Flame size={16} />} label={isCurrent ? 'Projeção de gastos' : 'Gasto do mês'} value={projected}
            foot={<span className="muted">{isCurrent ? `no ritmo atual, até dia ${dim}` : MONTHS[period.m]}</span>} />
        </div>
      </div>

      <div className="grid-2-1">
        <div className="card pad anim" style={{ animationDelay: '120ms' }}>
          <div className="card-title">
            <div><h3>Fluxo de caixa</h3><p>Últimos {nBars} meses{range > 1 && ' · destaque no período filtrado'}</p></div>
            <div className="legend"><span><i className="dot pos" />Entradas</span><span><i className="dot neg" />Saídas</span></div>
          </div>
          <BarsChart data={series} key={`${period.y}-${period.m}-${nBars}-${accs.join()}`} />
        </div>
        <div className="card pad anim" style={{ animationDelay: '170ms' }}>
          <div className="card-title"><div><h3>{view === 'expense' ? 'Gastos' : 'Receitas'} por categoria</h3><p className="ellipsis">{rangeLabel}</p></div></div>
          {byCat.length === 0 ? <Empty icon={<Receipt size={20} />} title="Sem dados" text="Nada neste período com os filtros atuais." /> : (
            <div className="donut-wrap">
              <Donut items={byCat} total={viewTotal} label={view === 'expense' ? 'Gasto total' : 'Recebido'} />
              <ul className="cat-legend">
                {byCat.slice(0, 5).map((c) => (
                  <li key={c.id}>
                    <span className="dot" style={{ background: c.color }} />
                    <span className="ellipsis">{c.label}</span>
                    <b>{pct(c.value, viewTotal)}%</b>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="grid-2-1">
        <div className="card pad anim" style={{ animationDelay: '220ms' }}>
          <div className="card-title">
            <div><h3>Ritmo de gastos</h3><p>Acumulado por dia em {MONTHS[period.m]} x {MONTHS[pm.m]}</p></div>
            <div className="pace-stat">
              <strong>{money(spentSoFar, true)}</strong>
              {prevSameDay > 0 && <span className={spentSoFar <= prevSameDay ? 'pos-t' : 'neg-t'}>{spentSoFar <= prevSameDay ? '▼' : '▲'} {Math.abs(delta(spentSoFar, prevSameDay))}% no mesmo dia</span>}
            </div>
          </div>
          <PaceChart key={`${period.y}-${period.m}-${accs.join()}`} current={curPace} previous={prevPace} days={dim} labelCur={MONTHS[period.m]} labelPrev={MONTHS[pm.m]} />
        </div>
        <div className="card anim" style={{ animationDelay: '260ms' }}>
          <div className="card-title pad-x"><div><h3>Maiores gastos</h3><p className="ellipsis">{rangeLabel}</p></div></div>
          {topExpenses.length === 0 ? <Empty icon={<Receipt size={20} />} title="Sem gastos" text="Nenhuma saída no período." /> : (
            <ul className="top-list">
              {topExpenses.map((t, i) => {
                const c = catById[t.categoryId]
                return (
                  <li key={t.id} style={{ animationDelay: `${300 + i * 50}ms` }} onClick={() => setModal({ initial: t })}>
                    <span className="rank">{i + 1}</span>
                    <div className="tx-main"><strong className="ellipsis">{t.description}</strong><span className="muted ellipsis">{c?.name} · {fmtDate(t.date)}</span></div>
                    <div className="top-amt"><b>{money(t.amount)}</b><Progress value={pct(t.amount, topExpenses[0].amount)} color={c?.color} height={4} /></div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="grid-2-1">
        <div className="card anim" style={{ animationDelay: '300ms' }}>
          <div className="card-title pad-x">
            <div><h3>Últimas {view === 'expense' ? 'saídas' : 'entradas'}</h3><p className="ellipsis">{rangeLabel}{accs.length > 0 && ` · ${accs.join(', ')}`}</p></div>
            <button className="btn btn-ghost sm" onClick={() => go('transactions')}>Ver todos<ArrowRight size={14} /></button>
          </div>
          {recent.length === 0 ? <Empty icon={<Receipt size={20} />} title="Nada por aqui" text="Nenhum lançamento com esses filtros." /> : (
            <ul className="tx-list">{recent.map((t) => <TxRow key={t.id} t={t} />)}</ul>
          )}
        </div>

        <div className="stack">
          <div className="card pad anim" style={{ animationDelay: '340ms' }}>
            <div className="card-title">
              <div><h3>Metas</h3><p>Progresso dos objetivos</p></div>
              <button className="btn btn-ghost sm" onClick={() => go('goals')}>Ver<ArrowRight size={14} /></button>
            </div>
            <div className="mini-goals">
              {goals.slice(0, 3).map((g) => {
                const p = pct(g.current, g.target)
                return (
                  <div key={g.id} className="mini-goal">
                    <Ring value={p} color={g.color} size={44} stroke={5}><Icon name={g.icon} size={15} style={{ color: g.color }} /></Ring>
                    <div className="grow">
                      <strong className="ellipsis">{g.name}</strong>
                      <span className="muted">{money(g.current, true)} de {money(g.target, true)}</span>
                    </div>
                    <b>{p}%</b>
                  </div>
                )
              })}
              {goals.length === 0 && <span className="muted small">Nenhuma meta criada.</span>}
            </div>
          </div>
          <div className="card pad anim" style={{ animationDelay: '380ms' }}>
            <div className="card-title"><div><h3>Limites de gastos</h3><p>Uso do orçamento em {MONTHS[period.m]}</p></div></div>
            <div className="budgets-mini">
              {budgets.map((b) => {
                const c = catById[b.categoryId]; if (!c) return null
                const used = monthTx.filter((t) => t.categoryId === c.id && t.type === 'expense').reduce((a, t) => a + t.amount, 0)
                const p = pct(used, b.limit)
                return (
                  <div key={b.id}>
                    <div className="row-between small">
                      <span className="ellipsis"><span className="dot" style={{ background: c.color }} />{c.name}</span>
                      <span className={p > 100 ? 'neg-t' : 'muted'}>{money(used, true)} / {money(b.limit, true)}</span>
                    </div>
                    <Progress value={p} color={p > 100 ? 'var(--neg)' : p > 80 ? 'var(--warn)' : c.color} height={6} />
                  </div>
                )
              })}
              {budgets.length === 0 && <span className="muted small">Nenhum limite definido.</span>}
            </div>
          </div>
        </div>
      </div>

      <TransactionModal open={!!modal} onClose={() => setModal(null)} initial={modal?.initial} />
    </div>
  )
}
