import { useEffect, useRef, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Plus, Trash2, Tag, Target, Wallet, PiggyBank } from 'lucide-react'
import { Modal, Select, DatePicker, MoneyInput, Segmented, Field, useToast } from './ui'
import { useStore, ACCOUNTS, todayISO } from '../store'
import { Icon, ICONS, COLORS } from '../icons'
import { uid, cls, money } from '../utils'

const catOptions = (cats, type) =>
  cats.filter((c) => c.type === type).map((c) => ({
    value: c.id, label: c.name, color: c.color,
  }))

// ---------- Lançamento ----------
export function TransactionModal({ open, onClose, initial, defaultType = 'expense' }) {
  const { categories, catById, dispatch } = useStore()
  const toast = useToast()
  const blank = () => ({ type: defaultType, description: '', amount: 0, date: todayISO(), categoryId: '', subId: null, account: 'Nubank' })
  const [f, setF] = useState(blank)
  const [tried, setTried] = useState(false)
  useEffect(() => { if (open) { setF(initial ? { ...initial } : blank()); setTried(false) } }, [open]) // eslint-disable-line

  const set = (k, v) => setF((p) => ({ ...p, [k]: v }))
  const cat = catById[f.categoryId]
  const errors = {
    description: !f.description.trim() && 'Informe uma descrição',
    amount: !(f.amount > 0) && 'Valor precisa ser maior que zero',
    categoryId: !cat && 'Escolha uma categoria',
  }
  const save = () => {
    setTried(true)
    if (Object.values(errors).some(Boolean)) return
    dispatch({ type: 'tx/save', item: { ...f, id: f.id || uid(), description: f.description.trim() } })
    toast(initial ? 'Lançamento atualizado' : f.type === 'income' ? 'Entrada registrada' : 'Saída registrada')
    onClose()
  }
  const isIn = f.type === 'income'

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Editar lançamento' : 'Novo lançamento'}
      subtitle="Registre uma entrada ou saída de dinheiro"
      icon={isIn ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
      footer={<>
        <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
        <button className="btn btn-primary" onClick={save}>{initial ? 'Salvar alterações' : 'Adicionar'}</button>
      </>}>
      <div className="form-grid">
        <div className="span-2">
          <Segmented value={f.type} onChange={(v) => setF((p) => ({ ...p, type: v, categoryId: '', subId: null }))}
            options={[
              { value: 'expense', label: 'Saída', tone: 'neg', icon: <ArrowUpRight size={15} /> },
              { value: 'income', label: 'Entrada', tone: 'pos', icon: <ArrowDownLeft size={15} /> },
            ]} />
        </div>
        <div className="span-2">
          <Field label="Valor" error={tried && errors.amount}>
            <MoneyInput big value={f.amount} onChange={(v) => set('amount', v)} autoFocus invalid={tried && errors.amount} />
          </Field>
        </div>
        <div className="span-2">
          <Field label="Descrição" error={tried && errors.description}>
            <input className={cls('field', tried && errors.description && 'is-invalid')} value={f.description}
              onChange={(e) => set('description', e.target.value)} placeholder={isIn ? 'Ex.: Salário, projeto freelance…' : 'Ex.: Mercado, aluguel…'} maxLength={60} />
          </Field>
        </div>
        <Field label="Categoria" error={tried && errors.categoryId}>
          <Select searchable value={f.categoryId} invalid={tried && errors.categoryId}
            onChange={(v) => setF((p) => ({ ...p, categoryId: v, subId: null }))}
            options={catOptions(categories, f.type)} placeholder="Selecione" />
        </Field>
        <Field label="Subcategoria" hint="opcional">
          <Select value={f.subId} disabled={!cat || !cat.subs.length} onChange={(v) => set('subId', v)}
            options={(cat?.subs || []).map((s) => ({ value: s.id, label: s.name }))}
            placeholder={cat ? (cat.subs.length ? 'Selecione' : 'Sem subcategorias') : 'Escolha a categoria'} />
        </Field>
        <Field label="Data">
          <DatePicker value={f.date} onChange={(v) => set('date', v)} />
        </Field>
        <Field label="Conta">
          <Select value={f.account} onChange={(v) => set('account', v)}
            options={ACCOUNTS.map((a) => ({ value: a, label: a, icon: <Wallet size={14} className="muted" /> }))} />
        </Field>
      </div>
    </Modal>
  )
}

