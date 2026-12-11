// Raio-X · avaliação enviada pelo professor: missão, questões com navegação livre e timer (sem feedback),
// gaveta de progresso com pendências, sair, tempo esgotado, sem conexão, resultado e revisão das questões.
// Entrada: ir('raio-x', 'missao' | 'resultado', { id }). Sem poderes no Raio-X.
import { pontosQuiz } from '../../nucleo/regras'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, ArrowLeft, ArrowRight, Check, ChevronRight, CircleMinus, Flag, List, MoreHorizontal, Pause, Timer, TriangleAlert, Wifi, WifiOff, X } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Atividade, Conta } from '../../nucleo/dados'
import { useModulo, useSquad, useTelaCheia } from '../../nucleo/estado'
import { Botao, arte, cx } from '../../nucleo/ui'
import type { Questao } from '../../quiz'
import { BotaoAudio, Lightbox, ModalReportar } from '../../quiz/camadas'
import { corrigir, textoParaLer, type Valor } from '../../quiz/correcao'
import { CorpoDiscursiva, CorpoMultipla, Midia } from '../../quiz/questoes'
import '../../quiz/quiz.css'
import { Avaliacao, BotaoDetalhes, CaixaNaoRespondeu, CartaoProfessor, GavetaBaixo, GavetaInfo, Hero, ModalArte, Rodape, hoje, usePreparo } from '../escolas/comum'
import '../escolas/comum.css'
import { finalizada } from '../escolas/dados'
import { DURACAO, RX_INICIAL, duracaoCurta, professorDe, provaDe, questoesDe, respondida, situacoes, tempo, topicosDe, type EstRX, type ProvaRX, type StatusQ } from './dados'
import './raio-x.css'

type P = { id?: string; q?: number; abrir?: 'topicos' | 'detalhes' | 'progresso' | 'sair' | 'conexao' | 'conexao-toast'; imagem?: boolean }
type Atalho = { rot: string; tela: string; p: P; prep?: (x: Conta) => void }

