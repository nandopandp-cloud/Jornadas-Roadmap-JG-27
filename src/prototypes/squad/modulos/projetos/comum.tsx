// Peças compartilhadas do Projeto: estado por atividade, sementes dos atalhos, gaveta inferior,
// rodapé, banner das tarefas, hexágono da disciplina, item de arquivo e visualizador.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Eye, FileText, Loader2, Sprout, X } from 'lucide-react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { lerTextoArquivo } from '../../nucleo/captura'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Arte, Botao, Modal, cx } from '../../nucleo/ui'
import { ID_PADRAO, MURAL_INICIAL, TAREFAS_GRUPO, TOPICOS, type Msg, type TarefaGrupo } from './dados'

/* ------------------------------------------------------------------ estado */
/** `real` = arquivo escolhido pelo estudante (url aponta para o conteúdo dele) */
export type ArqProj = { id: string; nome: string; bytes: number; ext: string; url?: string; quando?: string; real?: boolean }
export type EstadoProjeto = {
  t1: { passos: boolean[]; feita: boolean }
  t2: { arquivos: ArqProj[]; enviada: boolean; quando?: string }
  t3: { emocao: number | null; respostas: string[]; feita: boolean }
  t4: { pontos: Record<string, number>; feita: boolean }
  concluido: boolean
  concluidoEm?: string
  /** abre o modal "Você concluiu o projeto!" na visão geral */
  celebrar?: boolean
  /** prazo encerrado (atalhos; em Escolas vem do status da atividade) */
  expirado?: boolean
  mural: Msg[]
  tarefas: TarefaGrupo[]
  semeado?: boolean
}
type Mod = { atual?: string; porId: Record<string, EstadoProjeto> }

export const hoje = () => new Date().toLocaleDateString('pt-BR')
export const hojeCurto = () => new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })

export const novoProjeto = (): EstadoProjeto => ({
  t1: { passos: [false, false, false, false], feita: false },
  t2: { arquivos: [], enviada: false },
  t3: { emocao: null, respostas: ['', ''], feita: false },
  t4: { pontos: Object.fromEntries(TOPICOS.map((t) => [t.id, 0])), feita: false },
  concluido: false,
  mural: MURAL_INICIAL,
  tarefas: TAREFAS_GRUPO,
})

const ARQ_EXEMPLO = (): ArqProj[] => [
  { id: 'x1', nome: 'horta_plano_do_grupo.docx', bytes: 120 * 1024, ext: 'docx', quando: '05/12/26' },
  { id: 'x2', nome: 'horta_mapa_canteiros.png', bytes: 120 * 1024, ext: 'png', quando: '05/12/26' },
]

/** estado coerente com um ponto do fluxo (atalhos abertos direto) */
export function estadoDe(nivel: number, o: { expirado?: boolean; topicos?: number[]; celebrar?: boolean } = {}): EstadoProjeto {
  const e = novoProjeto()
  if (nivel >= 25) e.t1 = { passos: [true, true, true, true], feita: true }
  if (nivel >= 50) e.t2 = { arquivos: ARQ_EXEMPLO(), enviada: true, quando: '05/12/26' }
  if (nivel >= 75) e.t3 = { emocao: 0, respostas: ['A horta aproxima as pessoas da comida de verdade.', 'Eu dividiria as tarefas logo no primeiro dia.'], feita: true }
  if (nivel >= 100) {
    e.t4 = { pontos: Object.fromEntries(TOPICOS.map((t) => [t.id, 100])), feita: true }
    e.concluido = true
    e.concluidoEm = '10/12/2026'
  }
  if (o.topicos) e.t4.pontos = Object.fromEntries(TOPICOS.map((t, i) => [t.id, o.topicos![i] ?? 0]))
  if (o.expirado) e.expirado = true
  if (o.celebrar) e.celebrar = true
  e.semeado = true
  return e
}

