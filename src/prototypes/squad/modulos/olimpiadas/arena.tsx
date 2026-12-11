// O04–O13 · Home da Arena (aberta/fechada), sorteio do tópico (roleta), quiz de 5 questões e pontos voando para a nação.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, CircleAlert, Pause, Shuffle, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSquad, useTelaCheia } from '../../nucleo/estado'
import { Botao, Gaveta, arte, cx, num } from '../../nucleo/ui'
import { Quiz, type ResultadoQuiz } from '../../quiz'
import { Conclusao } from '../../quiz/camadas'
import { BotaoRegras, Cena, Dica, FaixaTermina, Pena, useOlimp, useRaiz } from './comum'
import { DESAFIOS, DESAFIO_EXEMPLO, NACOES, PONTOS_POR_ACERTO, questoesDe } from './dados'
import { Portoes } from './onboarding'

/* =================================================================== Home da Arena */
export type OpcoesHome = { info?: boolean; regras?: boolean; regrasDica?: boolean; sorteio?: 'girando' | 'definido'; portoes?: boolean; animarDemo?: boolean }

export function ArenaHome({ fechada, op = {} }: { fechada?: boolean; op?: OpcoesHome }) {
  const { c, ir } = useSquad()
  const [m, setM] = useOlimp()
  const nacao = c.usuario.nacao
  const N = NACOES[nacao]
  const [sorteio, setSorteio] = useState<OpcoesHome['sorteio'] | null>(fechada ? null : op.sorteio ?? null)

  // abre o sorteio vindo do ranking ("SORTEAR TÓPICO")
  useEffect(() => {
    if (op.sorteio && !fechada) setSorteio(op.sorteio)
  }, [op.sorteio, fechada])

  /* ---------- animação dos pontos (O11): balão conta de 20 em 20 e as penas voam para a nação */
  const de = m.animarDe
  const [mostrado, setMostrado] = useState(de ?? m.pontos)
  const [voos, setVoos] = useState<number[]>([])
  const [nacaoVisivel, setNacaoVisivel] = useState(de !== null)
  const ganhoTotal = de !== null ? m.pontos - de : 0
  const [nacaoMostrada, setNacaoMostrada] = useState(m.nacoes[nacao] - ganhoTotal)
  const palco = useRef<HTMLDivElement>(null)
  const balao = useRef<HTMLDivElement>(null)
  const alvo = useRef<HTMLDivElement>(null)
  const [vetor, setVetor] = useState({ x: -300, y: -200 })

  useEffect(() => {
    if (de === null) {
      setMostrado(m.pontos)
      setNacaoMostrada(m.nacoes[nacao])
      return
    }
    setMostrado(de)
    setNacaoMostrada(m.nacoes[nacao] - (m.pontos - de))
    setNacaoVisivel(true)
    setVoos([])
    const passos = Math.max(1, Math.round((m.pontos - de) / PONTOS_POR_ACERTO))
    const medir = () => {
      const b = balao.current?.getBoundingClientRect()
      const a = alvo.current?.getBoundingClientRect()
      if (b && a) setVetor({ x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2) })
    }
    const ts: number[] = []
    ts.push(window.setTimeout(medir, 350))
    for (let i = 1; i <= passos; i++) {
      ts.push(
        window.setTimeout(() => {
          setMostrado(de + Math.min(m.pontos - de, i * PONTOS_POR_ACERTO))
          setVoos((v) => [...v, i])
        }, 700 + i * 480),
      )
      ts.push(window.setTimeout(() => setNacaoMostrada((n) => n + Math.min(PONTOS_POR_ACERTO, m.pontos - de - (i - 1) * PONTOS_POR_ACERTO)), 700 + i * 480 + 900))
    }
    ts.push(window.setTimeout(() => setM((v) => void (v.animarDe = null)), 700 + passos * 480 + 1200))
    ts.push(window.setTimeout(() => setNacaoVisivel(false), 700 + passos * 480 + 4200))
    return () => ts.forEach((t) => window.clearTimeout(t))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [de])

  return (
    <div className="ol-pagina">
      <div ref={palco} className={cx('ol-palco', fechada && 'ol-palco--noite')}>
        <Cena img="olimpiadas/fundo-arena" proporcao={1600 / 1094} foco={50} filtro={fechada ? 'brightness(.42) saturate(.75) hue-rotate(195deg)' : undefined} className="ol-kenburns-lento" />
        {fechada && <div className="ol-noite" aria-hidden />}
        <FaixaTermina />

        <header className="ol-palco__cab">
          <h1 className="ol-palco__titulo">
            Olimpíadas Intergalácticas
            <Dica texto="Cada resposta certa vale pontos para você e para sua nação. Quanto mais pontos, melhor a posição no ranking." aberta={op.info}>
              <button type="button" className="ol-info" aria-label="Sobre as Olimpíadas">
                <CircleAlert size={18} />
              </button>
            </Dica>
          </h1>
          <p className="ol-palco__sub">Responda quizzes, conquiste pontos e fortaleça sua nação no ranking para ganhar.</p>
        </header>

        {/* placar da minha nação: aparece quando os pontos voam */}
        <AnimatePresence>
          {nacaoVisivel && (
            <motion.div ref={alvo} className="ol-minha-nacao" style={{ ['--cor' as string]: N.cor }} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <motion.img key={nacaoMostrada} src={arte(N.emblema)} alt="" animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 0.35 }} />
              <span>
                <small>Nação {N.nome}</small>
                <b>
                  <Pena tam={14} /> {num(nacaoMostrada)} pts
                </b>
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {fechada ? (
          <motion.div className="ol-vidro ol-fechada" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <h2>A Arena está fechada!</h2>
            <p>Às 22h, os portões da Arena se fecham. Os desafios retornam pela manhã às 6h quando os portões reabrirem!</p>
            <p className="ol-fechada__mini">Enquanto isso confira a classificação da Arena.</p>
            <Botao v="branco" cheio onClick={() => ir('olimpiadas', 'classificacao')}>
              Ver classificação
            </Botao>
          </motion.div>
        ) : (
          <>
            <div className="ol-heroi">
              <div className="ol-balao-zona">
              <motion.div ref={balao} key={mostrado} className="ol-balao" initial={de !== null ? { scale: 1.18 } : false} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}>
                <Pena tam={22} />
                <b>{num(mostrado)} pts</b>
              </motion.div>
              <AnimatePresence>
                {voos.map((v) => (
                  <motion.span key={'mais' + v} className="ol-mais" initial={{ opacity: 0, y: 0 }} animate={{ opacity: [0, 1, 0], y: -46 }} transition={{ duration: 1 }}>
                    +{PONTOS_POR_ACERTO}
                  </motion.span>
                ))}
              </AnimatePresence>
              {voos.map((v) => (
                <motion.img
                  key={'voo' + v}
                  className="ol-voo"
                  src={arte('olimpiadas/icone-pontos-arena')}
                  alt=""
                  initial={{ x: 0, y: 0, scale: 0.6, opacity: 0 }}
                  animate={{ x: [0, vetor.x * 0.35, vetor.x], y: [0, vetor.y * 0.2 - 90, vetor.y], scale: [0.6, 1.3, 0.5], opacity: [0, 1, 1, 0], rotate: [0, -30, -200] }}
                  transition={{ duration: 0.95, ease: 'easeInOut' }}
                />
              ))}
              </div>
              <motion.img className="ol-heroi__explorador" src={arte(N.explorador)} alt={`Seu explorador da nação ${N.nome}`} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 16, delay: op.portoes ? 1.2 : 0.05 }} draggable={false} />
            </div>
            <div className="ol-palco__acao">
              <Botao t="g" ic={<Shuffle />} onClick={() => setSorteio('girando')}>
                Sortear tópico
              </Botao>
            </div>
          </>
        )}
        <BotaoRegras abertoInicial={op.regras} dicaInicial={op.regrasDica} />
      </div>
      <Sorteio aberto={!!sorteio} inicial={sorteio ?? 'girando'} onFechar={() => setSorteio(null)} onEntrar={(d) => ir('olimpiadas', 'quiz', { d })} />
      {op.portoes && <Portoes estado="abrindo" />}
    </div>
  )
}

