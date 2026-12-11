// Peças compartilhadas da Prova Genial: modal central, folha inferior (bottom sheet), hexágono de disciplina,
// hero da missão/resultado, card do professor, cards de estatística e linha da lista de questões.
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, ChevronRight, CircleMinus, CircleAlert, CircleX, ExternalLink, Timer, X, ZoomIn } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Arte, cx } from '../../nucleo/ui'
import { DISCIPLINAS, PODER, materiasDa, tempoTxt, type Disciplina, type PoderId, type Prova, type StatusQ } from './dados'

const raiz = () => (document.querySelector('.sq') as HTMLElement | null) ?? document.body

/* ------------------------------------------------------------------ modal central */
export function ModalPG({
  aberto,
  arte,
  tile,
  tom,
  titulo,
  texto,
  children,
  onFechar,
  rotulo,
}: {
  aberto: boolean
  arte?: string
  /** arte dentro de um quadrado com gradiente da cor do poder */
  tile?: boolean
  tom?: 'luz' | 'missao' | 'cartas' | 'alerta'
  titulo: ReactNode
  texto?: ReactNode
  children?: ReactNode
  onFechar?: () => void
  rotulo?: string
}) {
  useEffect(() => {
    if (!aberto || !onFechar) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberto, onFechar])
  return createPortal(
    <AnimatePresence>
      {aberto && (
        <motion.div className={cx('pg-veu', tom && `pg-veu--${tom}`)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={rotulo ?? (typeof titulo === 'string' ? titulo : undefined)}
            className="pg-modal"
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: 'spring', damping: 24, stiffness: 320 }}
          >
            {arte &&
              (tile ? (
                <motion.span className={cx('pg-modal__tile', tom && `pg-modal__tile--${tom}`)} initial={{ rotate: -12, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', damping: 10, stiffness: 200, delay: 0.1 }}>
                  <Arte n={arte} />
                  <i className="pg-brilho" />
                </motion.span>
              ) : (
                <motion.span className="pg-modal__arte" initial={{ y: -10, scale: 0.8 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', damping: 12, delay: 0.05 }}>
                  <Arte n={arte} />
                </motion.span>
              ))}
            <h2 className="pg-modal__tit">{titulo}</h2>
            {texto && <p className="pg-modal__txt">{texto}</p>}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    raiz(),
  )
}

/* ------------------------------------------------------------------ folha inferior */
export function Folha({ aberta, onFechar, children, rodape, rotulo, larga }: { aberta: boolean; onFechar: () => void; children: ReactNode; rodape?: ReactNode; rotulo: string; larga?: boolean }) {
  useEffect(() => {
    if (!aberta) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberta, onFechar])
  return createPortal(
    <AnimatePresence>
      {aberta && (
        <motion.div key="veu" className="pg-folha-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
          <motion.section
            className={cx('pg-folha', larga && 'pg-folha--larga')}
            role="dialog"
            aria-modal="true"
            aria-label={rotulo}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
          >
            <button type="button" className="pg-fechar" onClick={onFechar}>
              FECHAR <X />
            </button>
            <div className="pg-folha__corpo">{children}</div>
            {rodape && <div className="pg-folha__rodape">{rodape}</div>}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>,
    raiz(),
  )
}

/* ------------------------------------------------------------------ disciplina */
export function Hexagono({ d, t = 'm' }: { d: Disciplina; t?: 'p' | 'm' | 'g' }) {
  return (
    <span className={cx('pg-hex', `pg-hex--${t}`)} style={{ ['--c' as string]: d.cor, ['--c2' as string]: d.cor2 }} title={d.nome} aria-label={d.nome} role="img">
      {d.icone ? <Arte n={d.icone} /> : <b aria-hidden>{d.emoji}</b>}
    </span>
  )
}

export function Hexagonos({ prova, max = 3 }: { prova: Prova; max?: number }) {
  const ds = materiasDa(prova)
  return (
    <span className="pg-hexs">
      {ds.slice(0, max).map((d) => (
        <Hexagono key={d.id} d={d} />
      ))}
      {ds.length > max && <span className="pg-hexs__mais">+{ds.length - max}</span>}
    </span>
  )
}

/* ------------------------------------------------------------------ hero */
export function Hero({ titulo, children, arte = 'prova-genial/lampada-planeta-grande' }: { titulo: ReactNode; children?: ReactNode; arte?: string }) {
  return (
    <div className="pg-hero">
      <div className="pg-hero__fundo" aria-hidden>
        <Arte n="poderes/resultado-fundo-topo" />
      </div>
      <motion.span className="pg-hero__ic" initial={{ y: 16, scale: 0.85, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 12 }}>
        <Arte n={arte} />
      </motion.span>
      <span className="pg-tag">PROVA GENIAL</span>
      <h1 className="pg-hero__tit">{titulo}</h1>
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ card do professor */
export function CardProfessor({ prova, onTopicos, onZoom, semBorda }: { prova: Prova; onTopicos: () => void; onZoom: (img: string) => void; semBorda?: boolean }) {
  const iniciais = prova.professor
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
  return (
    <section className={cx('pg-prof', semBorda && 'pg-prof--solto')}>
      <div className={cx('pg-prof__topo', !prova.img && 'pg-prof__topo--sem')}>
        <div className="pg-prof__txt">
          <div className="pg-prof__quem">
            <span className="pg-prof__av">{iniciais}</span>
            <b>Professor(a): {prova.professor}</b>
          </div>
          {prova.mensagem.map((m, i) => (
            <p key={i}>{m}</p>
          ))}
        </div>
        {prova.img && (
          <div className="pg-prof__img">
            <Arte n={prova.img} alt="Imagem anexada pelo professor" />
            <button type="button" className="pg-zoom" aria-label="Ampliar imagem" onClick={() => onZoom(prova.img!)}>
              <ZoomIn />
            </button>
          </div>
        )}
      </div>
      <div className="pg-prof__info">
        <span className="pg-prof__disc">
          Disciplina(s): <Hexagonos prova={prova} />
        </span>
        <span className="pg-prof__datas">
          <span>Começa: {prova.comeca}</span>
          <span>Termina: {prova.termina}</span>
        </span>
      </div>
      <button type="button" className="pg-link" onClick={onTopicos}>
        <ExternalLink /> Mostrar tópicos avaliados
      </button>
    </section>
  )
}

/** conteúdo da folha "Tópicos avaliados" */
export function Topicos({ prova }: { prova: Prova }) {
  const grupos = materiasDa(prova).map((d) => ({ d, topicos: [...new Set([...prova.materias.filter((m) => m.id === d.id).map((m) => m.topico)])] }))
  return (
    <div className="pg-topicos">
      <h2 className="pg-folha__tit">Tópicos avaliados</h2>
      <p className="pg-folha__sub">Estes são os tópicos que serão avaliados</p>
      <ul>
        {grupos.map(({ d, topicos }, i) => (
          <motion.li key={d.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
            <span className="pg-topicos__cab">
              <Hexagono d={d} t="p" /> <b>{d.nome}</b>
            </span>
            {topicos.map((t) => (
              <span key={t} className="pg-topicos__item">
                {t}
              </span>
            ))}
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ estatística */
export function Estat({ arte, valor, rotulo, emoji }: { arte?: string; emoji?: string; valor: ReactNode; rotulo: string }) {
  return (
    <motion.div className="pg-estat" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <span className="pg-estat__ic">{arte ? <Arte n={arte} /> : <b aria-hidden>{emoji}</b>}</span>
      <b className="pg-estat__v">{valor}</b>
      <span className="pg-estat__r">{rotulo}</span>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ tempo */
export function PilulaTempo({ seg, grande }: { seg: number; grande?: boolean }) {
  const alerta = seg <= 30 * 60
  return (
    <span className={cx('pg-tempo', alerta && 'pg-tempo--alerta', grande && 'pg-tempo--g')} aria-live="off">
      {grande && <Timer />}
      {tempoTxt(seg)}
    </span>
  )
}

/* ------------------------------------------------------------------ linha da lista */
const ROT_STATUS: Record<StatusQ | 'respondeu', string> = {
  acertou: 'Acertou',
  errou: 'Errou',
  parcial: 'Acertou parcialmente',
  'nao-respondeu': 'Não respondeu',
  respondeu: 'Respondeu',
}
const IC_STATUS: Record<StatusQ | 'respondeu', ReactNode> = {
  acertou: <CheckCircle2 />,
  respondeu: <CheckCircle2 />,
  errou: <CircleX />,
  parcial: <CircleAlert />,
  'nao-respondeu': <CircleMinus />,
}

export function LinhaQuestao({ n, status, poder, atual, onClick, materia }: { n: number; status: StatusQ | 'respondeu'; poder?: PoderId; atual?: boolean; onClick?: () => void; materia?: string }) {
  const [dica, setDica] = useState(false)
  const d = materia ? DISCIPLINAS[materia] : undefined
  const conteudo = (
    <>
      <span className={cx('pg-lq__ic', `pg-lq__ic--${status}`)}>{IC_STATUS[status]}</span>
      <b className="pg-lq__n">Questão {n}</b>
      {d && <Hexagono d={d} t="p" />}
      {poder && (
        <span className="pg-lq__poder" onMouseEnter={() => setDica(true)} onMouseLeave={() => setDica(false)} onFocus={() => setDica(true)} onBlur={() => setDica(false)}>
          <Arte n={PODER[poder].mini} alt={`${PODER[poder].nome} utilizado`} />
          <AnimatePresence>
            {dica && (
              <motion.span className="pg-dica pg-dica--dir" initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                {PODER[poder].nome} utilizado
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      )}
      {atual && <span className="pg-lq__atual">Você está aqui</span>}
      <span className={cx('pg-st', `pg-st--${status}`)}>{ROT_STATUS[status]}</span>
      {onClick && <ChevronRight className="pg-lq__seta" />}
    </>
  )
  if (!onClick) return <div className="pg-lq">{conteudo}</div>
  return (
    <button type="button" className={cx('pg-lq', 'pg-lq--clica', atual && 'pg-lq--atual')} onClick={onClick}>
      {conteudo}
    </button>
  )
}

/** zoom de imagem */
export function Zoom({ img, onFechar }: { img: string | null; onFechar: () => void }) {
  return createPortal(
    <AnimatePresence>
      {img && (
        <motion.div className="pg-zoomveu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onFechar} role="dialog" aria-label="Imagem ampliada">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="pg-zoomveu__img">
            <Arte n={img} />
          </motion.div>
          <button type="button" className="pg-fechar pg-fechar--claro" onClick={onFechar}>
            FECHAR <X />
          </button>
        </motion.div>
      )}
    </AnimatePresence>,
    raiz(),
  )
}
