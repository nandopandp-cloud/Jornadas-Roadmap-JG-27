// Estado das batalhas (Vs., Solo e Campeonato): partidas, batalhas em andamento, históricos e resolução do oponente.
// Batalhas guarda em useModulo('batalhas'); o Campeonato usa o mesmo formato em useModulo('campeonato').
import { useCallback, useEffect, useMemo } from 'react'
import type { Questao } from '../../quiz/tipos'
import { useModulo, useSquad } from '../../nucleo/estado'
import { ANDAMENTO_VS, DISC_REAIS, HIST_SOLO, HIST_VS, QUESTOES, colega, hash, type Andamento, type DiscId, type Registro, type ResFinal } from './dados'

export type Res = ResFinal | 'aguardando'
export type Modo = 'vs' | 'solo' | 'campeonato'
export type DiscReal = Exclude<DiscId, 'surpresa'>

export type Partida = {
  id: string
  modo: Modo
  op: string
  disc: DiscReal
  questoes: Questao[]
  /** id da alternativa escolhida em cada questão respondida */
  respostas: string[]
  tempo: number
  meus: number
  /** acertos do oponente (null = ainda não jogou) */
  deles: number | null
  /** acertos do oponente já conhecidos antes de você jogar (desafio recebido) */
  delesConhecido?: number
  res: Res
  /** quando o oponente "termina a vez" (simulação) */
  resolveEm?: number
  premiado?: boolean
  quando: number
  andamento?: string
}

export type Arena = {
  andamento: Andamento[]
  historico: Registro[]
  solo: Registro[]
  partidas: Record<string, Partida>
  /** vitórias novas desta sessão (somam no ranking) */
  novasVitorias: number
  /** batalhas vencidas no ranking do Campeonato (só o Campeonato usa) */
  vitoriasCamp?: number
}

export const ARENA_BATALHAS: Arena = { andamento: ANDAMENTO_VS, historico: HIST_VS, solo: HIST_SOLO, partidas: {}, novasVitorias: 0 }

/* ------------------------------------------------------------------ questões */
type Banco = { sortear?: (disciplina: string, n: number) => Questao[] }
// banco compartilhado do motor de questões (opcional: usado quando existir)
const BANCOS = import.meta.glob('../../quiz/banco.ts', { eager: true }) as Record<string, Banco>
const banco: Banco | undefined = Object.values(BANCOS)[0]