/* =================================================================== Sorteio (roleta) */
const VEL = 7.5 // cartões por segundo
const PARADA_AUTO = 5 // segundos até a roleta parar sozinha
const mod = (a: number, n: number) => ((a % n) + n) % n

function Sorteio({ aberto, inicial, onFechar, onEntrar }: { aberto: boolean; inicial: 'girando' | 'definido'; onFechar: () => void; onEntrar: (d: number) => void }) {
  const raiz = useRaiz()
  if (!raiz) return null
  return createPortal(
    <AnimatePresence>{aberto && <Folha key="folha" inicial={inicial} onFechar={onFechar} onEntrar={onEntrar} />}</AnimatePresence>,
    raiz,
  )
}

function Folha({ inicial, onFechar, onEntrar }: { inicial: 'girando' | 'definido'; onFechar: () => void; onEntrar: (d: number) => void }) {
  const N = DESAFIOS.length
  const [x, setX] = useState(inicial === 'definido' ? DESAFIO_EXEMPLO : 1)
  const [estado, setEstado] = useState<'girando' | 'parando' | 'definido'>(inicial)
  const xr = useRef(x)
  const raf = useRef(0)
  const rafParar = useRef(0)
  const [passo, setPasso] = useState(177)

  useEffect(() => {
    const ajusta = () => setPasso(window.innerWidth < 760 ? 150 : 177)
    ajusta()
    window.addEventListener('resize', ajusta)
    return () => window.removeEventListener('resize', ajusta)
  }, [])

  // gira
  useEffect(() => {
    if (estado !== 'girando') return
    let t0 = performance.now()
    const f = (t: number) => {
      xr.current += ((t - t0) / 1000) * VEL
      t0 = t
      setX(xr.current)
      raf.current = requestAnimationFrame(f)
    }
    raf.current = requestAnimationFrame(f)
    return () => cancelAnimationFrame(raf.current)
  }, [estado])

  const parar = useCallback(() => {
    if (estado !== 'girando') return
    cancelAnimationFrame(raf.current)
    setEstado('parando')
    const ini = xr.current
    const fim = Math.ceil(ini) + 4
    const t0 = performance.now()
    const dur = 1500
    const f = (t: number) => {
      const k = Math.min(1, (t - t0) / dur)
      const e = 1 - Math.pow(1 - k, 3)
      xr.current = ini + (fim - ini) * e
      setX(xr.current)
      if (k < 1) rafParar.current = requestAnimationFrame(f)
      else setEstado('definido')
    }
    rafParar.current = requestAnimationFrame(f)
  }, [estado])

  // sem clique em "Parar roleta", ela para sozinha depois de 5 segundos (contagem no botão)
  const [restante, setRestante] = useState(PARADA_AUTO)
  useEffect(() => {
    if (estado !== 'girando') return
    setRestante(PARADA_AUTO)
    const ini = Date.now()
    const t = window.setInterval(() => {
      const r = PARADA_AUTO - Math.floor((Date.now() - ini) / 1000)
      setRestante(Math.max(0, r))
      if (r <= 0) {
        window.clearInterval(t)
        parar()
      }
    }, 250)
    return () => window.clearInterval(t)
  }, [estado, parar])

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current)
      cancelAnimationFrame(rafParar.current)
    },
    [],
  )
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onFechar])

  const sel = mod(Math.round(x), N)
  const base = Math.floor(x)
  const cartoes = []
  for (let k = base - 4; k <= base + 5; k++) cartoes.push(k)
  const frac = x - Math.floor(x)
  const giroPino = estado === 'definido' ? 0 : Math.sin(frac * Math.PI * 2) * 10

  return (
    <>
      <motion.div className="ol-folha-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onFechar} />
      <motion.section className="ol-folha" role="dialog" aria-modal="true" aria-label="Desafio da Arena" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 280 }}>
        <button type="button" className="ol-fechar" onClick={onFechar}>
          Fechar <X size={18} />
        </button>
        <div className="ol-folha__cab">
          <h2>Desafio da Arena</h2>
          <p>{estado === 'definido' ? 'Seu próximo desafio é…' : 'Escolhendo seu próximo desafio...'}</p>
        </div>
        <div className="ol-roleta" aria-live="polite">
          <motion.img className="ol-roleta__pino" src={arte('olimpiadas/pino-roleta')} alt="" style={{ rotate: giroPino }} animate={estado === 'definido' ? { y: [0, -10, 0] } : undefined} transition={{ duration: 0.4 }} />
          {cartoes.map((k) => {
            const d = DESAFIOS[mod(k, N)]
            const dist = k - x
            const ativo = estado === 'definido' && k === Math.round(x)
            return (
              <div
                key={k}
                className={cx('ol-cartao', ativo && 'ol-cartao--sel')}
                style={{ transform: `translateX(calc(-50% + ${dist * passo}px))`, opacity: Math.max(0, 1 - Math.max(0, Math.abs(dist) - 1.2) * 0.9) }}
                aria-hidden={!ativo}
              >
                <span className="ol-disc" style={{ background: d.cor }}>
                  {d.disciplina}
                </span>
                <b>{d.topico}</b>
                {ativo && (
                  <motion.span className="ol-cartao__check" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }}>
                    <Check size={14} strokeWidth={3.5} />
                  </motion.span>
                )}
              </div>
            )
          })}
        </div>
        {estado === 'definido' && (
          <motion.p className="ol-folha__escolhido" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            {DESAFIOS[sel].disciplina} · <b>{DESAFIOS[sel].topico}</b> · 5 questões · {PONTOS_POR_ACERTO} pts por acerto
          </motion.p>
        )}
        <div className="ol-folha__rodape">
          {estado === 'definido' ? (
            <Botao t="g" icFim={<ArrowRight />} onClick={() => onEntrar(sel)}>
              Entrar na arena
            </Botao>
          ) : (
            <Botao t="g" ic={<Pause />} onClick={parar} carregando={estado === 'parando'}>
              {estado === 'parando' ? 'Parando…' : `Parar roleta (${restante})`}
            </Botao>
          )}
        </div>
      </motion.section>
    </>
  )
}

