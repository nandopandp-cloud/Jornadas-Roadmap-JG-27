// Dados do Perfil: itens do editor de avatar (Figma + Lojinha + eventos + cenários da coleção) e estado do módulo.
// Cada item pertence a uma nação (ou a 'todas'): o editor só mostra os da nação do explorador (c.usuario.nacao).
// Fonte principal: pasta do Drive "Assets por nação" (public/squad/drive): 12 personagens, 4 Yunaras e os efeitos de cada
// nação, mais os cenários (Conquistas › Cenários). Plataforma = Perfil › Componentes › Plataforma; Planeta = Batalhas ›
// Background=<nação>; Base da Nação = Onboarding › Bases. Trajes, pets coloridos e fundos da Lojinha seguem da Natuur.
import { ITEM as ITEM_LOJA, RESGATES_BASE, type Resgate } from '../../../lojinha/data'
import type { Conta } from '../../nucleo/dados'
import { cenariosConquistados, nacaoDoCenario } from '../conquistas/dados'

export type Raridade = 'comum' | 'raro' | 'lendario' | 'especial'
export type AbaAvatar = 'personagem' | 'pets' | 'efeitos' | 'fundo'
export type Nacao = 'natuur' | 'astra' | 'yugen'

export type ItemAvatar = {
  id: string
  nome: string
  aba: AbaAvatar
  raridade: Raridade
  /** nação dona da arte ('todas' = neutro: eventos, arena, cenários da coleção) */
  nacao: Nacao | 'todas'
  /** arte da camada (public/squad/… ou ./loja/…) */
  arte?: string
  /** filtro CSS (variações de cor da Lojinha) */
  filtro?: string
  /** bloqueado no Figma (sem forma de desbloquear no protótipo) */
  bloqueado?: boolean
  /** id do item na Lojinha: desbloqueia quando for resgatado lá */
  loja?: string
  /** já vem liberado mesmo tendo par na Lojinha */
  livre?: boolean
  /** item de evento (Armadura Olímpica) */
  evento?: 'olimpiadas' | 'liga'
  /** valor gravado em c.usuario.avatar (personagens; sem ele, vale a própria arte) */
  avatar?: string
  /** outros valores de c.usuario.avatar que representam este personagem (ex.: o do onboarding) */
  iguais?: string[]
  /** fundo/cenário em paisagem (enquadra diferente) */
  paisagem?: boolean
}

const P = (n: string) => `perfil/${n}`

/* ---------------- Personagem: Drive › Assets por nação › <Nação> › Avatares default ---------------- */
const D = (n: string) => `drive/${n}`
const NOME_VAR: Record<string, string> = {
  comum: 'Comum', camuflado: 'Camuflado', guerreiro: 'Guerreiro', magia: 'Magia', masmorra: 'Masmorra', pixel: 'Pixel', explorador: 'Explorador',
  safari: 'Safári', sandboard: 'Sandboard', ferramentas: 'Ferramentas', surfista: 'Surfista', dunas: 'Dunas', tigre: 'Tigre', lua: 'Lua',
}
const CATEGORIA: Record<string, { nome: string; raridade: Raridade }> = {
  armadura: { nome: 'Armadura', raridade: 'comum' },
  pijama: { nome: 'Pijama', raridade: 'raro' },
  ferias: { nome: 'Férias', raridade: 'lendario' },
  fantasia: { nome: 'Fantasia', raridade: 'especial' },
}
/** variações de cada nação (arquivos <nação>-<categoria>-<variação>) */
const VARIACOES: Record<Nacao, string[]> = {
  natuur: ['armadura-comum', 'armadura-camuflado', 'armadura-guerreiro', 'pijama-comum', 'pijama-lua', 'pijama-tigre', 'ferias-explorador', 'ferias-safari', 'ferias-ferramentas', 'fantasia-magia', 'fantasia-masmorra', 'fantasia-pixel'],
  astra: ['armadura-comum', 'armadura-camuflado', 'armadura-guerreiro', 'pijama-comum', 'pijama-dunas', 'pijama-tigre', 'ferias-explorador', 'ferias-safari', 'ferias-sandboard', 'fantasia-magia', 'fantasia-masmorra', 'fantasia-pixel'],
  yugen: ['armadura-comum', 'armadura-camuflado', 'armadura-guerreiro', 'pijama-comum', 'pijama-lua', 'pijama-tigre', 'ferias-explorador', 'ferias-safari', 'ferias-surfista', 'fantasia-magia', 'fantasia-masmorra', 'fantasia-pixel'],
}
/** a Armadura Comum é o explorador padrão da nação (o mesmo do onboarding): mantém o id e o valor gravado de antes */
const PADRAO: Record<Nacao, Pick<ItemAvatar, 'id' | 'avatar' | 'iguais'>> = {
  natuur: { id: 'explorador', avatar: 'comum/avatar-explorador-padrao', iguais: ['comum/explorador-natuur'] },
  astra: { id: 'explorador-astra', avatar: 'comum/explorador-astra' },
  yugen: { id: 'explorador-yugen', avatar: 'comum/explorador-yugen' },
}
const PERSONAGENS_DRIVE: ItemAvatar[] = (Object.keys(VARIACOES) as Nacao[]).flatMap((n) =>
  VARIACOES[n].map((v): ItemAvatar => {
    const [cat, varia] = v.split('-')
    const base: ItemAvatar = { id: `${n}-${v}`, nome: `${CATEGORIA[cat].nome} ${NOME_VAR[varia] ?? varia}`, aba: 'personagem', nacao: n, raridade: CATEGORIA[cat].raridade, arte: D(`avatares/${n}-${v}`) }
    if (v === 'armadura-comum') return { ...base, ...PADRAO[n], nome: 'Explorador' }
    // os especiais (Fantasia) chegam por eventos: bloqueados no protótipo
    return cat === 'fantasia' ? { ...base, bloqueado: true } : base
  }),
)

