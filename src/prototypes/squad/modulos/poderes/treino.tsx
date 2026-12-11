// Área de treino de poderes: questão no modo foco (sem casca) com o botão flutuante "Usar poder",
// o sheet "Escolha um poder", os modais de ativação (animação por poder), Luz Cósmica salvando,
// aviso de último poder, sem poderes, poderes esgotados e a lista de progresso.
import { AnimatePresence, motion, useDragControls } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Flag,
  GripVertical,
  List,
  MinusCircle,
  MoreHorizontal,
  RotateCcw,
  Timer,
  Volume2,
  X,
  XCircle,
  Zap,
  ZoomIn,
  LogOut,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useModulo, useSquad, useTelaCheia } from '../../nucleo/estado'
import { Arte, Botao, IcBotao, Modal, arte, cx, useRelogio } from '../../nucleo/ui'
import { useFala } from '../../quiz/voz'
import { PODER, PODERES, PONTOS_QUESTAO, QUESTOES_TREINO, USOS_EXEMPLO, textoCartas, type PoderId, type UsoPoder } from './dados'

type Resp = { alt: string; certa: boolean; pontos: number }
type ModalT = { tipo: 'ativado'; poder: PoderId; n?: number } | { tipo: 'salvo' } | { tipo: 'esgotados' } | null

const QS = QUESTOES_TREINO
const COTA = 3

/** estado inicial de cada atalho (todos abrem sozinhos com dados coerentes) */
function inicial(demo: string) {
  const s = {
    cota: COTA,
    ativos: {} as Record<string, PoderId>,
    elim: {} as Record<string, string[]>,
    erradasLuz: {} as Record<string, string[]>,
    resp: {} as Record<string, Resp>,
    sheet: false,
    sel: null as PoderId | null,
    modal: null as ModalT,
    lista: false,
    idx: 0,
  }
  const q1 = QS[0].id
  const poderDe = (sufixo: string): PoderId => (sufixo === 'missao' ? 'missao-arriscada' : sufixo === 'cartas' ? 'cartas-da-verdade' : 'luz-cosmica')
  if (demo === 'escolher') s.sheet = true
  if (demo.startsWith('selecionado-')) {
    s.sheet = true
    s.sel = poderDe(demo.split('-')[1])
  }
  if (demo.startsWith('ativado-') || demo.startsWith('ativo-')) {
    const p = poderDe(demo.split('-')[1])
    s.cota = COTA - 1
    s.ativos[q1] = p
    if (p === 'cartas-da-verdade') s.elim[q1] = ['C', 'D']
    if (demo.startsWith('ativado-')) s.modal = { tipo: 'ativado', poder: p, n: p === 'cartas-da-verdade' ? 2 : undefined }
  }
  if (demo === 'salvo-luz') {
    s.cota = COTA - 1
    s.ativos[q1] = 'luz-cosmica'
    s.erradasLuz[q1] = ['B']
    s.modal = { tipo: 'salvo' }
  }
  if (demo === 'ultimo') s.cota = 1
  if (demo === 'sem-poderes' || demo === 'esgotados') {
    s.cota = 0
    s.idx = 2
    s.ativos = { [QS[0].id]: 'luz-cosmica', [QS[1].id]: 'missao-arriscada' }
    s.resp = { [QS[0].id]: { alt: 'A', certa: true, pontos: PONTOS_QUESTAO }, [QS[1].id]: { alt: 'B', certa: true, pontos: PONTOS_QUESTAO * 2 } }
    if (demo === 'esgotados') s.modal = { tipo: 'esgotados' }
  }
  if (demo === 'lista') {
    s.cota = COTA - 1
    s.ativos[q1] = 'luz-cosmica'
    s.resp[q1] = { alt: 'A', certa: true, pontos: PONTOS_QUESTAO }
    s.lista = true
  }
  return s
}

