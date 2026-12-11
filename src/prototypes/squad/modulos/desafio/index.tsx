// Desafio Adaptativo (Exploradores · Squad): atividade escolar com ciclos de 5 rodadas × 10 questões,
// nível adaptativo (Prática · Iniciante · Super Desafio) e ranking da turma.
// Entrada: Escolas → card da atividade → ir('desafio'). Telas de protótipo semeiam o estado em TELAS.
import { useLayoutEffect, useState } from 'react'
import { useModulo, useSquad } from '../../nucleo/estado'
import { RESULTADOS, type Nivel } from './dados'
import { ESTADO_INICIAL, semente, type EstadoDesafio } from './estado'
import { Ranking } from './ranking'
import { Concluida, Home, Intro, Missao, QuizRodada, Resultado } from './telas'
import '../treinos/treinos.css'
import './desafio.css'

const NOME_NIVEL: Record<Nivel, string> = { B: 'Prática · Base Lunar', I: 'Iniciante · Planeta desconhecido', A: 'Super Desafio · Chuva de meteoros' }
const NOME_RES: Record<string, string> = {
  'B-sobe': 'Prática ≥ 50% · Reparos concluídos (sobe)',
  'B-fica': 'Prática < 50% · ainda precisa de reparos (fica)',
  'I-sobe': 'Iniciante ≥ 65% · Energia suficiente (sobe)',
  'I-fica': 'Iniciante 50–64% · Quase lá (fica)',
  'I-desce': 'Iniciante < 50% · precisa de reparos (desce)',
  'A-completo': 'Super Desafio ≥ 80% · Escudos ativados (conclui)',
  'A-fica': 'Super Desafio 65–79% · Quase lá (fica)',
  'A-desce': 'Super Desafio < 65% · chuva muito forte (desce)',
}

export const TELAS: { id: string; rot: string }[] = [
  { id: 'home-nao-iniciado', rot: 'Home da atividade · não iniciado' },
  { id: 'topicos', rot: 'Home · drawer Tópicos avaliados' },
  { id: 'home-andamento', rot: 'Home · em andamento (posição #1)' },
  { id: 'home-top1', rot: 'Home · concluído em 1º (confete + Comemorar)' },
  { id: 'home-top3', rot: 'Home · concluído no top 3 (#2)' },
  { id: 'home-fora', rot: 'Home · concluído fora do top (#11)' },
  { id: 'detalhes', rot: 'Home concluída · drawer Detalhes da atividade' },
  { id: 'home-encerrado', rot: 'Home · encerrado sem responder' },
  ...(['B', 'I', 'A'] as Nivel[]).map((n) => ({ id: `intro-${n}`, rot: `Modal de entrada · ${NOME_NIVEL[n]}` })),
  ...(['B', 'I', 'A'] as Nivel[]).flatMap((n) => [
    { id: `missao-${n}`, rot: `Missão · ${NOME_NIVEL[n]} · rodada 1` },
    { id: `missao-${n}-5`, rot: `Missão · ${NOME_NIVEL[n]} · rodada 5` },
  ]),
  ...(['B', 'I', 'A'] as Nivel[]).map((n) => ({ id: `quiz-${n}`, rot: `Quiz da rodada · ${NOME_NIVEL[n]} (contador de recursos)` })),
  { id: 'fim-rodada', rot: 'Conclusão da rodada (3 de 10 · Continuar desafio)' },
  ...Object.keys(RESULTADOS).map((k) => ({ id: `resultado-${k}`, rot: `Resultado do ciclo · ${NOME_RES[k]}` })),
  { id: 'missao-concluida', rot: 'Missão concluída (buraco negro)' },
  { id: 'ranking-11', rot: 'Ranking do Desafio · você em 11º' },
  { id: 'ranking-primeiro', rot: 'Ranking do Desafio · você em 1º' },
  { id: 'ranking-vazio', rot: 'Ranking do Desafio · vazio' },
  { id: 'regras', rot: 'Ranking · modal Como funciona o ranking?' },
]

const PREVIA_RUIM: ('certa' | 'errada')[] = ['certa', 'errada', 'errada', 'certa', 'errada', 'errada', 'certa', 'errada', 'errada', 'errada']

/** mapeia a tela de protótipo para a tela real */
function base(t: string) {
  if (t.startsWith('home-') || t === 'topicos' || t === 'detalhes') return 'home'
  if (t.startsWith('intro-')) return 'intro'
  if (t.startsWith('missao-') && t !== 'missao-concluida') return 'missao'
  if (t.startsWith('quiz-') || t === 'fim-rodada') return 'quiz'
  if (t.startsWith('resultado-')) return 'resultado'
  if (t === 'missao-concluida') return 'concluida'
  if (t.startsWith('ranking') || t === 'regras') return 'ranking'
  return t
}

function Tela({ t, e, set }: { t: string; e: EstadoDesafio; set: (f: (v: EstadoDesafio) => void) => void }) {
  switch (base(t)) {
    case 'intro':
      return <Intro nivel={e.nivel} />
    case 'missao':
      return <Missao e={e} set={set} />
    case 'quiz':
      return <QuizRodada e={e} set={set} previa={t === 'fim-rodada' ? PREVIA_RUIM : undefined} />
    case 'resultado':
      return <Resultado e={e} />
    case 'concluida':
      return <Concluida />
    case 'ranking':
      return <Ranking e={e} vazio={t === 'ranking-vazio'} regras={t === 'regras'} />
    default:
      return <Home e={e} set={set} folha={t === 'topicos' ? 'topicos' : t === 'detalhes' ? 'detalhes' : undefined} />
  }
}

export default function Modulo() {
  const { rota } = useSquad()
  const t = rota.tela ?? 'home'
  const [e, set] = useModulo<EstadoDesafio>('desafio', ESTADO_INICIAL)
  const seed = semente(t)
  // telas de protótipo: grava o estado de exemplo antes de pintar
  const [pronto, setPronto] = useState<string | null>(seed ? null : t)
  useLayoutEffect(() => {
    const s = semente(t)
    if (s)
      set((v) => {
        const curto = v.curto
        for (const k of Object.keys(v)) delete (v as Record<string, unknown>)[k]
        Object.assign(v, s, { curto })
      })
    setPronto(t)
  }, [t, set])
  if (pronto !== t) return null
  return <Tela key={t} t={t} e={e} set={set} />
}
