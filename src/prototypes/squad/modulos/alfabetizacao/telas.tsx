// Planeta Alfa · telas: Planetas/Atlas (entrada), diálogo de apresentação e trilha de missões.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Globe, Info, Lock, Volume2 } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Botao, Confirmar, Modal, arte, cx } from '../../nucleo/ui'
import { Imersiva, ModalConclusao, Seguir, useAlfa } from './comum'
import { ESTADO_INICIAL, NIVEIS, PERSONAGENS, TOTAL_MISSOES, TOTAL_NIVEIS, niveisConcluidos } from './dados'
import { calar, falarKaraoke } from './som'

/* ================================================================== Planetas · Atlas */
export function Explorar({ recompensaAberta = false }: { recompensaAberta?: boolean }) {
  const { tela, ir, aviso } = useSquad()
  const [m, setM] = useAlfa()
  const [rec, setRec] = useState(recompensaAberta)
  const [revisitar, setRevisitar] = useState(false)
  const n = niveisConcluidos(m)
  const destacada = n > 0 || m.feitas.some((f) => f > 0)

  const explorar = () => {
    if (m.concluido) {
      setRevisitar(true)
      return
    }
    tela(m.vistos[m.nivel] ? 'trilha' : 'dialogo')
  }
  const outro = (lado: string) => {
    aviso('info', `Planeta ${lado}`, 'Os outros planetas da galáxia Atlas ficam em Planetas.')
    ir('planetas')
  }

  return (
    <div className="sq-pagina sq-pagina--larga alf-pagina">
      <section className="alf-atlas" style={{ backgroundImage: `url(${arte('planetas/galaxia-atlas-fundo')})` }}>
        <button type="button" className="alf-galaxia" onClick={() => ir('planetas')} aria-label="Trocar de galáxia">
          <span>Trocar de Galáxia</span>
          <i />
          <b>ATLAS</b>
          <ChevronDown />
        </button>
        <button type="button" className="alf-globo" onClick={() => ir('planetas')} aria-label="Ver todas as galáxias" title="Ver todas as galáxias">
          <Globe />
        </button>

        <div className="alf-atlas__cab">
          <h1>
            Planetas <Info aria-label="Sobre os planetas" />
          </h1>
          <p>Explore galáxias, descubra planetas e avance em novos desafios.</p>
        </div>

        <div className="alf-carrossel">
          <button type="button" className="alf-lado alf-lado--e" onClick={() => outro('Perierga')} aria-label="Planeta anterior: Perierga">
            <img src={arte('planetas/planeta-perierga')} alt="" />
          </button>
          <button type="button" className="alf-seta" onClick={() => outro('Perierga')} aria-label="Planeta anterior">
            <ArrowLeft />
          </button>
          <motion.img
            className="alf-planeta"
            src={arte('alfabetizacao/planeta-alfa')}
            alt="Planeta Alfa"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            onClick={explorar}
          />
          <button type="button" className="alf-seta" onClick={() => outro('Tecnologia')} aria-label="Próximo planeta">
            <ArrowRight />
          </button>
          <button type="button" className="alf-lado alf-lado--d" onClick={() => outro('Tecnologia')} aria-label="Próximo planeta: Tecnologia">
            <img src={arte('planetas/planeta-tecnologia')} alt="" />
          </button>
        </div>

        <div className="alf-atlas__pe">
          <h2>Planeta Alfa</h2>
          <div className={cx('alf-pprog', destacada && 'alf-pprog--dest')}>
            <i style={{ width: `${Math.max((n / TOTAL_NIVEIS) * 100, destacada ? 6 : 0)}%` }} />
            <span>
              {n} / {TOTAL_NIVEIS} níveis
            </span>
          </div>
          <Botao t="g" className="alf-explorar" onClick={explorar} icFim={<ArrowRight />}>
            {m.concluido ? 'Revisitar' : 'Explorar'}
          </Botao>
          <div className="alf-pag" aria-hidden>
            <i className="on" />
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>

        <button type="button" className={cx('alf-premio', m.recompensa && 'alf-premio--on')} onClick={() => setRec(true)}>
          <span className="alf-premio__img">
            <img src={arte('alfabetizacao/recompensa-armadura-dourada')} alt="" />
            {!m.recompensa && (
              <span className="alf-premio__cad">
                <Lock />
              </span>
            )}
          </span>
          <span className="alf-premio__txt">
            <small>Recompensa do planeta</small>
            <b>{m.recompensa ? 'Armadura Dourada' : 'Bloqueada'}</b>
          </span>
        </button>
      </section>

      <Modal aberto={rec} onFechar={() => setRec(false)} centro rotulo="Recompensa do Planeta Alfa">
        <div className={cx('alf-rec', !m.recompensa && 'alf-rec--bloq')}>
          <img src={arte('alfabetizacao/recompensa-armadura-dourada')} alt="Armadura Dourada" />
          {!m.recompensa && (
            <span className="alf-rec__cad">
              <Lock />
            </span>
          )}
        </div>
        {m.recompensa ? (
          <>
            <h2 className="sq-h2">Armadura Dourada liberada!</h2>
            <p className="sq-sub">Você concluiu o Planeta Alfa. A armadura já está no seu inventário de avatar.</p>
            <div className="sq-modal__acoes">
              <Botao v="neutro" onClick={() => setRec(false)}>
                Fechar
              </Botao>
              <Botao
                onClick={() => {
                  setRec(false)
                  ir('perfil', 'avatar')
                }}
              >
                Ver no avatar
              </Botao>
            </div>
          </>
        ) : (
          <>
            <h2 className="sq-h2">Essa recompensa está bloqueada</h2>
            <p className="sq-sub">
              Conclua os 5 níveis do Planeta Alfa para ganhar a <b>Armadura Dourada</b>. Você já completou {n} de {TOTAL_NIVEIS}.
            </p>
            <div className="sq-modal__acoes">
              <Botao
                onClick={() => {
                  setRec(false)
                  explorar()
                }}
                icFim={<ArrowRight />}
              >
                {m.feitas.some((f) => f > 0) ? 'Continuar' : 'Começar'}
              </Botao>
            </div>
          </>
        )}
      </Modal>

      <Confirmar
        aberto={revisitar}
        titulo="Jogar de novo o Planeta Alfa?"
        texto="Você volta ao Nível 1 e pode refazer todas as missões. A Armadura Dourada continua sua."
        arte="alfabetizacao/planeta-alfa"
        sim="Jogar de novo"
        nao="Agora não"
        onNao={() => setRevisitar(false)}
        onSim={() => {
          setRevisitar(false)
          setM((v) => {
            Object.assign(v, { ...ESTADO_INICIAL, iniciado: true, recompensa: v.recompensa, musica: v.musica, feitas: [0, 0, 0, 0, 0], vistos: [false, false, false, false, false] })
          })
          tela('dialogo')
        }}
      />
    </div>
  )
}