/* ------------------------------------------------------------------ atalhos */
const E5 = 'e5'
/** coloca a "Missão: Explorando a Matemática" (e5) no estado pedido */
const missao = (o: { restante?: number; respondidas?: number; atual?: number; status?: Atividade['status'] } = {}) => (x: Conta) => {
  const a = x.atividades.find((y) => y.id === E5)
  if (!a) return
  a.status = o.status ?? (o.restante !== undefined ? 'andamento' : 'nova')
  a.prazo = 'Entrega em 7 dias'
  const qs = questoesDe(a)
  const st = ((x.mods['raio-x'] as EstRX | undefined) ?? JSON.parse(JSON.stringify(RX_INICIAL))) as EstRX
  const n = o.respondidas ?? 0
  st.por[E5] = {
    duracao: DURACAO,
    inicio: o.restante !== undefined ? Date.now() - (DURACAO - o.restante) * 1000 : undefined,
    resp: qs.map((q, i) => (i < n && q.tipo === 'multipla' ? (i % 3 === 2 ? q.alternativas[2].id : q.correta) : i < n && q.tipo === 'discursiva' ? 'Foi um acordo entre São Paulo e Minas Gerais para revezar a presidência, com coronelismo.' : null)),
    atual: o.atual ?? 0,
    tooltip: o.restante !== undefined && (o.atual ?? 0) > 0,
  }
  x.mods['raio-x'] = st
}
/** zera o estado salvo (usa o padrão coerente com o status) */
const padrao = (id: string) => (x: Conta) => {
  const st = x.mods['raio-x'] as EstRX | undefined
  if (st) delete st.por[id]
}
const H = 3600
const ATALHOS: Record<string, Atalho> = {
  missao: { rot: 'Missão · não iniciado', tela: 'missao', p: { id: E5 }, prep: missao() },
  'missao-com-imagem': { rot: 'Missão · com imagem do professor', tela: 'missao', p: { id: E5, imagem: true }, prep: missao() },
  'drawer-topicos': { rot: 'Gaveta · Tópicos avaliados', tela: 'missao', p: { id: E5, abrir: 'topicos' }, prep: missao() },
  questao: { rot: 'Questão 1 (com tooltip da lista)', tela: 'prova', p: { id: E5 }, prep: missao({ restante: 3.5 * H - 1 }) },
  'questao-respondida': { rot: 'Questão 2 (respondeu a 1)', tela: 'prova', p: { id: E5 }, prep: missao({ restante: 2.5 * H - 1, respondidas: 1, atual: 1 }) },
  'drawer-progresso': { rot: 'Gaveta · Progresso da avaliação', tela: 'prova', p: { id: E5, abrir: 'progresso' }, prep: missao({ restante: 2.5 * H - 1, respondidas: 1, atual: 1 }) },
  'drawer-pendencias': { rot: 'Gaveta · pendências + CARREGAR MAIS (20 questões)', tela: 'prova', p: { id: 'e2', abrir: 'progresso' }, prep: padrao('e2') },
  'modal-sair': { rot: 'Modal "Espere um pouco!" (sair)', tela: 'prova', p: { id: E5, abrir: 'sair' }, prep: missao({ restante: 2.5 * H - 1, respondidas: 1, atual: 1 }) },
  'timer-alerta': { rot: 'Timer em alerta (≤ 30 min)', tela: 'prova', p: { id: E5 }, prep: missao({ restante: 30 * 60 - 1, respondidas: 4, atual: 4 }) },
  'missao-continuar': { rot: 'Missão · continuar (retomar)', tela: 'missao', p: { id: 'e2' }, prep: padrao('e2') },
  'ultima-finalizar': { rot: 'Última questão · FINALIZAR', tela: 'prova', p: { id: E5 }, prep: missao({ restante: 1.5 * H - 1, respondidas: 10, atual: 9 }) },
  'ultima-pendencias': { rot: 'Última questão com pendências · CONTINUAR', tela: 'prova', p: { id: 'e2', q: 19 }, prep: padrao('e2') },
  'prazo-encerrando': { rot: 'Voltou com 19s (encerra sozinho)', tela: 'prova', p: { id: E5 }, prep: missao({ restante: 19, respondidas: 6, atual: 6 }) },
  'tempo-esgotado': { rot: 'Modal "Tempo esgotado!"', tela: 'prova', p: { id: E5 }, prep: missao({ restante: 0, respondidas: 6, atual: 6 }) },
  'sem-conexao': { rot: 'Modal "Conexão perdida"', tela: 'prova', p: { id: E5, abrir: 'conexao' }, prep: missao({ restante: 2.5 * H - 1, respondidas: 1, atual: 1 }) },
  'sem-conexao-persistente': { rot: 'Sem conexão persistente (toast)', tela: 'prova', p: { id: E5, abrir: 'conexao-toast' }, prep: missao({ restante: 2.5 * H - 1, respondidas: 1, atual: 1 }) },
  resultado: { rot: 'Resultado · finalizado', tela: 'resultado', p: { id: 'f1' }, prep: padrao('f1') },
  'drawer-detalhes': { rot: 'Gaveta · Detalhes da atividade', tela: 'resultado', p: { id: 'f1', abrir: 'detalhes' }, prep: padrao('f1') },
  'expirado-com-respostas': { rot: 'Resultado · expirado com respostas', tela: 'resultado', p: { id: 'f2' }, prep: padrao('f2') },
  'expirado-sem-respostas': { rot: 'Resultado · expirado sem respostas', tela: 'resultado', p: { id: 'f3' }, prep: padrao('f3') },
  'revisao-acertou': { rot: 'Rever questão · acertou', tela: 'revisao', p: { id: 'f1', q: 0 }, prep: padrao('f1') },
  'revisao-errou': { rot: 'Rever questão · errou', tela: 'revisao', p: { id: 'f1', q: 4 }, prep: padrao('f1') },
  'revisao-parcial': { rot: 'Rever questão · acertou parcialmente', tela: 'revisao', p: { id: 'f1', q: 6 }, prep: padrao('f1') },
  'revisao-nao-respondeu': { rot: 'Rever questão · não respondeu', tela: 'revisao', p: { id: 'f1', q: 1 }, prep: padrao('f1') },
}

export const TELAS: { id: string; rot: string }[] = Object.entries(ATALHOS).map(([id, a]) => ({ id, rot: a.rot }))

/* ------------------------------------------------------------------ módulo */
export default function RaioX() {
  const { rota, c } = useSquad()
  const at = rota.p ? undefined : ATALHOS[rota.tela ?? '']
  const pronto = usePreparo(at?.prep)
  if (!pronto) return null
  const p: P = { ...(at?.p ?? {}), ...((rota.p ?? {}) as P) }
  const tela = at?.tela ?? rota.tela
  const a = c.atividades.find((x) => x.id === p.id) ?? c.atividades.find((x) => x.id === E5)!
  const fim = finalizada(a)
  if (tela === 'revisao' && fim) return <Revisao key={a.id} a={a} inicio={p.q ?? 0} />
  if (fim || tela === 'resultado') return <Resultado key={a.id} a={a} p={p} />
  if (tela === 'prova') return <Prova key={a.id} a={a} p={p} />
  return <Missao key={a.id} a={a} p={p} />
}

