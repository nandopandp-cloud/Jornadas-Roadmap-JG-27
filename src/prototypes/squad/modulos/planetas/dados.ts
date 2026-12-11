// Planetas · dados de exemplo (Figma VzlPzsa… + protótipo a5 do time) e Planetas Cronograma (Figma dog9xS…).
// Catálogo GALAXIAS: é a fonte única de galáxias e planetas (a Home importa daqui para o carrossel).
import type { Questao } from '../../quiz'
import { PLANETAS, type IdPlaneta } from '../../../planetas/planetas'

export type GalaxiaId = 'atlas' | 'lumina' | 'nebular' | 'orion'

/** tipos de parada da trilha [a5 TIPOS] + "escola" (Atividade da Escola, só no cronograma) */
export type TipoParada = 'geral' | 'treinos' | 'batalha_solo' | 'batalha_vs' | 'narrativa' | 'atividade' | 'escola' | 'recompensa' | 'colecionavel' | 'final'

export type Premio = { tipo: 'pontos'; pontos: number } | { tipo: 'item'; nome: string; arte: string } | { tipo: 'cenario'; nome: string; arte: string } | { tipo: 'carta'; nome: string; arte: string }

export type Parada = {
  tipo: TipoParada
  /** Atividade da Escola: para onde leva */
  escola?: 'desafio' | 'tarefa' | 'campeonato'
  /** cronograma: data de liberação (AAAA-MM-DD) */
  liberaEm?: string
  /** recompensas */
  premio?: Premio
  /** narrativa vinculada (módulo narrativas) */
  narrativa?: string
  /** arte do card (substitui a do tipo) */
  arte?: string
}

export type Nivel = { nome: string; tile: string; paradas: Parada[] }

export type PlanetaCat = {
  id: string
  nome: string
  galaxia: GalaxiaId
  /** id do modelo 3D em public/planetas/<id>/ (PlanetaGirando) */
  idPlaneta3d?: IdPlaneta
  /** arte 2D do carrossel da galáxia (a mesma da Home); caminho para arte() */
  arte: string
  /** arte das listas/cartões (pôster do 3D quando existe); caminho para arte() */
  poster: string
  tem3d: boolean
  /** quantidade de níveis */
  niveis: number
  /** níveis concluídos no estado de amostra (antes de o explorador mexer) */
  nivelAmostra: number
  /** matiz OKLCH do tema da trilha (o roxo #7326D3 do Figma = 296) */
  matiz: number
  /** cor de destaque do planeta (hover dos cartões) */
  cor: string
  /** planeta de cronograma (níveis = bimestres, liberação por data) */
  cronograma?: boolean
  /** tema do banco de questões */
  tema: 'mitologia' | 'tecnologia' | 'terra' | 'geral'
}

export type GalaxiaCat = {
  id: GalaxiaId
  nome: string
  /** cor do selo da galáxia */
  cor: string
  /** fundo do hero (Planetas) */
  fundo: string
  /** fundo usado na Home */
  fundoHome: string
  /** índice do planeta em destaque ao abrir */
  atual: number
  planetas: PlanetaCat[]
}

const poster3d = (id: string) => `./planetas/${id}/poster.webp`

function pl(
  id: string,
  nome: string,
  galaxia: GalaxiaId,
  arte: string,
  o: { tem3d?: boolean; amostra?: number; matiz: number; cor: string; niveis?: number; cronograma?: boolean; tema?: PlanetaCat['tema']; poster?: string },
): PlanetaCat {
  const tem3d = !!o.tem3d && id in PLANETAS
  return {
    id,
    nome,
    galaxia,
    idPlaneta3d: tem3d ? (id as IdPlaneta) : undefined,
    arte,
    poster: o.poster ?? (tem3d ? poster3d(id) : arte),
    tem3d,
    niveis: o.niveis ?? 6,
    nivelAmostra: o.amostra ?? 0,
    matiz: o.matiz,
    cor: o.cor,
    cronograma: o.cronograma,
    tema: o.tema ?? 'geral',
  }
}