/** trajes da Lojinha oferecidos no editor (os demais aparecem quando resgatados) */
const TRAJES_LOJA = ['traje-galactico', 'traje-cosmico', 'traje-minerador', 'traje-solar', 'traje-nebulosa', 'traje-tech']
const rarLoja = (r: string): Raridade => (r === 'comum' ? 'comum' : r === 'raro' ? 'raro' : 'lendario')
const skinLoja = (id: string): ItemAvatar => {
  const i = ITEM_LOJA[id]
  return { id: `loja-${id}`, nome: i.nome, aba: 'personagem', nacao: nacaoItemLoja(i), raridade: rarLoja(i.raridade), arte: i.img, filtro: i.filtro, loja: id }
}
/** Lojinha: trajes (de capuz), pets e cenários são artes da Natuur; o resto (cards, personalização, recompensas) é neutro.
 * A vitrine da Lojinha mostra tudo para todas as nações; no editor, item de outra nação só aparece depois de resgatado. */
export function nacaoItemLoja(i: { cat: string }): Nacao | 'todas' {
  return i.cat === 'avatares' || i.cat === 'pets' || i.cat === 'backgrounds' ? 'natuur' : 'todas'
}

export const SKIN_OLIMPICA: ItemAvatar = { id: 'olimpica', nome: 'Armadura Olímpica', aba: 'personagem', nacao: 'todas', raridade: 'especial', arte: 'olimpiadas/traje-dourado', evento: 'olimpiadas' }

/** prêmios dos baús da Liga das Estrelas / Galáxia (c.mods.liga|galaxia.recompensas): só entram no editor depois de ganhos */
// o traje de Halloween tem capuz e luvas/botas da Natuur; o fundo é neutro
const SKIN_HALLOWEEN: ItemAvatar = { id: 'halloween', nome: 'Traje de Halloween', aba: 'personagem', nacao: 'natuur', raridade: 'especial', arte: 'liga-das-estrelas/traje-halloween', evento: 'liga' }
const FUNDO_HALLOWEEN: ItemAvatar = { id: 'fundo-halloween', nome: 'Fundo Halloween', aba: 'fundo', nacao: 'todas', raridade: 'especial', arte: 'liga-das-estrelas/fundo-halloween', evento: 'liga', paisagem: true }
export function recompensasBau(c: Conta): Set<string> {
  const de = (m: string) => ((c.mods[m] as { recompensas?: string[] } | undefined)?.recompensas ?? [])
  return new Set([...de('liga'), ...de('galaxia')])
}