/** estado da missão + função para alterá-lo (materializa o padrão na 1ª escrita) */
function useProva(a: Atividade): [ProvaRX, (f: (v: ProvaRX) => void) => void] {
  const [m, setM] = useModulo<EstRX>('raio-x', RX_INICIAL)
  const pv = provaDe(a, m)
  const muda = useCallback(
    (f: (v: ProvaRX) => void) =>
      setM((v) => {
        const cur = v.por[a.id] ?? JSON.parse(JSON.stringify(provaDe(a, v)))
        f(cur)
        v.por[a.id] = cur
      }),
    [setM, a],
  )
  return [pv, muda]
}

/** segundos restantes (re-renderiza a cada segundo) */
function useRestante(pv: ProvaRX, rodando = true) {
  const calc = () => (pv.inicio ? pv.duracao - (Date.now() - pv.inicio) / 1000 : pv.duracao)
  const [s, setS] = useState(calc)
  useEffect(() => {
    setS(calc())
    if (!rodando || !pv.inicio) return
    const t = window.setInterval(() => setS(calc()), 250)
    return () => window.clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pv.inicio, pv.duracao, rodando])
  return Math.max(0, Math.ceil(s))
}

const tituloMissao = (a: Atividade) => (/^(missão|raio-x)/i.test(a.titulo) ? a.titulo : `Missão: ${a.titulo}`)

/* =================================================================== missão */
function Missao({ a, p }: { a: Atividade; p: P }) {
  const { ir, tela, set } = useSquad()
  const [pv, muda] = useProva(a)
  const qs = useMemo(() => questoesDe(a), [a])
  const iniciada = !!pv.inicio || pv.resp.some((v) => v !== null)
  const [gav, setGav] = useState<null | 'topicos' | 'detalhes' | 'topicos-detalhes'>(p.abrir === 'topicos' ? 'topicos' : null)
  const prof = professorDe(a, p.imagem)

  const comecar = () => {
    if (!pv.inicio) {
      muda((v) => {
        v.inicio = Date.now()
        v.atual = 0
      })
      set((x) => {
        const y = x.atividades.find((z) => z.id === a.id)
        if (y && y.status === 'nova') y.status = 'andamento'
      })
      tela('prova', { id: a.id })
      return
    }
    const pend = qs.findIndex((q, i) => !respondida(q, pv.resp[i]))
    tela('prova', { id: a.id, q: pv.atual ?? (pend >= 0 ? pend : 0) })
  }

  return (
    <div className="sq-pagina sq-pagina--larga ec-pag rx">
      <Hero fundo="poderes/resultado-fundo-topo" ic="home/atividade-raio-x" tag="Raio-X" cor="azul" titulo={tituloMissao(a)} />
      <div className="ec-col">
        <CartaoProfessor p={prof} aoTopicos={() => setGav('topicos')} />
        <div className="rx-stats">
          <div className="rx-stat">
            <img src={arte('quiz/icone-questoes-certo-errado')} alt="" />
            <b>{qs.length} questões</b>
            <span>Questões para explorar</span>
          </div>
          <div className="rx-stat">
            <img src={arte('poderes/icone-cronometro')} alt="" />
            <b>{duracaoCurta(pv.duracao)}</b>
            <span>Tempo para completar</span>
          </div>
        </div>
        <motion.div className="rx-ativada" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <img src={arte('raio-x/telescopio-ativado')} alt="" />
          <div>
            <b>Missão Raio-X ativada!</b>
            <p>Esta missão ajudará seu professor a entender melhor seus conhecimentos e planejar os próximos desafios da sua jornada de aprendizagem.</p>
          </div>
        </motion.div>
      </div>
      <Rodape>
        <Botao v="neutro" ic={<ArrowLeft />} onClick={() => ir('escolas', undefined, { destaque: a.id })}>
          Voltar
        </Botao>
        <Botao icFim={<ArrowRight />} onClick={comecar}>
          {iniciada ? 'Continuar missão' : 'Começar a missão'}
        </Botao>
      </Rodape>
      <GavetaInfo aberta={!!gav} onFechar={() => setGav(null)} modo={gav ?? 'topicos'} setModo={setGav} grupos={topicosDe(a)} professor={prof} />
    </div>
  )
}