/* ================================================================== Diálogo */
export function Dialogo({ falaInicial = 0 }: { falaInicial?: number }) {
  const { tela } = useSquad()
  const [m, setM] = useAlfa()
  const nv = NIVEIS[m.nivel]
  const [fala, setFala] = useState(Math.min(Math.max(0, falaInicial), nv.falas.length - 1))
  const [marca, setMarca] = useState(-1)
  const [tocando, setTocando] = useState(false)
  const [quem, texto] = nv.falas[fala]
  const pers = PERSONAGENS[quem]
  const palavras = texto.split(' ')

  useEffect(() => () => calar(), [])

  const ouvir = () => {
    if (tocando) {
      calar()
      setTocando(false)
      setMarca(-1)
      return
    }
    setTocando(true)
    falarKaraoke(texto, setMarca, () => setTocando(false))
  }
  const seguir = () => {
    calar()
    setTocando(false)
    setMarca(-1)
    if (fala < nv.falas.length - 1) setFala(fala + 1)
    else {
      setM((v) => {
        v.vistos[v.nivel] = true
      })
      tela('trilha', { entrada: 'fade' })
    }
  }

  return (
    <Imersiva
      aoVoltar={() => tela('explorar')}
      centro={
        <div className="alf-dbarra" role="progressbar" aria-valuenow={fala + 1} aria-valuemin={0} aria-valuemax={nv.falas.length} aria-label="Progresso do diálogo">
          <i style={{ width: `${((fala + 1) / nv.falas.length) * 100}%` }} />
        </div>
      }
    >
      <motion.div className="alf-palco alf-dlg" style={{ backgroundImage: `url(${arte(nv.fundo)})` }} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
        <div className="alf-dlg__esq">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${m.nivel}-${fala}`}
              className="alf-dlg__col"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.25 }}
            >
              <div className="alf-quem">
                <span className={cx('alf-av', `alf-av--${quem}`)} style={{ backgroundImage: `url(${arte(pers.avatar)})` }} />
                <b>{pers.nome}</b>
              </div>
              <div className="alf-fala">
                <button type="button" className={cx('alf-som', tocando && 'alf-som--on')} onClick={ouvir} aria-label={tocando ? 'Parar a fala' : 'Ouvir a fala'} aria-pressed={tocando}>
                  <Volume2 />
                </button>
                <p aria-live="polite">
                  {palavras.map((p, i) => (
                    <span key={i}>
                      <span className={cx('alf-w', marca === i && 'alf-w--on')}>{p}</span>{' '}
                    </span>
                  ))}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
          <Seguir onClick={seguir} className="alf-dlg__seguir" rotulo={fala < nv.falas.length - 1 ? 'Próxima fala' : 'Ir para a trilha'} />
        </div>
        <div className="alf-dlg__dir">
          <AnimatePresence mode="wait">
            <motion.img
              key={`${m.nivel}-${quem}`}
              src={arte(pers.arte)}
              alt={pers.nome}
              initial={{ opacity: 0, x: 120 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 60 }}
              transition={{ type: 'spring', damping: 20, stiffness: 160 }}
            />
          </AnimatePresence>
        </div>
      </motion.div>
    </Imersiva>
  )
}

/* ================================================================== Trilha */
const CW = 336
const CX = 474
const pad = (n: number) => String(n).padStart(2, '0')

export function Trilha({ avancou, modalForcado, reportar, fade }: { avancou?: number; modalForcado?: boolean; reportar?: boolean; fade?: boolean }) {
  const { tela, ir, premiar, set, aviso } = useSquad()
  const [m, setM] = useAlfa()
  const nv = NIVEIS[m.nivel]
  const d = Math.min(m.feitas[m.nivel], TOTAL_MISSOES)
  const animar = avancou !== undefined && avancou === d - 1
  const [pos, setPos] = useState(animar ? d - 1 : d)
  const [voando, setVoando] = useState(false)
  const [modal, setModal] = useState<null | 'nivel' | 'planeta'>(modalForcado && d >= TOTAL_MISSOES ? (m.nivel === 4 ? 'planeta' : 'nivel') : null)
  const palco = useRef<HTMLDivElement>(null)
  const [esc, setEsc] = useState(1)

  useLayoutEffect(() => {
    const el = palco.current
    if (!el) return
    const medir = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      setEsc(Math.max(0.5, Math.min(1, h / 776, w < 600 ? 0.8 : w < 900 ? 0.92 : 1)))
    }
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!animar) {
      setPos(d)
      if (d >= TOTAL_MISSOES && !modal) {
        const t = window.setTimeout(() => setModal(m.nivel === 4 ? 'planeta' : 'nivel'), modalForcado ? 0 : 400)
        return () => window.clearTimeout(t)
      }
      return
    }
    setVoando(true)
    const t1 = window.setTimeout(() => setPos(d), 320)
    const t2 = window.setTimeout(() => setVoando(false), 820)
    const t3 = d >= TOTAL_MISSOES ? window.setTimeout(() => setModal(m.nivel === 4 ? 'planeta' : 'nivel'), 1000) : 0
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d, animar])

  const abrirMissao = () => {
    if (d >= TOTAL_MISSOES) {
      setModal(m.nivel === 4 ? 'planeta' : 'nivel')
      return
    }
    tela('missao')
  }

  const seguirModal = () => {
    if (modal === 'nivel') {
      const nivelFeito = m.nivel
      setM((v) => {
        v.nivel = Math.min(4, v.nivel + 1)
      })
      set((x) => {
        x.planetas.alfa = { nivel: nivelFeito + 1, total: TOTAL_NIVEIS }
      })
      premiar({ pontos: 50, estrelas: 1, motivo: `Nível ${nivelFeito + 1} do Planeta Alfa concluído` })
      setModal(null)
      tela('dialogo')
    } else if (modal === 'planeta') {
      const jaTinha = m.recompensa
      setM((v) => {
        v.concluido = true
        v.recompensa = true
      })
      set((x) => {
        x.planetas.alfa = { nivel: TOTAL_NIVEIS, total: TOTAL_NIVEIS }
      })
      setModal(null)
      if (!jaTinha) {
        premiar({ pontos: 200, estrelas: 5, motivo: 'Planeta Alfa concluído' })
        window.setTimeout(() => aviso('ok', 'Armadura Dourada liberada!', 'A recompensa do Planeta Alfa já está no seu avatar.'), 400)
      }
      ir('planetas')
    }
  }

  const vis = Math.min(pos, TOTAL_MISSOES - 1)
  const progresso = vis / (TOTAL_MISSOES - 1)
  const lo = Math.max(0, vis - 3)
  const hi = Math.min(TOTAL_MISSOES - 1, vis + 4)
  const idx = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)

  return (
    <Imersiva
      aoVoltar={() => tela('explorar')}
      centro={<h1 className="alf-titulo">Planeta Alfa</h1>}
      reportarAberto={reportar}
      camadas={<ModalConclusao tipo={modal} proximo={m.nivel + 2} onSeguir={seguirModal} />}
    >
      <motion.div ref={palco} className="alf-palco alf-trilha" initial={fade ? { opacity: 0 } : { opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
        <div className="alf-trilha__fundo" style={{ backgroundImage: `url(${arte(nv.fundo)})`, backgroundPositionX: `${progresso * 100}%` }} />
        <div className="alf-trilha__vidro" />

        <div className="alf-painel">
          <span className="alf-chip">NÍVEL {m.nivel + 1}</span>
          <span className="alf-painel__nome">{nv.nome}</span>
          <div className="alf-missoes">
            <span>MISSÕES</span>
            <div className="alf-missoes__barra">
              <i style={{ width: `${Math.max((d / TOTAL_MISSOES) * 100, 5)}%` }} />
            </div>
            <b>
              {pad(d)} / {TOTAL_MISSOES}
            </b>
          </div>
        </div>

        <div className="alf-mundo" style={{ '--esc': esc } as CSSProperties}>
          <div className="alf-cards" style={{ transform: `translateX(${-vis * CW}px)` }}>
            {idx.map((k) => {
              const st = k < d ? 'feita' : k === d ? 'atual' : 'bloq'
              const clica = st === 'atual'
              return (
                <div key={k} className={cx('alf-card', k === TOTAL_MISSOES - 1 && 'alf-card--ultima')} style={{ left: CX + k * CW }}>
                  <button
                    type="button"
                    className="alf-card__plat"
                    onClick={clica ? abrirMissao : undefined}
                    tabIndex={clica ? 0 : -1}
                    aria-label={clica ? `Abrir missão ${k + 1}` : undefined}
                    aria-hidden={!clica}
                    style={{ cursor: clica ? 'pointer' : 'default' }}
                  >
                    <img src={arte(nv.plataforma)} alt="" draggable={false} />
                  </button>
                  {k < TOTAL_MISSOES - 1 && (
                    <div className={cx('alf-conn', k < d && 'alf-conn--cheia')}>
                      <b />
                    </div>
                  )}
                  <button
                    type="button"
                    className={cx('alf-ind', `alf-ind--${st}`, k === avancou && animar && 'alf-ind--pop')}
                    onClick={clica ? abrirMissao : undefined}
                    aria-label={st === 'feita' ? `Missão ${k + 1} concluída` : st === 'atual' ? `Missão ${k + 1}: jogar agora` : `Missão ${k + 1} bloqueada`}
                    aria-disabled={!clica}
                  >
                    {st === 'feita' ? <Check strokeWidth={3} /> : st === 'atual' ? k + 1 : <Lock />}
                  </button>
                </div>
              )
            })}
          </div>
          {d < TOTAL_MISSOES && <div className="alf-aqui">Você está aqui!</div>}
          <div className={cx('alf-nave', voando && 'alf-nave--voa')}>
            <img src={arte('alfabetizacao/foguete-luno')} alt="Você na nave com o Luno" />
          </div>
        </div>

        <Seguir onClick={abrirMissao} className="alf-trilha__ir" rotulo={d >= TOTAL_MISSOES ? 'Concluir nível' : `Ir para a missão ${d + 1}`} />
      </motion.div>
    </Imersiva>
  )
}
