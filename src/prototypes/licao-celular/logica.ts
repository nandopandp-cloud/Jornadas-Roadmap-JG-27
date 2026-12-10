// Regras da jornada Criar Lição · Celular.
import {
  AGORA,
  AUDIO_EGITO,
  CATALOGO,
  RESUMO_EGITO,
  RESUMO_PIRAMIDES,
  VIDEO_EXEMPLO,
  disc,
  turmasDoAno,
  type Disc,
  type Secao,
  type Topico,
  type Unidade,
} from './data'

export type Tipo = 'resumo' | 'video' | 'audio' | 'quiz'
export type Item = {
  id: string
  tipo: Tipo
  titulo: string
  /** resumo: plataforma | educador | acervo */
  origem?: 'plataforma' | 'educador' | 'acervo'
  minutos?: number
  secoes?: Secao[]
  link?: string
  videoId?: string
  texto?: string
  arquivo?: string
  tamanho?: string
  duracao?: string
  /** url local do arquivo enviado (áudio de verdade) */
  url?: string
}

export type Config = {
  nome: string
  segmento: 'EF' | 'EM'
  ano: string | null
  turmas: string[]
  inicioData: string // aaaa-mm-dd
  inicioHora: string
  terminoData: string
  terminoHora: string
}

export type Estado = {
  config: Config
  disciplinas: Disc[]
  topicos: Record<string, string[]> // disc -> ids
  conteudos: Record<string, Item[]> // topico -> itens (sem o quiz de avaliação)
  recado: string
}

export const VAZIO: Estado = {
  config: { nome: '', segmento: 'EF', ano: null, turmas: [], inicioData: '2026-12-07', inicioHora: '07:30', terminoData: '2026-12-14', terminoHora: '23:59' },
  disciplinas: [],
  topicos: {},
  conteudos: {},
  recado: '',
}

let seq = 100
export const novoId = (p: string) => `${p}-${++seq}`

export const EXEMPLO: Estado = {
  config: {
    nome: 'Conhecendo as pirâmides',
    segmento: 'EF',
    ano: '6º ano',
    turmas: ['601', '602'],
    inicioData: '2026-12-07',
    inicioHora: '07:30',
    terminoData: '2026-12-14',
    terminoHora: '23:59',
  },
  disciplinas: ['matematica', 'historia'],
  topicos: { matematica: ['m-piramides', 'm-planif'], historia: ['h-egito'] },
  conteudos: {
    'm-piramides': [
      { id: 'i-1', tipo: 'resumo', origem: 'plataforma', titulo: RESUMO_PIRAMIDES.titulo, minutos: 5, secoes: RESUMO_PIRAMIDES.secoes },
      {
        id: 'i-2',
        tipo: 'video',
        titulo: 'Como as pirâmides foram construídas?',
        link: VIDEO_EXEMPLO.link,
        videoId: VIDEO_EXEMPLO.id,
        texto:
          '<p>Enquanto assiste, repare em como os blocos de pedra chegavam até o alto da pirâmide.</p><p><b>Pense e responda:</b> por que a forma de pirâmide, com a base maior que o topo, ajuda a construção a ficar em pé por tanto tempo?</p>',
      },
    ],
    'm-planif': [],
    'h-egito': [
      { id: 'i-3', tipo: 'resumo', origem: 'educador', titulo: RESUMO_EGITO.titulo, minutos: 3, secoes: RESUMO_EGITO.secoes },
      {
        id: 'i-4',
        tipo: 'audio',
        titulo: AUDIO_EGITO.titulo,
        arquivo: AUDIO_EGITO.arquivo,
        tamanho: AUDIO_EGITO.tamanho,
        duracao: AUDIO_EGITO.duracao,
        texto:
          '<p>Ouça o áudio e anote três curiosidades sobre como as pirâmides foram construídas.</p><p><b>Pense e responda:</b> por que os faraós queriam ser enterrados em construções tão grandes?</p>',
      },
    ],
  },
  recado: '',
}

export const clonar = (e: Estado): Estado => JSON.parse(JSON.stringify(e))

// ---------- Catálogo ----------
export type TopicoInfo = Topico & { disc: Disc; unidade: string; objeto: string }
const INDICE: Record<string, TopicoInfo> = {}
for (const d of Object.keys(CATALOGO) as Disc[]) {
  for (const u of CATALOGO[d]) {
    for (const o of u.objetos) {
      const visita = (tp: Topico) => {
        INDICE[tp.id] = { ...tp, disc: d, unidade: u.nome, objeto: o.nome }
        tp.subs?.forEach(visita)
      }
      o.topicos.forEach(visita)
    }
  }
}
export const topico = (id: string) => INDICE[id]

