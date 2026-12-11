// Regras da Galáxia dos Campeões (sistema de elos).
// Leve de propósito: a Home importa daqui para desenhar o cartão da Galáxia.
import type { Conta } from '../../nucleo/dados'

export type EloId = 'madeira' | 'bronze' | 'prata' | 'ouro' | 'diamante' | 'prisma'

export type Elo = {
  id: EloId
  nome: string
  /** categoria mostrada abaixo do nome (ex.: "Viajante") */
  titulo: string
  /** piso da faixa (pontos em que o elo começa) */
  min: number
  /** meta da faixa (alvo da barra; ao atingir, libera o baú) */
  max: number
  /** arte do emblema (public/squad/…) */
  emblema: string
  /** fundo ilustrado do elo */
  fundo: string
  /** cor do cartão do elo (também o "degrau") */
  cor: string
  /** texto escuro sobre o cartão (Ouro) */
  textoEscuro?: boolean
  /** tamanho do emblema no cartão grande e no modal (px) */
  tam: number
  tamModal: number
}

const g = (n: string) => `galaxia-dos-campeoes/${n}`

/** as 6 faixas do Figma: Madeira → Prisma Estelar */
export const ELOS: Elo[] = [
  { id: 'madeira', nome: 'Madeira', titulo: 'Viajante', min: 0, max: 50_000, emblema: g('emblema-madeira'), fundo: g('fundo-elo-madeira'), cor: '#953D00', tam: 205, tamModal: 82 },
  { id: 'bronze', nome: 'Bronze', titulo: 'Navegador', min: 50_000, max: 200_000, emblema: g('emblema-bronze'), fundo: g('fundo-elo-bronze'), cor: '#E46F00', tam: 225, tamModal: 90 },
  { id: 'prata', nome: 'Prata', titulo: 'Cartógrafo', min: 200_000, max: 400_000, emblema: g('emblema-prata'), fundo: g('fundo-elo-prata'), cor: '#666666', tam: 255, tamModal: 102 },
  { id: 'ouro', nome: 'Ouro', titulo: 'Desbravador', min: 400_000, max: 700_000, emblema: g('emblema-ouro'), fundo: g('fundo-elo-ouro'), cor: '#E3B226', textoEscuro: true, tam: 265, tamModal: 106 },
  { id: 'diamante', nome: 'Diamante', titulo: 'Mestre Estelar', min: 700_000, max: 1_000_000, emblema: g('emblema-diamante'), fundo: g('fundo-elo-diamante'), cor: '#147AF3', tam: 283, tamModal: 113 },
  { id: 'prisma', nome: 'Prisma Estelar', titulo: 'Lenda Cósmica', min: 1_000_000, max: 1_500_000, emblema: g('emblema-prisma-estelar'), fundo: g('fundo-elo-prisma-estelar'), cor: '#7326D3', tam: 300, tamModal: 120 },
]

export type EloInfo = {
  elo: Elo
  indice: number
  /** preenchimento da barra relativo à faixa do elo: (pts − min) / (max − min), de 0 a 1 */
  progresso: number
  min: number
  max: number
  proximo: Elo | null
  /** meta do elo atingida (baú liberado ou já coletado) */
  concluido: boolean
  /** pontos que faltam para a meta (0 quando concluído) */
  faltam: number
}

/**
 * Elo de uma quantidade de pontos.
 * Faixas do Figma: Madeira 0–50.000, Bronze 50.001–200.000… Ao atingir a meta exata o elo fica "concluído".
 * `baus` (opcional) = baús já coletados: o elo só sobe depois de abrir o baú, um elo por baú.
 */
export function eloDe(pts: number, baus = Infinity): EloInfo {
  // faixas já completas pelos pontos; o elo exibido não passa dos baús coletados
  const completas = ELOS.filter((e) => pts >= e.max).length
  const i = Math.max(0, Math.min(completas, baus, ELOS.length - 1))
  const elo = ELOS[i]
  const progresso = Math.max(0, Math.min(1, (pts - elo.min) / (elo.max - elo.min)))
  return {
    elo,
    indice: i,
    progresso,
    min: elo.min,
    max: elo.max,
    proximo: ELOS[i + 1] ?? null,
    concluido: pts >= elo.max,
    faltam: Math.max(0, elo.max - pts),
  }
}

/** estado próprio do módulo guardado em c.mods.galaxia */
export type EstadoGalaxia = {
  /** baús já abertos e coletados (0 a 6). O elo exibido nunca passa disso. */
  baus: number
  /** recompensas recebidas (vão para o perfil) */
  recompensas: string[]
}
export const GALAXIA_INICIAL: EstadoGalaxia = { baus: 0, recompensas: [] }

/** baús já coletados na conta */
export const bausDe = (c: Conta) => ((c.mods.galaxia as EstadoGalaxia | undefined)?.baus ?? 0)

/** elo exibido para o explorador (pontos do elo + baús coletados). Use este na Home. */
export const eloAtual = (c: Conta) => eloDe(c.elo.pts, bausDe(c))

/** há elo concluído cujo baú ainda não foi aberto */
export function bauPendente(c: Conta): boolean {
  const baus = bausDe(c)
  const e = eloDe(c.elo.pts, baus)
  return e.concluido && baus <= e.indice
}

/** jornada inteira concluída: baú do Prisma Estelar coletado */
export const jornadaConcluida = (c: Conta) => bausDe(c) >= ELOS.length

/** pontos de exemplo do Figma por estado (para atalhos e modo demonstração) */
export const PONTOS_EXEMPLO: Record<EloId, { inicial: number; meio: number; concluido: number }> = {
  madeira: { inicial: 0, meio: 25_000, concluido: 52_000 },
  bronze: { inicial: 50_001, meio: 125_000, concluido: 200_000 },
  prata: { inicial: 200_001, meio: 300_000, concluido: 400_000 },
  ouro: { inicial: 400_001, meio: 550_000, concluido: 700_000 },
  diamante: { inicial: 700_001, meio: 850_000, concluido: 1_000_000 },
  prisma: { inicial: 1_000_001, meio: 1_250_000, concluido: 1_500_000 },
}
