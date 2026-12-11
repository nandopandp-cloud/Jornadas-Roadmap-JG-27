// Módulo Onboarding · Squad (Figma RYgLn5kskRDcAy7rcIuItY) — primeiro acesso do Explorador.
// Abertura → "O universo chamou você." → INICIAR MISSÃO → quiz de 3 perguntas → seleção de nação
// (carrossel abrindo na recomendada) → CONFIRMAR → Home com o convite para conhecer a base.
// Atalhos: #/p/squad?screen=onboarding.<id> (ver TELAS).
import { AnimatePresence, motion, type PanInfo, type Variants } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Feather,
  HandHeart,
  Lightbulb,
  Puzzle,
  RefreshCw,
  Rocket,
  Search,
  Shield,
  Tag,
  Target,
  Volume2,
  type LucideIcon,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Botao, arte, cx } from '../../nucleo/ui'
import { NACOES, ORDEM, PERGUNTAS, recomendar, type NacaoId, type Valor } from './dados'
import './onboarding.css'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'abertura', rot: 'Primeiro acesso · abertura' },
  { id: 'boas-vindas', rot: 'Primeiro acesso · O universo chamou você' },
  { id: 'quiz', rot: 'Quiz · pergunta 1' },
  { id: 'quiz-selecionado', rot: 'Quiz · pergunta 1 respondida' },
  { id: 'quiz-2', rot: 'Quiz · pergunta 2' },
  { id: 'quiz-3', rot: 'Quiz · pergunta 3' },
  { id: 'nacao', rot: 'Seleção de nação · recomendada (Natuur)' },
  { id: 'nacao-natuur', rot: 'Seleção de nação · Natuur' },
  { id: 'nacao-yugen', rot: 'Seleção de nação · Yugen' },
  { id: 'nacao-astra', rot: 'Seleção de nação · Astra' },
]

type Etapa = 'abertura' | 'boas-vindas' | 'quiz' | 'nacao'
type Inicio = { etapa: Etapa; pergunta: number; respostas: (number | null)[]; nacao?: NacaoId }

function inicio(tela?: string): Inicio {
  const vazio = [null, null, null]
  switch (tela) {
    case 'boas-vindas':
      return { etapa: 'boas-vindas', pergunta: 0, respostas: vazio }
    case 'quiz':
    case 'quiz-1':
      return { etapa: 'quiz', pergunta: 0, respostas: vazio }
    case 'quiz-selecionado':
      return { etapa: 'quiz', pergunta: 0, respostas: [0, null, null] }
    case 'quiz-2':
      return { etapa: 'quiz', pergunta: 1, respostas: [0, null, null] }
    case 'quiz-3':
      return { etapa: 'quiz', pergunta: 2, respostas: [0, 0, null] }
    case 'nacao':
      return { etapa: 'nacao', pergunta: 2, respostas: [0, 0, 0] }
    case 'nacao-natuur':
    case 'nacao-yugen':
    case 'nacao-astra':
      return { etapa: 'nacao', pergunta: 2, respostas: [0, 0, 0], nacao: tela.replace('nacao-', '') as NacaoId }
    default:
      return { etapa: 'abertura', pergunta: 0, respostas: vazio }
  }
}

export default function Modulo() {
  const { rota } = useSquad()
  return <Onboarding key={rota.tela ?? ''} ini={inicio(rota.tela)} />
}

