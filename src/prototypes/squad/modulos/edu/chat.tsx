// Peças da conversa do Edu, usadas na página cheia e no drawer: texto rico, mensagens, ações
// (copiar, gostei, não gostei, tentar de novo, ler), campo com microfone simulado e o motor de respostas.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, CircleHelp, Copy, FileText, Lightbulb, Mic, RotateCcw, SendHorizontal, Square, ThumbsDown, ThumbsUp, Volume2 } from 'lucide-react'
import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useSquad } from '../../nucleo/estado'
import { AreaTexto, Botao, Modal, arte, cx } from '../../nucleo/ui'
import { useFala } from '../../quiz/voz'
import { responder, type Questao, type Resposta } from './cerebro'
import { ATALHOS_FIXOS, LIMITE, type Msg } from './dados'

export const uid = () => Math.random().toString(36).slice(2, 9)
export const textoDe = (m: Msg) => (m.de === 'edu' ? (m.versoes?.[m.v ?? 0] ?? '') : m.texto)
const limpo = (s: string) => s.replace(/\*\*/g, '')

/* ------------------------------------------------------------ texto rico (**negrito**, parágrafos, listas) */
export function Rico({ texto }: { texto: string }) {
  // fecha um negrito cortado no meio do streaming
  const t = (texto.match(/\*\*/g)?.length ?? 0) % 2 ? texto + '**' : texto
  const blocos = t.split(/\n{2,}/)
  const linha = (l: string) =>
    l.split(/(\*\*[^*]+\*\*)/).map((p, i) => (p.startsWith('**') && p.endsWith('**') && p.length > 4 ? <strong key={i}>{p.slice(2, -2)}</strong> : <Fragment key={i}>{p}</Fragment>))
  return (
    <div className="edu-rico">
      {blocos.map((b, i) => {
        const ls = b.split('\n')
        if (ls.every((l) => /^\s*(•|-|\d+\.)\s/.test(l)) && ls.length > 0)
          return (
            <ul key={i}>
              {ls.map((l, k) => (
                <li key={k}>
                  <span className="edu-rico__marca">{l.match(/^\s*(•|-|\d+\.)/)?.[1] === '-' ? '•' : l.match(/^\s*(•|-|\d+\.)/)?.[1]}</span>
                  <span>{linha(l.replace(/^\s*(•|-|\d+\.)\s/, ''))}</span>
                </li>
              ))}
            </ul>
          )
        return (
          <p key={i}>
            {ls.map((l, k) => (
              <Fragment key={k}>
                {k > 0 && <br />}
                {linha(l)}
              </Fragment>
            ))}
          </p>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------ motor da conversa */
type Stream = { id: string; partes: string[]; k: number }
export function useChat({ msgs, mudar, questao }: { msgs: Msg[]; mudar: (f: (l: Msg[]) => void) => void; questao?: Questao | null }) {
  const { c } = useSquad()
  const [pensando, setPensando] = useState(false)
  const [stream, setStream] = useState<Stream | null>(null)
  const tPensar = useRef<number>(0)
  const sRef = useRef<Stream | null>(null)
  sRef.current = stream
  const mudarRef = useRef(mudar)
  mudarRef.current = mudar

  const gravar = useCallback((id: string, texto: string, extra?: Partial<Msg>) =>
    mudarRef.current((l) => {
      const m = l.find((x) => x.id === id)
      if (!m || !m.versoes) return
      m.versoes[m.v ?? 0] = texto
      Object.assign(m, extra)
    }), [])

  // streaming palavra a palavra
  useEffect(() => {
    if (!stream) return
    if (stream.k >= stream.partes.length) {
      gravar(stream.id, stream.partes.join(''))
      setStream(null)
      return
    }
    const t = window.setTimeout(() => setStream((s) => (s ? { ...s, k: s.k + 2 } : s)), 32)
    return () => window.clearTimeout(t)
  }, [stream, gravar])

  // ao desmontar no meio, grava a resposta inteira
  useEffect(
    () => () => {
      window.clearTimeout(tPensar.current)
      const s = sRef.current
      if (s) gravar(s.id, s.partes.join(''))
    },
    [gravar],
  )

  const iniciar = (id: string, texto: string) => setStream({ id, partes: texto.split(/(\s+)/), k: 0 })

  const enviar = (texto: string, historico: Msg[] = msgs, pronta?: Resposta) => {
    const t = texto.trim().slice(0, LIMITE)
    if (!t || pensando || stream) return
    const aluno: Msg = { id: uid(), de: 'aluno', texto: t }
    mudarRef.current((l) => {
      l.forEach((m) => delete m.sugestoes)
      l.push(aluno)
    })
    setPensando(true)
    tPensar.current = window.setTimeout(() => {
      const r = pronta ?? responder(t, { c, questao, historico: [...historico, aluno] })
      const id = uid()
      mudarRef.current((l) => {
        l.push({ id, de: 'edu', texto: '', versoes: [''], v: 0, atalhos: r.atalhos, sugestoes: r.sugestoes, topico: r.topico, espera: r.espera })
      })
      setPensando(false)
      iniciar(id, r.texto)
    }, 650 + Math.random() * 350)
  }

  const parar = () => {
    if (pensando) {
      window.clearTimeout(tPensar.current)
      setPensando(false)
      return
    }
    if (stream) {
      gravar(stream.id, stream.partes.slice(0, stream.k).join('').trimEnd() + '…', { interrompida: true, sugestoes: undefined })
      setStream(null)
    }
  }

  const tentarDeNovo = (id: string) => {
    if (pensando || stream) return
    const i = msgs.findIndex((m) => m.id === id)
    const pergunta = [...msgs.slice(0, i)].reverse().find((m) => m.de === 'aluno')
    const antes = msgs.slice(0, i)
    const r = pergunta ? responder(pergunta.texto, { c, questao, historico: antes }) : { texto: msgs[i] ? textoDe(msgs[i]) : '' }
    const aberturas = ['Deixa eu tentar de outro jeito! 😊\n\n', 'Vamos lá de novo, com calma 🧩\n\n', 'Outra forma de pensar nisso 💡\n\n']
    const atual = msgs[i]
    const n = atual?.versoes?.length ?? 1
    const texto = (n > 0 ? aberturas[(n - 1) % aberturas.length] : '') + r.texto
    mudarRef.current((l) => {
      const m = l.find((x) => x.id === id)
      if (!m?.versoes) return
      m.versoes.push('')
      m.v = m.versoes.length - 1
      m.interrompida = false
      m.voto = undefined
    })
    iniciar(id, texto)
  }

  const parcial = (m: Msg) => (stream?.id === m.id ? stream.partes.slice(0, stream.k).join('') : textoDe(m))
  return { enviar, parar, tentarDeNovo, pensando, gerando: !!stream, ocupado: pensando || !!stream, parcial, streamId: stream?.id }
}

/* ------------------------------------------------------------ ditado (microfone simulado) */
export type EstadoDitado = 'parado' | 'gravando' | 'transcrevendo'
export function useDitado(setTexto: (t: string) => void) {
  const [estado, setEstado] = useState<EstadoDitado>('parado')
  const t = useRef<number>(0)
  const palavras = useRef<string[]>([])
  const k = useRef(0)
  const setRef = useRef(setTexto)
  setRef.current = setTexto

  const parar = useCallback(() => {
    window.clearInterval(t.current)
    setEstado('transcrevendo')
    window.setTimeout(() => setEstado('parado'), 900)
  }, [])
  const iniciar = useCallback(
    (frase: string) => {
      palavras.current = frase.split(' ')
      k.current = 0
      setRef.current('')
      setEstado('gravando')
      window.clearInterval(t.current)
      t.current = window.setInterval(() => {
        k.current += 1
        setRef.current(palavras.current.slice(0, k.current).join(' '))
        if (k.current >= palavras.current.length) {
          window.clearInterval(t.current)
          window.setTimeout(() => parar(), 700)
        }
      }, 150)
    },
    [parar],
  )
  useEffect(() => () => window.clearInterval(t.current), [])
  return { estado, iniciar, parar }
}

/* ------------------------------------------------------------ campo de mensagem */
export function Entrada({
  valor,
  setValor,
  onEnviar,
  ocupado,
  onParar,
  compacto,
  placeholder = 'Pergunte algo para o Edu...',
  fala,
  ditado,
  autoFoco,
}: {
  valor: string
  setValor: (v: string) => void
  onEnviar: (t: string) => void
  ocupado: boolean
  onParar: () => void
  compacto?: boolean
  placeholder?: string
  fala: string
  ditado: ReturnType<typeof useDitado>
  autoFoco?: boolean
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (autoFoco) ref.current?.focus()
  }, [autoFoco])
  const enviar = () => {
    if (!valor.trim() || ocupado || ditado.estado !== 'parado') return
    onEnviar(valor)
    setValor('')
  }
  const p = Math.min(1, valor.length / LIMITE)
  let bt: ReactNode
  if (ditado.estado === 'gravando')
    bt = (
      <button type="button" className="edu-bt edu-bt--parar edu-dica" data-dica="Parar gravação" aria-label="Parar gravação" onClick={ditado.parar}>
        <Square size={14} fill="currentColor" />
      </button>
    )
  else if (ditado.estado === 'transcrevendo')
    bt = (
      <button type="button" className="edu-bt edu-bt--parar" aria-label="Transcrevendo" disabled>
        <span className="edu-giro" />
      </button>
    )
  else if (ocupado)
    bt = (
      <button type="button" className="edu-bt edu-bt--parar edu-dica" data-dica="Interromper resposta" aria-label="Interromper resposta" onClick={onParar}>
        <Square size={14} fill="currentColor" />
      </button>
    )
  else if (valor.trim())
    bt = (
      <button type="button" className="edu-bt edu-dica" data-dica="Enviar" aria-label="Enviar mensagem" onClick={enviar}>
        <SendHorizontal size={18} />
      </button>
    )
  else
    bt = (
      <button type="button" className="edu-bt edu-dica" data-dica="Falar com o Edu" aria-label="Gravar áudio" onClick={() => ditado.iniciar(fala)}>
        <Mic size={18} />
      </button>
    )
  return (
    <div className={cx('edu-campo', compacto && 'edu-campo--compacto', ditado.estado === 'gravando' && 'edu-campo--gravando')}>
      <textarea
        ref={ref}
        value={valor}
        maxLength={LIMITE}
        placeholder={ditado.estado === 'gravando' ? 'Estou ouvindo…' : placeholder}
        aria-label={placeholder}
        readOnly={ditado.estado !== 'parado'}
        className={cx(ditado.estado === 'transcrevendo' && 'edu-campo__cinza')}
        onChange={(e) => setValor(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            enviar()
          }
        }}
        rows={compacto ? 2 : 3}
      />
      <div className="edu-campo__pe">
        {compacto ? (
          <span className="edu-campo__cont" aria-live="polite">
            <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden>
              <circle cx="10" cy="10" r="8" fill="none" stroke="var(--linha)" strokeWidth="2.5" />
              <circle cx="10" cy="10" r="8" fill="none" stroke={p > 0.9 ? 'var(--vermelho)' : 'var(--teal)'} strokeWidth="2.5" strokeDasharray={`${p * 50.3} 50.3`} transform="rotate(-90 10 10)" />
            </svg>
            <b>{valor.length}</b> / {LIMITE}
          </span>
        ) : (
          <span className="edu-campo__ondas" aria-hidden>
            {ditado.estado === 'gravando' && Array.from({ length: 5 }, (_, i) => <i key={i} style={{ animationDelay: `${i * 0.12}s` }} />)}
          </span>
        )}
        {bt}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ os 4 atalhos */
const IC_ATALHO: Record<string, ReactNode> = { explique: <BookOpen size={16} />, resumo: <FileText size={16} />, exemplo: <CircleHelp size={16} />, estudar: <Lightbulb size={16} /> }
export function AtalhosFixos({ questao, onEscolher, disabled, compacto }: { questao: boolean; onEscolher: (prompt: string) => void; disabled?: boolean; compacto?: boolean }) {
  return (
    <div className={cx('edu-atalhos', compacto && 'edu-atalhos--compacto')}>
      {ATALHOS_FIXOS.map((a) => (
        <button key={a.id} type="button" disabled={disabled} onClick={() => onEscolher(questao ? a.questao : a.geral)}>
          {IC_ATALHO[a.id]}
          {a.id === 'exemplo' ? 'Me dê um exemplo' : a.rot}
        </button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------ mensagens */
export function Avatar() {
  return (
    <span className="edu-avatar" aria-hidden>
      <img src={arte('edu/edu-robo.svg')} alt="" />
    </span>
  )
}

export function Esqueleto() {
  return (
    <div className="edu-msg edu-msg--edu" aria-label="Edu está pensando">
      <Avatar />
      <div className="edu-esq">
        <i style={{ width: '92%' }} />
        <i style={{ width: '78%' }} />
        <i style={{ width: '55%' }} />
      </div>
      <div className="edu-acoes edu-acoes--esq">
        {Array.from({ length: 5 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <span className="edu-pensando">Edu está pensando…</span>
    </div>
  )
}

export function Mensagens({
  msgs,
  chat,
  mudar,
  onFeedback,
  onEnviarSugestao,
}: {
  msgs: Msg[]
  chat: ReturnType<typeof useChat>
  mudar: (f: (l: Msg[]) => void) => void
  onFeedback: (id: string) => void
  onEnviarSugestao: (t: string) => void
}) {
  const { ir } = useSquad()
  const ultimaEdu = [...msgs].reverse().find((m) => m.de === 'edu')?.id
  return (
    <>
      {msgs.map((m) =>
        m.de === 'aluno' ? (
          <motion.div key={m.id} className="edu-msg edu-msg--aluno" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <div className="edu-bolha">{m.texto}</div>
          </motion.div>
        ) : (
          <motion.div key={m.id} className="edu-msg edu-msg--edu" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Avatar />
            <Rico texto={chat.parcial(m)} />
            {chat.streamId === m.id && <span className="edu-cursor" aria-hidden />}
            {chat.streamId !== m.id && (
              <>
                {m.interrompida && <span className="edu-interrompida">Resposta interrompida</span>}
                {!!m.atalhos?.length && (
                  <div className="edu-irpara">
                    {m.atalhos.map((a) => (
                      <button key={a.rot} type="button" onClick={() => ir(a.mod, a.tela, a.p)}>
                        {a.rot} <ArrowRight size={15} />
                      </button>
                    ))}
                  </div>
                )}
                <Acoes m={m} chat={chat} mudar={mudar} onFeedback={onFeedback} />
                {m.id === ultimaEdu && !!m.sugestoes?.length && !chat.ocupado && (
                  <div className="edu-sugs">
                    {m.sugestoes.map((s) => (
                      <button key={s} type="button" onClick={() => onEnviarSugestao(s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </motion.div>
        ),
      )}
      {chat.pensando && <Esqueleto />}
    </>
  )
}

function Acoes({ m, chat, mudar, onFeedback }: { m: Msg; chat: ReturnType<typeof useChat>; mudar: (f: (l: Msg[]) => void) => void; onFeedback: (id: string) => void }) {
  const [copiado, setCopiado] = useState(false)
  const fala = useFala()
  const total = m.versoes?.length ?? 1
  const v = m.v ?? 0
  const votar = (voto: Msg['voto']) =>
    mudar((l) => {
      const x = l.find((k) => k.id === m.id)
      if (x) x.voto = x.voto === voto ? undefined : voto
    })
  return (
    <div className="edu-acoes">
      {total > 1 && (
        <span className="edu-versoes">
          <button
            type="button"
            aria-label="Versão anterior"
            disabled={v === 0}
            onClick={() =>
              mudar((l) => {
                const x = l.find((k) => k.id === m.id)
                if (x) x.v = Math.max(0, v - 1)
              })
            }
          >
            <ChevronLeft size={16} />
          </button>
          {v + 1}/{total}
          <button
            type="button"
            aria-label="Próxima versão"
            disabled={v === total - 1}
            onClick={() =>
              mudar((l) => {
                const x = l.find((k) => k.id === m.id)
                if (x) x.v = Math.min(total - 1, v + 1)
              })
            }
          >
            <ChevronRight size={16} />
          </button>
        </span>
      )}
      <button
        type="button"
        className={cx('edu-acao edu-dica', copiado && 'edu-acao--on')}
        data-dica={copiado ? 'Copiado!' : 'Copiar'}
        aria-label="Copiar"
        onClick={() => {
          navigator.clipboard?.writeText(limpo(textoDe(m))).catch(() => undefined)
          setCopiado(true)
          window.setTimeout(() => setCopiado(false), 1600)
        }}
      >
        {copiado ? <Check size={16} /> : <Copy size={16} />}
      </button>
      <button type="button" className={cx('edu-acao edu-dica', m.voto === 'gostei' && 'edu-acao--on')} data-dica="Resposta satisfatória" aria-label="Gostei" aria-pressed={m.voto === 'gostei'} onClick={() => votar('gostei')}>
        <ThumbsUp size={16} />
      </button>
      <button
        type="button"
        className={cx('edu-acao edu-dica', m.voto === 'nao' && 'edu-acao--on')}
        data-dica="Resposta insatisfatória"
        aria-label="Não gostei"
        aria-pressed={m.voto === 'nao'}
        onClick={() => {
          if (m.voto !== 'nao') onFeedback(m.id)
          votar('nao')
        }}
      >
        <ThumbsDown size={16} />
      </button>
      <button type="button" className="edu-acao edu-dica" data-dica="Tentar novamente" aria-label="Tentar novamente" disabled={chat.ocupado} onClick={() => chat.tentarDeNovo(m.id)}>
        <RotateCcw size={16} />
      </button>
      <button
        type="button"
        className={cx('edu-acao edu-dica', fala.tocando && 'edu-acao--parar')}
        data-dica={fala.tocando ? 'Parar' : 'Ler'}
        aria-label={fala.tocando ? 'Parar leitura' : 'Ler em voz alta'}
        onClick={() => (fala.tocando ? fala.parar() : fala.tocar(limpo(textoDe(m)).replace(/[•\p{Extended_Pictographic}]/gu, '')))}
      >
        {fala.tocando ? <Square size={13} fill="currentColor" /> : <Volume2 size={16} />}
      </button>
    </div>
  )
}

/* ------------------------------------------------------------ feedback negativo */
export function ModalFeedback({ aberto, onFechar, onEnviar, inicial = '' }: { aberto: boolean; onFechar: () => void; onEnviar: (t: string) => void; inicial?: string }) {
  const [t, setT] = useState(inicial)
  useEffect(() => {
    if (aberto) setT(inicial)
  }, [aberto, inicial])
  return (
    <Modal aberto={aberto} onFechar={onFechar} rotulo="Ajude a melhorar o Edu">
      <div className="edu-modal">
        <h2>Ajude a melhorar o Edu</h2>
        <p>Sua opinião nos ajuda a melhorar a qualidade das respostas da Inteligência Artificial.</p>
        <AreaTexto value={t} onChange={(e) => setT(e.target.value)} placeholder="Conte por que esta resposta não ajudou…" rows={4} maxLength={LIMITE} aria-label="Por que esta resposta não ajudou?" />
        <small>Lembre-se: As respostas do Edu podem conter imprecisões. Revise sempre as informações da nossa Inteligência Artificial.</small>
        <Botao cheio disabled={!t.trim()} onClick={() => onEnviar(t)}>
          Enviar feedback
        </Botao>
        <button type="button" className="edu-modal__link" onClick={onFechar}>
          Fechar
        </button>
      </div>
    </Modal>
  )
}

export function AvisoIA() {
  return <p className="edu-aviso-ia">O Edubot pode cometer erros. Considere verificar informações importantes.</p>
}

export { AnimatePresence }