/* =================================================================== prova (tela cheia) */
function Prova({ a, p }: { a: Atividade; p: P }) {
  useTelaCheia()
  const { set, premiar, voltar, podeVoltar, ir, tela } = useSquad()
  const [pv, muda] = useProva(a)
  const qs = useMemo(() => questoesDe(a), [a])
  const n = qs.length
  const [i, setI] = useState(() => Math.min(n - 1, Math.max(0, p.q ?? pv.atual ?? 0)))
  const [gav, setGav] = useState(p.abrir === 'progresso')
  const [mais, setMais] = useState(false)
  const [sair, setSair] = useState(p.abrir === 'sair')
  const [rep, setRep] = useState(false)
  const [menu, setMenu] = useState(false)
  const [zoom, setZoom] = useState<string | null>(null)
  const [offline, setOffline] = useState(p.abrir === 'conexao' || p.abrir === 'conexao-toast')
  const [modalRede, setModalRede] = useState(p.abrir === 'conexao' || p.abrir === 'conexao-toast')
  const [toast, setToast] = useState(p.abrir === 'conexao-toast')
  const [modoPend, setModoPend] = useState(false)
  const [dica, setDica] = useState(!pv.tooltip && i === 0)
  const restante = useRestante(pv)
  const esgotado = !!pv.inicio && restante <= 0
  const alerta = restante <= 30 * 60

  const respondidas = qs.filter((q, k) => respondida(q, pv.resp[k])).length
  const pendentes = n - respondidas
  const q = qs[i]
  const v = pv.resp[i] ?? (q.tipo === 'discursiva' ? '' : null)

  // começou pelo atalho/retomada sem relógio: liga agora
  useEffect(() => {
    if (!pv.inicio) muda((x) => (x.inicio = Date.now()))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // guarda a questão atual e o "passou pela última"
  useEffect(() => {
    muda((x) => {
      x.atual = i
      if (i === n - 1) x.fimVisto = true
    })
    document.querySelector('.rx-prova .qz-corpo')?.scrollTo({ top: 0 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i])
  // tooltip da lista some sozinho
  useEffect(() => {
    if (!dica) return
    const t = window.setTimeout(() => {
      setDica(false)
      muda((x) => (x.tooltip = true))
    }, 6000)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dica])
  // queda de rede de verdade
  useEffect(() => {
    const off = () => {
      setOffline(true)
      setModalRede(true)
    }
    const on = () => {
      setOffline(false)
      setToast(false)
    }
    window.addEventListener('offline', off)
    window.addEventListener('online', on)
    return () => {
      window.removeEventListener('offline', off)
      window.removeEventListener('online', on)
    }
  }, [])

  const responder = (nv: Valor) => muda((x) => (x.resp[i] = nv))

  const finalizar = (motivo: 'finalizou' | 'tempo') => {
    const usado = Math.min(pv.duracao, Math.round((Date.now() - (pv.inicio ?? Date.now())) / 1000))
    const sit = situacoes(qs, pv.resp)
    const bem = sit.filter((s) => s === 'ok' || s === 'parcial').length
    muda((x) => (x.fim = { em: hoje(), usado, motivo }))
    set((x) => {
      const y = x.atividades.find((z) => z.id === a.id)
      if (y) {
        y.status = 'concluida'
        y.prazo = 'Finalizada'
        y.dias = 0
        y.nota = Math.round((bem / n) * 100) / 10
      }
    })
    premiar({ pontos: pontosQuiz(bem, n).total, motivo: 'Raio-X finalizado' })
    if (podeVoltar) {
      voltar()
      tela('resultado', { id: a.id })
    } else ir('raio-x', 'resultado', { id: a.id })
  }

  const sairDaProva = () => {
    setSair(false)
    if (podeVoltar) voltar()
    else ir('raio-x', 'missao', { id: a.id })
  }

  const proximaPendente = (de: number) => {
    for (let k = 1; k <= n; k++) {
      const j = (de + k) % n
      if (!respondida(qs[j], pv.resp[j])) return j
    }
    return -1
  }
  const ultima = i === n - 1
  const tudo = pendentes === 0
  let cta: 'proximo' | 'continuar' | 'finalizar' = 'proximo'
  if (tudo && (ultima || modoPend)) cta = 'finalizar'
  else if (ultima || modoPend) cta = 'continuar'

  const avancar = () => {
    if (cta === 'finalizar') {
      if (offline) return setToast(true)
      return finalizar('finalizou')
    }
    if (cta === 'continuar') {
      setModoPend(true)
      const j = proximaPendente(i)
      if (j >= 0) setI(j)
      return
    }
    setI(i + 1)
  }

  const sAlerta = alerta || esgotado
  return (
    <div className="qz rx-prova">
      {/* ---------------- cabeçalho ---------------- */}
      <header className="qz-cab">
        <h1 className="qz-cab__tit">
          Questão {i + 1} de {n}
        </h1>
        <div className="qz-cab__linha">
          <button type="button" className="qz-icbt" aria-label="Sair do Raio-X" title="Sair do Raio-X" onClick={() => setSair(true)}>
            <ArrowLeft />
          </button>
          <BarraProgresso valor={respondidas} total={n} />
          <div className="qz-cab__acoes">
            <div className="rx-ancora">
              <button
                type="button"
                className={cx('qz-icbt', gav && 'qz-icbt--on')}
                aria-label="Lista de questões"
                title="Lista de questões"
                onClick={() => {
                  setDica(false)
                  muda((x) => (x.tooltip = true))
                  setGav(true)
                }}
              >
                <List />
              </button>
              <AnimatePresence>
                {dica && (
                  <motion.span className="rx-dica" role="tooltip" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    Clique aqui para abrir a lista de questões
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            <button type="button" className="qz-icbt" aria-label="Reportar questão" title="Reportar questão" onClick={() => setRep(true)}>
              <Flag />
            </button>
            <div className="rx-ancora">
              <button type="button" className={cx('qz-icbt', menu && 'qz-icbt--on')} aria-label="Mais opções" aria-expanded={menu} onClick={() => setMenu(!menu)}>
                <MoreHorizontal />
              </button>
              {menu && (
                <>
                  <div className="rx-menu__veu" onClick={() => setMenu(false)} />
                  <div className="rx-menu" role="menu">
                    <button type="button" role="menuitem" onClick={() => (setMenu(false), setRep(true))}>
                      <Flag /> Reportar problema
                    </button>
                    <button type="button" role="menuitem" onClick={() => (setMenu(false), setGav(true))}>
                      <List /> Lista das questões
                    </button>
                    <hr />
                    <span className="rx-menu__rot">Protótipo</span>
                    {offline ? (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenu(false)
                          setOffline(false)
                          setToast(false)
                        }}
                      >
                        <Wifi /> Restaurar conexão
                      </button>
                    ) : (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenu(false)
                          setOffline(true)
                          setModalRede(true)
                        }}
                      >
                        <WifiOff /> Simular queda de conexão
                      </button>
                    )}
                    <button type="button" role="menuitem" onClick={() => (setMenu(false), muda((x) => (x.inicio = Date.now() - (x.duracao - 31 * 60) * 1000)))}>
                      <Timer /> Pular para 31 min restantes
                    </button>
                    <button type="button" role="menuitem" onClick={() => (setMenu(false), muda((x) => (x.inicio = Date.now() - (x.duracao - 6) * 1000)))}>
                      <Timer /> Pular para 5s restantes
                    </button>
                    <button type="button" role="menuitem" onClick={() => (setMenu(false), setSair(true))}>
                      <ArrowLeft /> Sair do Raio-X
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ---------------- timer ---------------- */}
      <div className="rx-timer" role="timer" aria-live="off">
        <Timer />
        <span>Tempo restante da prova</span>
        <b className={cx('rx-tempo', sAlerta && 'rx-tempo--alerta')}>{tempo(restante)}</b>
      </div>

      {/* ---------------- questão ---------------- */}
      <div className="qz-corpo">
        <motion.div key={q.id} className="qz-col" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22 }}>
          <BotaoAudio texto={textoParaLer(q)} />
          {q.apoio && <p className="qz-enun">{q.apoio}</p>}
          {q.img && <Midia img={q.img} fonte={q.fonte} zoom={setZoom} />}
          <p className="qz-enun">{q.enunciado}</p>
          <hr className="qz-sep" />
          {q.tipo === 'multipla' && <CorpoMultipla q={q} v={v} setV={responder} travado={esgotado} zoom={setZoom} />}
          {q.tipo === 'discursiva' && <CorpoDiscursiva q={q} v={v} setV={responder} travado={esgotado} zoom={setZoom} />}
        </motion.div>
      </div>

      {/* ---------------- rodapé ---------------- */}
      <footer className="qz-pe rx-pe">
        <Botao v="neutro" ic={<List />} className="rx-pe__lista" onClick={() => setGav(true)}>
          <span className="rx-pe__txt">Lista das questões</span>
        </Botao>
        <div className="qz-pe__bts">
          <Botao v="neutro" ic={<ArrowLeft />} disabled={i === 0} onClick={() => setI(i - 1)}>
            <span className="rx-pe__txt">Anterior</span>
          </Botao>
          <Botao icFim={<ArrowRight />} onClick={avancar}>
            {cta === 'finalizar' ? 'Finalizar' : cta === 'continuar' ? 'Continuar' : 'Próximo'}
          </Botao>
        </div>
      </footer>

      {/* ---------------- camadas ---------------- */}
      <GavetaProgresso
        aberta={gav}
        onFechar={() => setGav(false)}
        qs={qs}
        resp={pv.resp}
        mais={mais}
        setMais={setMais}
        alerta={pendentes > 0 && !!pv.fimVisto}
        atual={i}
        ir={(k) => {
          setGav(false)
          setI(k)
        }}
      />
      <Lightbox src={zoom} onFechar={() => setZoom(null)} />
      <ModalReportar aberto={rep} onFechar={() => setRep(false)} />
      <ModalArte
        aberto={sair && !esgotado}
        onFechar={() => setSair(false)}
        artes={['prova-genial/despertador']}
        pilula={<span className={cx('rx-tempo', sAlerta && 'rx-tempo--alerta')}>{tempo(restante)}</span>}
        titulo="Espere um pouco!"
        texto={
          <>
            Se você sair, o tempo continuará correndo.
            <br />
            Volte quando quiser, mas com menos tempo.
          </>
        }
        primario="Continuar"
        aoPrimario={() => setSair(false)}
        link="Sair do Raio-X"
        aoLink={sairDaProva}
      />
      <ModalArte
        aberto={esgotado}
        semFechar
        artes={['prova-genial/despertador-tempo-esgotado']}
        pilula={
          <span className="rx-tempo rx-tempo--alerta">
            <Pause /> 0s
          </span>
        }
        titulo="Tempo esgotado!"
        texto="O seu tempo para fazer o Raio-X acabou, e a sua missão precisou ser encerrada."
        primario="Entendi!"
        aoPrimario={() => finalizar('tempo')}
      />
      <ModalArte
        aberto={modalRede && !esgotado}
        onFechar={() => setModalRede(false)}
        artes={['redacao/modal-conexao-perdida']}
        titulo="Conexão perdida"
        texto="Sua conexão caiu. Quando a conexão voltar, você poderá continuar normalmente."
        primario="Entendi!"
        aoPrimario={() => {
          setModalRede(false)
          if (offline) setToast(true)
        }}
      />
      {createPortal(
        <AnimatePresence>
        {toast && offline && (
          <motion.div className="rx-toast" role="alert" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <div>
              <b>Ainda sem conexão!</b>
              <p>Verifique sua internet e tente novamente.</p>
            </div>
            <button type="button" onClick={() => setToast(false)}>
              Fechar
            </button>
          </motion.div>
        )}
      </AnimatePresence>,
        (document.querySelector('.sq') as HTMLElement | null) ?? document.body,
      )}
    </div>
  )
}

function BarraProgresso({ valor, total }: { valor: number; total: number }) {
  return (
    <div className="rx-barra" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={valor} aria-label="Questões respondidas">
      <motion.i animate={{ width: `${(valor / Math.max(1, total)) * 100}%` }} transition={{ duration: 0.4 }} />
    </div>
  )
}

/* ------------------------------------------------------------------ gaveta de progresso */
function GavetaProgresso({
  aberta,
  onFechar,
  qs,
  resp,
  mais,
  setMais,
  alerta,
  atual,
  ir,
}: {
  aberta: boolean
  onFechar: () => void
  qs: Questao[]
  resp: (Valor | null)[]
  mais: boolean
  setMais: (v: boolean) => void
  alerta: boolean
  atual: number
  ir: (k: number) => void
}) {
  const n = qs.length
  const feitas = qs.filter((q, k) => respondida(q, resp[k])).length
  const vis = mais ? qs : qs.slice(0, 10)
  return (
    <GavetaBaixo aberta={aberta} onFechar={onFechar} alta rotulo="Progresso da avaliação">
      <div className="ec-gav__col rx-prog">
        <span className="ec-tag ec-tag--azul">Raio-X</span>
        <h2 className="ec-gav__tit">Progresso da avaliação</h2>
        <p className="ec-gav__sub">
          <b>{feitas}</b> de <b>{n} questões</b> respondidas
        </p>
        {alerta && (
          <div className="rx-pend">
            <b>
              <TriangleAlert /> Ainda há questões sem resposta
            </b>
            <p>Responda todas as questões para concluir e entregar a prova.</p>
          </div>
        )}
        <ul className="rx-linhas">
          {vis.map((q, k) => {
            const ok = respondida(q, resp[k])
            return (
              <li key={q.id}>
                <button type="button" className={cx('rx-linha', k === atual && 'rx-linha--atual')} onClick={() => ir(k)}>
                  <IconeStatus s={ok ? 'ok' : 'nao'} />
                  <b>Questão {k + 1}</b>
                  <span className={cx('ec-pil', ok ? 'ec-pil--verde' : 'ec-pil--cinza')}>{ok ? 'Respondeu' : 'Não respondeu'}</span>
                  <ChevronRight className="rx-linha__seta" />
                </button>
              </li>
            )
          })}
        </ul>
        {!mais && n > 10 && (
          <Botao v="neutro" className="rx-mais" onClick={() => setMais(true)}>
            Carregar mais
          </Botao>
        )}
      </div>
    </GavetaBaixo>
  )
}

function IconeStatus({ s }: { s: StatusQ }) {
  if (s === 'ok')
    return (
      <i className="rx-ic rx-ic--ok">
        <Check />
      </i>
    )
  if (s === 'erro')
    return (
      <i className="rx-ic rx-ic--erro">
        <X />
      </i>
    )
  if (s === 'parcial')
    return (
      <i className="rx-ic rx-ic--parcial">
        <AlertCircle />
      </i>
    )
  return (
    <i className="rx-ic rx-ic--nao">
      <CircleMinus />
    </i>
  )
}

const ROT_STATUS: Record<StatusQ, { txt: string; cor: string }> = {
  ok: { txt: 'Acertou', cor: 'verde' },
  erro: { txt: 'Errou', cor: 'vermelho' },
  parcial: { txt: 'Acertou parcialmente', cor: 'laranja' },
  nao: { txt: 'Não respondeu', cor: 'cinza' },
}

/* =================================================================== resultado */
function Resultado({ a, p }: { a: Atividade; p: P }) {
  const { ir, tela } = useSquad()
  const [pv, muda] = useProva(a)
  const qs = useMemo(() => questoesDe(a), [a])
  const n = qs.length
  const sit = useMemo(() => situacoes(qs, pv.resp), [qs, pv.resp])
  const bem = sit.filter((s) => s === 'ok' || s === 'parcial').length
  const algum = sit.some((s) => s !== 'nao')
  const expirado = a.status === 'expirada'
  const em = pv.fim?.em ?? hoje()
  const sub = expirado ? `Essa tarefa expirou em ${em}.` : `Finalizado em ${em}.`
  const [gav, setGav] = useState<null | 'topicos' | 'detalhes' | 'topicos-detalhes'>(p.abrir === 'detalhes' ? 'detalhes' : null)
  const prof = professorDe(a)
  const pct = Math.round((bem / n) * 100)

  return (
    <div className="sq-pagina sq-pagina--larga ec-pag rx">
      <Hero fundo="poderes/resultado-fundo-topo" ic="home/atividade-raio-x" tag="Raio-X" cor="azul" titulo={tituloMissao(a)}>
        <p className="ec-hero__sub">{sub}</p>
      </Hero>
      <div className="ec-col rx-res">
        <BotaoDetalhes onClick={() => setGav('detalhes')} />
        {!algum ? (
          <CaixaNaoRespondeu />
        ) : (
          <>
            <motion.div className="rx-faixa" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
              Você se saiu bem em <b className="rx-placa">{bem}</b> de {n} questões analisadas
            </motion.div>
            <div className="rx-stats">
              <div className="rx-stat">
                <img src={arte('quiz/icone-questoes-certo-errado')} alt="" />
                <b>
                  {bem} de {n} ({pct}%)
                </b>
                <span>Respostas corretas</span>
              </div>
              <div className="rx-stat">
                <img src={arte('poderes/icone-cronometro')} alt="" />
                <b>{duracaoCurta(pv.fim?.usado ?? pv.duracao)}</b>
                <span>Tempo para completar a missão</span>
              </div>
            </div>
            <p className="ec-divisor ec-divisor--forte">
              <span>Suas questões</span>
            </p>
            <ul className="rx-linhas rx-linhas--res">
              {sit.map((s, k) => (
                <motion.li key={k} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * 0.025 }}>
                  <button type="button" className="rx-linha rx-linha--p" onClick={() => tela('revisao', { id: a.id, q: k })}>
                    <IconeStatus s={s} />
                    <b>Questão {k + 1}</b>
                    <span className={cx('ec-pil', `ec-pil--${ROT_STATUS[s].cor}`)}>{ROT_STATUS[s].txt}</span>
                    <ChevronRight className="rx-linha__seta" />
                  </button>
                </motion.li>
              ))}
            </ul>
            <Avaliacao
              pergunta="Como foi sua experiência neste Raio-X?"
              enviada={pv.aval}
              aoEnviar={(nota, texto) =>
                muda((x) => {
                  x.aval = nota
                  x.texto = texto
                })
              }
            />
          </>
        )}
      </div>
      <Rodape>
        <Botao v="neutro" ic={<ArrowLeft />} onClick={() => ir('escolas', undefined, { destaque: a.id })}>
          Voltar
        </Botao>
      </Rodape>
      <GavetaInfo aberta={!!gav} onFechar={() => setGav(null)} modo={gav ?? 'detalhes'} setModo={setGav} grupos={topicosDe(a)} professor={prof} sub={sub} />
    </div>
  )
}

