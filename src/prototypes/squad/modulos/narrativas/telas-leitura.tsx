// Narrativas · detalhe da narrativa (capítulos), leitor paginado e quiz do capítulo.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, Flag, Lock, RotateCcw, ThumbsDown, ThumbsUp, Volume2, VolumeX, ZoomIn } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Barra, Botao, Confete, arte, cx, useConfete } from '../../nucleo/ui'
import { Quiz } from '../../quiz'
import { ModalIlustrado, Reportar, Visualizador, useFala } from './comum'
import { MINIMO_QUIZ, NARRATIVA, NARRATIVAS, PLANETA, PONTOS_ACERTO, PONTOS_CAPITULO, TAMANHOS_FONTE, estDe, progressoDe, type Narrativa } from './dados'
import { useNarr, useUmaVez } from './estado'

const narrativaDe = (id: unknown): Narrativa => NARRATIVA[String(id)] ?? NARRATIVA['alan-turing'] ?? NARRATIVAS[0]

/* ================================================================== detalhe */
export function Detalhe() {
  const { p, m, setM } = useNarr()
  const { tela, aviso } = useSquad()
  const n = narrativaDe(p.id)
  const e = estDe(m, n.id)
  const pl = PLANETA[n.planeta]
  const pct = progressoDe(n, e)
  const [lightbox, setLightbox] = useState(!!p.lightbox)
  const [bloqueado, setBloqueado] = useState(p.modal === 'bloqueado')
  const [fim, setFim] = useState(!!p.fim)
  const [confete, soltar] = useConfete()
  const destaque = typeof p.liberado === 'number' ? (p.liberado as number) : typeof p.reprovado === 'object' ? e.feitos : -1

  useUmaVez(() => {
    if (p.fim) soltar()
    if (typeof p.liberado === 'number') aviso('ok', `Capítulo ${(p.liberado as number) + 1} liberado!`, 'Você mandou bem no quiz. Continue a aventura!')
    const r = p.reprovado as { acertos: number; total: number } | undefined
    if (r) aviso('aviso', `Você acertou ${r.acertos} de ${r.total} no quiz`, 'Para liberar o próximo capítulo, acerte pelo menos metade. Você pode refazer o quiz quando quiser!')
    if (p.gostei) aviso('ok', 'Avaliação enviada!', 'Obrigado por contar pra gente. Vamos usar isso pra melhorar!')
  })

  const avaliar = (v: 'gostei' | 'nao') => {
    setM((x) => {
      x.n[n.id] = { ...estDe(x, n.id), aval: v }
    })
    aviso('ok', 'Avaliação enviada!', 'Obrigado por contar pra gente. Vamos usar isso pra melhorar!')
  }

  return (
    <div className="nr-det">
      <Confete ativo={confete} />
      <div className="nr-det__esq">
        <motion.div className="nr-det__retrato" initial={{ opacity: 0, rotate: -2, y: 16 }} animate={{ opacity: 1, rotate: 0, y: 0 }} transition={{ type: 'spring', damping: 18 }}>
          <img src={arte(n.capa)} alt={n.nome} />
          <button type="button" className="nr-lupa" aria-label="Ampliar imagem" title="Ampliar imagem" onClick={() => setLightbox(true)}>
            <ZoomIn />
          </button>
        </motion.div>
        <div className={cx('nr-aval', e.aval && 'nr-aval--feita')}>
          <span>{e.aval === 'gostei' ? 'Gostei!' : e.aval === 'nao' ? 'Não gostei' : 'Como está sendo a leitura?'}</span>
          <button type="button" className={cx(e.aval === 'gostei' && 'nr-on')} aria-pressed={e.aval === 'gostei'} aria-label="Gostei" title="Gostei!" onClick={() => avaliar('gostei')}>
            <ThumbsUp />
          </button>
          <button type="button" className={cx(e.aval === 'nao' && 'nr-on')} aria-pressed={e.aval === 'nao'} aria-label="Não gostei" title="Não gostei" onClick={() => avaliar('nao')}>
            <ThumbsDown />
          </button>
        </div>
      </div>

      <div className="nr-det__dir">
        <button type="button" className="nr-voltar" onClick={() => tela('planeta', { planeta: pl.id })}>
          <ArrowLeft /> Voltar para {pl.nome}
        </button>
        <h1 className="nr-det__titulo">{n.titulo}</h1>
        <p className="nr-det__desc">{n.desc}</p>
        <div className="nr-det__prog">
          <span>Progresso</span>
          <Barra valor={pct} texto={`${pct}%`} grande />
        </div>
        <hr className="nr-div" />
        <ol className="nr-caps">
          {n.capitulos.map((c, i) => {
            const feito = i < e.feitos
            const atual = i === e.feitos
            const lido = feito || (atual && !!e.lidoPendente)
            const st = feito ? 'feito' : atual ? 'atual' : 'bloq'
            return (
              <motion.li
                key={i}
                className={cx('nr-cap', `nr-cap--${st}`, destaque === i && 'nr-cap--destaque')}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.06 * i }}
              >
                <span className="nr-cap__num">{feito ? <Check strokeWidth={3} /> : i + 1}</span>
                <div className="nr-cap__txt">
                  <b>{c.titulo}</b>
                  <small>
                    {lido ? c.paginas.length : 0} / {c.paginas.length} páginas <i aria-hidden /> {feito ? 1 : 0} / 1 quiz
                  </small>
                </div>
                {feito ? (
                  <Botao v="contorno" t="p" icFim={<RotateCcw />} onClick={() => tela('leitor', { id: n.id, cap: i })}>
                    Revisar
                  </Botao>
                ) : atual ? (
                  e.lidoPendente ? (
                    <Botao v="contorno" t="p" onClick={() => tela('leitor', { id: n.id, cap: i, pag: c.paginas.length - 1 })}>
                      Continuar
                    </Botao>
                  ) : (
                    <Botao t="p" onClick={() => tela('leitor', { id: n.id, cap: i })}>
                      Começar
                    </Botao>
                  )
                ) : (
                  <Botao t="p" className="nr-bt-bloq" icFim={<Lock />} onClick={() => setBloqueado(true)} aria-label={`Capítulo ${i + 1} bloqueado`}>
                    Bloqueado
                  </Botao>
                )}
              </motion.li>
            )
          })}
        </ol>
      </div>

      <Visualizador src={arte(n.capa)} alt={n.nome} aberto={lightbox} onFechar={() => setLightbox(false)} />
      <ModalIlustrado
        aberto={bloqueado}
        onFechar={() => setBloqueado(false)}
        icone={<Lock />}
        titulo="Capítulo bloqueado!"
        texto="Para continuar essa aventura, primeiro conclua o capítulo anterior."
        principal="Entendi"
        onPrincipal={() => setBloqueado(false)}
      />
      <ModalIlustrado
        aberto={fim}
        onFechar={() => setFim(false)}
        arte="licao/livro-licao"
        titulo="Você chegou ao fim desta narrativa"
        texto="Sempre que quiser, volte para revisitar os capítulos e reler a história."
        principal="Entendi"
        onPrincipal={() => setFim(false)}
      />
    </div>
  )
}

