// Base da Nação: banner da nação, abas Histórias/Habilidades, leitor das histórias e visualizador das habilidades.
// Mostra a nação do explorador (ou rota.p.nacao) e permite conhecer as outras sem mudar a nação dele.
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  BookOpen,
  Brain,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Flag,
  HeartHandshake,
  Leaf,
  Lightbulb,
  Maximize2,
  RefreshCw,
  RotateCw,
  Search,
  Shield,
  Target,
  Volume2,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
  Square,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Botao, Modal, arte, cx } from '../../nucleo/ui'
import { useFala } from '../../quiz/voz'
import { HISTORIAS, NACOES, ORDEM, type Habilidade, type NacaoId } from './dados'
import './base.css'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'historias', rot: 'Base Natuur · Histórias' },
  { id: 'habilidades', rot: 'Base Natuur · Habilidades' },
  { id: 'yugen', rot: 'Base Yugen · Histórias' },
  { id: 'yugen-habilidades', rot: 'Base Yugen · Habilidades' },
  { id: 'astra', rot: 'Base Astra · Histórias' },
  { id: 'astra-habilidades', rot: 'Base Astra · Habilidades' },
  { id: 'visualizador', rot: 'Visualizador de imagem (Harmonia)' },
  { id: 'andamento', rot: 'Cards: história em andamento (50%)' },
  { id: 'concluido', rot: 'Cards: concluída e em andamento' },
  { id: 'leitor', rot: 'Leitor: A Grande Partilha (início)' },
  { id: 'leitor-50', rot: 'Leitor: A Grande Partilha (50%)' },
  { id: 'leitor-100', rot: 'Leitor: A Grande Partilha (100%)' },
  { id: 'leitor-lider', rot: 'Leitor: história da líder (Amara Luna)' },
]

type EstadoBase = { prog: Record<string, number> }
const INICIAL: EstadoBase = { prog: {} }

const IC: Record<Habilidade['icone'], ReactNode> = {
  leaf: <Leaf size={16} />,
  target: <Target size={16} />,
  book: <BookOpen size={16} />,
  brain: <Brain size={16} />,
  lightbulb: <Lightbulb size={16} />,
  search: <Search size={16} />,
  shield: <Shield size={16} />,
  heart: <HeartHandshake size={16} />,
  refresh: <RefreshCw size={16} />,
}

const ehNacao = (v: unknown): v is NacaoId => v === 'natuur' || v === 'yugen' || v === 'astra'

