// Dados da "Minha coleção" (Conquistas, Medalhas, Cenários e Cartas).
// O Perfil importa daqui as conquistas (cards e vitrine de medalhas) e os cenários (fundos do avatar).
import type { Conta } from '../../nucleo/dados'
import { GALAXIAS as HOME_GALAXIAS } from '../home/dados'

/* =====================================================================
   Conquistas por níveis
   ===================================================================== */
export type ConquistaDef = {
  id: string
  nome: string
  arte: string
  /** metas de cada nível; nível atual = metas atingidas + 1 */
  patamares: number[]
  /** descrição com a meta do próximo nível */
  desc: (meta: number, i: number) => string
  /** dica da medalha no perfil (vitrine) */
  dica: string
  /** contador em pontos ("5.000 / 50.000 pts") */
  pts?: boolean
}

const ELOS_META = ['Bronze', 'Prata', 'Ouro', 'Diamante', 'Prisma']

export const CONQUISTAS: ConquistaDef[] = [
  {
    id: 'chama-acesa',
    nome: 'Chama Acesa',
    arte: 'conquistas/conquista-chama-acesa',
    patamares: [7, 14, 30, 60, 90, 120, 150, 180, 210, 240, 300, 365],
    desc: (m) => `Mantenha uma sequência de ${m} dias na plataforma.`,
    dica: 'Mantenha sua ofensiva acesa para aumentar o nível da sua medalha!',
  },
  {
    id: 'rota-dos-planetas',
    nome: 'Rota dos Planetas',
    arte: 'conquistas/conquista-rota-dos-planetas',
    patamares: [10, 20, 30],
    desc: (m) => `Explore e conclua ${m} planetas.`,
    dica: 'Complete missões nos planetas para aumentar o nível da sua medalha!',
  },
  {
    id: 'academia-espacial',
    nome: 'Academia Espacial',
    arte: 'conquistas/conquista-academia-espacial',
    patamares: [10, 50, 100],
    desc: (m) => `Conclua ${m} treinos.`,
    dica: 'Faça mais treinos na plataforma para aumentar o nível da sua medalha!',
  },
  {
    id: 'diario-de-bordo',
    nome: 'Diário de Bordo',
    arte: 'conquistas/conquista-cronicas-estelares',
    patamares: [3, 10, 30],
    desc: (m) => `Conclua ${m} narrativas.`,
    dica: 'Leia e conclua narrativas para aumentar o nível da sua medalha!',
  },
  {
    id: 'desvendando-o-misterio',
    nome: 'Desvendando o Mistério',
    arte: 'conquistas/conquista-desvendando-o-misterio',
    patamares: [10, 50, 100],
    desc: (m) => `Vença ${m} batalhas contra Mistério.`,
    dica: 'Vença mais batalhas contra o Mistério para aumentar o nível da sua medalha!',
  },
  {
    id: 'hora-do-duelo',
    nome: 'Hora do Duelo',
    arte: 'conquistas/conquista-hora-do-duelo',
    patamares: [10, 50, 100],
    desc: (m) => `Vença ${m} batalhas contra seus amigos.`,
    dica: 'Desafie seus amigos nas batalhas para aumentar o nível da sua medalha!',
  },
  {
    id: 'campeao-da-galaxia',
    nome: 'Campeão da Galáxia',
    arte: 'conquistas/conquista-campeao-da-galaxia',
    patamares: [50_000, 200_000, 400_000, 700_000, 1_000_000],
    desc: (_m, i) => `Alcance o elo ${ELOS_META[Math.min(i, ELOS_META.length - 1)]}.`,
    dica: 'Suba de elo na Galáxia dos Campeões para aumentar o nível da sua medalha!',
    pts: true,
  },
]
export const CONQUISTA = Object.fromEntries(CONQUISTAS.map((x) => [x.id, x])) as Record<string, ConquistaDef>

export type EstadoConquista = {
  def: ConquistaDef
  valor: number
  /** nível mostrado na pílula (1…n) */
  nivel: number
  /** todas as metas atingidas */
  max: boolean
  meta: number
  desc: string
}