/* =================================================================== Quiz (O09) */
export function TelaQuiz({ d }: { d: number }) {
  const { c, ir } = useSquad()
  const [, setM] = useOlimp()
  const desafio = DESAFIOS[d] ?? DESAFIOS[DESAFIO_EXEMPLO]
  const questoes = useMemo(() => questoesDe(desafio), [desafio])
  const registrar = (r: ResultadoQuiz) => {
    setM((v) => {
      v.rodadas.push({ disciplina: desafio.disciplina, topico: desafio.topico, acertos: r.acertos, total: r.total, pontos: r.pontos })
      if (r.pontos > 0) {
        v.animarDe = v.pontos
        v.pontos += r.pontos
        v.nacoes[c.usuario.nacao] += r.pontos
      }
    })
    ir('olimpiadas')
  }
  return (
    <Quiz
      questoes={questoes}
      titulo={`Arena · ${desafio.disciplina}`}
      etiqueta={desafio.disciplina}
      topico={desafio.topico}
      pontosPorAcerto={PONTOS_POR_ACERTO}
      premiar={false}
      rotuloFinal="Voltar para a Arena"
      demo
      aoSair={() => ir('olimpiadas')}
      aoTerminar={registrar}
    />
  )
}

/* =================================================================== Resultado (O10), aberto direto por atalho */
export function TelaResultado() {
  useTelaCheia()
  const { ir } = useSquad()
  const [rev, setRev] = useState(false)
  const desafio = DESAFIOS[DESAFIO_EXEMPLO]
  const questoes = useMemo(() => questoesDe(desafio), [desafio])
  return (
    <div className="qz qz--conc">
      <Conclusao acertos={5} erros={0} parciais={0} total={5} pontos={100} topico={desafio.topico} rotuloFinal="Voltar para a Arena" aoFinal={() => ir('olimpiadas')} aoRevisar={() => setRev(true)} />
      <Gaveta aberta={rev} onFechar={() => setRev(false)} titulo="Revisar questões">
        <ol className="ol-revisao">
          {questoes.map((q, i) => (
            <li key={q.id} className="sq-card">
              <small>Questão {i + 1}</small>
              <b>{q.enunciado}</b>
              {q.tipo === 'multipla' && (
                <span className="ol-revisao__certa">
                  <Check size={16} /> {q.alternativas.find((a) => a.id === q.correta)?.texto}
                </span>
              )}
            </li>
          ))}
        </ol>
      </Gaveta>
    </div>
  )
}