/** estado do projeto atual (id vindo de Escolas/Home; sem id, a atividade a4) */
export function useProjeto() {
  const { rota, c } = useSquad()
  const [m, setM] = useModulo<Mod>('projetos', { porId: {} })
  const pid = typeof rota.p?.id === 'string' ? (rota.p.id as string) : undefined
  const id = pid ?? m.atual ?? ID_PADRAO
  const existe = !!m.porId?.[id]
  const p = m.porId?.[id] ?? novoProjeto()
  const mudar = useCallback(
    (f: (v: EstadoProjeto) => void) =>
      setM((x) => {
        if (!x.porId) x.porId = {}
        const v = x.porId[id] ?? novoProjeto()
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
  const expirado = !!p.expirado || atividade?.status === 'atrasada' || atividade?.status === 'expirada'
  const feitas = [p.t1.feita, p.t2.enviada, p.t3.feita, p.t4.feita]
  const progresso = feitas.filter(Boolean).length * 25
  return { id, p, mudar, existe, atividade, expirado, feitas, progresso }
}

/** marca a atividade em c.atividades */
export function useMarcarAtividade() {
  const { set } = useSquad()
  const { id } = useProjeto()
  return (status: 'andamento' | 'concluida') =>
    set((x) => {
      const a = x.atividades.find((a) => a.id === id) ?? x.atividades.find((a) => a.tipo === 'projeto' && a.status !== 'concluida')
      if (a && a.status !== 'concluida') a.status = status
    })
}

/* ------------------------------------------------------------------ blocos */
export function TituloLinhas({ children }: { children: ReactNode }) {
  return (
    <div className="pj-tlinhas">
      <span />
      <h2>{children}</h2>
      <span />
    </div>
  )
}

export function Rodape({ esquerda, children }: { esquerda?: ReactNode; children?: ReactNode }) {
  return (
    <footer className="pj-rodape">
      {esquerda && <div className="pj-rodape__esq">{esquerda}</div>}
      <div className="pj-rodape__dir">{children}</div>
    </footer>
  )
}

export function BotaoVoltar({ onClick }: { onClick: () => void }) {
  return (
    <Botao v="neutro" ic={<ArrowLeft />} onClick={onClick}>
      Voltar
    </Botao>
  )
}

/** banner ilustrado das tarefas, com fade branco embaixo */
export function Banner({ n }: { n: string }) {
  return (
    <motion.div className="pj-banner" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Arte n={n} />
    </motion.div>
  )
}

export function CabTarefa({ tag, titulo, children }: { tag?: string; titulo: string; children?: ReactNode }) {
  return (
    <div className="pj-cabt">
      {tag && <span className="pj-tag">{tag}</span>}
      <h1>{titulo}</h1>
      {children}
    </div>
  )
}

/** hexágono da disciplina (Ciências da Natureza) */
export function Hex({ t = 'p' }: { t?: 'p' | 'g' }) {
  return (
    <span className={cx('pj-hex', t === 'g' && 'pj-hex--g')} aria-label="Ciências da Natureza" role="img">
      <Sprout />
    </span>
  )
}

export function Avatar({ ini }: { ini: string }) {
  return <span className="pj-avatar">{ini}</span>
}

/* ------------------------------------------------------------------ arquivos */
export const kb = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)
export const extDe = (nome: string) => (nome.split('.').pop() ?? '').toLowerCase()

export function TipoArq({ ext }: { ext: string }) {
  const e = ext === 'jpeg' ? 'jpg' : ext
  return (
    <span className="pj-tipo">
      <FileText />
      <b className={`pj-tipo--${e}`}>{e.toUpperCase()}</b>
    </span>
  )
}

export function BotaoVer({ onClick }: { onClick: () => void }) {
  return (
    <Botao v="neutro" t="p" ic={<Eye />} onClick={onClick} className="pj-ver">
      Visualizar
    </Botao>
  )
}

/** visualizador simples (imagem enviada ou prévia de documento) */
/** miniatura: a própria imagem quando é uma foto real; senão, o ícone do tipo */
export function Miniatura({ arq }: { arq: { nome: string; ext?: string; url?: string; real?: boolean } }) {
  const ext = arq.ext ?? extDe(arq.nome)
  if (arq.real && arq.url && ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) return <img className="pj-mini-img" src={arq.url} alt="" />
  return <TipoArq ext={ext} />
}

type ArqVer = { nome: string; bytes: number; url?: string; real?: boolean }

/** texto real de .txt/.docx enviados pelo estudante */
function TextoReal({ arq }: { arq: ArqVer }) {
  const [txt, setTxt] = useState<string | null | undefined>(undefined)
  useEffect(() => {
    let vivo = true
    if (!arq.url) return
    fetch(arq.url)
      .then((r) => r.blob())
      .then((b) => lerTextoArquivo(new File([b], arq.nome)))
      .then((t) => vivo && setTxt(t))
      .catch(() => vivo && setTxt(null))
    return () => {
      vivo = false
    }
  }, [arq.url, arq.nome])
  if (txt === undefined)
    return (
      <div className="pj-visu__aviso">
        <Loader2 className="pj-gira" /> Abrindo o arquivo…
      </div>
    )
  if (!txt) return <SemPrevia arq={arq} />
  return <div className="pj-visu__texto">{txt}</div>
}
function SemPrevia({ arq }: { arq: ArqVer }) {
  return (
    <div className="pj-visu__aviso">
      <FileText />
      <p>Não dá para mostrar a prévia deste arquivo aqui, mas ele está guardado do jeitinho que você enviou.</p>
      {arq.url && (
        <a className="sq-bt sq-bt--p" href={arq.url} download={arq.nome}>
          Baixar arquivo
        </a>
      )}
    </div>
  )
}

export function Visualizar({ arq, onFechar }: { arq: ArqVer | null; onFechar: () => void }) {
  const ext = arq ? extDe(arq.nome) : ''
  const img = ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)
  const real = !!(arq?.real && arq.url)
  let corpo: ReactNode = null
  if (arq) {
    if (img)
      corpo = <div className="pj-visu__img">{arq.url ? <img src={arq.url} alt={arq.nome} /> : <Arte n="projetos/banner-tarefa1-instrucoes" alt={arq.nome} />}</div>
    else if (real && ext === 'pdf') corpo = <iframe className="pj-visu__pdf" src={arq.url} title={arq.nome} />
    else if (real && (ext === 'docx' || ext === 'txt')) corpo = <TextoReal arq={arq} />
    else if (real) corpo = <SemPrevia arq={arq} />
    else
      // arquivos de exemplo dos colegas (protótipo)
      corpo = (
        <div className="pj-visu__doc">
          <h3>Plano da horta sustentável</h3>
          {[92, 100, 84, 96, 70, 100, 88, 60, 94, 78].map((w, i) => (
            <i key={i} style={{ width: `${w}%` }} />
          ))}
        </div>
      )
  }
  return (
    <Modal aberto={!!arq} onFechar={onFechar} tam="l" rotulo={arq?.nome}>
      {arq && (
        <div className="pj-visu">
          <div className="pj-visu__cab">
            <Miniatura arq={arq} />
            <b className="sq-trunc">{arq.nome}</b>
            <span className="pj-mini">{kb(arq.bytes)} · somente leitura</span>
          </div>
          {corpo}
        </div>
      )}
    </Modal>
  )
}

/* ------------------------------------------------------------------ camadas */
const raiz = () => (document.querySelector('.sq') as HTMLElement | null) ?? document.body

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
        <motion.div className="pj-gveu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
          <motion.div
            className="pj-gav"
            role="dialog"
            aria-modal="true"
            aria-label={rotulo}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <div className="pj-gav__topo">
              <Botao v="neutro" t="p" icFim={<X />} onClick={onFechar} autoFocus>
                Fechar
              </Botao>
            </div>
            <div className="pj-gav__corpo">{children}</div>
            {rodape && <div className="pj-gav__rodape">{rodape}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    raiz(),
  )
}

export function ModalArte({
  aberto,
  onFechar,
  arte,
  icone,
  titulo,
  texto,
  principal,
  aoPrincipal,
  link = 'Cancelar',
  aoLink,
  perigo,
}: {
  aberto: boolean
  onFechar: () => void
  arte?: string
  icone?: ReactNode
  titulo: string
  texto?: ReactNode
  principal: string
  aoPrincipal: () => void
  link?: string | null
  aoLink?: () => void
  perigo?: boolean
}) {
  return (
    <Modal aberto={aberto} onFechar={onFechar} centro rotulo={titulo}>
      <div className="pj-mart">
        {arte && <Arte n={arte} className="pj-mart__arte" />}
        {icone && <span className="pj-mart__ic">{icone}</span>}
        <h2>{titulo}</h2>
        {texto && <p>{texto}</p>}
        <Botao cheio v={perigo ? 'perigo' : 'primario'} onClick={aoPrincipal}>
          {principal}
        </Botao>
        {link && (
          <button type="button" className="pj-linkbt" onClick={aoLink ?? onFechar}>
            {link}
          </button>
        )}
      </div>
    </Modal>
  )
}
