// Motor de questões da Squad (Exploradores). Uso: <Quiz questoes={…} titulo="…" aoSair={…} aoTerminar={…} />
// Tipos: múltipla escolha (texto, imagem no enunciado, alternativas com imagem), verdadeiro/falso, relacione
// (correlacione por coluna), ordenar (lista arrastável ou montar frase), classificar (correlacione por linha),
// discursiva com "IA" simulada, fluência leitora (gravação simulada) e ditado (letra, palavra, frase).
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, ArrowLeft, ArrowRight, Check, Eraser, Flag, MoreHorizontal, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useSquad, useTelaCheia } from '../nucleo/estado'
import { Botao, Modal, arte, cx } from '../nucleo/ui'
import { BotaoAudio, Conclusao, Lightbox, MenuMais, ModalReportar, RevisaoLista, Solucao } from './camadas'
import { completo, corrigir, textoParaLer, valorInicial, type Correcao, type Valor } from './correcao'
import { CorpoClassificar, CorpoDiscursiva, CorpoDitado, CorpoFluencia, CorpoMultipla, CorpoOrdenar, CorpoRelacione, CorpoVF, Midia } from './questoes'
import type { Questao, QuizProps, ResultadoQuiz } from './tipos'
import { pararVoz } from './voz'
import { BONUS_PERFEITO, PONTOS_ACERTO } from '../nucleo/regras'
import './quiz.css'

export type { Questao, QuizProps, ResultadoQuiz, RespostaQuiz, Alternativa, EstadoQuiz, TipoQuestao, QuestaoComum } from './tipos'

/** corpo da questão conforme o tipo */
function Corpo(p: { q: Questao; v: Valor; setV: (v: Valor) => void; res?: Correcao; travado: boolean; zoom: (s: string) => void; micNegado: (titulo?: string, texto?: string) => void; enviar: () => void }) {
  const { q } = p
  switch (q.tipo) {
    case 'multipla':
      return <CorpoMultipla {...p} q={q} />
    case 'verdadeiro-falso':
      return <CorpoVF {...p} q={q} />
    case 'relacione':
      return <CorpoRelacione {...p} q={q} />
    case 'ordenar':
      return <CorpoOrdenar {...p} q={q} />
    case 'classificar':
      return <CorpoClassificar {...p} q={q} />
    case 'discursiva':
      return <CorpoDiscursiva {...p} q={q} />
    case 'fluencia':
      return <CorpoFluencia {...p} q={q} />
    case 'ditado':
      return <CorpoDitado {...p} q={q} />
  }
}

/** enunciado + mídia + área de resposta */
function Questao_({ q, audio, ...p }: { q: Questao; audio: boolean; v: Valor; setV: (v: Valor) => void; res?: Correcao; travado: boolean; zoom: (s: string) => void; micNegado: (titulo?: string, texto?: string) => void; enviar: () => void }) {
  const midiaPropria = q.tipo === 'fluencia' || q.tipo === 'ditado'
  return (
    <motion.div key={q.id} className="qz-col" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}>
      {audio && <BotaoAudio texto={textoParaLer(q)} />}
      {q.apoio && <p className="qz-enun">{q.apoio}</p>}
      {q.img && !midiaPropria && <Midia img={q.img} fonte={q.fonte} zoom={p.zoom} />}
      <p className="qz-enun">{q.enunciado}</p>
      {!midiaPropria && <hr className="qz-sep" />}
      <Corpo q={q} {...p} />
    </motion.div>
  )
}

type Fase = 'questao' | 'carregando' | 'conclusao' | 'revisao'

