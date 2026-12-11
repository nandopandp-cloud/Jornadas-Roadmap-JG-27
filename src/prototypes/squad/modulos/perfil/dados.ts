// Dados do Perfil: itens do editor de avatar (Figma + Lojinha + eventos + cenários da coleção) e estado do módulo.
import { ITEM as ITEM_LOJA, RESGATES_BASE, type Resgate } from '../../../lojinha/data'
import type { Conta } from '../../nucleo/dados'
import { cenariosConquistados } from '../conquistas/dados'

export type Raridade = 'comum' | 'raro' | 'lendario' | 'especial'
export type AbaAvatar = 'personagem' | 'aparencia' | 'pets' | 'efeitos' | 'fundo'

export type ItemAvatar = {
  id: string
  nome: string
  aba: AbaAvatar
  raridade: Raridade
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
  /** só para aparências: skin a que pertencem */
  skin?: string
  /** valor gravado em c.usuario.avatar (só aparências) */
  avatar?: string
  /** fundo/cenário em paisagem (enquadra diferente) */
  paisagem?: boolean
}

const P = (n: string) => `perfil/${n}`

/* ---------------- Personagem (skins) ---------------- */
const SKINS_FIGMA: ItemAvatar[] = [
  { id: 'comum', nome: 'Comum', aba: 'personagem', raridade: 'comum', arte: P('avatar-explorador') },
  { id: 'pijamas', nome: 'Pijamas', aba: 'personagem', raridade: 'raro', arte: P('avatar-pijama') },
  { id: 'ferias', nome: 'Férias', aba: 'personagem', raridade: 'lendario', arte: P('avatar-ferias'), bloqueado: true },
]
/** trajes da Lojinha oferecidos no editor (os demais aparecem quando resgatados) */
const TRAJES_LOJA = ['traje-galactico', 'traje-cosmico', 'traje-minerador', 'traje-solar', 'traje-nebulosa', 'traje-tech']
const rarLoja = (r: string): Raridade => (r === 'comum' ? 'comum' : r === 'raro' ? 'raro' : 'lendario')
const skinLoja = (id: string): ItemAvatar => {
  const i = ITEM_LOJA[id]
  return { id: `loja-${id}`, nome: i.nome, aba: 'personagem', raridade: rarLoja(i.raridade), arte: i.img, filtro: i.filtro, loja: id }
}
export const SKIN_OLIMPICA: ItemAvatar = { id: 'olimpica', nome: 'Armadura Olímpica', aba: 'personagem', raridade: 'especial', arte: 'olimpiadas/traje-dourado', evento: 'olimpiadas' }

/** prêmios dos baús da Liga das Estrelas / Galáxia (c.mods.liga|galaxia.recompensas): só entram no editor depois de ganhos */
const SKIN_HALLOWEEN: ItemAvatar = { id: 'halloween', nome: 'Traje de Halloween', aba: 'personagem', raridade: 'especial', arte: 'liga-das-estrelas/traje-halloween', evento: 'liga' }
const FUNDO_HALLOWEEN: ItemAvatar = { id: 'fundo-halloween', nome: 'Fundo Halloween', aba: 'fundo', raridade: 'especial', arte: 'liga-das-estrelas/fundo-halloween', evento: 'liga', paisagem: true }
export function recompensasBau(c: Conta): Set<string> {
  const de = (m: string) => ((c.mods[m] as { recompensas?: string[] } | undefined)?.recompensas ?? [])
  return new Set([...de('liga'), ...de('galaxia')])
}

