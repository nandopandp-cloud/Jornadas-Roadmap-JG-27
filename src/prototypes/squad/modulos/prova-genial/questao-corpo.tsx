// Corpo de uma questão da Prova Genial (texto-base, imagem, enunciado, alternativas ou resposta escrita).
// Usado na prova (modo "responder") e na revisão depois de finalizada (modo "revisar").
import { AnimatePresence, motion } from 'framer-motion'
import { Check, CheckCircle2, CircleAlert, CircleMinus, CircleX, Volume2, X, ZoomIn } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Arte, cx, useTeclasAlternativas } from '../../nucleo/ui'
import { DISCIPLINAS, corrigirQuestao, type QuestaoPG, type Resposta, type StatusQ } from './dados'
import { Hexagono } from './comum'

/** lê a questão em voz alta (Web Speech) */
export function useOuvir() {
  const { aviso } = useSquad()
  const [falando, setFalando] = useState(false)
  const ouvir = (texto: string) => {
    const ss = typeof window !== 'undefined' ? window.speechSynthesis : undefined
    if (!ss) {
      aviso('info', 'Áudio indisponível', 'Seu navegador não consegue ler a questão em voz alta.')
      return
    }
    if (falando) {
      ss.cancel()
      setFalando(false)
      return
    }
    const u = new SpeechSynthesisUtterance(texto)
    u.lang = 'pt-BR'
    u.rate = 0.95
    u.onend = () => setFalando(false)
    u.onerror = () => setFalando(false)
    ss.cancel()
    ss.speak(u)
    setFalando(true)
  }
  return { ouvir, falando }
}

const textoDe = (q: QuestaoPG) => [q.apoio, q.enunciado, ...(q.tipo === 'multipla' ? q.alternativas.map((a, i) => `${'ABCD'[i]}: ${a.texto}`) : [])].filter(Boolean).join('. ')

const FAIXA: Record<StatusQ, { txt: string; ic: ReactNode }> = {
  acertou: { txt: 'Você acertou essa questão', ic: <CheckCircle2 /> },
  errou: { txt: 'Você errou esta questão.', ic: <CircleX /> },
  parcial: { txt: 'Você acertou parcialmente esta questão.', ic: <CircleAlert /> },
  'nao-respondeu': { txt: 'Você não respondeu essa questão', ic: <CircleMinus /> },
}

export function CorpoQuestao({
  q,
  r,
  modo,
  multi,
  onAlt,
  onTexto,
  onZoom,
  cartaAlt,
  luzEliminadas,
}: {
  q: QuestaoPG
  r?: Resposta
  modo: 'responder' | 'revisar'
  multi?: boolean
  onAlt?: (id: string) => void
  onTexto?: (t: string) => void
  onZoom: (img: string) => void
  /** Cartas da Verdade: alternativa já revelada */
  cartaAlt?: string
  luzEliminadas?: string[]
}) {
  const { ouvir, falando } = useOuvir()
  const rev = modo === 'revisar'
  const status = rev ? corrigirQuestao(q, r) : undefined
  // teclas A–D marcam a alternativa (menos as eliminadas pela Luz Cósmica)
  useTeclasAlternativas(
    q.tipo === 'multipla' ? q.alternativas.length : 0,
    (k) => {
      const a = q.tipo === 'multipla' ? q.alternativas[k] : undefined
      if (a && !luzEliminadas?.includes(a.id)) onAlt?.(a.id)
    },
    !rev && !!onAlt,
  )
  const d = DISCIPLINAS[q.materia]
  return (
    <div className="pg-qc">
      {rev && status && (
        <div className={cx('pg-faixa', `pg-faixa--${status}`)}>
          {FAIXA[status].ic} {FAIXA[status].txt}
        </div>
      )}
      <div className="pg-qc__topo">
        <button type="button" className={cx('pg-audio', falando && 'pg-audio--on')} aria-label={falando ? 'Parar áudio' : 'Ouvir a questão'} title={falando ? 'Parar áudio' : 'Ouvir a questão'} onClick={() => ouvir(textoDe(q))}>
          <Volume2 />
        </button>
        {multi && d && (
          <span className="pg-qc__materia">
            <Hexagono d={d} t="p" /> {d.nome}
          </span>
        )}
      </div>
      {q.apoio && <p className="pg-qc__apoio">{q.apoio}</p>}
      {q.img && (
        <figure className="pg-qc__fig">
          <div className="pg-qc__img">
            <Arte n={q.img} alt="Imagem da questão" />
            <button type="button" className="pg-zoom" aria-label="Ampliar imagem" onClick={() => onZoom(q.img!)}>
              <ZoomIn />
            </button>
          </div>
          {q.fonte && <figcaption>{q.fonte}</figcaption>}
        </figure>
      )}
      <p className="pg-qc__enun">{q.enunciado}</p>
      <hr className="pg-qc__div" />
      {q.tipo === 'multipla' && (
        <div className="pg-alts" role={rev ? undefined : 'radiogroup'} aria-label="Alternativas">
          {q.alternativas.map((a, i) => {
            const sel = r?.alt === a.id
            const elim = !!luzEliminadas?.includes(a.id)
            const certa = a.id === q.correta
            const carta = cartaAlt === a.id
            return (
              <motion.button
                key={a.id}
                type="button"
                role={rev ? undefined : 'radio'}
                aria-checked={rev ? undefined : sel}
                disabled={rev || elim}
                className={cx(
                  'pg-alt',
                  sel && 'pg-alt--sel',
                  elim && 'pg-alt--elim',
                  rev && certa && 'pg-alt--certa',
                  rev && sel && !certa && 'pg-alt--errada',
                )}
                onClick={() => onAlt?.(a.id)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: elim ? 0.55 : 1, y: 0 }}
                transition={{ delay: 0.04 * i }}
              >
                <span className="pg-alt__l">{rev && certa ? <Check /> : rev && sel && !certa ? <X /> : 'ABCD'[i]}</span>
                <span className="pg-alt__t">{a.texto}</span>
                {elim && <span className="pg-alt__tag pg-alt__tag--luz">Errada · Luz Cósmica</span>}
                {rev && sel && <span className="pg-alt__tag">Sua resposta</span>}
                <AnimatePresence>
                  {!rev && carta && (
                    <motion.span
                      className={cx('pg-alt__carta', certa ? 'pg-alt__carta--certa' : 'pg-alt__carta--errada')}
                      initial={{ rotateY: 90, opacity: 0 }}
                      animate={{ rotateY: 0, opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.45 }}
                    >
                      {certa ? <Check /> : <X />} {certa ? 'Certa' : 'Errada'}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            )
          })}
        </div>
      )}
      {q.tipo === 'discursiva' &&
        (rev ? (
          <div className="pg-disc pg-disc--rev">
            <span className="pg-disc__rot">Sua resposta</span>
            <p>{r?.texto?.trim() || 'Essa questão não foi respondida.'}</p>
          </div>
        ) : (
          <div className="pg-disc">
            <label className="pg-disc__rot" htmlFor={`pg-d-${q.id}`}>
              Escreva sua resposta
            </label>
            <textarea id={`pg-d-${q.id}`} value={r?.texto ?? ''} maxLength={600} placeholder="Explique com suas palavras…" onChange={(e) => onTexto?.(e.target.value)} />
            <span className="pg-disc__cont">{(r?.texto ?? '').length}/600</span>
          </div>
        ))}
      {rev && q.solucao && (
        <div className="pg-solucao">
          <b>Resolução</b>
          <p>{q.solucao}</p>
        </div>
      )}
    </div>
  )
}