export function Quiz({
  questoes,
  titulo,
  etiqueta,
  modo = 'treino',
  pontosPorAcerto = PONTOS_ACERTO,
  bonusPerfeito = BONUS_PERFEITO,
  aoSair,
  aoTerminar,
  semConclusao,
  rotuloFinal = 'Continuar',
  premiar = true,
  topico,
  subcabecalho,
  aoResponder,
  demo,
  inicio = 0,
  previa,
}: QuizProps) {
  useTelaCheia()
  const { premiar: dar, abrirPainel, painel } = useSquad()
  const n = questoes.length
  const [i, setI] = useState(Math.min(Math.max(0, inicio), Math.max(0, n - 1)))
  const [valores, setValores] = useState<Valor[]>(() => questoes.map(valorInicial))
  const [corr, setCorr] = useState<(Correcao | undefined)[]>(() =>
    questoes.map((_, k) => (previa?.[k] ? { certa: previa[k] === 'certa', parcial: previa[k] === 'parcial' || undefined } : undefined)),
  )
  const [nc, setNc] = useState(false)
  const [fase, setFase] = useState<Fase>(previa ? 'conclusao' : 'questao')
  const [sol, setSol] = useState(false)
  const [sair, setSair] = useState(false)
  const [rep, setRep] = useState(false)
  const [menu, setMenu] = useState(false)
  const [zoom, setZoom] = useState<string | null>(null)
  const [apagar, setApagar] = useState(false)
  const [audio, setAudio] = useState(true)
  const [micToast, setMicToast] = useState<[string, string] | null>(null)
  const [revLista, setRevLista] = useState(false)
  const [revI, setRevI] = useState(0)
  const premiou = useRef(false)
  const timer = useRef(0)
  const corpoRef = useRef<HTMLDivElement>(null)

  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
      pararVoz()
    },
    [],
  )
  useEffect(() => {
    corpoRef.current?.scrollTo({ top: 0 })
    pararVoz()
  }, [i, fase, revI])
  useEffect(() => {
    if (!micToast) return
    const t = window.setTimeout(() => setMicToast(null), 5000)
    return () => window.clearTimeout(t)
  }, [micToast])

  const avaliacao = modo === 'avaliacao'
  const qi = fase === 'revisao' ? revI : i
  const q = questoes[qi]
  const v = valores[qi]
  const c = corr[qi]
  const mostrar = fase === 'revisao' || !avaliacao
  const setV = useCallback((nv: Valor) => setValores((l) => l.map((x, k) => (k === i ? nv : x))), [i])

  const pontosDe = useCallback((x?: Correcao) => (x?.certa ? pontosPorAcerto : x?.parcial ? Math.round(pontosPorAcerto / 2) : 0), [pontosPorAcerto])
  const resultado = useCallback(
    (lista: (Correcao | undefined)[]): ResultadoQuiz => {
      const respostas = questoes.map((qq, k) => ({
        questao: qq.id,
        certa: !!lista[k]?.certa,
        parcial: lista[k]?.parcial || undefined,
        pontos: pontosDe(lista[k]),
        ...(lista[k]?.gravacao && { gravacao: lista[k]!.gravacao }),
        ...(lista[k]?.transcricao && { transcricao: lista[k]!.transcricao }),
      }))
      const acertos = respostas.filter((r) => r.certa).length
      // acertou todas → bônus (ex.: 5/5 = 50 + 10)
      const bonus = n > 0 && acertos === n && pontosPorAcerto > 0 ? bonusPerfeito : 0
      return { acertos, total: n, pontos: respostas.reduce((s, r) => s + r.pontos, 0) + bonus, bonus, respostas }
    },
    [questoes, n, pontosDe, pontosPorAcerto, bonusPerfeito],
  )
  const res = useMemo(() => resultado(corr), [resultado, corr])
  const estado = useMemo(
    () => ({ indice: i, total: n, respondidas: corr.filter(Boolean).length, acertos: corr.filter((x) => x?.certa).length, pontos: res.pontos }),
    [i, n, corr, res.pontos],
  )

  const dePremio = useCallback(
    (r: ResultadoQuiz) => {
      if (premiou.current) return
      premiou.current = true
      if (premiar && r.pontos > 0) dar({ pontos: r.pontos, motivo: titulo })
    },
    [premiar, dar, titulo],
  )

  const terminar = useCallback(
    (lista: (Correcao | undefined)[]) => {
      const r = resultado(lista)
      const fim = () => {
        dePremio(r)
        if (semConclusao) aoTerminar(r)
        else setFase('conclusao')
      }
      if (avaliacao && questoes.some((x) => x.tipo === 'discursiva')) {
        setFase('carregando')
        timer.current = window.setTimeout(fim, 1600)
      } else fim()
    },
    [resultado, dePremio, semConclusao, aoTerminar, avaliacao, questoes],
  )

  const registrar = useCallback(
    (cc: Correcao) => {
      const lista = corr.map((x, k) => (k === i ? cc : x))
      setCorr(lista)
      aoResponder?.({ questao: q.id, certa: cc.certa, parcial: cc.parcial || undefined, pontos: pontosDe(cc), ...(cc.gravacao && { gravacao: cc.gravacao }), ...(cc.transcricao && { transcricao: cc.transcricao }) }, i)
      return lista
    },
    [corr, i, aoResponder, q, pontosDe],
  )

  const avancar = useCallback(
    (lista = corr) => {
      setSol(false)
      setNc(false)
      if (i + 1 < n) setI(i + 1)
      else terminar(lista)
    },
    [corr, i, n, terminar],
  )

  const responder = useCallback(() => {
    if (fase !== 'questao' || !q || corr[i] || nc || !completo(q, v)) return
    if (avaliacao) {
      const cc = corrigir(q, v)
      if (cc.naoCompreendido) return setNc(true)
      avancar(registrar(cc))
      return
    }
    if (q.tipo === 'discursiva') {
      setFase('carregando')
      timer.current = window.setTimeout(() => {
        setFase('questao')
        registrar(corrigir(q, v))
      }, 1800)
      return
    }
    const cc = corrigir(q, v)
    if (cc.naoCompreendido) return setNc(true)
    registrar(cc)
  }, [fase, q, corr, i, nc, v, avaliacao, avancar, registrar])

  const tentarDeNovo = () => {
    setNc(false)
    setV({ estado: 'pronto' })
  }

  const responderResto = (certa: boolean) => {
    const lista = corr.map((x, k) => (x ? x : k >= i ? { certa } : x))
    setCorr(lista)
    lista.forEach((x, k) => k >= i && !corr[k] && x && aoResponder?.({ questao: questoes[k].id, certa, pontos: certa ? pontosPorAcerto : 0 }, k))
    setSol(false)
    setNc(false)
    terminar(lista)
  }

  const ajuda = () => abrirPainel('edu')
  const camadaAberta = sair || rep || !!zoom || apagar || menu || revLista || painel === 'edu'

  /* atalhos de teclado: M, E, R, ENTER, ESC */
  useEffect(() => {
    if (fase === 'conclusao') return
    const k = (e: KeyboardEvent) => {
      if (camadaAberta || e.metaKey || e.ctrlKey || e.altKey) return
      const alvo = e.target as HTMLElement
      const digitando = alvo?.tagName === 'INPUT' || alvo?.tagName === 'TEXTAREA'
      if (e.key === 'Escape') {
        if (sol) return setSol(false)
        if (fase === 'revisao') {
          setFase('conclusao')
          setRevLista(true)
          return
        }
        setSair(true)
        return
      }
      if (digitando || fase !== 'questao') return
      const tecla = e.key.toLowerCase()
      if (tecla === 'm' || tecla === 'e') return ajuda()
      if (tecla === 'r') return setRep(true)
      if (e.key === 'Enter' && alvo?.tagName !== 'BUTTON') {
        e.preventDefault()
        if (nc) return tentarDeNovo()
        if (corr[i] && mostrar) return avancar()
        responder()
      }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  if (!q) return null

  /* ------------------------------------------------ conclusão */
  if (fase === 'conclusao') {
    const parciais = corr.filter((x) => x?.parcial).length
    return (
      <div className="qz qz--conc">
        <Conclusao
          acertos={res.acertos}
          parciais={parciais}
          erros={n - res.acertos - parciais}
          total={n}
          pontos={res.pontos}
          bonus={res.bonus}
          topico={topico ?? questoes[0]?.topico ?? etiqueta ?? titulo}
          rotuloFinal={rotuloFinal}
          aoFinal={() => aoTerminar(res)}
          aoRevisar={() => setRevLista(true)}
        />
        <RevisaoLista
          aberta={revLista}
          onFechar={() => setRevLista(false)}
          correcoes={corr}
          abrir={(k) => {
            setRevI(k)
            setRevLista(false)
            setSol(false)
            setFase('revisao')
          }}
        />
      </div>
    )
  }

  /* ------------------------------------------------ rodapé */
  const st = c && mostrar ? (c.certa ? 'ok' : c.parcial ? 'parcial' : 'erro') : nc ? 'nc' : ''
  const msg =
    st === 'ok' ? (
      <>
        Acertou! 🎉 {pontosPorAcerto > 0 && <small>+{pontosPorAcerto} pontos</small>}
      </>
    ) : st === 'parcial' ? (
      <>
        Resposta parcialmente correta! {pontosPorAcerto > 0 && <small>+{Math.round(pontosPorAcerto / 2)} pontos</small>}
      </>
    ) : st === 'erro' ? (
      q.tipo === 'fluencia' ? 'Ops! Resposta errada.' : q.tipo === 'discursiva' ? 'Resposta errada!' : 'Quase! Alternativa errada.'
    ) : st === 'nc' ? (
      'Não conseguimos entender.'
    ) : null
  const corBt = st === 'ok' ? 'qz-bt--ok' : st === 'erro' ? 'qz-bt--erro' : st === 'parcial' || st === 'nc' ? 'qz-bt--parcial' : ''

  let botoes: ReactNode
  if (fase === 'revisao') {
    botoes = (
      <>
        <Botao v="neutro" onClick={() => setSol(true)} disabled={sol}>
          Ver solução
        </Botao>
        <Botao
          ic={<ArrowLeft />}
          onClick={() => {
            setSol(false)
            setFase('conclusao')
            setRevLista(true)
          }}
        >
          Voltar
        </Botao>
      </>
    )
  } else if (nc) {
    botoes = (
      <Botao className={corBt} onClick={tentarDeNovo}>
        Tentar novamente
      </Botao>
    )
  } else if (st) {
    const soContinuar = q.tipo === 'fluencia' && c?.certa
    botoes = (
      <>
        {!soContinuar &&
          (sol ? (
            <Botao v="neutro" className={cx('qz-bt-sec', `qz-bt-sec--${st}`)} onClick={ajuda} icFim={<img className="qz-robo" src={arte('edu/edu-robo.svg')} alt="" />}>
              Explique melhor
            </Botao>
          ) : (
            <Botao v="neutro" className={cx('qz-bt-sec', `qz-bt-sec--${st}`)} onClick={() => setSol(true)}>
              Ver solução
            </Botao>
          ))}
        <Botao className={corBt} icFim={<ArrowRight />} onClick={() => avancar()}>
          Continuar
        </Botao>
      </>
    )
  } else {
    const temTexto = q.tipo === 'discursiva' && typeof v === 'string' && v.length > 0
    botoes = (
      <>
        {temTexto && fase === 'questao' && (
          <Botao v="neutro" ic={<Eraser />} onClick={() => setApagar(true)}>
            Apagar texto
          </Botao>
        )}
        <Botao icFim={<ArrowRight />} disabled={fase !== 'questao' || !completo(q, v)} onClick={responder}>
          Responder
        </Botao>
      </>
    )
  }

  const travado = fase === 'revisao' || !!corr[i] || fase !== 'questao'

  return (
    <div className={cx('qz', st && `qz--${st}`)}>
      {/* ---------------- cabeçalho ---------------- */}
      <header className={cx('qz-cab', fase === 'carregando' && 'qz-cab--off')}>
        <h1 className="qz-cab__tit">
          Questão {qi + 1} de {n}
          {fase === 'revisao' && <span className="qz-cab__rev"> · Revisão</span>}
        </h1>
        <div className="qz-cab__linha">
          <button
            type="button"
            className="qz-icbt"
            aria-label={fase === 'revisao' ? 'Voltar para a lista' : 'Sair do quiz'}
            title={fase === 'revisao' ? 'Voltar' : 'Sair do quiz'}
            onClick={() => {
              if (fase === 'revisao') {
                setFase('conclusao')
                setRevLista(true)
              } else setSair(true)
            }}
          >
            <ArrowLeft />
          </button>
          <div className="qz-prog" role="progressbar" aria-valuemin={0} aria-valuemax={n} aria-valuenow={estado.respondidas} aria-label="Progresso do quiz">
            {questoes.map((_, k) => {
              const x = corr[k]
              const s = x && mostrar ? (x.certa ? 'ok' : x.parcial ? 'parcial' : 'erro') : x ? 'resp' : k === qi ? 'atual' : ''
              return <i key={k} className={cx(s && `qz-prog--${s}`)} />
            })}
          </div>
          {fase !== 'revisao' && (
            <div className="qz-cab__acoes">
              <button type="button" className="qz-icbt" aria-label="Edubot" title="Edubot (E)" onClick={ajuda} disabled={fase === 'carregando'}>
                <img className="qz-robo" src={arte('edu/edu-robo.svg')} alt="" />
              </button>
              <button type="button" className="qz-icbt" aria-label="Reportar problema" title="Reportar problema (R)" onClick={() => setRep(true)} disabled={fase === 'carregando'}>
                <Flag />
              </button>
              <div className="qz-menu__ancora">
                <button type="button" className={cx('qz-icbt', menu && 'qz-icbt--on')} aria-label="Mais opções" aria-haspopup="menu" aria-expanded={menu} title="Mais opções" onClick={() => setMenu(!menu)} disabled={fase === 'carregando'}>
                  <MoreHorizontal />
                </button>
                <MenuMais
                  aberto={menu}
                  onFechar={() => setMenu(false)}
                  audio={audio}
                  setAudio={setAudio}
                  acoes={{ ajuda, responder: () => (corr[i] && mostrar ? avancar() : responder()), sair: () => setSair(true), edubot: ajuda, reportar: () => setRep(true) }}
                  demo={demo ? { acertar: () => responderResto(true), errar: () => responderResto(false) } : undefined}
                />
              </div>
            </div>
          )}
        </div>
      </header>
      {subcabecalho && <div className="qz-subcab">{subcabecalho(estado)}</div>}

      {/* ---------------- conteúdo ---------------- */}
      <div className="qz-corpo" ref={corpoRef}>
        {fase === 'carregando' ? (
          <div className="qz-carregando" role="status">
            <motion.img src={arte('quiz/foguete-planetas-carregando')} alt="" animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 1.6 }} />
            <b>Estamos quase lá!</b>
            <p>Estamos analisando sua resposta. Isso pode levar alguns instantes.</p>
          </div>
        ) : (
          <Questao_
            key={`${fase}-${qi}`}
            q={q}
            audio={audio}
            v={v}
            setV={setV}
            res={mostrar ? c : undefined}
            travado={travado}
            zoom={setZoom}
            micNegado={(t, x) => setMicToast([t ?? 'Sem acesso ao microfone', x ?? 'Permita o uso do microfone no navegador para gravar sua resposta.'])}
            enviar={responder}
          />
        )}
      </div>

      {/* ---------------- rodapé ---------------- */}
      <footer className={cx('qz-pe', st && `qz-pe--${st}`, fase === 'revisao' && c && `qz-pe--${c.certa ? 'ok' : c.parcial ? 'parcial' : 'erro'}`)}>
        <AnimatePresence mode="wait">
          {(msg || (fase === 'revisao' && c)) && (
            <motion.p key={st || 'rev'} className="qz-pe__msg" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <span className="qz-pe__ic">{(st || (c?.certa ? 'ok' : c?.parcial ? 'parcial' : 'erro')) === 'ok' ? <Check /> : st === 'erro' || (fase === 'revisao' && c && !c.certa && !c.parcial) ? <X /> : <AlertCircle />}</span>
              <span>
                {msg ?? (c?.certa ? 'Você acertou esta questão' : c?.parcial ? 'Você acertou parcialmente' : 'Você errou esta questão')}
                {q?.tipo === 'fluencia' && (c?.exemplo || (nc && !v?.transcricao)) && (
                  <small className="qz-pe__exemplo" title="Sem transcrição neste navegador: o resultado não vem do que você leu">
                    Avaliação de exemplo do protótipo
                  </small>
                )}
              </span>
            </motion.p>
          )}
        </AnimatePresence>
        <div className="qz-pe__bts">{botoes}</div>
      </footer>

      {/* ---------------- camadas ---------------- */}
      <Solucao q={q} c={mostrar ? c : undefined} aberta={sol} onFechar={() => setSol(false)} audio={audio} />
      <AnimatePresence>
        {micToast && (
          <motion.div className="qz-toast" role="alert" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <div>
              <b>{micToast[0]}</b>
              <p>{micToast[1]}</p>
            </div>
            <button type="button" onClick={() => setMicToast(null)}>
              Fechar
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <Lightbox src={zoom} onFechar={() => setZoom(null)} />
      <ModalReportar aberto={rep} onFechar={() => setRep(false)} />
      <Modal aberto={sair} onFechar={() => setSair(false)} centro rotulo="Sair do quiz">
        <img className="qz-mod__arte" src={arte('quiz/astronauta-saindo-porta')} alt="" />
        <h2 className="qz-mod__tit">Vai sair do quiz?</h2>
        <p className="qz-mod__sub">Você foi bem até aqui! Mas se sair agora, vai perder o progresso desta questão.</p>
        <Botao cheio onClick={() => setSair(false)}>
          Continuar
        </Botao>
        <Botao
          v="fantasma"
          cheio
          onClick={() => {
            setSair(false)
            pararVoz()
            aoSair()
          }}
        >
          Sair
        </Botao>
      </Modal>
      <Modal aberto={apagar} onFechar={() => setApagar(false)} centro rotulo="Apagar texto">
        <img className="qz-mod__arte" src={arte('quiz/borracha-apagar')} alt="" />
        <h2 className="qz-mod__tit">Quer apagar tudo que você escreveu?</h2>
        <p className="qz-mod__sub">Você vai perder seu texto e vai precisar escrever de novo.</p>
        <Botao
          v="perigo"
          cheio
          ic={<Eraser />}
          onClick={() => {
            setV('')
            setApagar(false)
          }}
        >
          Apagar texto
        </Botao>
        <Botao v="fantasma" cheio onClick={() => setApagar(false)}>
          Cancelar
        </Botao>
      </Modal>
    </div>
  )
}

export default Quiz