export function estadoConquista(def: ConquistaDef, valor: number): EstadoConquista {
  const atingidos = def.patamares.filter((p) => valor >= p).length
  const max = atingidos >= def.patamares.length
  const i = Math.min(atingidos, def.patamares.length - 1)
  const meta = def.patamares[i]
  return { def, valor, nivel: max ? def.patamares.length : atingidos + 1, max, meta, desc: def.desc(meta, i) }
}

/** estado próprio do módulo (c.mods.conquistas) */
export type EstadoColecao = {
  /** progresso das conquistas que não vêm da conta (treinos, narrativas, batalhas…) */
  progresso: Record<string, number>
  /** último nível já mostrado ao estudante (para o modal "Subiu de nível") */
  vistos: Record<string, number>
  galaxia: string
}
export const COLECAO_INICIAL: EstadoColecao = {
  progresso: { 'rota-dos-planetas': 2, 'academia-espacial': 9, 'diario-de-bordo': 2, 'desvendando-o-misterio': 30, 'hora-do-duelo': 50 },
  vistos: {},
  galaxia: '',
}

/** valores ao vivo do ano atual: ofensiva e elo vêm da conta; o resto do estado do módulo */
export function valoresAtuais(c: Conta): Record<string, number> {
  const m = (c.mods.conquistas as EstadoColecao | undefined) ?? COLECAO_INICIAL
  return { ...m.progresso, 'chama-acesa': c.ofensiva.recorde, 'campeao-da-galaxia': c.elo.pts }
}

export const conquistasAtuais = (c: Conta) => {
  const v = valoresAtuais(c)
  return CONQUISTAS.map((d) => estadoConquista(d, v[d.id] ?? 0))
}

/* ---------------- fixtures por estado (atalhos do Figma) ---------------- */
const zeros = Object.fromEntries(CONQUISTAS.map((d) => [d.id, 0]))
/** tela 1.2 do Figma */
export const FIGMA_PROGRESSO: Record<string, number> = {
  'chama-acesa': 1,
  'rota-dos-planetas': 2,
  'academia-espacial': 9,
  'diario-de-bordo': 2,
  'desvendando-o-misterio': 30,
  'hora-do-duelo': 50,
  'campeao-da-galaxia': 5_000,
}
const todosMax = Object.fromEntries(CONQUISTAS.map((d) => [d.id, d.patamares[d.patamares.length - 1]]))
export const FIXTURES: Record<string, Record<string, number>> = {
  'sem-progresso': zeros,
  'em-progresso': FIGMA_PROGRESSO,
  'antes-subir': { ...FIGMA_PROGRESSO, 'chama-acesa': 6 },
  'subiu-nivel': { ...FIGMA_PROGRESSO, 'chama-acesa': 7 },
  'antes-max': { ...FIGMA_PROGRESSO, 'chama-acesa': 364 },
  'nivel-max-modal': { ...FIGMA_PROGRESSO, 'chama-acesa': 365 },
  'nivel-max': { ...FIGMA_PROGRESSO, 'chama-acesa': 365 },
}

/** anos anteriores (estado final do ano letivo) */
export const ANOS = ['2026', '2025', '2024', '2023', '2022']
export const ANO_ATUAL = '2026'
export const ANOS_FIXOS: Record<string, Record<string, number> | null> = {
  '2025': todosMax,
  '2024': { 'chama-acesa': 60, 'rota-dos-planetas': 30, 'academia-espacial': 64, 'diario-de-bordo': 30, 'desvendando-o-misterio': 100, 'hora-do-duelo': 38, 'campeao-da-galaxia': 420_000 },
  '2023': null,
  '2022': null,
}

/* =====================================================================
   Medalhas da vitrine do perfil (ligadas às conquistas)
   ===================================================================== */
export type Medalha = { id: string; nome: string; arte: string; nivel: number | null; texto: string; bloqueada: boolean }

/** ids curtos gravados em c.planetas → id do planeta no mapa */
const APELIDO_PLANETA: Record<string, string> = { alfa: 'planeta-alfabetizacao' }