export const GALAXIAS: GalaxiaCat[] = [
  {
    id: 'atlas',
    nome: 'Atlas',
    cor: '#00A19A',
    fundo: 'planetas/galaxia-atlas-fundo',
    fundoHome: 'home/galaxia-atlas-fundo',
    atual: 1,
    planetas: [
      pl('planeta-emocoes', 'Planeta das Emoções', 'atlas', 'home/planeta-atlas-lateral-1-emocoes', { tem3d: true, amostra: 6, matiz: 20, cor: '#E0473C' }),
      pl('planeta-mitologia', 'Planeta da Mitologia', 'atlas', 'home/planeta-atlas-mitologia', { tem3d: true, matiz: 296, cor: '#893DE7', tema: 'mitologia' }),
      pl('planeta-computacao', 'Planeta da Computação', 'atlas', 'home/planeta-atlas-lateral-2-computacao', { tem3d: true, amostra: 2, matiz: 280, cor: '#0265DC', tema: 'tecnologia' }),
      pl('planeta-esportes', 'Planeta dos Esportes', 'atlas', poster3d('planeta-esportes'), { tem3d: true, matiz: 150, cor: '#2E9E4F' }),
      pl('planeta-robotica', 'Planeta da Robótica', 'atlas', poster3d('planeta-robotica'), { tem3d: true, matiz: 240, cor: '#2F80ED', tema: 'tecnologia' }),
    ],
  },
  {
    id: 'lumina',
    nome: 'Lumina',
    cor: '#EC4899',
    fundo: 'planetas/galaxia-lumina-fundo',
    fundoHome: 'home/galaxia-lumina-fundo-3',
    atual: 1,
    planetas: [
      pl('planeta-empreendedorismo', 'Planeta do Empreendedorismo', 'lumina', 'home/planeta-lumina-lateral-1', { tem3d: true, amostra: 3, matiz: 330, cor: '#E055E2' }),
      pl('planeta-fantasia', 'Planeta de Fantasia', 'lumina', 'home/planeta-lumina-fantasia', { tem3d: true, matiz: 305, cor: '#A970F5' }),
      pl('planeta-tesouros', 'Planeta dos Tesouros', 'lumina', 'home/planeta-lumina-lateral-2', { matiz: 55, cor: '#E46F00' }),
      pl('planeta-educacao-financeira', 'Planeta da Educação Financeira', 'lumina', poster3d('planeta-educacao-financeira'), { tem3d: true, matiz: 160, cor: '#00A19A' }),
      pl('planeta-profissoes', 'Planeta das Profissões', 'lumina', poster3d('planeta-profissoes'), { tem3d: true, matiz: 30, cor: '#D9541E' }),
    ],
  },
  {
    id: 'nebular',
    nome: 'Nebular',
    cor: '#A855F7',
    fundo: 'planetas/galaxia-nebular-fundo',
    fundoHome: 'home/galaxia-nebular-fundo-3',
    atual: 1,
    planetas: [
      pl('planeta-musica', 'Planeta da Música', 'nebular', 'home/planeta-nebular-lateral-1-musica', { tem3d: true, amostra: 5, matiz: 160, cor: '#007A4D' }),
      pl('planeta-perierga', 'Planeta da Perierga', 'nebular', 'home/planeta-nebular-perierga', { matiz: 200, cor: '#0E9AA7' }),
      pl('planeta-soma', 'Planeta Soma', 'nebular', 'home/planeta-nebular-lateral-2', { matiz: 60, cor: '#E46F00' }),
      pl('planeta-alfabetizacao', 'Planeta da Alfabetização', 'nebular', poster3d('planeta-alfabetizacao'), { tem3d: true, matiz: 320, cor: '#E64593' }),
      pl('planeta-transito', 'Planeta do Trânsito', 'nebular', poster3d('planeta-transito'), { tem3d: true, matiz: 140, cor: '#2E9E4F' }),
    ],
  },
  {
    id: 'orion',
    nome: 'Órion',
    cor: '#3B82F6',
    fundo: 'planetas/galaxia-orion-fundo',
    fundoHome: 'home/galaxia-orion-fundo-3',
    atual: 0,
    planetas: [
      pl('planeta-terra', 'Planeta Terra', 'orion', 'home/planeta-orion-terra', { tem3d: true, matiz: 262, cor: '#1F57B5', niveis: 4, cronograma: true, tema: 'terra' }),
      pl('planeta-artes', 'Planeta das Artes', 'orion', 'home/planeta-orion-lateral-artes', { tem3d: true, amostra: 1, matiz: 85, cor: '#E5BB38' }),
    ],
  },
]

