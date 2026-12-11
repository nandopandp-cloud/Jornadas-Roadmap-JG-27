// Biblioteca · Leitor de Resumo em tela cheia: 6 seções (texto, figura, perguntas frequentes, vídeo),
// stepper, sumário flutuante, áudio (leitura em voz alta), tamanho da letra, menu ⋯ com atalhos,
// reportar erro, modal de saída (progresso salvo) e modal de conclusão que leva ao Treino.
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CircleHelp,
  Flag,
  GripVertical,
  LogOut,
  Maximize,
  MoreHorizontal,
  MoreVertical,
  Pause,
  Play,
  Volume2,
  VolumeX,
  ZoomIn,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { useSquad, useTelaCheia } from '../../nucleo/estado'
import { Alterna, AreaTexto, Arte, Botao, Modal, arte, cx, mmss } from '../../nucleo/ui'
import { useFala } from '../../quiz/voz'
import { useAbertoInicial, useBib, useNav } from './comum'
import { acharTopico, type Secao } from './dados'

const OPCOES_ERRO = ['Erro de Escrita', 'Informação incorreta', 'Conteúdo impróprio', 'Outro tipo de erro']

/** texto corrido de uma seção (para o áudio) */
function textoDaSecao(s: Secao) {
  if (s.tipo === 'faq') return [s.titulo, ...s.perguntas.flatMap((q, i) => [`${i + 1}. ${q.p}`, q.r])].join(' ')
  if (s.tipo === 'video') return `${s.titulo}. Assista ao vídeo para revisar o conteúdo.`
  return [s.titulo, ...s.paragrafos, ...(s.figura ? [s.figura.legenda] : []), ...(s.depois ?? [])].join(' ')
}