/* ---------------- Aparência (variações por skin) ---------------- */
const APARENCIAS_FIGMA: ItemAvatar[] = [
  { id: 'explorador', skin: 'comum', nome: 'Explorador', aba: 'aparencia', raridade: 'comum', arte: P('avatar-explorador'), avatar: 'comum/avatar-explorador-padrao' },
  { id: 'cacador', skin: 'comum', nome: 'Caçador', aba: 'aparencia', raridade: 'comum', arte: P('avatar-cacador'), avatar: P('avatar-cacador') },
  { id: 'camuflado', skin: 'comum', nome: 'Camuflado', aba: 'aparencia', raridade: 'comum', arte: P('avatar-camuflado'), avatar: P('avatar-camuflado') },
  { id: 'pijama-lua', skin: 'pijamas', nome: 'Lua', aba: 'aparencia', raridade: 'raro', arte: P('avatar-pijama-lua'), avatar: P('avatar-pijama-lua') },
  { id: 'pijama-comum', skin: 'pijamas', nome: 'Comum', aba: 'aparencia', raridade: 'raro', arte: P('avatar-pijama'), avatar: P('avatar-pijama') },
  { id: 'pijama-tigre', skin: 'pijamas', nome: 'Tigre', aba: 'aparencia', raridade: 'raro', arte: P('avatar-pijama'), filtro: 'hue-rotate(-75deg) saturate(1.5)', avatar: P('avatar-pijama') },
  { id: 'ferias-explorador', skin: 'ferias', nome: 'Explorador', aba: 'aparencia', raridade: 'lendario', arte: P('avatar-ferias'), avatar: P('avatar-ferias') },
  { id: 'ferias-safari', skin: 'ferias', nome: 'Safári', aba: 'aparencia', raridade: 'lendario', arte: P('avatar-ferias-safari'), avatar: P('avatar-ferias-safari') },
  { id: 'ferias-ferramentas', skin: 'ferias', nome: 'Ferramentas', aba: 'aparencia', raridade: 'lendario', arte: P('avatar-ferias'), filtro: 'hue-rotate(160deg)', avatar: P('avatar-ferias') },
]
/** a skin de um item único (Lojinha/evento) tem uma aparência "Padrão" */
const aparenciaUnica = (s: ItemAvatar): ItemAvatar => ({ id: `${s.id}-padrao`, skin: s.id, nome: 'Padrão', aba: 'aparencia', raridade: s.raridade, arte: s.arte, filtro: s.filtro, avatar: s.arte })

/* ---------------- Pets, efeitos, fundos ---------------- */
const PETS: ItemAvatar[] = [
  { id: 'nenhum-pet', nome: 'Nenhum', aba: 'pets', raridade: 'comum' },
  { id: 'abelhoninha', nome: 'Abelhoninha', aba: 'pets', raridade: 'comum', arte: P('pet-abelhoninha') },
  { id: 'raposa-sivaru', nome: 'Raposa Sivaru', aba: 'pets', raridade: 'raro', arte: P('pet-raposa-sivaru'), loja: 'pet-raposa', livre: true },
  { id: 'passaro-arave', nome: 'Pássaro Aravé', aba: 'pets', raridade: 'lendario', arte: P('pet-passaro-arave'), loja: 'pet-passaro', livre: true },
  { id: 'raposa-glacial', nome: 'Raposa Glacial', aba: 'pets', raridade: 'raro', arte: P('pet-raposa-sivaru'), filtro: ITEM_LOJA['pet-raposa-glacial']?.filtro, loja: 'pet-raposa-glacial' },
  { id: 'passaro-solar', nome: 'Pássaro Solar', aba: 'pets', raridade: 'raro', arte: P('pet-passaro-arave'), filtro: ITEM_LOJA['pet-passaro-solar']?.filtro, loja: 'pet-passaro-solar' },
  { id: 'raposa-lunar', nome: 'Raposa Lunar', aba: 'pets', raridade: 'comum', arte: P('pet-raposa-sivaru'), filtro: ITEM_LOJA['pet-raposa-lunar']?.filtro, loja: 'pet-raposa-lunar' },
]
const EFEITOS: ItemAvatar[] = [
  { id: 'nenhum-efeito', nome: 'Nenhum', aba: 'efeitos', raridade: 'comum' },
  { id: 'folhas', nome: 'Folhas ao vento', aba: 'efeitos', raridade: 'comum', arte: P('efeito-folhas-ao-vento') },
  { id: 'polem', nome: 'Pólem', aba: 'efeitos', raridade: 'raro', arte: P('efeito-polem') },
]
const FUNDOS_FIGMA: ItemAvatar[] = [
  { id: 'planeta-natuur', nome: 'Planeta Natuur', aba: 'fundo', raridade: 'comum', arte: P('fundo-planeta-natuur') },
  { id: 'base-da-nacao', nome: 'Base da Nação', aba: 'fundo', raridade: 'raro', arte: P('fundo-base-da-nacao'), loja: 'bg-base-nacao', livre: true, paisagem: true },
  { id: 'arena', nome: 'Arena', aba: 'fundo', raridade: 'raro', arte: P('fundo-arena') },
]
const FUNDOS_LOJA = ['bg-floresta-lunar', 'bg-deserto-solar', 'bg-vale-neon', 'bg-oceano', 'bg-aurora']
const fundoLoja = (id: string): ItemAvatar => {
  const i = ITEM_LOJA[id]
  return { id: `loja-${id}`, nome: i.nome, aba: 'fundo', raridade: rarLoja(i.raridade), arte: P('fundo-base-da-nacao'), filtro: i.filtro, loja: id, paisagem: true }
}

