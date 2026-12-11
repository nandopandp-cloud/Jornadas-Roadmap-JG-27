// Camadas do quiz: botão de áudio, menu ⋯, Reportar, zoom de imagem, Solução, Revisão, Conclusão e CSAT.
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Download,
  Maximize,
  RotateCw,
  Star,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useSquad } from '../nucleo/estado'
import { Botao, Modal, arte, cx } from '../nucleo/ui'
import { LETRAS, type Correcao } from './correcao'
import type { Questao } from './tipos'
import { useFala } from './voz'

/* ------------------------------------------------------------------ áudio "LER QUESTÃO" */
export function BotaoAudio({ texto, className }: { texto: string; className?: string }) {
  const { tocando, tocar, parar } = useFala()
  return (
    <button
      type="button"
      className={cx('qz-audio', tocando && 'qz-audio--on', className)}
      onClick={() => (tocando ? parar() : tocar(texto))}
      aria-label={tocando ? 'Parar de ler' : 'Ler questão'}
    >
      <Volume2 />
      <span className="qz-audio__rot qz-audio__rot--ler">{tocando ? 'Reproduzindo...' : 'Ler questão'}</span>
      {tocando && <span className="qz-audio__rot qz-audio__rot--parar">Parar de ler</span>}
    </button>
  )
}

