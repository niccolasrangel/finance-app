import { createContext, useContext, useMemo, useReducer } from 'react'
import { uid, toISO, pad } from './utils'

// ---------- Seed (dados em memória) ----------
const cat = (name, type, color, icon, subs) => ({ id: uid(), name, type, color, icon, subs: subs.map((s) => ({ id: uid(), name: s })) })

function seed() {
  const categories = [
    cat('Salário', 'income', '#22c55e', 'work', ['Fixo', 'Bônus', '13º']),
    cat('Freelance', 'income', '#14b8a6', 'laptop', ['Projetos', 'Consultoria']),
    cat('Investimentos', 'income', '#3b82f6', 'invest', ['Dividendos', 'Juros']),
    cat('Moradia', 'expense', '#f97316', 'home', ['Aluguel', 'Condomínio', 'Energia', 'Internet']),
    cat('Alimentação', 'expense', '#ef4444', 'food', ['Mercado', 'Restaurantes', 'Delivery']),
    cat('Transporte', 'expense', '#6366f1', 'car', ['Combustível', 'Uber', 'Manutenção']),
    cat('Lazer', 'expense', '#ec4899', 'game', ['Streaming', 'Viagens', 'Bares']),
    cat('Saúde', 'expense', '#0ea5e9', 'health', ['Farmácia', 'Plano de saúde', 'Academia']),
    cat('Educação', 'expense', '#a855f7', 'edu', ['Cursos', 'Livros']),
    cat('Compras', 'expense', '#eab308', 'shop', ['Roupas', 'Eletrônicos', 'Casa']),
  ]
  const by = Object.fromEntries(categories.map((c) => [c.name, c]))
  const sub = (c, s) => by[c].subs.find((x) => x.name === s).id

  let r = 7
  const rand = () => ((r = (r * 9301 + 49297) % 233280) / 233280)
  const transactions = []
  const add = (type, description, amount, date, c, s, account = 'Nubank') =>
    transactions.push({ id: uid(), type, description, amount: Math.round(amount * 100) / 100, date, categoryId: by[c].id, subId: s ? sub(c, s) : null, account })

  for (let i = 5; i >= 0; i--) {
    const d = new Date(2026, 11 - i, 1)
    const y = d.getFullYear(), m = d.getMonth()
    const day = (n) => `${y}-${pad(m + 1)}-${pad(n)}`
    const last = i === 0 ? 17 : 28
    add('income', 'Salário mensal', 8500, day(5), 'Salário', 'Fixo', 'Itaú')
    if (rand() > 0.35) add('income', 'Projeto landing page', 1200 + rand() * 2400, day(Math.min(last, 12 + Math.floor(rand() * 10))), 'Freelance', 'Projetos')
    add('income', 'Dividendos FIIs', 180 + rand() * 120, day(15), 'Investimentos', 'Dividendos', 'XP')
    if (m === 11) add('income', '13º salário', 4250, day(10), 'Salário', '13º', 'Itaú')
    add('expense', 'Aluguel apartamento', 2400, day(5), 'Moradia', 'Aluguel', 'Itaú')
    add('expense', 'Condomínio', 620, day(8), 'Moradia', 'Condomínio', 'Itaú')
    add('expense', 'Conta de luz', 160 + rand() * 90, day(12), 'Moradia', 'Energia')
    add('expense', 'Internet fibra', 119.9, day(10), 'Moradia', 'Internet')
    for (let k = 0; k < 4; k++) add('expense', ['Pão de Açúcar', 'Carrefour', 'Hortifruti', 'Atacadão'][k], 120 + rand() * 260, day(Math.min(last, 2 + k * 6)), 'Alimentação', 'Mercado')
    for (let k = 0; k < 3; k++) add('expense', ['iFood', 'Restaurante japonês', 'Hamburgueria'][k], 45 + rand() * 120, day(Math.min(last, 4 + k * 7)), 'Alimentação', k ? 'Restaurantes' : 'Delivery')
    add('expense', 'Posto Shell', 180 + rand() * 120, day(Math.min(last, 9)), 'Transporte', 'Combustível')
    add('expense', 'Corridas Uber', 60 + rand() * 90, day(Math.min(last, 16)), 'Transporte', 'Uber')
    add('expense', 'Netflix + Spotify', 76.8, day(3), 'Lazer', 'Streaming')
    if (rand() > 0.4) add('expense', 'Happy hour', 90 + rand() * 140, day(Math.min(last, 14)), 'Lazer', 'Bares')
    add('expense', 'Smart Fit', 129.9, day(2), 'Saúde', 'Academia')
    add('expense', 'Plano de saúde', 480, day(7), 'Saúde', 'Plano de saúde', 'Itaú')
    if (rand() > 0.5) add('expense', 'Drogasil', 40 + rand() * 80, day(Math.min(last, 11)), 'Saúde', 'Farmácia')
    if (rand() > 0.5) add('expense', 'Curso online', 197, day(Math.min(last, 13)), 'Educação', 'Cursos')
    if (rand() > 0.45) add('expense', ['Camisetas', 'Fone bluetooth', 'Utensílios cozinha'][Math.floor(rand() * 3)], 90 + rand() * 300, day(Math.min(last, 15)), 'Compras', ['Roupas', 'Eletrônicos', 'Casa'][Math.floor(rand() * 3)])
  }
  if (true) add('expense', 'Passagens fim de ano', 1340, '2026-12-11', 'Lazer', 'Viagens')

  const goals = [
    { id: uid(), name: 'Reserva de emergência', target: 30000, current: 18450, deadline: '2027-06-30', color: '#22c55e', icon: 'shield' },
    { id: uid(), name: 'Viagem para o Japão', target: 22000, current: 6800, deadline: '2027-10-01', color: '#ec4899', icon: 'plane' },
    { id: uid(), name: 'Notebook novo', target: 9000, current: 7650, deadline: '2027-02-15', color: '#6366f1', icon: 'laptop' },
  ]
  const budgets = [
    { id: uid(), categoryId: by['Alimentação'].id, limit: 1800 },
    { id: uid(), categoryId: by['Lazer'].id, limit: 900 },
    { id: uid(), categoryId: by['Transporte'].id, limit: 600 },
    { id: uid(), categoryId: by['Compras'].id, limit: 500 },
  ]
  return { categories, transactions, goals, budgets }
}

