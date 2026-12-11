// Alfabetização · Planeta Alfa: entrada pela galáxia Atlas, 5 níveis temáticos com diálogo de Stella e Luno,
// trilha sequencial de 23 missões jogáveis por nível, celebrações e recompensa do planeta.
// Atalhos: #/p/squad?screen=alfabetizacao.<id> (ver TELAS).
import { useEffect } from 'react'
import { useSquad } from '../../nucleo/estado'
import { useAlfa } from './comum'
import { ESTADO_INICIAL, MISSOES_EXEMPLO, TOTAL_MISSOES, estadoEm, type EstadoAlfa } from './dados'
import { Missao } from './missao'
import { calar, desligarMusica, ligarMusica } from './som'
import { Dialogo, Explorar, Trilha } from './telas'
import './alfabetizacao.css'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'explorar', rot: 'Planetas · Atlas com o Planeta Alfa (entrada, 0/5)' },
  { id: 'explorar-retorno', rot: 'Planetas · retorno com progresso (2/5, barra destacada)' },
  { id: 'explorar-concluido', rot: 'Planetas · planeta concluído (5/5, recompensa liberada)' },
  { id: 'recompensa', rot: 'Recompensa bloqueada (armadura dourada)' },
  { id: 'recompensa-liberada', rot: 'Recompensa liberada' },
  { id: 'dialogo', rot: 'Diálogo Nível 1 · Stella' },
  { id: 'dialogo-luno', rot: 'Diálogo Nível 1 · Luno' },
  { id: 'dialogo-n2', rot: 'Diálogo Nível 2 · Espaço Eco' },
  { id: 'dialogo-n3', rot: 'Diálogo Nível 3 · Cabana Mágica da Leitura' },
  { id: 'dialogo-n4', rot: 'Diálogo Nível 4 · Rota das Palavras' },
  { id: 'dialogo-n5', rot: 'Diálogo Nível 5 · Floresta das Histórias' },
  { id: 'trilha', rot: 'Trilha Nível 1 · etapa 02' },
  { id: 'trilha-inicio', rot: 'Trilha Nível 1 · etapa 01' },
  { id: 'trilha-ultima', rot: 'Trilha Nível 1 · etapa 23 (última missão)' },
  { id: 'trilha-n2', rot: 'Trilha Nível 2 · Espaço Eco' },
  { id: 'trilha-n3', rot: 'Trilha Nível 3 · Cabana Mágica' },
  { id: 'trilha-n4', rot: 'Trilha Nível 4 · Rota das Palavras' },
  { id: 'trilha-n5', rot: 'Trilha Nível 5 · Floresta das Histórias' },
  { id: 'missao', rot: 'Missão atual (Nível 1 · letra)' },
  { id: 'missao-letra', rot: 'Missão · tocar na letra' },
  { id: 'missao-inicial', rot: 'Missão · letra inicial' },
  { id: 'missao-som', rot: 'Missão · ouvir o som e tocar na figura' },
  { id: 'missao-rima', rot: 'Missão · rima' },
  { id: 'missao-silaba', rot: 'Missão · sílaba que falta' },
  { id: 'missao-juntar', rot: 'Missão · arrastar sílabas' },
  { id: 'missao-palavra', rot: 'Missão · arrastar letras e formar palavra' },
  { id: 'missao-frase', rot: 'Missão · montar frase' },
  { id: 'nivel-concluido', rot: 'Modal Nível concluído (Nível 1 → 2)' },
  { id: 'nivel-concluido-n4', rot: 'Modal Nível concluído (Nível 4 → 5)' },
  { id: 'planeta-concluido', rot: 'Modal Planeta concluído' },
  { id: 'reportar', rot: 'Reportar erro' },
]