/* ------------------------------------------------------------------ menu ⋯ */
export function MenuMais({
  aberto,
  onFechar,
  audio,
  setAudio,
  acoes,
  demo,
}: {
  aberto: boolean
  onFechar: () => void
  audio: boolean
  setAudio: (v: boolean) => void
  acoes: { ajuda: () => void; responder: () => void; sair: () => void; edubot: () => void; reportar: () => void }
  demo?: { acertar: () => void; errar: () => void }
}) {
  useEffect(() => {
    if (!aberto) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onFechar()
      }
    }
    window.addEventListener('keydown', k, true)
    return () => window.removeEventListener('keydown', k, true)
  }, [aberto, onFechar])
  const item = (rot: string, tecla: string, f: () => void) => (
    <button
      type="button"
      role="menuitem"
      className="qz-menu__item"
      onClick={() => {
        onFechar()
        f()
      }}
    >
      <span>{rot}</span>
      <kbd>{tecla}</kbd>
    </button>
  )
  return (
    <AnimatePresence>
      {aberto && (
        <>
          <div className="qz-menu__veu" onClick={onFechar} />
          <motion.div className="qz-menu" role="menu" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.14 }}>
            <button type="button" role="menuitemcheckbox" aria-checked={!audio} className="qz-menu__item" onClick={() => setAudio(!audio)}>
              <span>Desativar áudio</span>
              <span className={cx('qz-tog', !audio && 'qz-tog--on')} aria-hidden />
            </button>
            {item('Me ajuda', 'M', acoes.ajuda)}
            <hr />
            {item('Responder', 'ENTER', acoes.responder)}
            {item('Sair do quiz', 'ESC', acoes.sair)}
            {item('Edubot', 'E', acoes.edubot)}
            {item('Reportar erro', 'R', acoes.reportar)}
            {demo && (
              <>
                <hr />
                <small className="qz-menu__rot">Protótipo</small>
                {item('Acertar as restantes', '✓', demo.acertar)}
                {item('Errar as restantes', '✗', demo.errar)}
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

/* ------------------------------------------------------------------ reportar */
const OPCOES_REPORTAR = ['Erro de Escrita', 'Informação incorreta', 'Conteúdo impróprio', 'Outro tipo de erro']
export function ModalReportar({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  const { aviso } = useSquad()
  const [marc, setMarc] = useState<string[]>([])
  const [txt, setTxt] = useState('')
  useEffect(() => {
    if (aberto) {
      setMarc([])
      setTxt('')
    }
  }, [aberto])
  return (
    <Modal aberto={aberto} onFechar={onFechar} rotulo="Reportar problema" semFechar={false}>
      <div className="qz-mod">
        <h2 className="qz-mod__tit">Quer nos contar mais sobre o problema?</h2>
        <p className="qz-mod__sub">Escolha a opção que melhor descreve o problema.</p>
        <div className="qz-checks">
          {OPCOES_REPORTAR.map((o) => (
            <label key={o} className="qz-check">
              <input type="checkbox" checked={marc.includes(o)} onChange={(e) => setMarc(e.target.checked ? [...marc, o] : marc.filter((x) => x !== o))} />
              <span>{o}</span>
            </label>
          ))}
        </div>
        <textarea className="qz-area" value={txt} onChange={(e) => setTxt(e.target.value.slice(0, 500))} placeholder="Descreva em algumas palavras o seu erro..." rows={3} aria-label="Descrição do problema" />
        <Botao
          cheio
          disabled={!marc.length}
          onClick={() => {
            onFechar()
            aviso('ok', 'Recebemos seu relato!', 'Obrigado por avisar a gente. Já vamos dar uma olhada!')
          }}
        >
          Enviar
        </Botao>
        <Botao v="fantasma" cheio onClick={onFechar}>
          Fechar
        </Botao>
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ zoom (lightbox) */
export function Lightbox({ src, onFechar }: { src: string | null; onFechar: () => void }) {
  const [esc, setEsc] = useState(1)
  const [rot, setRot] = useState(0)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const arr = useRef<{ x: number; y: number; px: number; py: number } | null>(null)
  const caixa = useRef<HTMLDivElement>(null)
  const ajustar = () => {
    setEsc(1)
    setRot(0)
    setPos({ x: 0, y: 0 })
  }
  useEffect(() => {
    if (!src) return
    ajustar()
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onFechar()
      }
      if (e.key === 'r' || e.key === 'R') setRot((r) => r + 90)
      if (e.key === '0') ajustar()
      if (e.key === '+' || e.key === '=') setEsc((s) => Math.min(4, s + 0.25))
      if (e.key === '-') setEsc((s) => Math.max(0.5, s - 0.25))
    }
    window.addEventListener('keydown', k, true)
    return () => window.removeEventListener('keydown', k, true)
  }, [src, onFechar])
  return (
    <AnimatePresence>
      {src && (
        <motion.div className="qz-lb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
          <div className="qz-lb__caixa" ref={caixa} role="dialog" aria-modal="true" aria-label="Imagem ampliada">
            <div className="qz-lb__barra">
              <span>{Math.round(esc * 100)}%</span>
              <div>
                <button type="button" aria-label="Diminuir zoom" title="Diminuir zoom" onClick={() => setEsc((s) => Math.max(0.5, s - 0.25))}>
                  <ZoomOut />
                </button>
                <button type="button" aria-label="Aumentar zoom" title="Aumentar zoom" onClick={() => setEsc((s) => Math.min(4, s + 0.25))}>
                  <ZoomIn />
                </button>
                <button type="button" aria-label="Girar" title="Girar" onClick={() => setRot((r) => r + 90)}>
                  <RotateCw />
                </button>
                <button type="button" aria-label="Tela cheia" title="Tela cheia" onClick={() => caixa.current?.requestFullscreen?.().catch(() => undefined)}>
                  <Maximize />
                </button>
                <a aria-label="Baixar imagem" title="Baixar imagem" href={arte(src)} download>
                  <Download />
                </a>
                <button type="button" aria-label="Fechar" title="Fechar" onClick={onFechar}>
                  <X />
                </button>
              </div>
            </div>
            <div
              className="qz-lb__palco"
              onWheel={(e) => setEsc((s) => Math.max(0.5, Math.min(4, s - Math.sign(e.deltaY) * 0.15)))}
              onPointerDown={(e) => {
                ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
                arr.current = { x: pos.x, y: pos.y, px: e.clientX, py: e.clientY }
              }}
              onPointerMove={(e) => arr.current && setPos({ x: arr.current.x + e.clientX - arr.current.px, y: arr.current.y + e.clientY - arr.current.py })}
              onPointerUp={() => (arr.current = null)}
            >
              <img src={arte(src)} alt="" draggable={false} style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${esc}) rotate(${rot}deg)` }} />
            </div>
            <p className="qz-lb__ajuda">Scroll: Zoom • Arraste: Mover • R: Rodar • 0: Ajustar • Esc: Fechar</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ------------------------------------------------------------------ gabarito + solução */
function Gabarito({ q }: { q: Questao }) {
  switch (q.tipo) {
    case 'multipla': {
      const k = q.alternativas.findIndex((a) => a.id === q.correta)
      const a = q.alternativas[k]
      return (
        <p className="qz-sol__gab">
          Alternativa correta: {LETRAS[k]}) {a?.texto && <b>{a.texto}</b>}
        </p>
      )
    }
    case 'verdadeiro-falso':
      return (
        <ul className="qz-sol__lista">
          {q.afirmacoes.map((a) => (
            <li key={a.id}>
              {q.afirmacoes.length > 1 && <>{a.texto} — </>}
              <b>{a.verdadeira ? 'Verdadeiro' : 'Falso'}</b>
            </li>
          ))}
        </ul>
      )
    case 'relacione':
      return (
        <ul className="qz-sol__lista">
          {q.pares.map((p) => (
            <li key={p.id}>
              {p.esquerda} → <b>{p.direita}</b>
            </li>
          ))}
        </ul>
      )
    case 'ordenar':
      return (
        <p className="qz-sol__gab">
          Ordem correta: <b>{q.ordem.map((id) => q.itens.find((i) => i.id === id)?.texto).join(q.modo === 'frase' ? ' ' : ' → ')}</b>
        </p>
      )
    case 'classificar':
      return (
        <ul className="qz-sol__lista">
          {q.grupos.map((g) => (
            <li key={g.id}>
              <b>{g.nome}:</b> {q.itens.filter((i) => i.grupo === g.id).map((i) => i.texto).join(', ')}
            </li>
          ))}
        </ul>
      )
    case 'fluencia':
      return (
        <p className="qz-sol__gab">
          Leitura esperada: <b>{q.texto.replace(/\n/g, ' ')}</b>
        </p>
      )
    case 'ditado':
      return (
        <p className="qz-sol__gab">
          Resposta: <b>{q.resposta}</b>
        </p>
      )
    default:
      return null
  }
}

export function textoSolucao(q: Questao, c?: Correcao) {
  return [q.solucao ?? '', c?.retorno ?? ''].join(' ')
}

export function Solucao({ q, c, aberta, onFechar, audio }: { q: Questao; c?: Correcao; aberta: boolean; onFechar: () => void; audio: boolean }) {
  return (
    <AnimatePresence>
      {aberta && (
        <>
          <motion.div key="v" className="qz-folha__veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onFechar} />
          <motion.section
            key="f"
            className="qz-folha"
            role="dialog"
            aria-label="Solução"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <button type="button" className="qz-fechar" onClick={onFechar}>
              Fechar <X />
            </button>
            <div className="qz-folha__corpo">
              {audio && <BotaoAudio texto={textoSolucao(q, c)} />}
              <h2 className="qz-sol__tit">Solução</h2>
              <Gabarito q={q} />
              {(q.solucao ?? '').split('\n').filter(Boolean).map((p, i) => (
                <p key={i} className="qz-sol__p">
                  {p}
                </p>
              ))}
              {!q.solucao && q.tipo !== 'discursiva' && <p className="qz-sol__p">Confira a resposta certa acima e tente de novo em outro treino.</p>}
              {c?.retorno && (
                <div className={cx('qz-sol__ia', c.certa ? 'qz-sol__ia--ok' : c.parcial ? 'qz-sol__ia--parcial' : 'qz-sol__ia--erro')}>
                  <b>Retorno do Edubot sobre a sua resposta</b>
                  <p>{c.retorno}</p>
                </div>
              )}
            </div>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  )
}

/* ------------------------------------------------------------------ revisão (lista) */
export function RevisaoLista({ aberta, onFechar, correcoes, abrir }: { aberta: boolean; onFechar: () => void; correcoes: (Correcao | undefined)[]; abrir: (i: number) => void }) {
  return (
    <AnimatePresence>
      {aberta && (
        <>
          <motion.div key="v" className="qz-folha__veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onFechar} />
          <motion.section
            key="f"
            className="qz-folha qz-folha--rev"
            role="dialog"
            aria-label="Revise suas questões"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <button type="button" className="qz-fechar" onClick={onFechar}>
              Fechar <X />
            </button>
            <div className="qz-folha__corpo qz-rev">
              <h2 className="qz-rev__tit">Revise suas questões</h2>
              <p className="qz-rev__sub">Clique em uma questão para ver a solução.</p>
              <ul>
                {correcoes.map((c, i) => {
                  const st = !c ? 'pulou' : c.certa ? 'ok' : c.parcial ? 'parcial' : 'erro'
                  return (
                    <li key={i}>
                      <button type="button" className="qz-rev__item" onClick={() => abrir(i)}>
                        <span className={cx('qz-rev__ic', `qz-rev__ic--${st}`)}>{st === 'ok' ? <Check /> : st === 'parcial' ? '!' : <X />}</span>
                        <b>Questão {i + 1}</b>
                        <span className={cx('qz-rev__chip', `qz-rev__chip--${st}`)}>{st === 'ok' ? 'Acertou' : st === 'parcial' ? 'Acertou parcialmente' : st === 'erro' ? 'Errou' : 'Sem resposta'}</span>
                        <ChevronRight />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  )
}

/* ------------------------------------------------------------------ conclusão + CSAT */
function Estrelas({ valor, onChange, grande }: { valor: number; onChange: (n: number) => void; grande?: boolean }) {
  const [hover, setHover] = useState(0)
  return (
    <div className={cx('qz-estrelas', grande && 'qz-estrelas--g')} role="radiogroup" aria-label="Sua nota para o quiz" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={valor === n}
          aria-label={`${n} ${n === 1 ? 'estrela' : 'estrelas'}`}
          className={cx('qz-estrela', n <= (hover || valor) && 'qz-estrela--on')}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
        >
          <Star />
        </button>
      ))}
    </div>
  )
}

export function Conclusao({
  acertos,
  erros,
  parciais,
  total,
  pontos,
  bonus = 0,
  topico,
  rotuloFinal,
  aoFinal,
  aoRevisar,
  extra,
}: {
  acertos: number
  erros: number
  parciais: number
  total: number
  pontos: number
  /** bônus por acertar todas (já somado em pontos) */
  bonus?: number
  topico: string
  rotuloFinal: string
  aoFinal: () => void
  aoRevisar: () => void
  extra?: ReactNode
}) {
  const { aviso } = useSquad()
  const pct = total ? Math.round(((acertos + parciais * 0.5) / total) * 100) : 0
  const faixa = pct >= 80 ? 'excelente' : pct >= 50 ? 'intermediario' : 'ruim'
  const F = {
    ruim: { arte: 'quiz/foguete-lua', tit: 'Não foi dessa vez...', sub: 'Tudo bem! Revise as questões e tente de novo. Você vai melhorar!' },
    intermediario: { arte: 'quiz/foguete-nuvens', tit: 'Você está evoluindo!', sub: 'Boa tentativa! Continue praticando para acertar cada vez mais.' },
    excelente: { arte: 'quiz/astronauta-bandeira-trofeu', tit: 'Incrível, você arrasou! 🎉', sub: 'Parabéns! Você mandou muito bem nesse quiz. Continue assim!' },
  }[faixa]
  const [nota, setNota] = useState(0)
  const [csat, setCsat] = useState(false)
  const [txt, setTxt] = useState('')
  const [enviado, setEnviado] = useState(false)
  return (
    <div className={cx('qz-conc', `qz-conc--${faixa}`)} data-faixa={faixa}>
      <div className="qz-conc__palco" style={{ backgroundImage: `url(${arte('quiz/fundo-conclusao')})` }}>
        <motion.div className="qz-conc__col" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <motion.img className="qz-conc__arte" src={arte(F.arte)} alt="" initial={{ scale: 0.6, rotate: -6 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 10, stiffness: 140 }} />
          <h1 className="qz-conc__tit">{F.tit}</h1>
          <p className="qz-conc__sub">{F.sub}</p>
          <div className="qz-conc__cards">
            <div className="qz-conc__card">
              <img src={arte('quiz/icone-topico-livros')} alt="" />
              <b>Tópico</b>
              <span>{topico}</span>
            </div>
            <div className="qz-conc__card">
              <img src={arte('quiz/icone-questoes-certo-errado')} alt="" />
              <b>Questões</b>
              <span className="qz-conc__placar">
                <i className="qz-conc__ok">
                  <Check />
                </i>
                {acertos}
                {parciais > 0 && (
                  <>
                    <i className="qz-conc__parcial">!</i>
                    {parciais}
                  </>
                )}
                <i className="qz-conc__erro">
                  <X />
                </i>
                {erros}
              </span>
              <span>Você acertou {pct}% das questões</span>
            </div>
            <div className="qz-conc__card">
              <img src={arte('quiz/bandeira-quadriculada')} alt="" />
              <b>Pontuação</b>
              <span className="qz-conc__pts">{pontos > 0 ? `+${pontos}` : 0} pts</span>
              {bonus > 0 && <small className="qz-conc__bonus">inclui +{bonus} de bônus por acertar todas!</small>}
            </div>
          </div>
          {extra}
          <div className="qz-conc__csat">
            <span>{enviado ? 'Obrigado pela avaliação!' : 'O que achou do quiz?'}</span>
            <Estrelas
              valor={nota}
              onChange={(n) => {
                setNota(n)
                setCsat(true)
              }}
            />
          </div>
        </motion.div>
      </div>
      <footer className="qz-conc__pe">
        <Botao v="neutro" ic={<BookOpen />} onClick={aoRevisar}>
          Revisar questões
        </Botao>
        <Botao icFim={<ArrowRight />} onClick={aoFinal}>
          {rotuloFinal}
        </Botao>
      </footer>

      <Modal aberto={csat} onFechar={() => setCsat(false)} rotulo="Avaliar o quiz">
        <div className="qz-mod">
          <h2 className="qz-mod__tit">O que podemos melhorar?</h2>
          <p className="qz-mod__sub">Conta pra gente o que pode melhorar. Sua opinião é muito importante!</p>
          <Estrelas valor={nota} onChange={setNota} grande />
          <textarea className="qz-area" value={txt} onChange={(e) => setTxt(e.target.value.slice(0, 500))} placeholder="Escreva aqui o que não funcionou..." rows={4} aria-label="Comentário" />
          <Botao
            cheio
            disabled={!txt.trim()}
            onClick={() => {
              setCsat(false)
              setEnviado(true)
              aviso('ok', 'Avaliação enviada!', 'Obrigado por contar pra gente. Vamos usar isso pra melhorar!')
            }}
          >
            Enviar
          </Botao>
          <Botao v="fantasma" cheio onClick={() => setCsat(false)}>
            Fechar
          </Botao>
        </div>
      </Modal>
    </div>
  )
}
