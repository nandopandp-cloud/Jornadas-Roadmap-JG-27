// Planetas · trilha do planeta: banner (planeta 3D), paradas por nível com caminho animado, modais de missão,
// Batalha VS com etapas, recompensas, fim de nível/planeta e (cronograma) liberação por data.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpDown, CalendarDays, Check, Clock3, Lock, MapPin, Minus } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Quiz, type Questao } from '../../quiz'
import { useSquad } from '../../nucleo/estado'
import { arte, Botao, Confete, cx, useConfete } from '../../nucleo/ui'
import { Brilhos, FaixaArte, ModalPl, Planeta3D, reduzMovimento } from './comum'
import { ESCOLA, ETAPAS, GALAXIA, TIPOS, dataBR, niveisDe, nomeCorrido, questoesDe, rotuloParada, somarDias, HOJE, type Nivel, type Parada, type PlanetaCat } from './dados'
import { progDe, statusParada, usePlanetas, vsAguardando, type PassoVs, type Prog, type StatusParada } from './estado'
import { Trocar } from './Lista'

export type ModalT =
  | { k: 'missao'; ni: number; i: number }
  | { k: 'vs'; ni: number; i: number }
  | { k: 'premio'; ni: number; i: number }
  | { k: 'bloq'; ni: number; i: number }
  | { k: 'concluida'; ni: number; i: number }
  | { k: 'falhou'; ni: number; i: number; acertos: number; total: number; precisa: number }
  | { k: 'nivel'; ni: number }
  | { k: 'planeta' }

/** estado inicial de uma tela aberta por atalho */
export type Cenario = { prog?: Partial<Prog>; hoje?: string; modal?: ModalT; drawer?: boolean; drawerBusca?: string; confete?: boolean; quiz?: { ni: number; i: number } }

type QuizAtivo = { ni: number; i: number; questoes: Questao[]; titulo: string; precisa: number }

/** quantas questões e quantos acertos cada missão de quiz pede */
const REGRA_QUIZ: Partial<Record<Parada['tipo'], { n: number; precisa: (n: number) => number; titulo: string }>> = {
  treinos: { n: 3, precisa: () => 2, titulo: 'Treino' },
  batalha_solo: { n: 5, precisa: (n) => Math.ceil(n * 0.8), titulo: 'Batalha Solo' },
  geral: { n: 4, precisa: () => 1, titulo: 'Missão do planeta' },
  final: { n: 5, precisa: (n) => n, titulo: 'Desafio final' },
}

const EXTERNO: Partial<Record<Parada['tipo'], true>> = { narrativa: true, atividade: true, escola: true }

/** "a missão 2" / "a recompensa" / "a missão final" (texto do modal de bloqueio) */
function anterior(ns: Nivel[], ni: number, i: number, pr: Prog) {
  if (ni > pr.nivel) return `Conclua o Nível ${pr.nivel + 1} para desbloquear.`
  const k = Math.max(0, i - 1)
  const t = ns[ni].paradas[k].tipo
  if (t === 'recompensa' || t === 'colecionavel') return 'Colete a recompensa anterior para desbloquear.'
  return `Conclua a ${rotuloParada(ns[ni], k).toLowerCase()} para desbloquear.`
}

const ultimaChegada = { id: '' }