/* ---------------- Pets, efeitos, fundos ---------------- */
/** Yunaras: Drive › <Nação> › Yunaras default (a Natuur mantém os pets da Lojinha com as variações de cor) */
const NOME_YUNARA: Record<string, string> = {
  arave: 'Aravé', sivaru: 'Sivaru', talo: 'Talo', 'hanari-cacto': 'Hanari Cacto', hanari: 'Hanari', zela: 'Zela', nori: 'Nori',
  'bip-azul-e-branco': 'Bip Azul e Branco', 'hanari-vitoria-regia': 'Hanari Vitória-Régia',
}
const YUNARAS: Record<Nacao, string[]> = { natuur: ['hanari', 'zela', 'sivaru', 'arave'], astra: ['talo', 'sivaru', 'hanari-cacto', 'arave'], yugen: ['nori', 'zela', 'bip-azul-e-branco', 'hanari-vitoria-regia'] }
const RAR_YUNARA: Raridade[] = ['comum', 'comum', 'raro', 'lendario']
const yunara = (n: Nacao, y: string, k: number, extra: Partial<ItemAvatar> = {}): ItemAvatar => ({ id: `${n}-${y}`, nome: NOME_YUNARA[y] ?? y, aba: 'pets', nacao: n, raridade: RAR_YUNARA[k], arte: D(`yunaras/${n}-${y}`), ...extra })
const PETS: ItemAvatar[] = [
  { id: 'nenhum-pet', nome: 'Nenhum', aba: 'pets', nacao: 'todas', raridade: 'comum' },
  // Natuur: Sivaru e Aravé continuam ligados à Lojinha (já vêm liberados)
  yunara('natuur', 'hanari', 0),
  yunara('natuur', 'zela', 1),
  yunara('natuur', 'sivaru', 2, { id: 'raposa-sivaru', loja: 'pet-raposa', livre: true }),
  yunara('natuur', 'arave', 3, { id: 'passaro-arave', loja: 'pet-passaro', livre: true }),
  { id: 'abelhoninha', nome: 'Abelhoninha', aba: 'pets', nacao: 'natuur', raridade: 'comum', arte: P('pet-abelhoninha') },
  { id: 'raposa-glacial', nome: 'Sivaru Glacial', aba: 'pets', nacao: 'natuur', raridade: 'raro', arte: D('yunaras/natuur-sivaru'), filtro: ITEM_LOJA['pet-raposa-glacial']?.filtro, loja: 'pet-raposa-glacial' },
  { id: 'passaro-solar', nome: 'Aravé Solar', aba: 'pets', nacao: 'natuur', raridade: 'raro', arte: D('yunaras/natuur-arave'), filtro: ITEM_LOJA['pet-passaro-solar']?.filtro, loja: 'pet-passaro-solar' },
  { id: 'raposa-lunar', nome: 'Sivaru Lunar', aba: 'pets', nacao: 'natuur', raridade: 'comum', arte: D('yunaras/natuur-sivaru'), filtro: ITEM_LOJA['pet-raposa-lunar']?.filtro, loja: 'pet-raposa-lunar' },
  ...(['astra', 'yugen'] as const).flatMap((n) => YUNARAS[n].map((y, k) => yunara(n, y, k))),
]
/** efeitos: Drive › <Nação> › Efeitos de background (camadas 16:9 por cima do fundo) */
const EFEITOS_NACAO: Record<Nacao, [string, string][]> = {
  natuur: [['folhas', 'Folhas ao vento'], ['polen', 'Pólen'], ['brisa-verde', 'Brisa Verde'], ['dentes-de-leao', 'Dentes-de-leão'], ['esporos-e-samambaias', 'Esporos e Samambaias'], ['flor-de-cerejeira', 'Flor de Cerejeira']],
  astra: [['estrelas-douradas', 'Estrelas Douradas'], ['areia-e-rochas', 'Areia e Rochas'], ['cristais-minerais', 'Cristais Minerais'], ['folhas-de-outono', 'Folhas de Outono']],
  yugen: [['pixels-de-energia', 'Pixels de Energia'], ['aneis-tecnologicos', 'Anéis Tecnológicos'], ['cristais', 'Cristais'], ['fragmentos', 'Fragmentos']],
}
const RAR_EFEITO: Raridade[] = ['comum', 'raro', 'raro', 'lendario', 'lendario', 'especial']
const EFEITOS: ItemAvatar[] = [
  { id: 'nenhum-efeito', nome: 'Nenhum', aba: 'efeitos', nacao: 'todas', raridade: 'comum' },
  ...(Object.keys(EFEITOS_NACAO) as Nacao[]).flatMap((n) =>
    EFEITOS_NACAO[n].map(([e, nome], k): ItemAvatar => ({
      // Folhas e Pólen da Natuur mantêm os ids de antes (seleções salvas)
      id: n === 'natuur' && e === 'folhas' ? 'folhas' : n === 'natuur' && e === 'polen' ? 'polem' : `${n}-${e}`,
      nome,
      aba: 'efeitos',
      nacao: n,
      raridade: RAR_EFEITO[k],
      arte: D(`efeitos/${n}-${e}`),
    })),
  ),
]
const FUNDOS_FIGMA: ItemAvatar[] = [
  { id: 'planeta-natuur', nome: 'Planeta Natuur', aba: 'fundo', nacao: 'natuur', raridade: 'comum', arte: P('fundo-planeta-natuur') },
  { id: 'base-da-nacao', nome: 'Base da Nação', aba: 'fundo', nacao: 'natuur', raridade: 'raro', arte: P('fundo-base-da-nacao'), loja: 'bg-base-nacao', livre: true, paisagem: true },
  { id: 'arena', nome: 'Arena', aba: 'fundo', nacao: 'todas', raridade: 'raro', arte: P('fundo-arena') },
]
/** Astra e Yugen: Planeta (Batalhas › Background=<nação>) e Base da Nação (Onboarding › Bases) */
const FUNDOS_NACAO: ItemAvatar[] = [
  ...(['natuur', 'astra', 'yugen'] as const).map((n): ItemAvatar => ({ id: `espaco-${n}`, nome: `Espaço ${n[0].toUpperCase()}${n.slice(1)}`, aba: 'fundo', nacao: n, raridade: 'comum', arte: D(`cenarios/nacoes/espaco-${n}`), paisagem: true })),
  { id: 'planeta-astra', nome: 'Planeta Astra', aba: 'fundo', nacao: 'astra', raridade: 'comum', arte: 'batalhas/fundo-deserto-astra', paisagem: true },
  { id: 'base-astra', nome: 'Base da Nação', aba: 'fundo', nacao: 'astra', raridade: 'raro', arte: 'onboarding/base-astra', paisagem: true },
  { id: 'planeta-yugen', nome: 'Planeta Yugen', aba: 'fundo', nacao: 'yugen', raridade: 'comum', arte: 'batalhas/fundo-cidade-yugen', paisagem: true },
  { id: 'base-yugen', nome: 'Base da Nação', aba: 'fundo', nacao: 'yugen', raridade: 'raro', arte: 'onboarding/base-yugen', paisagem: true },
]
const FUNDOS_LOJA = ['bg-floresta-lunar', 'bg-deserto-solar', 'bg-vale-neon', 'bg-oceano', 'bg-aurora']
const fundoLoja = (id: string): ItemAvatar => {
  const i = ITEM_LOJA[id]
  return { id: `loja-${id}`, nome: i.nome, aba: 'fundo', nacao: nacaoItemLoja(i), raridade: rarLoja(i.raridade), arte: P('fundo-base-da-nacao'), filtro: i.filtro, loja: id, paisagem: true }
}

