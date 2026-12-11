// Lição · tela cheia do tópico: barra própria, conteúdo (resumo, vídeo, áudio, quiz) e "Lista de conteúdos" (ordem livre).
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  Bot,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Ellipsis,
  FileText,
  Flag,
  ListChecks,
  Maximize,
  MessageCircleQuestion,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Play,
  RotateCcw,
  TriangleAlert,
  Video,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useSquad, useTelaCheia } from '../../nucleo/estado'
import { Barra, Botao, Confirmar, arte, cx, useTeclasAlternativas } from '../../nucleo/ui'
import { Folha, ModalIlustrado, Reportar, Visualizador, useFala } from '../narrativas/comum'
import { BONUS_PERFEITO, PONTOS_ACERTO, ROTULO_TIPO, fmtTempo, hojeBr, quizVazio, topicoVazio, type Conteudo as TConteudo, type Topico } from './dados'
import { useLicao } from './estado'
import { FolhaTopicos } from './telas-intro'

const FONTES = [14, 16, 18, 20, 22]

function useMedia(q: string) {
  const [v, setV] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const f = () => setV(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [q])
  return v
}

const IC_TIPO: Record<TConteudo['tipo'], ReactNode> = {
  resumo: <FileText />,
  video: <Video />,
  audio: <AudioLines />,
  quiz: <MessageCircleQuestion />,
}