export function Trilha({
  p,
  mod,
  chegada,
  cenario,
  aoVoltar,
  aoAbrirPlaneta,
}: {
  p: PlanetaCat
  mod: 'planetas' | 'cronograma'
  chegada?: boolean
  cenario?: Cenario
  aoVoltar: () => void
  aoAbrirPlaneta: (p: PlanetaCat) => void
}) {
  const { ir, aviso, premiar } = useSquad()
  const { e, mudar, garantir, concluir, avancarEtapa, vsIniciar, vsResolver, setPendente, setHoje } = usePlanetas()
  const ns = useMemo(() => niveisDe(p), [p])
  const pr = progDe(e, p)
  const hoje = e.hoje || HOJE
  const concluido = pr.nivel >= ns.length
  const g = GALAXIA[p.galaxia]

  const [modal, setModal] = useState<ModalT | null>(cenario?.modal ?? null)
  const [drawer, setDrawer] = useState(!!cenario?.drawer)
  const [quiz, setQuiz] = useState<QuizAtivo | null>(null)
  const [confete, soltar] = useConfete(3400)
  const [nivelVisto, setNivelVisto] = useState<number | null>(null)
  const [mostrarChegada, setMostrarChegada] = useState(() => !!chegada && ultimaChegada.id !== p.id && !reduzMovimento() && !e.pendente)

  // semeia o cenário do atalho (uma vez)
  useLayoutEffect(() => {
    if (!cenario) return
    if (cenario.prog || cenario.hoje)
      mudar((n) => {
        if (cenario.prog) Object.assign(garantir(n, p), { etapa: 0, vs: ['default', 'default', 'default'], vsRodada: 0 }, cenario.prog)
        if (cenario.hoje) n.hoje = cenario.hoje
      })
    if (cenario.confete) soltar()
    if (cenario.quiz) comecar(cenario.quiz.ni, cenario.quiz.i, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!mostrarChegada) return
    ultimaChegada.id = p.id
    const t = window.setTimeout(() => setMostrarChegada(false), 1500)
    return () => window.clearTimeout(t)
  }, [mostrarChegada, p.id])

  // voltou de outro módulo (narrativa, lição, atividade da escola): a missão conta como concluída
  const conferiuRetorno = useRef(false)
  useEffect(() => {
    if (conferiuRetorno.current) return
    conferiuRetorno.current = true
    const pe = e.pendente
    if (!pe || pe.planeta !== p.id) return
    if (pe.nivel !== pr.nivel || pe.pos !== pr.pos) {
      setPendente(null)
      return
    }
    finalizar(pe.nivel, pe.pos, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Batalha VS: os resultados dos oponentes chegam depois de ~2,4 s
  const aguardando = vsAguardando(pr.vs)
  useEffect(() => {
    if (!aguardando) return
    const t = window.setTimeout(() => {
      const perde = pr.vsRodada === 0
      vsResolver(p)
      aviso(perde ? 'aviso' : 'ok', 'Resultados da Batalha VS chegaram!', perde ? 'Você venceu algumas e perdeu uma. Dá para batalhar de novo!' : 'Vitória! Todas as batalhas foram vencidas.')
    }, 2400)
    return () => window.clearTimeout(t)
  }, [aguardando, pr.vsRodada, p, vsResolver, aviso])

  /* ---------------------------------------------------------------- ações */
  const finalizar = useCallback(
    (ni: number, i: number, retorno = false, premioExtra = 0) => {
      const par = ns[ni].paradas[i]
      const recompensa = par.tipo === 'recompensa' || par.tipo === 'colecionavel'
      const av = concluir(p)
      soltar()
      const base = recompensa ? premioExtra : 50
      if (av.fimPlaneta) {
        premiar({ pontos: base + 700, estrelas: 30, motivo: `Você completou o ${nomeCorrido(p)}!` })
        setModal({ k: 'planeta' })
      } else if (av.fimNivel !== null) {
        premiar({ pontos: base + 200, estrelas: 10, motivo: `Nível ${av.fimNivel + 1} concluído · ${p.nome}` })
        setModal({ k: 'nivel', ni: av.fimNivel })
      } else {
        if (base) premiar({ pontos: base, estrelas: recompensa ? 0 : 2, motivo: recompensa ? 'Recompensa coletada' : `${rotuloParada(ns[ni], i)} concluída · ${p.nome}` })
        setModal(retorno ? { k: 'concluida', ni, i } : null)
      }
    },
    [ns, concluir, p, premiar, soltar],
  )

  function comecar(ni: number, i: number, direto = false) {
    const par = ns[ni].paradas[i]
    const regra = REGRA_QUIZ[par.tipo]
    if (regra) {
      const etapa = par.tipo === 'treinos' ? ` ${pr.etapa + 1} de ${ETAPAS.treinos}` : ''
      setModal(null)
      setQuiz({ ni, i, questoes: questoesDe(p, regra.n, ni * 10 + i), titulo: `${regra.titulo}${etapa} · ${ns[ni].nome}`, precisa: regra.precisa(regra.n) })
      return
    }
    if (direto) return
    if (EXTERNO[par.tipo]) {
      setModal(null)
      if (par.tipo === 'narrativa') {
        setPendente({ planeta: p.id, nivel: ni, pos: i, destino: 'narrativas' })
        ir('narrativas', 'detalhe', { id: par.narrativa, origem: mod, planeta: p.id })
      } else if (par.tipo === 'atividade') {
        setPendente({ planeta: p.id, nivel: ni, pos: i, destino: 'licao' })
        ir('licao', undefined, { id: `licao-${p.id.replace('planeta-', '')}-${ni + 1}`, origem: mod, planeta: p.id })
      } else if (par.escola) {
        const d = ESCOLA[par.escola]
        setPendente({ planeta: p.id, nivel: ni, pos: i, destino: d.mod })
        ir(d.mod, undefined, { origem: mod, planeta: p.id })
      }
    }
  }

  const terminouQuiz = (acertos: number, total: number) => {
    if (!quiz) return
    const { ni, i, precisa } = quiz
    setQuiz(null)
    if (acertos < precisa) {
      setModal({ k: 'falhou', ni, i, acertos, total, precisa })
      return
    }
    const par = ns[ni].paradas[i]
    if (par.tipo === 'treinos' && pr.etapa + 1 < (ETAPAS.treinos ?? 3)) {
      avancarEtapa(p)
      aviso('ok', `Treino ${pr.etapa + 1} de ${ETAPAS.treinos} concluído!`, 'Continue para completar a missão.')
      setModal({ k: 'missao', ni, i })
      return
    }
    finalizar(ni, i)
  }

  const abrir = (ni: number, i: number, st: StatusParada) => {
    const par = ns[ni].paradas[i]
    if (st === 'feito') {
      const rec = par.tipo === 'recompensa' || par.tipo === 'colecionavel'
      aviso('info', rec ? 'Recompensa já coletada' : `${rotuloParada(ns[ni], i)} concluída`, rec ? 'Ela já está no seu perfil.' : 'Você já completou esta missão. Siga para a próxima!')
      return
    }
    if (st === 'bloq' || st === 'data' || st === 'data-atual') return setModal({ k: 'bloq', ni, i })
    if (par.tipo === 'recompensa' || par.tipo === 'colecionavel') return setModal({ k: 'premio', ni, i })
    if (par.tipo === 'batalha_vs') return setModal({ k: 'vs', ni, i })
    setModal({ k: 'missao', ni, i })
  }

  /* ---------------------------------------------------------------- trilha (colunas) */
  type Col = { k: 'marco'; ni: number } | { k: 'par'; ni: number; i: number }
  const cols = useMemo<Col[]>(() => ns.flatMap((n, ni) => [{ k: 'marco', ni } as Col, ...n.paradas.map((_, i) => ({ k: 'par', ni, i }) as Col)]), [ns])
  const colAtual = concluido ? cols.length - 1 : cols.findIndex((c) => c.k === 'par' && c.ni === pr.nivel && c.i === pr.pos)
  const nb = nivelVisto ?? Math.min(pr.nivel, ns.length - 1)
  const feitasNivel = pr.nivel > nb ? ns[nb].paradas.length : pr.nivel < nb ? 0 : pr.pos

  const faixa = useRef<HTMLDivElement>(null)
  const colRefs = useRef<(HTMLDivElement | null)[]>([])
  const [preench, setPreench] = useState(0)
  const [pontas, setPontas] = useState({ ini: true, fim: false })
  const primeira = useRef(true)

  const medir = () => {
    const el = faixa.current
    if (!el) return
    setPontas({ ini: el.scrollLeft < 8, fim: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
  }
  const centrar = useCallback((k: number, suave: boolean) => {
    const el = faixa.current
    const c = colRefs.current[k]
    if (!el || !c) return
    el.scrollTo({ left: c.offsetLeft - (el.clientWidth - c.offsetWidth) / 2, behavior: suave ? 'smooth' : 'auto' })
  }, [])

  useLayoutEffect(() => {
    const c = colRefs.current[Math.max(0, colAtual)]
    if (c) setPreench(c.offsetLeft + c.offsetWidth / 2)
    centrar(Math.max(0, colAtual), !primeira.current)
    primeira.current = false
    const t = window.setTimeout(medir, 500)
    return () => window.clearTimeout(t)
  }, [colAtual, centrar])

  useEffect(() => {
    const f = () => {
      const c = colRefs.current[Math.max(0, colAtual)]
      if (c) setPreench(c.offsetLeft + c.offsetWidth / 2)
      medir()
    }
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [colAtual])

  // roda do mouse rola a trilha na horizontal
  useEffect(() => {
    const el = faixa.current
    if (!el) return
    const w = (ev: WheelEvent) => {
      if (Math.abs(ev.deltaY) > Math.abs(ev.deltaX) && el.scrollWidth > el.clientWidth) {
        const fimDir = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 && ev.deltaY > 0
        const fimEsq = el.scrollLeft <= 0 && ev.deltaY < 0
        if (fimDir || fimEsq) return
        ev.preventDefault()
        el.scrollBy({ left: ev.deltaY })
      }
    }
    el.addEventListener('wheel', w, { passive: false })
    return () => el.removeEventListener('wheel', w)
  }, [])

  // arrastar com o mouse
  const arraste = useRef<{ x: number; s: number; moveu: boolean } | null>(null)

  const tema = { '--h': p.matiz } as CSSProperties

  /* ---------------------------------------------------------------- cronograma: data de demonstração */
  const [menuData, setMenuData] = useState(false)
  const mudarHoje = (d: string) => {
    const antes = statusParada(pr, ns, Math.min(pr.nivel, ns.length - 1), pr.pos, hoje)
    setHoje(d)
    if (!concluido) {
      const depois = statusParada(pr, ns, pr.nivel, pr.pos, d)
      if (antes === 'data-atual' && depois !== 'data-atual') aviso('ok', 'Missão liberada!', `A ${rotuloParada(ns[pr.nivel], pr.pos).toLowerCase()} foi liberada em ${dataBR(ns[pr.nivel].paradas[pr.pos].liberaEm ?? d)}.`)
    }
  }

  if (quiz)
    return (
      <Quiz
        questoes={quiz.questoes}
        titulo={quiz.titulo}
        etiqueta={`${p.nome} · ${rotuloParada(ns[quiz.ni], quiz.i)}`}
        aoSair={() => setQuiz(null)}
        aoTerminar={(r) => terminouQuiz(r.acertos, r.total)}
        rotuloFinal="Voltar para a trilha"
      />
    )

  return (
    <div className="sq-pagina pl-pagina pl-trilha" style={tema}>
      <AnimatePresence>
        {mostrarChegada && (
          <motion.div className="pl-chegada" style={{ backgroundImage: `url(${arte(g.fundo)})` }} initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.45 } }}>
            <motion.img src={arte(p.poster)} alt="" initial={{ scale: 0.35, y: 40, opacity: 0 }} animate={{ scale: [0.35, 1, 2.6], y: [40, 0, 0], opacity: [0, 1, 0.9] }} transition={{ duration: 1.45, times: [0, 0.45, 1], ease: 'easeInOut' }} />
            <motion.span className="pl-chegada__nuvem pl-chegada__nuvem--a" initial={{ x: 0 }} animate={{ x: '-60%' }} transition={{ duration: 1.4, ease: 'easeIn' }} />
            <motion.span className="pl-chegada__nuvem pl-chegada__nuvem--b" initial={{ x: 0 }} animate={{ x: '60%' }} transition={{ duration: 1.4, ease: 'easeIn' }} />
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: [0, 1, 1, 0], y: 0 }} transition={{ duration: 1.4, times: [0, 0.2, 0.7, 1] }}>
              Chegando ao {p.nome}…
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pl-trilha__topo">
        <button type="button" className="pl-voltar" onClick={aoVoltar}>
          <ArrowLeft /> Voltar
        </button>
        <div className="pl-trilha__acoes">
          {p.cronograma && (
            <div className="pl-hoje">
              <button type="button" className="pl-hoje__bt" aria-expanded={menuData} onClick={() => setMenuData((v) => !v)} title="Data usada para liberar as missões semanais (demonstração)">
                <CalendarDays /> Hoje: <b>{dataBR(hoje)}</b>
              </button>
              <AnimatePresence>
                {menuData && (
                  <motion.div className="pl-hoje__menu" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                    <small>Data de demonstração do cronograma</small>
                    <button type="button" onClick={() => mudarHoje(somarDias(hoje, 7))}>
                      Avançar 1 semana
                    </button>
                    <button type="button" onClick={() => mudarHoje(somarDias(hoje, -7))}>
                      Voltar 1 semana
                    </button>
                    <button type="button" disabled={hoje === HOJE} onClick={() => mudarHoje(HOJE)}>
                      Voltar para hoje ({dataBR(HOJE)})
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
          <Botao ic={undefined} icFim={<ArrowUpDown />} onClick={() => setDrawer(true)}>
            Trocar planeta
          </Botao>
        </div>
      </div>

      {/* banner */}
      <motion.section className="pl-banner" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <div className="pl-banner__ceu" style={{ backgroundImage: `url(${arte(g.fundo)})` }} />
        <div className="pl-banner__planeta">
          <Planeta3D p={p} tamanho="var(--tam-banner)" />
        </div>
        <div className="pl-banner__faixa">
          <AnimatePresence mode="wait">
            <motion.div key={nb} className="pl-banner__nivel" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }}>
              <img src={arte(ns[nb].tile)} alt="" />
              <div>
                <small>
                  {p.nome} <i>•</i> Nível {nb + 1}
                </small>
                <h1>{ns[nb].nome}</h1>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="pl-banner__etapas">
            <span>Etapas do Nível</span>
            <div className="pl-banner__barra" role="progressbar" aria-valuenow={feitasNivel} aria-valuemin={0} aria-valuemax={ns[nb].paradas.length}>
              <i style={{ width: `${Math.max(3, (feitasNivel / ns[nb].paradas.length) * 100)}%` }} />
              <b>
                {feitasNivel} / {ns[nb].paradas.length}
              </b>
            </div>
          </div>
        </div>
      </motion.section>

      {/* painel da trilha */}
      <section className="pl-painel" aria-label={`Trilha do ${p.nome}`}>
        <Brilhos />
        <div
          className="pl-faixa-trilha"
          ref={faixa}
          onScroll={() => {
            medir()
            const el = faixa.current
            if (!el) return
            const meio = el.scrollLeft + el.clientWidth / 2
            let k = 0
            colRefs.current.forEach((c, j) => c && c.offsetLeft <= meio && (k = j))
            const ni = cols[k]?.ni ?? 0
            setNivelVisto(ni === Math.min(pr.nivel, ns.length - 1) ? null : ni)
          }}
          onPointerDown={(ev) => {
            if (ev.pointerType !== 'mouse') return
            arraste.current = { x: ev.clientX, s: faixa.current?.scrollLeft ?? 0, moveu: false }
          }}
          onPointerMove={(ev) => {
            const a = arraste.current
            if (!a || !faixa.current) return
            const dx = ev.clientX - a.x
            if (Math.abs(dx) > 5) a.moveu = true
            if (a.moveu) faixa.current.scrollLeft = a.s - dx
          }}
          onPointerUp={() => setTimeout(() => (arraste.current = null), 0)}
          onPointerLeave={() => (arraste.current = null)}
          onClickCapture={(ev) => {
            if (arraste.current?.moveu) {
              ev.stopPropagation()
              ev.preventDefault()
            }
          }}
        >
          <div className="pl-trilho">
            <div className="pl-colunas">
              {cols.map((c, k) => {
                const feito = k <= colAtual
                return (
                  <div key={k} ref={(el) => void (colRefs.current[k] = el)} className={cx('pl-col', c.k === 'marco' && 'pl-col--marco')}>
                    {c.k === 'marco' ? (
                      <Marco n={ns[c.ni]} ni={c.ni} />
                    ) : (
                      <CardParada n={ns[c.ni]} i={c.i} st={statusParada(pr, ns, c.ni, c.i, hoje)} pr={pr} onClick={(st) => abrir(c.ni, c.i, st)} />
                    )}
                    <motion.span
                      className={cx('pl-no', feito && 'pl-no--on', c.k === 'marco' && 'pl-no--marco')}
                      initial={false}
                      animate={{ scale: k === colAtual ? [1, 1.18, 1] : 1 }}
                      transition={{ duration: 0.6, delay: 0.5 }}
                    >
                      {c.k === 'marco' ? <MapPin /> : c.i + 1}
                    </motion.span>
                  </div>
                )
              })}
            </div>
            <div className="pl-linha" aria-hidden>
              <i style={{ width: concluido ? '100%' : preench }} />
            </div>
          </div>
        </div>
        {!pontas.ini && (
          <button type="button" className="pl-rolar pl-rolar--esq" aria-label="Rolar trilha para a esquerda" onClick={() => faixa.current?.scrollBy({ left: -512, behavior: 'smooth' })}>
            <ArrowLeft />
          </button>
        )}
        {!pontas.fim && (
          <button type="button" className="pl-rolar pl-rolar--dir" aria-label="Rolar trilha para a direita" onClick={() => faixa.current?.scrollBy({ left: 512, behavior: 'smooth' })}>
            <ArrowRight />
          </button>
        )}
      </section>

      <Modais
        modal={modal}
        setModal={setModal}
        p={p}
        ns={ns}
        pr={pr}
        hoje={hoje}
        tema={tema}
        comecar={comecar}
        finalizar={finalizar}
        vsIniciar={() => vsIniciar(p)}
        irBatalhas={() => ir('batalhas')}
        aoVerNivel={(ni) => {
          setModal(null)
          setNivelVisto(null)
          const k = cols.findIndex((c) => c.k === 'marco' && c.ni === ni)
          setTimeout(() => centrar(k, true), 80)
        }}
        aoFimPlaneta={() => {
          setModal(null)
        }}
      />

      <Trocar aberto={drawer} onFechar={() => setDrawer(false)} galaxia={p.galaxia} atual={p.id} buscaInicial={cenario?.drawerBusca} aoAbrir={(q) => (setDrawer(false), aoAbrirPlaneta(q))} />
      <Confete ativo={confete} />
    </div>
  )
}

/* ------------------------------------------------------------------ marco do nível */
function Marco({ n, ni }: { n: Nivel; ni: number }) {
  return (
    <div className="pl-marco">
      <motion.img src={arte(n.tile)} alt="" initial={{ y: 10, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} />
      <span className="pl-pilula">Nível {ni + 1}</span>
      <b>{n.nome}</b>
    </div>
  )
}

/* ------------------------------------------------------------------ card de parada */
function CardParada({ n, i, st, pr, onClick }: { n: Nivel; i: number; st: StatusParada; pr: Prog; onClick: (st: StatusParada) => void }) {
  const par = n.paradas[i]
  const rec = par.tipo === 'recompensa' || par.tipo === 'colecionavel'
  const travada = st === 'bloq' || st === 'data' || st === 'data-atual'
  const aqui = st === 'atual' || st === 'andamento' || st === 'data-atual'
  const etapas = ETAPAS[par.tipo]
  const passos = par.tipo === 'batalha_vs' ? pr.vs.filter((v) => v === 'ok').length : pr.etapa
  return (
    <button type="button" className={cx('pl-par', `pl-par--${st}`, aqui && 'pl-par--aqui')} onClick={() => onClick(st)} aria-label={`${rotuloParada(n, i)}: ${TIPOS[par.tipo].titulo()}`}>
      <AnimatePresence>
        {aqui && (
          <motion.span className="pl-aqui" initial={{ opacity: 0, y: 8, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', damping: 14 }}>
            Você está aqui!
          </motion.span>
        )}
      </AnimatePresence>
      {st === 'feito' && (
        <span className="pl-selo pl-selo--ok">
          <Check />
        </span>
      )}
      {travada && (
        <span className="pl-selo pl-selo--bloq">
          <Lock />
        </span>
      )}
      {st === 'andamento' && (
        <span className="pl-selo pl-selo--and">
          <Clock3 />
        </span>
      )}
      <span className="pl-par__rot">{rotuloParada(n, i)}</span>
      <span className="pl-par__arte">
        {(st === 'atual' || st === 'andamento') && <Brilhos />}
        <img src={arte(par.arte ?? TIPOS[par.tipo].arte)} alt="" loading="lazy" draggable={false} />
        {st === 'andamento' && etapas && (
          <span className="pl-par__etapas">
            {passos}/{etapas}
          </span>
        )}
      </span>
      {st === 'feito' ? (
        <span className="pl-par__bt pl-par__bt--feito">
          <Check /> {rec ? 'Coletado' : 'Concluído'}
        </span>
      ) : travada ? (
        <span className="pl-par__bt pl-par__bt--bloq">
          <Lock />
          {par.liberaEm && (st === 'data' || st === 'data-atual') ? (
            <span>
              Desbloqueia em:
              <br />
              {dataBR(par.liberaEm)}
            </span>
          ) : (
            <span>{rec ? 'Essa recompensa está bloqueada' : 'Esta missão está bloqueada'}</span>
          )}
        </span>
      ) : (
        <span className={cx('pl-par__bt', 'pl-par__bt--ir')}>{rec ? 'Coletar' : st === 'andamento' ? 'Continuar' : 'Começar'}</span>
      )}
    </button>
  )
}

/* ------------------------------------------------------------------ modais */
function Stepper({ passos, dicas }: { passos: PassoVs[]; dicas?: boolean }) {
  return (
    <div className="pl-stepper">
      {passos.map((s, k) => (
        <span key={k} className="pl-stepper__item">
          {k > 0 && <i className="pl-stepper__traco" />}
          <motion.span className={cx('pl-passo', `pl-passo--${s}`)} initial={false} animate={{ scale: s === 'default' ? 1 : [0.7, 1.12, 1] }} transition={{ duration: 0.4 }} tabIndex={dicas && (s === 'andamento' || s === 'perdeu') ? 0 : undefined}>
            {s === 'ok' ? <Check /> : s === 'andamento' ? <Clock3 /> : s === 'perdeu' ? <Minus /> : k + 1}
            {dicas && (s === 'andamento' || s === 'perdeu') && <span className="pl-passo__dica">{s === 'andamento' ? 'Aguardando resultado da Batalha VS.' : 'Você perdeu esta Batalha VS.'}</span>}
          </motion.span>
        </span>
      ))}
    </div>
  )
}

function Modais({
  modal,
  setModal,
  p,
  ns,
  pr,
  hoje,
  tema,
  comecar,
  finalizar,
  vsIniciar,
  irBatalhas,
  aoVerNivel,
  aoFimPlaneta,
}: {
  modal: ModalT | null
  setModal: (m: ModalT | null) => void
  p: PlanetaCat
  ns: Nivel[]
  pr: Prog
  hoje: string
  tema: CSSProperties
  comecar: (ni: number, i: number) => void
  finalizar: (ni: number, i: number, retorno?: boolean, premio?: number) => void
  vsIniciar: () => void
  irBatalhas: () => void
  aoVerNivel: (ni: number) => void
  aoFimPlaneta: () => void
}) {
  const { aviso } = useSquad()
  const [buscando, setBuscando] = useState(false)
  const fechar = () => setModal(null)
  const m = modal
  const par = m && 'i' in m ? ns[m.ni].paradas[m.i] : null
  const artePar = par ? (par.arte ?? TIPOS[par.tipo].arte) : ''

  let corpo: ReactNode = null
  let rotulo = ''

  if (m?.k === 'missao' && par) {
    const st = statusParada(pr, ns, m.ni, m.i, hoje)
    const andamento = st === 'andamento'
    let titulo = TIPOS[par.tipo].titulo()
    let crit = TIPOS[par.tipo].criterio
    if (par.tipo === 'final') {
      titulo = p.id === 'planeta-mitologia' ? `Encare ${m.ni === 0 ? 'o Kraken' : ns[m.ni].nome} no seu Desafio final` : `Enfrente o desafio final do Nível ${m.ni + 1}`
    }
    if (par.tipo === 'escola' && par.escola) crit = ESCOLA[par.escola].sub
    const externo = EXTERNO[par.tipo]
    rotulo = titulo
    corpo = (
      <>
        <FaixaArte src={artePar} />
        <h2>{titulo}</h2>
        {crit && <p>{crit}</p>}
        {par.tipo === 'treinos' && <Stepper passos={Array.from({ length: ETAPAS.treinos ?? 3 }, (_, k) => (k < pr.etapa ? 'ok' : 'default'))} />}
        <Botao cheio icFim={andamento ? <ArrowRight /> : undefined} onClick={() => comecar(m.ni, m.i)}>
          {andamento ? 'Continuar' : 'Começar'}
        </Botao>
        <button type="button" className="pl-link" onClick={fechar}>
          Agora não
        </button>
        {externo && (
          <button type="button" className="pl-simular" onClick={() => finalizar(m.ni, m.i, true)}>
            Simular conclusão (protótipo)
          </button>
        )}
      </>
    )
  } else if (m?.k === 'vs' && par) {
    const vs = pr.vs
    const aguard = vsAguardando(vs)
    const perdeu = vs.includes('perdeu')
    const tudoOk = vs.every((v) => v === 'ok')
    rotulo = 'Vença 3 Batalha VS'
    corpo = (
      <>
        <FaixaArte src={artePar} />
        <h2>{TIPOS.batalha_vs.titulo(3)}</h2>
        <p>{TIPOS.batalha_vs.criterio}</p>
        <Stepper passos={vs} dicas />
        {aguard ? (
          <button type="button" className="pl-aguardando" disabled>
            <span className="pl-aguardando__giro" /> Aguardando oponentes
          </button>
        ) : tudoOk ? (
          <Botao cheio icFim={<ArrowRight />} onClick={() => finalizar(m.ni, m.i)}>
            Concluir missão
          </Botao>
        ) : (
          <Botao
            cheio
            carregando={buscando}
            icFim={perdeu ? undefined : <ArrowRight />}
            onClick={() => {
              setBuscando(true)
              window.setTimeout(() => {
                setBuscando(false)
                vsIniciar()
                aviso('info', 'Batalha VS enviada!', 'Você jogou sua parte. Agora é esperar o oponente responder.')
              }, 900)
            }}
          >
            {buscando ? 'Procurando oponente…' : perdeu ? 'Batalhar novamente' : vs.some((v) => v !== 'default') ? 'Continuar' : 'Começar'}
          </Botao>
        )}
        <button type="button" className="pl-link" onClick={fechar}>
          {aguard || perdeu ? 'Fechar' : 'Agora não'}
        </button>
        <button type="button" className="pl-simular" onClick={irBatalhas}>
          Ver minhas batalhas
        </button>
      </>
    )
  } else if (m?.k === 'premio' && par?.premio) {
    const pz = par.premio
    rotulo = 'Você ganhou uma recompensa!'
    const img = pz.tipo === 'pontos' ? 'planetas/recompensa-pontos' : pz.arte
    corpo = (
      <>
        <FaixaArte src={img} raios grande />
        <h2>{pz.tipo === 'carta' ? 'Você ganhou uma carta colecionável!' : 'Você ganhou uma recompensa!'}</h2>
        {pz.tipo === 'pontos' ? (
          <p>Agora você tem +{pz.pontos} pontos.</p>
        ) : pz.tipo === 'carta' ? (
          <p>
            <b className="pl-premio-nome">{pz.nome}</b>
            <br />
            Ela já está guardada na sua coleção.
          </p>
        ) : (
          <p>
            <b className="pl-premio-nome">{pz.nome}</b>
            <br />
            Você já pode usá-lo no seu Perfil, em <b>Editar avatar</b>.
          </p>
        )}
        <Botao
          cheio
          onClick={() => {
            if (pz.tipo !== 'pontos') aviso('premio', pz.nome, pz.tipo === 'carta' ? 'Nova carta na sua coleção' : 'Adicionado ao seu Perfil')
            finalizar(m.ni, m.i, false, pz.tipo === 'pontos' ? pz.pontos : 0)
          }}
        >
          Coletar
        </Botao>
      </>
    )
  } else if (m?.k === 'bloq' && par) {
    const rec = par.tipo === 'recompensa' || par.tipo === 'colecionavel'
    const porData = !!par.liberaEm && hoje < par.liberaEm
    rotulo = rec ? 'Recompensa bloqueada' : 'Missão bloqueada'
    corpo = (
      <>
        <FaixaArte off>
          <img src={arte(artePar)} alt="" className="pl-faixa__img-off" />
        </FaixaArte>
        <h2>{rotulo}</h2>
        <p>{porData ? `Esta missão será desbloqueada em ${dataBR(par.liberaEm!)}.` : anterior(ns, m.ni, m.i, pr)}</p>
        <Botao cheio onClick={fechar}>
          Entendi
        </Botao>
      </>
    )
  } else if (m?.k === 'concluida' && par) {
    rotulo = 'Missão concluída!'
    corpo = (
      <>
        <FaixaArte src={artePar} raios />
        <h2>Missão concluída!</h2>
        <p>
          Você concluiu a {rotuloParada(ns[m.ni], m.i).toLowerCase()} do {p.nome}. A próxima parada já está liberada.
        </p>
        <Botao cheio onClick={fechar}>
          Continuar a trilha
        </Botao>
      </>
    )
  } else if (m?.k === 'falhou' && par) {
    rotulo = 'Quase lá!'
    corpo = (
      <>
        <FaixaArte src={artePar} />
        <h2>Quase lá!</h2>
        <p>
          Você acertou {m.acertos} de {m.total} questões. Para concluir esta missão, acerte pelo menos {m.precisa}.
        </p>
        <Botao cheio onClick={() => comecar(m.ni, m.i)}>
          Tentar novamente
        </Botao>
        <button type="button" className="pl-link" onClick={fechar}>
          Agora não
        </button>
      </>
    )
  } else if (m?.k === 'nivel') {
    const prox = m.ni + 1
    rotulo = 'Parabéns! Nível concluído!'
    corpo = (
      <>
        <FaixaArte src={ns[m.ni].tile} raios />
        <h2>Parabéns! Nível concluído!</h2>
        <p>
          Você ganhou uma nova conquista no seu perfil.
          <br />
          Agora, continue para o Nível {prox + 1}!
        </p>
        <Botao cheio onClick={() => aoVerNivel(prox)}>
          Ir para Nível {prox + 1}
        </Botao>
      </>
    )
  } else if (m?.k === 'planeta') {
    rotulo = `Você completou o ${nomeCorrido(p)}!`
    corpo = (
      <>
        <FaixaArte raios grande>
          <motion.img className="pl-faixa__planeta" src={arte(p.poster)} alt="" initial={{ scale: 0.5, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', damping: 11 }} />
        </FaixaArte>
        <h2>{p.cronograma ? `Você completou o ${p.nome}!` : `Você completou o ${nomeCorrido(p)}!`}</h2>
        <p>{p.cronograma ? 'Parabéns! Você concluiu todas as missões deste planeta!' : 'Continue sua jornada e descubra novos planetas e desafios.'}</p>
        <Botao cheio onClick={aoFimPlaneta}>
          Entendi
        </Botao>
      </>
    )
  }

  return (
    <ModalPl aberto={!!corpo} onFechar={fechar} rotulo={rotulo} style={tema}>
      <div className={cx('pl-modal__corpo', p.cronograma && 'pl-modal__corpo--crono')}>{corpo}</div>
    </ModalPl>
  )
}