const embaralha = <T,>(l: T[], s: number) => {
  const a = [...l]
  let x = s || 1
  for (let i = a.length - 1; i > 0; i--) {
    x = (x * 1103515245 + 12345) & 0x7fffffff
    const j = x % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const normal = (t?: string) =>
  (t ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

/** 5 questões de múltipla escolha da disciplina: mistura as do banco compartilhado (quando houver, da mesma disciplina) com as do módulo */
export function sortearQuestoes(disc: DiscReal, semente: string, proprias?: Questao[], n = 5): Questao[] {
  if (proprias) return proprias.slice(0, n)
  const nome = DISC_REAIS.find((d) => d.id === disc)?.nome ?? disc
  let doBanco: Questao[] = []
  try {
    if (banco?.sortear) {
      const alvo = normal(nome).split(' ')[0]
      doBanco = banco.sortear(nome, n).filter((q) => q.tipo === 'multipla' && normal(q.disciplina).startsWith(alvo) && (q as { alternativas: unknown[] }).alternativas.length >= 2)
    }
  } catch {
    /* banco ainda incompleto: usa só as questões do módulo */
  }
  const l = QUESTOES[disc]
  // a 1ª questão de Ciências é a do Figma (poluição, com imagem): fica sempre na frente
  const fixa = disc === 'ciencias' ? [l[0]] : []
  const resto = embaralha([...doBanco.slice(0, 2), ...l.filter((q) => !fixa.includes(q))], hash(semente))
  const todas = [...fixa, ...resto]
  return todas.filter((q, i) => todas.findIndex((o) => o.id === q.id) === i).slice(0, n)
}

export const discAleatoria = (semente: string): DiscReal => DISC_REAIS[hash(semente) % DISC_REAIS.length].id as DiscReal

/** acertos de uma lista de respostas */
export const contarAcertos = (q: Questao[], r: string[]) => r.reduce((n, a, i) => n + (q[i]?.tipo === 'multipla' && (q[i] as { correta: string }).correta === a ? 1 : 0), 0)

/** acertos do oponente quando ele termina a vez (estável por partida) */
export function acertosOponente(p: Pick<Partida, 'id' | 'meus' | 'modo'>) {
  if (p.modo === 'solo') return p.meus >= 3 ? Math.max(0, Math.min(2, p.meus - 1)) : Math.min(5, Math.max(3, p.meus + 1))
  const d = [-1, 1, 0, -2, -1, 1][hash(p.id) % 6]
  return Math.max(0, Math.min(5, p.meus + d))
}

export const resultado = (meus: number, deles: number): ResFinal => (meus > deles ? 'venceu' : meus < deles ? 'perdeu' : 'empate')

/** pontos extras de cada resultado (empate = metade da vitória). Batalha não dá estrelas: elas vêm só das missões da Liga */
export const PREMIO: Record<ResFinal, { pontos: number }> = {
  venceu: { pontos: 100 },
  empate: { pontos: 50 },
  perdeu: { pontos: 0 },
}

/** regra dos quizzes: 10 pontos por acerto e +10 de bônus quando acerta todas */
export const PONTOS_ACERTO = 10
export const BONUS_PERFEITO = 10

/** pontos de uma partida terminada: acertos + bônus de quem gabarita + extra do resultado */
export function pontosPartida(p: Pick<Partida, 'meus' | 'questoes'> & { res: ResFinal }) {
  const acertos = p.meus * PONTOS_ACERTO
  const bonus = p.questoes.length > 0 && p.meus === p.questoes.length ? BONUS_PERFEITO : 0
  const resultado = PREMIO[p.res].pontos
  return { acertos, bonus, resultado, total: acertos + bonus + resultado }
}

/** partida de demonstração (atalhos diretos para quiz/resultado/revisar) */
export function partidaDemo(o: { modo: Modo; res?: Res; op?: string; disc?: DiscReal; id?: string; meus?: number; deles?: number; questoes?: Questao[] }): Partida {
  const disc = o.disc ?? 'ciencias'
  const questoes = sortearQuestoes(disc, o.id ?? 'demo', o.questoes)
  const res = o.res ?? 'venceu'
  const meus = o.meus ?? (res === 'venceu' ? 3 : res === 'perdeu' ? 0 : res === 'empate' ? (o.modo === 'campeonato' ? 5 : 5) : 5)
  const deles = res === 'aguardando' ? null : (o.deles ?? (res === 'venceu' ? 2 : res === 'perdeu' ? 3 : meus))
  // respostas coerentes com os acertos: acerta as primeiras `meus`… alternando para ficar natural
  const ordem = [0, 2, 3, 1, 4]
  const certas = new Set(ordem.slice(0, meus))
  const respostas = questoes.map((q, i) => {
    const qq = q as Extract<Questao, { tipo: 'multipla' }>
    return certas.has(i) ? qq.correta : (qq.alternativas.find((a) => a.id !== qq.correta && a.id !== 'b')?.id ?? 'c')
  })
  return {
    id: o.id ?? `demo-${o.modo}-${res}`,
    modo: o.modo,
    op: o.op ?? (o.modo === 'solo' ? 'misterio' : 'bruno-tamburro'),
    disc,
    questoes,
    respostas,
    tempo: 154,
    meus,
    deles,
    res,
    resolveEm: res === 'aguardando' ? Date.now() + 9000 : undefined,
    premiado: true,
    quando: Date.now(),
  }
}

let seq = 0
const novoId = (pref: string) => `${pref}-${Date.now().toString(36)}-${++seq}`

/* ------------------------------------------------------------------ hook */
export function useArena(mod: 'batalhas' | 'campeonato', inicial: Arena) {
  const { premiar, aviso } = useSquad()
  const [a, setA] = useModulo<Arena>(mod, inicial)

  /** prepara uma partida nova (ainda sem respostas) */
  const criar = useCallback(
    (o: { modo: Modo; op: string; disc: DiscReal; andamento?: string; delesConhecido?: number; proprias?: Questao[] }) => {
      const id = novoId(o.modo)
      const p: Partida = {
        id,
        modo: o.modo,
        op: o.op,
        disc: o.disc,
        questoes: sortearQuestoes(o.disc, id, o.proprias),
        respostas: [],
        tempo: 0,
        meus: 0,
        deles: null,
        delesConhecido: o.delesConhecido,
        res: 'aguardando',
        quando: Date.now(),
        andamento: o.andamento,
      }
      setA((x) => {
        x.partidas[id] = p
      })
      return p
    },
    [setA],
  )

  /** guarda o progresso de quem saiu no meio (Vs.: as respostas ficam salvas) */
  const pausar = useCallback(
    (p: Partida, respostas: string[], tempo: number) => {
      setA((x) => {
        x.partidas[p.id] = { ...p, respostas, tempo }
        const item = x.andamento.find((i) => i.id === p.andamento || i.partida === p.id)
        if (item) item.partida = p.id
        else x.andamento.unshift({ id: `and-${p.id}`, op: p.op, disc: p.disc, status: 'sua-vez', termina: Date.now() + 24 * 3600_000, partida: p.id, opAcertos: p.delesConhecido })
      })
    },
    [setA],
  )

  const registrar = (x: Arena, p: Partida) => {
    if (p.res === 'aguardando' || p.deles === null) return
    const reg: Registro = { id: `r-${p.id}`, op: p.op, res: p.res, quando: Date.now(), disc: p.disc, meus: p.meus, deles: p.deles, partida: p.id }
    if (p.modo === 'solo') x.solo.unshift(reg)
    else x.historico.unshift(reg)
    x.andamento = x.andamento.filter((i) => i.partida !== p.id && i.id !== p.andamento)
    if (p.res === 'venceu') {
      x.novasVitorias += 1
      if (p.modo === 'campeonato') x.vitoriasCamp = (x.vitoriasCamp ?? 0) + 1
    }
  }

  const dar = useCallback(
    (p: Partida) => {
      if (p.res === 'aguardando') return
      const { total } = pontosPartida({ ...p, res: p.res })
      const contra = p.modo === 'solo' ? 'o Mistério' : colega(p.op).nome
      const motivo = p.res === 'venceu' ? (p.modo === 'solo' ? 'Você derrotou o Mistério!' : `Batalha vencida contra ${contra}`) : p.res === 'empate' ? `Empate com ${contra}` : `Batalha contra ${contra}`
      if (total) premiar({ pontos: total, motivo })
    },
    [premiar],
  )

  /** fim do quiz: calcula acertos; Solo e desafios recebidos têm resultado na hora, o resto aguarda o oponente */
  const concluir = useCallback(
    (p: Partida, respostas: string[], tempo: number): Partida => {
      const meus = contarAcertos(p.questoes, respostas)
      let fim: Partida = { ...p, respostas, tempo, meus }
      if (p.modo === 'solo') {
        const deles = acertosOponente(fim)
        fim = { ...fim, deles, res: resultado(meus, deles) }
      } else if (p.delesConhecido !== undefined) {
        fim = { ...fim, deles: p.delesConhecido, res: resultado(meus, p.delesConhecido) }
      } else {
        fim = { ...fim, deles: null, res: 'aguardando', resolveEm: Date.now() + 9000 }
      }
      fim.premiado = fim.res !== 'aguardando'
      setA((x) => {
        x.partidas[p.id] = fim
        if (fim.res === 'aguardando') {
          x.andamento = x.andamento.filter((i) => i.partida !== p.id && i.id !== p.andamento)
          x.andamento.unshift({ id: `and-${p.id}`, op: p.op, disc: p.disc, status: 'aguardando', termina: Date.now() + 24 * 3600_000, partida: p.id })
        } else registrar(x, fim)
      })
      if (fim.res !== 'aguardando') dar(fim)
      return fim
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [setA, dar],
  )

  /** o oponente terminou a vez: define o resultado, registra e premia */
  const resolver = useCallback(
    (p: Partida, silencioso = false): Partida => {
      if (p.res !== 'aguardando') return p
      const deles = acertosOponente(p)
      const fim: Partida = { ...p, deles, res: resultado(p.meus, deles), premiado: true, resolveEm: undefined }
      const real = !!a.partidas[p.id]
      if (real)
        setA((x) => {
          x.partidas[p.id] = fim
          registrar(x, fim)
        })
      dar(fim)
      if (!silencioso) {
        const nome = colega(p.op).nome
        aviso(fim.res === 'venceu' ? 'ok' : 'info', `${nome} terminou a batalha!`, fim.res === 'venceu' ? 'Você venceu! Seus pontos já foram somados.' : fim.res === 'empate' ? 'Deu empate! Você leva os pontos dos acertos e metade do extra da vitória.' : 'Não foi dessa vez, mas os pontos dos seus acertos são seus. Que tal uma revanche?')
      }
      return fim
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [a.partidas, setA, dar, aviso],
  )

  /** resolve as batalhas cujo oponente já "terminou" (chamado ao abrir as telas iniciais) */
  const pendentes = useMemo(() => Object.values(a.partidas).filter((p) => p.res === 'aguardando' && p.resolveEm && p.meus !== undefined && p.respostas.length === p.questoes.length), [a.partidas])

  return { a, setA, criar, pausar, concluir, resolver, pendentes }
}

/** encontra (ou monta) a partida de uma tela de resultado/revisão */
export function partidaDe(a: Arena, p: Record<string, unknown>, modoPadrao: Modo, extra?: Partial<Parameters<typeof partidaDemo>[0]>): Partida {
  if (typeof p.pid === 'string' && a.partidas[p.pid]) return a.partidas[p.pid]
  if (typeof p.reg === 'string') {
    const r = [...a.historico, ...a.solo].find((x) => x.id === p.reg)
    if (r) {
      if (r.partida && a.partidas[r.partida]) return a.partidas[r.partida]
      return partidaDemo({ modo: r.op === 'misterio' ? 'solo' : modoPadrao, res: r.res, op: r.op, disc: r.disc, meus: r.meus, deles: r.deles, id: `demo-${r.id}`, ...extra })
    }
  }
  const modo = (p.modo as Modo) ?? modoPadrao
  return partidaDemo({ modo, res: (p.res as Res) ?? 'venceu', op: p.op as string | undefined, disc: p.disc as DiscReal | undefined, ...extra })
}

/** resolve sozinho as batalhas cujo oponente "terminou a vez" (com aviso) */
export function useResolverPendentes(arena: ReturnType<typeof useArena>, ativo: boolean) {
  const { pendentes, resolver } = arena
  useEffect(() => {
    if (!ativo || !pendentes.length) return
    const prox = Math.min(...pendentes.map((p) => p.resolveEm ?? 0))
    const t = window.setTimeout(
      () => pendentes.filter((p) => (p.resolveEm ?? 0) <= Date.now() + 100).forEach((p) => resolver(p)),
      Math.max(300, prox - Date.now()),
    )
    return () => window.clearTimeout(t)
  }, [pendentes, resolver, ativo])
}

