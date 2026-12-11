// Cena do avatar em camadas (fundo › efeito › plataforma › avatar › pet) e toast próprio do Perfil.
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { arte, cx } from '../../nucleo/ui'
import type { ItemAvatar } from './dados'

export const raizSq = () => (document.querySelector('.sq') as HTMLElement | null) ?? document.body

/* ------------------------------------------------------------------ efeitos vivos
   Cada efeito tem um "jeito" de se mexer: as folhas caem balançando, o pólem sobe cintilando e os demais brilham.
   Ao trocar de efeito toca uma entrada (onda + partículas saindo do avatar); enquanto equipado, um loop sutil
   (partículas + aura pulsando atrás do avatar). Com prefers-reduced-motion fica só o fade. */
type TipoEfeito = 'folhas' | 'polem' | 'brilho'
// folhas e pétalas caem; pólen, dentes-de-leão e esporos sobem; o resto (estrelas, cristais, pixels…) brilha
const tipoEfeito = (id: string): TipoEfeito => (/folhas|cerejeira/.test(id) ? 'folhas' : /polem|polen|dentes|esporos|areia/.test(id) ? 'polem' : 'brilho')
const COR_EFEITO: Record<TipoEfeito, string[]> = {
  folhas: ['#7bbf3a', '#a9d65c', '#4e9a2c', '#d8c24a'],
  polem: ['#fff4b8', '#ffe27a', '#ffffff', '#ffd25c'],
  brilho: ['#ffffff', '#9ff3ea', '#ffe27a'],
}
// posições fixas (sem aleatório a cada render)
const PARTICULAS = Array.from({ length: 12 }, (_, i) => ({ x: (i * 37 + 11) % 96, atraso: (i * 0.83) % 6.5, dur: 6 + ((i * 1.7) % 4), tam: 6 + ((i * 5) % 7) }))

function EfeitoVivo({ efeito }: { efeito: ItemAvatar }) {
  const reduz = useReducedMotion()
  const tipo = tipoEfeito(efeito.id)
  const cores = COR_EFEITO[tipo]
  return (
    <motion.div
      className={cx('pe-efx', `pe-efx--${tipo}`)}
      initial={{ opacity: 0, scale: reduz ? 1 : 1.12 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: reduz ? 1 : 0.98 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      {efeito.arte && <img className="pe-cena__efeito" src={arte(efeito.arte)} alt="" draggable={false} />}
      {!reduz && (
        <>
          <span className="pe-efx__aura" />
          {PARTICULAS.map((p, i) => (
            <span
              key={i}
              className="pe-efx__p"
              style={{ '--x': `${p.x}%`, '--atraso': `${-p.atraso}s`, '--dur': `${p.dur}s`, '--tam': `${p.tam}px`, '--cor': cores[i % cores.length] } as CSSProperties}
            />
          ))}
        </>
      )}
    </motion.div>
  )
}

/** entrada ao trocar de efeito: onda + partículas saindo do avatar */
function Explosao({ efeito }: { efeito: ItemAvatar }) {
  const tipo = tipoEfeito(efeito.id)
  const cores = COR_EFEITO[tipo]
  const n = 14
  return (
    <div className={cx('pe-efx-ent', `pe-efx-ent--${tipo}`)} aria-hidden="true">
      <motion.span className="pe-efx-ent__onda" initial={{ scale: 0.2, opacity: 1 }} animate={{ scale: 2.2, opacity: 0 }} transition={{ duration: 1, ease: 'easeOut' }} />
      {Array.from({ length: n }, (_, i) => {
        const ang = (i / n) * Math.PI * 2
        const r = 110 + (i % 3) * 30
        return (
          <motion.span
            key={i}
            className="pe-efx-ent__p"
            style={{ background: cores[i % cores.length] }}
            initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotate: 0 }}
            animate={{ x: Math.cos(ang) * r, y: Math.sin(ang) * r * 0.8 + (tipo === 'folhas' ? 40 : tipo === 'polem' ? -30 : 0), scale: [0.3, 1.1, 0.6], opacity: [1, 1, 0], rotate: tipo === 'folhas' ? 180 : 0 }}
            transition={{ duration: 1.1, ease: 'easeOut', delay: (i % 4) * 0.03 }}
          />
        )
      })}
    </div>
  )
}

