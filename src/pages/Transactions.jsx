import { useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2, Receipt, ArrowDownLeft, ArrowUpRight, X, Check } from 'lucide-react'
import { useStore, ACCOUNTS } from '../store'
import { PageHeader, MonthNav } from '../components/layout'
import { MultiSelect, Segmented, ConfirmDialog, Empty, useToast } from '../components/ui'
import { TransactionModal } from '../components/forms'
import { Icon } from '../icons'
import { money, inMonth, fmtDate, cls, MONTHS } from '../utils'

export default function Transactions({ period, setPeriod }) {
  const { transactions, categories, catById, dispatch } = useStore()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [type, setType] = useState('all')
  const [cats, setCats] = useState([])
  const [accs, setAccs] = useState([])
  const [modal, setModal] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [selected, setSelected] = useState([])

  const month = useMemo(() => transactions.filter((t) => inMonth(t.date, period.y, period.m)), [transactions, period])
  const rows = useMemo(() => month
    .filter((t) => type === 'all' || t.type === type)
    .filter((t) => !cats.length || cats.includes(t.categoryId))
    .filter((t) => !accs.length || accs.includes(t.account))
    .filter((t) => !q || t.description.toLowerCase().includes(q.toLowerCase()) || catById[t.categoryId]?.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date) || b.amount - a.amount), [month, type, cats, accs, q, catById])

  const inc = rows.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0)
  const exp = rows.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0)
  const filtersOn = q || type !== 'all' || cats.length || accs.length
  const allSel = rows.length > 0 && rows.every((r) => selected.includes(r.id))
  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  const catOpts = categories
    .filter((c) => type === 'all' || c.type === type)
    .map((c) => ({ value: c.id, label: c.name, color: c.color, hint: c.type === 'income' ? 'entrada' : 'saída' }))

  return (
    <div className="page">
      <PageHeader title="Lançamentos" subtitle="Entradas e saídas do período">
        <MonthNav period={period} setPeriod={(p) => { setPeriod(p); setSelected([]) }} />
        <button className="btn btn-primary" onClick={() => setModal({})}><Plus size={16} />Novo lançamento</button>
      </PageHeader>

      <div className="summary-strip anim">
        <div><span className="muted">Entradas</span><strong className="pos-t">{money(inc)}</strong></div>
        <div><span className="muted">Saídas</span><strong className="neg-t">{money(exp)}</strong></div>
        <div><span className="muted">Saldo</span><strong>{money(inc - exp)}</strong></div>
        <div><span className="muted">Lançamentos</span><strong>{rows.length}</strong></div>
      </div>

      <div className="card anim" style={{ animationDelay: '60ms' }}>
        <div className="toolbar">
          <div className="search">
            <Search size={15} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar descrição ou categoria" />
            {q && <button className="icon-btn xs" onClick={() => setQ('')}><X size={13} /></button>}
          </div>
          <Segmented value={type} onChange={(v) => { setType(v); setCats([]) }}
            options={[{ value: 'all', label: 'Todos' }, { value: 'income', label: 'Entradas', tone: 'pos' }, { value: 'expense', label: 'Saídas', tone: 'neg' }]} />
          <div className="toolbar-ms"><MultiSelect label="Categorias" values={cats} onChange={setCats} options={catOpts} /></div>
          <div className="toolbar-ms"><MultiSelect label="Contas" values={accs} onChange={setAccs} options={ACCOUNTS.map((a) => ({ value: a, label: a }))} /></div>
          {filtersOn ? <button className="btn btn-ghost sm" onClick={() => { setQ(''); setType('all'); setCats([]); setAccs([]) }}>Limpar filtros</button> : null}
        </div>

        <div className={cls('bulk-bar', selected.length && 'show')}>
          <span><b>{selected.length}</b> selecionado(s)</span>
          <button className="btn btn-ghost sm" onClick={() => setSelected([])}>Cancelar</button>
          <button className="btn btn-danger sm" onClick={() => setConfirm({ ids: selected })}><Trash2 size={14} />Excluir</button>
        </div>

        {rows.length === 0 ? (
          <Empty icon={<Receipt size={22} />} title={filtersOn ? 'Nenhum resultado' : `Sem lançamentos em ${MONTHS[period.m].toLowerCase()}`}
            text={filtersOn ? 'Ajuste os filtros para ver mais lançamentos.' : 'Comece registrando uma entrada ou saída.'}
            action={!filtersOn && <button className="btn btn-primary" onClick={() => setModal({})}><Plus size={16} />Novo lançamento</button>} />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th className="col-check">
                    <button className={cls('checkbox', allSel && 'on')} onClick={() => setSelected(allSel ? [] : rows.map((r) => r.id))}><Check size={12} strokeWidth={3} /></button>
                  </th>
                  <th>Descrição</th>
                  <th>Categoria</th>
                  <th>Data</th>
                  <th>Conta</th>
                  <th className="right">Valor</th>
                  <th className="col-actions" />
                </tr>
              </thead>
              <tbody>
                {rows.map((t, i) => {
                  const c = catById[t.categoryId]
                  const sub = c?.subs.find((s) => s.id === t.subId)
                  const on = selected.includes(t.id)
                  return (
                    <tr key={t.id} className={cls('row-anim', on && 'is-sel')} style={{ animationDelay: `${Math.min(i, 12) * 22}ms` }} onClick={() => setModal({ initial: t })}>
                      <td className="col-check" onClick={(e) => { e.stopPropagation(); toggle(t.id) }}>
                        <span className={cls('checkbox', on && 'on')}><Check size={12} strokeWidth={3} /></span>
                      </td>
                      <td>
                        <div className="cell-main">
                          <span className={cls('type-ico', t.type)}>{t.type === 'income' ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}</span>
                          <strong className="ellipsis">{t.description}</strong>
                        </div>
                      </td>
                      <td>
                        <div className="cell-cat">
                          <span className="cat-badge sm" style={{ '--c': c?.color }}><Icon name={c?.icon} size={13} /></span>
                          <div className="ellipsis">
                            <span>{c?.name}</span>
                            {sub && <span className="muted"> · {sub.name}</span>}
                          </div>
                        </div>
                      </td>
                      <td className="muted nowrap">{fmtDate(t.date)}</td>
                      <td><span className="tag">{t.account}</span></td>
                      <td className={cls('right nowrap amount', t.type === 'income' && 'pos-t')}>{t.type === 'income' ? '+' : '−'} {money(t.amount)}</td>
                      <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                        <div className="row-actions">
                          <button className="icon-btn sm" title="Editar" onClick={() => setModal({ initial: t })}><Pencil size={15} /></button>
                          <button className="icon-btn sm danger" title="Excluir" onClick={() => setConfirm({ ids: [t.id], name: t.description })}><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TransactionModal open={!!modal} onClose={() => setModal(null)} initial={modal?.initial} />
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} title="Excluir lançamento"
        message={confirm?.name ? `"${confirm.name}" será removido permanentemente.` : `${confirm?.ids.length} lançamentos serão removidos permanentemente.`}
        onConfirm={() => { dispatch({ type: 'tx/delete', ids: confirm.ids }); setSelected((s) => s.filter((x) => !confirm.ids.includes(x))); toast('Lançamento(s) excluído(s)') }} />
    </div>
  )
}
