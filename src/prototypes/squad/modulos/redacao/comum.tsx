// Peças compartilhadas pelas telas da Redação: estado por atividade, hero, card do professor,
// gaveta inferior, painel lateral, barra do modo foco, gaveta de formato, painéis de materiais/orientações e envio.
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  Maximize,
  MoreVertical,
  Paperclip,
  Pause,
  Pencil,
  Play,
  Volume2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Arte, Botao, IcBotao, Modal, arte as arteUrl, cx } from '../../nucleo/ui'
import { corrigir, somar, type Correcao } from './correcao'
import { ATIVIDADE, CRITERIOS, EXEMPLOS, ID_PADRAO, MATERIAIS, type Formato } from './dados'

/* ------------------------------------------------------------------ estado */
export type Enviada = { texto: string; quando: string; correcao: Correcao; formato: Formato; revisada: boolean; em: number }
/** `real` = foto tirada/escolhida pelo estudante; `texto` = o que a leitura automática conseguiu (null = ainda não lê) */
export type Foto = { id: string; url: string; nome: string; ruim?: boolean; real?: boolean; texto?: string | null }
export type EstadoRedacao = {
  rascunho: string
  formato?: Formato
  salvoEm?: string
  enviada?: Enviada
  fotos: Foto[]
  /** a leitura das fotos terminou com o estudante fora da tela */
  fotoLida?: boolean
  /** o rascunho veio de uma transcrição de exemplo (a leitura automática da foto/PDF falhou) */
  exemplo?: boolean
  permissoes: { mic?: 'ok' | 'negado'; camera?: 'ok' | 'negado' }
}
type Mod = { atual?: string; porId: Record<string, EstadoRedacao> }

export const novoEstado = (): EstadoRedacao => ({ rascunho: '', fotos: [], permissoes: {} })

export const hoje = () => new Date().toLocaleDateString('pt-BR')
export const agora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

/** redação de exemplo já enviada (atalhos do resultado) */
export const ENVIADA_EXEMPLO = (): Enviada => ({ texto: EXEMPLOS.medio, quando: '10/12/2026', correcao: corrigir(EXEMPLOS.medio), formato: 'zero', revisada: false, em: Date.now() })

/** estado da atividade atual (por id vindo de Escolas/Home; sem id, o exemplo) */
export function useRedacao() {
  const { rota, c } = useSquad()
  const [m, setM] = useModulo<Mod>('redacao', { porId: {} })
  const pid = typeof rota.p?.id === 'string' ? (rota.p.id as string) : undefined
  const id = pid ?? m.atual ?? ID_PADRAO
  const e = m.porId?.[id] ?? novoEstado()
  const mudar = useCallback(
    (f: (v: EstadoRedacao) => void) =>
      setM((x) => {
        if (!x.porId) x.porId = {}
        const v = x.porId[id] ?? novoEstado()
        f(v)
        x.porId[id] = v
        x.atual = id
      }),
    [setM, id],
  )
  useEffect(() => {
    if (pid && m.atual !== pid) setM((x) => void (x.atual = pid))
  }, [pid, m.atual, setM])
  const atividade = c.atividades.find((a) => a.id === id)
  const expirada = atividade?.status === 'atrasada' || atividade?.status === 'expirada'
  return { id, e, mudar, expirada, atividade }
}

/* ------------------------------------------------------------------ blocos */
export function Hero({ children, sub }: { children?: ReactNode; sub?: ReactNode }) {
  return (
    <div className="rd-hero" style={{ backgroundImage: `url(${arteUrl('poderes/resultado-fundo-topo')})` }}>
      <motion.div initial={{ scale: 0.8, opacity: 0, rotate: -6 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: 'spring', damping: 14 }}>
        <Arte n="home/atividade-redacao" className="rd-hero__arte" />
      </motion.div>
      <span className="rd-tag">Redação</span>
      <h1 className="rd-hero__titulo">Tema: {ATIVIDADE.tema}</h1>
      {sub}
      {children}
    </div>
  )
}

export function TituloLinhas({ children }: { children: ReactNode }) {
  return (
    <div className="rd-tlinhas">
      <span />
      <h2>{children}</h2>
      <span />
    </div>
  )
}

export function Avatar({ t = 'p' }: { t?: 'p' | 'g' }) {
  return <span className={cx('rd-avatar', t === 'g' && 'rd-avatar--g')}>{ATIVIDADE.professor.iniciais}</span>
}

