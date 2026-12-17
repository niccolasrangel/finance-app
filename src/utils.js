export const uid = () => Math.random().toString(36).slice(2, 10)

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const brl0 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
export const money = (v, compact = false) => (compact ? brl0 : brl).format(v || 0)

export const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
export const MONTHS_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
export const WEEKDAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']

export const pad = (n) => String(n).padStart(2, '0')
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const fmtDate = (s) => { const d = parseISO(s); return `${pad(d.getDate())} ${MONTHS_SHORT[d.getMonth()]}` }
export const fmtDateLong = (s) => { const d = parseISO(s); return `${d.getDate()} de ${MONTHS[d.getMonth()].toLowerCase()} de ${d.getFullYear()}` }
export const monthKey = (y, m) => `${y}-${pad(m + 1)}`
export const inMonth = (iso, y, m) => iso.startsWith(monthKey(y, m))
export const shiftMonth = ({ y, m }, delta) => { const d = new Date(y, m + delta, 1); return { y: d.getFullYear(), m: d.getMonth() } }

export const today = () => new Date()

/** "1.234,56" -> 1234.56 */
export const parseMoney = (s) => {
  const digits = String(s).replace(/\D/g, '')
  return digits ? Number(digits) / 100 : 0
}
export const maskMoney = (v) => (v ? v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '')

export const pct = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0)
export const cls = (...a) => a.filter(Boolean).join(' ')
