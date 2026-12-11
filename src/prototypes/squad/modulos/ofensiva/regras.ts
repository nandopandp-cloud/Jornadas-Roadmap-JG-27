// Regras da ofensiva (dias seguidos): metas, bloqueios, marcas do calendário e estados de exemplo do Figma.
import type { Conta } from '../../nucleo/dados'

export type Ofensiva = Conta['ofensiva']
/** faixa de dias antigos (contados em "dias atrás"): ini ≥ fim */
export type Trecho = { ini: number; fim: number; gelos?: number[] }
/** estado do módulo (c.mods.ofensiva) */
export type EstadoOfensiva = {
  /** dias (em "dias atrás") da ofensiva atual protegidos por bloqueio */
  gelos: number[]
  /** ofensivas anteriores, para o histórico e o recorde */
  passado: Trecho[]
}
export const OFENSIVA_INICIAL: EstadoOfensiva = { gelos: [], passado: [{ ini: 70, fim: 50 }] }

export type Marca = 'fogo' | 'gelo' | null

/** meta atual: 7 → 15 → 30 → depois a cada +30 dias */
export const metaDe = (n: number) => (n < 7 ? 7 : n < 15 ? 15 : n < 30 ? 30 : (Math.floor(n / 30) + 1) * 30)
/** n é exatamente uma meta batida (mostra "Novo desafio") */
export const ehMeta = (n: number) => n === 7 || n === 15 || (n >= 30 && n % 30 === 0)

export const nuncaTeve = (o: Ofensiva) => o.dias === 0 && o.recorde === 0
export const perdida = (o: Ofensiva) => o.dias === 0 && o.recorde > 0

/** marca de um dia, em "dias atrás" (0 = hoje) */
export function marcaDe(off: number, o: Ofensiva, m: EstadoOfensiva): Marca {
  if (off < 0) return null
  if (o.dias > 0) {
    const ini = o.hojeFeito ? 0 : 1
    if (off >= ini && off < ini + o.dias) return m.gelos.includes(off) ? 'gelo' : 'fogo'
  }
  for (const t of m.passado) if (off <= t.ini && off >= t.fim) return t.gelos?.includes(off) ? 'gelo' : 'fogo'
  return null
}

const DIA = 86_400_000
export const hoje0 = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}
export const diasAtras = (d: Date) => Math.round((hoje0().getTime() - d.getTime()) / DIA)
/** domingo a sábado da semana atual: [data, dias atrás] */
export function semanaAtual(): { data: Date; off: number }[] {
  const h = hoje0()
  return Array.from({ length: 7 }, (_, i) => {
    const data = new Date(h)
    data.setDate(h.getDate() - h.getDay() + i)
    return { data, off: h.getDay() - i }
  })
}
export const LETRAS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
export const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

/* ---------------- textos ---------------- */
export function textoDesafio(n: number, ganhouBloqueio: boolean) {
  const x = metaDe(n)
  if (n === 7) return 'Você completou 7 dias seguidos e ganhou 1 bloqueio de ofensiva. Bora chegar a 15?'
  if (n === 15) return 'Você completou 15 dias seguidos! Agora o desafio é chegar a 30. Bora?'
  if (n === 30) return 'Um mês inteiro de ofensiva! Agora o desafio é chegar a 60 dias. Bora?'
  if (n === 60) return 'Dois meses seguidos! Agora o desafio é chegar a 90 dias. Bora?'
  if (n === 90) return 'Três meses seguidos! Agora o desafio é chegar a 120 dias. Bora?'
  return `Você completou ${n} dias seguidos${ganhouBloqueio ? ' e ganhou 1 bloqueio de ofensiva' : ''}. Bora chegar a ${x}?`
}

/* ---------------- estados de exemplo (atalhos) ---------------- */
export type Preset = { of: Ofensiva; mod: EstadoOfensiva }
const p = (dias: number, recorde: number, hojeFeito: boolean, protetores: number, mod: Partial<EstadoOfensiva> = {}): Preset => ({
  of: { dias, recorde, hojeFeito, protetores },
  mod: { gelos: [], passado: [], ...mod },
})
export const PRESETS: Record<string, Preset> = {
  'sem-ofensiva': p(0, 0, false, 0),
  '3dias': p(3, 3, true, 0),
  '7dias': p(7, 7, true, 1),
  '15dias': p(15, 15, true, 2),
  perdida: p(0, 20, false, 0, { passado: [{ ini: 18, fim: 2, gelos: [2, 3] }, { ini: 60, fim: 41 }] }),
  pendente: p(12, 21, false, 2, { passado: [{ ini: 70, fim: 50 }] }),
  'bloqueio-1': p(20, 20, false, 1, { gelos: [1] }),
  'bloqueio-ultimo': p(20, 20, false, 0, { gelos: [1] }),
  recomecou: p(0, 12, false, 0, { passado: [{ ini: 13, fim: 2 }] }),
}
for (let n = 1; n <= 8; n++) PRESETS[`dia-${n}`] = p(n, n, true, n >= 7 ? 1 : 0)
for (const [meta, n] of [
  [15, 7],
  [30, 15],
  [60, 30],
  [90, 60],
  [120, 90],
] as const)
  PRESETS[`desafio-${meta}`] = p(n, n, true, n >= 14 ? 2 : 1)
