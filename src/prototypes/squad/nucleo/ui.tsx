// Kit de UI da Squad (Yunara Seafoam). Todos os módulos montam suas telas com estes blocos.
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, ChevronRight, Gift, Info, TriangleAlert, X } from 'lucide-react'
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react'
import { createPortal } from 'react-dom'
import { useSquad, type AvisoT } from './estado'

/** caminho de uma arte em public/squad (sem extensão → .webp) */
export const arte = (n: string) => (n.startsWith('http') || n.startsWith('.') || n.startsWith('/') ? n : `./squad/${/\.(webp|svg|png|jpg|gif|mp4)$/.test(n) ? n : n + '.webp'}`)

/** junta classes ignorando falsos */
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/** número no formato brasileiro */
export const num = (n: number) => n.toLocaleString('pt-BR')

/* ------------------------------------------------------------------ botões */
type BotaoProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  v?: 'primario' | 'contorno' | 'neutro' | 'fantasma' | 'perigo' | 'roxo' | 'amarelo' | 'verde' | 'azul' | 'branco'
  t?: 'p' | 'm' | 'g'
  cheio?: boolean
  carregando?: boolean
  ic?: ReactNode
  icFim?: ReactNode
}
export function Botao({ v = 'primario', t = 'm', cheio, carregando, ic, icFim, className, children, disabled, ...r }: BotaoProps) {
  return (
    <button
      type="button"
      className={cx('sq-bt', v !== 'primario' && `sq-bt--${v}`, t !== 'm' && `sq-bt--${t}`, cheio && 'sq-bt--cheio', className)}
      disabled={disabled || carregando}
      {...r}
    >
      {carregando ? <span className="sq-bt__giro" aria-hidden /> : ic}
      {children}
      {!carregando && icFim}
    </button>
  )
}

export function IcBotao({ rotulo, borda, className, children, ...r }: ButtonHTMLAttributes<HTMLButtonElement> & { rotulo: string; borda?: boolean }) {
  return (
    <button type="button" aria-label={rotulo} title={rotulo} className={cx('sq-icbt', borda && 'sq-icbt--borda', className)} {...r}>
      {children}
    </button>
  )
}

