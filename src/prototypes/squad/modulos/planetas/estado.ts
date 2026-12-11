// Planetas · progresso do explorador (guardado em c.mods.planetas, o mesmo espaço do useModulo('planetas'))
// e regras de status das paradas (sequencial + liberação por data no cronograma).
import { useCallback, useEffect } from 'react'
import { useSquad } from '../../nucleo/estado'
import type { Conta } from '../../nucleo/dados'
import { ETAPAS, HOJE, TODOS, niveisDe, type GalaxiaId, type Nivel, type PlanetaCat } from './dados'

export type PassoVs = 'default' | 'andamento' | 'ok' | 'perdeu'
export type Prog = { nivel: number; pos: number; etapa: number; vs: PassoVs[]; vsRodada: number }
/** missão que levou o explorador para outro módulo (concluída ao voltar) */
export type Pendente = { planeta: string; nivel: number; pos: number; destino: string }
export type EstadoPl = {
  prog: Record<string, Prog>
  /** último planeta visto por galáxia */
  ultimo: Partial<Record<GalaxiaId, string>>
  pendente: Pendente | null
  /** data de demonstração do cronograma (AAAA-MM-DD) */
  hoje: string
  /** atalho já semeado (não semeia de novo ao voltar) */
  semeado?: string
}

const VS0: PassoVs[] = ['default', 'default', 'default']

/** progresso de amostra (antes de o explorador mexer): bate com os níveis que a Home mostra */
export function progAmostra(p: PlanetaCat): Prog {
  const pos = p.id === 'planeta-mitologia' ? 1 : p.nivelAmostra > 0 && p.nivelAmostra < p.niveis ? 2 : 0
  return { nivel: Math.min(p.nivelAmostra, p.niveis), pos, etapa: 0, vs: [...VS0], vsRodada: 0 }
}

export const ESTADO_INICIAL: EstadoPl = { prog: {}, ultimo: {}, pendente: null, hoje: HOJE }

export function lerEstado(c: Conta): EstadoPl {
  const e = c.mods.planetas as Partial<EstadoPl> | undefined
  return { ...ESTADO_INICIAL, ...(e ?? {}), prog: e?.prog ?? {}, ultimo: e?.ultimo ?? {} }
}

export const progDe = (e: EstadoPl, p: PlanetaCat): Prog => e.prog[p.id] ?? progAmostra(p)

export type StatusPl = 'nao-iniciado' | 'andamento' | 'concluido'
export function statusPlaneta(pr: Prog, p: PlanetaCat): StatusPl {
  if (pr.nivel >= p.niveis) return 'concluido'
  if (pr.nivel === 0 && pr.pos === 0 && pr.etapa === 0 && pr.vs.every((v) => v === 'default')) return 'nao-iniciado'
  return 'andamento'
}

/** paradas feitas / total (todas as paradas de todos os níveis) */
export function percentual(pr: Prog, p: PlanetaCat) {
  const ns = niveisDe(p)
  const total = ns.reduce((s, n) => s + n.paradas.length, 0)
  const feitas = ns.slice(0, Math.min(pr.nivel, ns.length)).reduce((s, n) => s + n.paradas.length, 0) + (pr.nivel < ns.length ? pr.pos : 0)
  return total ? feitas / total : 0
}

/**
 * Status de uma parada.
 * feito · atual · andamento · bloq (falta concluir a anterior) · data (data de liberação ainda não chegou)
 * · data-atual (é a vez dela, mas a data não chegou)
 */
export type StatusParada = 'feito' | 'atual' | 'andamento' | 'bloq' | 'data' | 'data-atual'
export function statusParada(pr: Prog, niveis: Nivel[], ni: number, i: number, hoje: string): StatusParada {
  const par = niveis[ni].paradas[i]
  const futura = !!par.liberaEm && hoje < par.liberaEm
  if (ni < pr.nivel) return 'feito'
  if (ni > pr.nivel) return futura ? 'data' : 'bloq'
  if (i < pr.pos) return 'feito'
  if (i > pr.pos) return futura ? 'data' : 'bloq'
  if (futura) return 'data-atual'
  const comecou = pr.etapa > 0 || (par.tipo === 'batalha_vs' && pr.vs.some((v) => v !== 'default'))
  return comecou ? 'andamento' : 'atual'
}

