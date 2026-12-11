// A partida: Preparando (entrada VS), quiz de batalha (placar ao vivo, cronômetro, oponente simulado),
// resultado (venceu/perdeu/empate/aguardando), revisão das questões e os modais de regras e revanche.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, BookOpen, Check, CircleHelp, Clock, Flag, Hourglass, MoreHorizontal, RotateCcw, Volume2, X, ZoomIn } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Questao } from '../../quiz/tipos'
import { useSquad, useTelaCheia } from '../../nucleo/estado'
import { Botao, Confete, Modal, arte, cx, mmss, useConfete, useTeclasAlternativas } from '../../nucleo/ui'
import { Avatar, BtVoltar, Folha, Hex, Rodape, useEu } from './comum'
import { COLEGAS, DISC, DISC_REAIS, NACAO, colega, hash, personagem, type DiscId, type Nacao } from './dados'
import { BONUS_PERFEITO, PONTOS_ACERTO, PREMIO, pontosPartida, type DiscReal, type Partida } from './estado'

export type Cenario = 'nave' | 'estadio' | 'misterio'
type Multipla = Extract<Questao, { tipo: 'multipla' }>
const LETRA = (i: number) => 'ABCDEFGH'[i]

/* ------------------------------------------------------------------ voz (leitura da questão) */
function falar(texto: string) {
  try {
    const s = window.speechSynthesis
    if (!s) return
    s.cancel()
    const u = new SpeechSynthesisUtterance(texto)
    u.lang = 'pt-BR'
    u.rate = 1
    s.speak(u)
  } catch {
    /* navegador sem voz */
  }
}
const calar = () => {
  try {
    window.speechSynthesis?.cancel()
  } catch {
    /* sem voz */
  }
}

