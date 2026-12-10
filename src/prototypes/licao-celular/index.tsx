// Navegável Criar Lição · Celular (Plataforma Educadores) — só a versão celular.
import { BarChart3, ChevronDown, ChevronLeft, House, Menu, PenSquare, Users, X, ClipboardList } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { PrototypeProps } from '../../platform/journeys'
import { ETAPAS } from './data'
import { EXEMPLO, VAZIO, clonar, type Estado } from './logica'
import { TelaConteudos } from './telas-conteudos'
import { TelaRecado, TelaResumo } from './telas-fim'
import { TelaConfig, TelaCriar, TelaDisciplinas } from './telas-inicio'
import { TelaTopicos } from './telas-topicos'
import { C, Dica, Painel, Toast, arte, type Ctx, type DicaT, type ToastT } from './ui'
import './licm.css'

type Inicial = { etapa: number; estado: () => Estado; ini?: string; max?: number }

const semTopicos = () => {
  const e = clonar(EXEMPLO)
  e.topicos = { matematica: [], historia: [] }
  e.conteudos = {}
  return e
}
const comTopicos = (m: string[], h: string[]) => () => {
  const e = clonar(EXEMPLO)
  e.topicos = { matematica: m, historia: h }
  return e
}

/** atalhos (#/p/licao-celular?screen=<id>) — mesmos ids dos fluxos da plataforma */
export const ATALHOS: Record<string, Inicial> = {
  criar: { etapa: 0, estado: () => clonar(VAZIO), max: 0 },
  config: { etapa: 1, estado: () => clonar(VAZIO), max: 1 },
  'config-preenchida': { etapa: 1, estado: () => clonar(EXEMPLO) },
  'config-etapas': { etapa: 1, estado: () => clonar(EXEMPLO), ini: 'etapas' },
  'config-em': {
    etapa: 1,
    estado: () => {
      const e = clonar(EXEMPLO)
      e.config = { ...e.config, segmento: 'EM', ano: '1º ano E.M', turmas: ['1EM-A', '1EM-B'] }
      return e
    },
  },
  disciplinas: { etapa: 2, estado: () => ({ ...clonar(EXEMPLO), disciplinas: [], topicos: {}, conteudos: {} }), max: 2 },
  'disciplinas-limite': {
    etapa: 2,
    estado: () => ({ ...clonar(EXEMPLO), disciplinas: ['ciencias', 'geografia', 'historia', 'ingles', 'matematica'], topicos: {}, conteudos: {} }),
    max: 2,
  },
  topicos: { etapa: 3, estado: semTopicos, max: 3 },
  'topicos-algebra': { etapa: 3, estado: semTopicos, ini: 'algebra', max: 3 },
  'topicos-arvore': { etapa: 3, estado: comTopicos(['m-classes'], []), ini: 'arvore', max: 3 },
  'topicos-busca': { etapa: 3, estado: semTopicos, ini: 'busca', max: 3 },
  'topicos-filtro-tipo': { etapa: 3, estado: semTopicos, ini: 'filtro-tipo', max: 3 },
  'topicos-filtro-anos': { etapa: 3, estado: semTopicos, ini: 'filtro-anos', max: 3 },
  'topicos-gaveta': { etapa: 3, estado: () => clonar(EXEMPLO), ini: 'gaveta' },
  'topicos-adicionar': { etapa: 3, estado: () => clonar(EXEMPLO), ini: 'adicionar' },
  'topicos-remover': { etapa: 3, estado: () => clonar(EXEMPLO), ini: 'remover' },
  'topicos-exemplos': { etapa: 3, estado: () => clonar(EXEMPLO), ini: 'exemplos' },
  'topicos-erro': { etapa: 3, estado: comTopicos(['m-piramides', 'm-planif'], []), ini: 'erro', max: 3 },
  conteudos: { etapa: 4, estado: () => clonar(EXEMPLO) },
  'conteudos-historia': { etapa: 4, estado: () => clonar(EXEMPLO), ini: 'historia' },
  'conteudos-resumo': { etapa: 4, estado: () => clonar(EXEMPLO), ini: 'resumo' },
  'conteudos-plataforma': { etapa: 4, estado: () => clonar(EXEMPLO), ini: 'plataforma' },
  'conteudos-criar': { etapa: 4, estado: () => clonar(EXEMPLO), ini: 'criar' },
  'conteudos-acervo': { etapa: 4, estado: () => clonar(EXEMPLO), ini: 'acervo' },
  'conteudos-video': { etapa: 4, estado: () => clonar(EXEMPLO), ini: 'video' },
  'conteudos-audio': { etapa: 4, estado: () => clonar(EXEMPLO), ini: 'audio' },
  'conteudos-audio-novo': { etapa: 4, estado: () => clonar(EXEMPLO), ini: 'audio-novo' },
  'conteudos-audio-acervo': { etapa: 4, estado: () => clonar(EXEMPLO), ini: 'audio-acervo' },
  'conteudos-previa': { etapa: 4, estado: () => clonar(EXEMPLO), ini: 'previa' },
  'conteudos-previa-licao': { etapa: 4, estado: () => clonar(EXEMPLO), ini: 'previa-licao' },
  recado: { etapa: 5, estado: () => clonar(EXEMPLO) },
  resumo: { etapa: 6, estado: () => clonar(EXEMPLO) },
  'resumo-agendar': {
    etapa: 6,
    estado: () => {
      const e = clonar(EXEMPLO)
      e.config.inicioData = '2026-12-08'
      e.config.terminoData = '2026-12-15'
      return e
    },
  },
}