/* ------------------------------------------------------------------ cartões */
export function Cartao({
  className,
  children,
  onClick,
  sel,
  semPadding,
  style,
  rotulo,
}: {
  className?: string
  children: ReactNode
  onClick?: () => void
  sel?: boolean
  semPadding?: boolean
  style?: CSSProperties
  rotulo?: string
}) {
  const cls = cx('sq-card', onClick && 'sq-card--clica', sel && 'sq-card--sel', semPadding && 'sq-card--sem-p', className)
  if (onClick)
    return (
      <div
        role="button"
        tabIndex={0}
        aria-label={rotulo}
        aria-pressed={sel}
        className={cls}
        style={style}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onClick()
          }
        }}
      >
        {children}
      </div>
    )
  return (
    <div className={cls} style={style}>
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ selos */
export function Selo({ cor, cheio, children, ic }: { cor?: 'vermelho' | 'amarelo' | 'verde' | 'roxo' | 'azul' | 'cinza' | 'laranja'; cheio?: boolean; children: ReactNode; ic?: ReactNode }) {
  return (
    <span className={cx('sq-selo', cor && `sq-selo--${cor}`, cheio && 'sq-selo--cheio')}>
      {ic}
      {children}
    </span>
  )
}

export function Chip({ ativo, onClick, children, ic }: { ativo?: boolean; onClick?: () => void; children: ReactNode; ic?: ReactNode }) {
  return (
    <button type="button" className={cx('sq-chip', ativo && 'sq-chip--ativo')} aria-pressed={ativo} onClick={onClick}>
      {ic}
      {children}
    </button>
  )
}

/* ------------------------------------------------------------------ progresso */
export function Barra({ valor, max = 100, texto, cor, grande, style }: { valor: number; max?: number; texto?: ReactNode; cor?: string; grande?: boolean; style?: CSSProperties }) {
  const p = max > 0 ? Math.max(0, Math.min(100, (valor / max) * 100)) : 0
  return (
    <div
      className={cx('sq-barra', grande && 'sq-barra--g')}
      role="progressbar"
      aria-valuenow={valor}
      aria-valuemin={0}
      aria-valuemax={max}
      style={{ ...(cor ? ({ '--c': cor } as CSSProperties) : {}), ...style }}
    >
      <i style={{ width: `${p}%` }} />
      {texto !== undefined && <span>{texto}</span>}
    </div>
  )
}

/** número que anima até o valor */
export function Contador({ valor, duracao = 700 }: { valor: number; duracao?: number }) {
  const [v, setV] = useState(valor)
  const de = useRef(valor)
  useEffect(() => {
    const ini = de.current
    if (ini === valor) return
    const t0 = performance.now()
    let raf = 0
    const passo = (t: number) => {
      const k = Math.min(1, (t - t0) / duracao)
      const e = 1 - Math.pow(1 - k, 3)
      setV(Math.round(ini + (valor - ini) * e))
      if (k < 1) raf = requestAnimationFrame(passo)
      else de.current = valor
    }
    raf = requestAnimationFrame(passo)
    return () => {
      cancelAnimationFrame(raf)
      de.current = valor
    }
  }, [valor, duracao])
  return <>{num(v)}</>
}

/* ------------------------------------------------------------------ campos */
export function Campo({
  rotulo,
  erro,
  ic,
  fim,
  id,
  className,
  ...r
}: InputHTMLAttributes<HTMLInputElement> & { rotulo?: string; erro?: string | false; ic?: ReactNode; fim?: ReactNode }) {
  const auto = useMemo(() => 'c' + Math.random().toString(36).slice(2, 8), [])
  const i = id ?? auto
  return (
    <div className={cx('sq-campo', className)}>
      {rotulo && <label htmlFor={i}>{rotulo}</label>}
      <div className={cx('sq-entrada', erro && 'sq-entrada--erro')}>
        {ic}
        <input id={i} aria-invalid={!!erro} {...r} />
        {fim}
      </div>
      {erro && (
        <span className="sq-campo__erro" role="alert">
          <AlertCircle /> {erro}
        </span>
      )}
    </div>
  )
}

export function AreaTexto({ rotulo, erro, id, className, ...r }: TextareaHTMLAttributes<HTMLTextAreaElement> & { rotulo?: string; erro?: string | false }) {
  const auto = useMemo(() => 't' + Math.random().toString(36).slice(2, 8), [])
  const i = id ?? auto
  return (
    <div className={cx('sq-campo', className)}>
      {rotulo && <label htmlFor={i}>{rotulo}</label>}
      <div className={cx('sq-entrada', erro && 'sq-entrada--erro')}>
        <textarea id={i} {...r} />
      </div>
      {erro && (
        <span className="sq-campo__erro" role="alert">
          <AlertCircle /> {erro}
        </span>
      )}
    </div>
  )
}

export function Alterna({ on, onChange, rotulo }: { on: boolean; onChange: (v: boolean) => void; rotulo: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={rotulo} className={cx('sq-alterna', on && 'sq-alterna--on')} onClick={() => onChange(!on)} />
}

/* ------------------------------------------------------------------ abas */
export function Abas<T extends string>({ itens, valor, onChange, className }: { itens: { id: T; rot: ReactNode }[]; valor: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div className={cx('sq-abas', className)} role="tablist">
      {itens.map((i) => (
        <button key={i.id} type="button" role="tab" aria-selected={valor === i.id} className={cx('sq-aba', valor === i.id && 'sq-aba--ativa')} onClick={() => onChange(i.id)}>
          {i.rot}
        </button>
      ))}
    </div>
  )
}

export function Segmento<T extends string>({ itens, valor, onChange }: { itens: { id: T; rot: ReactNode }[]; valor: T; onChange: (v: T) => void }) {
  return (
    <div className="sq-seg">
      {itens.map((i) => (
        <button key={i.id} type="button" aria-pressed={valor === i.id} onClick={() => onChange(i.id)}>
          {i.rot}
        </button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ camadas */
/** destino dos portais: a raiz .sq (fica dentro do iframe/tela) */
const raiz = () => (document.querySelector('.sq') as HTMLElement | null) ?? document.body
/** raiz dos portais: a própria div .sq desta instância, entregue por contexto
 *  (evita pegar uma .sq antiga durante a troca de atalho ou cair no body sem estilos) */
export const RaizPortais = createContext<HTMLElement | null>(null)
function useRaiz() {
  const ctx = useContext(RaizPortais)
  const [r, setR] = useState<HTMLElement | null>(null)
  useEffect(() => {
    if (!ctx) setR(raiz())
  }, [ctx])
  return ctx ?? r
}

export function Modal({
  aberto,
  onFechar,
  children,
  tam,
  centro,
  semFechar,
  rotulo,
}: {
  aberto: boolean
  onFechar?: () => void
  children: ReactNode
  tam?: 'm' | 'l' | 'xl'
  centro?: boolean
  semFechar?: boolean
  rotulo?: string
}) {
  const alvo = useRaiz()
  useEffect(() => {
    if (!aberto || !onFechar || semFechar) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberto, onFechar, semFechar])
  if (!alvo) return null
  return createPortal(
    <AnimatePresence>
      {aberto && (
        <motion.div
          className="sq-veu"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && !semFechar && onFechar?.()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={rotulo}
            className={cx('sq-modal', tam && tam !== 'm' && `sq-modal--${tam}`, centro && 'sq-modal--centro')}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          >
            {onFechar && !semFechar && (
              <IcBotao rotulo="Fechar" className="sq-modal__fechar" onClick={onFechar}>
                <X />
              </IcBotao>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    alvo,
  )
}

export function Gaveta({ aberta, onFechar, titulo, children, acoes }: { aberta: boolean; onFechar: () => void; titulo: ReactNode; children: ReactNode; acoes?: ReactNode }) {
  const alvo = useRaiz()
  useEffect(() => {
    if (!aberta) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberta, onFechar])
  if (!alvo) return null
  return createPortal(
    <AnimatePresence>
      {aberta && (
        <>
          <motion.div key="v" className="sq-gaveta-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onFechar} />
          <motion.aside
            key="g"
            className="sq-gaveta"
            role="dialog"
            aria-modal="true"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <div className="sq-gaveta__cab">
              <h2 className="sq-h3">{titulo}</h2>
              {acoes}
              <IcBotao rotulo="Fechar" onClick={onFechar}>
                <X />
              </IcBotao>
            </div>
            <div className="sq-gaveta__corpo">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>,
    alvo,
  )
}

/** modal de confirmação padrão */
export function Confirmar({
  aberto,
  titulo,
  texto,
  arte: a,
  sim = 'Confirmar',
  nao = 'Cancelar',
  perigo,
  onSim,
  onNao,
}: {
  aberto: boolean
  titulo: string
  texto?: ReactNode
  arte?: string
  sim?: string
  nao?: string
  perigo?: boolean
  onSim: () => void
  onNao: () => void
}) {
  return (
    <Modal aberto={aberto} onFechar={onNao} centro rotulo={titulo}>
      {a && <img className="sq-modal__arte" src={arte(a)} alt="" />}
      <h2 className="sq-h2">{titulo}</h2>
      {texto && <p className="sq-sub">{texto}</p>}
      <div className="sq-modal__acoes">
        <Botao v="neutro" onClick={onNao}>
          {nao}
        </Botao>
        <Botao v={perigo ? 'perigo' : 'primario'} onClick={onSim}>
          {sim}
        </Botao>
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ avisos */
const IC_AVISO: Record<AvisoT['tipo'], ReactNode> = {
  ok: <CheckCircle2 />,
  erro: <AlertCircle />,
  aviso: <TriangleAlert />,
  info: <Info />,
  premio: <Gift />,
}
export function Avisos() {
  const { avisos, fecharAviso } = useSquad()
  return (
    <div className="sq-avisos" aria-live="polite">
      <AnimatePresence>
        {avisos.map((a) => (
          <motion.div
            key={a.id}
            layout
            className={cx('sq-aviso', `sq-aviso--${a.tipo}`)}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40 }}
          >
            <span className="sq-aviso__ic">{a.icone ? <img src={arte(a.icone)} alt="" /> : IC_AVISO[a.tipo]}</span>
            <span className="sq-aviso__txt">
              <b>{a.titulo}</b>
              {a.texto && <span>{a.texto}</span>}
            </span>
            <IcBotao rotulo="Fechar aviso" onClick={() => fecharAviso(a.id)} style={{ width: 28, height: 28 }}>
              <X />
            </IcBotao>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------------------------------------------ estrutura */
/** cabeçalho de módulo: trilha (migalhas), título, subtítulo e ações à direita */
export function Cabecalho({
  titulo,
  sub,
  trilha,
  acoes,
  voltar,
}: {
  titulo: ReactNode
  sub?: ReactNode
  trilha?: { rot: string; ir?: () => void }[]
  acoes?: ReactNode
  voltar?: () => void
}) {
  return (
    <header className="sq-cab">
      {voltar && (
        <IcBotao rotulo="Voltar" borda onClick={voltar}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </IcBotao>
      )}
      <div className="sq-cab__txt">
        {trilha && trilha.length > 0 && (
          <nav className="sq-trilha" aria-label="Você está em">
            {trilha.map((t, i) => (
              <span key={i} className="sq-linha" style={{ gap: 6 }}>
                {i > 0 && <ChevronRight />}
                {t.ir ? (
                  <button type="button" onClick={t.ir}>
                    {t.rot}
                  </button>
                ) : (
                  <span>{t.rot}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="sq-h1">{titulo}</h1>
        {sub && <p className="sq-sub">{sub}</p>}
      </div>
      {acoes}
    </header>
  )
}

export function Vazio({ arte: a, titulo, texto, children }: { arte?: string; titulo: string; texto?: ReactNode; children?: ReactNode }) {
  return (
    <div className="sq-vazio">
      {a && <img src={arte(a)} alt="" />}
      <b>{titulo}</b>
      {texto && <p>{texto}</p>}
      {children}
    </div>
  )
}

/** imagem de public/squad com fallback (some se a arte não existir) */
export function Arte({ n, alt = '', className, style }: { n: string; alt?: string; className?: string; style?: CSSProperties }) {
  const [erro, setErro] = useState(false)
  if (erro) return null
  return <img src={arte(n)} alt={alt} className={className} style={style} onError={() => setErro(true)} loading="lazy" draggable={false} />
}

/* ------------------------------------------------------------------ confete */
const CORES = ['#00a19a', '#e3b226', '#7b3fe4', '#e64593', '#2f80ed', '#f2792b']
export function Confete({ ativo, n = 70 }: { ativo: boolean; n?: number }) {
  const pecas = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        dx: (Math.random() - 0.5) * 300,
        r: (Math.random() - 0.5) * 1440,
        cor: CORES[i % CORES.length],
        dur: 1.8 + Math.random() * 1.4,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ativo, n],
  )
  const alvo = useRaiz()
  if (!ativo || !alvo) return null
  return createPortal(
    <div className="sq-confete" aria-hidden>
      {pecas.map((p, i) => (
        <i
          key={i}
          style={
            {
              left: `${p.left}%`,
              background: p.cor,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.dur}s`,
              '--dx': `${p.dx}px`,
              '--r': `${p.r}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>,
    alvo,
  )
}

/** dispara confete por alguns segundos: const [c, soltar] = useConfete(); soltar(); <Confete ativo={c} /> */
export function useConfete(ms = 3200): [boolean, () => void] {
  const [on, setOn] = useState(false)
  const t = useRef<number>(0)
  const soltar = () => {
    setOn(false)
    window.clearTimeout(t.current)
    requestAnimationFrame(() => setOn(true))
    t.current = window.setTimeout(() => setOn(false), ms)
  }
  useEffect(() => () => window.clearTimeout(t.current), [])
  return [on, soltar]
}

/** atraso simulado (carregamentos) */
export function useAtraso(ms: number, dep: unknown = 0) {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    setOk(false)
    const t = window.setTimeout(() => setOk(true), ms)
    return () => window.clearTimeout(t)
  }, [ms, dep])
  return ok
}

/** contagem regressiva em segundos (reinicia quando `seg` muda) */
export function useRelogio(seg: number, rodando = true, aoFim?: () => void) {
  const [st, setSt] = useState({ base: seg, s: seg })
  const s = st.base === seg ? st.s : seg
  const fim = useRef(aoFim)
  fim.current = aoFim
  useEffect(() => {
    if (!rodando) return
    if (s <= 0) {
      fim.current?.()
      return
    }
    const t = window.setTimeout(() => setSt({ base: seg, s: s - 1 }), 1000)
    return () => window.clearTimeout(t)
  }, [s, seg, rodando])
  return s
}

export const mmss = (s: number) => `${String(Math.floor(Math.max(0, s) / 60)).padStart(2, '0')}:${String(Math.max(0, s) % 60).padStart(2, '0')}`

/** animação padrão de entrada de tela */
export function Tela({ children, chave, className }: { children: ReactNode; chave?: string; className?: string }) {
  return (
    <motion.div key={chave} className={className} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      {children}
    </motion.div>
  )
}

/**
 * Teclado nos quizzes: A, B, C, D… marcam a alternativa de mesma posição.
 * Ignora quando o foco está num campo de texto, com Ctrl/Cmd/Alt, ou com algum modal aberto por cima.
 */
export function useTeclasAlternativas(total: number, escolher: (indice: number) => void, ativo = true) {
  const ref = useRef(escolher)
  ref.current = escolher
  useEffect(() => {
    if (!ativo || total <= 0) return
    const k = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.key.length !== 1) return
      const alvo = e.target as HTMLElement | null
      if (alvo && (alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.isContentEditable)) return
      if (document.querySelector('[role="dialog"], [aria-modal="true"]')) return
      const i = e.key.toLowerCase().charCodeAt(0) - 97
      if (i < 0 || i >= total) return
      e.preventDefault()
      ref.current(i)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [total, ativo])
}