// ---------- Categoria ----------
export function CategoryModal({ open, onClose, initial, defaultType = 'expense' }) {
  const { dispatch } = useStore()
  const toast = useToast()
  const blank = () => ({ name: '', type: defaultType, color: COLORS[0], icon: 'wallet', subs: [] })
  const [f, setF] = useState(blank)
  const [newSub, setNewSub] = useState('')
  const [tried, setTried] = useState(false)
  useEffect(() => { if (open) { setF(initial ? { ...initial, subs: [...initial.subs] } : blank()); setNewSub(''); setTried(false) } }, [open]) // eslint-disable-line
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }))

  const addSub = () => {
    const n = newSub.trim()
    if (!n || f.subs.some((s) => s.name.toLowerCase() === n.toLowerCase())) return
    set('subs', [...f.subs, { id: uid(), name: n }]); setNewSub('')
  }
  const save = () => {
    setTried(true)
    if (!f.name.trim()) return
    dispatch({ type: 'cat/save', item: { ...f, id: f.id || uid(), name: f.name.trim() } })
    toast(initial ? 'Categoria atualizada' : 'Categoria criada')
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Editar categoria' : 'Nova categoria'} subtitle="Organize seus lançamentos em categorias e subcategorias"
      icon={<Tag size={18} />}
      footer={<>
        <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
        <button className="btn btn-primary" onClick={save}>Salvar</button>
      </>}>
      <div className="form-grid">
        <div className="span-2 cat-preview">
          <span className="cat-badge lg" style={{ '--c': f.color }}><Icon name={f.icon} size={20} /></span>
          <div>
            <strong>{f.name || 'Nome da categoria'}</strong>
            <span className="muted">{f.type === 'income' ? 'Entrada' : 'Saída'} · {f.subs.length} subcategorias</span>
          </div>
        </div>
        <Field label="Nome" error={tried && !f.name.trim() && 'Informe um nome'}>
          <input className={cls('field', tried && !f.name.trim() && 'is-invalid')} value={f.name} maxLength={30}
            onChange={(e) => set('name', e.target.value)} placeholder="Ex.: Pets" autoFocus />
        </Field>
        <Field label="Tipo">
          <Segmented value={f.type} onChange={(v) => set('type', v)} size="fill"
            options={[{ value: 'expense', label: 'Saída', tone: 'neg' }, { value: 'income', label: 'Entrada', tone: 'pos' }]} />
        </Field>
        <div className="span-2">
          <Field label="Cor">
            <div className="swatches">
              {COLORS.map((c) => (
                <button type="button" key={c} className={cls('swatch', f.color === c && 'on')} style={{ '--c': c }} onClick={() => set('color', c)} aria-label={c} />
              ))}
            </div>
          </Field>
        </div>
        <div className="span-2">
          <Field label="Ícone">
            <div className="icon-grid">
              {Object.keys(ICONS).map((k) => (
                <button type="button" key={k} className={cls('icon-pick', f.icon === k && 'on')} style={{ '--c': f.color }} onClick={() => set('icon', k)}>
                  <Icon name={k} size={17} />
                </button>
              ))}
            </div>
          </Field>
        </div>
        <div className="span-2">
          <Field label="Subcategorias">
            <div className="sub-add">
              <input className="field" value={newSub} onChange={(e) => setNewSub(e.target.value)} maxLength={30}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSub())} placeholder="Nova subcategoria e Enter" />
              <button type="button" className="btn btn-soft" onClick={addSub} disabled={!newSub.trim()}><Plus size={15} />Adicionar</button>
            </div>
            <div className="sub-list">
              {f.subs.length === 0 && <span className="muted small">Nenhuma subcategoria ainda.</span>}
              {f.subs.map((s) => (
                <span key={s.id} className="sub-chip" style={{ '--c': f.color }}>
                  {s.name}
                  <button type="button" onClick={() => set('subs', f.subs.filter((x) => x.id !== s.id))} aria-label="Remover"><Trash2 size={12} /></button>
                </span>
              ))}
            </div>
          </Field>
        </div>
      </div>
    </Modal>
  )
}

// ---------- Meta ----------
export function GoalModal({ open, onClose, initial }) {
  const { dispatch } = useStore()
  const toast = useToast()
  const blank = () => ({ name: '', target: 0, current: 0, deadline: todayISO(), color: COLORS[8], icon: 'target' })
  const [f, setF] = useState(blank)
  const [tried, setTried] = useState(false)
  useEffect(() => { if (open) { setF(initial ? { ...initial } : blank()); setTried(false) } }, [open]) // eslint-disable-line
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }))
  const err = { name: !f.name.trim() && 'Informe um nome', target: !(f.target > 0) && 'Defina um valor alvo' }
  const save = () => {
    setTried(true)
    if (err.name || err.target) return
    dispatch({ type: 'goal/save', item: { ...f, id: f.id || uid(), name: f.name.trim() } })
    toast(initial ? 'Meta atualizada' : 'Meta criada')
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Editar meta' : 'Nova meta'} subtitle="Defina um objetivo e acompanhe seu progresso"
      icon={<Target size={18} />}
      footer={<>
        <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
        <button className="btn btn-primary" onClick={save}>Salvar meta</button>
      </>}>
      <div className="form-grid">
        <div className="span-2">
          <Field label="Nome da meta" error={tried && err.name}>
            <input className={cls('field', tried && err.name && 'is-invalid')} value={f.name} maxLength={40} autoFocus
              onChange={(e) => set('name', e.target.value)} placeholder="Ex.: Reserva de emergência" />
          </Field>
        </div>
        <Field label="Valor alvo" error={tried && err.target}>
          <MoneyInput value={f.target} onChange={(v) => set('target', v)} invalid={tried && err.target} />
        </Field>
        <Field label="Já guardado">
          <MoneyInput value={f.current} onChange={(v) => set('current', v)} />
        </Field>
        <div className="span-2">
          <Field label="Prazo">
            <DatePicker value={f.deadline} onChange={(v) => set('deadline', v)} />
          </Field>
        </div>
        <div className="span-2">
          <Field label="Cor">
            <div className="swatches">
              {COLORS.map((c) => <button type="button" key={c} className={cls('swatch', f.color === c && 'on')} style={{ '--c': c }} onClick={() => set('color', c)} />)}
            </div>
          </Field>
        </div>
        <div className="span-2">
          <Field label="Ícone">
            <div className="icon-grid">
              {Object.keys(ICONS).map((k) => (
                <button type="button" key={k} className={cls('icon-pick', f.icon === k && 'on')} style={{ '--c': f.color }} onClick={() => set('icon', k)}><Icon name={k} size={17} /></button>
              ))}
            </div>
          </Field>
        </div>
      </div>
    </Modal>
  )
}