export const vsAguardando = (vs: PassoVs[]) => vs.some((v) => v === 'andamento') && !vs.some((v) => v === 'default' || v === 'perdeu')

/** resultado de concluir uma parada */
export type Avanco = { fimNivel: number | null; fimPlaneta: boolean }

/** grava o resumo que a Home lê: c.planetas[id] = { nivel: níveis concluídos, total } */
function sincronizar(x: Conta, e: EstadoPl) {
  for (const p of TODOS) {
    const pr = e.prog[p.id] ?? progAmostra(p)
    x.planetas[p.id] = { nivel: Math.min(pr.nivel, p.niveis), total: p.niveis }
  }
}

export function usePlanetas() {
  const { c, set } = useSquad()
  const e = lerEstado(c)

  const mudar = useCallback(
    (f: (e: EstadoPl, x: Conta) => void) =>
      set((x) => {
        const n = lerEstado(x)
        f(n, x)
        x.mods.planetas = n
        sincronizar(x, n)
      }),
    [set],
  )

  /** garante o registro do planeta e devolve o progresso mutável */
  const garantir = (n: EstadoPl, p: PlanetaCat) => (n.prog[p.id] ??= progAmostra(p))

  const concluir = useCallback(
    (p: PlanetaCat): Avanco => {
      const ns = niveisDe(p)
      const pr0 = progDe(lerEstado(c), p)
      const fimNivel = pr0.nivel < ns.length && pr0.pos + 1 >= ns[pr0.nivel].paradas.length ? pr0.nivel : null
      const fimPlaneta = fimNivel !== null && fimNivel + 1 >= ns.length
      mudar((n) => {
        const pr = garantir(n, p)
        if (pr.nivel >= ns.length) return
        pr.pos += 1
        pr.etapa = 0
        pr.vs = [...VS0]
        pr.vsRodada = 0
        if (pr.pos >= ns[pr.nivel].paradas.length) {
          pr.nivel += 1
          pr.pos = 0
        }
        if (n.pendente?.planeta === p.id) n.pendente = null
      })
      return { fimNivel, fimPlaneta }
    },
    [c, mudar],
  )

  const avancarEtapa = useCallback(
    (p: PlanetaCat) =>
      mudar((n) => {
        garantir(n, p).etapa += 1
      }),
    [mudar],
  )

  /** Batalha VS: inicia a próxima batalha (ou a revanche da perdida) */
  const vsIniciar = useCallback(
    (p: PlanetaCat) =>
      mudar((n) => {
        const pr = garantir(n, p)
        const k = pr.vs.indexOf('default')
        if (k >= 0) pr.vs[k] = 'andamento'
        else {
          const perdida = pr.vs.indexOf('perdeu')
          if (perdida >= 0) {
            pr.vs[perdida] = 'andamento'
            pr.vsRodada += 1
          }
        }
      }),
    [mudar],
  )

  /** Batalha VS: chegam os resultados (1ª rodada: a última em aberto é perdida) */
  const vsResolver = useCallback(
    (p: PlanetaCat) =>
      mudar((n) => {
        const pr = garantir(n, p)
        if (!vsAguardando(pr.vs)) return
        const abertas = pr.vs.map((v, i) => (v === 'andamento' ? i : -1)).filter((i) => i >= 0)
        abertas.forEach((i, k) => (pr.vs[i] = pr.vsRodada === 0 && k === abertas.length - 1 ? 'perdeu' : 'ok'))
      }),
    [mudar],
  )

  const setPendente = useCallback((pe: Pendente | null) => mudar((n) => void (n.pendente = pe)), [mudar])
  const setHoje = useCallback((d: string) => mudar((n) => void (n.hoje = d)), [mudar])
  const setUltimo = useCallback((g: GalaxiaId, id: string) => mudar((n) => void (n.ultimo[g] = id)), [mudar])

  return { e, mudar, garantir, concluir, avancarEtapa, vsIniciar, vsResolver, setPendente, setHoje, setUltimo, etapas: ETAPAS }
}

/** grava c.planetas na primeira visita (a Home passa a ler o progresso real) */
export function useSincronizarResumo() {
  const { c, set } = useSquad()
  const falta = TODOS.some((p) => !c.planetas[p.id])
  useEffect(() => {
    if (!falta) return
    set((x) => sincronizar(x, lerEstado(x)))
  }, [falta, set])
}
