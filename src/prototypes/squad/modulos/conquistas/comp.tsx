// Peças da Minha coleção: menu suspenso, seletor de galáxia, modal de item e visualizador de imagem.
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Download, Lock, Maximize, RotateCw, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Botao, Modal, arte, cx } from '../../nucleo/ui'
import { GALAXIAS, GALAXIA } from './dados'

/** destino dos portais (raiz .sq) */
export const raizSq = () => (document.querySelector('.sq') as HTMLElement | null) ?? document.body

/** fecha algo ao clicar fora do elemento */
export function useForaFecha(aberto: boolean, fechar: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  const f = useRef(fechar)
  f.current = fechar
  useEffect(() => {
    if (!aberto) return
    const h = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && f.current()
    const k = (e: KeyboardEvent) => e.key === 'Escape' && f.current()
    window.addEventListener('mousedown', h)
    window.addEventListener('keydown', k)
    return () => {
      window.removeEventListener('mousedown', h)
      window.removeEventListener('keydown', k)
    }
  }, [aberto])
  return ref
}

/* ------------------------------------------------------------------ menu suspenso */
export function Suspenso<T extends string>({
  valor,
  opcoes,
  onChange,
  abertoInicial = false,
  rotulo,
  gatilho,
  desabilitado,
  className,
}: {
  valor: T
  opcoes: { id: T; rot: ReactNode }[]
  onChange: (v: T) => void
  abertoInicial?: boolean
  rotulo: string
  /** conteúdo do botão (padrão: rótulo da opção atual) */
  gatilho?: ReactNode
  desabilitado?: boolean
  className?: string
}) {
  const [aberto, setAberto] = useState(abertoInicial)
  const ref = useForaFecha(aberto, () => setAberto(false))
  const atual = opcoes.find((o) => o.id === valor)
  return (
    <div ref={ref} className={cx('cq-susp', aberto && 'cq-susp--aberto', className)}>
      <button type="button" className="cq-susp__bt" aria-haspopup="listbox" aria-expanded={aberto} aria-label={rotulo} disabled={desabilitado} onClick={() => setAberto((v) => !v)}>
        {gatilho ?? <span>{atual?.rot}</span>}
        <ChevronDown className="cq-susp__seta" />
      </button>
      <AnimatePresence>
        {aberto && (
          <motion.ul className="cq-susp__menu" role="listbox" aria-label={rotulo} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.14 }}>
            {opcoes.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={o.id === valor}
                  className={cx('cq-susp__op', o.id === valor && 'cq-susp__op--sel')}
                  onClick={() => {
                    onChange(o.id)
                    setAberto(false)
                  }}
                >
                  {o.rot}
                  {o.id === valor && (
                    <span className="cq-susp__check">
                      <Check />
                    </span>
                  )}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

export function PilulaGalaxia({ id, apagada }: { id: string; apagada?: boolean }) {
  const g = GALAXIA[id] ?? GALAXIAS[0]
  return (
    <span className="cq-pgal" style={{ background: apagada ? '#9ddbd7' : g.cor }}>
      {g.nome}
    </span>
  )
}

export function SeletorGalaxia({ valor, onChange, desabilitado, abertoInicial }: { valor: string; onChange: (v: string) => void; desabilitado?: boolean; abertoInicial?: boolean }) {
  return (
    <Suspenso
      rotulo="Trocar de galáxia"
      valor={valor}
      onChange={onChange}
      desabilitado={desabilitado}
      abertoInicial={abertoInicial}
      className="cq-susp--gal"
      gatilho={
        <span className="cq-gal__gat">
          <span className="cq-gal__rot">Trocar de Galáxia</span>
          <i className="cq-gal__div" />
          <PilulaGalaxia id={valor} apagada={desabilitado} />
        </span>
      }
      opcoes={GALAXIAS.map((g) => ({
        id: g.id,
        rot: (
          <span className="cq-gal__op">
            Galáxia {g.nome} <PilulaGalaxia id={g.id} />
          </span>
        ),
      }))}
    />
  )
}

/* ------------------------------------------------------------------ tiles */
export function TileBloqueado({ tipo, onClick }: { tipo: 'medalha' | 'cenario'; onClick: () => void }) {
  return (
    <button type="button" className={cx('cq-tile cq-tile--bloq', tipo === 'cenario' && 'cq-tile--cen')} onClick={onClick} aria-label="Item bloqueado">
      <span className="cq-tile__img">
        <img src={arte(tipo === 'medalha' ? 'conquistas/medalha-bloqueada' : 'conquistas/cenario-bloqueado')} alt="" draggable={false} />
      </span>
      <span className="cq-tile__nome">Bloqueado</span>
      <span className="cq-tile__cadeado">
        <Lock />
      </span>
    </button>
  )
}

/* ------------------------------------------------------------------ modal do item */
export function ModalItem({
  aberto,
  onFechar,
  img,
  titulo,
  texto,
  largo,
  onZoom,
}: {
  aberto: boolean
  onFechar: () => void
  img?: string
  titulo: string
  texto: ReactNode
  /** imagem 16:9 (cenário) em vez da faixa bege com raios */
  largo?: boolean
  onZoom?: () => void
}) {
  return (
    <Modal aberto={aberto} onFechar={onFechar} centro rotulo={titulo}>
      <div className="cq-mitem">
        <div className={cx('cq-mitem__topo', largo && 'cq-mitem__topo--largo')}>
          {img && <motion.img src={arte(img)} alt="" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 14, stiffness: 220, delay: 0.08 }} draggable={false} />}
          {onZoom && (
            <button type="button" className="cq-mitem__zoom" aria-label="Ver imagem ampliada" onClick={onZoom}>
              <ZoomIn />
            </button>
          )}
        </div>
        <h2 className="sq-h2">{titulo}</h2>
        <p className="cq-mitem__txt">{texto}</p>
        <Botao cheio onClick={onFechar}>
          Fechar
        </Botao>
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ visualizador de imagem */
const MIN = 0.25
const MAX = 4
export function Visualizador({ src, nome, onFechar }: { src: string; nome: string; onFechar: () => void }) {
  const [z, setZ] = useState(1)
  const [rot, setRot] = useState(0)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const arrasto = useRef<{ x: number; y: number; px: number; py: number } | null>(null)
  const palco = useRef<HTMLDivElement>(null)

  const zoom = useCallback((f: number) => setZ((v) => Math.min(MAX, Math.max(MIN, +(v * f).toFixed(3)))), [])
  const ajustar = useCallback(() => {
    setZ(1)
    setRot(0)
    setPos({ x: 0, y: 0 })
  }, [])

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar()
      else if (e.key === 'r' || e.key === 'R') setRot((r) => r + 90)
      else if (e.key === '0') ajustar()
      else if (e.key === '+' || e.key === '=') zoom(1.25)
      else if (e.key === '-') zoom(1 / 1.25)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onFechar, ajustar, zoom])

  useEffect(() => {
    const el = palco.current
    if (!el) return
    const roda = (e: WheelEvent) => {
      e.preventDefault()
      zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1)
    }
    el.addEventListener('wheel', roda, { passive: false })
    return () => el.removeEventListener('wheel', roda)
  }, [zoom])

  const baixar = () => {
    const a = document.createElement('a')
    a.href = arte(src)
    a.download = `${nome}.webp`
    a.click()
  }

  return createPortal(
    <motion.div className="cq-vis" role="dialog" aria-modal="true" aria-label={`Imagem: ${nome}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="cq-vis__barra">
        <span className="cq-vis__pct">{Math.round(z * 100)}%</span>
        <div className="cq-vis__acoes">
          <button type="button" aria-label="Diminuir zoom" onClick={() => zoom(1 / 1.25)} disabled={z <= MIN}>
            <ZoomOut />
          </button>
          <button type="button" aria-label="Aumentar zoom" onClick={() => zoom(1.25)} disabled={z >= MAX}>
            <ZoomIn />
          </button>
          <button type="button" aria-label="Girar" onClick={() => setRot((r) => r + 90)}>
            <RotateCw />
          </button>
          <button type="button" aria-label="Ajustar à tela" onClick={ajustar}>
            <Maximize />
          </button>
          <button type="button" aria-label="Baixar imagem" onClick={baixar}>
            <Download />
          </button>
          <button type="button" aria-label="Fechar" onClick={onFechar}>
            <X />
          </button>
        </div>
      </div>
      <div
        ref={palco}
        className="cq-vis__palco"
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
        onDoubleClick={ajustar}
      >
        <img
          src={arte(src)}
          alt={nome}
          draggable={false}
          style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${z}) rotate(${rot}deg)` } as CSSProperties}
        />
      </div>
      <p className="cq-vis__dica">Scroll: Zoom • Arraste: Mover • R: Rodar • 0: Ajustar • Esc: Fechar</p>
    </motion.div>,
    raizSq(),
  )
}

/** modal genérico do Handoff para tiles bloqueados */
export function ModalBloqueado({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  return (
    <Modal aberto={aberto} onFechar={onFechar} centro rotulo="Item bloqueado">
      <img className="cq-mbloq__img" src={arte('perfil/modal-item-bloqueado')} alt="" />
      <h2 className="sq-h2">Item bloqueado</h2>
      <p className="sq-sub">Continue usando a plataforma para liberar os itens bloqueados.</p>
      <Botao cheio onClick={onFechar}>
        Entendi
      </Botao>
    </Modal>
  )
}
