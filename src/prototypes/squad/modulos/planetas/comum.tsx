// Planetas · peças compartilhadas (também usadas pelo módulo cronograma).
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Clock3 } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { PLANETAS } from '../../../planetas/planetas'
import { arte, cx } from '../../nucleo/ui'
import type { PlanetaCat } from './dados'
import { statusPlaneta, type Prog } from './estado'

const PlanetaGirando = lazy(() => import('../../../planetas/PlanetaGirando').then((m) => ({ default: m.PlanetaGirando })))

const reduzMovimento = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** planeta em destaque: modelo 3D girando quando existe; senão a arte 2D flutuando */
export function Planeta3D({ p, tamanho, arrastavel = true, className, style }: { p: PlanetaCat; tamanho: number | string; arrastavel?: boolean; className?: string; style?: CSSProperties }) {
  const img = <img className="pl-planeta2d" src={arte(p.poster)} alt={p.nome} draggable={false} style={{ width: tamanho, height: tamanho }} />
  if (!p.idPlaneta3d) return <div className={cx('pl-planeta3d pl-planeta3d--2d', className)} style={style}>{img}</div>
  return (
    <div className={cx('pl-planeta3d', className)} style={style}>
      <Suspense fallback={img}>
        <PlanetaGirando planeta={PLANETAS[p.idPlaneta3d]} base="./" tamanho={tamanho} arrastavel={arrastavel} sombra={false} alt={p.nome} />
      </Suspense>
    </div>
  )
}

/* ------------------------------------------------------------------ modal no padrão do Figma (484 px, faixa de arte) */
const raiz = () => (document.querySelector('.sq') as HTMLElement | null) ?? document.body

export function ModalPl({ aberto, onFechar, children, rotulo, largo, style }: { aberto: boolean; onFechar: () => void; children: ReactNode; rotulo: string; largo?: boolean; style?: CSSProperties }) {
  useEffect(() => {
    if (!aberto) return
    const k = (ev: KeyboardEvent) => ev.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberto, onFechar])
  return createPortal(
    <AnimatePresence>
      {aberto && (
        <motion.div className="pl-veu" style={style} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(ev) => ev.target === ev.currentTarget && onFechar()}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={rotulo}
            className={cx('pl-modal', largo && 'pl-modal--largo')}
            initial={{ opacity: 0, y: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ type: 'spring', damping: 24, stiffness: 300 }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    raiz(),
  )
}

/** faixa de arte do modal (degradê na cor do tema, brilhos ✦, raios de luz opcionais) */
export function FaixaArte({ src, off, raios, grande, children }: { src?: string; off?: boolean; raios?: boolean; grande?: boolean; children?: ReactNode }) {
  return (
    <div className={cx('pl-faixa', off && 'pl-faixa--off', raios && 'pl-faixa--raios', grande && 'pl-faixa--g')}>
      {raios && <span className="pl-faixa__raios" aria-hidden />}
      {!off && <Brilhos />}
      {children ?? (src && <motion.img src={arte(src)} alt="" initial={{ scale: 0.6, opacity: 0, rotate: -6 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: 'spring', damping: 12, stiffness: 180, delay: 0.08 }} />)}
    </div>
  )
}

export function Brilhos() {
  return (
    <span className="pl-brilhos" aria-hidden>
      {['12% 18%', '82% 14%', '70% 78%', '22% 76%', '90% 52%', '8% 50%'].map((pos, i) => (
        <i key={i} style={{ left: pos.split(' ')[0], top: pos.split(' ')[1], animationDelay: `${i * 0.35}s`, fontSize: i % 2 ? 12 : 18 }}>
          ✦
        </i>
      ))}
    </span>
  )
}

/* ------------------------------------------------------------------ seletor com múltipla escolha (Galáxias / Filtrar por) */
export function Multi<T extends string>({
  rotulo,
  opcoes,
  valor,
  onChange,
  contar = 'sempre',
  abertoInicial,
  alinhar = 'esq',
}: {
  rotulo: string
  opcoes: { id: T; rot: string }[]
  valor: T[]
  onChange: (v: T[]) => void
  contar?: 'sempre' | 'se-algum'
  abertoInicial?: boolean
  alinhar?: 'esq' | 'dir'
}) {
  const [aberto, setAberto] = useState(!!abertoInicial)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!aberto) return
    const f = (ev: MouseEvent) => !ref.current?.contains(ev.target as Node) && setAberto(false)
    const k = (ev: KeyboardEvent) => ev.key === 'Escape' && setAberto(false)
    document.addEventListener('mousedown', f)
    window.addEventListener('keydown', k)
    return () => {
      document.removeEventListener('mousedown', f)
      window.removeEventListener('keydown', k)
    }
  }, [aberto])
  const n = valor.length
  const txt = contar === 'sempre' || n > 0 ? `${rotulo} (${n})` : rotulo
  return (
    <div className="pl-multi" ref={ref}>
      <button type="button" className={cx('pl-multi__bt', aberto && 'pl-multi__bt--aberto')} aria-expanded={aberto} aria-haspopup="listbox" onClick={() => setAberto((v) => !v)}>
        <span>{txt}</span>
        <ChevronDown />
      </button>
      <AnimatePresence>
        {aberto && (
          <motion.ul
            role="listbox"
            aria-multiselectable="true"
            className={cx('pl-multi__lista', alinhar === 'dir' && 'pl-multi__lista--dir')}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            {opcoes.map((o) => {
              const sel = valor.includes(o.id)
              return (
                <li key={o.id}>
                  <button type="button" role="option" aria-selected={sel} onClick={() => onChange(sel ? valor.filter((v) => v !== o.id) : [...valor, o.id])}>
                    <span>{o.rot}</span>
                    <i className={cx('pl-check', sel && 'pl-check--on')}>{sel && <Check />}</i>
                  </button>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------------------------------------------ cartão de planeta (grade e drawer) */
export function CartaoPlaneta({ p, pr, onClick, i = 0 }: { p: PlanetaCat; pr: Prog; onClick: () => void; i?: number }) {
  const st = statusPlaneta(pr, p)
  const feitos = Math.min(pr.nivel, p.niveis)
  return (
    <motion.button
      type="button"
      className="pl-cartao"
      style={{ '--pc': p.cor } as CSSProperties}
      onClick={onClick}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(i, 10) * 0.04 }}
      aria-label={`${p.nome}, ${feitos} de ${p.niveis} níveis`}
    >
      {st !== 'nao-iniciado' && <span className={cx('pl-flag', st === 'concluido' ? 'pl-flag--ok' : 'pl-flag--and')}>{st === 'concluido' ? <Check /> : <Clock3 />}</span>}
      <span className="pl-cartao__img">
        <img src={arte(p.poster)} alt="" loading="lazy" draggable={false} />
      </span>
      <b className="pl-cartao__nome">{p.nome}</b>
      <span className="pl-cartao__prog">Progresso:</span>
      <span className="pl-cartao__barra">
        <i style={{ width: `${(feitos / p.niveis) * 100}%` }} />
        <span>
          {feitos} / {p.niveis} níveis
        </span>
      </span>
    </motion.button>
  )
}

export { reduzMovimento }