export const GALAXIA = Object.fromEntries(GALAXIAS.map((g) => [g.id, g])) as Record<GalaxiaId, GalaxiaCat>
export const TODOS: PlanetaCat[] = GALAXIAS.flatMap((g) => g.planetas)
export const PLANETA = Object.fromEntries(TODOS.map((p) => [p.id, p])) as Record<string, PlanetaCat>

/** ids antigos/alternativos → id do catálogo */
const APELIDOS: Record<string, string> = {
  'planeta-tecnologia': 'planeta-computacao',
  tecnologia: 'planeta-computacao',
  'planeta-cultura': 'planeta-perierga',
  'planeta-lendas': 'planeta-soma',
  terra: 'planeta-terra',
}
/** acha o planeta por id (aceita apelidos e ids sem o prefixo "planeta-") */
export function acharPlaneta(id?: unknown): PlanetaCat | undefined {
  if (typeof id !== 'string' || !id) return undefined
  const k = APELIDOS[id] ?? (PLANETA[id] ? id : PLANETA['planeta-' + id] ? 'planeta-' + id : APELIDOS['planeta-' + id])
  return k ? PLANETA[k] : undefined
}
export const ehGalaxia = (g: unknown): g is GalaxiaId => g === 'atlas' || g === 'lumina' || g === 'nebular' || g === 'orion'

/* ------------------------------------------------------------------ tipos de parada [a5] */
export const TIPOS: Record<TipoParada, { arte: string; titulo: (n?: number) => string; criterio: string }> = {
  geral: { arte: 'planetas/missao-geral', titulo: () => 'Complete a missão do planeta', criterio: 'Conclua todas as etapas para avançar.' },
  treinos: { arte: 'planetas/missao-treinos', titulo: (n = 3) => `Complete ${n} treinos`, criterio: 'Acertando pelo menos 2 questões em cada.' },
  batalha_solo: { arte: 'planetas/missao-batalha-solo', titulo: () => 'Complete 1 Batalha Solo', criterio: 'Acerte 80% das questões.' },
  batalha_vs: { arte: 'planetas/missao-batalha-vs', titulo: (n = 3) => `Vença ${n} Batalha VS`, criterio: 'Vença 3 Batalha VS, acertando pelo menos 4 questões em cada.' },
  narrativa: { arte: 'planetas/missao-narrativa', titulo: () => 'Leia a narrativa do capítulo', criterio: 'Acompanhe a história até o fim.' },
  atividade: { arte: 'planetas/missao-atividade', titulo: () => 'Complete 1 Atividade', criterio: 'Acerte 80% das questões.' },
  escola: { arte: 'planetas-cronograma/missao-atividade-escola', titulo: () => 'Atividade da Escola', criterio: '' },
  recompensa: { arte: 'planetas/missao-recompensa', titulo: () => 'Sua recompensa está liberada', criterio: 'Cartas colecionáveis, skins de personagens e pontos.' },
  colecionavel: { arte: 'planetas/missao-colecionavel', titulo: () => 'Resgate a carta do capítulo', criterio: 'Uma carta nova para a sua coleção.' },
  final: { arte: 'planetas/missao-trofeu', titulo: () => 'Desafio final', criterio: 'Complete o Treino acertando todas as questões.' },
}

export const ESCOLA: Record<NonNullable<Parada['escola']>, { sub: string; mod: string; rot: string }> = {
  desafio: { sub: 'Complete o Desafio Adaptativo', mod: 'desafio', rot: 'Desafio Adaptativo' },
  tarefa: { sub: 'Complete a Tarefa', mod: 'tarefas', rot: 'Tarefa' },
  campeonato: { sub: 'Complete o Campeonato', mod: 'campeonato', rot: 'Campeonato' },
}

/** quantas etapas tem uma missão com etapas */
export const ETAPAS: Partial<Record<TipoParada, number>> = { treinos: 3, batalha_vs: 3 }