export function Leitor({ p }: { p: Record<string, unknown> }) {
  useTelaCheia()
  const { aviso, premiar } = useSquad()
  const [m, setM] = useBib()
  const nav = useNav()
  const l = acharTopico(String(p.topico ?? 'comparacao-decimais')) ?? acharTopico('comparacao-decimais')!
  const t = l.topico
  const secoes = t.secoes ?? []
  const n = secoes.length
  const prog = m.topicos[t.id]
  const vistas = prog?.vistas ?? []
  const inicial = typeof p.secao === 'number' ? p.secao : Math.min(prog?.atual ?? 0, n - 1)
  const [i, setI] = useState(Math.max(0, Math.min(n - 1, inicial)))
  const [fonte, setFonte] = useState(16)
  const [audioOn, setAudioOn] = useState(true)
  const [menu, setMenu] = useState(!!p.menu)
  const [sumario, setSumario] = useState(!!p.sumario)
  const [sair, setSair] = useAbertoInicial(!!p.sair)
  const [concluido, setConcluido] = useAbertoInicial(!!p.concluido)
  const [reportar, setReportar] = useAbertoInicial(!!p.reportar)
  const [ajuda, setAjuda] = useAbertoInicial(!!p.ajuda)
  const [zoom, setZoom] = useState<string | null>(null)
  const fala = useFala()
  const corpo = useRef<HTMLDivElement>(null)
  const s = secoes[i]
  const pct = Math.round(((i + 1) / n) * 100)
  const algumModal = sair || concluido || reportar || ajuda || !!zoom

  // salva onde parou
  useEffect(() => {
    setM((x) => {
      const pr = (x.topicos[t.id] ??= { vistas: [], atual: 0, quando: Date.now() })
      pr.atual = i
      pr.quando = Date.now()
    })
    corpo.current?.scrollTo({ top: 0 })
    fala.parar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, t.id])

  const marcarVista = useCallback(
    (k: number) =>
      setM((x) => {
        const pr = (x.topicos[t.id] ??= { vistas: [], atual: 0, quando: Date.now() })
        if (!pr.vistas.includes(k)) pr.vistas.push(k)
      }),
    [setM, t.id],
  )

  const proximo = () => {
    marcarVista(i)
    if (i < n - 1) setI(i + 1)
    else finalizar()
  }
  const finalizar = () => {
    const jaEra = vistas.length >= n
    setM((x) => {
      const pr = (x.topicos[t.id] ??= { vistas: [], atual: 0, quando: Date.now() })
      pr.vistas = Array.from({ length: n }, (_, k) => k)
      pr.atual = 0
    })
    fala.parar()
    setConcluido(true)
    if (!jaEra) premiar({ pontos: 30, estrelas: 1, motivo: `Resumo concluído · ${t.titulo}` })
  }
  const letra = (d: number) => setFonte((f) => Math.max(13, Math.min(22, f + d)))

  // atalhos de teclado
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement
      if (alvo.tagName === 'TEXTAREA' || alvo.tagName === 'INPUT') return
      if (algumModal) return
      if (e.key === 'Escape') {
        if (menu || sumario) {
          setMenu(false)
          setSumario(false)
        } else setSair(true)
      } else if (e.key === 'm' || e.key === 'M') setAjuda(true)
      else if (e.key === 'r' || e.key === 'R') setReportar(true)
      else if (e.key === '+' || e.key === '=') letra(2)
      else if (e.key === '-') letra(-2)
      else if (e.key === 'ArrowRight') proximo()
      else if (e.key === 'ArrowLeft' && i > 0) setI(i - 1)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  if (!s)
    return (
      <div className="bib-leitor">
        <div className="bib-leitor__vazio">
          <b>Este resumo chega em breve.</b>
          <Botao onClick={() => nav.topico(t.id)}>Voltar ao tópico</Botao>
        </div>
      </div>
    )

  return (
    <div className="bib-leitor" style={{ '--fonte': `${fonte}px` } as CSSProperties}>
      {/* barra superior */}
      <header className="bib-leitor__topo">
        <button type="button" className="bib-voltar bib-voltar--leitor" onClick={() => setSair(true)}>
          <ArrowLeft /> <span>Voltar para Tópico</span>
        </button>
        <div className="bib-leitor__ferr">
          <button type="button" className="bib-ferr" aria-label="Aumentar letra" title="Aumentar letra (+)" onClick={() => letra(2)} disabled={fonte >= 22}>
            T<sup>+</sup>
          </button>
          <button type="button" className="bib-ferr" aria-label="Diminuir letra" title="Diminuir letra (−)" onClick={() => letra(-2)} disabled={fonte <= 13}>
            T<sup>−</sup>
          </button>
          <i className="bib-ferr__div" />
          <button type="button" className="bib-ferr" aria-label="Reportar erro" title="Reportar erro (R)" onClick={() => setReportar(true)}>
            <Flag />
          </button>
          <div className="bib-menu-wrap">
            <button type="button" className={cx('bib-ferr', menu && 'bib-ferr--ativo')} aria-label="Mais opções" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
              <MoreHorizontal />
            </button>
            <AnimatePresence>
              {menu && (
                <>
                  <div className="bib-menu-fora" onClick={() => setMenu(false)} />
                  <motion.div className="bib-menu" role="menu" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                    <div className="bib-menu__item">
                      <span>{audioOn ? 'Desativar áudio' : 'Ativar áudio'}</span>
                      <Alterna
                        on={audioOn}
                        rotulo="Áudio"
                        onChange={(v) => {
                          setAudioOn(v)
                          if (!v) fala.parar()
                        }}
                      />
                    </div>
                    <ItemMenu rot="Me ajuda" tecla="M" onClick={() => (setMenu(false), setAjuda(true))} />
                    <hr />
                    <ItemMenu rot="Aumentar letra" tecla="+" onClick={() => letra(2)} />
                    <ItemMenu rot="Diminuir letra" tecla="-" onClick={() => letra(-2)} />
                    <ItemMenu rot="Reportar erro" tecla="R" onClick={() => (setMenu(false), setReportar(true))} />
                    <ItemMenu rot="Sair do resumo" tecla="ESC" onClick={() => (setMenu(false), setSair(true))} />
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* corpo */}
      <div className="bib-leitor__corpo" ref={corpo}>
        <div className="bib-leitor__cab">
          <ol className="bib-passos" aria-label="Seções">
            {secoes.map((_, k) => {
              const feito = vistas.includes(k) && k !== i
              return (
                <li key={k} className={cx(k === i && 'bib-passo--atual', feito && 'bib-passo--feito')}>
                  {k > 0 && <i className={cx(vistas.includes(k - 1) && 'bib-passo__linha--ok')} />}
                  <button type="button" onClick={() => setI(k)} aria-label={`Seção ${k + 1}`} aria-current={k === i ? 'step' : undefined}>
                    {feito ? <Check /> : k + 1}
                  </button>
                </li>
              )
            })}
          </ol>
          <AnimatePresence mode="wait">
            <motion.h1 key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
              {s.titulo}
            </motion.h1>
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait">
          <motion.article key={i} className="bib-texto" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.22 }}>
            {s.tipo !== 'video' && audioOn && (
              <button
                type="button"
                className={cx('bib-audio', fala.tocando && 'bib-audio--on')}
                aria-label={fala.tocando ? 'Parar leitura' : 'Ouvir esta seção'}
                title={fala.tocando ? 'Parar leitura' : 'Ouvir esta seção'}
                onClick={() => (fala.tocando ? fala.parar() : fala.tocar(textoDaSecao(s)))}
              >
                {fala.tocando ? <Pause /> : <Volume2 />}
              </button>
            )}
            <CorpoSecao s={s} zoom={setZoom} />
          </motion.article>
        </AnimatePresence>
      </div>

      {/* sumário flutuante */}
      <div className="bib-sumario">
        <AnimatePresence>
          {sumario && (
            <motion.ol className="bib-sumario__lista" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
              {secoes.map((x, k) => (
                <li key={k}>
                  <button
                    type="button"
                    className={cx(k === i && 'bib-sumario__atual')}
                    onClick={() => {
                      setI(k)
                      setSumario(false)
                    }}
                  >
                    {vistas.includes(k) && k !== i ? <Check /> : <span>{k + 1}.</span>}
                    {x.titulo}
                  </button>
                </li>
              ))}
            </motion.ol>
          )}
        </AnimatePresence>
        <button type="button" className="bib-sumario__pilula" aria-expanded={sumario} onClick={() => setSumario((v) => !v)}>
          <GripVertical />
          <b>Sumário</b>
          <span className="bib-sumario__pct" style={{ '--p': `${pct}%` } as CSSProperties}>
            {pct}%
          </span>
          <ChevronsUpDown />
        </button>
      </div>

      {/* rodapé */}
      <footer className="bib-leitor__rodape">
        <div className="bib-leitor__prog" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <motion.i animate={{ width: `${pct}%` }} transition={{ type: 'spring', damping: 24 }} />
          <span>{pct}%</span>
        </div>
        <div className="bib-leitor__nav">
          <Botao v="neutro" ic={<ChevronLeft />} disabled={i === 0} onClick={() => setI(i - 1)}>
            Anterior
          </Botao>
          <span className="bib-leitor__conta">
            {i + 1} de {n} seções
          </span>
          <Botao icFim={<ChevronRight />} onClick={proximo}>
            {i === n - 1 ? 'Finalizar resumo' : 'Próximo'}
          </Botao>
        </div>
      </footer>

      {/* modais */}
      <Modal aberto={sair} onFechar={() => setSair(false)} centro rotulo="Sair do resumo">
        <Arte n="biblioteca/astronauta-sair" className="bib-modal-arte bib-modal-arte--larga" />
        <h2 className="sq-h2">Deseja sair deste resumo?</h2>
        <p className="sq-sub">Seu progresso ficará salvo. Você poderá continuar depois de onde parou.</p>
        <Botao cheio onClick={() => setSair(false)}>
          Continuar
        </Botao>
        <button type="button" className="bib-link" onClick={() => (fala.parar(), nav.topico(t.id))}>
          Sair
        </button>
      </Modal>

      <Modal aberto={concluido} onFechar={() => setConcluido(false)} centro rotulo="Resumo concluído">
        <motion.div initial={{ scale: 0.6, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 10 }}>
          <Arte n="biblioteca/caderno-resumo-concluido" className="bib-modal-arte" />
        </motion.div>
        <h2 className="sq-h2">Você concluiu este resumo!</h2>
        <p className="sq-sub">{m.topicos[t.id]?.treino ? 'Quer refazer o treino para fixar ainda mais?' : 'Que tal praticar o que aprendeu com um treino?'}</p>
        <Botao cheio icFim={<ArrowRight />} onClick={() => nav.treino(t.id)}>
          {m.topicos[t.id]?.treino ? 'Refazer treino' : 'Fazer treino'}
        </Botao>
        <button type="button" className="bib-link" onClick={() => nav.topico(t.id, { fim: 1 })}>
          Voltar ao tópico
        </button>
      </Modal>

      <ModalReportar
        aberto={reportar}
        onFechar={() => setReportar(false)}
        onEnviar={() => {
          setReportar(false)
          aviso('ok', 'Recebemos seu relato!', 'Obrigado por avisar a gente. Já vamos dar uma olhada!')
        }}
      />

      <Modal aberto={ajuda} onFechar={() => setAjuda(false)} rotulo="Me ajuda">
        <span className="bib-ajuda__ic">
          <CircleHelp />
        </span>
        <h2 className="sq-h2">Como usar o resumo</h2>
        <ul className="bib-ajuda">
          <li>
            <Volume2 />
            <span>Toque no alto-falante para ouvir a seção em voz alta.</span>
          </li>
          <li>
            <b>T±</b>
            <span>Aumente ou diminua o tamanho da letra.</span>
          </li>
          <li>
            <GripVertical />
            <span>
              Abra o <b>Sumário</b> para pular para qualquer seção.
            </span>
          </li>
          <li>
            <Flag />
            <span>
              Achou algo errado? Use <b>Reportar erro</b>.
            </span>
          </li>
          <li>
            <LogOut />
            <span>Pode sair quando quiser: seu progresso fica salvo.</span>
          </li>
        </ul>
        <div className="bib-ajuda__teclas">
          <span>
            <kbd>←</kbd>
            <kbd>→</kbd> seções
          </span>
          <span>
            <kbd>+</kbd>
            <kbd>-</kbd> letra
          </span>
          <span>
            <kbd>R</kbd> reportar
          </span>
          <span>
            <kbd>ESC</kbd> sair
          </span>
        </div>
        <Botao cheio onClick={() => setAjuda(false)}>
          Entendi
        </Botao>
      </Modal>

      <Modal aberto={!!zoom} onFechar={() => setZoom(null)} tam="l" rotulo="Imagem ampliada">
        {zoom && <img src={arte(zoom)} alt="Imagem ampliada" className="bib-zoom" />}
      </Modal>
    </div>
  )
}