/* ---------------- montagem do catálogo (depende da conta) ---------------- */
type Lojinha = { resgates?: Resgate[] }
/** ids da Lojinha resgatados e liberados (não cancelados nem em processamento) */
export function resgatadosLoja(c: Conta): Set<string> {
  const r = ((c.mods.lojinha as Lojinha | undefined)?.resgates ?? RESGATES_BASE) as (Resgate | string)[]
  return new Set(r.map((x) => (typeof x === 'string' ? x : x.status === 'cancelado' || x.status === 'processamento' ? '' : x.item)).filter(Boolean))
}

export const nacaoDe = (c: Conta): Nacao => c.usuario.nacao ?? 'natuur'

/** plataforma sob o avatar na pré-visualização (Perfil › Componentes › Plataforma, Ambiente=<nação>) */
export const PLATAFORMA: Record<Nacao, string> = { natuur: P('avatar-plataforma'), astra: P('plataforma-astra'), yugen: P('plataforma-yugen') }

/** catálogo do explorador: só itens da nação dele + neutros */
export function catalogo(c: Conta): ItemAvatar[] {
  const n = nacaoDe(c)
  const loja = resgatadosLoja(c)
  return catalogoCompleto(c).filter((it) => it.nacao === 'todas' || it.nacao === n || (!!it.loja && loja.has(it.loja)))
}