export function CenaAvatar({ avatar, pet, efeito, fundo, modo, plataforma = 'perfil/avatar-plataforma', children }: { avatar: ItemAvatar; pet?: ItemAvatar; efeito?: ItemAvatar; fundo?: ItemAvatar; modo: 'banner' | 'preview'; plataforma?: string; children?: ReactNode }) {
  const reduz = useReducedMotion()
  // entrada só quando o efeito muda (não ao abrir a tela)
  const ultimo = useRef(efeito?.id)
  const [entrada, setEntrada] = useState<{ chave: number; efeito: ItemAvatar } | null>(null)
  useEffect(() => {
    if (ultimo.current === efeito?.id) return
    ultimo.current = efeito?.id
    if (!efeito?.arte || reduz) return
    setEntrada({ chave: Date.now(), efeito })
    const t = window.setTimeout(() => setEntrada(null), 1300)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [efeito?.id, reduz])
  return (
    <div className={cx('pe-cena', `pe-cena--${modo}`)}>
      <AnimatePresence initial={false}>
        {fundo?.arte && (
          <motion.img
            key={fundo.id}
            className="pe-cena__fundo"
            src={arte(fundo.arte)}
            style={{ filter: fundo.filtro }}
            alt=""
            draggable={false}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence initial={false}>{efeito?.arte && <EfeitoVivo key={efeito.id} efeito={efeito} />}</AnimatePresence>
      {modo === 'preview' && <img className="pe-cena__plataforma" src={arte(plataforma)} alt="" draggable={false} />}
      <AnimatePresence initial={false} mode="popLayout">
        <motion.img
          key={avatar.id}
          className={cx('pe-cena__avatar', avatar.arte?.startsWith('./loja') && 'pe-cena__avatar--busto')}
          src={arte(avatar.arte ?? '')}
          style={{ filter: avatar.filtro }}
          alt="Seu avatar"
          draggable={false}
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={entrada ? { opacity: 1, y: [0, -10, 0], scale: [1, 1.04, 1] } : { opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={entrada ? { duration: 0.7, ease: 'easeOut' } : { type: 'spring', damping: 18, stiffness: 240 }}
        />
      </AnimatePresence>
      <AnimatePresence initial={false}>
        {pet?.arte && (
          <motion.img
            key={pet.id}
            className="pe-cena__pet"
            src={arte(pet.arte)}
            style={{ filter: pet.filtro }}
            alt=""
            draggable={false}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ type: 'spring', damping: 18, stiffness: 220 }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>{entrada && <Explosao key={entrada.chave} efeito={entrada.efeito} />}</AnimatePresence>
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ toast com ação */
export type ToastPerfil = { tipo: 'ok' | 'erro'; titulo: string; texto: string; acao: string; onAcao?: () => void } | null

export function Toast({ toast, onFechar }: { toast: ToastPerfil; onFechar: () => void }) {
  const t = useRef<number>(0)
  const f = useRef(onFechar)
  f.current = onFechar
  useEffect(() => {
    window.clearTimeout(t.current)
    if (toast) t.current = window.setTimeout(() => f.current(), 6000)
    return () => window.clearTimeout(t.current)
  }, [toast])
  return createPortal(
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.titulo}
          role="status"
          className={cx('pe-toast', `pe-toast--${toast.tipo}`)}
          initial={{ opacity: 0, y: -16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, x: 40 }}
        >
          <span className="pe-toast__ic">{toast.tipo === 'ok' ? <CheckCircle2 /> : <AlertCircle />}</span>
          <span className="pe-toast__txt">
            <b>{toast.titulo}</b>
            <span>{toast.texto}</span>
          </span>
          <button
            type="button"
            className="pe-toast__bt"
            onClick={() => {
              onFechar()
              toast.onAcao?.()
            }}
          >
            {toast.acao}
          </button>
        </motion.div>
      )}
    </AnimatePresence>,
    raizSq(),
  )
}
