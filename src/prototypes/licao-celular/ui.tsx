// Peças compartilhadas do navegável Criar Lição · Celular.
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Baseline,
  Bold,
  Check,
  ChevronDown,
  CircleCheck,
  CircleX,
  FileText,
  Headphones,
  Image as ImageIcon,
  Italic,
  Link,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Plus,
  Redo2,
  SquarePlay,
  Subscript,
  Superscript,
  Table,
  TriangleAlert,
  Underline,
  Undo2,
  X,
} from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Estado, Tipo } from './logica'

// ---------------- contexto ----------------
export type ToastT = { tipo: 'ok' | 'erro' | 'aviso'; titulo: string; texto?: string; id: number }
export type Ctx = {
  e: Estado
  set: (f: (e: Estado) => void) => void
  etapa: number
  ir: (n: number) => void
  toast: (tipo: ToastT['tipo'], titulo: string, texto?: string) => void
  dica: (alvo: HTMLElement, texto: string) => void
  raiz: HTMLDivElement | null
  /** sobreposição pedida pelo atalho (aberta uma vez pela tela) */
  ini: string | null
}
export const C = createContext<Ctx>(null as unknown as Ctx)
export const useL = () => useContext(C)
export const arte = (n: string) => `./licm/${n}.png`

/** lê o pedido do atalho só na montagem */
export function useIni() {
  const { ini } = useL()
  const [v] = useState(ini)
  return v
}

// ---------------- botões ----------------
export function Botao({
  children,
  v = 'primario',
  onClick,
  desab,
  pareceDesab,
  bloco,
  icone,
  className = '',
  pequeno,
}: {
  children: ReactNode
  v?: 'primario' | 'secundario' | 'contorno' | 'perigo' | 'texto'
  onClick?: () => void
  desab?: boolean
  /** aparência desativada, mas o toque ainda funciona (mostra o motivo) */
  pareceDesab?: boolean
  bloco?: boolean
  icone?: ReactNode
  className?: string
  pequeno?: boolean
}) {
  return (
    <button
      type="button"
      className={`lm-bt lm-bt--${v} ${bloco ? 'is-bloco' : ''} ${pareceDesab ? 'is-apagado' : ''} ${pequeno ? 'is-peq' : ''} ${className}`}
      disabled={desab}
      onClick={onClick}
    >
      {icone}
      <span>{children}</span>
    </button>
  )
}

export function Caixa({ on, meio, onClick, rotulo }: { on: boolean; meio?: boolean; onClick?: () => void; rotulo?: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={meio ? 'mixed' : on}
      aria-label={rotulo}
      className={`lm-caixa ${on || meio ? 'is-on' : ''}`}
      onClick={(ev) => {
        ev.stopPropagation()
        onClick?.()
      }}
    >
      {meio ? <span className="lm-caixa__meio" /> : on ? <Check size={12} strokeWidth={3} /> : null}
    </button>
  )
}

/** toque executa a ação (ou mostra a dica, se não houver ação); toque longo sempre mostra a dica */
export function useToque(texto: string, acao?: (el: HTMLElement) => void) {
  const { dica } = useL()
  const tm = useRef<number | null>(null)
  const longo = useRef(false)
  const limpa = () => {
    if (tm.current) window.clearTimeout(tm.current)
  }
  return {
    onPointerDown: (ev: React.PointerEvent<HTMLElement>) => {
      longo.current = false
      const alvo = ev.currentTarget
      tm.current = window.setTimeout(() => {
        longo.current = true
        dica(alvo, texto)
      }, 450)
    },
    onPointerUp: limpa,
    onPointerLeave: limpa,
    onContextMenu: (ev: React.MouseEvent) => ev.preventDefault(),
    onClick: (ev: React.MouseEvent<HTMLElement>) => {
      ev.stopPropagation()
      if (longo.current) return
      if (acao) acao(ev.currentTarget)
      else dica(ev.currentTarget, texto)
    },
    'aria-label': texto,
  }
}

export function IconeAcao({ texto, onClick, children, perigo, className = '' }: { texto: string; onClick?: () => void; children: ReactNode; perigo?: boolean; className?: string }) {
  const h = useToque(texto, onClick)
  return (
    <button type="button" className={`lm-acao ${perigo ? 'is-perigo' : ''} ${className}`} {...h}>
      {children}
    </button>
  )
}

/** elemento qualquer com dica por toque */
export function ComDica({ texto, className, children, acao }: { texto: string; className?: string; children: ReactNode; acao?: (el: HTMLElement) => void }) {
  const h = useToque(texto, acao)
  return (
    <span role="button" tabIndex={0} className={className} {...h}>
      {children}
    </span>
  )
}

