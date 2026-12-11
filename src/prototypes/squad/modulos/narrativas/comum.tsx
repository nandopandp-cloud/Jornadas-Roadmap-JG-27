// Peças compartilhadas de Narrativas (e reaproveitadas pela Lição): visualizador de imagem,
// folha inferior (bottom sheet), modal ilustrado, card de narrativa e formulário de reportar.
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Clock, Download, Flag, Maximize, RotateCw, Star, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useSquad } from '../../nucleo/estado'
import { AreaTexto, Barra, Botao, Chip, Modal, arte, cx } from '../../nucleo/ui'
import { ROTULO_STATUS, progressoDe, statusDe, type EstNarr, type Narrativa } from './dados'
import './comum.css'

const raiz = () => (document.querySelector('.sq') as HTMLElement | null) ?? document.body

/* ------------------------------------------------------------------ visualizador */
/** visualizador de imagem em tela cheia: zoom 50–400% (passos de 25%), arrastar, girar, ajustar, baixar */
export function Visualizador({ src, alt, aberto, onFechar }: { src: string; alt: string; aberto: boolean; onFechar: () => void }) {
  const [zoom, setZoom] = useState(100)
  const [giro, setGiro] = useState(0)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const arrasto = useRef<{ x: number; y: number; px: number; py: number } | null>(null)

  const ajustar = () => {
    setZoom(100)
    setGiro(0)
    setPos({ x: 0, y: 0 })
  }
  const mudaZoom = (d: number) => setZoom((z) => Math.max(50, Math.min(400, z + d)))

  useEffect(() => {
    if (!aberto) return
    ajustar()
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar()
      else if (e.key === 'r' || e.key === 'R') setGiro((g) => g + 90)
      else if (e.key === '0') ajustar()
      else if (e.key === '+' || e.key === '=') mudaZoom(25)
      else if (e.key === '-') mudaZoom(-25)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberto, onFechar])

  return createPortal(
    <AnimatePresence>
      {aberto && (
        <motion.div className="nr-vz-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
          <motion.div className="nr-vz" role="dialog" aria-modal="true" aria-label={`Imagem: ${alt}`} initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }} transition={{ type: 'spring', damping: 26, stiffness: 300 }}>
            <div className="nr-vz__barra">
              <span className="nr-vz__zoom" aria-live="polite">
                {zoom}%
              </span>
              <div className="nr-vz__ferr">
                <button type="button" aria-label="Diminuir zoom" title="Diminuir zoom" onClick={() => mudaZoom(-25)} disabled={zoom <= 50}>
                  <ZoomOut />
                </button>
                <button type="button" aria-label="Aumentar zoom" title="Aumentar zoom" onClick={() => mudaZoom(25)} disabled={zoom >= 400}>
                  <ZoomIn />
                </button>
                <button type="button" aria-label="Girar 90°" title="Girar 90°" onClick={() => setGiro((g) => g + 90)}>
                  <RotateCw />
                </button>
                <button type="button" aria-label="Ajustar à tela" title="Ajustar à tela" onClick={ajustar}>
                  <Maximize />
                </button>
                <a aria-label="Baixar imagem" title="Baixar imagem" href={src} download>
                  <Download />
                </a>
                <button type="button" aria-label="Fechar" title="Fechar (Esc)" onClick={onFechar}>
                  <X />
                </button>
              </div>
            </div>
            <div
              className={cx('nr-vz__palco', zoom > 100 && 'nr-vz__palco--mover')}
              onWheel={(e) => mudaZoom(e.deltaY < 0 ? 25 : -25)}
              onPointerDown={(e) => {
                arrasto.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y }
                ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
              }}
              onPointerMove={(e) => {
                const a = arrasto.current
                if (a) setPos({ x: a.px + e.clientX - a.x, y: a.py + e.clientY - a.y })
              }}
              onPointerUp={() => (arrasto.current = null)}
              onPointerCancel={() => (arrasto.current = null)}
            >
              <img src={src} alt={alt} draggable={false} style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${zoom / 100}) rotate(${giro}deg)` }} />
            </div>
            <p className="nr-vz__dica">Scroll: Zoom • Arraste: Mover • R: Rodar • 0: Ajustar • Esc: Fechar</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    raiz(),
  )
}

/* ------------------------------------------------------------------ folha inferior */
/** painel que sobe de baixo (bottom sheet) com o botão FECHAR no canto */
export function Folha({ aberta, onFechar, children, rotulo, className }: { aberta: boolean; onFechar: () => void; children: ReactNode; rotulo: string; className?: string }) {
  useEffect(() => {
    if (!aberta) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberta, onFechar])
  return createPortal(
    <AnimatePresence>
      {aberta && (
        <>
          <motion.div key="v" className="nr-folha-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onFechar} />
          <motion.section
            key="f"
            className={cx('nr-folha', className)}
            role="dialog"
            aria-modal="true"
            aria-label={rotulo}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
          >
            <button type="button" className="nr-folha__fechar" onClick={onFechar}>
              FECHAR <X size={18} />
            </button>
            <div className="nr-folha__corpo">{children}</div>
          </motion.section>
        </>
      )}
    </AnimatePresence>,
    raiz(),
  )
}

/* ------------------------------------------------------------------ modal ilustrado */
/** modal central com ilustração no topo, título, texto, botão principal e link secundário */
export function ModalIlustrado({
  aberto,
  onFechar,
  arte: a,
  icone,
  titulo,
  texto,
  principal,
  onPrincipal,
  secundario,
  onSecundario,
  semFechar,
}: {
  aberto: boolean
  onFechar?: () => void
  arte?: string
  icone?: ReactNode
  titulo: string
  texto?: ReactNode
  principal: string
  onPrincipal: () => void
  secundario?: string
  onSecundario?: () => void
  semFechar?: boolean
}) {
  return (
    <Modal aberto={aberto} onFechar={onFechar} centro rotulo={titulo} semFechar={semFechar}>
      <div className="nr-mi">
        {a && <img className="nr-mi__arte" src={arte(a)} alt="" />}
        {icone && <div className="nr-mi__icone">{icone}</div>}
        <h2 className="nr-mi__titulo">{titulo}</h2>
        {texto && <p className="nr-mi__texto">{texto}</p>}
        <Botao cheio onClick={onPrincipal}>
          {principal}
        </Botao>
        {secundario && (
          <button type="button" className="nr-mi__link" onClick={onSecundario}>
            {secundario}
          </button>
        )}
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ card de narrativa */
export function CardNarrativa({ n, e, onAbrir, indice = 0 }: { n: Narrativa; e: EstNarr; onAbrir: () => void; indice?: number }) {
  const st = statusDe(n, e)
  const pct = progressoDe(n, e)
  return (
    <motion.article
      className="nr-card"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(indice, 8) * 0.05, duration: 0.3 }}
      whileHover={{ y: -3 }}
    >
      <button type="button" className="nr-card__capa" onClick={onAbrir} aria-label={`Abrir ${n.titulo}`}>
        <img src={arte(n.capa)} alt="" loading="lazy" draggable={false} />
      </button>
      {st !== 'nao-iniciado' && (
        <span className={cx('nr-selo', `nr-selo--${st}`)} title={ROTULO_STATUS[st]} aria-label={ROTULO_STATUS[st]}>
          {st === 'andamento' ? <Clock /> : st === 'concluido' ? <Check strokeWidth={3} /> : <Star fill="currentColor" />}
        </span>
      )}
      <h3 className="nr-card__titulo">{n.titulo}</h3>
      <div className="nr-card__prog">
        <span>Progresso:</span>
        <Barra valor={pct} texto={`${pct}%`} cor={st === 'andamento' ? '#e36d00' : undefined} />
      </div>
      {st === 'concluido' ? (
        <Botao v="neutro" cheio onClick={onAbrir}>
          Ler novamente
        </Botao>
      ) : st === 'andamento' ? (
        <Botao v="contorno" cheio onClick={onAbrir}>
          Continuar
        </Botao>
      ) : (
        <Botao cheio onClick={onAbrir}>
          Começar
        </Botao>
      )}
    </motion.article>
  )
}

/* ------------------------------------------------------------------ reportar */
const MOTIVOS = ['Erro no texto', 'Imagem não carrega', 'Conteúdo confuso', 'Outro problema']
/** modal "Reportar um problema" (bandeira 🏳 do leitor e da lição) */
export function Reportar({ aberto, onFechar, onde }: { aberto: boolean; onFechar: () => void; onde: string }) {
  const { aviso } = useSquad()
  const [motivo, setMotivo] = useState<string | null>(null)
  const [txt, setTxt] = useState('')
  const [enviando, setEnviando] = useState(false)
  useEffect(() => {
    if (aberto) {
      setMotivo(null)
      setTxt('')
      setEnviando(false)
    }
  }, [aberto])
  return (
    <Modal aberto={aberto} onFechar={onFechar} rotulo="Reportar um problema">
      <div className="nr-rep">
        <span className="nr-rep__ic">
          <Flag />
        </span>
        <h2 className="sq-h2">Reportar um problema</h2>
        <p className="sq-sub">Encontrou algo estranho em {onde}? Conta pra gente!</p>
        <div className="sq-chips" role="radiogroup" aria-label="Motivo">
          {MOTIVOS.map((m) => (
            <Chip key={m} ativo={motivo === m} onClick={() => setMotivo(m)}>
              {m}
            </Chip>
          ))}
        </div>
        <AreaTexto rotulo="Detalhes (opcional)" placeholder="Descreva o que aconteceu…" maxLength={300} value={txt} onChange={(e) => setTxt(e.target.value)} rows={3} />
        <div className="sq-modal__acoes">
          <Botao v="neutro" onClick={onFechar}>
            Cancelar
          </Botao>
          <Botao
            disabled={!motivo}
            carregando={enviando}
            onClick={() => {
              setEnviando(true)
              window.setTimeout(() => {
                onFechar()
                aviso('ok', 'Obrigado! Vamos revisar este conteúdo.', 'Seu aviso ajuda a deixar tudo melhor para todos os exploradores.')
              }, 700)
            }}
          >
            Enviar
          </Botao>
        </div>
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ leitura em voz alta */
/** lê um texto em voz alta (pt-BR) com a síntese de voz do navegador; devolve [falando, alternar] */
export function useFala(): [boolean, (texto: string) => void] {
  const [falando, setFalando] = useState(false)
  useEffect(() => () => window.speechSynthesis?.cancel(), [])
  const alternar = (texto: string) => {
    const s = window.speechSynthesis
    if (!s) return
    if (falando) {
      s.cancel()
      setFalando(false)
      return
    }
    const u = new SpeechSynthesisUtterance(texto)
    u.lang = 'pt-BR'
    u.rate = 1
    u.onend = () => setFalando(false)
    u.onerror = () => setFalando(false)
    s.cancel()
    s.speak(u)
    setFalando(true)
  }
  return [falando, alternar]
}