/* ------------------------------------------------------------------ níveis */
const NOMES_NIVEIS: Record<string, string[]> = {
  'planeta-mitologia': ['O Kraken', 'Sereias', 'Baba Yaga', 'Inkanyamba', 'Bastet', 'Kongamato'],
  'planeta-emocoes': ['Alegria', 'Tristeza', 'Raiva', 'Medo', 'Calma', 'Empatia'],
  'planeta-computacao': ['Primeiro Código', 'Circuito Vivo', 'Rede Profunda', 'Algoritmos', 'Inteligência', 'O Núcleo'],
  'planeta-esportes': ['Aquecimento', 'A Corrida', 'Trabalho em Equipe', 'Estratégia', 'Superação', 'A Grande Final'],
  'planeta-robotica': ['Engrenagens', 'Sensores', 'Motores', 'Programação', 'O Robô Ajudante', 'Torneio de Robôs'],
  'planeta-empreendedorismo': ['A Ideia', 'O Protótipo', 'Primeiros Clientes', 'O Plano', 'Escala', 'O Lançamento'],
  'planeta-fantasia': ['Portal de Nuvens', 'Vale do Arco-Íris', 'Floresta Encantada', 'Castelo de Cristal', 'Rio das Estrelas', 'Guardião do Sonho'],
  'planeta-tesouros': ['O Mapa Antigo', 'Rota Perdida', 'A Bússola', 'Ilha das Moedas', 'O Baú Selado', 'Tesouro Final'],
  'planeta-educacao-financeira': ['Moedas e Notas', 'Poupar', 'Planejar', 'Escolhas', 'Investir', 'O Cofre de Ouro'],
  'planeta-profissoes': ['Quem Cuida', 'Quem Constrói', 'Quem Cria', 'Quem Ensina', 'Quem Descobre', 'Meu Futuro'],
  'planeta-musica': ['Primeiro Acorde', 'Ritmo', 'Melodia', 'Harmonia', 'A Orquestra', 'O Grande Concerto'],
  'planeta-perierga': ['As Máscaras', 'A Lira', 'O Medalhão', 'Palco das Musas', 'O Coro', 'A Grande Estreia'],
  'planeta-soma': ['A Poção', 'O Espelho', 'As Asas', 'A Coroa de Louros', 'A Arena', 'O Grande Prêmio'],
  'planeta-alfabetizacao': ['Letras', 'Sílabas', 'Palavras', 'Frases', 'Histórias', 'Pequeno Leitor'],
  'planeta-transito': ['A Faixa', 'O Semáforo', 'As Placas', 'Ciclovia', 'Transporte Público', 'Cidade Segura'],
  'planeta-artes': ['Traço Livre', 'Cor e Forma', 'Escultura', 'Ateliê', 'Exposição', 'A Grande Obra'],
  'planeta-terra': ['1° Bimestre', '2° Bimestre', '3° Bimestre', '4° Bimestre'],
}

const TILES_MITOLOGIA = ['kraken', 'sereias', 'baba-yaga', 'inkanyamba', 'bastet', 'kongamato'].map((n) => `planetas/nivel-${n}`)

/** narrativas vinculadas às missões "narrativa" (ids do módulo narrativas) */
const NARRATIVAS = ['raposa-nove-caudas', 'dragao-celestial', 'deuses-chineses', 'coelho-da-lua', 'folclore-brasileiro', 'festival-da-lua']
const NARRATIVAS_TEC = ['ada-lovelace', 'alan-turing', 'grace-hopper', 'margaret-hamilton', 'steve-jobs']

const PREMIOS: Premio[] = [
  { tipo: 'pontos', pontos: 100 },
  { tipo: 'item', nome: 'Armadura de Pegasus', arte: 'planetas/recompensa-armadura-pegasus' },
  { tipo: 'cenario', nome: 'Cenário Arena', arte: 'planetas/recompensa-cenario-arena' },
]

type Cod = 'tr' | 'bs' | 'vs' | 'na' | 'at' | 'ge' | 'r' | 'rc' | 'f'
const COD: Record<Cod, TipoParada> = { tr: 'treinos', bs: 'batalha_solo', vs: 'batalha_vs', na: 'narrativa', at: 'atividade', ge: 'geral', r: 'recompensa', rc: 'colecionavel', f: 'final' }

