import { useState } from 'react'
import { Plus, Pencil, Trash2, Target, Wallet, CalendarClock, ArrowUpDown } from 'lucide-react'
import { useStore } from '../store'
import { PageHeader, SectionHead } from '../components/layout'
import { Progress, ConfirmDialog, Empty, useToast } from '../components/ui'
import { GoalModal, ContributeModal, BudgetModal } from '../components/forms'
import { Ring } from '../components/charts'
import { Icon } from '../icons'
import { money, pct, parseISO, fmtDateLong, inMonth, MONTHS } from '../utils'

const monthsLeft = (iso) => {
  const d = parseISO(iso), n = new Date()
  return Math.max(0, (d.getFullYear() - n.getFullYear()) * 12 + d.getMonth() - n.getMonth())
}

export default function Goals({ period }) {
  const { goals, budgets, transactions, catById, dispatch } = useStore()
  const toast = useToast()
  const [goalModal, setGoalModal] = useState(null)
  const [contrib, setContrib] = useState(null)
  const [budgetModal, setBudgetModal] = useState(null)
  const [confirm, setConfirm] = useState(null)

  const totalTarget = goals.reduce((a, g) => a + g.target, 0)
  const totalSaved = goals.reduce((a, g) => a + g.current, 0)

  return (
    <div className="page">
      <PageHeader title="Metas" subtitle="Objetivos de economia e limites de gastos">
        <button className="btn btn-soft" onClick={() => setBudgetModal({})}><Wallet size={16} />Novo limite</button>
        <button className="btn btn-primary" onClick={() => setGoalModal({})}><Plus size={16} />Nova meta</button>
      </PageHeader>

      <SectionHead title="Objetivos" subtitle={goals.length ? `${money(totalSaved)} guardados de ${money(totalTarget)} · ${pct(totalSaved, totalTarget)}% do total` : 'Crie objetivos e acompanhe a evolução.'}>
        {goals.length > 0 && <div className="overall"><Progress value={pct(totalSaved, totalTarget)} color="var(--accent)" height={6} /></div>}
      </SectionHead>

      {goals.length === 0 ? (
        <div className="card"><Empty icon={<Target size={22} />} title="Nenhuma meta" text="Que tal começar uma reserva de emergência?"
          action={<button className="btn btn-primary" onClick={() => setGoalModal({})}><Plus size={16} />Nova meta</button>} /></div>
      ) : (
        <div className="goal-grid">
          {goals.map((g, i) => {
            const p = pct(g.current, g.target)
            const left = Math.max(0, g.target - g.current)
            const ml = monthsLeft(g.deadline)
            const done = g.current >= g.target
            return (
              <div key={g.id} className="card goal-card anim" style={{ animationDelay: `${i * 50}ms`, '--c': g.color }}>
                <div className="goal-top">
                  <Ring value={p} color={g.color} size={64} stroke={7}><b>{p}%</b></Ring>
                  <div className="grow min0">
                    <div className="goal-name"><Icon name={g.icon} size={15} style={{ color: g.color }} /><strong className="clamp-2">{g.name}</strong></div>
                    <div className="goal-amount">{money(g.current)}</div>
                    <span className="muted small">de {money(g.target)}</span>
                  </div>
                  <div className="row-actions show col">
                    <button className="icon-btn sm" onClick={() => setGoalModal({ initial: g })} title="Editar"><Pencil size={15} /></button>
                    <button className="icon-btn sm danger" onClick={() => setConfirm({ kind: 'goal', item: g })} title="Excluir"><Trash2 size={15} /></button>
                  </div>
                </div>
                <div className="goal-meta">
                  <span><CalendarClock size={14} />{fmtDateLong(g.deadline)}</span>
                  {done ? <span className="badge success">Concluída 🎉</span>
                    : <span className="muted">{ml > 0 ? `${money(left / ml, true)}/mês por ${ml} ${ml > 1 ? 'meses' : 'mês'}` : `Faltam ${money(left, true)}`}</span>}
                </div>
                <button className="btn btn-soft full" onClick={() => setContrib(g)}><ArrowUpDown size={15} />Guardar / resgatar</button>
              </div>
            )
          })}
        </div>
      )}

      <SectionHead title="Limites de gastos" subtitle={`Quanto você já usou do orçamento em ${MONTHS[period.m].toLowerCase()}.`} />
      {budgets.length === 0 ? (
        <div className="card"><Empty icon={<Wallet size={22} />} title="Sem limites" text="Defina um teto mensal para categorias de saída."
          action={<button className="btn btn-primary" onClick={() => setBudgetModal({})}><Plus size={16} />Novo limite</button>} /></div>
      ) : (
        <div className="card">
          {budgets.map((b, i) => {
            const c = catById[b.categoryId]; if (!c) return null
            const used = transactions.filter((t) => t.categoryId === c.id && t.type === 'expense' && inMonth(t.date, period.y, period.m)).reduce((a, t) => a + t.amount, 0)
            const p = pct(used, b.limit)
            const status = p > 100 ? ['danger', 'Estourado'] : p >= 80 ? ['warn', 'Atenção'] : ['success', 'No controle']
            return (
              <div key={b.id} className="budget-row row-anim" style={{ animationDelay: `${i * 40}ms` }}>
                <span className="cat-badge" style={{ '--c': c.color }}><Icon name={c.icon} size={16} /></span>
                <div className="budget-info">
                  <div className="row-between">
                    <strong className="ellipsis">{c.name}</strong>
                    <span className={`badge ${status[0]}`}>{status[1]}</span>
                  </div>
                  <Progress value={p} color={p > 100 ? 'var(--neg)' : p >= 80 ? 'var(--warn)' : c.color} height={8} />
                  <div className="row-between small muted">
                    <span>{money(used)} usados · {p}%</span>
                    <span>{used <= b.limit ? `Restam ${money(b.limit - used)}` : `${money(used - b.limit)} acima`} · limite {money(b.limit)}</span>
                  </div>
                </div>
                <div className="row-actions">
                  <button className="icon-btn sm" onClick={() => setBudgetModal({ initial: b })} title="Editar"><Pencil size={15} /></button>
                  <button className="icon-btn sm danger" onClick={() => setConfirm({ kind: 'budget', item: b, name: c.name })} title="Excluir"><Trash2 size={15} /></button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <GoalModal open={!!goalModal} onClose={() => setGoalModal(null)} initial={goalModal?.initial} />
      <ContributeModal open={!!contrib} onClose={() => setContrib(null)} goal={contrib} />
      <BudgetModal open={!!budgetModal} onClose={() => setBudgetModal(null)} initial={budgetModal?.initial} />
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)}
        title={confirm?.kind === 'goal' ? 'Excluir meta' : 'Excluir limite'}
        message={confirm?.kind === 'goal' ? `A meta "${confirm.item.name}" será removida.` : `O limite de "${confirm?.name}" será removido.`}
        onConfirm={() => {
          if (confirm.kind === 'goal') dispatch({ type: 'goal/delete', id: confirm.item.id })
          else dispatch({ type: 'budget/delete', id: confirm.item.id })
          toast(confirm.kind === 'goal' ? 'Meta excluída' : 'Limite excluído')
        }} />
    </div>
  )
}