function ItemMenu({ rot, tecla, onClick }: { rot: string; tecla: string; onClick: () => void }) {
  return (
    <button type="button" role="menuitem" className="bib-menu__item" onClick={onClick}>
      <span>{rot}</span>
      <kbd>{tecla}</kbd>
    </button>
  )
}

function CorpoSecao({ s, zoom }: { s: Secao; zoom: (img: string) => void }) {
  if (s.tipo === 'faq')
    return (
      <ol className="bib-faq">
        {s.perguntas.map((q, k) => (
          <motion.li key={k} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * k }}>
            <b>{q.p}</b>
            <ul>
              <li>{q.r}</li>
            </ul>
          </motion.li>
        ))}
      </ol>
    )
  if (s.tipo === 'video') return <Video s={s} />
  return (
    <>
      {s.paragrafos.map((x, k) => (
        <p key={k}>{x}</p>
      ))}
      {s.figura && (
        <figure className="bib-figura">
          <figcaption>{s.figura.legenda}</figcaption>
          <div className="bib-figura__img">
            <Arte n={s.figura.img} alt={s.figura.legenda} />
            <button type="button" aria-label="Ampliar imagem" onClick={() => zoom(s.figura!.img)}>
              <ZoomIn />
            </button>
          </div>
          {s.figura.fonte && <small>{s.figura.fonte}</small>}
        </figure>
      )}
      {s.depois?.map((x, k) => (
        <p key={'d' + k}>{x}</p>
      ))}
    </>
  )
}