/* =================================================================== revisão */
const FAIXA: Record<StatusQ, string> = {
  ok: 'Você acertou essa questão',
  erro: 'Você errou esta questão.',
  parcial: 'Você acertou parcialmente esta questão.',
  nao: 'Você não respondeu essa questão',
}

function Revisao({ a, inicio }: { a: Atividade; inicio: number }) {
  useTelaCheia()
  const { voltar, podeVoltar, ir } = useSquad()
  const [pv] = useProva(a)
  const qs = useMemo(() => questoesDe(a), [a])
  const n = qs.length
  const sit = useMemo(() => situacoes(qs, pv.resp), [qs, pv.resp])
  const [i, setI] = useState(Math.min(n - 1, Math.max(0, inicio)))
  const [gav, setGav] = useState(false)
  const [zoom, setZoom] = useState<string | null>(null)
  const q = qs[i]
  const s = sit[i]
  const v = pv.resp[i]
  const res = s === 'nao' ? undefined : corrigir(q, v)
  const sairRev = () => (podeVoltar ? voltar() : ir('raio-x', 'resultado', { id: a.id }))
  useLayoutEffect(() => {
    document.querySelector('.rx-prova .qz-corpo')?.scrollTo({ top: 0 })
  }, [i])
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && !gav && !zoom && sairRev()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  let corpo: ReactNode = null
  if (q.tipo === 'multipla') corpo = <CorpoMultipla q={q} v={s === 'nao' ? null : v} setV={() => undefined} res={s === 'nao' ? undefined : { certa: s === 'ok' }} travado zoom={setZoom} />
  if (q.tipo === 'discursiva') corpo = <CorpoDiscursiva q={q} v={v ?? ''} setV={() => undefined} res={res} travado zoom={setZoom} />

  return (
    <div className={cx('qz rx-prova rx-rev', `rx-rev--${s}`)}>
      <header className="qz-cab">
        <h1 className="qz-cab__tit">
          Questão {i + 1} de {n}
        </h1>
        <div className="qz-cab__linha">
          <button type="button" className="qz-icbt" aria-label="Voltar para o resultado" title="Voltar para o resultado" onClick={sairRev}>
            <ArrowLeft />
          </button>
          <BarraProgresso valor={i + 1} total={n} />
          <div className="qz-cab__acoes">
            <button type="button" className="qz-icbt" aria-label="Lista de questões" title="Lista de questões" onClick={() => setGav(true)}>
              <List />
            </button>
          </div>
        </div>
      </header>
      <div className={cx('rx-faixa-st', `rx-faixa-st--${s}`)} role="status">
        {FAIXA[s]}
      </div>
      <div className="qz-corpo">
        <motion.div key={q.id} className="qz-col" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22 }}>
          <BotaoAudio texto={textoParaLer(q)} />
          {q.apoio && <p className="qz-enun">{q.apoio}</p>}
          {q.img && <Midia img={q.img} fonte={q.fonte} zoom={setZoom} />}
          <p className="qz-enun">{q.enunciado}</p>
          <hr className="qz-sep" />
          {corpo}
          {q.tipo === 'discursiva' && res?.retorno && s !== 'nao' && <p className={cx('rx-retorno', `rx-retorno--${s}`)}>{res.retorno}</p>}
        </motion.div>
      </div>
      <footer className="qz-pe rx-pe">
        <Botao v="neutro" ic={<List />} className="rx-pe__lista" onClick={() => setGav(true)}>
          <span className="rx-pe__txt">Lista das questões</span>
        </Botao>
        <div className="qz-pe__bts">
          <Botao v="neutro" ic={<ArrowLeft />} disabled={i === 0} onClick={() => setI(i - 1)}>
            <span className="rx-pe__txt">Anterior</span>
          </Botao>
          {i < n - 1 ? (
            <Botao icFim={<ArrowRight />} onClick={() => setI(i + 1)}>
              Próximo
            </Botao>
          ) : (
            <Botao icFim={<ArrowRight />} onClick={sairRev}>
              Ver resultado
            </Botao>
          )}
        </div>
      </footer>
      <GavetaBaixo aberta={gav} onFechar={() => setGav(false)} alta rotulo="Suas questões">
        <div className="ec-gav__col rx-prog">
          <span className="ec-tag ec-tag--azul">Raio-X</span>
          <h2 className="ec-gav__tit">Suas questões</h2>
          <ul className="rx-linhas">
            {sit.map((st, k) => (
              <li key={k}>
                <button
                  type="button"
                  className={cx('rx-linha', k === i && 'rx-linha--atual')}
                  onClick={() => {
                    setGav(false)
                    setI(k)
                  }}
                >
                  <IconeStatus s={st} />
                  <b>Questão {k + 1}</b>
                  <span className={cx('ec-pil', `ec-pil--${ROT_STATUS[st].cor}`)}>{ROT_STATUS[st].txt}</span>
                  <ChevronRight className="rx-linha__seta" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </GavetaBaixo>
      <Lightbox src={zoom} onFechar={() => setZoom(null)} />
    </div>
  )
}