/** sequências do a5 (Mitologia) e genéricas para os demais planetas */
const SEQ_MITOLOGIA: Cod[][] = [
  ['tr', 'bs', 'vs', 'r', 'na', 'at', 'ge', 'rc', 'f'],
  ['na', 'tr', 'bs', 'r', 'at', 'vs', 'ge', 'tr', 'rc', 'bs', 'f'],
  ['na', 'bs', 'r', 'tr', 'at', 'f'],
  ['na', 'tr', 'vs', 'r', 'at', 'ge', 'bs', 'rc', 'f'],
  ['na', 'at', 'tr', 'r', 'bs', 'ge', 'f'],
  ['na', 'tr', 'bs', 'r', 'at', 'vs', 'ge', 'tr', 'rc', 'at', 'f'],
]
const SEQ_GENERICA: Cod[][] = [
  ['na', 'tr', 'bs', 'r', 'at', 'ge', 'f'],
  ['na', 'at', 'tr', 'vs', 'r', 'ge', 'bs', 'rc', 'f'],
]

/* ------------------------------------------------------------------ cronograma (Planeta Terra) */
/** "hoje" do protótipo */
export const HOJE = '2026-12-11'

/**
 * Calendário da iniciativa (começou no fim de novembro de 2026): datas semanais de liberação de cada bimestre.
 * Com hoje = 11/12/2026, no 1° bimestre as duas primeiras datas já passaram e as duas últimas ainda vão chegar.
 */
export const DATAS_CRONOGRAMA: string[][] = [
  ['2026-11-30', '2026-12-07', '2026-12-14', '2026-12-21'],
  ['2027-02-01', '2027-02-08', '2027-02-15', '2027-02-22'],
  ['2027-04-05', '2027-04-12', '2027-04-19', '2027-04-26'],
  ['2027-06-07', '2027-06-14', '2027-06-21', '2027-06-28'],
]

function nivelCronograma(ni: number): Nivel {
  const d = DATAS_CRONOGRAMA[ni]
  const escolas: NonNullable<Parada['escola']>[] = ['desafio', 'tarefa', 'campeonato', 'desafio']
  const capsula = 'planetas-cronograma/recompensa-capsula'
  const carta = 'planetas-cronograma/missao-carta-colecionavel'
  const paradas: Parada[] = [
    { tipo: 'treinos' },
    { tipo: 'batalha_solo' },
    { tipo: 'escola', escola: escolas[0], liberaEm: d[0] },
    { tipo: 'recompensa', premio: { tipo: 'pontos', pontos: 100 }, arte: capsula },
    { tipo: 'narrativa', narrativa: NARRATIVAS[ni % NARRATIVAS.length] },
    { tipo: 'colecionavel', premio: { tipo: 'carta', nome: `Carta do ${NOMES_NIVEIS['planeta-terra'][ni]}`, arte: carta }, arte: carta },
    { tipo: 'escola', escola: escolas[1], liberaEm: d[1] },
    { tipo: 'batalha_vs' },
    { tipo: 'escola', escola: escolas[2], liberaEm: d[2] },
    { tipo: 'recompensa', premio: PREMIOS[(ni + 1) % PREMIOS.length], arte: capsula },
    { tipo: 'geral' },
    { tipo: 'escola', escola: escolas[3], liberaEm: d[3] },
  ]
  return { nome: NOMES_NIVEIS['planeta-terra'][ni], tile: 'planetas-cronograma/nivel-bimestre-escola', paradas }
}

const cache = new Map<string, Nivel[]>()
/** níveis (com as paradas) de um planeta */
export function niveisDe(p: PlanetaCat): Nivel[] {
  const c = cache.get(p.id)
  if (c) return c
  let r: Nivel[]
  if (p.cronograma) r = Array.from({ length: p.niveis }, (_, i) => nivelCronograma(i))
  else {
    const nomes = NOMES_NIVEIS[p.id] ?? Array.from({ length: p.niveis }, (_, i) => `Nível ${i + 1}`)
    const mito = p.id === 'planeta-mitologia'
    r = nomes.slice(0, p.niveis).map((nome, ni) => {
      const seq = mito ? SEQ_MITOLOGIA[ni] : SEQ_GENERICA[ni % 2]
      let nr = 0
      const paradas: Parada[] = seq.map((cod) => {
        const tipo = COD[cod]
        const x: Parada = { tipo }
        if (tipo === 'recompensa') x.premio = PREMIOS[(ni + nr++) % PREMIOS.length]
        if (tipo === 'colecionavel') x.premio = { tipo: 'carta', nome: `Carta · ${nome}`, arte: 'planetas/missao-colecionavel' }
        if (tipo === 'narrativa') x.narrativa = p.tema === 'tecnologia' ? NARRATIVAS_TEC[ni % NARRATIVAS_TEC.length] : NARRATIVAS[(mito ? ni : ni + p.id.length) % NARRATIVAS.length]
        if (tipo === 'final') x.arte = mito ? (ni === 0 ? 'planetas/missao-final-kraken' : TILES_MITOLOGIA[ni]) : 'planetas/missao-trofeu'
        return x
      })
      return { nome, tile: mito ? TILES_MITOLOGIA[ni] : p.poster, paradas }
    })
  }
  cache.set(p.id, r)
  return r
}