export function ContributeModal({ open, onClose, goal: goalProp }) {
  const lastGoal = useRef(goalProp)
  if (goalProp) lastGoal.current = goalProp
  const goal = lastGoal.current
  const { dispatch } = useStore()
  const toast = useToast()
  const [mode, setMode] = useState('in')
  const [amount, setAmount] = useState(0)
  const [tried, setTried] = useState(false)
  useEffect(() => { if (open) { setMode('in'); setAmount(0); setTried(false) } }, [open])
  if (!goal) return null
  const max = mode === 'out' ? goal.current : Infinity
  const error = !(amount > 0) ? 'Informe um valor' : amount > max ? `Máximo de ${money(max)}` : null
  const save = () => {
    setTried(true)
    if (error) return
    dispatch({ type: 'goal/contribute', id: goal.id, amount: mode === 'in' ? amount : -amount })
    toast(mode === 'in' ? `${money(amount)} guardados em "${goal.name}"` : `${money(amount)} resgatados`)
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} size="sm" title="Movimentar meta" subtitle={goal.name} icon={<PiggyBank size={18} />}
      footer={<>
        <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
        <button className="btn btn-primary" onClick={save}>Confirmar</button>
      </>}>
      <div className="form-grid one">
        <Segmented value={mode} onChange={setMode} size="fill"
          options={[{ value: 'in', label: 'Guardar', tone: 'pos' }, { value: 'out', label: 'Resgatar', tone: 'neg' }]} />
        <Field label="Valor" error={tried && error}>
          <MoneyInput big autoFocus value={amount} onChange={setAmount} invalid={tried && error} />
        </Field>
        <div className="quick-amts">
          {[50, 100, 250, 500].map((v) => <button type="button" key={v} className="chip-btn" onClick={() => setAmount(v)}>+{money(v, true)}</button>)}
        </div>
      </div>
    </Modal>
  )
}

export function BudgetModal({ open, onClose, initial }) {
  const { categories, budgets, dispatch } = useStore()
  const toast = useToast()
  const [f, setF] = useState({ categoryId: '', limit: 0 })
  const [tried, setTried] = useState(false)
  useEffect(() => { if (open) { setF(initial ? { ...initial } : { categoryId: '', limit: 0 }); setTried(false) } }, [open]) // eslint-disable-line
  const used = new Set(budgets.filter((b) => b.id !== f.id).map((b) => b.categoryId))
  const opts = catOptions(categories, 'expense').filter((o) => !used.has(o.value))
  const err = { categoryId: !f.categoryId && 'Escolha uma categoria', limit: !(f.limit > 0) && 'Defina um limite' }
  const save = () => {
    setTried(true)
    if (err.categoryId || err.limit) return
    dispatch({ type: 'budget/save', item: { ...f, id: f.id || uid() } })
    toast(initial ? 'Limite atualizado' : 'Limite criado')
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} size="sm" title={initial ? 'Editar limite' : 'Novo limite de gastos'} subtitle="Teto mensal para uma categoria de saída"
      icon={<Wallet size={18} />}
      footer={<>
        <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
        <button className="btn btn-primary" onClick={save}>Salvar</button>
      </>}>
      <div className="form-grid one">
        <Field label="Categoria" error={tried && err.categoryId}>
          <Select value={f.categoryId} onChange={(v) => setF((p) => ({ ...p, categoryId: v }))} options={opts} invalid={tried && err.categoryId}
            placeholder={opts.length ? 'Selecione' : 'Todas já têm limite'} disabled={!opts.length && !f.categoryId} />
        </Field>
        <Field label="Limite mensal" error={tried && err.limit}>
          <MoneyInput value={f.limit} onChange={(v) => setF((p) => ({ ...p, limit: v }))} invalid={tried && err.limit} />
        </Field>
      </div>
    </Modal>
  )
}