/* ================================================================== casca do tópico */
export function Conteudo() {
  useTelaCheia()
  const { l, e, mod, mudar, visao, irVisao, ui } = useLicao()
  const { aviso, abrirPainel, set } = useSquad()
  const t: Topico = l.topicos.find((x) => x.id === visao.topico) ?? l.topicos[0]
  const est = e.topicos[t.id]
  const item = t.conteudos.find((c) => c.id === visao.item) ?? t.conteudos[0]
  const estreito = useMedia('(max-width: 1100px)')
  const [listaMovel, setListaMovel] = useState(false)
  const [menu, setMenu] = useState(!!ui.menu)
  const [reiniciar, setReiniciar] = useState(false)
  const [reportar, setReportar] = useState(false)
  const [topicos, setTopicos] = useState(false)
  const [pendentes, setPendentes] = useState(ui.modal === 'pendentes')
  const fonte = mod.fonte ?? 16
  const feitos = est.concluido ? t.conteudos.map((c) => c.id) : est.feitos
  const pct = Math.round((feitos.length / t.conteudos.length) * 100)
  const quiz = t.conteudos.find((c) => c.tipo === 'quiz')!
  const quizFeito = feitos.includes(quiz.id)
  const outrosAbertos = l.topicos.some((o) => o.id !== t.id && !e.topicos[o.id].concluido)
  const listaVisivel = estreito ? listaMovel : !mod.recolhido

  const abrir = useCallback(
    (id: string) => {
      mudar((x) => {
        x.topicos[t.id].ultimo = id
        x.topicos[t.id].iniciado = true
      })
      setListaMovel(false)
      irVisao({ tela: 'conteudo', topico: t.id, item: id })
    },
    [mudar, irVisao, t.id],
  )
  const marcarFeito = useCallback(
    (id: string, titulo?: string) => {
      if (feitos.includes(id)) return
      mudar((x) => {
        const tt = x.topicos[t.id]
        if (!tt.feitos.includes(id)) tt.feitos.push(id)
        tt.iniciado = true
      })
      if (titulo) aviso('ok', titulo)
    },
    [feitos, mudar, t.id, aviso],
  )
  /** vai para o próximo conteúdo ainda não visto (ordem livre: só sugere) */
  const irProximo = (atual: string) => {
    const i = t.conteudos.findIndex((c) => c.id === atual)
    const ordem = [...t.conteudos.slice(i + 1), ...t.conteudos.slice(0, i)]
    const prox = ordem.find((c) => !feitos.includes(c.id) && c.id !== atual)
    if (prox) abrir(prox.id)
    else aviso('info', 'Você viu todos os conteúdos!', quizFeito ? `Agora é só tocar em ${outrosAbertos ? 'CONCLUIR TÓPICO' : 'CONCLUIR LIÇÃO'}.` : 'Falta só o quiz obrigatório.')
  }

  const concluir = (forcar = false) => {
    const pend = t.conteudos.filter((c) => !feitos.includes(c.id))
    if (pend.length && !forcar) {
      setPendentes(true)
      return
    }
    setPendentes(false)
    const ultimo = !outrosAbertos
    mudar((x) => {
      x.topicos[t.id].concluido = true
      if (ultimo) x.finalizadaEm = hojeBr()
    })
    if (ultimo)
      set((x) => {
        const a = x.atividades.find((at) => at.id === l.id)
        if (a) a.status = 'concluida'
      })
    irVisao(ultimo ? { tela: 'resultado', modal: 'parabens' } : { tela: 'intro', modal: 'topico' })
  }

  const mudaFonte = (d: number) =>
    mudar((_, m) => {
      const i = FONTES.indexOf(m.fonte ?? 16)
      m.fonte = FONTES[Math.max(0, Math.min(FONTES.length - 1, (i < 0 ? 1 : i) + d))]
    })

  const lista = (
    <div className="lc-lista">
      <div className="lc-lista__cab">
        <h2>Lista de conteúdos</h2>
        <button type="button" className="lc-qbt" aria-label={estreito ? 'Fechar lista' : 'Recolher lista'} title={estreito ? 'Fechar lista' : 'Recolher lista'} onClick={() => (estreito ? setListaMovel(false) : mudar((_, m) => (m.recolhido = true)))}>
          {estreito ? <X /> : <PanelRightClose />}
        </button>
      </div>
      <p className="lc-lista__sub">Escolha como prefere aprender. Explore os conteúdos desta lição no seu ritmo.</p>
      <Barra valor={pct} texto={`${pct}%`} />
      <ol className="lc-lista__itens">
        {t.conteudos.map((c) => {
          const ok = feitos.includes(c.id)
          const ativo = c.id === item.id
          return (
            <li key={c.id}>
              <button type="button" className={cx('lc-item', ativo && 'lc-item--ativo', ok && 'lc-item--ok')} aria-current={ativo ? 'step' : undefined} onClick={() => abrir(c.id)}>
                <span className="lc-item__ic">{ok ? <Check strokeWidth={3} /> : IC_TIPO[c.tipo]}</span>
                <span className="lc-item__txt">
                  <small>
                    {ROTULO_TIPO[c.tipo]}
                    {c.tipo === 'quiz' && (
                      <span className="lc-obrig">
                        <TriangleAlert /> Obrigatório
                      </span>
                    )}
                  </small>
                  <b>{c.titulo}</b>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      <div className="lc-lista__fim">
        <Botao cheio disabled={!quizFeito} onClick={() => concluir()} title={quizFeito ? undefined : 'Conclua o quiz obrigatório para liberar'}>
          {outrosAbertos ? 'Concluir tópico' : 'Concluir lição'}
        </Botao>
        {!quizFeito && <p className="lc-lista__dica">Conclua o quiz obrigatório para liberar.</p>}
      </div>
    </div>
  )

  return (
    <div className={cx('lc-tc', listaVisivel && !estreito && 'lc-tc--lista')} style={{ ['--lc-fonte' as string]: `${fonte}px` }}>
      <header className="lc-tc__topo">
        <button type="button" className="lc-voltar" onClick={() => irVisao({ tela: 'intro' })}>
          <ArrowLeft /> <span>Voltar</span>
        </button>
        <h1 className="lc-tc__titulo">{t.titulo}</h1>
        <div className="lc-tc__ferr">
          <button type="button" className="lc-qbt lc-qbt--t" aria-label="Aumentar texto" title="Aumentar texto" disabled={fonte >= 22} onClick={() => mudaFonte(1)}>
            T<sup>+</sup>
          </button>
          <button type="button" className="lc-qbt lc-qbt--t" aria-label="Diminuir texto" title="Diminuir texto" disabled={fonte <= 14} onClick={() => mudaFonte(-1)}>
            T<sup>-</sup>
          </button>
          <i className="lc-sep" aria-hidden />
          <button type="button" className="lc-qbt lc-so-largo" aria-label="Reportar problema" title="Reportar problema" onClick={() => setReportar(true)}>
            <Flag />
          </button>
          <div className="lc-menu">
            <button type="button" className="lc-qbt" aria-label="Mais opções" aria-expanded={menu} title="Mais opções" onClick={() => setMenu((v) => !v)}>
              <Ellipsis />
            </button>
            <AnimatePresence>
              {menu && (
                <motion.ul className="lc-menu__lista" role="menu" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} onMouseLeave={() => setMenu(false)}>
                  <li>
                    <button type="button" role="menuitem" onClick={() => (setMenu(false), setTopicos(true))}>
                      <ListChecks /> Tópicos avaliados
                    </button>
                  </li>
                  <li>
                    <button type="button" role="menuitem" onClick={() => (setMenu(false), abrirPainel('edu'))}>
                      <Bot /> Pedir ajuda ao Edu
                    </button>
                  </li>
                  <li>
                    <button type="button" role="menuitem" onClick={() => (setMenu(false), setReportar(true))}>
                      <Flag /> Reportar problema
                    </button>
                  </li>
                  <li>
                    <button type="button" role="menuitem" className="lc-menu__perigo" onClick={() => (setMenu(false), setReiniciar(true))}>
                      <RotateCcw /> Reiniciar este tópico
                    </button>
                  </li>
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
          {(estreito || mod.recolhido) && (
            <button type="button" className="lc-listabt" onClick={() => (estreito ? setListaMovel(true) : mudar((_, m) => (m.recolhido = false)))} aria-label="Abrir lista de conteúdos">
              <PanelRightOpen />
              <span>
                {feitos.length}/{t.conteudos.length}
              </span>
            </button>
          )}
        </div>
      </header>

      <main className="lc-tc__main">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={item.id} className="lc-tc__conteudo" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }}>
            {item.tipo === 'resumo' && <Resumo c={item} topico={t.id} feito={feitos.includes(item.id)} onFeito={(msg) => marcarFeito(item.id, msg)} onProximo={() => irProximo(item.id)} />}
            {item.tipo === 'video' && <VideoPlayer c={item} feito={feitos.includes(item.id)} onFeito={(msg) => marcarFeito(item.id, msg)} />}
            {item.tipo === 'audio' && <AudioPlayer c={item} feito={feitos.includes(item.id)} onFeito={(msg) => marcarFeito(item.id, msg)} />}
            {item.tipo === 'quiz' && <QuizLicao c={item} topico={t.id} onAprovado={() => marcarFeito(item.id)} onSairDepois={() => abrir(t.conteudos[0].id)} onConcluir={() => concluir()} rotuloConcluir={outrosAbertos ? 'Concluir tópico' : 'Concluir lição'} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {!estreito && (
        <AnimatePresence initial={false}>
          {!mod.recolhido && (
            <motion.aside key="lista" className="lc-tc__lista" aria-label="Lista de conteúdos" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }} transition={{ duration: 0.2 }}>
              {lista}
            </motion.aside>
          )}
        </AnimatePresence>
      )}
      {estreito && (
        <AnimatePresence>
          {listaMovel && (
            <>
              <motion.div key="v" className="lc-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setListaMovel(false)} />
              <motion.aside key="g" className="lc-tc__gaveta" aria-label="Lista de conteúdos" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}>
                {lista}
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      )}

      <ModalIlustrado
        aberto={pendentes}
        onFechar={() => setPendentes(false)}
        arte="licao/modal-livros-conteudos"
        titulo="Você ainda não concluiu todos os conteúdos!"
        texto="Que tal aproveitar enquanto está aqui?"
        principal="Continuar explorando"
        onPrincipal={() => {
          setPendentes(false)
          const p = t.conteudos.find((c) => !feitos.includes(c.id))
          if (p) abrir(p.id)
        }}
        secundario="Concluir mesmo assim"
        onSecundario={() => concluir(true)}
      />
      <Confirmar
        aberto={reiniciar}
        titulo="Reiniciar este tópico?"
        texto="Os conteúdos voltam a ficar como não vistos e o quiz recomeça do zero. Os pontos que você já ganhou continuam com você."
        sim="Reiniciar"
        perigo
        onNao={() => setReiniciar(false)}
        onSim={() => {
          setReiniciar(false)
          mudar((x) => {
            const premiadas = x.topicos[t.id].quiz.premiadas
            x.topicos[t.id] = { ...topicoVazio(), iniciado: true }
            x.topicos[t.id].quiz.premiadas = premiadas
          })
          abrir(t.conteudos[0].id)
          aviso('info', 'Tópico reiniciado', 'Bora explorar de novo!')
        }}
      />
      <Reportar aberto={reportar} onFechar={() => setReportar(false)} onde="este conteúdo" />
      <FolhaTopicos aberta={topicos} onFechar={() => setTopicos(false)} />
    </div>
  )
}

/* ------------------------------------------------------------------ barra "Você leu/assistiu/ouviu?" */
function Confirma({ ic, pergunta, feito, onSim }: { ic: ReactNode; pergunta: string; feito: boolean; onSim: () => void }) {
  return (
    <div className={cx('lc-conf', feito && 'lc-conf--ok')}>
      <span className="lc-conf__p">
        {ic} {pergunta}
      </span>
      {feito ? (
        <motion.span className="lc-conf__ok" initial={{ scale: 0.6 }} animate={{ scale: 1 }}>
          Concluído <Check strokeWidth={3} />
        </motion.span>
      ) : (
        <button type="button" className="lc-conf__sim" onClick={onSim}>
          Sim
        </button>
      )}
    </div>
  )
}

function Ouvir({ texto, rotulo = 'Ouvir' }: { texto: string; rotulo?: string }) {
  const [falando, falar] = useFala()
  return (
    <button type="button" className={cx('lc-ouvir', falando && 'lc-ouvir--on')} aria-label={falando ? 'Parar leitura' : rotulo} title={falando ? 'Parar leitura' : rotulo} onClick={() => falar(texto)}>
      {falando ? <VolumeX /> : <Volume2 />}
    </button>
  )
}

/* ================================================================== resumo */
function Resumo({ c, topico, feito, onFeito, onProximo }: { c: Extract<TConteudo, { tipo: 'resumo' }>; topico: string; feito: boolean; onFeito: (msg?: string) => void; onProximo: () => void }) {
  const { e, mudar } = useLicao()
  const total = c.secoes.length
  const sec = Math.min(total - 1, e.topicos[topico].secao[c.id] ?? 0)
  const [dir, setDir] = useState(1)
  const s = c.secoes[sec]
  const ultima = sec === total - 1
  const irSec = (d: number) => {
    setDir(d)
    mudar((x) => (x.topicos[topico].secao[c.id] = Math.max(0, Math.min(total - 1, sec + d))))
    document.querySelector('.lc-tc__main')?.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <div className="lc-resumo">
      <div className="lc-resumo__rolar">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div key={sec} initial={{ opacity: 0, x: dir * 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -30 }} transition={{ duration: 0.22 }}>
            <h2 className="lc-sectitulo">{s.titulo}</h2>
            <div className="lc-resumo__ferr">
              <Ouvir texto={`${s.titulo}. ${s.paragrafos.join(' ')}`} rotulo="Ouvir esta seção" />
              <Confirma ic={<FileText />} pergunta="Você leu esse resumo?" feito={feito} onSim={() => onFeito('Resumo concluído!')} />
            </div>
            <div className="lc-texto">
              {s.paragrafos.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <footer className="lc-nav">
        <Barra valor={sec + 1} max={total} texto={`${Math.round(((sec + 1) / total) * 100)}%`} />
        <div className="lc-nav__bts">
          <Botao v="neutro" ic={<ChevronLeft />} disabled={sec === 0} onClick={() => irSec(-1)}>
            Anterior
          </Botao>
          <span className="lc-nav__cont">
            {sec + 1} de {total} seções
          </span>
          {ultima ? (
            <Botao
              icFim={<Check />}
              onClick={() => {
                onFeito(feito ? undefined : 'Resumo concluído!')
                onProximo()
              }}
            >
              Finalizar
            </Botao>
          ) : (
            <Botao icFim={<ChevronRight />} onClick={() => irSec(1)}>
              Próximo
            </Botao>
          )}
        </div>
      </footer>
    </div>
  )
}

/* ================================================================== vídeo (player simulado) */
function VideoPlayer({ c, feito, onFeito }: { c: Extract<TConteudo, { tipo: 'video' }>; feito: boolean; onFeito: (msg?: string) => void }) {
  const [t, setT] = useState(0)
  const [tocando, setTocando] = useState(false)
  const [comecou, setComecou] = useState(false)
  const [mudo, setMudo] = useState(false)
  const [vel, setVel] = useState(1)
  const caixa = useRef<HTMLDivElement>(null)
  const frases = c.texto.split(/(?<=[.!?])\s+/)
  useEffect(() => {
    if (!tocando) return
    const id = window.setInterval(() => setT((v) => Math.min(c.duracao, v + 0.25 * vel)), 250)
    return () => window.clearInterval(id)
  }, [tocando, vel, c.duracao])
  useEffect(() => {
    if (t >= c.duracao && tocando) {
      setTocando(false)
      onFeito(feito ? undefined : 'Vídeo concluído!')
    }
  }, [t, c.duracao, tocando, onFeito, feito])
  const play = () => {
    if (t >= c.duracao) setT(0)
    setComecou(true)
    setTocando((v) => !v)
  }
  const legenda = frases[Math.min(frases.length - 1, Math.floor((t / c.duracao) * frases.length))]
  return (
    <div className="lc-midia">
      <div ref={caixa} className={cx('lc-video', tocando && 'lc-video--tocando')}>
        <img className="lc-video__capa" src={arte(c.capa)} alt={`Capa do vídeo: ${c.titulo}`} />
        {comecou && <span className="lc-video__legenda">{legenda}</span>}
        {!tocando && (
          <motion.button type="button" className="lc-video__play" aria-label="Reproduzir vídeo" onClick={play} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} whileHover={{ scale: 1.08 }}>
            <Play fill="currentColor" />
          </motion.button>
        )}
        {comecou && (
          <div className="lc-video__ctrl" onClick={(ev) => ev.stopPropagation()}>
            <button type="button" aria-label={tocando ? 'Pausar' : 'Reproduzir'} onClick={play}>
              {tocando ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
            </button>
            <button type="button" aria-label={mudo ? 'Ativar som' : 'Silenciar'} onClick={() => setMudo((v) => !v)}>
              {mudo ? <VolumeX /> : <Volume2 />}
            </button>
            <span className="lc-tempo">
              {fmtTempo(t)} / {fmtTempo(c.duracao)}
            </span>
            <input type="range" className="lc-range" min={0} max={c.duracao} step={1} value={t} onChange={(ev) => setT(Number(ev.target.value))} aria-label="Posição do vídeo" style={{ ['--p' as string]: `${(t / c.duracao) * 100}%` }} />
            <button type="button" className="lc-vel" aria-label="Velocidade" onClick={() => setVel((v) => (v === 1 ? 1.5 : v === 1.5 ? 2 : 1))}>
              {vel}x
            </button>
            <button type="button" aria-label="Tela cheia" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : caixa.current?.requestFullscreen?.())?.catch?.(() => {})}>
              <Maximize />
            </button>
          </div>
        )}
      </div>
      <Confirma ic={<Video />} pergunta="Assistiu este vídeo?" feito={feito} onSim={() => onFeito('Vídeo concluído!')} />
      <div className="lc-texto">
        <p>{c.texto}</p>
      </div>
    </div>
  )
}

/* ================================================================== áudio */
function AudioPlayer({ c, feito, onFeito }: { c: Extract<TConteudo, { tipo: 'audio' }>; feito: boolean; onFeito: (msg?: string) => void }) {
  const [t, setT] = useState(0)
  const [tocando, setTocando] = useState(false)
  const [vol, setVol] = useState(80)
  const [volAberto, setVolAberto] = useState(false)
  useEffect(() => {
    if (!tocando) return
    const id = window.setInterval(() => setT((v) => Math.min(c.duracao, v + 1)), 1000)
    return () => window.clearInterval(id)
  }, [tocando, c.duracao])
  useEffect(() => {
    if (t >= c.duracao && tocando) {
      setTocando(false)
      onFeito(feito ? undefined : 'Áudio concluído!')
    }
  }, [t, c.duracao, tocando, onFeito, feito])
  return (
    <div className="lc-midia">
      <div className={cx('lc-audio', tocando && 'lc-audio--tocando')}>
        <button type="button" className="lc-audio__play" aria-label={tocando ? 'Pausar' : 'Ouvir'} onClick={() => (t >= c.duracao && setT(0), setTocando((v) => !v))}>
          {tocando ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        </button>
        <span className="lc-tempo">
          {fmtTempo(t)} / {fmtTempo(c.duracao)}
        </span>
        <span className="lc-onda" aria-hidden>
          {Array.from({ length: 5 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${i * 0.12}s` }} />
          ))}
        </span>
        <input type="range" className="lc-range" min={0} max={c.duracao} step={1} value={t} onChange={(ev) => setT(Number(ev.target.value))} aria-label="Posição do áudio" style={{ ['--p' as string]: `${(t / c.duracao) * 100}%` }} />
        <div className="lc-vol">
          <button type="button" aria-label="Volume" aria-expanded={volAberto} onClick={() => setVolAberto((v) => !v)}>
            {vol === 0 ? <VolumeX /> : <Volume2 />}
          </button>
          <AnimatePresence>
            {volAberto && (
              <motion.div className="lc-vol__pop" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <input type="range" className="lc-range" min={0} max={100} value={vol} onChange={(ev) => setVol(Number(ev.target.value))} aria-label="Volume" style={{ ['--p' as string]: `${vol}%` }} />
                <span>{vol}%</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <Confirma ic={<AudioLines />} pergunta="Ouviu este áudio?" feito={feito} onSim={() => onFeito('Áudio concluído!')} />
      <div className="lc-texto">
        {c.paragrafos.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </div>
  )
}

/* ================================================================== quiz obrigatório */
const LETRA = ['A', 'B', 'C', 'D']
function QuizLicao({
  c,
  topico,
  onAprovado,
  onSairDepois,
  onConcluir,
  rotuloConcluir,
}: {
  c: Extract<TConteudo, { tipo: 'quiz' }>
  topico: 'mat' | 'his'
  onAprovado: () => void
  onSairDepois: () => void
  onConcluir: () => void
  rotuloConcluir: string
}) {
  const { e, mudar, ui } = useLicao()
  const { premiar, aviso, abrirPainel } = useSquad()
  const qz = e.topicos[topico].quiz
  const n = c.questoes.length
  const [refazendo, setRefazendo] = useState(false)
  const [solucao, setSolucao] = useState(!!ui.solucao)
  const [reprovado, setReprovado] = useState(ui.modal === 'reprovado')
  const [figura, setFigura] = useState(false)
  const q = c.questoes[Math.min(qz.i, n - 1)]
  const resposta = qz.respostas[qz.i] ?? null
  const certa = qz.conferida && resposta === q.correta
  const ultima = qz.i === n - 1
  const resumo = qz.aprovado && !refazendo
  // teclas A–D marcam a alternativa
  useTeclasAlternativas(
    q.alternativas.length,
    (k) =>
      mudar((x) => {
        x.topicos[topico].quiz.sel = q.alternativas[k].id
      }),
    !qz.conferida && !resumo,
  )

  const zerar = () =>
    mudar((x) => {
      const z = x.topicos[topico].quiz
      x.topicos[topico].quiz = { ...quizVazio(), aprovado: z.aprovado, acertos: z.acertos, premiadas: z.premiadas }
    })

  const responder = () => {
    if (!qz.sel) return
    const ok = qz.sel === q.correta
    const premia = ok && !qz.premiadas.includes(qz.i)
    mudar((x) => {
      const z = x.topicos[topico].quiz
      z.respostas[z.i] = z.sel
      z.conferida = true
      if (premia) z.premiadas.push(z.i)
      x.topicos[topico].iniciado = true
    })
    if (premia) premiar({ pontos: PONTOS_ACERTO, motivo: 'Quiz da lição · acerto', silencioso: true })
  }
  const continuar = () => {
    setSolucao(false)
    if (!ultima) {
      mudar((x) => {
        const z = x.topicos[topico].quiz
        z.i += 1
        z.sel = null
        z.conferida = false
      })
      document.querySelector('.lc-tc__main')?.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const acertos = c.questoes.filter((qq, i) => qz.respostas[i] === qq.correta).length
    const aprovado = acertos > n / 2
    // bônus de quem acerta todas: uma vez só por tópico
    if (acertos === n && qz.acertos < n) premiar({ pontos: BONUS_PERFEITO, motivo: 'Quiz da lição · acertou todas', silencioso: true })
    if (aprovado || qz.aprovado) {
      mudar((x) => {
        const z = x.topicos[topico].quiz
        z.aprovado = true
        z.acertos = Math.max(aprovado ? acertos : 0, z.acertos)
      })
      setRefazendo(false)
      if (aprovado) {
        onAprovado()
        aviso('ok', 'Quiz concluído!', `Você acertou ${acertos} de ${n}.`)
      } else aviso('aviso', `Você acertou ${acertos} de ${n} desta vez`, 'Seu quiz já estava aprovado, então nada muda.')
    } else setReprovado(true)
  }

  if (resumo)
    return (
      <div className="lc-quiz-ok">
        <motion.span className="lc-quiz-ok__ic" initial={{ scale: 0.4, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 12 }}>
          <CircleCheck />
        </motion.span>
        <h2>Quiz concluído!</h2>
        <p>
          Você acertou <b>{qz.acertos}</b> de <b>{n}</b> questões e ganhou <b>+{qz.premiadas.length * PONTOS_ACERTO + (qz.acertos === n ? BONUS_PERFEITO : 0)} pontos</b>.
        </p>
        <p className="lc-quiz-ok__dica">Agora você já pode concluir este tópico.</p>
        <div className="lc-quiz-ok__acoes">
          <Botao
            v="contorno"
            ic={<RotateCcw />}
            onClick={() => {
              zerar()
              setRefazendo(true)
            }}
          >
            Refazer quiz
          </Botao>
          <Botao icFim={<Check />} onClick={onConcluir}>
            {rotuloConcluir}
          </Botao>
        </div>
      </div>
    )

  return (
    <div className="lc-quiz">
      <div className="lc-quiz__cab">
        <h2>
          Questão {qz.i + 1} de {n}
        </h2>
        <div className="lc-passos" aria-hidden>
          {c.questoes.map((qq, i) => {
            const r = qz.respostas[i]
            const st = r == null || (i === qz.i && !qz.conferida) ? (i === qz.i ? 'atual' : '') : r === qq.correta ? 'ok' : 'erro'
            return <i key={i} className={cx(st && `lc-passo--${st}`)} />
          })}
        </div>
      </div>
      <div className="lc-quiz__corpo">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={qz.i} initial={{ opacity: 0, x: 26 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -26 }} transition={{ duration: 0.2 }}>
            <Ouvir texto={`${q.enunciado} ${q.alternativas.map((a, i) => `${LETRA[i]}: ${a.texto}`).join(' ')}`} rotulo="Ler questão" />
            <p className="lc-quiz__enun">{q.enunciado}</p>
            {q.img && (
              <figure className="lc-quiz__fig">
                <button type="button" onClick={() => setFigura(true)} aria-label="Ampliar imagem da questão">
                  <img src={arte(q.img)} alt="Pirâmides do Egito" />
                  <span className="lc-lupa">
                    <ZoomIn />
                  </span>
                </button>
                <figcaption>Fonte da imagem: ChatGPT</figcaption>
              </figure>
            )}
            <hr className="lc-hr" />
            <div className="lc-alts" role="radiogroup" aria-label="Alternativas">
              {q.alternativas.map((a, i) => {
                const sel = (qz.conferida ? resposta : qz.sel) === a.id
                const st = qz.conferida ? (a.id === q.correta ? 'certa' : sel ? 'errada' : '') : sel ? 'sel' : ''
                return (
                  <motion.button
                    key={a.id}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    disabled={qz.conferida}
                    className={cx('lc-alt', st && `lc-alt--${st}`)}
                    onClick={() =>
                      mudar((x) => {
                        x.topicos[topico].quiz.sel = a.id
                      })
                    }
                    animate={st === 'errada' ? { x: [0, -6, 6, -4, 4, 0] } : st === 'certa' && sel ? { scale: [1, 1.02, 1] } : {}}
                    transition={{ duration: 0.4 }}
                  >
                    <span className="lc-alt__l">{LETRA[i]}</span>
                    {a.texto}
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <footer className={cx('lc-quiz__rodape', qz.conferida && (certa ? 'lc-quiz__rodape--ok' : 'lc-quiz__rodape--erro'))}>
        {qz.conferida ? (
          <>
            <motion.span className="lc-feed" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              {certa ? (
                <>
                  <CircleCheck /> Acertou! 🎉 <small>+{PONTOS_ACERTO} pontos</small>
                </>
              ) : (
                <>
                  <CircleX /> Quase! Alternativa errada.
                </>
              )}
            </motion.span>
            <span className="lc-quiz__bts">
              <Botao v="neutro" onClick={() => setSolucao(true)}>
                Ver solução
              </Botao>
              <Botao v={certa ? 'verde' : 'perigo'} icFim={ultima ? undefined : <ArrowRight />} onClick={continuar}>
                {ultima ? 'Finalizar' : 'Continuar'}
              </Botao>
            </span>
          </>
        ) : (
          <>
            <span />
            <Botao icFim={<ArrowRight />} disabled={!qz.sel} onClick={responder}>
              Responder
            </Botao>
          </>
        )}
      </footer>

      <Folha aberta={solucao} onFechar={() => setSolucao(false)} rotulo="Solução" className="lc-sol">
        <div className="lc-sol__corpo">
          <Ouvir texto={`Solução. Alternativa correta: ${q.alternativas.find((a) => a.id === q.correta)?.texto}. ${q.solucao ?? ''}`} rotulo="Ouvir solução" />
          <h2>Solução</h2>
          <p className="lc-sol__alt">
            Alternativa correta: {LETRA[q.alternativas.findIndex((a) => a.id === q.correta)]}) {q.alternativas.find((a) => a.id === q.correta)?.texto}
          </p>
          {(q.solucao ?? '').split('\n\n').map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <div className="lc-sol__bts">
            <Botao
              v="neutro"
              ic={<Bot />}
              onClick={() => {
                setSolucao(false)
                abrirPainel('edu')
              }}
            >
              Explique melhor
            </Botao>
            <Botao v={certa ? 'verde' : 'perigo'} icFim={<ArrowRight />} onClick={continuar}>
              {ultima ? 'Finalizar' : 'Continuar'}
            </Botao>
          </div>
        </div>
      </Folha>
      <Visualizador src={arte(q.img ?? 'licao/quiz-figura-piramides')} alt="Pirâmides do Egito" aberto={figura} onFechar={() => setFigura(false)} />
      <ModalIlustrado
        aberto={reprovado}
        onFechar={() => setReprovado(false)}
        arte="licao/modal-quiz-erro"
        titulo="Vamos tentar mais uma vez?"
        texto="Você precisa acertar mais da metade das questões para concluir o quiz!"
        principal="Tentar novamente"
        onPrincipal={() => {
          setReprovado(false)
          zerar()
        }}
        secundario="Fechar e tentar depois"
        onSecundario={() => {
          setReprovado(false)
          zerar()
          onSairDepois()
        }}
      />
    </div>
  )
}
