// Aba 4 · Minhas cartas: álbum por temporada, filtros, Carregar mais, vazio e carta 3D (tilt).
import { AnimatePresence, motion } from 'framer-motion'
import { RefreshCw, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Alterna, Botao, arte, cx } from '../../nucleo/ui'
import { Suspenso, raizSq } from './comp'
import { CARTA, TEMPORADAS, TOTAL_TEMPORADA, pad3, type Carta, type RaridadeCarta } from './dados'

type Filtro = 'todos' | RaridadeCarta
const FILTROS: { id: Filtro; rot: string }[] = [
  { id: 'todos', rot: 'Todos' },
  { id: 'comum', rot: 'Comum' },
  { id: 'raro', rot: 'Raro' },
  { id: 'lendario', rot: 'Lendário' },
]

export type CfgCartas = { temporada?: string; temporadaAberta?: boolean; raridade?: Filtro; minhas?: boolean; todas?: boolean; carta?: number }

export function AbaCartas({ cfg }: { cfg: CfgCartas }) {
  const [temp, setTemp] = useState(cfg.temporada ?? TEMPORADAS[0].id)
  const [rar, setRar] = useState<Filtro>(cfg.raridade ?? 'todos')
  const [minhas, setMinhas] = useState(!!cfg.minhas)
  const [todas, setTodas] = useState(!!cfg.todas)
  const [carregando, setCarregando] = useState(false)
  const [vendo, setVendo] = useState<Carta | null>(null)
  useEffect(() => {
    if (!cfg.carta) return
    const t = window.setTimeout(() => setVendo(CARTA[cfg.carta!] ?? null), 120)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const t = TEMPORADAS.find((x) => x.id === temp) ?? TEMPORADAS[0]
  const possui = useMemo(() => new Set(t.possui), [t])

  /** posições exibidas: número + carta (quando possuída) */
  const lista = useMemo(() => {
    if (rar !== 'todos') return t.possui.filter((n) => CARTA[n]?.raridade === rar).map((n) => ({ n, carta: CARTA[n] }))
    if (minhas) return t.possui.map((n) => ({ n, carta: CARTA[n] }))
    return Array.from({ length: TOTAL_TEMPORADA }, (_, i) => i + 1).map((n) => ({ n, carta: possui.has(n) ? CARTA[n] : undefined }))
  }, [rar, minhas, t, possui])
  const paginado = rar === 'todos' && !minhas && !todas
  const visiveis = paginado ? lista.slice(0, 10) : lista

  const limpar = () => {
    setRar('todos')
    setMinhas(false)
  }

  return (
    <>
      <div className="cq-cab">
        <h2 className="cq-cab__tit">Minhas cartas</h2>
        <Suspenso
          rotulo="Temporada"
          valor={temp}
          onChange={(v) => {
            setTemp(v)
            setTodas(false)
          }}
          abertoInicial={cfg.temporadaAberta}
          opcoes={TEMPORADAS.map((x) => ({ id: x.id, rot: x.nome }))}
          className="cq-susp--temp"
        />
      </div>
      <div className="cq-filtros">
        <div className="cq-chips" role="group" aria-label="Raridade">
          {FILTROS.map((f) => (
            <button key={f.id} type="button" className={cx('cq-chip', `cq-chip--${f.id}`, rar === f.id && 'cq-chip--ativo')} aria-pressed={rar === f.id} onClick={() => setRar(f.id)}>
              {f.rot}
            </button>
          ))}
        </div>
        <label className="cq-minhas">
          <Alterna on={minhas} onChange={setMinhas} rotulo="Minhas cartas" />
          <span className="cq-minhas__rot">Minhas cartas</span>
          <i className="cq-minhas__div" />
          <span className="cq-minhas__cont">
            {t.possui.length} / {TOTAL_TEMPORADA}
          </span>
        </label>
      </div>

      {visiveis.length === 0 ? (
        <motion.div className="cq-vazio" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <img className="cq-vazio__img" src={arte('conquistas/vazio-cartas')} alt="" />
          <b>Nenhuma carta encontrada</b>
          <p>
            Nenhuma carta combina com os filtros selecionados.
            <br />
            Tente mudar os filtros ou limpe para ver todas as cartas.
          </p>
          <Botao v="contorno" onClick={limpar}>
            Limpar filtros
          </Botao>
        </motion.div>
      ) : (
        <>
          <div className={cx('cq-cartas', paginado && 'cq-cartas--fade')}>
            {visiveis.map(({ n, carta }, i) =>
              carta ? (
                <motion.button
                  key={`${temp}-${n}`}
                  type="button"
                  className="cq-carta"
                  onClick={() => setVendo(carta)}
                  aria-label={`Carta ${pad3(n)}: ${carta.nome}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i, 12) * 0.03 }}
                  whileHover={{ y: -6, rotate: -1 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <img src={arte(carta.arte)} alt="" loading="lazy" draggable={false} />
                </motion.button>
              ) : (
                <motion.div key={`${temp}-${n}`} className="cq-carta cq-carta--vazia" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i, 12) * 0.03 }} aria-label={`Carta ${pad3(n)} ainda não conquistada`}>
                  <span>{pad3(n)}</span>
                </motion.div>
              ),
            )}
          </div>
          {paginado && lista.length > 10 && (
            <div className="cq-mais">
              <Botao
                v="contorno"
                carregando={carregando}
                ic={<RefreshCw />}
                onClick={() => {
                  setCarregando(true)
                  window.setTimeout(() => {
                    setCarregando(false)
                    setTodas(true)
                  }, 600)
                }}
              >
                Carregar mais
              </Botao>
            </div>
          )}
        </>
      )}
      <AnimatePresence>{vendo && <CartaViva key="c" carta={vendo} onFechar={() => setVendo(null)} />}</AnimatePresence>
    </>
  )
}

/* ------------------------------------------------------------------ carta 3D com tilt (hover.dev) */
const R = 32.5 // rotação máxima ±16,25°
const K = 0.12 // mola
const AMORT = 0.72 // amortecimento

function CartaViva({ carta, onFechar }: { carta: Carta; onFechar: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const alvo = useRef({ x: 0, y: 0, gx: 50, gy: 50 })
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onFechar])

  useEffect(() => {
    const reduzido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduzido) return
    let raf = 0
    const s = { x: 0, y: 0, vx: 0, vy: 0 }
    const passo = () => {
      const a = alvo.current
      s.vx = (s.vx + (a.x - s.x) * K) * AMORT
      s.vy = (s.vy + (a.y - s.y) * K) * AMORT
      s.x += s.vx
      s.y += s.vy
      const el = ref.current
      if (el) {
        el.style.transform = `perspective(900px) rotateX(${s.x.toFixed(2)}deg) rotateY(${s.y.toFixed(2)}deg)`
        el.style.setProperty('--gx', `${a.gx}%`)
        el.style.setProperty('--gy', `${a.gy}%`)
      }
      raf = requestAnimationFrame(passo)
    }
    raf = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(raf)
  }, [])

  const mover = (cx: number, cy: number) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = Math.min(1, Math.max(0, (cx - r.left) / r.width))
    const py = Math.min(1, Math.max(0, (cy - r.top) / r.height))
    alvo.current = { x: -(py - 0.5) * R, y: (px - 0.5) * R, gx: px * 100, gy: py * 100 }
  }
  const soltar = () => (alvo.current = { x: 0, y: 0, gx: 50, gy: 50 })

  return createPortal(
    <motion.div className="cq-cv" role="dialog" aria-modal="true" aria-label={`Carta ${carta.nome}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <button type="button" className="cq-cv__fechar" onClick={onFechar}>
        Fechar <X />
      </button>
      <motion.div className="cq-cv__area" initial={{ scale: 0.7, y: 40 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.8, opacity: 0 }} transition={{ type: 'spring', damping: 18, stiffness: 220 }}>
        <div
          ref={ref}
          className="cq-cv__carta"
          style={{ '--gx': '50%', '--gy': '50%' } as CSSProperties}
          onPointerMove={(e) => mover(e.clientX, e.clientY)}
          onPointerLeave={soltar}
          onPointerUp={(e) => e.pointerType !== 'mouse' && soltar()}
        >
          <img src={arte(carta.arte)} alt={carta.nome} draggable={false} />
          <i className="cq-cv__brilho" />
        </div>
        <p className="cq-cv__dica">Mova o mouse ou arraste sobre a carta</p>
      </motion.div>
    </motion.div>,
    raizSq(),
  )
}