// ---------- Reducer ----------
const upsert = (list, item) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [{ ...item, id: item.id || uid() }, ...list])

function reducer(s, a) {
  switch (a.type) {
    case 'tx/save': return { ...s, transactions: upsert(s.transactions, a.item) }
    case 'tx/delete': return { ...s, transactions: s.transactions.filter((t) => !a.ids.includes(t.id)) }
    case 'cat/save': return { ...s, categories: upsert(s.categories, a.item) }
    case 'cat/delete': return {
      ...s,
      categories: s.categories.filter((c) => c.id !== a.id),
      transactions: s.transactions.filter((t) => t.categoryId !== a.id),
      budgets: s.budgets.filter((b) => b.categoryId !== a.id),
    }
    case 'goal/save': return { ...s, goals: upsert(s.goals, a.item) }
    case 'goal/delete': return { ...s, goals: s.goals.filter((g) => g.id !== a.id) }
    case 'goal/contribute': return { ...s, goals: s.goals.map((g) => (g.id === a.id ? { ...g, current: Math.max(0, g.current + a.amount) } : g)) }
    case 'budget/save': return { ...s, budgets: upsert(s.budgets, a.item) }
    case 'budget/delete': return { ...s, budgets: s.budgets.filter((b) => b.id !== a.id) }
    default: return s
  }
}

const Ctx = createContext(null)
export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, seed)
  const value = useMemo(() => {
    const catById = Object.fromEntries(state.categories.map((c) => [c.id, c]))
    return { ...state, dispatch, catById }
  }, [state])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)

export const ACCOUNTS = ['Nubank', 'Itaú', 'XP', 'Carteira']
export const todayISO = () => toISO(new Date())
