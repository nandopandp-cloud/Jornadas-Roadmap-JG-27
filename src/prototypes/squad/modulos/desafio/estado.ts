// Estado do Desafio Adaptativo (guardado na conta via useModulo('desafio')) e as sementes das telas de protótipo.
import { avaliar, montarRanking, QUESTOES_CURTO, QUESTOES_RODADA, RODADAS, VOCE_PADRAO, type Aluno, type Desfecho, type Nivel } from './dados'

export type Status = 'nao-iniciado' | 'andamento' | 'concluido' | 'encerrado'

export type ResultadoCiclo = { nivel: Nivel; desfecho: Desfecho; destino: Nivel; rodadas: number[]; porRodada: number }

export type EstadoDesafio = {
  status: Status
  nivel: Nivel
  /** acertos de cada rodada concluída no ciclo atual (0 a 5 itens) */
  rodadas: number[]
  /** total de questões respondidas desde o início (critério do ranking) */
  respondidas: number
  /** instante (ms) em que COMEÇAR foi clicado */
  inicio: number
  /** segundos até concluir o Super Desafio */
  tempo?: number
  /** atalho de protótipo: rodadas de 3 questões */
  curto: boolean
  /** último ciclo avaliado (tela de resultado) */
  resultado?: ResultadoCiclo
  /** posição final no ranking (quando concluído); força valores de protótipo */
  voce?: { questoes: number; seg: number }
}

export const ESTADO_INICIAL: EstadoDesafio = { status: 'nao-iniciado', nivel: 'I', rodadas: [], respondidas: 0, inicio: 0, curto: false }

export const porRodada = (e: EstadoDesafio) => (e.curto ? QUESTOES_CURTO : QUESTOES_RODADA)

/** registra uma rodada; no fim da 5ª avalia o ciclo e já aplica o novo nível */
export function registrarRodada(e: EstadoDesafio, acertos: number, total: number) {
  e.rodadas.push(acertos)
  e.respondidas += total
  if (e.rodadas.length < RODADAS) return false
  const n = porRodada(e)
  const soma = e.rodadas.reduce((a, b) => a + b, 0)
  const pct = Math.round((soma / (RODADAS * n)) * 100)
  const { desfecho, destino } = avaliar(e.nivel, pct)
  e.resultado = { nivel: e.nivel, desfecho, destino, rodadas: [...e.rodadas], porRodada: n }
  e.rodadas = []
  e.nivel = destino
  if (desfecho === 'completo') {
    e.status = 'concluido'
    e.tempo = Math.max(1, Math.round((Date.now() - (e.inicio || Date.now())) / 1000))
    e.voce = { questoes: e.respondidas, seg: e.tempo }
  }
  return true
}

export const pctResultado = (r: ResultadoCiclo) => Math.round((r.rodadas.reduce((a, b) => a + b, 0) / (RODADAS * r.porRodada)) * 100)

/** o estudante como linha do ranking (em andamento conta o que já respondeu até agora) */
export function alunoVoce(e: EstadoDesafio, nome: string, avatar: string): Aluno | null {
  if (e.status === 'nao-iniciado' || e.status === 'encerrado') return null
  const v = e.voce ?? { questoes: e.respondidas, seg: Math.max(1, Math.round((Date.now() - (e.inicio || Date.now())) / 1000)) }
  return { nome, avatar, questoes: v.questoes, seg: v.seg, voce: true }
}
export const posicao = (v: Aluno | null) => (v ? montarRanking(v).findIndex((a) => a.voce) + 1 : 0)

/* ------------------------------------------------------------------ sementes das telas de protótipo */
const ciclo = (nivel: Nivel, rodadas: number[]): ResultadoCiclo => {
  const pct = Math.round((rodadas.reduce((a, b) => a + b, 0) / (RODADAS * QUESTOES_RODADA)) * 100)
  const { desfecho, destino } = avaliar(nivel, pct)
  return { nivel, desfecho, destino, rodadas, porRodada: QUESTOES_RODADA }
}
const andamento = (nivel: Nivel, rodadas: number[] = []): EstadoDesafio => ({ ...ESTADO_INICIAL, status: 'andamento', nivel, rodadas, respondidas: 0, inicio: Date.now() - 4 * 60_000 })

/** exemplos do Figma (prints 10–11, 16–18, 23–25) */
export const RESULTADOS_EXEMPLO: Record<string, ResultadoCiclo> = {
  'B-sobe': ciclo('B', [10, 5, 7, 5, 8]),
  'B-fica': ciclo('B', [2, 0, 1, 2, 0]),
  'I-sobe': ciclo('I', [8, 6, 7, 7, 7]),
  'I-fica': ciclo('I', [6, 5, 4, 6, 5]),
  'I-desce': ciclo('I', [1, 2, 0, 1, 1]),
  'A-completo': ciclo('A', [9, 10, 8, 9, 9]),
  'A-fica': ciclo('A', [7, 8, 6, 7, 7]),
  'A-desce': ciclo('A', [3, 2, 2, 1, 3]),
}

export function semente(id: string): EstadoDesafio | null {
  const concl = (v: { questoes: number; seg: number }): EstadoDesafio => ({ ...ESTADO_INICIAL, status: 'concluido', nivel: 'A', respondidas: v.questoes, inicio: 1, tempo: v.seg, voce: v })
  switch (id) {
    case 'home-nao-iniciado':
    case 'topicos':
      return { ...ESTADO_INICIAL }
    case 'home-andamento':
      return andamento('I', [7, 6])
    case 'home-top1':
      return concl({ questoes: 18, seg: 15 * 60 + 2 })
    case 'home-top3':
      return concl({ questoes: 20, seg: 20 * 60 + 11 })
    case 'home-fora':
    case 'detalhes':
    case 'ranking-11':
    case 'regras':
      return concl(VOCE_PADRAO)
    case 'ranking-primeiro':
      return concl({ questoes: 18, seg: 15 * 60 + 2 })
    case 'ranking-vazio':
      return { ...ESTADO_INICIAL }
    case 'home-encerrado':
      return { ...ESTADO_INICIAL, status: 'encerrado' }
    case 'intro-B':
    case 'missao-B':
      return andamento('B')
    case 'intro-I':
    case 'missao-I':
    case 'quiz-I':
      return andamento('I')
    case 'fim-rodada':
      return andamento('B')
    case 'intro-A':
    case 'missao-A':
    case 'quiz-A':
      return andamento('A')
    case 'missao-B-5':
      return andamento('B', [6, 5, 7, 4])
    case 'quiz-B':
      return andamento('B', [6])
    case 'missao-I-5':
      return andamento('I', [7, 6, 8, 5])
    case 'missao-A-5':
      return andamento('A', [9, 8, 8, 7])
    case 'missao-concluida':
      return { ...concl({ questoes: 100, seg: 34 * 60 }), resultado: RESULTADOS_EXEMPLO['A-completo'] }
  }
  if (id.startsWith('resultado-')) {
    const k = id.slice(10)
    const r = RESULTADOS_EXEMPLO[k]
    if (!r) return null
    if (r.desfecho === 'completo') return { ...concl({ questoes: 100, seg: 34 * 60 }), resultado: r }
    return { ...andamento(r.destino), respondidas: 50, resultado: r }
  }
  return null
}