/* ------------------------------------------------------------------ cenário de fundo */
export function Cena({ cenario, nacao, desfoque, children, className }: { cenario: Cenario; nacao: Nacao; desfoque?: boolean; children?: ReactNode; className?: string }) {
  const fundo = cenario === 'estadio' ? 'campeonato/fundo-estadio' : cenario === 'misterio' ? 'batalhas/fundo-arena-misterio' : NACAO[nacao].fundo
  return (
    <div className={cx('bt-cena', `bt-cena--${cenario}`, desfoque && 'bt-cena--desfoque', className)}>
      <img className="bt-cena__fundo" src={arte(fundo)} alt="" />
      {cenario === 'nave' && <img className="bt-cena__moldura" src={arte('batalhas/moldura-janela-nave')} alt="" />}
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ Preparando (entrada VS) */
export function Preparando({
  cenario,
  op,
  disc,
  pronta,
  aoVoltar,
  aoIniciar,
}: {
  cenario: Cenario
  op: string
  disc: DiscId
  pronta?: boolean
  aoVoltar: () => void
  aoIniciar: (op: string, disc: DiscReal) => void
}) {
  const eu = useEu()
  // sorteios estáveis enquanto a tela estiver aberta
  const [semente] = useState(() => String(Date.now()))
  const opFinal = useMemo(() => {
    if (op !== 'surpresa') return op
    const ops = COLEGAS.filter((x) => x.turma === '6º ano A')
    return ops[hash(semente + 'op') % ops.length].id
  }, [op, semente])
  const discFinal = useMemo<DiscReal>(() => (disc === 'surpresa' ? (DISC_REAIS[hash(semente + 'd') % DISC_REAIS.length].id as DiscReal) : (disc as DiscReal)), [disc, semente])
  const [fase, setFase] = useState<'vs' | 'preparando' | 'pronta'>(pronta ? 'pronta' : 'vs')
  const [giro, setGiro] = useState(0)
  const [contagem, setContagem] = useState<number | null>(null)

  useEffect(() => {
    if (pronta) return
    const t1 = window.setTimeout(() => setFase('preparando'), 1300)
    const t2 = window.setTimeout(() => setFase('pronta'), 3100)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [pronta])
  // roleta de disciplinas/nomes enquanto prepara
  useEffect(() => {
    if (fase !== 'preparando') return
    const t = window.setInterval(() => setGiro((g) => g + 1), 120)
    return () => window.clearInterval(t)
  }, [fase])
  // 3, 2, 1… valendo!
  useEffect(() => {
    if (contagem === null) return
    if (contagem === 0) {
      const t = window.setTimeout(() => aoIniciar(opFinal, discFinal), 650)
      return () => window.clearTimeout(t)
    }
    const t = window.setTimeout(() => setContagem((c) => (c === null ? null : c - 1)), 650)
    return () => window.clearTimeout(t)
  }, [contagem, aoIniciar, opFinal, discFinal])

  const x = colega(opFinal)
  const mis = opFinal === 'misterio'
  const revelado = fase === 'pronta'
  const discGiro = disc === 'surpresa' ? DISC_REAIS[giro % DISC_REAIS.length].id : discFinal
  const nomeOp = op === 'surpresa' && !revelado ? (fase === 'vs' ? '???' : COLEGAS[giro % COLEGAS.length].nome) : x.nome
  const opArte = mis ? 'batalhas/misterio-corpo' : personagem(x.nacao, 'punho')

  return (
    <div className="bt-fluxo">
      <Cena cenario={cenario} nacao={eu.nacao} className="bt-prep">
        <motion.div className="bt-prep__placa bt-prep__placa--eu" initial={{ x: -80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', damping: 18, delay: 0.1 }}>
          <span className="bt-prep__rot bt-prep__rot--eu">
            <img src={arte(NACAO[eu.nacao].emblema)} alt="" /> Você
          </span>
          <b>{eu.nome}</b>
        </motion.div>
        <motion.div className="bt-prep__placa bt-prep__placa--op" initial={{ x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', damping: 18, delay: 0.1 }}>
          <span className="bt-prep__rot bt-prep__rot--op">
            Oponente <img src={arte(mis ? 'batalhas/icone-misterio' : op === 'surpresa' && !revelado ? 'batalhas/oponente-surpresa' : NACAO[x.nacao].emblema)} alt="" />
          </span>
          <b>{nomeOp}</b>
        </motion.div>

        <div className="bt-prep__centro" aria-live="polite">
          <AnimatePresence mode="wait">
            {fase === 'vs' && (
              <motion.div key="vs" className="bt-prep__vs" initial={{ scale: 3.2, opacity: 0, rotate: -12 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ type: 'spring', damping: 11, stiffness: 180, delay: 0.35 }}>
                VS
              </motion.div>
            )}
            {fase === 'preparando' && (
              <motion.div key="prep" className="bt-prep__info" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                {disc === 'surpresa' ? <Hex disc={discGiro} t={84} /> : <img className="bt-prep__espadas" src={arte('batalhas/icone-espadas-vs')} alt="" />}
                <b>Preparando sua batalha</b>
              </motion.div>
            )}
            {fase === 'pronta' && (
              <motion.div key="pronta" className="bt-prep__info" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', damping: 12 }}>
                <Hex disc={discFinal} t={84} />
                <b>{DISC[discFinal].nome}</b>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {fase === 'vs' && <motion.span className="bt-prep__flash" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.9, 0] }} transition={{ delay: 0.5, duration: 0.6 }} />}

        <motion.img className="bt-prep__pers bt-prep__pers--eu" src={arte(personagem(eu.nacao, 'punho'))} alt="" initial={{ x: '-60%', opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', damping: 16, delay: 0.15 }} />
        <motion.img
          className={cx('bt-prep__pers bt-prep__pers--op', op === 'surpresa' && !revelado && 'bt-prep__pers--sombra')}
          src={arte(opArte)}
          alt=""
          initial={{ x: '60%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: 'spring', damping: 16, delay: 0.15 }}
        />

        <AnimatePresence>
          {contagem !== null && (
            <motion.div className="bt-prep__contagem" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.b key={contagem} initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 12 }}>
                {contagem === 0 ? 'Valendo!' : contagem}
              </motion.b>
            </motion.div>
          )}
        </AnimatePresence>
      </Cena>
      <Rodape>
        <BtVoltar onClick={aoVoltar} />
        <Botao icFim={<ArrowRight />} disabled={!revelado || contagem !== null} onClick={() => setContagem(3)}>
          Iniciar batalha
        </Botao>
      </Rodape>
    </div>
  )
}

/* ------------------------------------------------------------------ cabeçalho do quiz e da revisão */
function CabQuiz({ i, total, cores, aoSair, extra, tempo }: { i: number; total: number; cores: ('ok' | 'erro' | 'atual' | 'feito' | '')[]; aoSair: () => void; extra?: ReactNode; tempo?: number }) {
  const { abrirPainel, aviso } = useSquad()
  return (
    <header className="bt-qcab">
      <div className="bt-qcab__tit">
        <b>
          Questão {i + 1} de {total}
        </b>
        {tempo !== undefined && (
          <span className="bt-crono" aria-label="Tempo de batalha">
            <Clock /> {mmss(tempo)}
          </span>
        )}
      </div>
      <div className="bt-qcab__linha">
        <button type="button" className="bt-qbt" aria-label="Sair" onClick={aoSair}>
          <ArrowLeft />
        </button>
        <div className="bt-segs" aria-hidden>
          {cores.map((c, k) => (
            <i key={k} className={cx(c && `bt-segs--${c}`)} />
          ))}
        </div>
        <button type="button" className="bt-qbt" aria-label="Falar com o Edu" onClick={() => abrirPainel('edu')}>
          <img src={arte('comum/sidebar/bot.svg')} alt="" />
        </button>
        <button type="button" className="bt-qbt bt-some-cel" aria-label="Reportar questão" onClick={() => aviso('ok', 'Obrigado por avisar!', 'Nossa equipe vai revisar esta questão.')}>
          <Flag />
        </button>
        {extra}
      </div>
    </header>
  )
}

function Enunciado({ q, aoZoom }: { q: Multipla; aoZoom: () => void }) {
  return (
    <div className="bt-enun">
      <button type="button" className="bt-audio" aria-label="Ouvir a questão" onClick={() => falar([q.apoio, q.enunciado, ...q.alternativas.map((a, i) => `${LETRA(i)}: ${a.texto}`)].filter(Boolean).join('. '))}>
        <Volume2 />
      </button>
      {q.apoio && <p className="bt-enun__apoio">{q.apoio}</p>}
      {q.img && (
        <figure className="bt-enun__fig">
          <div className="bt-enun__img">
            <img src={arte(q.img)} alt="" />
            <button type="button" aria-label="Ampliar imagem" onClick={aoZoom}>
              <ZoomIn />
            </button>
          </div>
          {q.fonte && <figcaption>{q.fonte}</figcaption>}
        </figure>
      )}
      <p className="bt-enun__txt">{q.enunciado}</p>
    </div>
  )
}

function Zoom({ img, onFechar }: { img: string | null; onFechar: () => void }) {
  return (
    <Modal aberto={!!img} onFechar={onFechar} tam="xl" rotulo="Imagem ampliada">
      {img && <img src={arte(img)} alt="" style={{ width: '100%', borderRadius: 12 }} />}
    </Modal>
  )
}

/* ------------------------------------------------------------------ quiz de batalha */
export type ModoOponente = 'aovivo' | 'jogou' | 'depois'

export function QuizBatalha({
  partida,
  modoOp,
  sairTexto,
  sairAberto,
  aoSair,
  aoTerminar,
}: {
  partida: Partida
  modoOp: ModoOponente
  sairTexto: string
  sairAberto?: boolean
  aoSair: (respostas: string[], tempo: number) => void
  aoTerminar: (respostas: string[], tempo: number) => void
}) {
  useTelaCheia()
  const { aviso } = useSquad()
  const eu = useEu()
  const op = colega(partida.op)
  const mis = partida.op === 'misterio'
  const qs = partida.questoes as Multipla[]
  const [respostas, setRespostas] = useState<string[]>(partida.respostas)
  const [i, setI] = useState(Math.min(partida.respostas.length, qs.length - 1))
  const [escolha, setEscolha] = useState<string | null>(null)
  const [respondida, setRespondida] = useState(false)
  const [tempo, setTempo] = useState(partida.tempo)
  const [sair, setSair] = useState(false)
  useEffect(() => {
    if (sairAberto) setSair(true)
  }, [sairAberto])
  const [menu, setMenu] = useState(false)
  // teclas A–D marcam a alternativa
  useTeclasAlternativas(qs[i]?.alternativas.length ?? 0, (k) => setEscolha(qs[i].alternativas[k].id), !respondida && !sair && !menu)
  const [zoom, setZoom] = useState<string | null>(null)
  const [opProg, setOpProg] = useState(modoOp === 'jogou' ? qs.length : 0)
  const [ganhou, setGanhou] = useState(0)
  const rolagem = useRef<HTMLDivElement>(null)
  const q = qs[i]
  const acertos = respostas.reduce((n, r, k) => n + (qs[k]?.correta === r ? 1 : 0), 0)

  // cronômetro da batalha
  useEffect(() => {
    if (sair) return
    const t = window.setInterval(() => setTempo((s) => s + 1), 1000)
    return () => window.clearInterval(t)
  }, [sair])
  // o oponente "respondendo" ao vivo (Solo: o Mistério joga junto)
  useEffect(() => {
    if (modoOp !== 'aovivo' || opProg >= qs.length || sair) return
    const t = window.setTimeout(() => setOpProg((n) => Math.min(qs.length, n + 1)), 4200 + (hash(partida.id + opProg) % 3500))
    return () => window.clearTimeout(t)
  }, [modoOp, opProg, qs.length, partida.id, sair])
  useEffect(() => () => calar(), [])

  if (!q) return null
  const certa = respondida && escolha === q.correta
  const ultima = i === qs.length - 1

  const responder = () => {
    if (!escolha) return
    const n = [...respostas]
    n[i] = escolha
    setRespostas(n)
    setRespondida(true)
    if (escolha === q.correta) setGanhou((g) => g + 1)
  }
  const proxima = () => {
    calar()
    if (ultima) {
      aoTerminar(respostas, tempo)
      return
    }
    setI(i + 1)
    setEscolha(null)
    setRespondida(false)
    rolagem.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const acertarRestantes = (certo: boolean) => {
    setMenu(false)
    const n = qs.map((qq, k) => respostas[k] ?? (certo ? qq.correta : (qq.alternativas.find((a) => a.id !== qq.correta)?.id ?? 'a')))
    aoTerminar(n, tempo + 40)
  }

  const cores = qs.map((_, k) => (k < i || (k === i && respondida) ? 'feito' : k === i ? 'atual' : '')) as ('feito' | 'atual' | '')[]
  const statusOp = modoOp === 'aovivo' ? (opProg >= qs.length ? `${op.nome} terminou!` : `${mis ? 'O Mistério' : op.nome} está na questão ${opProg + 1}…`) : modoOp === 'jogou' ? 'Já respondeu · placar no fim' : 'Joga depois de você (até 24 h)'

  return (
    <div className="bt-quiz">
      <CabQuiz
        i={i}
        total={qs.length}
        cores={cores}
        tempo={tempo}
        aoSair={() => setSair(true)}
        extra={
          <div className="bt-qmenu">
            <button type="button" className="bt-qbt" aria-label="Mais opções" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
              <MoreHorizontal />
            </button>
            <AnimatePresence>
              {menu && (
                <motion.div className="bt-qmenu__lista" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(false)
                      falar([q.apoio, q.enunciado].filter(Boolean).join('. '))
                    }}
                  >
                    <Volume2 /> Ouvir a questão
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenu(false)
                      aviso('ok', 'Obrigado por avisar!', 'Nossa equipe vai revisar esta questão.')
                    }}
                  >
                    <Flag /> Reportar problema
                  </button>
                  <span className="bt-qmenu__sep">Protótipo</span>
                  <button type="button" onClick={() => acertarRestantes(true)}>
                    <Check /> Acertar as restantes
                  </button>
                  <button type="button" onClick={() => acertarRestantes(false)}>
                    <X /> Errar as restantes
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        }
      />

      {/* placar ao vivo */}
      <div className="bt-placar">
        <Avatar nacao={eu.nacao} t={40} />
        <div className="bt-placar__caixa">
          <b>{eu.nome}</b>
          <motion.span key={acertos} className="bt-placar__pts" initial={{ scale: ganhou ? 1.5 : 1 }} animate={{ scale: 1 }}>
            {acertos * PONTOS_ACERTO} pts
          </motion.span>
        </div>
        <span className="bt-placar__vs">VS</span>
        <div className="bt-placar__caixa bt-placar__caixa--op">
          <span className="bt-placar__pts bt-placar__pts--oculto" title="O placar do oponente aparece no fim">
            –
          </span>
          <b>{op.nome}</b>
          <span className="bt-placar__status">
            {modoOp === 'aovivo' && opProg < qs.length && (
              <span className="bt-digitando" aria-hidden>
                <i />
                <i />
                <i />
              </span>
            )}
            {modoOp === 'depois' && <Hourglass />}
            {statusOp}
          </span>
          {modoOp !== 'depois' && (
            <span className="bt-placar__prog" aria-hidden>
              {qs.map((_, k) => (
                <i key={k} className={cx(k < opProg && 'on')} />
              ))}
            </span>
          )}
        </div>
        <Avatar nacao={op.nacao} misterio={mis} t={40} />
      </div>

      <div className="bt-quiz__corpo" ref={rolagem}>
        <AnimatePresence mode="wait">
          <motion.div key={q.id} className="bt-quiz__col" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.22 }}>
            <Enunciado q={q} aoZoom={() => setZoom(q.img ?? null)} />
            <div className="bt-alts" role="radiogroup" aria-label="Alternativas">
              {q.alternativas.map((a, k) => {
                const est = respondida ? (a.id === q.correta ? 'certa' : a.id === escolha ? 'errada' : 'apagada') : escolha === a.id ? 'sel' : ''
                return (
                  <motion.button
                    key={a.id}
                    type="button"
                    role="radio"
                    aria-checked={escolha === a.id}
                    disabled={respondida}
                    className={cx('bt-alt', est && `bt-alt--${est}`)}
                    onClick={() => setEscolha(a.id)}
                    animate={est === 'errada' ? { x: [0, -8, 8, -5, 5, 0] } : est === 'certa' ? { scale: [1, 1.03, 1] } : {}}
                    transition={{ duration: 0.4 }}
                  >
                    <span className="bt-alt__l">{LETRA(k)}</span>
                    <span>{a.texto}</span>
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className={cx('bt-qrod', respondida && (certa ? 'bt-qrod--ok' : 'bt-qrod--erro'))}>
        <AnimatePresence mode="wait">
          {respondida ? (
            <motion.div key="fb" className="bt-qrod__fb" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <span className="bt-qrod__ic">{certa ? <Check /> : <X />}</span>
              <b>{certa ? 'Resposta certa! 🎉' : 'Não foi dessa vez'}</b>
              {certa && <small>+{PONTOS_ACERTO} pts</small>}
            </motion.div>
          ) : (
            <span key="vazio" />
          )}
        </AnimatePresence>
        {respondida ? (
          <Botao v={certa ? 'verde' : 'perigo'} icFim={<ArrowRight />} onClick={proxima}>
            {ultima ? 'Ver resultado' : 'Próxima'}
          </Botao>
        ) : (
          <Botao icFim={<ArrowRight />} disabled={!escolha} onClick={responder}>
            Responder
          </Botao>
        )}
      </footer>

      <Modal aberto={sair} onFechar={() => setSair(false)} centro rotulo="Sair da batalha?">
        <img className="bt-modal-arte" src={arte('batalhas/ilustra-sair-batalha')} alt="" />
        <h2 className="sq-h2">Sair da batalha?</h2>
        <p className="sq-sub">{sairTexto}</p>
        <div className="bt-modal-col">
          <Botao cheio onClick={() => setSair(false)}>
            Continuar
          </Botao>
          <Botao
            v="fantasma"
            cheio
            onClick={() => {
              calar()
              aoSair(respondida ? respostas : respostas.slice(0, i), tempo)
            }}
          >
            Sair
          </Botao>
        </div>
      </Modal>
      <Zoom img={zoom} onFechar={() => setZoom(null)} />
    </div>
  )
}

/* ------------------------------------------------------------------ resultado */
const TEXTOS = {
  vs: {
    venceu: ['Você venceu!', 'Batalha vencida! Seus pontos já foram somados.'],
    perdeu: ['Não foi dessa vez...', 'Revise as questões e volte mais forte!'],
    empate: ['Foi um empate!', 'Você e seu oponente se saíram igual. Que batalha!'],
    aguardando: ['Agora é a vez do oponente!', 'Fique de olho, o resultado sai quando ele terminar!'],
  },
  solo: {
    venceu: ['Parabéns, você derrotou o Mistério!', 'Você provou que sabe mais do que o Mistério esperava!'],
    perdeu: ['O Mistério venceu... por enquanto!', 'Revise as questões e volte mais preparado. Cada tentativa te deixa mais perto de vencê-lo!'],
    empate: ['Foi um empate!', 'Você e o Mistério se saíram igual.'],
    aguardando: ['Agora é a vez do oponente!', 'Fique de olho, o resultado sai quando ele terminar!'],
  },
}

function ImagemResultado({ p, cenario }: { p: Partida; cenario: Cenario }) {
  const eu = useEu()
  const op = colega(p.op)
  const mis = p.op === 'misterio'
  const fundo = mis ? 'batalhas/fundo-arena-misterio' : p.res === 'aguardando' ? NACAO[op.nacao].fundo : cenario === 'estadio' ? 'campeonato/fundo-estadio' : NACAO[eu.nacao].fundo
  const figs: string[] =
    p.res === 'aguardando' ? [personagem(op.nacao)] : p.res === 'empate' ? [personagem(eu.nacao, 'punho'), mis ? 'batalhas/misterio-corpo' : personagem(op.nacao, 'punho')] : p.res === 'perdeu' ? [mis ? 'batalhas/misterio-provocando' : personagem(eu.nacao, 'derrota')] : [personagem(eu.nacao, 'vitoria')]
  return (
    <motion.div className={cx('bt-resimg', p.res === 'empate' && 'bt-resimg--largo')} style={{ backgroundImage: `url(${arte(fundo)})` }} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 13 }}>
      {figs.map((f, k) => (
        <motion.img
          key={f + k}
          src={arte(f)}
          alt=""
          className={cx(p.res === 'perdeu' && !mis && 'bt-resimg--triste')}
          initial={{ y: 40 }}
          animate={p.res === 'venceu' ? { y: [40, -6, 0, -4, 0] } : p.res === 'perdeu' && !mis ? { y: [40, 0, 6], rotate: [0, 0, -4] } : p.res === 'aguardando' ? { y: [40, 0, -3, 0] } : { y: 0 }}
          transition={{ duration: p.res === 'venceu' ? 1.1 : 0.7, delay: 0.15 + k * 0.1, repeat: p.res === 'aguardando' ? Infinity : 0, repeatDelay: 0.6 }}
        />
      ))}
    </motion.div>
  )
}

export function Resultado({
  partida,
  cenario,
  rotVoltar,
  aoVoltar,
  aoRevanche,
  aoRevisar,
  aoResolver,
  modalInicial,
}: {
  partida: Partida
  cenario: Cenario
  rotVoltar: string
  aoVoltar: () => void
  aoRevanche: () => void
  aoRevisar: (i: number) => void
  aoResolver?: (p: Partida) => Partida
  modalInicial?: 'regras' | 'revanche' | 'revisar'
}) {
  useTelaCheia()
  const eu = useEu()
  const [p, setP] = useState(partida)
  const [modal, setModal] = useState<'regras' | 'revanche' | 'revisar' | null>(null)
  useEffect(() => {
    if (modalInicial) setModal(modalInicial)
  }, [modalInicial])
  const [confete, soltar] = useConfete(3600)
  const [falta, setFalta] = useState(() => Math.max(0, Math.ceil(((partida.resolveEm ?? Date.now()) - Date.now()) / 1000)))
  const solo = p.modo === 'solo'
  const op = colega(p.op)
  const [tit, sub] = TEXTOS[solo ? 'solo' : 'vs'][p.res]
  const total = p.questoes.length
  const pct = Math.round((p.meus / total) * 100)
  const premio = p.res === 'aguardando' ? null : pontosPartida({ ...p, res: p.res })

  useEffect(() => setP(partida), [partida])
  useEffect(() => {
    if (p.res === 'venceu') soltar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.res])
  // "aguardando": o oponente termina a vez sozinho depois de alguns segundos
  useEffect(() => {
    if (p.res !== 'aguardando' || !aoResolver) return
    if (falta <= 0) {
      setP(aoResolver(p))
      return
    }
    const t = window.setTimeout(() => setFalta((f) => f - 1), 1000)
    return () => window.clearTimeout(t)
  }, [p, falta, aoResolver])

  return (
    <div className="bt-res">
      <Cena cenario={cenario} nacao={p.res === 'aguardando' ? op.nacao : eu.nacao} desfoque={cenario !== 'nave'} className={cx('bt-res__cena', `bt-res--${p.res}`)}>
        {p.res === 'perdeu' && <motion.span className="bt-res__vinheta" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.7, 0.35] }} transition={{ duration: 1.2 }} />}
        <AnimatePresence mode="wait">
          <motion.div key={p.res} className="bt-res__miolo" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <ImagemResultado p={p} cenario={cenario} />
            <motion.h1 className="bt-res__tit" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.25, type: 'spring', damping: 12 }}>
              {tit}
            </motion.h1>
            <p className="bt-res__sub">{sub}</p>

            <motion.div className="bt-res__placar" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
              <Avatar nacao={eu.nacao} t={30} />
              <span>Você</span>
              <b>{p.meus}</b>
              <i>×</i>
              <b>{p.deles ?? '?'}</b>
              <span>{solo ? 'Mistério' : op.nome.split(' ')[0]}</span>
              <Avatar nacao={op.nacao} misterio={p.op === 'misterio'} t={30} />
            </motion.div>

            <div className="bt-res__cards">
              {[
                <>
                  <img src={arte('batalhas/icone-topico')} alt="" />
                  <b>Tópico</b>
                  <p>{p.questoes[0]?.topico ?? DISC[p.disc].topico}</p>
                </>,
                <>
                  <img src={arte('batalhas/icone-questoes')} alt="" />
                  <b>Questões</b>
                  <span className="bt-res__nums">
                    <i className="ok">
                      <Check />
                    </i>
                    {p.meus}
                    <i className="erro">
                      <X />
                    </i>
                    {total - p.meus}
                  </span>
                  <p>Você acertou {pct}% das questões</p>
                </>,
                <>
                  <img src={arte('comum/sidebar/gem.svg')} alt="" />
                  <b>Pontuação</b>
                  {premio ? (
                    <>
                      <span className="bt-res__pts">{premio.total ? `+${premio.total} pts` : '0 pts'}</span>
                      <p>
                        {[`${premio.acertos} dos acertos`, premio.bonus && `${premio.bonus} de bônus`, premio.resultado && `${premio.resultado} ${p.res === 'venceu' ? 'da vitória' : 'do empate'}`].filter(Boolean).join(' + ')}
                      </p>
                    </>
                  ) : (
                    <>
                      <span className="bt-res__pts">
                        <Hourglass className="bt-gira" /> 24 h
                      </span>
                      <p>Seus pontos chegam quando {op.nome.split(' ')[0]} terminar</p>
                    </>
                  )}
                </>,
              ].map((conteudo, k) => (
                <motion.div key={k} className="bt-res__card" initial={{ opacity: 0, y: 30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.4 + k * 0.12, type: 'spring', damping: 14 }}>
                  {conteudo}
                </motion.div>
              ))}
            </div>

            {p.res === 'perdeu' && (
              <Botao t="p" ic={<RotateCcw />} className="bt-res__revanche" onClick={() => setModal('revanche')}>
                Pedir revanche
              </Botao>
            )}
            {p.res === 'aguardando' && aoResolver && (
              <div className="bt-res__espera">
                <span>
                  <Hourglass className="bt-gira" /> {op.nome} tem até 24 h para jogar. Simulação: resultado em {falta}s.
                </span>
                <button type="button" onClick={() => setP(aoResolver(p))}>
                  Simular fim da vez do oponente
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {!solo && (
          <div className="bt-res__regras">
            <span>Conheça as regras da Batalha VS</span>
            <button type="button" aria-label="Regras da Batalha VS" onClick={() => setModal('regras')}>
              <CircleHelp />
            </button>
          </div>
        )}
      </Cena>
      <Rodape solto esquerda={<Botao v="neutro" ic={<BookOpen />} onClick={() => setModal('revisar')}>Revisar questões</Botao>}>
        <Botao icFim={<ArrowRight />} onClick={aoVoltar}>
          {rotVoltar}
        </Botao>
      </Rodape>

      <Confete ativo={confete} n={90} />
      <ModalRegras aberto={modal === 'regras'} onFechar={() => setModal(null)} />
      <ModalRevanche aberto={modal === 'revanche'} solo={solo} onFechar={() => setModal(null)} onSim={aoRevanche} />
      <FolhaRevisar aberta={modal === 'revisar'} partida={p} onFechar={() => setModal(null)} aoRevisar={aoRevisar} />
    </div>
  )
}

/* ------------------------------------------------------------------ modais */
export function ModalRegras({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  return (
    <Modal aberto={aberto} onFechar={onFechar} centro rotulo="Como funciona a Batalha VS">
      <h2 className="sq-h3">Como funciona a Batalha VS</h2>
      <p className="sq-sub bt-regras-txt">Depois que você terminar, seu oponente tem até 24 horas para jogar. Se ele não jogar, a vitória é automaticamente sua!</p>
      <p className="sq-sub bt-regras-txt">Seus pontos chegam assim que o resultado sair (em até 24 horas). Se perder, não tem problema, é só duelar de novo!</p>
      <ul className="bt-regras-lista">
        <li>
          <b>Cada acerto:</b> +{PONTOS_ACERTO} pts, e acertando todas, +{BONUS_PERFEITO} de bônus
        </li>
        <li>
          <b>Vitória:</b> +{PREMIO.venceu.pontos} pts extras
        </li>
        <li>
          <b>Empate:</b> metade do extra da vitória (+{PREMIO.empate.pontos} pts)
        </li>
        <li>
          <b>Estrelas da Liga:</b> não vêm das batalhas, só das missões da Liga
        </li>
        <li>
          <b>W.O.:</b> a vitória é sua, mas não conta para o ranking
        </li>
      </ul>
      <Botao cheio onClick={onFechar}>
        Fechar
      </Botao>
    </Modal>
  )
}

export function ModalRevanche({ aberto, solo, onFechar, onSim }: { aberto: boolean; solo?: boolean; onFechar: () => void; onSim: () => void }) {
  const eu = useEu()
  const [recusou, setRecusou] = useState(false)
  useEffect(() => {
    if (aberto) setRecusou(false)
  }, [aberto])
  const img = solo ? 'batalhas/misterio-provocando' : personagem(eu.nacao, 'vitoria')
  const fundo = solo ? 'batalhas/fundo-arena-misterio' : NACAO[eu.nacao].fundo
  return (
    <Modal aberto={aberto} onFechar={onFechar} centro rotulo="Revanche">
      <div className="bt-modal-img" style={{ backgroundImage: `url(${arte(fundo)})` }}>
        <motion.img src={arte(img)} alt="" initial={{ y: 30 }} animate={{ y: 0 }} transition={{ type: 'spring', damping: 12 }} />
      </div>
      {solo && recusou ? (
        <>
          <h2 className="sq-h3">Achou que seria fácil me vencer?</h2>
          <p className="sq-sub">Estarei esperando pela sua próxima tentativa!</p>
          <Botao cheio onClick={onFechar}>
            Fechar
          </Botao>
        </>
      ) : (
        <>
          <h2 className="sq-h3">{solo ? 'Achou que seria fácil?' : 'Pronto para tentar de novo?'}</h2>
          <p className="sq-sub">{solo ? 'Aceito seu desafio! A revanche será na mesma disciplina. Mostre o que você aprendeu.' : 'Mesma disciplina, nova chance. Topa?'}</p>
          <div className="bt-modal-col">
            <Botao cheio onClick={onSim}>
              {solo ? 'Batalhar de novo' : 'Batalhar'}
            </Botao>
            <Botao v="fantasma" cheio onClick={() => (solo ? setRecusou(true) : onFechar())}>
              Agora não
            </Botao>
          </div>
        </>
      )}
    </Modal>
  )
}

export function FolhaRevisar({ aberta, partida, onFechar, aoRevisar }: { aberta: boolean; partida: Partida; onFechar: () => void; aoRevisar: (i: number) => void }) {
  const qs = partida.questoes as Multipla[]
  return (
    <Folha aberta={aberta} onFechar={onFechar} titulo="Revise suas questões" sub="Clique em uma questão para ver a solução.">
      <div className="bt-revlista">
        {qs.map((q, i) => {
          const ok = partida.respostas[i] === q.correta
          return (
            <button key={q.id} type="button" className="bt-revitem" onClick={() => aoRevisar(i)}>
              <span className={cx('bt-revitem__ic', ok ? 'ok' : 'erro')}>{ok ? <Check /> : <X />}</span>
              <b>Questão {i + 1}</b>
              <span className={cx('bt-tag', ok ? 'bt-tag--ok' : 'bt-tag--erro')}>{ok ? 'Acertou' : 'Errou'}</span>
              <ArrowRight className="bt-linha__seta" />
            </button>
          )
        })}
      </div>
    </Folha>
  )
}

/* ------------------------------------------------------------------ revisar uma questão */
export function RevisarQuestao({ partida, i: inicial, solucaoAberta, aoVoltar }: { partida: Partida; i: number; solucaoAberta?: boolean; aoVoltar: () => void }) {
  useTelaCheia()
  const { abrirPainel } = useSquad()
  const qs = partida.questoes as Multipla[]
  const [i, setI] = useState(Math.max(0, Math.min(qs.length - 1, inicial)))
  const [sol, setSol] = useState(!!solucaoAberta)
  const [zoom, setZoom] = useState<string | null>(null)
  const q = qs[i]
  useEffect(() => () => calar(), [])
  if (!q) return null
  const resp = partida.respostas[i]
  const ok = resp === q.correta
  const corretaIdx = q.alternativas.findIndex((a) => a.id === q.correta)
  const cores = qs.map((qq, k) => (partida.respostas[k] === qq.correta ? 'ok' : 'erro')) as ('ok' | 'erro')[]
  const faixa = (
    <div className={cx('bt-qrod__fb', ok ? 'bt-fb-ok' : 'bt-fb-erro')}>
      <span className="bt-qrod__ic">{ok ? <Check /> : <X />}</span>
      <b>{ok ? 'Acertou! 🎉' : 'Quase! Alternativa errada.'}</b>
      {ok && <small>+{PONTOS_ACERTO} pontos</small>}
    </div>
  )
  return (
    <div className="bt-quiz bt-quiz--revisao">
      <CabQuiz i={i} total={qs.length} cores={cores.map((c, k) => (k === i ? c : c === 'ok' ? 'feito' : 'erro')) as ('ok' | 'erro' | 'feito')[]} aoSair={aoVoltar} />
      <nav className="bt-revnav" aria-label="Questões">
        {qs.map((qq, k) => (
          <button key={qq.id} type="button" aria-current={k === i} className={cx(k === i && 'on', cores[k])} onClick={() => setI(k)}>
            {k + 1}
          </button>
        ))}
      </nav>
      <div className="bt-quiz__corpo">
        <AnimatePresence mode="wait">
          <motion.div key={q.id} className="bt-quiz__col" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <Enunciado q={q} aoZoom={() => setZoom(q.img ?? null)} />
            <div className="bt-alts">
              {q.alternativas.map((a, k) => {
                const est = a.id === q.correta ? 'certa' : a.id === resp ? 'errada' : 'apagada'
                return (
                  <div key={a.id} className={cx('bt-alt', `bt-alt--${est}`)}>
                    <span className="bt-alt__l">{LETRA(k)}</span>
                    <span>{a.texto}</span>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <footer className={cx('bt-qrod', ok ? 'bt-qrod--ok' : 'bt-qrod--erro')}>
        {faixa}
        <div className="bt-qrod__bts">
          <Botao v="neutro" onClick={() => setSol(true)}>
            Ver solução
          </Botao>
          <Botao v={ok ? 'verde' : 'perigo'} icFim={<ArrowRight />} onClick={aoVoltar}>
            Voltar
          </Botao>
        </div>
      </footer>
      <Folha
        aberta={sol}
        onFechar={() => setSol(false)}
        rodape={
          <div className={cx('bt-solrod', ok ? 'bt-fb-ok' : 'bt-fb-erro')}>
            {faixa}
            <Botao
              v="neutro"
              onClick={() => {
                setSol(false)
                abrirPainel('edu')
              }}
              icFim={<img src={arte('comum/sidebar/bot.svg')} alt="" style={{ width: 20, height: 20 }} />}
            >
              Explique melhor
            </Botao>
          </div>
        }
      >
        <div className="bt-sol">
          <button type="button" className="bt-audio" aria-label="Ouvir a solução" onClick={() => falar(`Alternativa correta: ${LETRA(corretaIdx)}. ${q.solucao ?? ''}`)}>
            <Volume2 />
          </button>
          <h2 className="sq-h3">Solução</h2>
          <p className="bt-sol__alt">
            Alternativa correta: <b>{LETRA(corretaIdx)})</b> {q.alternativas[corretaIdx]?.texto}
          </p>
          <p className="bt-sol__txt">{q.solucao}</p>
        </div>
      </Folha>
      <Zoom img={zoom} onFechar={() => setZoom(null)} />
    </div>
  )
}

/** estilos com cor de disciplina */
export const corDisc = (d: DiscId) => ({ '--c': DISC[d].cor }) as CSSProperties
