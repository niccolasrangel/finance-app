import { useState } from 'react'
import { Sun, Moon, Monitor, Palette, LayoutPanelLeft, Sparkles, EyeOff, RotateCcw, Check, Type, Square } from 'lucide-react'
import { PageHeader } from '../components/layout'
import { Segmented, Switch, ConfirmDialog, useToast } from '../components/ui'
import { useSettings, ACCENTS } from '../settings'
import { cls } from '../utils'

function Row({ title, desc, children }) {
  return (
    <div className="set-row">
      <div className="min0">
        <div className="set-title">{title}</div>
        {desc && <div className="muted small">{desc}</div>}
      </div>
      <div className="set-ctrl">{children}</div>
    </div>
  )
}

function Section({ icon: I, title, desc, delay, children }) {
  return (
    <section className="card anim set-card" style={{ animationDelay: `${delay}ms` }}>
      <header className="set-head">
        <span className="kpi-icon"><I size={16} /></span>
        <div className="min0"><h3>{title}</h3><p className="muted small">{desc}</p></div>
      </header>
      <div className="set-body">{children}</div>
    </section>
  )
}

export default function Settings() {
  const { s, set, reset } = useSettings()
  const toast = useToast()
  const [ask, setAsk] = useState(false)

  return (
    <div className="page">
      <PageHeader title="Configurações" subtitle="Personalize a aparência e o comportamento do app">
        <button className="btn btn-ghost" onClick={() => setAsk(true)}><RotateCcw size={16} />Restaurar padrão</button>
      </PageHeader>

      <div className="set-grid">
        <Section icon={Palette} title="Aparência" desc="Tema, cor e formas" delay={0}>
          <Row title="Tema" desc="Sistema segue o seu dispositivo">
            <Segmented value={s.theme} onChange={(v) => set({ theme: v })} options={[
              { value: 'light', label: 'Claro', icon: <Sun size={14} /> },
              { value: 'dark', label: 'Escuro', icon: <Moon size={14} /> },
              { value: 'system', label: 'Sistema', icon: <Monitor size={14} /> },
            ]} />
          </Row>
          <Row title="Cor de destaque" desc={ACCENTS.find((a) => a.id === s.accent)?.label}>
            <div className="swatches">
              {ACCENTS.map((a) => (
                <button key={a.id} className={cls('swatch', s.accent === a.id && 'on')} style={{ '--c': a.c }} onClick={() => set({ accent: a.id })} aria-label={a.label} title={a.label}>
                  {s.accent === a.id && <Check size={13} />}
                </button>
              ))}
            </div>
          </Row>
          <Row title="Cantos" desc="Arredondamento de cards e botões">
            <Segmented value={s.radius} onChange={(v) => set({ radius: v })} options={[
              { value: 0, label: 'Retos' }, { value: 4, label: 'Leves' }, { value: 6, label: 'Padrão' }, { value: 10, label: 'Suaves' },
            ]} />
          </Row>
        </Section>

        <Section icon={Type} title="Leitura" desc="Texto, espaçamento e ícones" delay={60}>
          <Row title="Tamanho do texto">
            <Segmented value={s.fontSize} onChange={(v) => set({ fontSize: v })} options={[
              { value: 13, label: 'P' }, { value: 14, label: 'M' }, { value: 15, label: 'G' },
            ]} />
          </Row>
          <Row title="Densidade" desc="Espaço entre os elementos">
            <Segmented value={s.density} onChange={(v) => set({ density: v })} options={[
              { value: 'compact', label: 'Compacta' }, { value: 'normal', label: 'Normal' }, { value: 'comfy', label: 'Ampla' },
            ]} />
          </Row>
          <Row title="Traço dos ícones">
            <Segmented value={s.stroke} onChange={(v) => set({ stroke: v })} options={[
              { value: 1.25, label: 'Fino' }, { value: 1.5, label: 'Médio' }, { value: 2, label: 'Forte' },
            ]} />
          </Row>
        </Section>

        <Section icon={Sparkles} title="Movimento" desc="Animações da interface" delay={120}>
          <Row title="Animações" desc="Transições de página e listas">
            <Switch on={s.motion} onChange={(v) => set({ motion: v })} label="Animações" />
          </Row>
          <Row title="Ícones animados" desc="Micro-animações ao passar o mouse">
            <Switch on={s.iconMotion} onChange={(v) => set({ iconMotion: v })} label="Ícones animados" />
          </Row>
        </Section>

        <Section icon={LayoutPanelLeft} title="Layout" desc="O que aparece na tela" delay={180}>
          <Row title="Menu recolhido ao abrir">
            <Switch on={s.startCollapsed} onChange={(v) => set({ startCollapsed: v })} label="Menu recolhido" />
          </Row>
          <Row title="Data na barra superior">
            <Switch on={s.showDate} onChange={(v) => set({ showDate: v })} label="Mostrar data" />
          </Row>
          <Row title="Indicador de status">
            <Switch on={s.showStatus} onChange={(v) => set({ showStatus: v })} label="Mostrar status" />
          </Row>
          <Row title="Botão flutuante" desc="Atalho para novo lançamento">
            <Switch on={s.showFab} onChange={(v) => set({ showFab: v })} label="Botão flutuante" />
          </Row>
        </Section>

        <Section icon={EyeOff} title="Privacidade" desc="Para usar em público" delay={240}>
          <Row title="Ocultar valores" desc="Desfoca os valores; passe o mouse para ver">
            <Switch on={s.privacy} onChange={(v) => set({ privacy: v })} label="Ocultar valores" />
          </Row>
        </Section>

        <section className="card anim set-card set-preview" style={{ animationDelay: '300ms' }}>
          <header className="set-head">
            <span className="kpi-icon"><Square size={16} /></span>
            <div className="min0"><h3>Prévia</h3><p className="muted small">Como os elementos ficam</p></div>
          </header>
          <div className="set-body preview-body">
            <div className="kpi-value amount">R$ 12.480,00</div>
            <div className="preview-btns">
              <button className="btn btn-primary sm">Primário</button>
              <button className="btn btn-soft sm">Suave</button>
              <button className="btn btn-ghost sm">Ghost</button>
            </div>
          </div>
        </section>
      </div>

      <ConfirmDialog open={ask} onClose={() => setAsk(false)} title="Restaurar padrão?" message="Todas as preferências de aparência voltarão ao padrão." confirmLabel="Restaurar"
        onConfirm={() => { reset(); setAsk(false); toast('Preferências restauradas') }} />
    </div>
  )
}