/* ================================================================== leitor */
const virar = {
  entra: (d: number) => ({ rotateY: d > 0 ? 70 : -70, x: d > 0 ? 60 : -60, opacity: 0 }),
  centro: { rotateY: 0, x: 0, opacity: 1 },
  sai: (d: number) => ({ rotateY: d > 0 ? -70 : 70, x: d > 0 ? -60 : 60, opacity: 0 }),
}

export function Leitor() {
  const { p, m, setM } = useNarr()
  const { tela } = useSquad()
  const n = narrativaDe(p.id)
  const e = estDe(m, n.id)
  const ci = Math.max(0, Math.min(n.capitulos.length - 1, Number(p.cap ?? e.feitos) || 0))
  const cap = n.capitulos[ci]
  const total = cap.paginas.length
  const [[pag, dir], setPag] = useState<[number, number]>([Math.max(0, Math.min(total - 1, Number(p.pag ?? 0) || 0)), 0])
  const [sair, setSair] = useState(!!p.sair)
  const [lightbox, setLightbox] = useState<string | null>(p.lightbox ? (cap.paginas[pag].img?.n ?? n.capa) : null)
  const [reportar, setReportar] = useState(!!p.reportar)
  const [falando, falar] = useFala()
  const corpo = useRef<HTMLDivElement>(null)
  const revisao = ci < e.feitos
  const bloqueado = ci > e.feitos
  const fonte = m.fonte ?? 18
  const pagina = cap.paginas[pag]
  const ultima = pag === total - 1
  const pct = Math.round(((pag + 1) / total) * 100)

  useEffect(() => {
    if (bloqueado) tela('detalhe', { id: n.id, modal: 'bloqueado' })
  }, [bloqueado, n.id, tela])

  const irPag = (d: number) => {
    const nova = pag + d
    if (nova < 0 || nova >= total) return
    if (falando) falar('')
    setPag([nova, d])
    document.querySelector('.sq-conteudo')?.scrollTo({ top: 0, behavior: 'smooth' })
  }
  useEffect(() => {
    const k = (ev: KeyboardEvent) => {
      if (sair || lightbox || reportar || (ev.target as HTMLElement)?.closest('input,textarea')) return
      if (ev.key === 'ArrowRight') irPag(1)
      if (ev.key === 'ArrowLeft') irPag(-1)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const mudaFonte = (d: number) =>
    setM((x) => {
      const i = TAMANHOS_FONTE.indexOf(x.fonte ?? 18)
      x.fonte = TAMANHOS_FONTE[Math.max(0, Math.min(TAMANHOS_FONTE.length - 1, (i < 0 ? 1 : i) + d))]
    })

  const sairDoCapitulo = () => {
    if (!revisao)
      setM((x) => {
        // sair no meio perde o progresso de páginas do capítulo
        x.n[n.id] = { ...estDe(x, n.id), lidoPendente: false }
      })
    tela('detalhe', { id: n.id })
  }
  const irParaQuiz = () => {
    if (!revisao)
      setM((x) => {
        x.n[n.id] = { ...estDe(x, n.id), lidoPendente: true }
      })
    tela('quiz', { id: n.id, cap: ci })
  }

  return (
    <div className="nr-leitor">
      <div className="nr-leitor__topo">
        <button type="button" className="nr-voltar" onClick={() => (revisao ? tela('detalhe', { id: n.id }) : setSair(true))}>
          <ArrowLeft /> Voltar para Capítulos
        </button>
        <div className="nr-leitor__ferr">
          <button type="button" className="nr-qbt" aria-label="Aumentar texto" title="Aumentar texto" disabled={fonte >= TAMANHOS_FONTE[TAMANHOS_FONTE.length - 1]} onClick={() => mudaFonte(1)}>
            T<sup>+</sup>
          </button>
          <button type="button" className="nr-qbt" aria-label="Diminuir texto" title="Diminuir texto" disabled={fonte <= TAMANHOS_FONTE[0]} onClick={() => mudaFonte(-1)}>
            T<sup>-</sup>
          </button>
          <i className="nr-leitor__sep" aria-hidden />
          <button type="button" className="nr-qbt" aria-label="Reportar problema" title="Reportar problema" onClick={() => setReportar(true)}>
            <Flag />
          </button>
        </div>
      </div>

      <div className="nr-leitor__cap">
        <span className="nr-pilula">
          <BookOpen /> Capítulo {ci + 1}
        </span>
        <h1>{cap.titulo}</h1>
        {revisao && <span className="nr-leitor__rev">Revisão · seu progresso já está salvo</span>}
      </div>

      <div className="nr-leitor__palco" ref={corpo}>
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.article
            key={pag}
            className="nr-pag"
            custom={dir}
            variants={virar}
            initial="entra"
            animate="centro"
            exit="sai"
            transition={{ duration: 0.38, ease: [0.3, 0.7, 0.2, 1] }}
            style={{ transformOrigin: dir >= 0 ? 'left center' : 'right center', ['--fonte' as string]: `${fonte}px` }}
          >
            <button type="button" className={cx('nr-ouvir', falando && 'nr-ouvir--on')} aria-label={falando ? 'Parar leitura' : 'Ouvir esta página'} title={falando ? 'Parar leitura' : 'Ouvir esta página'} onClick={() => falar(pagina.texto.join(' '))}>
              {falando ? <VolumeX /> : <Volume2 />}
            </button>
            {pagina.texto.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
            {pagina.img && (
              <figure className="nr-pag__fig">
                <button type="button" onClick={() => setLightbox(pagina.img!.n)} aria-label={`Ampliar: ${pagina.img.legenda}`}>
                  <img src={arte(pagina.img.n)} alt={pagina.img.legenda} />
                  <span className="nr-lupa" aria-hidden>
                    <ZoomIn />
                  </span>
                </button>
                <figcaption>{pagina.img.legenda}</figcaption>
              </figure>
            )}
            {ultima && (
              <motion.section className="nr-fimcap" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <div className="nr-fimcap__img">
                  <img src={arte(n.capa)} alt="" />
                  <button type="button" className="nr-lupa" aria-label="Ampliar imagem" onClick={() => setLightbox(n.capa)}>
                    <ZoomIn />
                  </button>
                </div>
                <div>
                  <h2>Fim do Capítulo!</h2>
                  <p>{revisao ? 'Quer testar de novo o que você lembra? Refaça o quiz quando quiser.' : 'Agora é hora de testar o que você aprendeu. Responda ao quiz e veja como foi sua leitura.'}</p>
                </div>
              </motion.section>
            )}
          </motion.article>
        </AnimatePresence>
      </div>

      <footer className="nr-leitor__rodape">
        <Barra valor={pct} texto={`${pct}%`} grande />
        <div className="nr-leitor__nav">
          <Botao v="contorno" ic={<ChevronLeft />} disabled={pag === 0} onClick={() => irPag(-1)}>
            Anterior
          </Botao>
          <span className="nr-leitor__cont">
            {String(pag + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} páginas
          </span>
          {ultima ? (
            <Botao icFim={<ArrowRight />} onClick={irParaQuiz}>
              Ir para quiz
            </Botao>
          ) : (
            <Botao icFim={<ChevronRight />} onClick={() => irPag(1)}>
              Próximo
            </Botao>
          )}
        </div>
      </footer>

      <Visualizador src={arte(lightbox ?? n.capa)} alt={pagina.img?.legenda ?? n.nome} aberto={!!lightbox} onFechar={() => setLightbox(null)} />
      <Reportar aberto={reportar} onFechar={() => setReportar(false)} onde="este capítulo" />
      <ModalIlustrado
        aberto={sair}
        onFechar={() => setSair(false)}
        arte="quiz/astronauta-saindo-porta"
        titulo="Deseja sair deste capítulo?"
        texto="Você pode sair quando quiser. Mas, se sair agora, vai perder o progresso do capítulo."
        principal="Continuar"
        onPrincipal={() => setSair(false)}
        secundario="Sair"
        onSecundario={sairDoCapitulo}
      />
    </div>
  )
}

/* ================================================================== quiz do capítulo */
export function QuizCapitulo() {
  const { p, m, setM } = useNarr()
  const { tela, premiar } = useSquad()
  const n = narrativaDe(p.id)
  const e = estDe(m, n.id)
  const ci = Math.max(0, Math.min(n.capitulos.length - 1, Number(p.cap ?? e.feitos) || 0))
  const cap = n.capitulos[ci]
  const revisao = ci < e.feitos

  useEffect(() => {
    if (ci > e.feitos) tela('detalhe', { id: n.id, modal: 'bloqueado' })
  }, [ci, e.feitos, n.id, tela])

  return (
    <Quiz
      key={`${n.id}-${ci}`}
      questoes={cap.quiz}
      titulo={`Capítulo ${ci + 1} · ${cap.titulo}`}
      etiqueta={n.titulo}
      pontosPorAcerto={revisao ? 0 : PONTOS_ACERTO}
      premiar={false}
      rotuloFinal="Voltar para narrativa"
      aoSair={() => tela('detalhe', { id: n.id })}
      aoTerminar={(r) => {
        const aprovado = r.total > 0 && r.acertos / r.total >= MINIMO_QUIZ
        if (revisao) {
          tela('detalhe', { id: n.id })
          return
        }
        if (!aprovado) {
          setM((x) => {
            x.n[n.id] = { ...estDe(x, n.id), lidoPendente: true }
          })
          tela('detalhe', { id: n.id, reprovado: { acertos: r.acertos, total: r.total } })
          return
        }
        const ultimo = ci === n.capitulos.length - 1
        setM((x) => {
          const atual = estDe(x, n.id)
          x.n[n.id] = { ...atual, feitos: Math.max(atual.feitos, ci + 1), lidoPendente: false }
        })
        premiar({ pontos: PONTOS_CAPITULO + PONTOS_ACERTO * r.acertos, motivo: `Capítulo concluído · ${cap.titulo}` })
        tela('detalhe', ultimo ? { id: n.id, fim: true } : { id: n.id, liberado: ci + 1 })
      }}
    />
  )
}