function catalogoCompleto(c: Conta): ItemAvatar[] {
  const loja = resgatadosLoja(c)
  const trajes = [...TRAJES_LOJA, ...[...loja].filter((id) => ITEM_LOJA[id]?.cat === 'avatares' && !TRAJES_LOJA.includes(id))]
  const bau = recompensasBau(c)
  const personagens = [...PERSONAGENS_DRIVE, ...trajes.filter((id) => ITEM_LOJA[id]).map(skinLoja), SKIN_OLIMPICA, ...(bau.has('traje-halloween') ? [SKIN_HALLOWEEN] : [])]
  const fundosLoja = [...FUNDOS_LOJA, ...[...loja].filter((id) => ITEM_LOJA[id]?.cat === 'backgrounds' && id !== 'bg-base-nacao' && !FUNDOS_LOJA.includes(id))]
  // Espaço da nação já entra em FUNDOS_NACAO
  const cenarios: ItemAvatar[] = cenariosConquistados()
    .filter((x) => !x.id.startsWith('espaco-') || x.id === 'espaco-cosmico')
    .map((x) => ({ id: `cenario-${x.id}`, nome: x.nome, aba: 'fundo', nacao: nacaoDoCenario(x.id) ?? 'todas', raridade: 'especial', arte: x.arte, paisagem: true }))
  return [
    ...personagens,
    ...PETS,
    ...EFEITOS,
    ...FUNDOS_FIGMA,
    ...FUNDOS_NACAO,
    ...fundosLoja.filter((id) => ITEM_LOJA[id]).map(fundoLoja),
    ...(bau.has('fundo-halloween') ? [FUNDO_HALLOWEEN] : []),
    ...cenarios,
  ]
}

/** a Armadura Olímpica chega quando a Olimpíada termina (o módulo Olimpíadas grava trajeResgatado e a conquista) */
export function olimpicaResgatada(c: Conta): boolean {
  const olimp = (c.mods.olimpiadas ?? {}) as { trajeResgatado?: boolean }
  return c.olimpiadas.encerrou || !!olimp.trajeResgatado || c.conquistas.includes('armadura-olimpica')
}

/** situação de um item para o explorador */
export function liberado(it: ItemAvatar, c: Conta, loja = resgatadosLoja(c)): boolean {
  if (it.bloqueado) return false
  if (it.evento === 'olimpiadas') return olimpicaResgatada(c)
  if (it.loja && !it.livre) return loja.has(it.loja)
  return true
}

/* ---------------- seleção ---------------- */
export type Selecao = { personagem: string; pets: string; efeitos: string; fundo: string }
export const SELECAO_INICIAL: Selecao = { personagem: 'explorador', pets: 'raposa-sivaru', efeitos: 'folhas', fundo: 'base-da-nacao' }
/** visual inicial de cada nação (Yunara, efeito e fundo do Drive) */
export const SELECAO_NACAO: Record<Nacao, Selecao> = {
  natuur: SELECAO_INICIAL,
  astra: { personagem: 'explorador-astra', pets: 'astra-talo', efeitos: 'astra-estrelas-douradas', fundo: 'espaco-astra' },
  yugen: { personagem: 'explorador-yugen', pets: 'yugen-nori', efeitos: 'yugen-pixels-de-energia', fundo: 'espaco-yugen' },
}