/** rótulo do card ("MISSÃO 2", "RECOMPENSA", "MISSÃO FINAL") */
export function rotuloParada(n: Nivel, i: number): string {
  const t = n.paradas[i].tipo
  if (t === 'recompensa' || t === 'colecionavel') return 'Recompensa'
  if (t === 'final') return 'Missão final'
  const k = n.paradas.slice(0, i + 1).filter((x) => x.tipo !== 'recompensa' && x.tipo !== 'colecionavel' && x.tipo !== 'final').length
  return `Missão ${k}`
}

/** "Planeta da Mitologia" → "planeta da Mitologia" (texto corrido) */
export const nomeCorrido = (p: PlanetaCat) => p.nome.replace(/^Planeta /, 'planeta ')

/** data AAAA-MM-DD → dd/mm/aaaa */
export const dataBR = (d: string) => d.split('-').reverse().join('/')
export function somarDias(d: string, n: number) {
  const [a, m, dia] = d.split('-').map(Number)
  const x = new Date(Date.UTC(a, m - 1, dia + n))
  return x.toISOString().slice(0, 10)
}

/* ------------------------------------------------------------------ questões (até existir quiz/banco.ts) */
const mc = (id: string, enunciado: string, alts: string[], certa: number, solucao: string, disciplina: string): Questao => ({
  id,
  tipo: 'multipla',
  enunciado,
  alternativas: alts.map((t, i) => ({ id: 'abcde'[i], texto: t })),
  correta: 'abcde'[certa],
  solucao,
  disciplina,
})

