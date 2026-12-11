// Tela de prova (modo foco, sem casca): cronômetro, navegação livre entre questões, poderes,
// lista de progresso, saída com confirmação, antifraude (troca de aba/tela), tempo esgotado e conexão.
import { AnimatePresence, motion, useDragControls } from 'framer-motion'
import { ArrowLeft, ArrowRight, Ellipsis, Flag, GripVertical, List, LogOut, MonitorX, Timer, TriangleAlert, Volume2, WifiOff, Zap } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSquad, useTelaCheia } from '../../nucleo/estado'
import { Arte, Barra, Botao, Chip, cx } from '../../nucleo/ui'
import { Folha, Hexagono, LinhaQuestao, ModalPG, PilulaTempo, Zoom } from './comum'
import {
  LIMITE_PODERES,
  LIMITE_SAIDAS,
  PODER,
  PODERES,
  corrigir,
  estoqueDe,
  hoje,
  materiasDa,
  respondida,
  type Ctl,
  type PoderId,
  type Prova,
  type Sessao,
} from './dados'
import { CorpoQuestao, useOuvir } from './questao-corpo'

type Camada =
  | null
  | 'poderes'
  | 'ativado'
  | 'luz-salvo'
  | 'esgotados'
  | 'progresso'
  | 'sair'
  | 'aviso-bloqueio'
  | 'bloqueada'
  | 'tempo'
  | 'conexao'
  | 'sem-conexao'
  | 'reportar'

/** conclui a prova: corrige, guarda a nota na atividade, premia e abre o resultado */
export function useConcluir(prova: Prova, s: Sessao, mudar: Ctl['mudar'], irTela: Ctl['irTela']) {
  const { set, premiar } = useSquad()
  return useCallback(
    (fim: 'enviada' | 'tempo' | 'bloqueada', restanteSeg: number) => {
      const corr = corrigir(prova, s)
      const premio = fim !== 'bloqueada' && corr.pontos > 0 ? { pontos: corr.pontos, estrelas: corr.estrelas } : undefined
      mudar((x) => {
        x.status = 'concluida'
        x.fim = fim
        x.concluidaEm = hoje()
        x.tempoUsado = Math.max(1, Math.min(prova.duracao, Math.round(prova.duracao - Math.max(0, restanteSeg))))
        x.notaLiberada = true
        x.premio = premio
      })
      set((c) => {
        const id = prova.atividade ?? prova.id
        const at = c.atividades.find((a) => a.id === id)
        if (at) {
          at.status = 'concluida'
          at.nota = corr.nota
          at.prazo = 'Finalizada'
        } else
          c.atividades.push({
            id,
            tipo: 'prova-genial',
            titulo: prova.titulo,
            disciplina: materiasDa(prova)
              .map((d) => d.nome)
              .join(', '),
            prazo: 'Finalizada',
            dias: 0,
            professor: prova.professor,
            status: 'concluida',
            nota: corr.nota,
          })
      })
      if (premio) premiar({ ...premio, motivo: 'Prova Genial' })
      irTela('resultado')
    },
    [prova, s, mudar, irTela, set, premiar],
  )
}