function Onboarding({ ini }: { ini: Inicio }) {
  const { set, ir } = useSquad()
  const [etapa, setEtapa] = useState<Etapa>(ini.etapa)
  const [pergunta, setPergunta] = useState(ini.pergunta)
  const [respostas, setRespostas] = useState<(number | null)[]>(ini.respostas)
  const recomendada = useMemo(() => recomendar(respostas), [respostas])

  // a abertura avança sozinha para o texto
  useEffect(() => {
    if (etapa !== 'abertura') return
    const t = window.setTimeout(() => setEtapa('boas-vindas'), 1500)
    return () => window.clearTimeout(t)
  }, [etapa])

  const confirmar = (n: NacaoId) => {
    set((x) => {
      x.onboardingFeito = true
      x.usuario.nacao = n
      x.usuario.avatar = `comum/explorador-${n}`
    })
    ir('home', undefined, { boasVindasBase: true })
  }

  return (
    <div className="onb">
      <AnimatePresence mode="wait">
        {(etapa === 'abertura' || etapa === 'boas-vindas') && (
          <Abertura key="abertura" textos={etapa === 'boas-vindas'} onIniciar={() => setEtapa('quiz')} />
        )}
        {etapa === 'quiz' && (
          <Quiz
            key="quiz"
            pergunta={pergunta}
            respostas={respostas}
            onResponder={(i) =>
              setRespostas((r) => {
                const n = [...r]
                n[pergunta] = i
                return n
              })
            }
            onVoltar={() => setPergunta((p) => Math.max(0, p - 1))}
            onProximo={() => (pergunta < PERGUNTAS.length - 1 ? setPergunta((p) => p + 1) : setEtapa('nacao'))}
          />
        )}
        {etapa === 'nacao' && <Selecao key="nacao" inicial={ini.nacao ?? recomendada} recomendada={recomendada} onConfirmar={confirmar} />}
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------------------------------------------ estrelas (partículas CSS) */
function Particulas({ n = 40, cor = '#fff', subir }: { n?: number; cor?: string; subir?: boolean }) {
  const lista = useMemo(() => {
    // pseudoaleatório estável (mesma posição a cada render)
    let s = 7
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
    return Array.from({ length: n }, () => ({ x: r() * 100, y: r() * 100, t: 1 + r() * 3, d: r() * 6, dur: 4 + r() * 6 }))
  }, [n])
  return (
    <div className={cx('onb-part', subir && 'onb-part--sobe')} aria-hidden style={{ '--cor': cor } as CSSProperties}>
      {lista.map((p, i) => (
        <i key={i} style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.t, height: p.t, animationDelay: `${-p.d}s`, animationDuration: `${p.dur}s` }} />
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ 01/02 · abertura */
function Abertura({ textos, onIniciar }: { textos: boolean; onIniciar: () => void }) {
  const [saindo, setSaindo] = useState(false)
  const iniciar = () => {
    if (saindo) return
    setSaindo(true)
    window.setTimeout(onIniciar, 650)
  }
  return (
    <motion.section
      className="onb-abertura"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.12, filter: 'blur(6px)' }}
      transition={{ duration: 0.6 }}
      aria-label="Primeiro acesso"
    >
      <motion.img
        className="onb-abertura__fundo"
        src={arte('onboarding/fundo-primeiro-acesso')}
        alt=""
        draggable={false}
        initial={{ scale: 1.18, x: '-3%' }}
        animate={{ scale: saindo ? 1.35 : textos ? 1.06 : 1.12, x: saindo ? '6%' : '0%' }}
        transition={{ duration: saindo ? 0.7 : 3, ease: [0.25, 0.1, 0.25, 1] }}
      />
      <Particulas n={46} />
      <span className="onb-brilho onb-brilho--1" aria-hidden />
      <span className="onb-brilho onb-brilho--2" aria-hidden />
      <motion.div className="onb-abertura__veu" initial={{ opacity: 0.2 }} animate={{ opacity: textos ? 1 : 0.35 }} transition={{ duration: 1.6 }} />
      <AnimatePresence>
        {textos && (
          <motion.div
            className="onb-abertura__txt"
            initial="fora"
            animate="dentro"
            variants={{ dentro: { transition: { staggerChildren: 0.18, delayChildren: 0.2 } } }}
          >
            <motion.span className="onb-sobre" variants={entra}>
              Sua jornada começa agora
            </motion.span>
            <motion.h1 variants={entra}>
              O universo
              <br />
              chamou você.
            </motion.h1>
            <motion.p variants={entra}>Três nações esperam por novos exploradores. Sua primeira missão é descobrir qual delas será a sua.</motion.p>
            <motion.div variants={entra}>
              <Botao t="g" cheio className="onb-bt" icFim={<Rocket />} carregando={saindo} onClick={iniciar}>
                Iniciar missão
              </Botao>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  )
}

const entra: Variants = { fora: { opacity: 0, x: -36 }, dentro: { opacity: 1, x: 0, transition: { duration: 0.7, ease: [0.2, 0.8, 0.2, 1] } } }

/* ------------------------------------------------------------------ 03–11 · quiz */
function Quiz({
  pergunta,
  respostas,
  onResponder,
  onVoltar,
  onProximo,
}: {
  pergunta: number
  respostas: (number | null)[]
  onResponder: (i: number) => void
  onVoltar: () => void
  onProximo: () => void
}) {
  const q = PERGUNTAS[pergunta]
  const marcada = respostas[pergunta]
  const [falando, setFalando] = useState(false)
  const temVoz = typeof window !== 'undefined' && 'speechSynthesis' in window

  const calar = useCallback(() => {
    if (temVoz) window.speechSynthesis.cancel()
    setFalando(false)
  }, [temVoz])
  useEffect(() => calar, [pergunta, calar])

  const ouvir = () => {
    if (!temVoz) return
    if (falando) return calar()
    const u = new SpeechSynthesisUtterance(`${q.texto} ${q.alternativas.map((a, i) => `${i + 1}: ${a}`).join(' ')}`)
    u.lang = 'pt-BR'
    u.rate = 0.95
    u.onend = () => setFalando(false)
    u.onerror = () => setFalando(false)
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(u)
    setFalando(true)
  }

  // teclado: 1, 2, 3 escolhem; Enter avança
  const refs = useRef({ marcada, onResponder, onProximo })
  refs.current = { marcada, onResponder, onProximo }
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (['1', '2', '3'].includes(e.key)) refs.current.onResponder(+e.key - 1)
      if (e.key === 'Enter' && refs.current.marcada != null && !(e.target instanceof HTMLButtonElement)) refs.current.onProximo()
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  return (
    <motion.section
      className="onb-quiz"
      initial={{ opacity: 0, scale: 1.08 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
      aria-label="Quiz do primeiro acesso"
    >
      <img className="onb-quiz__espaco" src={arte('onboarding/fundo-quiz-espaco')} alt="" draggable={false} />
      <Particulas n={60} />
      <div className="onb-quiz__veu" />
      <img className="onb-quiz__moldura" src={arte('onboarding/moldura-janela-nave')} alt="" draggable={false} />

      <div className="onb-quiz__caixa">
        <ol className="onb-passos" aria-label={`Pergunta ${pergunta + 1} de ${PERGUNTAS.length}`}>
          {PERGUNTAS.map((_, i) => {
            const feito = i < pergunta
            return (
              <li key={i} className={cx('onb-passo', feito && 'onb-passo--feito', i === pergunta && 'onb-passo--atual')} aria-current={i === pergunta ? 'step' : undefined}>
                <span>{feito ? <Check /> : i + 1}</span>
              </li>
            )
          })}
        </ol>

        <AnimatePresence mode="wait">
          <motion.div
            key={pergunta}
            className="onb-pergunta"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {temVoz && (
              <button type="button" className={cx('onb-audio', falando && 'onb-audio--on')} onClick={ouvir} aria-label={falando ? 'Parar de ouvir' : 'Ouvir a pergunta'} title="Ouvir a pergunta">
                <Volume2 />
              </button>
            )}
            <h1>{q.texto}</h1>
            <div className="onb-alts" role="radiogroup" aria-label={q.texto}>
              {q.alternativas.map((a, i) => (
                <motion.button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={marcada === i}
                  className={cx('onb-alt', marcada === i && 'onb-alt--sel')}
                  onClick={() => onResponder(i)}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 * i + 0.1 }}
                  whileTap={{ scale: 0.985 }}
                >
                  <span className="onb-alt__n">{i + 1}</span>
                  <span>{a}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="onb-quiz__rodape">
          {pergunta > 0 && (
            <button type="button" className="onb-voltar" onClick={onVoltar}>
              <ArrowLeft /> Voltar
            </button>
          )}
          <Botao className="onb-bt onb-bt--prox" disabled={marcada == null} icFim={<ArrowRight />} onClick={onProximo}>
            Próximo
          </Botao>
        </div>
      </div>
    </motion.section>
  )
}

/* ------------------------------------------------------------------ 06–08 · seleção de nação */
const IC_VALOR: Record<Valor['ic'], LucideIcon> = {
  harmonia: Feather,
  instinto: Target,
  sabedoria: BookOpen,
  logica: Puzzle,
  criatividade: Lightbulb,
  curiosidade: Search,
  coragem: Shield,
  empatia: HandHeart,
  resiliencia: RefreshCw,
}

function Selecao({ inicial, recomendada, onConfirmar }: { inicial: NacaoId; recomendada: NacaoId; onConfirmar: (n: NacaoId) => void }) {
  const [idx, setIdx] = useState(ORDEM.indexOf(inicial))
  const [dir, setDir] = useState(1)
  const [confirmando, setConfirmando] = useState(false)
  const id = ORDEM[idx]
  const n = NACOES[id]

  const mover = useCallback(
    (d: number) => {
      if (confirmando) return
      setDir(d)
      setIdx((i) => (i + d + ORDEM.length) % ORDEM.length)
    },
    [confirmando],
  )
  const irPara = (i: number) => {
    if (i === idx) return
    setDir(i > idx ? 1 : -1)
    setIdx(i)
  }

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') mover(-1)
      if (e.key === 'ArrowRight') mover(1)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [mover])

  const confirmar = () => {
    setConfirmando(true)
    window.setTimeout(() => onConfirmar(id), 900)
  }

  const arrastou = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60) mover(1)
    else if (info.offset.x > 60) mover(-1)
  }

  return (
    <motion.section
      className="onb-nacao"
      style={{ '--nc': n.cor, '--nc-clara': n.corClara, '--painel': n.painel, '--desc': n.descCor } as CSSProperties}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      aria-label="Escolha sua nação"
    >
      <div className="onb-nacao__fundos" aria-hidden>
        <AnimatePresence initial={false}>
          <motion.img
            key={id}
            className="onb-nacao__fundo"
            src={arte(`onboarding/fundo-nacao-${id}`)}
            alt=""
            draggable={false}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
          />
        </AnimatePresence>
        <Particulas key={id} n={34} cor={n.particula} subir />
        <div className="onb-nacao__veu" />
      </div>

      <aside className="onb-painel">
        <AnimatePresence mode="wait">
          <motion.div
            key={id}
            className="onb-painel__conteudo"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
          >
            <span className={cx('onb-reco', id !== recomendada && 'onb-reco--oculta')} aria-hidden={id !== recomendada}>
              <Tag /> Recomendada
            </span>
            <h1 className="onb-nome">{n.nome}</h1>
            <img className="onb-emblema" src={arte(`comum/emblema-${id}`)} alt={`Emblema da nação ${n.nome}`} draggable={false} />
            <ul className="onb-valores">
              {n.valores.map((v) => {
                const Ic = IC_VALOR[v.ic]
                return (
                  <li key={v.rot}>
                    <Ic /> {v.rot}
                  </li>
                )
              })}
            </ul>
            <p className="onb-desc">{n.desc}</p>
          </motion.div>
        </AnimatePresence>
      </aside>

      <div className="onb-palco">
        <div className="onb-palco__meio">
          <button type="button" className="onb-seta" aria-label="Nação anterior" onClick={() => mover(-1)}>
            <ArrowLeft />
          </button>
          <motion.div className="onb-personagem" drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25} onDragEnd={arrastou}>
            <span className="onb-sombra" aria-hidden />
            <div className="onb-flutua">
            <AnimatePresence mode="popLayout" custom={dir} initial={false}>
              <motion.img
                key={id}
                custom={dir}
                src={arte(`comum/explorador-${id}`)}
                alt={`Explorador da nação ${n.nome}`}
                draggable={false}
                variants={{
                  entra: (d: number) => ({ opacity: 0, x: d * 80, scale: 0.92 }),
                  fica: { opacity: 1, x: 0, scale: 1 },
                  sai: (d: number) => ({ opacity: 0, x: d * -80, scale: 0.92 }),
                }}
                initial="entra"
                animate={confirmando ? { opacity: 1, x: 0, y: [0, -36, 0], scale: [1, 1.08, 1] } : 'fica'}
                exit="sai"
                transition={{ duration: confirmando ? 0.7 : 0.45, ease: [0.2, 0.8, 0.2, 1] }}
              />
            </AnimatePresence>
            </div>
          </motion.div>
          <button type="button" className="onb-seta onb-seta--dir" aria-label="Próxima nação" onClick={() => mover(1)}>
            <ArrowRight />
          </button>
        </div>
        <div className="onb-pontos" role="tablist" aria-label="Nações">
          {ORDEM.map((o, i) => (
            <button key={o} type="button" role="tab" aria-selected={i === idx} aria-label={NACOES[o].nome} className={cx(i === idx && 'onb-pontos--ativo')} onClick={() => irPara(i)} />
          ))}
        </div>
        <Botao className="onb-bt onb-bt--confirmar" carregando={confirmando} onClick={confirmar}>
          Confirmar {n.nome}
        </Botao>
      </div>
      {confirmando && <motion.div className="onb-flash" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.55, 0] }} transition={{ duration: 0.9 }} aria-hidden />}
    </motion.section>
  )
}