// ---------------- ícones de tipo ----------------
export function IconeTipo({ t, s = 12 }: { t: Tipo; s?: number }) {
  if (t === 'resumo') return <FileText size={s} />
  if (t === 'video') return <SquarePlay size={s} />
  if (t === 'audio') return <Headphones size={s} />
  return <ListChecks size={s} />
}

// ---------------- rodapé das etapas ----------------
export function Rodape({ onVoltar, onProximo, ok, rotulo = 'Próximo', topo }: { onVoltar: () => void; onProximo: () => void; ok: boolean; rotulo?: string; topo?: ReactNode }) {
  return (
    <footer className="lm-rodape">
      {topo}
      <div className="lm-rodape__bts">
        <Botao v="texto" onClick={onVoltar}>
          Voltar
        </Botao>
        <Botao bloco pareceDesab={!ok} onClick={onProximo}>
          {rotulo}
        </Botao>
      </div>
    </footer>
  )
}

// ---------------- sobreposições ----------------
/** camada própria dentro da coluna do celular: cada sobreposição empilha sobre a anterior */
export function Camada({ children }: { children: ReactNode }) {
  const { raiz } = useL()
  if (!raiz) return null
  return createPortal(<div className="lm-camada">{children}</div>, raiz)
}

export function Veu({ onClick }: { onClick?: () => void }) {
  return <div className="lm-veu" onClick={onClick} />
}

/** painel inferior (menus, seleção) */
export function Painel({ titulo, sub, children, rodape, onFechar, className = '' }: { titulo: string; sub?: ReactNode; children: ReactNode; rodape?: ReactNode; onFechar: () => void; className?: string }) {
  const arr = useArrasto(onFechar)
  return (
    <Camada>
      <Veu onClick={onFechar} />
      <section className={`lm-painel ${className}`} role="dialog" aria-label={titulo} style={arr.estilo}>
        <div className="lm-alca" {...arr.alca}>
          <span />
        </div>
        <header className="lm-painel__cab">
          <div style={{ flex: 1 }}>
            <strong>{titulo}</strong>
            {sub && (
              <p className="lm-sub" style={{ marginTop: 4 }}>
                {sub}
              </p>
            )}
          </div>
          <button type="button" className="lm-x" aria-label="Fechar" onClick={onFechar}>
            <X size={20} />
          </button>
        </header>
        <div className="lm-painel__corpo">{children}</div>
        {rodape && <footer className="lm-painel__rod">{rodape}</footer>}
      </section>
    </Camada>
  )
}

/** gaveta em tela cheia (sobe de baixo, alça, cabeçalho e rodapé fixos) */
export function Cheia({
  titulo,
  sub,
  children,
  rodape,
  onFechar,
  className = '',
}: {
  titulo: ReactNode
  sub?: ReactNode
  children: ReactNode
  rodape?: ReactNode
  onFechar: () => void
  className?: string
}) {
  const arr = useArrasto(onFechar)
  return (
    <Camada>
      <Veu onClick={onFechar} />
      <section className={`lm-cheia ${className}`} role="dialog" style={arr.estilo}>
        <div className="lm-alca" {...arr.alca}>
          <span />
        </div>
        <header className="lm-cheia__cab">
          <div>
            <h2>{titulo}</h2>
            {sub && <p>{sub}</p>}
          </div>
          <button type="button" className="lm-x" aria-label="Fechar" onClick={onFechar}>
            <X size={20} />
          </button>
        </header>
        <div className="lm-cheia__corpo">{children}</div>
        {rodape && <footer className="lm-cheia__rod">{rodape}</footer>}
      </section>
    </Camada>
  )
}

/** progresso "Etapa n de 2" das gavetas */
export function ProgGaveta({ n }: { n: 1 | 2 }) {
  return (
    <div className="lm-progg">
      <span>Etapa {n} de 2</span>
      <i>
        <b style={{ width: n === 1 ? '50%' : '100%' }} />
      </i>
    </div>
  )
}

export function Dialogo({ titulo, texto, children, onFechar }: { titulo: string; texto?: string; children: ReactNode; onFechar: () => void }) {
  return (
    <Camada>
      <Veu onClick={onFechar} />
      <section className="lm-dialogo" role="alertdialog" aria-label={titulo}>
        <header>
          <div>
            <strong>{titulo}</strong>
            {texto && <p>{texto}</p>}
          </div>
          <button type="button" className="lm-x" aria-label="Fechar" onClick={onFechar}>
            <X size={18} />
          </button>
        </header>
        <footer>{children}</footer>
      </section>
    </Camada>
  )
}