const BANCO: Record<PlanetaCat['tema'], Questao[]> = {
  mitologia: [
    mc('mi1', 'O Kraken é uma criatura lendária de qual tradição?', ['Nórdica', 'Egípcia', 'Asteca', 'Japonesa'], 0, 'O Kraken vem das lendas de marinheiros da Escandinávia.', 'Mitologia'),
    mc('mi2', 'Na mitologia grega, quem é o deus dos mares?', ['Zeus', 'Poseidon', 'Hades', 'Apolo'], 1, 'Poseidon governa os mares; Zeus, o céu; Hades, o mundo subterrâneo.', 'Mitologia'),
    mc('mi3', 'Baba Yaga é uma personagem do folclore de qual região?', ['Eslava', 'Africana', 'Indígena brasileira', 'Chinesa'], 0, 'Baba Yaga é uma bruxa do folclore eslavo que vive numa casa com pés de galinha.', 'Mitologia'),
    mc('mi4', 'Bastet era representada com a forma de qual animal?', ['Leão', 'Gato', 'Falcão', 'Crocodilo'], 1, 'Bastet, deusa egípcia da proteção do lar, tinha cabeça de gato.', 'Mitologia'),
    mc('mi5', 'O Saci-Pererê pertence a qual folclore?', ['Japonês', 'Brasileiro', 'Grego', 'Nórdico'], 1, 'O Saci é um dos personagens mais conhecidos do folclore brasileiro.', 'Mitologia'),
    mc('mi6', 'Qual herói grego venceu a Medusa?', ['Hércules', 'Aquiles', 'Perseu', 'Ulisses'], 2, 'Perseu usou um escudo espelhado para não olhar diretamente para a Medusa.', 'Mitologia'),
    mc('mi7', 'Sereias costumam ser descritas como metade mulher e metade…', ['Pássaro', 'Peixe', 'Cavalo', 'Serpente'], 1, 'Nas lendas mais conhecidas, a sereia tem cauda de peixe.', 'Mitologia'),
    mc('mi8', 'Inkanyamba é uma serpente gigante das lendas de qual continente?', ['Europa', 'Ásia', 'África', 'Oceania'], 2, 'Inkanyamba vem das lendas zulus, na África do Sul.', 'Mitologia'),
    mc('mi9', 'Thor, deus do trovão, carrega qual objeto?', ['Um tridente', 'Um martelo', 'Um arco', 'Uma lança'], 1, 'O martelo de Thor se chama Mjölnir.', 'Mitologia'),
    mc('mi10', 'Kongamato é descrito como uma criatura que…', ['Voa', 'Vive no gelo', 'Mora em cavernas de cristal', 'Corre muito rápido'], 0, 'Kongamato, das lendas da Zâmbia, seria uma criatura voadora parecida com um pterossauro.', 'Mitologia'),
  ],
  tecnologia: [
    mc('te1', 'Qual destas é uma linguagem de programação?', ['Python', 'Excel', 'Wi-Fi', 'HTML5 Player'], 0, 'Python é uma linguagem de programação muito usada para aprender.', 'Tecnologia'),
    mc('te2', 'Um algoritmo é…', ['Um tipo de computador', 'Uma sequência de passos para resolver um problema', 'Um vírus', 'Um cabo de rede'], 1, 'Algoritmo é uma receita: passos em ordem para chegar a um resultado.', 'Tecnologia'),
    mc('te3', 'O sistema binário usa quais dígitos?', ['0 e 1', '1 e 2', '0 a 9', 'A e B'], 0, 'Computadores representam tudo com 0 e 1.', 'Tecnologia'),
    mc('te4', 'Quem é considerada a primeira programadora da história?', ['Marie Curie', 'Ada Lovelace', 'Grace Kelly', 'Frida Kahlo'], 1, 'Ada Lovelace escreveu o primeiro algoritmo para uma máquina, no século 19.', 'Tecnologia'),
    mc('te5', 'Qual parte do computador "pensa" e faz os cálculos?', ['Monitor', 'Teclado', 'Processador', 'Mouse'], 2, 'O processador (CPU) executa as instruções.', 'Tecnologia'),
    mc('te6', 'Um sensor de um robô serve para…', ['Perceber o ambiente', 'Pintar o robô', 'Deixar o robô mais pesado', 'Desligar o robô'], 0, 'Sensores medem luz, distância, toque… e informam o robô.', 'Tecnologia'),
    mc('te7', 'Qual é uma senha mais segura?', ['123456', 'meunome', 'Lu@9!rTq2', 'senha'], 2, 'Senhas longas misturando letras, números e símbolos são mais seguras.', 'Tecnologia'),
    mc('te8', 'A internet liga…', ['Só celulares', 'Redes de computadores do mundo todo', 'Só escolas', 'Só televisões'], 1, 'A internet é uma rede de redes espalhadas pelo mundo.', 'Tecnologia'),
  ],
  terra: [
    mc('tr1', 'Qual é o maior oceano do planeta Terra?', ['Atlântico', 'Índico', 'Pacífico', 'Ártico'], 2, 'O Pacífico cobre cerca de um terço da superfície da Terra.', 'Geografia'),
    mc('tr2', 'O movimento da Terra em volta de si mesma se chama…', ['Translação', 'Rotação', 'Revolução', 'Órbita lunar'], 1, 'A rotação dura cerca de 24 horas e forma os dias e as noites.', 'Ciências'),
    mc('tr3', 'Em qual continente fica o Brasil?', ['Europa', 'África', 'América do Sul', 'Ásia'], 2, 'O Brasil é o maior país da América do Sul.', 'Geografia'),
    mc('tr4', 'Qual camada protege a Terra dos raios ultravioleta?', ['Camada de ozônio', 'Crosta', 'Manto', 'Núcleo'], 0, 'O ozônio, na atmosfera, filtra boa parte dos raios UV.', 'Ciências'),
    mc('tr5', 'A translação da Terra em volta do Sol dura cerca de…', ['1 dia', '1 mês', '1 ano', '10 anos'], 2, 'São cerca de 365 dias: um ano.', 'Ciências'),
    mc('tr6', 'Qual é o maior bioma do Brasil?', ['Caatinga', 'Pampa', 'Amazônia', 'Pantanal'], 2, 'A Amazônia ocupa quase metade do território brasileiro.', 'Geografia'),
    mc('tr7', 'A água dos rios e mares evapora por causa…', ['Do calor do Sol', 'Da Lua', 'Do vento frio', 'Das montanhas'], 0, 'O calor do Sol transforma a água líquida em vapor.', 'Ciências'),
    mc('tr8', 'Linha imaginária que divide a Terra em Norte e Sul:', ['Meridiano de Greenwich', 'Equador', 'Trópico de Capricórnio', 'Círculo Polar'], 1, 'A Linha do Equador separa os hemisférios Norte e Sul.', 'Geografia'),
  ],
  geral: [
    mc('ge1', 'Quanto é 7 × 8?', ['54', '56', '58', '64'], 1, '7 × 8 = 56.', 'Matemática'),
    mc('ge2', 'Qual é o plural de "cidadão"?', ['Cidadões', 'Cidadãos', 'Cidadães', 'Cidadãoes'], 1, 'O plural correto é "cidadãos".', 'Língua Portuguesa'),
    mc('ge3', 'Qual destes animais é um mamífero?', ['Tubarão', 'Golfinho', 'Pinguim', 'Polvo'], 1, 'O golfinho respira ar e amamenta os filhotes: é mamífero.', 'Ciências'),
    mc('ge4', 'Metade de 3/4 é…', ['3/8', '3/2', '1/4', '6/4'], 0, 'Dividir por 2 dobra o denominador: 3/8.', 'Matemática'),
    mc('ge5', 'Quem pintou a Mona Lisa?', ['Van Gogh', 'Leonardo da Vinci', 'Tarsila do Amaral', 'Picasso'], 1, 'A Mona Lisa é de Leonardo da Vinci.', 'Artes'),
    mc('ge6', 'Qual é a capital do Brasil?', ['Rio de Janeiro', 'São Paulo', 'Brasília', 'Salvador'], 2, 'Brasília é a capital desde 1960.', 'Geografia'),
    mc('ge7', 'Qual instrumento tem teclas brancas e pretas?', ['Violão', 'Piano', 'Flauta', 'Bateria'], 1, 'O piano tem teclas brancas e pretas.', 'Música'),
    mc('ge8', 'Se você guarda R$ 5 por semana, quanto terá em 6 semanas?', ['R$ 11', 'R$ 25', 'R$ 30', 'R$ 35'], 2, '5 × 6 = 30.', 'Educação Financeira'),
    mc('ge9', 'Qual é o sinal de trânsito que manda o pedestre esperar?', ['Boneco verde', 'Boneco vermelho', 'Seta azul', 'Faixa amarela'], 1, 'Boneco vermelho: espere; verde: atravesse com atenção.', 'Cidadania'),
    mc('ge10', 'Quantos lados tem um hexágono?', ['5', '6', '7', '8'], 1, 'Hexa = seis.', 'Matemática'),
    mc('ge11', 'Qual palavra é um sentimento?', ['Mesa', 'Correr', 'Alegria', 'Azul'], 2, 'Alegria é um sentimento (substantivo abstrato).', 'Língua Portuguesa'),
    mc('ge12', 'O que as plantas precisam para fazer fotossíntese?', ['Luz, água e gás carbônico', 'Só terra', 'Só água', 'Escuridão'], 0, 'Com luz, água e gás carbônico a planta produz seu alimento e libera oxigênio.', 'Ciências'),
  ],
}

/** sorteia n questões do tema do planeta (completa com o banco geral) */
export function questoesDe(p: PlanetaCat, n: number, semente = 0): Questao[] {
  const base = [...BANCO[p.tema], ...(p.tema === 'geral' ? [] : BANCO.geral)]
  const r: Questao[] = []
  const usados = new Set<number>()
  const pool = p.tema === 'geral' ? base.length : BANCO[p.tema].length
  let s = (semente * 7 + p.id.length * 13 + Date.now()) % 9973
  while (r.length < Math.min(n, pool)) {
    s = (s * 31 + 17) % 9973
    const k = s % pool
    if (usados.has(k)) {
      s++
      continue
    }
    usados.add(k)
    r.push({ ...base[k], id: `${base[k].id}-${r.length}` })
  }
  return r
}
