# Finly — guia do projeto

App de finanças pessoais (React 19 + Vite 6, JavaScript/JSX, CSS puro). Interface em **português (pt-BR)**, moeda **BRL**. Visual inspirado num painel SaaS claro com destaque verde (`--accent: #10b981`), cards com borda fina, cantos 12px, fonte Inter.

**Estado atual:** dados **só em memória** (seed em `src/store.jsx`). Recarregar a página volta ao início. Banco de dados virá depois — ver `docs/ROADMAP.md`.

## Rodar
- `npm run dev` → http://localhost:5173 (config de preview em `.claude/launch.json`, nome `finance-app`)
- `npm run build` → sempre rodar antes de dar uma tarefa como pronta

## Estrutura
```
src/
  main.jsx            entrada
  App.jsx             shell: sidebar, topbar, rotas (estado `route`, sem router), período (mês) global, tema, FAB
  settings.jsx        preferências de UI (SettingsProvider/useSettings, localStorage, aplica data-* e CSS vars no <html>)
  store.jsx           seed + reducer + StoreProvider/useStore (única fonte de dados)
  utils.js            moeda (money/maskMoney/parseMoney), datas ISO 'YYYY-MM-DD', meses pt-BR, cls()
  icons.jsx           mapa de ícones (lucide-react) por chave + paleta COLORS
  styles.css          TODO o CSS: tokens, componentes, keyframes, responsivo
  components/
    ui.jsx            primitivos: Modal, ConfirmDialog, Popover, Select, MultiSelect, DatePicker,
                      MoneyInput, Segmented, Field, Progress, useCountUp, Toast (useToast), Empty
    forms.jsx         modais de domínio: TransactionModal, CategoryModal, GoalModal, ContributeModal, BudgetModal
    charts.jsx        BarsChart, Donut, Ring (SVG/CSS próprios, sem lib)
    layout.jsx        PageHeader, MonthNav, Kpi, SectionHead
  pages/              Dashboard, Transactions, Categories, Goals, Settings
```

## Modelo de dados (store.jsx)
- `categories`: `{ id, name, type: 'income'|'expense', color, icon, subs: [{ id, name }] }`
- `transactions`: `{ id, type, description, amount, date, categoryId, subId|null, account }`
- `goals`: `{ id, name, target, current, deadline, color, icon }`
- `budgets`: `{ id, categoryId, limit }` (limite mensal de categoria de saída)
- Ações: `tx/save`, `tx/delete {ids}`, `cat/save`, `cat/delete` (apaga lançamentos e limites ligados), `goal/save|delete|contribute`, `budget/save|delete`. `*/save` faz upsert por id.
- `useStore()` também expõe `catById`. Contas fixas em `ACCOUNTS`.

## Regras de UI (importantes — pedido explícito do usuário)
1. **Nada de controle nativo do navegador**: nunca `<select>`, `<input type="date">`, `checkbox` nativo, `alert/confirm`. Use `Select`, `MultiSelect`, `DatePicker`, `.checkbox`, `ConfirmDialog`, `useToast`.
2. **Nada vazando da tela**: flutuantes sempre via `Popover` (portal + `position: fixed`, abre para cima se faltar espaço). Containers flex/grid com `min-width: 0`; textos longos com `.ellipsis` ou `.clamp-2`; tabelas dentro de `.table-wrap`. Conferir em largura de celular (~375px).
3. **Animações suaves**: usar keyframes existentes (`rise`, `page-in`, `pop`, `modal-in`…) e `var(--ease)`. Itens em lista com `animationDelay` escalonado. Respeitar `prefers-reduced-motion` (já global).
4. **Cores só por tokens** (raio via `var(--r)`/`var(--r-sm)`, nunca px fixo; texto sobre accent = `var(--on-accent)`) (`var(--accent)`, `--pos`, `--neg`, `--warn`, `--muted`, `--surface`…) para funcionar no tema escuro (`[data-theme='dark']`). Cor por categoria via CSS var `--c`.
5. Modais: usar `Modal` com `title`, `subtitle`, `icon`, `footer` (Cancelar = `btn-ghost`, ação = `btn-primary`). Validação mostrada só após tentar salvar (`tried`), com `Field error`.
6. Botões: `.btn` + `btn-primary | btn-ghost | btn-soft | btn-danger`, tamanho `.sm`; ícones `.icon-btn`.
7. Textos da UI em pt-BR; valores com `money()`; datas com `fmtDate`/`fmtDateLong`.

## Como trabalhar aqui
- Antes de criar um componente, ver se já existe em `components/ui.jsx`.
- Página nova: criar em `pages/`, registrar em `NAV` no `App.jsx`, recebe `{ period, setPeriod, go }`.
- Dado novo: adicionar ao seed + ação no reducer em `store.jsx`.
- Verificar no navegador (preview `finance-app`): sem erros no console e sem scroll horizontal (`document.documentElement.scrollWidth <= innerWidth`).
- Ao terminar uma customização, atualizar `docs/ROADMAP.md` (mover item para "Feito").