export function TelaQuestao({ prova, s, mudar, irTela, camada0 }: Ctl) {
  useTelaCheia()
  const { c, set, aviso } = useSquad()
  const qs = prova.questoes
  const n = qs.length
  const atual = Math.min(Math.max(0, s.atual), n - 1)
  const q = qs[atual]
  const r = s.respostas[q.id]
  const multi = materiasDa(prova).length > 1

  const [camada, setCamada] = useState<Camada>(() => {
    const base = (camada0?.split(':')[0] ?? null) as Camada
    return base
  })
  const [poderSel, setPoderSel] = useState<PoderId | null>(() => (camada0?.startsWith('poderes:') ? (camada0.split(':')[1] as PoderId) : null))
  const [zoom, setZoom] = useState<string | null>(null)
  const [menu, setMenu] = useState(false)
  const [cacando, setCacando] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [dicaUltimo, setDicaUltimo] = useState(false)
  const [simulandoRede, setSimulandoRede] = useState(false)
  const concluir = useConcluir(prova, s, mudar, irTela)
  const { ouvir } = useOuvir()

  /* ---------------- cronômetro (o tempo corre mesmo fora da prova) */
  const [agora, setAgora] = useState(() => Date.now())
  const rodando = s.status === 'andamento' && !s.bloqueada
  useEffect(() => {
    if (!rodando) return
    const t = window.setInterval(() => setAgora(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [rodando])
  const restante = Math.max(0, Math.round((s.fimEm - agora) / 1000))
  const esgotou = rodando && restante <= 0
  useEffect(() => {
    if (esgotou && camada !== 'tempo' && camada !== 'bloqueada') {
      setCamada('tempo')
      setMenu(false)
    }
  }, [esgotou, camada])

  /* ---------------- poderes */
  const estoque = estoqueDe(c.poderes)
  const totalEstoque = Object.values(estoque).reduce((a, b) => a + b, 0)
  const usados = Object.keys(s.poderes).length
  const restantesPoder = Math.max(0, Math.min(LIMITE_PODERES - usados, totalEstoque))
  const poderQ = s.poderes[q.id]
  const infoPoder = poderQ ? PODER[poderQ] : undefined

  useEffect(() => {
    // aviso de último poder ao chegar numa questão
    if (restantesPoder === 1 && !poderQ && q.tipo === 'multipla') {
      setDicaUltimo(true)
      const t = window.setTimeout(() => setDicaUltimo(false), 5000)
      return () => window.clearTimeout(t)
    }
    setDicaUltimo(false)
  }, [q.id, restantesPoder, poderQ, q.tipo])

  const usarPoder = (id: PoderId) => {
    set((x) => {
      const e = estoqueDe(x.poderes)
      e[id] = Math.max(0, e[id] - 1)
      x.poderes = { ...x.poderes, ...e }
    })
    mudar((x) => {
      x.poderes[q.id] = id
    })
    setPoderSel(null)
    setCamada('ativado')
  }

  /* ---------------- respostas */
  const respondidas = qs.filter((qq) => respondida(qq, s.respostas[qq.id])).length
  const pendentes = qs.map((qq, i) => (respondida(qq, s.respostas[qq.id]) ? -1 : i)).filter((i) => i >= 0)
  const tudo = pendentes.length === 0

  const escolher = (alt: string) => {
    if (q.tipo !== 'multipla') return
    // Luz Cósmica: errou → nova chance (uma vez por questão)
    if (poderQ === 'luz-cosmica' && !s.luzSalvou[q.id] && alt !== q.correta) {
      mudar((x) => {
        x.luzSalvou[q.id] = true
        x.respostas[q.id] = { eliminadas: [alt] }
      })
      setCamada('luz-salvo')
      return
    }
    mudar((x) => {
      x.respostas[q.id] = { ...(x.respostas[q.id] ?? {}), alt }
    })
  }
  const escrever = (texto: string) =>
    mudar((x) => {
      x.respostas[q.id] = { ...(x.respostas[q.id] ?? {}), texto }
    })
  const virarCarta = () => {
    if (!r?.alt) return
    mudar((x) => {
      x.carta[q.id] = r.alt!
    })
  }

  /* ---------------- navegação */
  const irPara = (i: number, manual = true) => {
    if (manual) setCacando(false)
    mudar((x) => {
      x.atual = i
      if (atual === 0) x.dicaLista = true
    })
    document.querySelector('.pg-q__corpo')?.scrollTo({ top: 0 })
  }
  const ultima = atual === n - 1
  const finalizar = tudo && (ultima || cacando)
  const proximo = () => {
    if (finalizar) {
      setEnviando(true)
      window.setTimeout(() => concluir('enviada', restante), 900)
      return
    }
    if (!ultima && !cacando) return irPara(atual + 1, false)
    // regra do Handoff: da última questão, PRÓXIMO leva à próxima pendente em ordem crescente
    const outras = pendentes.filter((i) => i !== atual)
    const prox = outras.find((i) => i > atual) ?? outras[0]
    if (prox === undefined) return
    setCacando(true)
    irPara(prox, false)
  }

  /* ---------------- antifraude */
  const saidasRef = useRef(s.saidas)
  saidasRef.current = s.saidas
  const registrarSaida = useCallback(
    (origem: 'aba' | 'simulada' | 'botao') => {
      const k = saidasRef.current + 1
      saidasRef.current = k
      mudar((x) => {
        x.saidas = k
        if (k >= LIMITE_SAIDAS) x.bloqueada = true
      })
      setMenu(false)
      if (k >= LIMITE_SAIDAS) setCamada('bloqueada')
      else if (origem !== 'botao') {
        if (k === LIMITE_SAIDAS - 1) setCamada('aviso-bloqueio')
        else aviso('aviso', 'Você saiu da tela da prova', `Saída ${k} de ${LIMITE_SAIDAS}. Na ${LIMITE_SAIDAS}ª saída a prova é bloqueada e enviada.`)
      }
      return k
    },
    [mudar, aviso],
  )
  useEffect(() => {
    if (!rodando) return
    const vis = () => {
      if (document.visibilityState === 'hidden') registrarSaida('aba')
    }
    document.addEventListener('visibilitychange', vis)
    return () => document.removeEventListener('visibilitychange', vis)
  }, [rodando, registrarSaida])

  const sair = () => {
    const k = registrarSaida('botao')
    if (k < LIMITE_SAIDAS) {
      setCamada(null)
      irTela('missao')
    }
  }

  /* ---------------- conexão */
  useEffect(() => {
    const off = () => setCamada('conexao')
    const on = () => {
      setCamada((v) => (v === 'conexao' || v === 'sem-conexao' ? null : v))
      aviso('ok', 'Conexão de volta!', 'Pode continuar a prova normalmente.')
    }
    window.addEventListener('offline', off)
    window.addEventListener('online', on)
    return () => {
      window.removeEventListener('offline', off)
      window.removeEventListener('online', on)
    }
  }, [aviso])
  useEffect(() => {
    if (camada !== 'conexao' || !simulandoRede) return
    const t = window.setTimeout(() => setCamada('sem-conexao'), 3500)
    return () => window.clearTimeout(t)
  }, [camada, simulandoRede])

  /* ---------------- dica da lista (primeiro acesso) */
  const dicaLista = !s.dicaLista && atual === 0 && camada === null
  useEffect(() => {
    if (!dicaLista) return
    const t = window.setTimeout(
      () =>
        mudar((x) => {
          x.dicaLista = true
        }),
      6000,
    )
    return () => window.clearTimeout(t)
  }, [dicaLista, mudar])
  const abrirLista = () => {
    if (!s.dicaLista)
      mudar((x) => {
        x.dicaLista = true
      })
    setCamada('progresso')
  }

  /* ---------------- menu ⋯ fecha ao clicar fora */
  const menuRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!menu) return
    const f = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenu(false)
    window.addEventListener('mousedown', f)
    return () => window.removeEventListener('mousedown', f)
  }, [menu])

  const raizRef = useRef<HTMLDivElement>(null)
  const arrasto = useDragControls()
  const progresso = (respondidas / n) * 100
  const tomAtivo = infoPoder?.tom

  return (
    <div ref={raizRef} className={cx('pg-q', tomAtivo && `pg-q--${tomAtivo}`)}>
      {/* ---------------- cabeçalho */}
      <header className="pg-q__cab">
        <h1 className="pg-q__tit">
          Questão {atual + 1} de {n}
        </h1>
        <div className="pg-q__linha">
          <button type="button" className="pg-qbt" aria-label="Sair da prova" title="Sair da prova" onClick={() => setCamada('sair')}>
            <ArrowLeft />
          </button>
          <Barra valor={progresso} cor="var(--teal)" style={{ flex: 1, minWidth: 0 }} />
          <div className="pg-q__acoes">
            <span className="pg-ancora">
              <button type="button" className="pg-qbt" aria-label="Lista das questões" title="Lista das questões" onClick={abrirLista}>
                <List />
              </button>
              <AnimatePresence>
                {dicaLista && (
                  <motion.span className="pg-dica pg-dica--baixo" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status">
                    Clique aqui para abrir a lista de questões
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
            <button type="button" className="pg-qbt pg-so-largo" aria-label="Reportar problema na questão" title="Reportar problema" onClick={() => setCamada('reportar')}>
              <Flag />
            </button>
            <div className="pg-ancora" ref={menuRef}>
              <button type="button" className={cx('pg-qbt', menu && 'pg-qbt--on')} aria-label="Mais opções" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
                <Ellipsis />
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div className="pg-menu" role="menu" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }}>
                    <button type="button" role="menuitem" onClick={() => (setMenu(false), ouvir([q.apoio, q.enunciado].filter(Boolean).join('. ')))}>
                      <Volume2 /> Ouvir a questão
                    </button>
                    <button type="button" role="menuitem" onClick={() => (setMenu(false), setCamada('reportar'))}>
                      <Flag /> Reportar problema
                    </button>
                    <span className="pg-menu__sep">Protótipo</span>
                    <button type="button" role="menuitem" onClick={() => registrarSaida('simulada')}>
                      <MonitorX /> Simular saída da tela
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenu(false)
                        setSimulandoRede(true)
                        setCamada('conexao')
                      }}
                    >
                      <WifiOff /> Simular queda de conexão
                    </button>
                    <button type="button" role="menuitem" onClick={() => (setMenu(false), mudar((x) => void (x.fimEm = Date.now() + 20 * 1000)))}>
                      <Timer /> Pular para os 20s finais
                    </button>
                    <button type="button" role="menuitem" onClick={() => (setMenu(false), setCamada('sair'))}>
                      <LogOut /> Sair da prova
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* ---------------- cronômetro */}
      <div className="pg-q__timer">
        <Timer /> <span>Tempo restante da prova</span> <PilulaTempo seg={restante} />
        {s.saidas > 0 && (
          <span className="pg-q__saidas" title="Saídas da prova">
            <TriangleAlert /> {s.saidas}/{LIMITE_SAIDAS} saídas
          </span>
        )}
      </div>

      {/* ---------------- corpo */}
      <main className="pg-q__corpo">
        <AnimatePresence mode="wait">
          <motion.div key={q.id} className="pg-q__col" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.2 }}>
            <CorpoQuestao
              q={q}
              r={r}
              modo="responder"
              multi={multi}
              onAlt={escolher}
              onTexto={escrever}
              onZoom={setZoom}
              cartaAlt={s.carta[q.id]}
              luzEliminadas={r?.eliminadas}
            />
            {poderQ === 'cartas-da-verdade' && q.tipo === 'multipla' && (
              <CaixaCartas revelada={s.carta[q.id]} certa={s.carta[q.id] === q.correta} letra={s.carta[q.id] ? 'ABCD'[q.alternativas.findIndex((a) => a.id === s.carta[q.id])] : undefined} podeVirar={!!r?.alt} onVirar={virarCarta} />
            )}
            {poderQ === 'missao-arriscada' && (
              <div className="pg-aviso-poder pg-aviso-poder--missao">
                <Arte n={PODER['missao-arriscada'].mini} /> <span>Missão Arriscada nesta questão: acertou, vale o dobro; errou, perde os pontos dela.</span>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ---------------- botão flutuante de poder (arrastável pela alça) */}
      <motion.div className="pg-poderbt-wrap" drag dragControls={arrasto} dragListener={false} dragMomentum={false} dragConstraints={raizRef} dragElastic={0.05}>
        <AnimatePresence>
          {dicaUltimo && (
            <motion.span className="pg-dica pg-dica--cima" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status">
              Resta apenas 1 poder. Use com sabedoria.
            </motion.span>
          )}
        </AnimatePresence>
        <div className={cx('pg-poderbt', infoPoder && `pg-poderbt--${infoPoder.tom}`, !infoPoder && restantesPoder === 0 && 'pg-poderbt--sem', q.tipo !== 'multipla' && !infoPoder && 'pg-poderbt--off')}>
          <span className="pg-poderbt__alca" onPointerDown={(e) => arrasto.start(e)} aria-label="Arrastar botão de poder" title="Arraste para mover">
            <GripVertical />
          </span>
          {infoPoder ? (
            <span className="pg-poderbt__ativo">
              <Arte n={infoPoder.mini} />
              <span>
                <b>{infoPoder.nome}</b>
                <small>Ativada</small>
              </span>
            </span>
          ) : (
            <button
              type="button"
              className="pg-poderbt__bt"
              onClick={() => {
                setDicaUltimo(false)
                if (q.tipo !== 'multipla') return aviso('info', 'Poderes só nas questões de alternativas', 'Nesta questão você escreve a resposta, então os poderes não funcionam aqui.')
                if (restantesPoder === 0) return setCamada('esgotados')
                setCamada('poderes')
              }}
            >
              <Zap className="pg-poderbt__raio" />
              <span className="pg-poderbt__rot">{restantesPoder === 0 ? 'Sem poderes' : 'Usar poder'}</span>
              <span className={cx('pg-poderbt__n', restantesPoder === 1 && 'pg-poderbt__n--1')}>{restantesPoder}</span>
            </button>
          )}
        </div>
      </motion.div>

      {/* ---------------- rodapé */}
      <footer className="pg-q__rodape">
        <Botao v="contorno" className="pg-bt-lista" ic={<List />} onClick={abrirLista} aria-label="Lista das questões">
          <span className="pg-so-largo">Lista das questões</span>
        </Botao>
        <span className="sq-esp" />
        <Botao v="contorno" ic={<ArrowLeft />} disabled={atual === 0} onClick={() => irPara(atual - 1)} aria-label="Questão anterior">
          <span className="pg-so-largo">Anterior</span>
        </Botao>
        <Botao icFim={<ArrowRight />} onClick={proximo} carregando={enviando} className={cx(finalizar && 'pg-bt-final')}>
          {enviando ? 'Enviando…' : finalizar ? 'Finalizar' : 'Próximo'}
        </Botao>
      </footer>

      {/* ================= camadas ================= */}
      <Folha
        aberta={camada === 'poderes'}
        onFechar={() => (setCamada(null), setPoderSel(null))}
        rotulo="Escolha um poder"
        rodape={
          <Botao icFim={<ArrowRight />} disabled={!poderSel} onClick={() => poderSel && usarPoder(poderSel)}>
            Usar poder
          </Botao>
        }
      >
        <div className="pg-escolha">
          <motion.span className="pg-escolha__raio" initial={{ rotate: -20, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', damping: 9 }}>
            <Arte n="poderes/raio-escolha-poder" />
          </motion.span>
          <h2 className="pg-folha__tit">Escolha um poder</h2>
          <p className="pg-folha__sub">
            Escolha um poder para usar nesta pergunta · você ainda pode usar {restantesPoder} de {LIMITE_PODERES} nesta prova
          </p>
          <div className="pg-escolha__cards">
            {PODERES.map((p, i) => {
              const tem = estoque[p.id]
              const sel = poderSel === p.id
              return (
                <motion.button
                  key={p.id}
                  type="button"
                  className={cx('pg-pcard', `pg-pcard--${p.tom}`, sel && 'pg-pcard--sel')}
                  disabled={!tem}
                  aria-pressed={sel}
                  onClick={() => setPoderSel(p.id)}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * i }}
                  whileHover={tem ? { y: -3 } : undefined}
                >
                  {sel && <span className="pg-pcard__ok">✓</span>}
                  <span className="pg-pcard__arte">
                    <Arte n={p.arte} />
                  </span>
                  <b>{p.nome}</b>
                  <span className="pg-pcard__desc">{p.desc}</span>
                  <span className="pg-pcard__qtd">{tem ? `Você tem ${tem}` : 'Esgotado'}</span>
                </motion.button>
              )
            })}
          </div>
        </div>
      </Folha>

      <ModalPG aberto={camada === 'ativado' && !!infoPoder} tile tom={infoPoder?.tom} arte={infoPoder?.arte} titulo={infoPoder?.ativadoTitulo ?? ''} texto={infoPoder?.ativadoTexto}>
        <Botao cheio onClick={() => setCamada(null)}>
          Entendi
        </Botao>
      </ModalPG>

      <ModalPG aberto={camada === 'luz-salvo'} tile tom="luz" arte={PODER['luz-cosmica'].arte} titulo="Você foi salvo pela Luz Cósmica!" texto="Essa resposta não está certa, mas você ainda pode tentar mais uma vez!">
        <Botao cheio onClick={() => setCamada(null)}>
          Tentar de novo!
        </Botao>
      </ModalPG>

      <ModalPG
        aberto={camada === 'esgotados'}
        arte="poderes/raio-esgotado"
        titulo="Seus poderes acabaram!"
        texto={usados >= LIMITE_PODERES ? `Você já usou os ${LIMITE_PODERES} poderes permitidos nesta prova.` : 'Você já usou todos os poderes disponíveis. Ganhe mais nas atividades da plataforma.'}
        onFechar={() => setCamada(null)}
      >
        <Botao cheio onClick={() => setCamada(null)}>
          Entendi
        </Botao>
      </ModalPG>

      <Folha
        aberta={camada === 'progresso'}
        onFechar={() => setCamada(null)}
        rotulo="Progresso da avaliação"
        rodape={
          tudo ? (
            <Botao icFim={<ArrowRight />} onClick={() => (setCamada(null), setEnviando(true), window.setTimeout(() => concluir('enviada', restante), 900))}>
              Finalizar prova
            </Botao>
          ) : undefined
        }
      >
        <div className="pg-prog">
          <span className="pg-tag">PROVA GENIAL</span>
          <h2 className="pg-folha__tit">Progresso da avaliação</h2>
          <p className="pg-folha__sub">
            <b>{respondidas}</b> de <b>{n} questões</b> respondidas
          </p>
          {!tudo && (ultima || cacando || respondidas >= n - 3) && (
            <div className="pg-alerta">
              <TriangleAlert />
              <span>
                <b>Ainda há questões sem resposta</b>
                Responda todas as questões para concluir e entregar a prova.
              </span>
            </div>
          )}
          <div className="pg-prog__lista">
            {(multi ? materiasDa(prova) : [null]).map((d) => (
              <div key={d?.id ?? 'todas'} className="pg-prog__grupo">
                {d && (
                  <span className="pg-prog__materia">
                    <Hexagono d={d} t="p" /> {d.nome}
                  </span>
                )}
                {qs.map((qq, i) =>
                  d && qq.materia !== d.id ? null : (
                    <LinhaQuestao
                      key={qq.id}
                      n={i + 1}
                      status={respondida(qq, s.respostas[qq.id]) ? 'respondeu' : 'nao-respondeu'}
                      poder={s.poderes[qq.id]}
                      atual={i === atual}
                      onClick={() => {
                        setCamada(null)
                        irPara(i)
                      }}
                    />
                  ),
                )}
              </div>
            ))}
          </div>
        </div>
      </Folha>

      <ModalPG aberto={camada === 'sair'} arte="prova-genial/despertador" titulo="Espere um pouco!" onFechar={() => setCamada(null)}>
        <PilulaTempo seg={restante} />
        <p className="pg-modal__txt">
          Se você sair, o tempo continuará correndo.
          <br />
          Volte quando quiser, mas com menos tempo.
        </p>
        {s.saidas >= LIMITE_SAIDAS - 1 ? (
          <p className="pg-modal__alerta">
            <TriangleAlert /> Esta é sua última saída permitida: se sair agora, sua prova será bloqueada e enviada.
          </p>
        ) : (
          s.saidas > 0 && (
            <p className="pg-modal__nota">
              Você já saiu {s.saidas} de {LIMITE_SAIDAS} vezes.
            </p>
          )
        )}
        <Botao cheio onClick={() => setCamada(null)}>
          Continuar
        </Botao>
        <button type="button" className="pg-modal__link" onClick={sair}>
          {s.saidas >= LIMITE_SAIDAS - 1 ? 'Sair e enviar a prova' : 'Sair da Prova Genial'}
        </button>
      </ModalPG>

      <ModalPG aberto={camada === 'aviso-bloqueio'} arte="prova-genial/placa-pare" titulo="Sua prova será bloqueada" texto={`Você já saiu da prova ${s.saidas} vezes. Se você continuar saindo, sua prova será bloqueada e enviada.`}>
        <Botao cheio onClick={() => setCamada(null)}>
          Entendi
        </Botao>
      </ModalPG>

      <ModalPG
        aberto={camada === 'bloqueada'}
        tom="alerta"
        arte="prova-genial/alerta-antifraude"
        titulo="Prova bloqueada!"
        texto="Você saiu da prova mais vezes do que o permitido. Sua prova foi encerrada e enviada com as respostas que você já marcou."
      >
        <Botao cheio onClick={() => concluir('bloqueada', restante)}>
          Entendi
        </Botao>
      </ModalPG>

      <ModalPG aberto={camada === 'tempo'} tom="alerta" arte="prova-genial/despertador-tempo-esgotado" titulo="Tempo esgotado!" texto="O seu tempo para fazer a Prova Genial acabou, e a sua missão precisou ser encerrada.">
        <PilulaTempo seg={0} grande />
        <Botao cheio onClick={() => concluir('tempo', 0)}>
          Entendi!
        </Botao>
      </ModalPG>

      <ModalPG aberto={camada === 'conexao'} arte="quiz/foguete-planetas-carregando" titulo="Conexão perdida" texto="Sua conexão caiu. Quando a conexão voltar, você poderá continuar normalmente.">
        <span className="pg-carregando" aria-label="Tentando reconectar" />
      </ModalPG>

      <ModalPG aberto={camada === 'sem-conexao'} arte="quiz/foguete-planetas-carregando" titulo="Ainda sem conexão!" texto="Verifique sua internet e tente novamente.">
        <Botao
          cheio
          onClick={() => {
            setSimulandoRede(false)
            setCamada(null)
            aviso('ok', 'Conexão de volta!', 'Suas respostas estão salvas. Pode continuar.')
          }}
        >
          Fechar
        </Botao>
      </ModalPG>

      <Reportar aberto={camada === 'reportar'} questao={atual + 1} onFechar={() => setCamada(null)} />
      <Zoom img={zoom} onFechar={() => setZoom(null)} />
    </div>
  )
}