export function CardProfessor({ mensagem = true, datas = true, encerrada }: { mensagem?: boolean; datas?: boolean; encerrada?: boolean }) {
  return (
    <div className="rd-prof">
      <div className="rd-prof__cab">
        <Avatar />
        <b>Professor(a): {ATIVIDADE.professor.nome}</b>
      </div>
      {mensagem && (
        <div className="rd-prof__msg">
          {ATIVIDADE.mensagem.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      )}
      {datas && (
        <div className="rd-prof__datas">
          <span>Começa: {ATIVIDADE.comeca}</span>
          <span>{encerrada ? `Terminou: ${ATIVIDADE.terminou}` : `Termina: ${ATIVIDADE.termina}`}</span>
        </div>
      )}
    </div>
  )
}

/** rodapé fixo com as ações da tela */
export function Rodape({ esquerda, children }: { esquerda?: ReactNode; children?: ReactNode }) {
  return (
    <footer className="rd-rodape">
      <div className="rd-rodape__esq">{esquerda}</div>
      <div className="rd-rodape__dir">{children}</div>
    </footer>
  )
}

export function BotaoVoltar({ onClick, rot = 'Voltar' }: { onClick: () => void; rot?: string }) {
  return (
    <Botao v="neutro" ic={<ArrowLeft />} onClick={onClick}>
      {rot}
    </Botao>
  )
}

/** barra superior do modo foco (sem sidebar) */
export function BarraFoco({ aoVoltar, children }: { aoVoltar: () => void; children?: ReactNode }) {
  return (
    <header className="rd-barra">
      <Botao v="neutro" t="p" ic={<ArrowLeft />} onClick={aoVoltar} className="rd-barra__voltar">
        Voltar
      </Botao>
      <div className="rd-barra__dir">{children}</div>
    </header>
  )
}

const raiz = () => (document.querySelector('.sq') as HTMLElement | null) ?? document.body

/** gaveta que sobe de baixo, com "FECHAR ✕" (gênero, formato, detalhes) */
export function GavetaBaixo({ aberta, onFechar, children, rodape, rotulo }: { aberta: boolean; onFechar: () => void; children: ReactNode; rodape?: ReactNode; rotulo: string }) {
  useEffect(() => {
    if (!aberta) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberta, onFechar])
  return createPortal(
    <AnimatePresence>
      {aberta && (
        <motion.div className="rd-gveu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
          <motion.div
            className="rd-gav"
            role="dialog"
            aria-modal="true"
            aria-label={rotulo}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <div className="rd-gav__topo">
              <Botao v="neutro" t="p" icFim={<X />} onClick={onFechar} autoFocus>
                Fechar
              </Botao>
            </div>
            <div className="rd-gav__corpo">{children}</div>
            {rodape && <div className="rd-gav__rodape">{rodape}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    raiz(),
  )
}

/** painel lateral grande (materiais, orientações, comentários) */
export function Painel({ aberto, onFechar, titulo, children, estreito }: { aberto: boolean; onFechar: () => void; titulo: string; children: ReactNode; estreito?: boolean }) {
  useEffect(() => {
    if (!aberto) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberto, onFechar])
  return createPortal(
    <AnimatePresence>
      {aberto && (
        <motion.div className="rd-pveu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
          <motion.aside
            className={cx('rd-painel', estreito && 'rd-painel--estreito')}
            role="dialog"
            aria-modal="true"
            aria-label={titulo}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <div className="rd-painel__cab">
              <h2>{titulo}</h2>
              <IcBotao rotulo="Fechar" borda onClick={onFechar}>
                <X />
              </IcBotao>
            </div>
            <div className="rd-painel__corpo">{children}</div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    raiz(),
  )
}

/** modal central com ilustração, título, texto, botão principal e link */
export function ModalArte({
  aberto,
  onFechar,
  arte,
  titulo,
  texto,
  principal,
  aoPrincipal,
  link,
  aoLink,
  perigo,
  children,
}: {
  aberto: boolean
  onFechar: () => void
  arte?: string
  titulo: string
  texto?: ReactNode
  principal: string
  aoPrincipal: () => void
  link?: string
  aoLink?: () => void
  perigo?: boolean
  children?: ReactNode
}) {
  return (
    <Modal aberto={aberto} onFechar={onFechar} centro rotulo={titulo}>
      <div className="rd-mart">
        {arte && <Arte n={arte} className="rd-mart__arte" />}
        <h2>{titulo}</h2>
        {texto && <p>{texto}</p>}
        {children}
        <Botao cheio v={perigo ? 'perigo' : 'primario'} onClick={aoPrincipal} icFim={perigo ? undefined : <ArrowRight />}>
          {principal}
        </Botao>
        {link && (
          <button type="button" className="rd-linkbt" onClick={aoLink ?? onFechar}>
            {link}
          </button>
        )}
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ critérios */
export function AcordeaoCriterios({ abertoInicial = -1 }: { abertoInicial?: number }) {
  const [aberto, setAberto] = useState<number>(abertoInicial)
  return (
    <div className="rd-acord">
      {CRITERIOS.map((c, i) => (
        <div key={c.titulo} className={cx('rd-acord__item', aberto === i && 'rd-acord__item--aberto')}>
          <button type="button" className="rd-acord__cab" aria-expanded={aberto === i} onClick={() => setAberto(aberto === i ? -1 : i)}>
            <span className="rd-num">{i + 1}</span>
            <b>{c.titulo}</b>
            <ChevronDown className="rd-acord__chev" />
          </button>
          <AnimatePresence initial={false}>
            {aberto === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="rd-acord__corpo">
                <p>{c.descricao}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ gaveta de formato */
const FORMATOS: { id: Formato; ic: ReactNode; titulo: string; texto: string }[] = [
  { id: 'zero', ic: <Pencil />, titulo: 'Escrever do zero', texto: 'Escreva direto aqui na plataforma. Termine e envie de uma vez só.' },
  { id: 'foto', ic: <Camera />, titulo: 'Tirar uma foto', texto: 'Escreveu no papel? Tire uma foto da sua redação e vamos transformar a imagem em texto.' },
  { id: 'arquivo', ic: <Paperclip />, titulo: 'Enviar redação pronta', texto: 'Já tem sua redação em um arquivo ou foto? Escolha o arquivo para enviar.' },
]
export const TELA_FORMATO: Record<Formato, string> = { zero: 'editor', foto: 'foto', arquivo: 'arquivo' }

export function GavetaFormato({ aberta, onFechar, desabilitado, inicial }: { aberta: boolean; onFechar: () => void; desabilitado?: Formato; inicial?: Formato }) {
  const { tela } = useSquad()
  const { mudar } = useRedacao()
  const [sel, setSel] = useState<Formato | undefined>(inicial)
  useEffect(() => {
    if (aberta) setSel(inicial)
  }, [aberta, inicial])
  const comecar = () => {
    if (!sel) return
    mudar((v) => {
      v.formato = sel
    })
    onFechar()
    tela(TELA_FORMATO[sel])
  }
  return (
    <GavetaBaixo
      aberta={aberta}
      onFechar={onFechar}
      rotulo="Como você quer fazer sua redação?"
      rodape={
        <Botao disabled={!sel} onClick={comecar} icFim={<ArrowRight />}>
          Começar a escrever
        </Botao>
      }
    >
      <div className="rd-formato">
        <h2>{desabilitado ? 'Vamos tentar de outro jeito?' : 'Como você quer fazer sua redação?'}</h2>
        <p>
          {desabilitado ? 'Escolha outra forma de fazer a sua redação. O que você já tem não se perde.' : 'Escolha o jeito que for mais fácil para você.'}
          <br />
          Em todos, você confere o texto antes de enviar.
        </p>
        <div className="rd-formato__cards" role="radiogroup" aria-label="Formato da redação">
          {FORMATOS.map((f) => {
            const off = f.id === desabilitado
            return (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={sel === f.id}
                disabled={off}
                className={cx('rd-fcard', sel === f.id && 'rd-fcard--sel')}
                onClick={() => setSel(f.id)}
              >
                <span className="rd-fcard__ic">{f.ic}</span>
                <b>{f.titulo}</b>
                <span className="rd-fcard__txt">{off ? 'Você já tentou desse jeito.' : f.texto}</span>
                <span className="rd-radio" aria-hidden />
              </button>
            )
          })}
        </div>
      </div>
    </GavetaBaixo>
  )
}

/* ------------------------------------------------------------------ gaveta do gênero */
export function GavetaGenero({ aberta, onFechar }: { aberta: boolean; onFechar: () => void }) {
  return (
    <GavetaBaixo aberta={aberta} onFechar={onFechar} rotulo="Gênero textual">
      <div className="rd-genero">
        <h2>Gênero: {ATIVIDADE.genero}</h2>
        <p>{ATIVIDADE.generoTexto}</p>
        <TituloLinhas>O que se espera</TituloLinhas>
        <ul>
          {ATIVIDADE.generoEspera.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </GavetaBaixo>
  )
}

/* ------------------------------------------------------------------ gaveta de detalhes */
export function GavetaDetalhes({ aberta, onFechar, quando }: { aberta: boolean; onFechar: () => void; quando?: string }) {
  return (
    <GavetaBaixo aberta={aberta} onFechar={onFechar} rotulo="Detalhes da atividade">
      <div className="rd-genero">
        <h2>Detalhes da atividade</h2>
        {quando && <p>Finalizado em {quando}.</p>}
        <div style={{ textAlign: 'left', maxWidth: 560, margin: '0 auto', width: '100%' }}>
          <CardProfessor />
        </div>
      </div>
    </GavetaBaixo>
  )
}

/* ------------------------------------------------------------------ painéis */
function PlayerVideo({ capa }: { capa: string }) {
  const [tocando, setTocando] = useState(false)
  const [t, setT] = useState(75)
  const total = 173
  useEffect(() => {
    if (!tocando) return
    const i = window.setInterval(() => setT((v) => (v + 1 >= total ? (setTocando(false), 0) : v + 1)), 1000)
    return () => window.clearInterval(i)
  }, [tocando])
  const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  const { aviso } = useSquad()
  return (
    <div className="rd-video">
      <Arte n={capa} className="rd-video__capa" />
      {!tocando && (
        <button type="button" className="rd-video__grande" aria-label="Reproduzir vídeo" onClick={() => setTocando(true)}>
          <Play />
        </button>
      )}
      <div className="rd-video__ctrl">
        <IcBotao rotulo={tocando ? 'Pausar' : 'Reproduzir'} onClick={() => setTocando(!tocando)}>
          {tocando ? <Pause /> : <Play />}
        </IcBotao>
        <IcBotao rotulo="Volume" onClick={() => aviso('info', 'Volume', 'No protótipo, o vídeo não tem som.')}>
          <Volume2 />
        </IcBotao>
        <span>{mm(t)}</span>
        <input type="range" min={0} max={total} value={t} onChange={(e) => setT(+e.target.value)} aria-label="Posição do vídeo" style={{ ['--p' as string]: `${(t / total) * 100}%` }} />
        <span>{mm(total)}</span>
        <IcBotao rotulo="Mais opções" onClick={() => aviso('info', 'Velocidade e legendas', 'Disponível no vídeo completo.')}>
          <MoreVertical />
        </IcBotao>
        <IcBotao rotulo="Tela cheia" onClick={() => aviso('info', 'Tela cheia', 'No protótipo, o vídeo fica neste tamanho.')}>
          <Maximize />
        </IcBotao>
      </div>
    </div>
  )
}

export function PainelMateriais({ aberto, onFechar, inicial = 0 }: { aberto: boolean; onFechar: () => void; inicial?: number }) {
  const [i, setI] = useState(inicial)
  const { aviso } = useSquad()
  const m = MATERIAIS[i]
  const link = (rot: string) => (
    <button type="button" className="rd-mlink" onClick={() => aviso('info', 'Link externo', 'No protótipo, os links de fora da plataforma não abrem.')}>
      <ExternalLink /> {rot}
    </button>
  )
  return (
    <Painel aberto={aberto} onFechar={onFechar} titulo="Materiais de apoio">
      <div className="rd-pilulas" role="tablist">
        {MATERIAIS.map((_, k) => (
          <button key={k} type="button" role="tab" aria-selected={k === i} className={cx(k === i && 'rd-pilulas--ativa')} onClick={() => setI(k)}>
            Material {k + 1}
          </button>
        ))}
      </div>
      <motion.div key={i} className="rd-material" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="rd-material__filete">
          <h3>Material {i + 1}</h3>
          {m.tipo === 'video' && (
            <>
              <p>{m.texto}</p>
              <small>{m.fonte}</small>
              <PlayerVideo capa={m.capa} />
              {link('Veja o vídeo completo')}
            </>
          )}
          {m.tipo === 'texto' && (
            <>
              {m.paragrafos.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {m.fonte && <small>{m.fonte}</small>}
              {m.link && link(m.link)}
            </>
          )}
          {m.tipo === 'imagem' && (
            <>
              <Arte n={m.img} className="rd-material__img" />
              <small>{m.fonte}</small>
              {link(m.link)}
            </>
          )}
          {m.tipo === 'pdf' && (
            <div className="rd-pdf">
              <span className="rd-tipo rd-tipo--pdf">PDF</span>
              <span className="rd-pdf__nome">
                <b>{m.nome}</b>
                <small>{m.tamanho}</small>
              </span>
              <Botao v="contorno" t="p" icFim={<Download />} onClick={() => aviso('ok', 'Download iniciado', `${m.nome} vai aparecer na pasta de downloads.`)}>
                Baixar
              </Botao>
            </div>
          )}
        </div>
      </motion.div>
    </Painel>
  )
}

export function PainelOrientacoes({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  return (
    <Painel aberto={aberto} onFechar={onFechar} titulo="Orientações e avaliação" estreito>
      <div className="rd-orient">
        <TituloLinhas>Sua proposta de redação</TituloLinhas>
        <p>{ATIVIDADE.proposta}</p>
        <TituloLinhas>Critérios de correção</TituloLinhas>
        <AcordeaoCriterios />
      </div>
    </Painel>
  )
}

export function BotoesApoio({ materiais = true, orientacoes = true, aoMateriais, aoOrientacoes }: { materiais?: boolean; orientacoes?: boolean; aoMateriais: () => void; aoOrientacoes: () => void }) {
  return (
    <div className="rd-apoio">
      {materiais && (
        <Botao v="neutro" t="p" ic={<FileText />} onClick={aoMateriais}>
          Materiais de apoio
        </Botao>
      )}
      {orientacoes && (
        <Botao v="neutro" t="p" ic={<FileText />} onClick={aoOrientacoes}>
          Orientações e avaliação
        </Botao>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ envio */
/** envia a redação: corrige na hora (IA), guarda, marca a atividade, premia e vai para "aguardando" */
export function useEnviar() {
  const { set, premiar, tela, aviso } = useSquad()
  const { id, e, mudar } = useRedacao()
  return (texto: string) => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      aviso('erro', 'Ainda sem conexão!', 'Seu texto continua aqui. Tente enviar quando a internet voltar.')
      return false
    }
    const correcao = corrigir(texto)
    const nota = somar(correcao.notas)
    mudar((v) => {
      v.enviada = { texto, quando: hoje(), correcao, formato: e.formato ?? 'zero', revisada: false, em: Date.now() }
      v.rascunho = ''
      v.exemplo = false
      v.salvoEm = undefined
      v.fotos = []
    })
    set((x) => {
      const a = x.atividades.find((a) => a.id === id) ?? x.atividades.find((a) => a.tipo === 'redacao' && a.status !== 'concluida')
      if (a) {
        a.status = 'concluida'
        a.nota = nota
      }
    })
    premiar({ pontos: 150 + nota * 15, estrelas: Math.max(1, Math.round(nota / 2)), motivo: 'Redação enviada' })
    tela('aguardando')
    return true
  }
}

/** modal "Pronto pra enviar?" */
export function ModalEnviar({ aberto, onFechar, texto }: { aberto: boolean; onFechar: () => void; texto: string }) {
  const enviar = useEnviar()
  return (
    <ModalArte
      aberto={aberto}
      onFechar={onFechar}
      arte="redacao/modal-pronto-pra-enviar"
      titulo="Pronto pra enviar?"
      texto={
        <>
          Depois de enviar, você não poderá mudar o texto.
          <br />
          Que tal dar uma última lida?
        </>
      }
      principal="Enviar redação"
      aoPrincipal={() => {
        if (enviar(texto)) onFechar()
      }}
      link="Continuar escrevendo"
    />
  )
}

/** abre o modal de conexão perdida quando a rede cai */
export function useConexao(inicial = false) {
  const { aviso } = useSquad()
  const [caiu, setCaiu] = useState(inicial)
  const avisoRef = useRef(aviso)
  avisoRef.current = aviso
  useEffect(() => {
    const off = () => setCaiu(true)
    const on = () => avisoRef.current('ok', 'Conexão de volta!', 'Pode continuar de onde parou.')
    window.addEventListener('offline', off)
    window.addEventListener('online', on)
    return () => {
      window.removeEventListener('offline', off)
      window.removeEventListener('online', on)
    }
  }, [])
  const modal = (
    <ModalArte
      aberto={caiu}
      onFechar={() => setCaiu(false)}
      arte="redacao/modal-conexao-perdida"
      titulo="Conexão perdida"
      texto="Sua conexão caiu. Quando a conexão voltar, você poderá continuar normalmente."
      principal="Entendi!"
      aoPrincipal={() => setCaiu(false)}
    />
  )
  return modal
}