const MENU = [
  { id: 'inicio', nome: 'Início', ic: House },
  { id: 'criar', nome: 'Criar', ic: PenSquare },
  { id: 'atividades', nome: 'Minhas atividades', ic: ClipboardList },
  { id: 'turmas', nome: 'Turmas', ic: Users },
  { id: 'relatorios', nome: 'Relatórios', ic: BarChart3 },
]

export default function LicaoCelular({ startScreen }: PrototypeProps) {
  const ini = ATALHOS[startScreen ?? ''] ?? ATALHOS.criar
  const [e, setE] = useState<Estado>(ini.estado)
  const [etapa, setEtapa] = useState(ini.etapa)
  const [max, setMax] = useState(ini.max ?? 6)
  const [pedido, setPedido] = useState<string | null>(ini.ini ?? null)
  const [raiz, setRaiz] = useState<HTMLDivElement | null>(null)
  const [toastAt, setToastAt] = useState<ToastT | null>(null)
  const [dicaAt, setDicaAt] = useState<DicaT | null>(null)
  const [etapasAberto, setEtapasAberto] = useState(ini.ini === 'etapas')
  const [menu, setMenu] = useState(false)
  const seq = useRef(0)

  useEffect(() => {
    document.title = 'Criar Lição · Celular · Educadores'
  }, [])

  const set = useCallback((f: (x: Estado) => void) => {
    setE((v) => {
      const n = clonar(v)
      f(n)
      return n
    })
  }, [])
  const ir = useCallback((n: number) => {
    setPedido(null)
    setEtapa(n)
    setMax((m) => (n === 0 ? 0 : Math.max(m, n)))
  }, [])
  const toast = useCallback((tipo: ToastT['tipo'], titulo: string, texto?: string) => setToastAt({ tipo, titulo, texto, id: ++seq.current }), [])
  const dica = useCallback(
    (alvo: HTMLElement, texto: string) => {
      if (!raiz) return
      const R = raiz.getBoundingClientRect()
      const r = alvo.getBoundingClientRect()
      const abaixo = r.top - R.top < 90
      setDicaAt({ texto, x: r.left + r.width / 2 - R.left, y: (abaixo ? r.bottom : r.top) - R.top, abaixo, id: ++seq.current })
    },
    [raiz],
  )

  // aviso some em 5 s; dica some em 4 s ou no próximo toque
  useEffect(() => {
    if (!toastAt) return
    const t = window.setTimeout(() => setToastAt(null), 5000)
    return () => window.clearTimeout(t)
  }, [toastAt])
  useEffect(() => {
    if (!dicaAt) return
    const t = window.setTimeout(() => setDicaAt(null), 4000)
    const fora = () => setDicaAt(null)
    const r = window.setTimeout(() => raiz?.addEventListener('pointerdown', fora, { capture: true }), 0)
    const rolar = () => setDicaAt(null)
    raiz?.addEventListener('scroll', rolar, { capture: true })
    return () => {
      window.clearTimeout(t)
      window.clearTimeout(r)
      raiz?.removeEventListener('pointerdown', fora, { capture: true })
      raiz?.removeEventListener('scroll', rolar, { capture: true })
    }
  }, [dicaAt, raiz])

  const ctx: Ctx = { e, set, etapa, ir, toast, dica, raiz, ini: pedido }

  const tela = (() => {
    switch (etapa) {
      case 0:
        return (
          <div className="lm-corpo">
            <TelaCriar />
          </div>
        )
      case 1:
        return <TelaConfig />
      case 2:
        return <TelaDisciplinas />
      case 3:
        return <TelaTopicos />
      case 4:
        return <TelaConteudos />
      case 5:
        return <TelaRecado />
      default:
        return <TelaResumo />
    }
  })()

  return (
    <C.Provider value={ctx}>
      <div className="lm">
        <div className="lm-app" ref={setRaiz}>
          <header className="lm-topo">
            <button type="button" className="lm-topo__menu" aria-label="Abrir menu" onClick={() => setMenu(true)}>
              <Menu size={20} />
            </button>
            <img className="lm-topo__logo" src={arte('logo')} alt="Jovens Gênios" />
            <strong>Educadores</strong>
            <img className="lm-topo__av" src={arte('avatar')} alt="Seu perfil" />
          </header>

          {etapa === 0 ? (
            <div className="lm-etapa" style={{ paddingBottom: 12 }}>
              <div className="lm-etapa__linha">
                <button type="button" className="lm-etapa__voltar" aria-label="Voltar" onClick={() => toast('aviso', 'Você já está no começo', 'Escolha Lição para criar uma lição.')}>
                  <ChevronLeft size={18} />
                </button>
                <h1>Criar</h1>
              </div>
            </div>
          ) : (
            <div className="lm-etapa">
              <div className="lm-etapa__linha">
                <button type="button" className="lm-etapa__voltar" aria-label="Etapa anterior" onClick={() => ir(etapa - 1)}>
                  <ChevronLeft size={18} />
                </button>
                <h1>{ETAPAS[etapa - 1]}</h1>
                <button type="button" className="lm-pilula" onClick={() => setEtapasAberto(true)} aria-haspopup="dialog">
                  Etapa {etapa} de 6 <ChevronDown size={14} />
                </button>
              </div>
              <div className="lm-prog" aria-hidden>
                {ETAPAS.map((_, i) => (
                  <i key={i} className={i < etapa ? 'is-on' : ''} />
                ))}
              </div>
            </div>
          )}

          {raiz && tela}

          {etapasAberto && (
            <Painel titulo="Etapas da lição" onFechar={() => setEtapasAberto(false)}>
              <div className="lm-opcoes">
                {ETAPAS.map((n, i) => {
                  const k = i + 1
                  const pode = k <= Math.max(max, etapa)
                  return (
                    <button
                      key={n}
                      type="button"
                      className={`lm-etp ${k === etapa ? 'is-on' : ''} ${k < etapa ? 'is-feito' : ''}`}
                      disabled={!pode}
                      onClick={() => {
                        setEtapasAberto(false)
                        if (k !== etapa) ir(k)
                      }}
                    >
                      <i>{k}</i>
                      <span>{n}</span>
                      {k === etapa && <small>Você está aqui</small>}
                    </button>
                  )
                })}
              </div>
            </Painel>
          )}

          {menu && (
            <div className="lm-camada">
              <div className="lm-veu" onClick={() => setMenu(false)} />
              <aside className="lm-menu" aria-label="Menu">
                <header>
                  <img className="lm-topo__logo" src={arte('logo')} alt="" />
                  <strong>Educadores</strong>
                  <button type="button" className="lm-x" aria-label="Fechar menu" onClick={() => setMenu(false)}>
                    <X size={20} />
                  </button>
                </header>
                <nav>
                  {MENU.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={m.id === 'criar' ? 'is-on' : ''}
                      onClick={() => {
                        setMenu(false)
                        if (m.id === 'criar') ir(0)
                        else toast('aviso', 'Fora deste protótipo', 'Aqui só a criação de lição funciona.')
                      }}
                    >
                      <m.ic size={18} />
                      {m.nome}
                    </button>
                  ))}
                </nav>
              </aside>
            </div>
          )}

          {toastAt && <Toast key={toastAt.id} t={toastAt} onFechar={() => setToastAt(null)} />}
          {dicaAt && <Dica key={dicaAt.id} d={dicaAt} />}
        </div>
      </div>
    </C.Provider>
  )
}