/* ------------------------------------------------------------------ Cartas da Verdade */
function CaixaCartas({ revelada, certa, letra, podeVirar, onVirar }: { revelada?: string; certa: boolean; letra?: string; podeVirar: boolean; onVirar: () => void }) {
  return (
    <div className={cx('pg-cartas', revelada && (certa ? 'pg-cartas--certa' : 'pg-cartas--errada'))}>
      <div className="pg-cartas__carta" aria-hidden>
        <motion.span className="pg-cartas__giro" animate={{ rotateY: revelada ? 180 : 0 }} transition={{ duration: 0.6 }}>
          <span className="pg-cartas__verso">
            <Arte n={PODER['cartas-da-verdade'].mini} />
          </span>
          <span className="pg-cartas__frente">{certa ? '✓' : '✗'}</span>
        </motion.span>
      </div>
      <div className="pg-cartas__txt">
        {revelada ? (
          <>
            <b>{certa ? `A carta revelou: a alternativa ${letra} está certa!` : `A carta revelou: a alternativa ${letra} está errada.`}</b>
            <span>{certa ? 'Pode seguir tranquilo para a próxima questão.' : 'Você ainda pode trocar sua resposta antes de seguir.'}</span>
          </>
        ) : (
          <>
            <b>Cartas da Verdade</b>
            <span>{podeVirar ? 'Vire a carta para descobrir se a alternativa marcada está certa.' : 'Marque uma alternativa e depois vire a carta.'}</span>
          </>
        )}
      </div>
      {!revelada && (
        <Botao v="roxo" t="p" disabled={!podeVirar} onClick={onVirar}>
          Virar a carta
        </Botao>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ reportar problema */
const MOTIVOS = ['Erro no enunciado', 'Alternativas com erro', 'A imagem não carrega', 'O áudio não funciona', 'Outro']
function Reportar({ aberto, questao, onFechar }: { aberto: boolean; questao: number; onFechar: () => void }) {
  const { aviso } = useSquad()
  const [motivo, setMotivo] = useState<string | null>(null)
  const [txt, setTxt] = useState('')
  const enviar = () => {
    aviso('ok', 'Problema reportado', `Obrigado! A equipe vai revisar a questão ${questao}.`)
    setMotivo(null)
    setTxt('')
    onFechar()
  }
  return (
    <ModalPG aberto={aberto} arte="prova-genial/placa-pare" titulo="Reportar um problema" texto={`O que há de errado com a questão ${questao}?`} onFechar={onFechar}>
      <div className="sq-chips" style={{ justifyContent: 'center' }}>
        {MOTIVOS.map((m) => (
          <Chip key={m} ativo={motivo === m} onClick={() => setMotivo(m)}>
            {m}
          </Chip>
        ))}
      </div>
      <textarea className="pg-rep__txt" placeholder="Conte mais detalhes (opcional)" value={txt} onChange={(e) => setTxt(e.target.value)} maxLength={300} aria-label="Detalhes do problema" />
      <Botao cheio disabled={!motivo} onClick={enviar}>
        Enviar
      </Botao>
      <button type="button" className="pg-modal__link" onClick={onFechar}>
        Cancelar
      </button>
    </ModalPG>
  )
}
