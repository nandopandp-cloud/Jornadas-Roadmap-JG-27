// Drawer Edubot: abre pelo robô da barra superior (ou "Me ajuda" do quiz) sobre qualquer tela.
// Com uma questão aberta (tela cheia), cumprimenta com "Precisa de uma dica nesta questão?" e nunca entrega a resposta.
import { AnimatePresence, motion } from 'framer-motion'
import { Maximize2, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useModulo, useSquad } from '../../nucleo/estado'
import { arte } from '../../nucleo/ui'
import { lerQuestao, norm, responder, saudacao, tituloPara } from './cerebro'
import { AtalhosFixos, AvisoIA, Entrada, Esqueleto, Mensagens, ModalFeedback, uid, useChat, useDitado } from './chat'
import { CONVERSAS_INICIAIS, FALA_QUESTAO, FALAS_EXTRA, type Msg } from './dados'
import { ESTADO_EDU, type EstadoEdu } from './estado'

export function PainelEdu() {
  const { rota, cheia } = useSquad()
  // já na página do Edu: só o aviso "Você já está conversando comigo!"
  if (rota.mod === 'edu' && !cheia && !String(rota.tela ?? '').startsWith('painel')) return <JaConversando />
  return <Drawer />
}

function JaConversando() {
  const { abrirPainel } = useSquad()
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null)
  useLayoutEffect(() => {
    const b = document.querySelector('[aria-label="Falar com o Edu"]') as HTMLElement | null
    const raiz = document.querySelector('.sq') as HTMLElement | null
    if (b && raiz) {
      const r = b.getBoundingClientRect()
      const rr = raiz.getBoundingClientRect()
      setPos({ top: r.bottom - rr.top + 10, right: Math.max(8, rr.right - r.right - 90) })
    }
    const t = window.setTimeout(() => abrirPainel(null), 2600)
    return () => window.clearTimeout(t)
  }, [abrirPainel])
  if (!pos) return null
  return createPortal(
    <motion.div className="edu-ja" style={pos} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} role="status">
      Você já está conversando comigo! 🤖
    </motion.div>,
    (document.querySelector('.sq') as HTMLElement) ?? document.body,
  )
}

function Drawer() {
  const { c, cheia, abrirPainel, ir, aviso } = useSquad()
  const [m, setM] = useModulo<EstadoEdu>('edu', ESTADO_EDU)
  // a questão é lida uma vez, ao abrir (o histórico do drawer é por questão)
  const [questao] = useState(() => (cheia ? (lerQuestao() ?? { texto: '', enunciado: '' }) : null))
  const chave = questao ? 'q:' + norm(questao.texto).slice(0, 60) : 'geral'
  const [carregando, setCarregando] = useState(true)
  const [texto, setTexto] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)
  const lista = useRef<HTMLDivElement>(null)
  const ditado = useDitado(setTexto)
  const demo = useRef(m.demo)

  const msgs = m.painel.chave === chave ? m.painel.msgs : []
  const mudar = (f: (l: Msg[]) => void) =>
    setM((v) => {
      if (v.painel.chave !== chave) v.painel = { chave, msgs: [] }
      f(v.painel.msgs)
    })
  const chat = useChat({ msgs, mudar, questao })

  // abre com esqueleto e depois a saudação (o histórico é por questão)
  useEffect(() => {
    const t = window.setTimeout(() => {
      setCarregando(false)
      setM((v) => {
        const d = v.demo
        v.demo = null
        if (v.painel.chave !== chave || d) v.painel = { chave, msgs: [] }
        if (v.painel.msgs.length === 0) {
          const s = saudacao(c, !!questao)
          v.painel.msgs.push({ id: uid(), de: 'edu', texto: '', versoes: [s.texto], v: 0, sugestoes: s.sugestoes })
        }
        if (d === 'resposta') {
          const r = CONVERSAS_INICIAIS[1].msgs.slice(1)
          v.painel.msgs.push(...JSON.parse(JSON.stringify(r)))
          v.painel.msgs.forEach((x) => delete x.sugestoes)
        }
      })
      if (demo.current === 'ditado') window.setTimeout(() => ditado.iniciar(FALA_QUESTAO), 300)
    }, 700)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Esc fecha (menos com o modal de feedback aberto)
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && !feedback && abrirPainel(null)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [abrirPainel, feedback])

  // rola para a última mensagem
  useEffect(() => {
    const el = lista.current
    if (el) el.scrollTop = el.scrollHeight
  }, [msgs.length, chat.parcial, chat.pensando, carregando])

  const enviar = (t: string) => chat.enviar(t)

  const conversaCompleta = () => {
    const doAluno = msgs.filter((x) => x.de === 'aluno')
    if (!doAluno.length) return ir('edu')
    const id = 'c-' + uid()
    setM((v) => {
      v.conversas.unshift({ id, titulo: tituloPara(doAluno[0].texto, responder(doAluno[0].texto, { c, historico: [] })), quando: Date.now(), msgs: JSON.parse(JSON.stringify(msgs)) })
      v.atual = id
    })
    ir('edu', 'conversa', { id })
  }

  return createPortal(
    <AnimatePresence>
      <motion.div key="veu" className="edu-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => abrirPainel(null)} />
      <motion.aside
        key="drawer"
        className="edu-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Edubot"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      >
        <header className="edu-drawer__cab">
          <img src={arte('edu/edu-robo.svg')} alt="" />
          <h2>Edubot</h2>
          <button type="button" className="edu-drawer__completa" onClick={conversaCompleta}>
            <Maximize2 size={15} /> <span>Abrir conversa completa</span>
          </button>
          <button type="button" className="edu-drawer__x" aria-label="Fechar o Edubot" onClick={() => abrirPainel(null)}>
            <X size={20} />
          </button>
        </header>
        <div className="edu-drawer__lista" ref={lista} aria-live="polite">
          {carregando ? (
            <Esqueleto />
          ) : (
            <Mensagens msgs={msgs} chat={chat} mudar={mudar} onFeedback={setFeedback} onEnviarSugestao={enviar} />
          )}
        </div>
        <footer className="edu-drawer__pe">
          <Entrada
            valor={texto}
            setValor={setTexto}
            onEnviar={enviar}
            ocupado={chat.ocupado}
            onParar={chat.parar}
            compacto
            fala={questao ? FALA_QUESTAO : FALAS_EXTRA[Math.floor(Date.now() / 1000) % FALAS_EXTRA.length]}
            ditado={ditado}
            autoFoco={!demo.current}
          />
          <AtalhosFixos questao={!!questao} onEscolher={enviar} disabled={chat.ocupado || carregando} compacto />
          <AvisoIA />
        </footer>
      </motion.aside>
      <ModalFeedback
        key="fb"
        aberto={!!feedback}
        onFechar={() => setFeedback(null)}
        onEnviar={() => {
          setFeedback(null)
          aviso('ok', 'Obrigado pelo feedback!', 'Vamos usar sua opinião para melhorar o Edu.')
        }}
      />
    </AnimatePresence>,
    (document.querySelector('.sq-casca') as HTMLElement) ?? (document.querySelector('.sq') as HTMLElement) ?? document.body,
  )
}