/** estado do módulo (c.mods.perfil) */
export type EstadoPerfil = {
  /** seleção salva do avatar */
  avatar: Selecao
  /** medalhas na vitrine (máx. 2, ids das conquistas) */
  medalhas: string[]
  /** itens já anunciados no modal "Novos itens" */
  anunciados: string[]
  /** itens novos que o explorador já experimentou (some o selo "Novo!") */
  experimentados: string[]
  /** banner de campanha da Liga fechado */
  bannerFechado: boolean
}
export const PERFIL_INICIAL: EstadoPerfil = {
  avatar: SELECAO_INICIAL,
  medalhas: [],
  anunciados: [],
  experimentados: [],
  bannerFechado: false,
}

/** itens liberados que ainda não estavam no início (resgates novos da Lojinha e prêmios de evento) */
export function itensNovos(c: Conta): ItemAvatar[] {
  const base = new Set(RESGATES_BASE.map((r) => r.item))
  const loja = resgatadosLoja(c)
  return catalogo(c).filter((it) => ((it.evento && liberado(it, c, loja)) || (it.loja && !it.livre && !base.has(it.loja) && loja.has(it.loja))))
}

export const ABAS_AVATAR: { id: AbaAvatar; rot: string; titulo: string }[] = [
  { id: 'personagem', rot: 'Personagem', titulo: 'Personagem' },
  { id: 'pets', rot: 'Pets', titulo: 'Pets (Yunaras)' },
  { id: 'efeitos', rot: 'Efeitos', titulo: 'Efeitos de Background' },
  { id: 'fundo', rot: 'Fundo', titulo: 'Background' },
]
export const RARIDADES: { id: 'todos' | Raridade; rot: string }[] = [
  { id: 'todos', rot: 'Todos' },
  { id: 'comum', rot: 'Comum' },
  { id: 'raro', rot: 'Raro' },
  { id: 'lendario', rot: 'Lendário' },
  { id: 'especial', rot: 'Especiais' },
]

/** valor que vai para c.usuario.avatar (topo da casca) */
export const avatarDe = (it: ItemAvatar) => it.avatar ?? it.arte ?? ''

/** monta as camadas (arte + filtro) de uma seleção */
export function camadas(sel: Selecao, cat: ItemAvatar[]) {
  const ach = (id: string) => cat.find((x) => x.id === id)
  return {
    avatar: ach(sel.personagem) ?? cat.find((x) => x.aba === 'personagem') ?? PERSONAGENS_DRIVE[0],
    pet: ach(sel.pets),
    efeito: ach(sel.efeitos),
    fundo: ach(sel.fundo) ?? cat.find((x) => x.aba === 'fundo' && x.arte) ?? FUNDOS_FIGMA[1],
  }
}

/** descobre a seleção a partir do avatar gravado na conta (ex.: traje equipado pela Lojinha) */
export function selecaoDaConta(c: Conta, salvaBruta: Selecao, cat: ItemAvatar[]): Selecao {
  // itens de outra nação (ex.: trocou de nação) voltam para o visual inicial da nação atual
  const ini = SELECAO_NACAO[nacaoDe(c)]
  // o padrão da Natuur só vale para a Natuur (os itens dela resgatados na Lojinha continuam no catálogo das outras nações)
  const padraoNatuur = (id: string, k: keyof Selecao) => nacaoDe(c) !== 'natuur' && SELECAO_INICIAL[k] === id
  const tem = (id: string, aba: AbaAvatar, k: keyof Selecao) => !padraoNatuur(id, k) && cat.some((x) => x.id === id && x.aba === aba)
  const salva: Selecao = {
    personagem: tem(salvaBruta.personagem, 'personagem', 'personagem') ? salvaBruta.personagem : ini.personagem,
    pets: tem(salvaBruta.pets, 'pets', 'pets') ? salvaBruta.pets : ini.pets,
    efeitos: tem(salvaBruta.efeitos, 'efeitos', 'efeitos') ? salvaBruta.efeitos : ini.efeitos,
    fundo: tem(salvaBruta.fundo, 'fundo', 'fundo') ? salvaBruta.fundo : ini.fundo,
  }
  const atual = c.usuario.avatar
  const eh = (x: ItemAvatar) => avatarDe(x) === atual || x.arte === atual || !!x.iguais?.includes(atual)
  const sp = cat.find((x) => x.id === salva.personagem)
  if (!atual || (sp && eh(sp))) return salva
  const achada = cat.find((x) => x.aba === 'personagem' && eh(x))
  return achada ? { ...salva, personagem: achada.id } : salva
}