/** tópicos selecionáveis (sem grupos) de uma lista, incluindo subtópicos */
export function achatar(ts: Topico[]): Topico[] {
  const out: Topico[] = []
  const v = (tp: Topico) => {
    if (!tp.grupo) out.push(tp)
    tp.subs?.forEach(v)
  }
  ts.forEach(v)
  return out
}
export const contaTopicos = (ts: Topico[]) => achatar(ts).length
export const contaUnidade = (u: Unidade) => u.objetos.reduce((s, o) => s + contaTopicos(o.topicos), 0)

export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`

// ---------- Filtros e busca ----------
export type TipoQuestao = 'todos' | 'obj' | 'dis' | 'flu'
export const TIPOS_QUESTAO: { id: TipoQuestao; nome: string }[] = [
  { id: 'todos', nome: 'Todos os tipos' },
  { id: 'obj', nome: 'Objetivas' },
  { id: 'dis', nome: 'Discursivas' },
  { id: 'flu', nome: 'Fluência leitora' },
]
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

export function passaTipo(tp: Topico, tipo: TipoQuestao) {
  if (tipo === 'todos') return true
  return tp[tipo] > 0
}
export function buscaCasa(tp: Topico, termo: string) {
  const q = norm(termo.trim())
  return !q || norm(tp.nome).includes(q) || norm(tp.bncc).includes(q)
}

export function anoNum(ano: string | null) {
  return ano ? parseInt(ano, 10) : 6
}

// ---------- Contagens da lição ----------
export function itensDoTopico(e: Estado, id: string): Item[] {
  return e.conteudos[id] ?? []
}
export const totalTopicos = (e: Estado) => e.disciplinas.reduce((s, d) => s + (e.topicos[d]?.length ?? 0), 0)
export function resumoContagem(e: Estado) {
  const ds = e.disciplinas.length
  const ts = totalTopicos(e)
  let cs = 0
  let quizzes = 0
  for (const d of e.disciplinas)
    for (const id of e.topicos[d] ?? []) {
      const it = itensDoTopico(e, id)
      cs += it.filter((i) => i.tipo !== 'quiz').length
      quizzes += 1 + it.filter((i) => i.tipo === 'quiz').length
    }
  return `${plural(ds, 'disciplina', 'disciplinas')}, ${plural(ts, 'tópico', 'tópicos')}, ${plural(cs, 'conteúdo', 'conteúdos')} e ${plural(quizzes, 'quiz', 'quizzes')}`
}
export const disciplinasSemTopico = (e: Estado) => e.disciplinas.filter((d) => !(e.topicos[d]?.length))

// ---------- Datas ----------
export const dataBR = (iso: string) => {
  const [a, m, d] = iso.split('-')
  return `${d}/${m}/${a}`
}
export const diaMes = (iso: string) => dataBR(iso).slice(0, 5)
export function inicioNoFuturo(c: Config) {
  const [a, m, d] = c.inicioData.split('-').map(Number)
  const [h, mi] = c.inicioHora.split(':').map(Number)
  return new Date(a, m - 1, d, h, mi) > AGORA
}
export function turmasSelecionadas(c: Config) {
  if (!c.ano) return []
  return turmasDoAno(c.ano).filter((t) => c.turmas.includes(t.id))
}
export const configOk = (c: Config) => c.nome.trim().length > 0 && !!c.ano && c.turmas.length > 0

// ---------- Tipos de conteúdo ----------
export const TIPO_NOME: Record<Tipo, string> = { resumo: 'Resumo', video: 'Vídeo', audio: 'Áudio', quiz: 'Quiz' }
export const removidoTxt = (t: Tipo) => ({ resumo: 'Resumo removido', video: 'Vídeo removido', audio: 'Áudio removido', quiz: 'Quiz removido' })[t]

// ---------- YouTube ----------
export type VideoCheck =
  | { estado: 'vazio' }
  | { estado: 'erro'; msg: string }
  | { estado: 'ok'; id: string; titulo: string; descricao: string; thumb: string; exemplo: boolean }

export function checarVideo(link: string): VideoCheck {
  const l = link.trim()
  if (!l) return { estado: 'vazio' }
  const m = l.match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/i)
  if (!m) return { estado: 'erro', msg: 'Use um link do YouTube (youtube.com ou youtu.be).' }
  const id = m[1]
  if (/^x+$/i.test(id)) return { estado: 'erro', msg: 'Não encontramos este vídeo no YouTube. Confira o link.' }
  if (/priv/i.test(id)) return { estado: 'erro', msg: 'Este vídeo é privado ou não pode ser exibido fora do YouTube. Escolha outro.' }
  if (id === VIDEO_EXEMPLO.id) return { estado: 'ok', id, titulo: VIDEO_EXEMPLO.titulo, descricao: VIDEO_EXEMPLO.descricao, thumb: './licm/yt-mini.png', exemplo: true }
  return { estado: 'ok', id, titulo: 'Vídeo do YouTube', descricao: 'O título e a descrição aparecem como estão no YouTube.', thumb: `https://img.youtube.com/vi/${id}/hqdefault.jpg`, exemplo: false }
}

export const textoPuro = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()

export const nomeDisc = (d: Disc) => disc(d).nome
