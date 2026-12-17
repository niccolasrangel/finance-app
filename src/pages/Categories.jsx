import { useState } from 'react'
import { Plus, Pencil, Trash2, Tag } from 'lucide-react'
import { useStore } from '../store'
import { PageHeader } from '../components/layout'
import { Segmented, ConfirmDialog, Empty, useToast } from '../components/ui'
import { CategoryModal } from '../components/forms'
import { Icon } from '../icons'
import { money, inMonth } from '../utils'

export default function Categories({ period }) {
  const { categories, transactions, dispatch } = useStore()
  const toast = useToast()
  const [tab, setTab] = useState('expense')
  const [modal, setModal] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const list = categories.filter((c) => c.type === tab)

  const stats = (c) => {
    const tx = transactions.filter((t) => t.categoryId === c.id)
    const month = tx.filter((t) => inMonth(t.date, period.y, period.m))
    return { count: tx.length, month: month.reduce((a, t) => a + t.amount, 0), bySub: (sid) => month.filter((t) => t.subId === sid).reduce((a, t) => a + t.amount, 0) }
  }

  return (
    <div className="page">
      <PageHeader title="Categorias" subtitle="Organize entradas e saídas em categorias e subcategorias">
        <Segmented value={tab} onChange={setTab} options={[{ value: 'expense', label: 'Saídas', tone: 'neg' }, { value: 'income', label: 'Entradas', tone: 'pos' }]} />
        <button className="btn btn-primary" onClick={() => setModal({})}><Plus size={16} />Nova categoria</button>
      </PageHeader>

      {list.length === 0 ? (
        <div className="card"><Empty icon={<Tag size={22} />} title="Nenhuma categoria" text="Crie categorias para organizar seus lançamentos."
          action={<button className="btn btn-primary" onClick={() => setModal({})}><Plus size={16} />Nova categoria</button>} /></div>
      ) : (
        <div className="cat-grid" key={tab}>
          {list.map((c, i) => {
            const s = stats(c)
            return (
              <div key={c.id} className="card cat-card anim" style={{ animationDelay: `${i * 40}ms`, '--c': c.color }}>
                <div className="cat-card-head">
                  <span className="cat-badge lg"><Icon name={c.icon} size={20} /></span>
                  <div className="grow min0">
                    <strong className="ellipsis">{c.name}</strong>
                    <span className="muted small">{s.count} lançamentos no total</span>
                  </div>
                  <div className="row-actions show">
                    <button className="icon-btn sm" title="Editar" onClick={() => setModal({ initial: c })}><Pencil size={15} /></button>
                    <button className="icon-btn sm danger" title="Excluir" onClick={() => setConfirm(c)}><Trash2 size={15} /></button>
                  </div>
                </div>
                <div className="cat-card-total">
                  <span className="muted small">Neste mês</span>
                  <strong>{money(s.month)}</strong>
                </div>
                <div className="sub-rows">
                  {c.subs.length === 0 && <span className="muted small">Sem subcategorias</span>}
                  {c.subs.map((sb) => {
                    const v = s.bySub(sb.id)
                    return (
                      <div key={sb.id} className="sub-row">
                        <span className="ellipsis">{sb.name}</span>
                        <span className={v ? '' : 'muted'}>{money(v)}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
          <button className="cat-add anim" style={{ animationDelay: `${list.length * 40}ms` }} onClick={() => setModal({})}>
            <Plus size={20} /><span>Adicionar categoria</span>
          </button>
        </div>
      )}

      <CategoryModal open={!!modal} onClose={() => setModal(null)} initial={modal?.initial} defaultType={tab} />
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} title="Excluir categoria"
        message={confirm && `A categoria "${confirm.name}" e todos os ${stats(confirm).count} lançamentos ligados a ela serão removidos.`}
        onConfirm={() => { dispatch({ type: 'cat/delete', id: confirm.id }); toast('Categoria excluída') }} />
    </div>
  )
}
