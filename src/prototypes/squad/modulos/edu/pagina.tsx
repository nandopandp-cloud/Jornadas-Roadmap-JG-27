// Página cheia do Edu: início (robô + atalhos), conversa, "Chats recentes" com busca, renomear e excluir.
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, History, MoreHorizontal, PanelRightClose, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Botao, Campo, Modal, arte, cx } from '../../nucleo/ui'
import { responder, tituloPara } from './cerebro'
import { AtalhosFixos, AvisoIA, Entrada, Mensagens, ModalFeedback, uid, useChat, useDitado } from './chat'
import { type Conversa, type Msg } from './dados'
import { ESTADO_EDU, type EstadoEdu } from './estado'

export type UiInicial = { texto?: string; ditar?: boolean; menuTitulo?: boolean; menuItem?: string; renomear?: string; nome?: string; excluir?: string; feedback?: string; feedbackTexto?: string; enviar?: string }

export function PaginaEdu({ ui }: { ui: UiInicial }) {
  const { c, aviso } = useSquad()
  const [m, setM] = useModulo<EstadoEdu>('edu', ESTADO_EDU)
  const [texto, setTexto] = useState(ui.texto ?? '')
  const [busca, setBusca] = useState('')
  const [menuTitulo, setMenuTitulo] = useState(!!ui.menuTitulo)
  const [menuItem, setMenuItem] = useState<string | null>(ui.menuItem ?? null)
  const [renomear, setRenomear] = useState<string | null>(ui.renomear ?? null)
  const [nome, setNome] = useState(ui.nome ?? '')
  const [excluir, setExcluir] = useState<string | null>(ui.excluir ?? null)
  const [feedback, setFeedback] = useState<string | null>(ui.feedback ?? null)
  const [histCel, setHistCel] = useState(false)
  const lista = useRef<HTMLDivElement>(null)
  const alvo = useRef<string | null>(m.atual)
  const ditado = useDitado(texto, setTexto)

  const conv = m.conversas.find((x) => x.id === m.atual) ?? null
  alvo.current = conv?.id ?? alvo.current
  const msgs = conv?.msgs ?? []
  const mudar = (f: (l: Msg[]) => void) =>
    setM((v) => {
      const cv = v.conversas.find((x) => x.id === alvo.current)
      if (!cv) return
      f(cv.msgs)
      cv.quando = Date.now()
    })
  const chat = useChat({ msgs, mudar })

  // atalhos de demonstração: ditado e envio automático
  useEffect(() => {
    const t1 = ui.ditar ? window.setTimeout(() => ditado.iniciar(true), 400) : 0
    const t2 = ui.enviar ? window.setTimeout(() => enviar(ui.enviar!), 300) : 0
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const el = lista.current
    if (el) el.scrollTop = el.scrollHeight
  }, [msgs.length, chat.parcial, chat.pensando, m.atual])

  const enviar = (t: string) => {
    if (!t.trim() || chat.ocupado) return
    if (!conv) {
      const id = 'c-' + uid()
      const titulo = tituloPara(t, responder(t, { c, historico: [] }))
      setM((v) => {
        v.conversas.unshift({ id, titulo, msgs: [], quando: Date.now() })
        v.atual = id
      })
      alvo.current = id
      chat.enviar(t, [])
      return
    }
    chat.enviar(t)
  }

  const novo = () => {
    chat.parar()
    setM((v) => {
      v.atual = null
    })
    alvo.current = null
    setTexto('')
    setHistCel(false)
  }
  const abrir = (id: string) => {
    chat.parar()
    setM((v) => {
      v.atual = id
    })
    alvo.current = id
    setHistCel(false)
    setMenuItem(null)
  }
  const salvarNome = () => {
    const n = nome.trim()
    if (!n || !renomear) return
    setM((v) => {
      const cv = v.conversas.find((x) => x.id === renomear)
      if (cv) cv.titulo = n
    })
    setRenomear(null)
    aviso('ok', 'Chat renomeado', n)
  }
  const confirmarExcluir = () => {
    const id = excluir
    setExcluir(null)
    setM((v) => {
      v.conversas = v.conversas.filter((x) => x.id !== id)
      if (v.atual === id) v.atual = null
    })
    if (alvo.current === id) alvo.current = null
    aviso('ok', 'Chat excluído', 'A conversa saiu do seu histórico.')
  }
  const pedirRenomear = (cv: Conversa) => {
    setNome(cv.titulo)
    setRenomear(cv.id)
    setMenuItem(null)
    setMenuTitulo(false)
  }

  const filtradas = m.conversas.filter((x) => x.titulo.toLowerCase().includes(busca.toLowerCase().trim()) || x.msgs.some((k) => (k.texto + (k.versoes?.join(' ') ?? '')).toLowerCase().includes(busca.toLowerCase().trim())))

  const historico = (
    <>
      <div className="edu-rail__cab">
        <span>Chats recentes</span>
        <button type="button" className="edu-quad edu-dica edu-dica--esq edu-some-cel" data-dica="Recolher histórico" aria-label="Recolher histórico" onClick={() => setM((v) => void (v.recolhido = true))}>
          <PanelRightClose size={18} />
        </button>
        <button type="button" className="edu-quad edu-so-cel" aria-label="Fechar histórico" onClick={() => setHistCel(false)}>
          <X size={18} />
        </button>
      </div>
      <Botao cheio t="p" ic={<Plus />} onClick={novo}>
        Iniciar novo chat
      </Botao>
      {m.conversas.length > 0 && (
        <div className="edu-busca">
          <Search size={16} />
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar nos chats" aria-label="Buscar nos chats" />
          {busca && (
            <button type="button" aria-label="Limpar busca" onClick={() => setBusca('')}>
              <X size={14} />
            </button>
          )}
        </div>
      )}
      {m.conversas.length === 0 ? (
        <div className="edu-rail__vazio">
          <img src={arte('edu/chat-vazio-balao')} alt="" />
          <b>Nenhum chat por aqui ainda...</b>
          <p>Que tal iniciar um novo papo e ver a mágica acontecer?</p>
        </div>
      ) : filtradas.length === 0 ? (
        <p className="edu-rail__nada">Nenhum chat encontrado para “{busca}”.</p>
      ) : (
        <ul className="edu-rail__lista">
          {filtradas.map((cv) => (
            <li key={cv.id} className={cx(cv.id === m.atual && 'ativo', menuItem === cv.id && 'menu')}>
              <button type="button" className="edu-rail__item" onClick={() => abrir(cv.id)} title={cv.titulo}>
                {cv.titulo}
              </button>
              <button type="button" className="edu-rail__mais" aria-label={`Opções de ${cv.titulo}`} aria-expanded={menuItem === cv.id} onClick={() => setMenuItem(menuItem === cv.id ? null : cv.id)}>
                <MoreHorizontal size={18} />
              </button>
              {menuItem === cv.id && <MenuChat onRenomear={() => pedirRenomear(cv)} onExcluir={() => (setExcluir(cv.id), setMenuItem(null))} onFechar={() => setMenuItem(null)} />}
            </li>
          ))}
        </ul>
      )}
    </>
  )

  return (
    <div className={cx('edu-pg', m.recolhido && 'edu-pg--recolhido')}>
      <section className="edu-pg__main">
        {/* barra do topo (título da conversa + botões no celular) */}
        <div className="edu-pg__topo">
          {conv ? (
            <div style={{ position: 'relative', minWidth: 0 }}>
              <button type="button" className="edu-titulo" onClick={() => setMenuTitulo((v) => !v)} aria-expanded={menuTitulo}>
                <span>{conv.titulo}</span> <ChevronDown size={18} />
              </button>
              {menuTitulo && <MenuChat onRenomear={() => pedirRenomear(conv)} onExcluir={() => (setExcluir(conv.id), setMenuTitulo(false))} onFechar={() => setMenuTitulo(false)} esquerda />}
            </div>
          ) : (
            <span />
          )}
          <div className="edu-pg__botoes">
            <button type="button" className="edu-quad edu-dica edu-dica--baixo edu-so-trilho" data-dica="Histórico de chat" aria-label="Histórico de chat" onClick={() => (window.matchMedia('(max-width: 760px)').matches ? setHistCel(true) : setM((v) => void (v.recolhido = false)))}>
              <History size={18} />
            </button>
            <button type="button" className="edu-quad edu-quad--teal edu-dica edu-dica--baixo edu-so-trilho" data-dica="Iniciar novo chat" aria-label="Iniciar novo chat" onClick={novo}>
              <Plus size={18} />
            </button>
          </div>
        </div>

        {conv ? (
          <>
            <div className="edu-pg__lista" ref={lista} aria-live="polite">
              <div className="edu-pg__col">
                <Mensagens msgs={msgs} chat={chat} mudar={mudar} onFeedback={setFeedback} onEnviarSugestao={enviar} />
              </div>
            </div>
            <div className="edu-pg__pe">
              <div className="edu-pg__col">
                <Entrada valor={texto} setValor={setTexto} onEnviar={enviar} ocupado={chat.ocupado} onParar={chat.parar} placeholder="Escreva uma mensagem..." ditado={ditado} />
                <AvisoIA />
              </div>
            </div>
          </>
        ) : (
          <div className="edu-pg__inicio">
            <motion.div className="edu-pg__ola" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <motion.img src={arte('edu/edu-robo.svg')} alt="" className="edu-pg__robo" animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }} />
              <h1>Olá, {c.usuario.nome}</h1>
              <p>Pergunte qualquer coisa ou escolha um exemplo abaixo para começar.</p>
              <Entrada valor={texto} setValor={setTexto} onEnviar={enviar} ocupado={chat.ocupado} onParar={chat.parar} ditado={ditado} autoFoco={!ui.ditar} />
              <AtalhosFixos questao={false} onEscolher={enviar} disabled={chat.ocupado} />
            </motion.div>
            <AvisoIA />
          </div>
        )}
      </section>

      {/* Chats recentes */}
      <aside className="edu-rail" aria-label="Chats recentes">
        {historico}
      </aside>
      <AnimatePresence>
        {histCel && (
          <>
            <motion.div key="v" className="edu-hcel-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setHistCel(false)} />
            <motion.aside key="h" className="edu-rail edu-rail--cel" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.25 }}>
              {historico}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* modais */}
      <Modal aberto={!!renomear} onFechar={() => setRenomear(null)} rotulo="Mudar nome do chat">
        <form
          className="edu-modal"
          onSubmit={(e) => {
            e.preventDefault()
            salvarNome()
          }}
        >
          <h2>Mudar nome do chat</h2>
          <Campo value={nome} onChange={(e) => setNome(e.target.value)} maxLength={60} autoFocus aria-label="Nome do chat" erro={!nome.trim() && 'Dê um nome para o chat.'} />
          <Botao cheio type="submit" disabled={!nome.trim()}>
            Salvar
          </Botao>
          <button type="button" className="edu-modal__link" onClick={() => setRenomear(null)}>
            Cancelar
          </button>
        </form>
      </Modal>
      <Modal aberto={!!excluir} onFechar={() => setExcluir(null)} centro rotulo="Excluir chat">
        <div className="edu-modal edu-modal--centro">
          <img src={arte('edu/lixeira-excluir-chat')} alt="" className="edu-modal__lixeira" />
          <h2>Deseja excluir esse chat?</h2>
          <p>Esse chat será removido do seu histórico e não poderá ser recuperado.</p>
          <Botao cheio v="perigo" onClick={confirmarExcluir}>
            Sim, excluir
          </Botao>
          <button type="button" className="edu-modal__link" onClick={() => setExcluir(null)}>
            Cancelar
          </button>
        </div>
      </Modal>
      <ModalFeedback
        aberto={!!feedback}
        inicial={ui.feedbackTexto}
        onFechar={() => setFeedback(null)}
        onEnviar={() => {
          setFeedback(null)
          aviso('ok', 'Obrigado pelo feedback!', 'Vamos usar sua opinião para melhorar o Edu.')
        }}
      />
    </div>
  )
}

function MenuChat({ onRenomear, onExcluir, onFechar, esquerda }: { onRenomear: () => void; onExcluir: () => void; onFechar: () => void; esquerda?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const f = (e: MouseEvent) => {
      const alvo = e.target as HTMLElement
      if (!ref.current?.contains(alvo) && !alvo.closest('.edu-rail__mais, .edu-titulo')) onFechar()
    }
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('mousedown', f)
    window.addEventListener('keydown', k)
    return () => {
      window.removeEventListener('mousedown', f)
      window.removeEventListener('keydown', k)
    }
  }, [onFechar])
  return (
    <motion.div ref={ref} className={cx('edu-menu', esquerda && 'edu-menu--esq')} role="menu" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
      <button type="button" role="menuitem" onClick={onRenomear}>
        <Pencil size={16} /> Renomear chat
      </button>
      <button type="button" role="menuitem" className="edu-menu__perigo" onClick={onExcluir}>
        <Trash2 size={16} /> Excluir chat
      </button>
    </motion.div>
  )
}