/** arrastar a alça para baixo fecha */
function useArrasto(fechar: () => void) {
  const [dy, setDy] = useState(0)
  const ini = useRef<number | null>(null)
  const dyRef = useRef(0)
  return {
    estilo: dy ? { transform: `translateY(${dy}px)`, transition: 'none' } : undefined,
    alca: {
      onPointerDown: (ev: React.PointerEvent) => {
        ini.current = ev.clientY
        ;(ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId)
      },
      onPointerMove: (ev: React.PointerEvent) => {
        if (ini.current == null) return
        dyRef.current = Math.max(0, ev.clientY - ini.current)
        setDy(dyRef.current)
      },
      onPointerUp: () => {
        if (ini.current == null) return
        ini.current = null
        if (dyRef.current > 90) fechar()
        dyRef.current = 0
        setDy(0)
      },
    },
  }
}

// ---------------- toast ----------------
export function Toast({ t, onFechar }: { t: ToastT; onFechar: () => void }) {
  const Ic = t.tipo === 'ok' ? CircleCheck : t.tipo === 'erro' ? CircleX : TriangleAlert
  return (
    <div className={`lm-toast lm-toast--${t.tipo}`} role="status">
      <Ic size={20} />
      <div>
        <strong>{t.titulo}</strong>
        {t.texto && <p>{t.texto}</p>}
      </div>
      <button type="button" aria-label="Fechar aviso" onClick={onFechar}>
        <X size={16} />
      </button>
    </div>
  )
}

// ---------------- tooltip por toque ----------------
export type DicaT = { texto: string; x: number; y: number; abaixo: boolean; id: number }
export function Dica({ d }: { d: DicaT }) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ left: number; top: number; seta: number } | null>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const w = el.offsetWidth
    const h = el.offsetHeight
    const larg = el.parentElement?.clientWidth ?? 390
    const left = Math.max(8, Math.min(larg - 8 - w, d.x - w / 2))
    setPos({ left, top: d.abaixo ? d.y + 8 : d.y - h - 8, seta: Math.max(10, Math.min(w - 10, d.x - left)) })
  }, [d])
  return (
    <div ref={ref} className={`lm-dica ${d.abaixo ? 'is-abaixo' : ''}`} style={pos ? { left: pos.left, top: pos.top } : { visibility: 'hidden' }} role="tooltip">
      {d.texto}
      <i style={pos ? { left: pos.seta } : undefined} />
    </div>
  )
}

