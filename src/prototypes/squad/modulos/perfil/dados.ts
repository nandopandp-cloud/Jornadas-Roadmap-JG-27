// Dados do Perfil: itens do editor de avatar (Figma + Lojinha + eventos + cenários da coleção) e estado do módulo.
// Cada item pertence a uma nação (ou a 'todas'): o editor só mostra os da nação do explorador (c.usuario.nacao).
// Fonte principal: pasta do Drive "Assets por nação" (public/squad/drive): 12 personagens, 4 Yunaras e os efeitos de cada
// nação, mais os cenários (Conquistas › Cenários). Plataforma = Perfil › Componentes › Plataforma; Planeta = Batalhas ›
// Background=<nação>; Base da Nação = Onboarding › Bases. A Lojinha da Squad vende estes mesmos itens (campo `loja`):
// resgatou lá, libera aqui. Os padrões de cada nação (e as armaduras) já vêm liberados.
import type { Resgate } from '../../../lojinha/data'
import type { Conta } from '../../nucleo/dados'
import { CENARIOS_LOJA, cenariosConquistados, nacaoDoCenario } from '../conquistas/dados'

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
  /** preço na Lojinha (pontos) */
  preco?: number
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
/** item vendido na Lojinha da Squad (id da Lojinha = drive-<id do editor>) */
const vende = (it: ItemAvatar, preco: number): ItemAvatar => ({ ...it, loja: `drive-${it.id}`, preco })
const PRECO_PERSONAGEM: Record<string, number> = { pijama: 50000, ferias: 100000 }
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
    if (cat === 'fantasia') return { ...base, bloqueado: true }
    // armaduras já vêm liberadas; pijamas e férias são vendidos na Lojinha
    if (cat === 'armadura') return base
    return vende(base, PRECO_PERSONAGEM[v.split('-')[0]] + (varia === 'explorador' ? 20000 : 0))
  }),
)

export const SKIN_OLIMPICA: ItemAvatar = { id: 'olimpica', nome: 'Armadura Olímpica', aba: 'personagem', nacao: 'todas', raridade: 'especial', arte: 'olimpiadas/traje-dourado', evento: 'olimpiadas' }

