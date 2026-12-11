// Peças compartilhadas por Escolas, Tarefas e Raio-X: preparo da conta, hexágono de disciplina, hero da atividade,
// card do professor, gaveta inferior (tópicos avaliados / detalhes), modais ilustrados, avaliação com estrelas,
// rodapé fixo e visualizador de imagens.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Minus, Plus, RotateCw, SquareArrowOutUpRight, Star, Volume2, X, ZoomIn } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Conta } from '../../nucleo/dados'
import { useSquad } from '../../nucleo/estado'
import { Botao, arte, cx } from '../../nucleo/ui'
import { disciplina, semearAtividades, type EstadoEscolas } from './dados'
import './comum.css'

/* ------------------------------------------------------------------ preparo da conta */
const preparados = new WeakSet<object>()

/**
 * Garante os exemplos de Escolas na conta (uma vez) e aplica o preparo do atalho
 * uma vez por rota. Devolve true quando a tela já pode desenhar.
 */
export function usePreparo(prep?: (x: Conta) => void) {
  const { c, set, rota } = useSquad()
  const semeado = !!(c.mods.escolas as EstadoEscolas | undefined)?.semeado
  const falta = !semeado || (!!prep && !preparados.has(rota))
  useLayoutEffect(() => {
    if (!falta) return
    const jaFeito = preparados.has(rota)
    preparados.add(rota)
    set((x) => {
      semearAtividades(x)
      if (!jaFeito) prep?.(x)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [falta])
  return !falta
}

/** a rota atual já foi "consumida" (parâmetros aplicados uma vez) */
const consumidas = new WeakSet<object>()
export function primeiraVez(rota: object) {
  if (consumidas.has(rota)) return false
  consumidas.add(rota)
  return true
}

/* ------------------------------------------------------------------ hexágono de disciplina */
export function Hexagono({ d, tam = 36, className }: { d: string; tam?: number; className?: string }) {
  const x = disciplina(d)
  return (
    <span className={cx('ec-hex', className)} style={{ width: tam, height: tam } as CSSProperties} title={d} aria-label={d} role="img">
      <svg viewBox="0 0 40 44" aria-hidden>
        <path d="M20 2.5 37 12v20L20 41.5 3 32V12Z" fill={x.cor2} />
        <path d="M20 1 37 10.5v20L20 40 3 30.5v-20Z" fill={x.cor} stroke="#fff" strokeOpacity=".55" strokeWidth="1.2" />
        <path d="M20 4 34 12v4L20 8 6 16v-4Z" fill="#fff" opacity=".25" />
      </svg>
      <img src={arte(x.arte)} alt="" draggable={false} />
    </span>
  )
}

export function Hexagonos({ ds, tam = 36 }: { ds: string[]; tam?: number }) {
  return (
    <span className="ec-hexs">
      {ds.map((d) => (
        <Hexagono key={d} d={d} tam={tam} />
      ))}
    </span>
  )
}

/* ------------------------------------------------------------------ hero da atividade */
export function Hero({ fundo, ic, tag, cor, titulo, children }: { fundo: string; ic: string; tag: string; cor: 'laranja' | 'azul'; titulo: string; children?: ReactNode }) {
  return (
    <header className="ec-hero">
      <div className="ec-hero__fundo" style={{ backgroundImage: `url(${arte(fundo)})` }} aria-hidden />
      <motion.img className="ec-hero__ic" src={arte(ic)} alt="" initial={{ y: 12, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ type: 'spring', damping: 14 }} />
      <span className={cx('ec-tag', `ec-tag--${cor}`)}>{tag}</span>
      <h1 className="ec-hero__tit">{titulo}</h1>
      {children}
    </header>
  )
}

/* ------------------------------------------------------------------ pílula */
export function Pilula({ cor, children, ic }: { cor: 'vermelho' | 'laranja' | 'verde' | 'cinza' | 'azul'; children: ReactNode; ic?: ReactNode }) {
  return (
    <span className={cx('ec-pil', `ec-pil--${cor}`)}>
      {ic}
      {children}
    </span>
  )
}

/* ------------------------------------------------------------------ card do professor */
export type Professor = {
  nome: string
  mensagem?: string
  imagens?: string[]
  disciplinas: string[]
  comeca: string
  termina: string
}

export const iniciais = (nome: string) =>
  nome
    .split(' ')
    .filter((p) => p.length > 2)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || nome.slice(0, 2).toUpperCase()

export function CartaoProfessor({ p, aoTopicos, className, imagemAberta }: { p: Professor; aoTopicos: () => void; className?: string; imagemAberta?: boolean }) {
  const [mais, setMais] = useState(false)
  const [vis, setVis] = useState<number | null>(imagemAberta ? 0 : null)
  const longa = (p.mensagem?.length ?? 0) > 420
  const img = p.imagens?.[0]
  return (
    <section className={cx('ec-prof', className)}>
      <div className={cx('ec-prof__topo', img && 'ec-prof__topo--img')}>
        <div className="ec-prof__txt">
          <div className="ec-prof__quem">
            <span className="ec-prof__av">{iniciais(p.nome)}</span>
            <b>Professor(a): {p.nome}</b>
          </div>
          {p.mensagem && (
            <>
              <p className={cx('ec-prof__msg', longa && !mais && 'ec-prof__msg--corta')}>{p.mensagem}</p>
              {longa && (
                <button type="button" className="ec-link" onClick={() => setMais(!mais)}>
                  {mais ? 'Ver menos' : 'Ver mais'}
                </button>
              )}
            </>
          )}
        </div>
        {img && (
          <div className="ec-prof__img">
            <img src={arte(img)} alt="Imagem enviada pelo professor" />
            <button type="button" className="ec-zoom" aria-label="Ampliar imagem" title="Ampliar imagem" onClick={() => setVis(0)}>
              <ZoomIn />
            </button>
            {(p.imagens?.length ?? 0) > 1 && <span className="ec-prof__qtd">+{(p.imagens?.length ?? 1) - 1}</span>}
          </div>
        )}
      </div>
      <hr className="ec-sep" />
      <div className="ec-prof__info">
        <span className="ec-prof__disc">
          Disciplina(s): <Hexagonos ds={p.disciplinas} tam={34} />
        </span>
        <span className="ec-prof__datas">
          Começa: {p.comeca}
          <br />
          Termina: {p.termina}
        </span>
      </div>
      <button type="button" className="ec-link ec-link--centro" onClick={aoTopicos}>
        <SquareArrowOutUpRight /> Mostrar tópicos avaliados
      </button>
      <Visualizador imagens={p.imagens ?? []} inicio={vis} onFechar={() => setVis(null)} />
    </section>
  )
}

/* ------------------------------------------------------------------ gaveta inferior */
const raiz = () => (document.querySelector('.sq') as HTMLElement | null) ?? document.body

export function GavetaBaixo({ aberta, onFechar, children, rodape, alta, rotulo }: { aberta: boolean; onFechar: () => void; children: ReactNode; rodape?: ReactNode; alta?: boolean; rotulo: string }) {
  useEffect(() => {
    if (!aberta) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberta, onFechar])
  return createPortal(
    <AnimatePresence>
      {aberta && (
        <motion.div key="veu" className="ec-gav-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
          <motion.div
            className={cx('ec-gav', alta && 'ec-gav--alta')}
            role="dialog"
            aria-modal="true"
            aria-label={rotulo}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
          >
            <div className="ec-gav__cab">
              <Botao v="neutro" className="ec-gav__fechar" icFim={<X />} onClick={onFechar}>
                Fechar
              </Botao>
            </div>
            <div className="ec-gav__corpo">{children}</div>
            {rodape && <div className="ec-gav__pe">{rodape}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    raiz(),
  )
}

export type GrupoTopicos = { disciplina: string; itens: string[] }

/** "Tópicos avaliados" e "Detalhes da atividade" numa mesma gaveta (troca de conteúdo) */
export function GavetaInfo({
  aberta,
  onFechar,
  modo,
  setModo,
  grupos,
  professor,
  sub,
}: {
  aberta: boolean
  onFechar: () => void
  modo: 'topicos' | 'detalhes' | 'topicos-detalhes'
  setModo: (m: 'topicos' | 'detalhes' | 'topicos-detalhes') => void
  grupos: GrupoTopicos[]
  professor: Professor
  sub?: string
}) {
  const topicos = modo !== 'detalhes'
  return (
    <GavetaBaixo
      aberta={aberta}
      onFechar={onFechar}
      alta={!topicos}
      rotulo={topicos ? 'Tópicos avaliados' : 'Detalhes da atividade'}
      rodape={
        modo === 'topicos-detalhes' ? (
          <Botao v="neutro" className="ec-bt-cinza" ic={<ArrowLeft />} onClick={() => setModo('detalhes')}>
            Voltar para detalhes
          </Botao>
        ) : undefined
      }
    >
      <AnimatePresence mode="wait">
        {topicos ? (
          <motion.div key="t" className="ec-gav__col" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h2 className="ec-gav__tit">Tópicos avaliados</h2>
            <p className="ec-gav__sub">Estes são os tópicos que serão avaliados</p>
            <BotaoOuvir texto={`Tópicos avaliados. ${grupos.map((g) => `${g.disciplina}: ${g.itens.join(', ')}`).join('. ')}`} />
            <div className="ec-topicos">
              {grupos.map((g) => (
                <div key={g.disciplina} className="ec-topicos__grupo">
                  <b>
                    <Hexagono d={g.disciplina} tam={26} /> {g.disciplina}
                  </b>
                  <ul>
                    {g.itens.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div key="d" className="ec-gav__col" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <h2 className="ec-gav__tit">Detalhes da atividade</h2>
            {sub && <p className="ec-gav__sub">{sub}</p>}
            <CartaoProfessor p={professor} aoTopicos={() => setModo('topicos-detalhes')} />
          </motion.div>
        )}
      </AnimatePresence>
    </GavetaBaixo>
  )
}

/** botão de áudio simples (lê com a voz do navegador) */
export function BotaoOuvir({ texto }: { texto: string }) {
  const [on, setOn] = useState(false)
  useEffect(() => () => window.speechSynthesis?.cancel(), [])
  return (
    <button
      type="button"
      className={cx('ec-ouvir', on && 'ec-ouvir--on')}
      aria-label={on ? 'Parar de ler' : 'Ouvir'}
      title={on ? 'Parar de ler' : 'Ouvir'}
      onClick={() => {
        const s = window.speechSynthesis
        if (!s) return
        if (on) {
          s.cancel()
          setOn(false)
          return
        }
        const u = new SpeechSynthesisUtterance(texto)
        u.lang = 'pt-BR'
        u.onend = () => setOn(false)
        s.cancel()
        s.speak(u)
        setOn(true)
      }}
    >
      <Volume2 />
    </button>
  )
}

/* ------------------------------------------------------------------ modal ilustrado */
export function ModalArte({
  aberto,
  onFechar,
  artes,
  selo,
  pilula,
  titulo,
  texto,
  primario,
  aoPrimario,
  link,
  aoLink,
  semFechar,
  children,
}: {
  aberto: boolean
  onFechar?: () => void
  artes: string[]
  selo?: boolean
  pilula?: ReactNode
  titulo: ReactNode
  texto?: ReactNode
  primario: string
  aoPrimario: () => void
  link?: string
  aoLink?: () => void
  semFechar?: boolean
  children?: ReactNode
}) {
  useEffect(() => {
    if (!aberto || !onFechar || semFechar) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberto, onFechar, semFechar])
  return createPortal(
    <AnimatePresence>
      {aberto && (
        <motion.div className="ec-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && !semFechar && onFechar?.()}>
          <motion.div
            className="ec-modal"
            role="dialog"
            aria-modal="true"
            aria-label={typeof titulo === 'string' ? titulo : undefined}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25 }}
          >
            <div className="ec-modal__artes">
              {artes.map((a, i) => (
                <span key={i} className={cx('ec-modal__arte', artes.length > 1 && 'ec-modal__arte--dupla')}>
                  <motion.img src={arte(a)} alt="" initial={{ y: 8, rotate: -4 }} animate={{ y: 0, rotate: 0 }} transition={{ type: 'spring', damping: 10, delay: 0.05 * i }} />
                  {selo && (
                    <i className="ec-modal__selo">
                      <Check />
                    </i>
                  )}
                </span>
              ))}
            </div>
            {pilula}
            <h2 className="ec-modal__tit">{titulo}</h2>
            {texto && <p className="ec-modal__txt">{texto}</p>}
            {children}
            <Botao cheio onClick={aoPrimario}>
              {primario}
            </Botao>
            {link && (
              <Botao v="fantasma" cheio onClick={aoLink}>
                {link}
              </Botao>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    raiz(),
  )
}

/* ------------------------------------------------------------------ avaliação (estrelas + feedback) */
export function Estrelas({ valor, onEscolher, travada, tam = 32 }: { valor: number; onEscolher?: (n: number) => void; travada?: boolean; tam?: number }) {
  const [sobre, setSobre] = useState(0)
  const v = sobre || valor
  return (
    <div className={cx('ec-estrelas', travada && 'ec-estrelas--travada')} role="radiogroup" aria-label="Avaliação de 1 a 5 estrelas" onMouseLeave={() => setSobre(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={valor === n}
          aria-label={`${n} ${n === 1 ? 'estrela' : 'estrelas'}`}
          disabled={travada}
          className={cx('ec-estrela', n <= v && 'ec-estrela--on')}
          style={{ width: tam, height: tam }}
          onMouseEnter={() => !travada && setSobre(n)}
          onClick={() => onEscolher?.(n)}
        >
          <Star />
        </button>
      ))}
    </div>
  )
}

/** bloco "Como foi sua experiência…" com o modal "O que podemos melhorar?" (avaliação definitiva) */
export function Avaliacao({
  pergunta,
  enviada,
  aoEnviar,
  inicial,
}: {
  pergunta: string
  enviada?: number
  aoEnviar: (nota: number, texto: string) => void
  /** abre o modal já preenchido (atalho) */
  inicial?: { nota: number; texto: string }
}) {
  const { aviso } = useSquad()
  const [nota, setNota] = useState(inicial?.nota ?? 0)
  const [texto, setTexto] = useState(inicial?.texto ?? '')
  const [aberto, setAberto] = useState(!!inicial)
  const fechar = useCallback(() => {
    setAberto(false)
    setNota(0)
    setTexto('')
  }, [])
  return (
    <div className="ec-aval">
      <p className="ec-divisor">
        <span>{pergunta}</span>
      </p>
      <Estrelas
        valor={enviada ?? (aberto ? nota : 0)}
        travada={!!enviada}
        onEscolher={(n) => {
          setNota(n)
          setAberto(true)
        }}
      />
      {enviada && <p className="ec-aval__ok">Obrigado! Sua avaliação foi enviada.</p>}
      <ModalArte
        aberto={aberto}
        onFechar={fechar}
        artes={[]}
        titulo="O que podemos melhorar?"
        texto={
          <>
            Conta pra gente o que pode melhorar. Sua opinião
            <br />é muito importante!
          </>
        }
        primario="Enviar"
        aoPrimario={() => {
          if (!nota) return
          aoEnviar(nota, texto.trim())
          setAberto(false)
          aviso('ok', 'Avaliação enviada!', 'Obrigado por contar pra gente. Vamos usar isso pra melhorar!')
        }}
        link="Fechar"
        aoLink={fechar}
      >
        <Estrelas valor={nota} onEscolher={setNota} />
        <textarea className="ec-aval__txt" value={texto} onChange={(e) => setTexto(e.target.value.slice(0, 500))} placeholder="Escreva aqui o que não funcionou..." aria-label="O que podemos melhorar" rows={4} />
      </ModalArte>
    </div>
  )
}

/* ------------------------------------------------------------------ rodapé fixo */
export function Rodape({ children, esquerda }: { children: ReactNode; esquerda?: ReactNode }) {
  return (
    <footer className="ec-rodape">
      <div className="ec-rodape__esq">{esquerda}</div>
      <div className="ec-rodape__dir">{children}</div>
    </footer>
  )
}

/* ------------------------------------------------------------------ visualizador de imagens */
export function Visualizador({ imagens, inicio, onFechar }: { imagens: string[]; inicio: number | null; onFechar: () => void }) {
  const [i, setI] = useState(0)
  const [esc, setEsc] = useState(1)
  const [rot, setRot] = useState(0)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const arr = useRef<{ x: number; y: number; px: number; py: number } | null>(null)
  const aberto = inicio !== null && imagens.length > 0
  const ajustar = () => {
    setEsc(1)
    setRot(0)
    setPos({ x: 0, y: 0 })
  }
  const ir = useCallback(
    (d: number) => {
      setI((v) => (v + d + imagens.length) % imagens.length)
      setEsc(1)
      setRot(0)
      setPos({ x: 0, y: 0 })
    },
    [imagens.length],
  )
  useEffect(() => {
    if (!aberto) return
    setI(inicio ?? 0)
    ajustar()
  }, [aberto, inicio])
  useEffect(() => {
    if (!aberto) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onFechar()
      }
      if (e.key === 'r' || e.key === 'R') setRot((r) => r + 90)
      if (e.key === '0') ajustar()
      if (e.key === 'ArrowRight') ir(1)
      if (e.key === 'ArrowLeft') ir(-1)
      if (e.key === '+' || e.key === '=') setEsc((s) => Math.min(4, s + 0.25))
      if (e.key === '-') setEsc((s) => Math.max(0.5, s - 0.25))
    }
    window.addEventListener('keydown', k, true)
    return () => window.removeEventListener('keydown', k, true)
  }, [aberto, onFechar, ir])
  return createPortal(
    <AnimatePresence>
      {aberto && (
        <motion.div className="ec-vis" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="Visualizador de imagens">
          <div className="ec-vis__barra">
            <span>{Math.round(esc * 100)}%</span>
            <div>
              <button type="button" aria-label="Diminuir zoom" onClick={() => setEsc((s) => Math.max(0.5, s - 0.25))}>
                <Minus />
              </button>
              <button type="button" aria-label="Aumentar zoom" onClick={() => setEsc((s) => Math.min(4, s + 0.25))}>
                <Plus />
              </button>
              <button type="button" aria-label="Girar" onClick={() => setRot((r) => r + 90)}>
                <RotateCw />
              </button>
              <button type="button" aria-label="Fechar" onClick={onFechar}>
                <X />
              </button>
            </div>
          </div>
          <div
            className="ec-vis__palco"
            onWheel={(e) => setEsc((s) => Math.min(4, Math.max(0.5, s + (e.deltaY < 0 ? 0.15 : -0.15))))}
            onPointerDown={(e) => {
              arr.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y }
              ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
            }}
            onPointerMove={(e) => {
              const a = arr.current
              if (a) setPos({ x: a.px + e.clientX - a.x, y: a.py + e.clientY - a.y })
            }}
            onPointerUp={() => (arr.current = null)}
          >
            <img src={arte(imagens[i])} alt={`Imagem ${i + 1} de ${imagens.length}`} draggable={false} style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${esc}) rotate(${rot}deg)` }} />
          </div>
          {imagens.length > 1 && (
            <>
              <button type="button" className="ec-vis__seta ec-vis__seta--esq" aria-label="Imagem anterior" onClick={() => ir(-1)}>
                <ChevronLeft />
              </button>
              <button type="button" className="ec-vis__seta ec-vis__seta--dir" aria-label="Próxima imagem" onClick={() => ir(1)}>
                <ChevronRight />
              </button>
            </>
          )}
          <div className="ec-vis__pe">
            <b>
              {i + 1} / {imagens.length}
            </b>
            <span>Scroll: Zoom • Arraste: Mover • R: Rodar • 0: Ajustar • Esc: Fechar</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    raiz(),
  )
}

/* ------------------------------------------------------------------ caixa "não respondeu" */
export function CaixaNaoRespondeu() {
  return <p className="ec-naoresp">Você não respondeu a esta atividade antes do prazo final.</p>
}

/** botão-pílula "Detalhes da atividade ⓘ" */
export function BotaoDetalhes({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="ec-detalhes" onClick={onClick}>
      Detalhes da atividade
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.4M12 17h.01" />
      </svg>
    </button>
  )
}

/** data de hoje dd/mm/aaaa */
export const hoje = () => new Date().toLocaleDateString('pt-BR')