export function AreaTreino({ demo }: { demo: string }) {
  useTelaCheia()
  const { ir, tela, aviso } = useSquad()
  const [, setM] = useModulo<{ usos: UsoPoder[] }>('poderes', { usos: USOS_EXEMPLO })
  const ini = useMemo(() => inicial(demo), [demo])
  const [cota, setCota] = useState(ini.cota)
  const [ativos, setAtivos] = useState(ini.ativos)
  const [elim, setElim] = useState(ini.elim)
  const [erradasLuz, setErradasLuz] = useState(ini.erradasLuz)
  const [resp, setResp] = useState(ini.resp)
  const [sheet, setSheet] = useState(ini.sheet)
  const [sel, setSel] = useState<PoderId | null>(ini.sel)
  const [modal, setModal] = useState<ModalT>(ini.modal)
  const [lista, setLista] = useState(ini.lista)
  const [idx, setIdx] = useState(ini.idx)
  const [dicaUltimo, setDicaUltimo] = useState(false)
  const [brilho, setBrilho] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [menu, setMenu] = useState(false)
  const [sair, setSair] = useState(false)
  const area = useRef<HTMLDivElement>(null)
  const rolagem = useRef<HTMLDivElement>(null)
  const fala = useFala()

  const q = QS[idx]
  const ativo = ativos[q.id]
  const r = resp[q.id]
  const respondidas = Object.keys(resp).length
  const seg = useRelogio(10 * 60, !sair, () => finalizar())

  // ao chegar numa questão com só 1 poder: aviso "Use com sabedoria"
  useEffect(() => {
    if (cota === 1 && !ativos[q.id] && !resp[q.id]) {
      setDicaUltimo(true)
      const t = window.setTimeout(() => setDicaUltimo(false), 4500)
      return () => window.clearTimeout(t)
    }
    setDicaUltimo(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, cota])

  useEffect(() => {
    rolagem.current?.scrollTo({ top: 0 })
    fala.parar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx])

  const registrarUso = (poder: PoderId, resultado: UsoPoder['resultado'], pontos?: number) =>
    setM((v) => {
      v.usos.unshift({ id: 'u' + Date.now(), poder, onde: 'Área de treino', questao: `Questão ${idx + 1}`, resultado, quando: 'Hoje', pontos })
      v.usos = v.usos.slice(0, 30)
    })

  const abrirPoder = () => {
    if (ativo) return aviso('info', `${PODER[ativo].nome} já está ativada`, 'É um poder por questão.')
    if (r) return aviso('info', 'Esta questão já foi respondida', 'Ative o poder antes de responder. Bora para a próxima!')
    if (cota <= 0) return setModal({ tipo: 'esgotados' })
    setDicaUltimo(false)
    setSel(null)
    setSheet(true)
  }

  const usarPoder = () => {
    if (!sel) return
    const p = sel
    let n: number | undefined
    if (p === 'cartas-da-verdade') {
      const erradas = q.alternativas.filter((a) => a.id !== q.correta).map((a) => a.id)
      n = Math.floor(Math.random() * 4) // 0 a 3, como no Handoff
      const sorteadas = [...erradas].sort(() => Math.random() - 0.5).slice(0, n)
      setElim((e) => ({ ...e, [q.id]: sorteadas }))
    }
    setAtivos((a) => ({ ...a, [q.id]: p }))
    setCota((v) => v - 1)
    setSheet(false)
    setModal({ tipo: 'ativado', poder: p, n })
  }

  const responder = (alt: string) => {
    if (r) return
    if ((elim[q.id] ?? []).includes(alt) || (erradasLuz[q.id] ?? []).includes(alt)) return
    const certa = alt === q.correta
    // Luz Cósmica: salva no primeiro erro
    if (!certa && ativo === 'luz-cosmica' && !(erradasLuz[q.id]?.length)) {
      setErradasLuz((e) => ({ ...e, [q.id]: [alt] }))
      setModal({ tipo: 'salvo' })
      return
    }
    const mult = ativo === 'missao-arriscada' ? 2 : 1
    const pontos = certa ? PONTOS_QUESTAO * mult : ativo === 'missao-arriscada' ? -PONTOS_QUESTAO * 2 : 0
    setResp((v) => ({ ...v, [q.id]: { alt, certa, pontos } }))
    if (ativo) registrarUso(ativo, ativo === 'luz-cosmica' && erradasLuz[q.id]?.length && certa ? 'salvo' : certa ? 'acertou' : 'errou', ativo === 'missao-arriscada' ? pontos : undefined)
  }

  function finalizar() {
    const questoes = QS.map((x, i) => ({ n: i + 1, status: resp[x.id] ? (resp[x.id].certa ? 'acertou' : 'errou') : 'errou', poder: ativos[x.id] }))
    const pontos = Object.values(resp).reduce((s, v) => s + v.pontos, 0)
    tela('resultado', { treino: true, questoes, usados: Object.keys(ativos).length, total: COTA, pontos })
  }

  const proximo = () => (idx < QS.length - 1 ? setIdx(idx + 1) : finalizar())
  const cor = ativo ? PODER[ativo] : null

  return (
    <div className="pd-q" style={cor ? ({ ['--pc' as string]: cor.cor, ['--pl' as string]: cor.corClara } as CSSProperties) : undefined}>
      {/* topo */}
      <header className="pd-q__topo">
        <h1>
          Questão {idx + 1} de {QS.length}
        </h1>
        <div className="pd-q__linha">
          <IcBotao rotulo="Sair do treino" borda onClick={() => setSair(true)}>
            <ArrowLeft />
          </IcBotao>
          <div className="pd-q__prog" role="progressbar" aria-valuenow={respondidas} aria-valuemax={QS.length}>
            <i style={{ width: `${(respondidas / QS.length) * 100}%` }} />
          </div>
          <IcBotao rotulo="Lista das questões" borda onClick={() => setLista(true)}>
            <List />
          </IcBotao>
          <IcBotao rotulo="Reportar questão" borda onClick={() => aviso('ok', 'Questão reportada', 'Obrigado! Nossa equipe vai revisar esta questão.')}>
            <Flag />
          </IcBotao>
          <div style={{ position: 'relative' }}>
            <IcBotao rotulo="Mais opções" borda onClick={() => setMenu((v) => !v)} aria-expanded={menu}>
              <MoreHorizontal />
            </IcBotao>
            {menu && (
              <div className="pd-menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenu(false)
                    tela('treino', { k: Date.now() })
                  }}
                >
                  <RotateCcw size={16} /> Recomeçar treino
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenu(false)
                    setSair(true)
                  }}
                >
                  <LogOut size={16} /> Sair do treino
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      <div className="pd-q__tempo">
        <Timer size={20} /> <span>Tempo restante do treino</span>
        <b>
          {Math.floor(seg / 60)}min {String(seg % 60).padStart(2, '0')}s
        </b>
      </div>

      {/* conteúdo */}
      <div className="pd-q__area" ref={area}>
        <div className="pd-q__rola" ref={rolagem}>
          <AnimatePresence mode="wait">
            <motion.div key={q.id} className="pd-q__col" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.22 }}>
              <div className="pd-q__selos">
                <span className="pd-pilula-treino">Área de treino</span>
                <span className="sq-mini">{q.disciplina} · os poderes daqui não saem da sua mochila</span>
              </div>
              <button
                type="button"
                className={cx('pd-audio', fala.tocando && 'pd-audio--on')}
                aria-label={fala.tocando ? 'Parar leitura' : 'Ouvir a questão'}
                onClick={() => (fala.tocando ? fala.parar() : fala.tocar([q.apoio, q.enunciado, ...q.alternativas.map((a) => `${a.id}. ${a.texto}`)].filter(Boolean).join(' ')))}
              >
                <Volume2 size={18} />
              </button>
              {q.apoio && <p className="pd-q__apoio">{q.apoio}</p>}
              {q.img && (
                <figure className="pd-q__fig">
                  <img src={arte(q.img)} alt="Charge: Pare de queimar lixo. Essa fumaça prejudica a saúde das pessoas!" />
                  <button type="button" className="pd-q__lupa" aria-label="Ampliar imagem" onClick={() => setZoom(true)}>
                    <ZoomIn size={20} />
                  </button>
                  {q.fonte && <figcaption>{q.fonte}</figcaption>}
                </figure>
              )}
              <p className="pd-q__enun">{q.enunciado}</p>
              <hr className="pd-q__div" />
              <div className="pd-alts" role="radiogroup" aria-label="Alternativas">
                <AnimatePresence initial={false}>
                  {q.alternativas
                    .filter((a) => !(elim[q.id] ?? []).includes(a.id))
                    .map((a) => {
                      const riscada = (erradasLuz[q.id] ?? []).includes(a.id)
                      const marcada = r?.alt === a.id
                      const certaMostrar = r && a.id === q.correta
                      return (
                        <motion.button
                          key={a.id}
                          layout
                          type="button"
                          role="radio"
                          aria-checked={marcada}
                          disabled={!!r || riscada}
                          className={cx('pd-alt', riscada && 'pd-alt--riscada', marcada && (r.certa ? 'pd-alt--certa' : 'pd-alt--errada'), !marcada && certaMostrar && 'pd-alt--gabarito')}
                          onClick={() => responder(a.id)}
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.6, rotateY: 90, transition: { duration: 0.45 } }}
                        >
                          <span className="pd-alt__letra">{a.id}</span>
                          <span className="pd-alt__txt">{a.texto}</span>
                          {marcada && (r.certa ? <CheckCircle2 className="pd-alt__ic" /> : <XCircle className="pd-alt__ic" />)}
                        </motion.button>
                      )
                    })}
                </AnimatePresence>
              </div>
              <AnimatePresence>
                {r && (
                  <motion.div className={cx('pd-feed', r.certa ? 'pd-feed--ok' : 'pd-feed--erro')} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} role="status">
                    {r.certa ? <CheckCircle2 /> : <XCircle />}
                    <span>
                      <b>{r.certa ? (ativo === 'missao-arriscada' ? 'Missão cumprida!' : 'Você acertou!') : ativo === 'missao-arriscada' ? 'A missão falhou…' : 'Não foi desta vez.'}</b>{' '}
                      {r.pontos > 0 && `+${r.pontos} pontos${ativo === 'missao-arriscada' ? ' (dobro!)' : ''}. `}
                      {r.pontos < 0 && `${r.pontos} pontos (perdeu o dobro). `}
                      {!r.certa && `A resposta certa é a ${q.correta}.`}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* barra de luz do poder ativo */}
        {cor && (
          <div className="pd-luz" key={`${q.id}-${brilho}`} aria-hidden>
            <i />
            <i />
          </div>
        )}

        {/* botão flutuante arrastável */}
        <BotaoPoder area={area} cota={cota} ativo={ativo} onClick={abrirPoder} dicaUltimo={dicaUltimo} key={q.id} />
      </div>

      {/* rodapé */}
      <footer className="pd-q__rodape">
        <Botao v="neutro" ic={<List />} onClick={() => setLista(true)} className="pd-q__lista-bt">
          <span className="pd-some-cel">Lista das questões</span>
        </Botao>
        <div className="pd-q__nav">
          <Botao v="neutro" ic={<ArrowLeft />} disabled={idx === 0} onClick={() => setIdx(idx - 1)}>
            Anterior
          </Botao>
          <Botao icFim={<ArrowRight />} onClick={proximo}>
            {idx === QS.length - 1 ? 'Finalizar' : 'Próximo'}
          </Botao>
        </div>
      </footer>

      {/* sheet: escolha um poder */}
      <Folha aberta={sheet} onFechar={() => setSheet(false)} rotulo="Escolha um poder">
        <div className="pd-folha__corpo">
          <Arte n="poderes/raio-escolha-poder" className="pd-folha__raio" />
          <h2 className="pd-folha__tit">Escolha um poder</h2>
          <p className="pd-folha__sub">Escolha um poder para usar nesta pergunta</p>
          <div className="pd-escolha" role="radiogroup" aria-label="Poderes">
            {PODERES.map((p) => (
              <motion.button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={sel === p.id}
                className={cx('pd-escolha__c', sel === p.id && 'pd-escolha__c--sel')}
                style={{ ['--pc' as string]: p.cor, ['--pf' as string]: p.corFundo } as CSSProperties}
                onClick={() => setSel(p.id)}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.1 }}
              >
                {sel === p.id && (
                  <span className="pd-escolha__ok">
                    <Check size={16} strokeWidth={3} />
                  </span>
                )}
                <Arte n={p.arte} />
                <b>{p.nome}</b>
                <small>{p.descricao}</small>
              </motion.button>
            ))}
          </div>
        </div>
        <div className="pd-folha__pe">
          <Botao disabled={!sel} icFim={<ArrowRight />} onClick={usarPoder}>
            Usar poder
          </Botao>
        </div>
      </Folha>

      {/* sheet: progresso */}
      <Folha aberta={lista} onFechar={() => setLista(false)} rotulo="Progresso do treino">
        <div className="pd-folha__corpo">
          <span className="pd-pilula-azul">Área de treino</span>
          <h2 className="pd-folha__tit">Progresso do treino</h2>
          <p className="pd-folha__sub">
            <b>{respondidas}</b> de <b>{QS.length} questões</b> respondidas
          </p>
          <ul className="pd-prog">
            {QS.map((x, i) => {
              const rx = resp[x.id]
              const px = ativos[x.id]
              return (
                <li key={x.id}>
                  <button
                    type="button"
                    className={cx(i === idx && 'pd-prog--atual')}
                    onClick={() => {
                      setIdx(i)
                      setLista(false)
                    }}
                  >
                    {rx ? <CheckCircle2 className="pd-prog__ok" /> : <MinusCircle className="pd-prog__nao" />}
                    <b>Questão {i + 1}</b>
                    {px && (
                      <span className="pd-dica" data-dica={`${PODER[px].nome} utilizado`} tabIndex={0}>
                        <Arte n={PODER[px].mini} />
                      </span>
                    )}
                    <span className={cx('pd-prog__selo', rx && 'pd-prog__selo--ok')}>{rx ? 'Respondeu' : 'Não respondeu'}</span>
                    <ChevronRight className="pd-prog__seta" />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </Folha>

      {/* modais */}
      <ModalPoder modal={modal} onFechar={() => {
        if (modal?.tipo === 'ativado') setBrilho((b) => b + 1)
        setModal(null)
      }} />

      <Modal aberto={zoom} onFechar={() => setZoom(false)} tam="l" rotulo="Imagem ampliada">
        {q.img && <img src={arte(q.img)} alt="" style={{ width: '100%', borderRadius: 12 }} />}
      </Modal>

      <Modal aberto={sair} onFechar={() => setSair(false)} centro rotulo="Sair do treino">
        <Arte n="poderes/raio-escolha-poder" className="sq-modal__arte" />
        <h2 className="sq-h2">Sair da área de treino?</h2>
        <p className="sq-sub">Tudo bem! Os poderes do treino não saem da sua mochila, então pode voltar quando quiser.</p>
        <div className="sq-modal__acoes">
          <Botao v="neutro" onClick={() => setSair(false)}>
            Continuar treinando
          </Botao>
          <Botao
            onClick={() => {
              setSair(false)
              ir('poderes')
            }}
          >
            Sair
          </Botao>
        </div>
      </Modal>
    </div>
  )
}

/* ------------------------------------------------------------ botão flutuante */
function BotaoPoder({ area, cota, ativo, onClick, dicaUltimo }: { area: React.RefObject<HTMLDivElement | null>; cota: number; ativo?: PoderId; onClick: () => void; dicaUltimo: boolean }) {
  const ctrl = useDragControls()
  const arrastou = useRef(false)
  const [hover, setHover] = useState(false)
  const p = ativo ? PODER[ativo] : null
  const sem = !p && cota <= 0
  const mostraDica = !p && cota === 1 && (dicaUltimo || hover)
  return (
    <motion.div
      className="pd-flut"
      drag
      dragControls={ctrl}
      dragListener={false}
      dragMomentum={false}
      dragConstraints={area}
      dragElastic={0.05}
      onDragStart={() => (arrastou.current = true)}
      onDragEnd={() => window.setTimeout(() => (arrastou.current = false), 50)}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <AnimatePresence>
        {mostraDica && (
          <motion.div className="pd-flut__dica" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} role="status">
            Resta apenas 1 poder.
            <br />
            Use com sabedoria.
          </motion.div>
        )}
      </AnimatePresence>
      <div
        className={cx('pd-flut__c', p && 'pd-flut__c--ativo', sem && 'pd-flut__c--sem')}
        style={p ? ({ ['--pc' as string]: p.cor, ['--pl' as string]: p.corClara } as CSSProperties) : undefined}
      >
        <span className="pd-flut__pega" onPointerDown={(e) => ctrl.start(e)} title="Arraste para mover" aria-label="Arrastar botão de poder">
          <GripVertical size={18} />
        </span>
        <button
          type="button"
          className="pd-flut__bt"
          onClick={() => !arrastou.current && onClick()}
          aria-label={p ? `${p.nome} ativada` : sem ? 'Sem poderes' : `Usar poder, ${cota} disponíveis`}
        >
          {p ? (
            <>
              <Arte n={p.mini} className="pd-flut__mini" />
              <span className="pd-flut__txt">
                <b>{p.nome}</b>
                <small>Ativada</small>
              </span>
            </>
          ) : (
            <>
              <Zap className="pd-flut__raio" fill="currentColor" />
              <b className="pd-flut__rot">{sem ? 'Sem poderes' : 'Usar poder'}</b>
              <span className={cx('pd-flut__n', cota === 1 && 'pd-flut__n--um', sem && 'pd-flut__n--zero')}>{cota}</span>
            </>
          )}
        </button>
      </div>
    </motion.div>
  )
}

/* ------------------------------------------------------------ bottom sheet */
function Folha({ aberta, onFechar, rotulo, children }: { aberta: boolean; onFechar: () => void; rotulo: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!aberta) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberta, onFechar])
  return createPortal(
    <AnimatePresence>
      {aberta && (
        <motion.div className="pd-folha-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
          <motion.div
            className="pd-folha"
            role="dialog"
            aria-modal="true"
            aria-label={rotulo}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'tween', duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <button type="button" className="pd-folha__fechar" onClick={onFechar}>
              Fechar <X size={18} />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    (document.querySelector('.sq') as HTMLElement) ?? document.body,
  )
}

/* ------------------------------------------------------------ modais de poder */
function ModalPoder({ modal, onFechar }: { modal: ModalT; onFechar: () => void }) {
  useEffect(() => {
    if (!modal) return
    const k = (e: KeyboardEvent) => (e.key === 'Escape' || e.key === 'Enter') && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [modal, onFechar])
  const p = modal?.tipo === 'ativado' ? PODER[modal.poder] : modal?.tipo === 'salvo' ? PODER['luz-cosmica'] : null
  const titulo =
    modal?.tipo === 'ativado' ? p!.ativado.titulo : modal?.tipo === 'salvo' ? 'Você foi salvo pela Luz Cósmica!' : 'Seus poderes acabaram!'
  const texto =
    modal?.tipo === 'ativado'
      ? modal.poder === 'cartas-da-verdade'
        ? textoCartas(modal.n ?? 2)
        : p!.ativado.texto
      : modal?.tipo === 'salvo'
        ? 'Essa resposta não está certa, mas você ainda pode tentar mais uma vez!'
        : 'Você já usou todos os poderes disponíveis.'
  const botao = modal?.tipo === 'salvo' ? 'Tentar de novo!' : 'Entendi'
  return createPortal(
    <AnimatePresence>
      {modal && (
        <motion.div
          className={cx('pd-mveu', !p && 'pd-mveu--cinza')}
          style={p ? ({ ['--pc' as string]: p.cor } as CSSProperties) : undefined}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onFechar()}
        >
          <motion.div className="pd-mcard" role="dialog" aria-modal="true" aria-label={titulo} initial={{ scale: 0.85, y: 20, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ type: 'spring', damping: 18, stiffness: 260 }}>
            {p ? <TilePoder id={modal?.tipo === 'ativado' ? modal.poder : 'luz-cosmica'} /> : <Arte n="poderes/raio-esgotado" className="pd-mcard__esgotado" />}
            <h2>{titulo}</h2>
            <p>{texto}</p>
            <Botao cheio onClick={onFechar} autoFocus>
              {botao}
            </Botao>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    (document.querySelector('.sq') as HTMLElement) ?? document.body,
  )
}

/** tile com gradiente e animação exclusiva de cada poder */
function TilePoder({ id }: { id: PoderId }) {
  const p = PODER[id]
  const anim =
    id === 'luz-cosmica'
      ? { initial: { scale: 0.3, rotate: -30 }, animate: { scale: [0.3, 1.15, 1], rotate: [-30, 10, 0] } }
      : id === 'missao-arriscada'
        ? { initial: { y: 40, x: -30, rotate: -25 }, animate: { y: [40, -10, 0], x: [-30, 8, 0], rotate: [-25, 6, 0] } }
        : { initial: { rotateY: 180, scale: 0.6 }, animate: { rotateY: [180, 0], scale: [0.6, 1] } }
  return (
    <div className={cx('pd-tile', `pd-tile--${id}`)} style={{ ['--pc' as string]: p.cor, ['--pl' as string]: p.corClara } as CSSProperties}>
      {Array.from({ length: 8 }, (_, i) => (
        <motion.i
          key={i}
          className="pd-tile__faisca"
          style={{ ['--a' as string]: `${i * 45}deg` } as CSSProperties}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 1, 0], scale: [0, 1, 0.4] }}
          transition={{ duration: 1.2, delay: 0.25 + i * 0.04, repeat: id === 'luz-cosmica' ? Infinity : 0, repeatDelay: 0.8 }}
        />
      ))}
      <motion.img src={arte(p.arte)} alt="" initial={anim.initial} animate={anim.animate} transition={{ duration: 0.8, ease: 'easeOut' }} />
    </div>
  )
}