// ---------------- editor de texto ----------------
const BLOCOS = [
  { id: 'p', nome: 'Simples' },
  { id: 'h1', nome: 'Título 1' },
  { id: 'h2', nome: 'Título 2' },
  { id: 'h3', nome: 'Título 3' },
]
export function Editor({
  html,
  onChange,
  placeholder,
  completo,
  erro,
  minAltura = 140,
}: {
  html: string
  onChange: (h: string) => void
  placeholder: string
  completo?: boolean
  erro?: boolean
  minAltura?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [menu, setMenu] = useState(false)
  const [bloco, setBloco] = useState('Simples')
  const [vazio, setVazio] = useState(!html)
  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== html) ref.current.innerHTML = html
    setVazio(!ref.current?.textContent?.trim() && !ref.current?.querySelector('img'))
    // só no início
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const muda = useCallback(() => {
    setVazio(!ref.current?.textContent?.trim() && !ref.current?.querySelector('img'))
    onChange(ref.current?.innerHTML ?? '')
  }, [onChange])
  const cmd = useCallback(
    (c: string, v?: string) => {
      ref.current?.focus()
      document.execCommand(c, false, v)
      muda()
    },
    [muda],
  )
  const B = ({ ic, t, c, v, seta }: { ic: ReactNode; t: string; c: string; v?: string; seta?: boolean }) => (
    <button type="button" className="lm-ed__b" aria-label={t} title={t} onMouseDown={(ev) => ev.preventDefault()} onClick={() => cmd(c, v)}>
      {ic}
      {seta && <ChevronDown size={12} />}
    </button>
  )
  return (
    <div className={`lm-ed ${erro ? 'is-erro' : ''}`} style={{ position: 'relative' }}>
      <div className="lm-ed__barra">
        {completo && (
          <span className="lm-ed__g">
            <B ic={<Undo2 size={16} />} t="Desfazer" c="undo" />
            <B ic={<Redo2 size={16} />} t="Refazer" c="redo" />
          </span>
        )}
        <span className="lm-ed__estilo">
          <button type="button" onMouseDown={(ev) => ev.preventDefault()} onClick={() => setMenu((m) => !m)} aria-expanded={menu}>
            {bloco} <ChevronDown size={14} />
          </button>
        </span>
        <span className="lm-ed__g">
          <B ic={<Bold size={16} />} t="Negrito" c="bold" />
          <B ic={<Italic size={16} />} t="Itálico" c="italic" />
          <B ic={<Underline size={16} />} t="Sublinhado" c="underline" />
          {completo && <B ic={<Baseline size={16} />} t="Cor do texto" c="foreColor" v="#441f67" seta />}
        </span>
        {completo && (
          <span className="lm-ed__g">
            <B ic={<Subscript size={16} />} t="Subscrito" c="subscript" />
            <B ic={<Superscript size={16} />} t="Sobrescrito" c="superscript" />
            <B ic={<Link size={16} />} t="Inserir link" c="createLink" v="https://jovensgenios.com" />
          </span>
        )}
        <span className="lm-ed__g">
          <B ic={<List size={16} />} t="Lista com marcadores" c="insertUnorderedList" />
          <B ic={<ListOrdered size={16} />} t="Lista numerada" c="insertOrderedList" />
        </span>
        <span className="lm-ed__g">
          <B ic={<ImageIcon size={16} />} t="Inserir imagem" c="insertImage" v="./licm/piramide.png" />
          {completo && <B ic={<SquarePlay size={16} />} t="Inserir vídeo" c="insertText" v="" />}
        </span>
        {completo && (
          <>
            <span className="lm-ed__g">
              <B ic={<AlignLeft size={16} />} t="Alinhar à esquerda" c="justifyLeft" />
              <B ic={<AlignCenter size={16} />} t="Centralizar" c="justifyCenter" />
              <B ic={<AlignRight size={16} />} t="Alinhar à direita" c="justifyRight" />
              <B ic={<AlignJustify size={16} />} t="Justificar" c="justifyFull" />
            </span>
            <span className="lm-ed__g">
              <B ic={<Table size={16} />} t="Inserir tabela" c="insertText" v="" seta />
            </span>
          </>
        )}
      </div>
      {menu && (
        <div className="lm-ed__menu" role="menu" style={{ left: completo ? 72 : 8, top: 36 }}>
          {BLOCOS.map((b) => (
            <button
              key={b.id}
              type="button"
              role="menuitem"
              className={b.nome === bloco ? 'is-on' : ''}
              onMouseDown={(ev) => ev.preventDefault()}
              onClick={() => {
                cmd('formatBlock', b.id)
                setBloco(b.nome)
                setMenu(false)
              }}
            >
              {b.nome}
              {b.nome === bloco && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
      <div className="lm-ed__area" style={{ minHeight: minAltura }}>
        {vazio && <span className="lm-ed__ph">{placeholder}</span>}
        <div
          ref={ref}
          className="lm-ed__txt lm-rich"
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={placeholder}
          onInput={muda}
        />
      </div>
    </div>
  )
}

export function Campo({
  rotulo,
  valor,
  onChange,
  placeholder,
  ajuda,
  erro,
  max,
  acao,
  ok,
}: {
  rotulo?: string
  valor: string
  onChange: (v: string) => void
  placeholder?: string
  ajuda?: string
  erro?: string | null
  max?: number
  acao?: ReactNode
  ok?: boolean
}) {
  return (
    <label className={`lm-campo ${erro ? 'is-erro' : ok ? 'is-ok' : ''}`}>
      {rotulo && <span className="lm-campo__rot">{rotulo}</span>}
      <span className="lm-campo__in">
        <input value={valor} placeholder={placeholder} maxLength={max} onChange={(ev) => onChange(ev.target.value)} />
        {acao}
      </span>
      {erro && <span className="lm-campo__erro">{erro}</span>}
      {ajuda && <span className="lm-campo__ajuda">{ajuda}</span>}
    </label>
  )
}

/** tempo de leitura: – n min + (segurar repete) */
export function Passo({ valor, onChange, min = 1, max = 60 }: { valor: number; onChange: (n: number) => void; min?: number; max?: number }) {
  const tm = useRef<number | null>(null)
  const atual = useRef(valor)
  atual.current = valor
  const passo = (d: number) => {
    atual.current = Math.min(max, Math.max(min, atual.current + d))
    onChange(atual.current)
  }
  const segura = (d: number) => {
    passo(d)
    tm.current = window.setInterval(() => passo(d), 160)
  }
  const solta = () => {
    if (tm.current) window.clearInterval(tm.current)
    tm.current = null
  }
  return (
    <span className="lm-passo">
      <button type="button" aria-label="Menos um minuto" onPointerDown={() => segura(-1)} onPointerUp={solta} onPointerLeave={solta}>
        <Minus size={16} />
      </button>
      <input
        inputMode="numeric"
        value={valor}
        aria-label="Minutos de leitura"
        onChange={(ev) => {
          const n = parseInt(ev.target.value.replace(/\D/g, ''), 10)
          onChange(Number.isNaN(n) ? min : Math.min(max, Math.max(min, n)))
        }}
      />
      <span>min</span>
      <button type="button" aria-label="Mais um minuto" onPointerDown={() => segura(1)} onPointerUp={solta} onPointerLeave={solta}>
        <Plus size={16} />
      </button>
    </span>
  )
}