/* ---------------- montagem do catálogo (depende da conta) ---------------- */
type Lojinha = { resgates?: Resgate[] }
/** ids da Lojinha resgatados e liberados (não cancelados nem em processamento) */
export function resgatadosLoja(c: Conta): Set<string> {
  const r = ((c.mods.lojinha as Lojinha | undefined)?.resgates ?? RESGATES_BASE) as (Resgate | string)[]
  return new Set(r.map((x) => (typeof x === 'string' ? x : x.status === 'cancelado' || x.status === 'processamento' ? '' : x.item)).filter(Boolean))
}

export function catalogo(c: Conta): ItemAvatar[] {
  const loja = resgatadosLoja(c)
  const trajes = [...TRAJES_LOJA, ...[...loja].filter((id) => ITEM_LOJA[id]?.cat === 'avatares' && !TRAJES_LOJA.includes(id))]
  const bau = recompensasBau(c)
  const skins = [...SKINS_FIGMA, ...trajes.filter((id) => ITEM_LOJA[id]).map(skinLoja), SKIN_OLIMPICA, ...(bau.has('traje-halloween') ? [SKIN_HALLOWEEN] : [])]
  const fundosLoja = [...FUNDOS_LOJA, ...[...loja].filter((id) => ITEM_LOJA[id]?.cat === 'backgrounds' && id !== 'bg-base-nacao' && !FUNDOS_LOJA.includes(id))]
  const cenarios: ItemAvatar[] = cenariosConquistados().map((x) => ({ id: `cenario-${x.id}`, nome: x.nome, aba: 'fundo', raridade: 'especial', arte: x.arte, paisagem: true }))
  return [
    ...skins,
    ...APARENCIAS_FIGMA,
    ...skins.filter((s) => s.loja || s.evento).map(aparenciaUnica),
    ...PETS,
    ...EFEITOS,
    ...FUNDOS_FIGMA,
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
export type Selecao = { personagem: string; aparencia: string; pets: string; efeitos: string; fundo: string }
export const SELECAO_INICIAL: Selecao = { personagem: 'comum', aparencia: 'explorador', pets: 'raposa-sivaru', efeitos: 'folhas', fundo: 'base-da-nacao' }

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
  return catalogo(c).filter((it) => it.aba !== 'aparencia' && ((it.evento && liberado(it, c, loja)) || (it.loja && !it.livre && !base.has(it.loja) && loja.has(it.loja))))
}

export const ABAS_AVATAR: { id: AbaAvatar; rot: string; titulo: string }[] = [
  { id: 'personagem', rot: 'Personagem', titulo: 'Personagem' },
  { id: 'aparencia', rot: 'Aparência', titulo: 'Aparência' },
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

/** monta as camadas (arte + filtro) de uma seleção */
export function camadas(sel: Selecao, cat: ItemAvatar[]) {
  const ach = (id: string) => cat.find((x) => x.id === id)
  const ap = ach(sel.aparencia) ?? ach(`${sel.personagem}-padrao`) ?? APARENCIAS_FIGMA[0]
  return { avatar: ap, pet: ach(sel.pets), efeito: ach(sel.efeitos), fundo: ach(sel.fundo) ?? FUNDOS_FIGMA[1] }
}

/** aparências de uma skin */
export const aparenciasDe = (skin: string, cat: ItemAvatar[]) => cat.filter((x) => x.aba === 'aparencia' && x.skin === skin)

/** descobre a seleção a partir do avatar gravado na conta (ex.: traje equipado pela Lojinha) */
export function selecaoDaConta(c: Conta, salva: Selecao, cat: ItemAvatar[]): Selecao {
  const ap = cat.find((x) => x.id === salva.aparencia)
  const atual = c.usuario.avatar
  if (!atual || ap?.avatar === atual || (ap && ap.arte === atual)) return salva
  const achada = cat.find((x) => x.aba === 'aparencia' && (x.avatar === atual || x.arte === atual))
  return achada ? { ...salva, personagem: achada.skin!, aparencia: achada.id } : salva
}