export default function Base() {
  const { rota, c } = useSquad()
  const [, setM] = useModulo<EstadoBase>('base', INICIAL)
  const t = rota.tela ?? 'historias'
  const [pronto, setPronto] = useState(false)
  // atalhos de status: prepara o progresso uma vez
  useEffect(() => {
    if (t === 'andamento') setM((v) => void (v.prog = { 'a-grande-partilha': 50 }))
    if (t === 'concluido') setM((v) => void (v.prog = { 'a-grande-partilha': 100, [NACOES[c.usuario.nacao].lider]: 50 }))
    if (t === 'leitor-100') setM((v) => void (v.prog['a-grande-partilha'] = 100))
    setPronto(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (!pronto) return null
  if (t.startsWith('leitor')) return <Leitor />
  return <PaginaBase />
}

/* ------------------------------------------------------------ página */
function PaginaBase() {
  const { rota, c, ir, tela } = useSquad()
  const [m] = useModulo<EstadoBase>('base', INICIAL)
  const t = rota.tela ?? 'historias'
  const daTela = ORDEM.find((n) => t.startsWith(n))
  const minha = c.usuario.nacao
  const [ver, setVer] = useState<NacaoId>(ehNacao(rota.p?.nacao) ? rota.p.nacao : (daTela ?? minha))
  const [aba, setAba] = useState<'historias' | 'habilidades'>(t.endsWith('habilidades') || t === 'visualizador' || rota.p?.aba === 'habilidades' ? 'habilidades' : 'historias')
  const [imagem, setImagem] = useState<number | null>(t === 'visualizador' ? 0 : null)
  const n = NACOES[ver]
  const propria = ver === minha

  return (
    <div className="sq-pagina bn" style={{ ['--nc' as string]: n.cor } as CSSProperties}>
      <div className="bn-topo">
        <button type="button" className="bn-voltar" onClick={() => ir('home')}>
          <ArrowLeft size={20} /> Voltar para Home
        </button>
        <div className="bn-nacoes" role="radiogroup" aria-label="Conhecer as nações">
          <span className="bn-nacoes__rot">Conhecer as nações:</span>
          {ORDEM.map((id) => (
            <button key={id} type="button" role="radio" aria-checked={ver === id} className={cx(ver === id && 'on')} style={{ ['--nc' as string]: NACOES[id].cor } as CSSProperties} onClick={() => setVer(id)}>
              <img src={arte(`comum/emblema-${id}`)} alt="" />
              <span>{NACOES[id].nome}</span>
              {id === minha && <small>sua</small>}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={ver}
          className="bn-banner"
          style={{ backgroundImage: `url(${arte(`base-da-nacao/banner-${ver}`)})` }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.img className="bn-banner__emblema" src={arte(`comum/emblema-${ver}`)} alt={`Emblema ${n.nome}`} initial={{ scale: 0.85, rotate: -6 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 12 }} />
          <div className="bn-vidro" style={{ background: n.vidro }}>
            {!propria && <span className="bn-vidro__visita">Você está visitando</span>}
            <span className="bn-vidro__sub">Base da nação</span>
            <h1>{n.nome.toUpperCase()}</h1>
            <hr />
            <p>{propria ? 'Conheça as histórias e personagens importantes da sua nação.' : `Conheça as histórias e personagens importantes da nação ${n.nome}.`}</p>
          </div>
        </motion.section>
      </AnimatePresence>

      <div className="bn-abas" role="tablist" aria-label="Seções da base">
        <button type="button" role="tab" aria-selected={aba === 'historias'} onClick={() => setAba('historias')}>
          <BookOpen size={20} /> Histórias
        </button>
        <button type="button" role="tab" aria-selected={aba === 'habilidades'} onClick={() => setAba('habilidades')}>
          <Zap size={20} /> Habilidades
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={aba + ver} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          {aba === 'historias' ? (
            <>
              <h2 className="bn-titulo">Histórias da nação</h2>
              <div className="bn-grade">
                {n.historias.map((id) => {
                  const h = HISTORIAS[id]
                  const p = m.prog[id] ?? 0
                  const st = p >= 100 ? 'concluido' : p > 0 ? 'andamento' : 'novo'
                  return (
                    <motion.article key={id} className={cx('bn-hist', `bn-hist--${st}`)} whileHover={{ y: -4 }}>
                      {st !== 'novo' && <span className="bn-hist__selo">{st === 'concluido' ? <Check size={18} strokeWidth={3} /> : <Clock size={18} />}</span>}
                      <img src={arte(h.arte)} alt="" className="bn-hist__img" />
                      <h3>{h.titulo}</h3>
                      <span className="bn-hist__rot">Progresso:</span>
                      <div className="bn-hist__barra" role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100}>
                        <i style={{ width: `${p}%` }} />
                        <span>{p}%</span>
                      </div>
                      <Botao
                        cheio
                        v={st === 'novo' ? 'primario' : st === 'andamento' ? 'contorno' : 'neutro'}
                        onClick={() => tela('leitor', { historia: id, nacao: ver, reler: st === 'concluido' })}
                      >
                        {st === 'novo' ? 'Começar' : st === 'andamento' ? 'Continuar' : 'Ler novamente'}
                      </Botao>
                    </motion.article>
                  )
                })}
                <article className="bn-mais">
                  <BookOpen size={36} />
                  <h3>Mais histórias do Universo Explorador</h3>
                  <p>Aventuras, registros e lendas de cada planeta estão em Narrativas.</p>
                  <Botao v="contorno" icFim={<ChevronRight />} onClick={() => ir('narrativas')}>
                    Ir para Narrativas
                  </Botao>
                </article>
              </div>
            </>
          ) : (
            <>
              <h2 className="bn-titulo">Habilidades da nação</h2>
              <div className="bn-grade bn-grade--3">
                {n.habilidades.map((h, i) => (
                  <motion.article
                    key={h.id}
                    className="bn-hab"
                    style={{ backgroundImage: `url(${arte(h.arte)})` }}
                    whileHover={{ y: -4 }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Ampliar imagem: ${h.nome}`}
                    onClick={() => setImagem(i)}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setImagem(i))}
                  >
                    <span className="bn-hab__chip">
                      {IC[h.icone]} {h.nome}
                    </span>
                    <span className="bn-hab__lupa" aria-hidden>
                      <ZoomIn size={20} />
                    </span>
                    <p>{h.texto}</p>
                  </motion.article>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {imagem !== null && <Visualizador itens={n.habilidades} i={imagem} setI={setImagem} onFechar={() => setImagem(null)} />}
    </div>
  )
}

/* ------------------------------------------------------------ visualizador */
function Visualizador({ itens, i, setI, onFechar }: { itens: Habilidade[]; i: number; setI: (i: number) => void; onFechar: () => void }) {
  const [zoom, setZoom] = useState(1)
  const [rot, setRot] = useState(0)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const arrasto = useRef<{ x: number; y: number; px: number; py: number } | null>(null)
  const caixa = useRef<HTMLDivElement>(null)
  const h = itens[i]
  const ajustar = useCallback(() => {
    setZoom(1)
    setRot(0)
    setPos({ x: 0, y: 0 })
  }, [])
  const z = (f: number) => setZoom((v) => Math.min(5, Math.max(0.5, +(v * f).toFixed(2))))

  useEffect(() => ajustar(), [i, ajustar])
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar()
      else if (e.key === 'r' || e.key === 'R') setRot((v) => v + 90)
      else if (e.key === '0') ajustar()
      else if (e.key === '+' || e.key === '=') z(1.2)
      else if (e.key === '-') z(1 / 1.2)
      else if (e.key === 'ArrowRight') setI((i + 1) % itens.length)
      else if (e.key === 'ArrowLeft') setI((i - 1 + itens.length) % itens.length)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onFechar, ajustar, i, itens.length, setI])
  // zoom com scroll (listener não passivo para impedir a rolagem da página)
  useEffect(() => {
    const el = caixa.current
    if (!el) return
    const w = (e: WheelEvent) => {
      e.preventDefault()
      z(e.deltaY < 0 ? 1.1 : 1 / 1.1)
    }
    el.addEventListener('wheel', w, { passive: false })
    return () => el.removeEventListener('wheel', w)
  }, [])

  return createPortal(
    <motion.div className="bn-vis-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <motion.div className="bn-vis" role="dialog" aria-modal="true" aria-label={`Imagem: ${h.nome}`} initial={{ scale: 0.96 }} animate={{ scale: 1 }}>
        <div className="bn-vis__topo">
          <span>
            {Math.round(zoom * 100)}% <em>· {h.nome}</em>
          </span>
          <div>
            <button type="button" aria-label="Diminuir zoom" title="Diminuir zoom" onClick={() => z(1 / 1.2)}>
              <ZoomOut />
            </button>
            <button type="button" aria-label="Aumentar zoom" title="Aumentar zoom" onClick={() => z(1.2)}>
              <ZoomIn />
            </button>
            <button type="button" aria-label="Girar" title="Girar (R)" onClick={() => setRot((v) => v + 90)}>
              <RotateCw />
            </button>
            <button type="button" aria-label="Tela cheia" title="Tela cheia" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : caixa.current?.parentElement?.requestFullscreen?.())}>
              <Maximize2 />
            </button>
            <a href={arte(h.arte)} download={`habilidade-${h.id}.webp`} aria-label="Baixar imagem" title="Baixar">
              <Download />
            </a>
            <button type="button" aria-label="Fechar" title="Fechar (Esc)" onClick={onFechar}>
              <X />
            </button>
          </div>
        </div>
        <div
          ref={caixa}
          className={cx('bn-vis__area', zoom > 1 && 'bn-vis__area--mover')}
          onPointerDown={(e) => {
            ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
            arrasto.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y }
          }}
          onPointerMove={(e) => {
            const a = arrasto.current
            if (a) setPos({ x: a.px + e.clientX - a.x, y: a.py + e.clientY - a.y })
          }}
          onPointerUp={() => (arrasto.current = null)}
          onPointerCancel={() => (arrasto.current = null)}
          onDoubleClick={() => (zoom === 1 ? setZoom(2) : ajustar())}
        >
          <img src={arte(h.arte)} alt={`${h.nome}: ${h.texto}`} draggable={false} style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${zoom}) rotate(${rot}deg)` }} />
          {itens.length > 1 && (
            <>
              <button type="button" className="bn-vis__nav bn-vis__nav--esq" aria-label="Imagem anterior" onPointerDown={(e) => e.stopPropagation()} onClick={() => setI((i - 1 + itens.length) % itens.length)}>
                <ChevronLeft />
              </button>
              <button type="button" className="bn-vis__nav bn-vis__nav--dir" aria-label="Próxima imagem" onPointerDown={(e) => e.stopPropagation()} onClick={() => setI((i + 1) % itens.length)}>
                <ChevronRight />
              </button>
            </>
          )}
        </div>
        <p className="bn-vis__pe">Scroll: Zoom • Arraste: Mover • R: Rodar • 0: Ajustar • Esc: Fechar</p>
      </motion.div>
    </motion.div>,
    (document.querySelector('.sq') as HTMLElement) ?? document.body,
  )
}

/* ------------------------------------------------------------ leitor */
const MOTIVOS = ['Erro de digitação ou gramática', 'Texto confuso', 'Conteúdo inadequado', 'Outro problema']

function Leitor() {
  const { rota, c, tela, aviso, ir } = useSquad()
  const [m, setM] = useModulo<EstadoBase>('base', INICIAL)
  const t = rota.tela ?? 'leitor'
  const id = (rota.p?.historia as string) ?? (t === 'leitor-lider' ? NACOES[c.usuario.nacao].lider : 'a-grande-partilha')
  const nacao = ehNacao(rota.p?.nacao) ? rota.p.nacao : c.usuario.nacao
  const h = HISTORIAS[id] ?? HISTORIAS['a-grande-partilha']
  const salvo = m.prog[h.id] ?? 0
  const reler = !!rota.p?.reler || t === 'leitor-100'
  const [prog, setProg] = useState(reler ? 0 : salvo)
  const [fonte, setFonte] = useState(16)
  const [reportar, setReportar] = useState(false)
  const [motivo, setMotivo] = useState<string | null>(null)
  const rolagem = useRef<HTMLDivElement>(null)
  const fala = useFala()
  const progRef = useRef(prog)
  progRef.current = prog

  const medir = useCallback(() => {
    const el = rolagem.current
    if (!el) return
    const max = el.scrollHeight - el.clientHeight
    const p = max <= 4 ? 100 : Math.round((el.scrollTop / max) * 100)
    setProg((v) => Math.max(v, Math.min(100, p)))
  }, [])

  // posição inicial: continua de onde parou (ou 50%/100% nos atalhos)
  useEffect(() => {
    const el = rolagem.current
    if (!el) return
    const alvo = t === 'leitor-50' ? 50 : t === 'leitor-100' ? 100 : reler ? 0 : salvo
    requestAnimationFrame(() => {
      const max = el.scrollHeight - el.clientHeight
      el.style.scrollBehavior = 'auto'
      el.scrollTop = (max * alvo) / 100
      el.style.scrollBehavior = ''
      medir()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => medir(), [fonte, medir])

  const guardar = (p: number) =>
    setM((v) => {
      v.prog[h.id] = Math.max(v.prog[h.id] ?? 0, p)
    })
  const voltarBase = () => {
    fala.parar()
    guardar(progRef.current >= 100 ? 99 : progRef.current)
    tela('historias', { nacao })
  }
  const finalizar = () => {
    fala.parar()
    guardar(100)
    aviso('ok', 'História concluída!', `Você terminou de ler "${h.titulo}".`)
    tela('historias', { nacao })
  }

  return (
    <div className="bn-leitor">
      <div className="bn-leitor__barra">
        <button type="button" className="bn-voltar" onClick={voltarBase}>
          <ArrowLeft size={20} /> Voltar para Base
        </button>
        <div className="bn-leitor__ferr">
          <button type="button" className="bn-quad" aria-label="Aumentar fonte" title="Aumentar fonte" disabled={fonte >= 22} onClick={() => setFonte((f) => f + 2)}>
            T<sup>+</sup>
          </button>
          <button type="button" className="bn-quad" aria-label="Diminuir fonte" title="Diminuir fonte" disabled={fonte <= 14} onClick={() => setFonte((f) => f - 2)}>
            T<sup>-</sup>
          </button>
          <span className="bn-sep" />
          <button type="button" className="bn-quad" aria-label="Reportar problema" title="Reportar problema" onClick={() => setReportar(true)}>
            <Flag size={20} />
          </button>
        </div>
      </div>
      <div className="bn-leitor__rola" ref={rolagem} onScroll={medir}>
        <div className="bn-leitor__titulo">{h.titulo}</div>
        <article className="bn-leitor__texto" style={{ fontSize: fonte, lineHeight: 1.75 }}>
          <button type="button" className={cx('bn-audio', fala.tocando && 'on')} aria-label={fala.tocando ? 'Parar leitura' : 'Ouvir a história'} onClick={() => (fala.tocando ? fala.parar() : fala.tocar(`${h.titulo}. ${h.paragrafos.join(' ')}`))}>
            {fala.tocando ? <Square size={14} fill="currentColor" /> : <Volume2 size={18} />}
          </button>
          {h.paragrafos.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <p className="bn-leitor__fim">
            Fim. Quer mais aventuras?{' '}
            <button type="button" className="sq-link" onClick={() => (guardar(progRef.current), ir('narrativas'))}>
              Explore as Narrativas
            </button>
          </p>
        </article>
      </div>
      <footer className="bn-leitor__pe">
        <div className="bn-leitor__prog" role="progressbar" aria-valuenow={prog} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso da leitura">
          <i style={{ width: `${prog}%` }} />
          <span>{prog}%</span>
        </div>
        <div className="bn-leitor__nav">
          <Botao v="neutro" ic={<ChevronLeft />} disabled>
            Anterior
          </Botao>
          <span className="bn-leitor__pag">1 / 1 páginas</span>
          <Botao onClick={finalizar}>Finalizar</Botao>
        </div>
      </footer>

      <Modal aberto={reportar} onFechar={() => setReportar(false)} rotulo="Reportar problema">
        <h2 className="sq-h2">Reportar um problema</h2>
        <p className="sq-sub">O que tem de errado nesta história?</p>
        <div className="bn-motivos" role="radiogroup">
          {MOTIVOS.map((x) => (
            <button key={x} type="button" role="radio" aria-checked={motivo === x} onClick={() => setMotivo(x)}>
              <span className="bn-motivos__bola" /> {x}
            </button>
          ))}
        </div>
        <div className="sq-modal__acoes">
          <Botao v="neutro" onClick={() => setReportar(false)}>
            Cancelar
          </Botao>
          <Botao
            disabled={!motivo}
            onClick={() => {
              setReportar(false)
              setMotivo(null)
              aviso('ok', 'Obrigado por avisar!', 'Nossa equipe vai revisar este texto.')
            }}
          >
            Enviar
          </Botao>
        </div>
      </Modal>
    </div>
  )
}
