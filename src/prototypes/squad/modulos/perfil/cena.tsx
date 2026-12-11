// Cena do avatar em camadas (fundo › efeito › plataforma › avatar › pet) e toast próprio do Perfil.
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { arte, cx } from '../../nucleo/ui'
import type { ItemAvatar } from './dados'

export const raizSq = () => (document.querySelector('.sq') as HTMLElement | null) ?? document.body

export function CenaAvatar({ avatar, pet, efeito, fundo, modo, children }: { avatar: ItemAvatar; pet?: ItemAvatar; efeito?: ItemAvatar; fundo?: ItemAvatar; modo: 'banner' | 'preview'; children?: ReactNode }) {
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
      <AnimatePresence initial={false}>
        {efeito?.arte && <motion.img key={efeito.id} className="pe-cena__efeito" src={arte(efeito.arte)} alt="" draggable={false} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />}
      </AnimatePresence>
      {modo === 'preview' && <img className="pe-cena__plataforma" src={arte('perfil/avatar-plataforma')} alt="" draggable={false} />}
      <AnimatePresence initial={false} mode="popLayout">
        <motion.img
          key={avatar.id}
          className={cx('pe-cena__avatar', avatar.arte?.startsWith('./loja') && 'pe-cena__avatar--busto')}
          src={arte(avatar.arte ?? '')}
          style={{ filter: avatar.filtro }}
          alt="Seu avatar"
          draggable={false}
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ type: 'spring', damping: 18, stiffness: 240 }}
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