/** player de vídeo simulado (thumb + controles funcionais) */
function Video({ s }: { s: Extract<Secao, { tipo: 'video' }> }) {
  const { aviso } = useSquad()
  const [t, setT] = useState(s.atual)
  const [tocando, setTocando] = useState(false)
  const [mudo, setMudo] = useState(false)
  const caixa = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!tocando) return
    const k = window.setInterval(() => setT((v) => (v + 1 >= s.total ? (setTocando(false), s.total) : v + 1)), 1000)
    return () => window.clearInterval(k)
  }, [tocando, s.total])
  return (
    <div className="bib-video" ref={caixa}>
      <Arte n={s.thumb} className="bib-video__thumb" alt={s.titulo} />
      {!tocando && (
        <button type="button" className="bib-video__grande" aria-label="Reproduzir vídeo" onClick={() => setTocando(true)}>
          <Play />
        </button>
      )}
      {tocando && <span className="bib-video__ao-vivo">Reproduzindo…</span>}
      <div className="bib-video__ctrl">
        <button type="button" aria-label={tocando ? 'Pausar' : 'Reproduzir'} onClick={() => setTocando((v) => !v)}>
          {tocando ? <Pause /> : <Play />}
        </button>
        <button type="button" aria-label={mudo ? 'Ativar som' : 'Desativar som'} onClick={() => setMudo((v) => !v)}>
          {mudo ? <VolumeX /> : <Volume2 />}
        </button>
        <span className="bib-video__t">{mmss(t).replace(/^0/, '')}</span>
        <input
          type="range"
          min={0}
          max={s.total}
          value={t}
          onChange={(e) => setT(Number(e.target.value))}
          aria-label="Posição do vídeo"
          style={{ '--p': `${(t / s.total) * 100}%` } as CSSProperties}
        />
        <span className="bib-video__t">{mmss(s.total).replace(/^0/, '')}</span>
        <button type="button" aria-label="Mais opções do vídeo" onClick={() => aviso('info', 'Velocidade e legendas', 'No app final, aqui ficam a velocidade de reprodução e as legendas.')}>
          <MoreVertical />
        </button>
        <button
          type="button"
          aria-label="Tela cheia"
          onClick={() => {
            const el = caixa.current
            if (document.fullscreenElement) void document.exitFullscreen()
            else if (el?.requestFullscreen) el.requestFullscreen().catch(() => aviso('info', 'Tela cheia indisponível neste navegador'))
          }}
        >
          <Maximize />
        </button>
      </div>
    </div>
  )
}