/** estado coerente para cada atalho (só quando o módulo ainda não tem estado) */
function semente(t: string | undefined, p?: Record<string, unknown>): EstadoAlfa {
  const pn = typeof p?.nivel === 'number' ? p.nivel - 1 : undefined
  const pf = typeof p?.feitas === 'number' ? p.feitas : undefined
  if (pn !== undefined) return estadoEm(pn, pf ?? 0, t?.startsWith('dialogo') ? { vistos: [0, 1, 2, 3, 4].map((i) => i < pn) } : undefined)
  const nivelDe = (s: string) => Number(s.slice(-1)) - 1
  if (!t || t === 'explorar' || t === 'recompensa') return { ...ESTADO_INICIAL, iniciado: true }
  if (t === 'explorar-retorno') return estadoEm(2, 8)
  if (t === 'explorar-concluido' || t === 'recompensa-liberada') return estadoEm(4, TOTAL_MISSOES, { concluido: true, recompensa: true })
  if (t === 'dialogo' || t === 'dialogo-luno') return { ...ESTADO_INICIAL, iniciado: true }
  if (/^dialogo-n[1-5]$/.test(t)) {
    const n = nivelDe(t)
    return estadoEm(n, 0, { vistos: [0, 1, 2, 3, 4].map((i) => i < n) })
  }
  if (t === 'trilha' || t === 'reportar') return estadoEm(0, 1)
  if (t === 'trilha-inicio' || t === 'missao') return estadoEm(0, 0)
  if (t === 'trilha-ultima') return estadoEm(0, TOTAL_MISSOES - 1)
  if (/^trilha-n[1-5]$/.test(t)) {
    const n = nivelDe(t)
    return estadoEm(n, [0, 3, 6, 12, 1][n])
  }
  if (MISSOES_EXEMPLO[t]) return estadoEm(...MISSOES_EXEMPLO[t])
  if (t === 'nivel-concluido') return estadoEm(0, TOTAL_MISSOES)
  if (t === 'nivel-concluido-n4') return estadoEm(3, TOTAL_MISSOES)
  if (t === 'planeta-concluido') return estadoEm(4, TOTAL_MISSOES)
  return { ...ESTADO_INICIAL, iniciado: true }
}

const IMERSIVAS = /^(dialogo|trilha|missao|nivel-concluido|planeta-concluido|reportar)/

export default function Modulo() {
  const { rota } = useSquad()
  const [m, setM] = useAlfa()
  const t = rota.tela
  const p = rota.p ?? {}

  // primeiro acesso ao módulo (ou atalho): grava um estado coerente com a tela pedida
  useEffect(() => {
    if (m.iniciado) return
    const s = semente(t, rota.p)
    setM((v) => {
      Object.assign(v, s)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m.iniciado])

  // música de fundo só dentro do planeta (e só se o aluno ligou); voz para ao trocar de tela
  const imersiva = !!t && IMERSIVAS.test(t)
  useEffect(() => {
    if (imersiva && m.musica) ligarMusica()
    else desligarMusica()
  }, [imersiva, m.musica])
  useEffect(() => () => calar(), [t])
  useEffect(
    () => () => {
      desligarMusica()
      calar()
    },
    [],
  )

  if (!m.iniciado) return null

  if (!t || t === 'explorar' || t === 'explorar-retorno' || t === 'explorar-concluido') return <Explorar />
  if (t === 'recompensa' || t === 'recompensa-liberada') return <Explorar recompensaAberta />
  if (t.startsWith('dialogo')) return <Dialogo key={`${m.nivel}`} falaInicial={t === 'dialogo-luno' ? 1 : typeof p.fala === 'number' ? p.fala : 0} />
  if (t === 'missao' || t.startsWith('missao-')) return <Missao />
  if (t === 'nivel-concluido' || t === 'nivel-concluido-n4' || t === 'planeta-concluido') return <Trilha modalForcado />
  if (t === 'reportar') return <Trilha reportar />
  return <Trilha key={`${m.nivel}-${String(p.avancou ?? '')}`} avancou={typeof p.avancou === 'number' ? p.avancou : undefined} fade={p.entrada === 'fade'} />
}