export function medalhasDoPerfil(c: Conta): Medalha[] {
  const lista: Medalha[] = conquistasAtuais(c).map((e) => {
    const bloqueada = e.valor <= 0 && !c.conquistas.includes(e.def.id)
    const primeira = e.def.desc(e.def.patamares[0], 0).replace(/\.$/, '')
    return { id: e.def.id, nome: e.def.nome, arte: e.def.arte, nivel: e.nivel, texto: bloqueada ? `${primeira} para desbloquear esta medalha.` : e.def.dica, bloqueada }
  })
  // medalhas especiais de planeta completo (aba Medalhas)
  for (const g of GALAXIAS)
    for (const p of g.planetas)
      if (planetaCompleto(p))
        lista.push({ id: `planeta-${p.id}`, nome: `Medalha do ${p.nome}`, arte: 'conquistas/medalha-do-planeta', nivel: null, texto: `Você completou o ${p.nome}! Use esta medalha especial para mostrar sua conquista.`, bloqueada: false })
  // planetas concluídos de verdade na conta (c.planetas[id] = {nivel, total}, gravado pelos planetas jogáveis)
  for (const [id, pr] of Object.entries(c.planetas ?? {})) {
    if (!pr || pr.nivel < pr.total) continue
    const idHome = APELIDO_PLANETA[id] ?? id
    const nome = HOME_GALAXIAS.flatMap((g) => g.planetas).find((x) => x.id === idHome)?.nome ?? 'Planeta'
    if (!lista.some((x) => x.id === `planeta-${idHome}`))
      lista.push({ id: `planeta-${idHome}`, nome: `Medalha do ${nome}`, arte: 'conquistas/medalha-do-planeta', nivel: null, texto: `Você completou o ${nome}! Use esta medalha especial para mostrar sua conquista.`, bloqueada: false })
  }
  return lista
}

/* =====================================================================
   Medalhas e cenários por galáxia / planeta
   ===================================================================== */
export type ItemColecao = { id: string; nome: string; arte?: string }
export type Planeta = { id: string; nome: string; total: number; medalhas: ItemColecao[]; cenarios: ItemColecao[] }
export type Galaxia = { id: string; nome: string; cor: string; planetas: Planeta[] }

const M = (n: string) => `conquistas/medalha-${n}`
const S = (n: string) => `conquistas/cenario-${n}`
const MITO: [string, string][] = [
  ['kraken', 'Kraken'],
  ['baba-yaga', 'Baba Yaga'],
  ['sirenas', 'Sirenas'],
  ['inkanyamba', 'Inkanyamba'],
  ['bastet', 'Bastet'],
  ['kongamato', 'Kongamato'],
]
const vazio = (id: string, nome: string, total = 6): Planeta => ({ id, nome, total, medalhas: [], cenarios: [] })

export const GALAXIAS: Galaxia[] = [
  {
    id: 'atlas',
    nome: 'Atlas',
    cor: '#008c87',
    planetas: [
      {
        id: 'computacao',
        nome: 'Planeta da Computação',
        total: 4,
        medalhas: [
          { id: 'ada-lovelace', nome: 'Ada Lovelace', arte: M('ada-lovelace') },
          { id: 'alan-turing', nome: 'Alan Turing', arte: M('alan-turing') },
        ],
        cenarios: [],
      },
      vazio('empreendedorismo', 'Planeta do Empreendedorismo'),
      vazio('emocoes', 'Planeta das Emoções'),
    ],
  },
  {
    id: 'lumina',
    nome: 'Lumina',
    cor: '#de3d82',
    planetas: [
      {
        id: 'mitologia',
        nome: 'Planeta da Mitologia',
        total: 6,
        medalhas: MITO.map(([id, nome]) => ({ id, nome, arte: M(id) })),
        cenarios: MITO.map(([id, nome]) => ({ id, nome, arte: S(id) })),
      },
      {
        id: 'fantasia',
        nome: 'Planeta da Fantasia',
        total: 6,
        medalhas: [
          { id: 'unicornio', nome: 'Unicórnio', arte: M('unicornio') },
          { id: 'fadas', nome: 'Fadas', arte: M('fadas') },
          { id: 'lobisomem', nome: 'Lobisomem', arte: M('lobisomem') },
          { id: 'dragao', nome: 'Dragão', arte: M('dragao') },
        ],
        cenarios: [],
      },
      vazio('artes', 'Planeta das Artes'),
      vazio('musica', 'Planeta da Música'),
    ],
  },
  {
    id: 'nebular',
    nome: 'Nebular',
    cor: '#9d57f4',
    planetas: [vazio('esportes', 'Planeta dos Esportes'), vazio('educacao-financeira', 'Planeta da Educação Financeira'), vazio('amizade', 'Planeta da Amizade')],
  },
  {
    id: 'orion',
    nome: 'Órion',
    cor: '#5258e4',
    planetas: [vazio('terra', 'Planeta Terra'), vazio('saqua', 'Saquá: Além da Onda'), vazio('cabista', 'Planeta Cabista')],
  },
]
export const GALAXIA = Object.fromEntries(GALAXIAS.map((g) => [g.id, g])) as Record<string, Galaxia>
export const planetaCompleto = (p: Planeta) => p.medalhas.length >= p.total