/** prêmios dos baús da Liga das Estrelas / Galáxia (c.mods.liga|galaxia.recompensas): só entram no editor depois de ganhos */
// prêmio coletado aparece em qualquer nação (o traje tem capuz e luvas/botas da Natuur)
const SKIN_HALLOWEEN: ItemAvatar = { id: 'halloween', nome: 'Traje de Halloween', aba: 'personagem', nacao: 'todas', raridade: 'especial', arte: 'liga-das-estrelas/traje-halloween', evento: 'liga' }
const FUNDO_HALLOWEEN: ItemAvatar = { id: 'fundo-halloween', nome: 'Fundo Halloween', aba: 'fundo', nacao: 'todas', raridade: 'especial', arte: 'liga-das-estrelas/fundo-halloween', evento: 'liga', paisagem: true }
/** o panorama da carta do Pacote Galáctico vira fundo do avatar */
const FUNDO_SYLVARIS: ItemAvatar = { id: 'fundo-sylvaris-prime', nome: 'Sylvaris Prime', aba: 'fundo', nacao: 'todas', raridade: 'especial', arte: 'liga-das-estrelas/panorama-sylvaris-prime', evento: 'liga', paisagem: true }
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
const PRECO_YUNARA = [30000, 35000, 60000, 95000]
/** a 1ª Yunara de cada nação é a padrão (liberada); as outras são vendidas na Lojinha */
const yunara = (n: Nacao, y: string, k: number, extra: Partial<ItemAvatar> = {}): ItemAvatar => {
  const it: ItemAvatar = { id: `${n}-${y}`, nome: NOME_YUNARA[y] ?? y, aba: 'pets', nacao: n, raridade: RAR_YUNARA[k], arte: D(`yunaras/${n}-${y}`), ...extra }
  return k === YUNARA_PADRAO[n] ? it : vende(it, PRECO_YUNARA[k])
}
/** Yunara padrão de cada nação (índice em YUNARAS) */
const YUNARA_PADRAO: Record<Nacao, number> = { natuur: 2, astra: 0, yugen: 0 }
const PETS: ItemAvatar[] = [
  { id: 'nenhum-pet', nome: 'Nenhum', aba: 'pets', nacao: 'todas', raridade: 'comum' },
  // Natuur: Sivaru (padrão) e Aravé mantêm os ids de antes (seleções salvas)
  yunara('natuur', 'hanari', 0),
  yunara('natuur', 'zela', 1),
  yunara('natuur', 'sivaru', 2, { id: 'raposa-sivaru' }),
  yunara('natuur', 'arave', 3, { id: 'passaro-arave' }),
  { id: 'abelhoninha', nome: 'Abelhoninha', aba: 'pets', nacao: 'natuur', raridade: 'comum', arte: P('pet-abelhoninha') },
  ...(['astra', 'yugen'] as const).flatMap((n) => YUNARAS[n].map((y, k) => yunara(n, y, k))),
]
/** efeitos: Drive › <Nação> › Efeitos de background (camadas 16:9 por cima do fundo) */
const EFEITOS_NACAO: Record<Nacao, [string, string][]> = {
  natuur: [['folhas', 'Folhas ao vento'], ['polen', 'Pólen'], ['brisa-verde', 'Brisa Verde'], ['dentes-de-leao', 'Dentes-de-leão'], ['esporos-e-samambaias', 'Esporos e Samambaias'], ['flor-de-cerejeira', 'Flor de Cerejeira']],
  astra: [['estrelas-douradas', 'Estrelas Douradas'], ['areia-e-rochas', 'Areia e Rochas'], ['cristais-minerais', 'Cristais Minerais'], ['folhas-de-outono', 'Folhas de Outono']],
  yugen: [['pixels-de-energia', 'Pixels de Energia'], ['aneis-tecnologicos', 'Anéis Tecnológicos'], ['cristais', 'Cristais'], ['fragmentos', 'Fragmentos']],
}
const RAR_EFEITO: Raridade[] = ['comum', 'raro', 'raro', 'lendario', 'lendario', 'especial']
/** o 1º efeito de cada nação é o padrão (liberado); os outros são vendidos na Lojinha */
const PRECO_EFEITO = [0, 40000, 45000, 80000, 85000, 90000]
const EFEITOS: ItemAvatar[] = [
  { id: 'nenhum-efeito', nome: 'Nenhum', aba: 'efeitos', nacao: 'todas', raridade: 'comum' },
  ...(Object.keys(EFEITOS_NACAO) as Nacao[]).flatMap((n) =>
    EFEITOS_NACAO[n].map(([e, nome], k): ItemAvatar => (k === 0 ? (x: ItemAvatar) => x : (x: ItemAvatar) => vende(x, PRECO_EFEITO[k]))({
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
  vende({ id: 'planeta-natuur', nome: 'Planeta Natuur', aba: 'fundo', nacao: 'natuur', raridade: 'comum', arte: P('fundo-planeta-natuur') }, 30000),
  { id: 'base-da-nacao', nome: 'Base da Nação', aba: 'fundo', nacao: 'natuur', raridade: 'raro', arte: P('fundo-base-da-nacao'), paisagem: true },
  { id: 'arena', nome: 'Arena', aba: 'fundo', nacao: 'todas', raridade: 'raro', arte: P('fundo-arena') },
]
/** Astra e Yugen: Planeta (Batalhas › Background=<nação>) e Base da Nação (Onboarding › Bases) */
const FUNDOS_NACAO: ItemAvatar[] = [
  ...(['natuur', 'astra', 'yugen'] as const).map((n): ItemAvatar => ({ id: `espaco-${n}`, nome: `Espaço ${n[0].toUpperCase()}${n.slice(1)}`, aba: 'fundo', nacao: n, raridade: 'comum', arte: D(`cenarios/nacoes/espaco-${n}`), paisagem: true })),
  vende({ id: 'planeta-astra', nome: 'Planeta Astra', aba: 'fundo', nacao: 'astra', raridade: 'comum', arte: 'batalhas/fundo-deserto-astra', paisagem: true }, 30000),
  { id: 'base-astra', nome: 'Base da Nação', aba: 'fundo', nacao: 'astra', raridade: 'raro', arte: 'onboarding/base-astra', paisagem: true },
  vende({ id: 'planeta-yugen', nome: 'Planeta Yugen', aba: 'fundo', nacao: 'yugen', raridade: 'comum', arte: 'batalhas/fundo-cidade-yugen', paisagem: true }, 30000),
  { id: 'base-yugen', nome: 'Base da Nação', aba: 'fundo', nacao: 'yugen', raridade: 'raro', arte: 'onboarding/base-yugen', paisagem: true },
]
/** cenários do Drive vendidos na Lojinha (Lugares e Reinos), para todas as nações */
const CENARIOS_A_VENDA: ItemAvatar[] = CENARIOS_LOJA.map((x) =>
  vende({ id: `cenario-${x.id}`, nome: x.nome, aba: 'fundo', nacao: 'todas', raridade: x.grupo === 'Reinos' ? 'lendario' : 'raro', arte: x.arte, paisagem: true }, x.grupo === 'Reinos' ? 85000 : 55000),
)

/* ---------------- montagem do catálogo (depende da conta) ---------------- */
type Lojinha = { resgates?: Resgate[] }
/** resgates de exemplo da conta (os mesmos que a Lojinha mostra em Meus Resgates): um cenário, a Yunara lendária e os cards */
export function resgatesIniciais(n: Nacao): Resgate[] {
  const lendaria = PETS.find((x) => x.nacao === n && x.raridade === 'lendario' && x.loja)!
  return [
    { id: 'r2', item: 'drive-cenario-campus', pontos: 55000, data: new Date(2026, 10, 1, 9, 17).getTime(), status: 'concluido' },
    { id: 'r3', item: 'cards-estelar', pontos: 25000, data: new Date(2026, 9, 28, 11, 3).getTime(), status: 'enviado', img: './loja/t-pacote.webp' },
    { id: 'r4', item: lendaria.loja!, pontos: lendaria.preco!, data: new Date(2026, 9, 27, 15, 26).getTime(), status: 'concluido' },
  ]
}
/** item da Lojinha resgatado antes (o pedido em processamento das telas de Histórico/Resgates) */
export const resgateEmProcessamento = (n: Nacao) => PERSONAGENS_DRIVE.find((x) => x.id === `${n}-ferias-explorador`)!
/** onde a Lojinha da Squad guarda o estado (um por nação: cada nação tem a sua vitrine) */
export const chaveLoja = (n: Nacao) => `lojinha-${n}`
/** ids da Lojinha resgatados e liberados (não cancelados nem em processamento) */
export function resgatadosLoja(c: Conta): Set<string> {
  const r = ((c.mods[chaveLoja(nacaoDe(c))] as Lojinha | undefined)?.resgates ?? resgatesIniciais(nacaoDe(c))) as (Resgate | string)[]
  return new Set(r.map((x) => (typeof x === 'string' ? x : x.status === 'cancelado' || x.status === 'processamento' ? '' : x.item)).filter(Boolean))
}

export const nacaoDe = (c: Conta): Nacao => c.usuario.nacao ?? 'natuur'

/** plataforma sob o avatar na pré-visualização (Perfil › Componentes › Plataforma, Ambiente=<nação>) */
export const PLATAFORMA: Record<Nacao, string> = { natuur: P('avatar-plataforma'), astra: P('plataforma-astra'), yugen: P('plataforma-yugen') }

/** catálogo do explorador: só itens da nação dele + neutros */
export function catalogo(c: Conta): ItemAvatar[] {
  const n = nacaoDe(c)
  return catalogoCompleto(c).filter((it) => it.nacao === 'todas' || it.nacao === n)
}

function catalogoCompleto(c: Conta): ItemAvatar[] {
  const bau = recompensasBau(c)
  const personagens = [...PERSONAGENS_DRIVE, SKIN_OLIMPICA, ...(bau.has('traje-halloween') ? [SKIN_HALLOWEEN] : [])]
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
    ...CENARIOS_A_VENDA,
    ...(bau.has('fundo-halloween') ? [FUNDO_HALLOWEEN] : []),
    ...(bau.has('carta-sylvaris-prime') ? [FUNDO_SYLVARIS] : []),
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
  const base = new Set(resgatesIniciais(nacaoDe(c)).map((r) => r.item))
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

/** tudo o que a Lojinha da Squad vende para uma nação (itens do editor com `loja`) */
export function vitrineLoja(n: Nacao): ItemAvatar[] {
  return [...PERSONAGENS_DRIVE, ...PETS, ...EFEITOS, ...FUNDOS_FIGMA, ...FUNDOS_NACAO, ...CENARIOS_A_VENDA].filter((it) => it.loja && (it.nacao === 'todas' || it.nacao === n))
}
/** item do editor pelo id da Lojinha */
export const itemDaLoja = (idLoja: string) => [...PERSONAGENS_DRIVE, ...PETS, ...EFEITOS, ...FUNDOS_FIGMA, ...FUNDOS_NACAO, ...CENARIOS_A_VENDA].find((it) => it.loja === idLoja)