export function ModalReportar({ aberto, onFechar, onEnviar }: { aberto: boolean; onFechar: () => void; onEnviar: () => void }) {
  const [op, setOp] = useState<number | null>(null)
  const [txt, setTxt] = useState('')
  useEffect(() => {
    if (aberto) {
      setOp(null)
      setTxt('')
    }
  }, [aberto])
  return (
    <Modal aberto={aberto} onFechar={onFechar} centro rotulo="Reportar erro">
      <h2 className="sq-h3">Quer nos contar mais sobre o problema?</h2>
      <p className="sq-mini">Escolha a opção que melhor descreve o problema.</p>
      <div className="bib-opcoes">
        {OPCOES_ERRO.map((o, k) => (
          <label key={o} className={cx('bib-opcao', op === k && 'bib-opcao--sel')}>
            <input type="checkbox" checked={op === k} onChange={(e) => setOp(e.target.checked ? k : null)} />
            {o}
          </label>
        ))}
      </div>
      <AreaTexto value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Descreva em algumas palavras o seu erro..." rows={3} className="bib-rep-txt" />
      <Botao cheio disabled={op === null} onClick={onEnviar}>
        Enviar
      </Botao>
      <button type="button" className="bib-link" onClick={onFechar}>
        Fechar
      </button>
    </Modal>
  )
}