/** cenários de eventos (tipo "Eventos") */
export type GrupoEvento = { id: string; nome: string; total: number; itens: ItemColecao[] }
export const EVENTOS: GrupoEvento[] = [
  { id: 'nacao', nome: 'Nação', total: 1, itens: [{ id: 'espaco-natuur', nome: 'Espaço Natuur', arte: S('espaco-natuur') }] },
  {
    id: 'elos-2025',
    nome: 'Elos 2025',
    total: 5,
    itens: [
      { id: 'elo-bronze-2025', nome: 'Bronze 2025', arte: S('elo-bronze-2025') },
      { id: 'elo-prata-2025', nome: 'Prata 2025', arte: S('elo-prata-2025') },
      { id: 'elo-ouro-2025', nome: 'Ouro 2025', arte: S('elo-ouro-2025') },
    ],
  },
]

/** todos os cenários conquistados (o editor de avatar oferece como fundo) */
export function cenariosConquistados(): ItemColecao[] {
  const l: ItemColecao[] = []
  for (const g of GALAXIAS) for (const p of g.planetas) l.push(...p.cenarios)
  for (const e of EVENTOS) l.push(...e.itens)
  return l
}

/* =====================================================================
   Cartas por temporada
   ===================================================================== */
export type RaridadeCarta = 'comum' | 'raro' | 'lendario'
export type Carta = { n: number; nome: string; raridade: RaridadeCarta; arte: string }
const K = (n: string) => `conquistas/carta-${n}`
export const CARTAS: Carta[] = [
  { n: 1, nome: 'Nina', raridade: 'lendario', arte: K('001-nina') },
  { n: 2, nome: 'Gaia Silvestre', raridade: 'comum', arte: K('002-gaia-silvestre') },
  { n: 3, nome: 'Brito', raridade: 'raro', arte: K('003-brito') },
  { n: 4, nome: 'Primeira Caverna', raridade: 'raro', arte: K('004-primeira-caverna') },
  { n: 5, nome: 'Luzia', raridade: 'comum', arte: K('005-luzia') },
  { n: 6, nome: 'Hogis', raridade: 'raro', arte: K('006-hogis') },
  { n: 7, nome: 'Omniflux', raridade: 'lendario', arte: K('007-omniflux') },
  { n: 9, nome: 'Juritacitus Armelius', raridade: 'comum', arte: K('009-juritacitus-armelius') },
  { n: 11, nome: 'Despertar Artificial', raridade: 'comum', arte: K('011-despertar-artificial') },
  { n: 12, nome: 'Laboratório Botânico', raridade: 'comum', arte: K('012-laboratorio-botanico') },
  { n: 14, nome: 'Cafeteria Comunitária', raridade: 'comum', arte: K('014-cafeteria-comunitaria') },
]
export const CARTA = Object.fromEntries(CARTAS.map((x) => [x.n, x])) as Record<number, Carta>
export const TOTAL_TEMPORADA = 30
export const TEMPORADAS: { id: string; nome: string; possui: number[] }[] = [
  { id: '2027', nome: 'Temporada 2027', possui: [1, 2, 3, 5, 6, 7, 9, 11, 12, 14] },
  { id: '2026', nome: 'Temporada 2026', possui: [2, 5, 9, 12] },
]
export const pad3 = (n: number) => String(n).padStart(3, '0')
