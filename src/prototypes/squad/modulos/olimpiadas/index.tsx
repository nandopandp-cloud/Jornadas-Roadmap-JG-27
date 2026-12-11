// Módulo Olimpíadas · Arena (Figma 4XsJcPtPTRrw398rSccCXD) — evento sazonal das Olimpíadas Intergalácticas.
// Ligado (c.olimpiadas.ativa), a plataforma inteira vira a Arena: a tela depende da fase do evento
// (abertura → onboarding · aberta → Home da Arena/sorteio/quiz · fechada → arena noturna · finais → apuração ·
// venceu/perdeu → pódio das nações → recompensa). Depois do evento: ranking final congelado ("Olimpíadas · Novo!").
// Atalhos: #/p/squad?screen=olimpiadas.<id> (ver TELAS) e ?screen=olimpiadas-ligadas.
import { CalendarClock, Home } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { useSquad } from '../../nucleo/estado'
import type { FaseOlimpiadas } from '../../nucleo/dados'
import { Botao } from '../../nucleo/ui'
import { ArenaHome, TelaQuiz, TelaResultado, type OpcoesHome } from './arena'
import { Classificacao, type OpcoesRanking } from './classificacao'
import { useOlimp } from './comum'
import { DESAFIO_EXEMPLO } from './dados'
import { FimPodio, MomentosFinais, Recompensa } from './fim'
import { Onboarding } from './onboarding'
import './olimpiadas.css'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'onboarding-1', rot: 'O01 · Onboarding · A Arena está aberta!' },
  { id: 'onboarding-2', rot: 'O02 · Onboarding · Recompensa da temporada' },
  { id: 'onboarding-3', rot: 'O03 · Onboarding · A competição vai começar!' },
  { id: 'arena', rot: 'O04 · Home da Arena' },
  { id: 'arena-info', rot: 'O05 · Home da Arena · informações (ⓘ)' },
  { id: 'sidebar-aberta', rot: 'O06 · Sidebar do evento aberta' },
  { id: 'sorteio', rot: 'O07 · Sorteio · roleta girando' },
  { id: 'sorteio-definido', rot: 'O08 · Sorteio · tópico definido' },
  { id: 'quiz', rot: 'O09 · Quiz da Arena (5 questões)' },
  { id: 'quiz-resultado', rot: 'O10 · Quiz · resultado da rodada' },
  { id: 'arena-pontos', rot: 'O11 · Home · pontos voando para a nação' },
  { id: 'arena-fechada', rot: 'O12 · Arena fechada (22h–6h)' },
  { id: 'regras-dica', rot: 'O13 · Regras · dica do “?”' },
  { id: 'regras', rot: 'O13 · Regras · modal aberto' },
  { id: 'classificacao-vazio', rot: 'O14 · Ranking das nações · vazio' },
  { id: 'classificacao', rot: 'O15 · Ranking das nações' },
  { id: 'classificacao-nacao', rot: 'O16 · Ranking de alunos · sua nação' },
  { id: 'classificacao-escola', rot: 'O16 · Ranking de alunos · sua escola' },
  { id: 'classificacao-ano', rot: 'O16 · Ranking de alunos · seu ano letivo' },
  { id: 'classificacao-turma', rot: 'O16 · Ranking de alunos · sua turma (você no pódio)' },
  { id: 'classificacao-voce-1o', rot: 'O16 · Ranking de alunos · você em 1º' },
  { id: 'classificacao-alunos-vazio', rot: 'O16 · Ranking de alunos · vazio' },
  { id: 'momentos-finais', rot: 'O17 · Momentos finais (apuração)' },
  { id: 'fim-venceu', rot: 'O18 · Pódio das nações · ganhou' },
  { id: 'fim-ranking', rot: 'O18 · Fim · aba Classificação (resultado final)' },
  { id: 'fim-perdeu', rot: 'O19 · Pódio das nações · não ganhou' },
  { id: 'recompensa', rot: 'O20 · Recompensa · Traje dourado' },
  { id: 'recompensa-confete', rot: 'O21 · Recompensa · comemorando (confete)' },
  { id: 'resgatando', rot: 'O22 · Resgatando · para onde quer ir?' },
  { id: 'pos-evento-perfil', rot: 'O23 · Pós-evento · Perfil › Editar avatar' },
  { id: 'pos-evento-home', rot: 'O24 · Pós-evento · Home com “Olimpíadas · Novo!”' },
  { id: 'ranking-final', rot: 'O25 · Ranking final (pós-evento)' },
  { id: 'ranking-final-alunos', rot: 'O25 · Ranking final · alunos (pós-evento)' },
  { id: 'podio-final', rot: 'O25 · Pódio final só leitura (pós-evento)' },
]

/** fase do evento que cada atalho precisa */
const FASE_DA_TELA: Record<string, FaseOlimpiadas> = {
  'onboarding-1': 'abertura',
  'onboarding-2': 'abertura',
  'onboarding-3': 'abertura',
  'arena-fechada': 'fechada',
  'momentos-finais': 'finais',
  'fim-venceu': 'venceu',
  'fim-ranking': 'venceu',
  recompensa: 'venceu',
  'recompensa-confete': 'venceu',
  resgatando: 'venceu',
  'fim-perdeu': 'perdeu',
}
/** atalhos de depois do evento (plataforma normal) */
const POS_EVENTO = new Set(['pos-evento-perfil', 'pos-evento-home', 'ranking-final', 'ranking-final-alunos', 'podio-final'])

export default function Modulo() {
  const { c, set, rota, podeVoltar, setOlimpiadas, abrirPainel } = useSquad()
  const [m, setM] = useOlimp()
  const o = c.olimpiadas
  const t = rota.tela
  const p = (rota.p ?? {}) as Record<string, unknown>
  const feito = useRef<string | null>(null)

  /* ---------- ajuste do estado quando a tela é aberta direto por atalho (só na entrada, com guarda) */
  const inicial = !podeVoltar && !!t && feito.current !== t
  const faseAlvo = t ? FASE_DA_TELA[t] : undefined
  const precisaFase = inicial && o.ativa && !!faseAlvo && o.fase !== faseAlvo
  const precisaPos = inicial && POS_EVENTO.has(t!) && (t!.startsWith('pos-evento') || o.ativa || !o.encerrou)
  const precisaPontos = inicial && t === 'arena-pontos' && m.animarDe === null
  const precisaVoce = inicial && t === 'classificacao-voce-1o' && m.pontos < 1300
  const ajustando = precisaFase || precisaPos || precisaPontos || precisaVoce

  useLayoutEffect(() => {
    if (!ajustando || !t) return
    feito.current = t
    if (precisaFase) set((x) => void (x.olimpiadas.fase = faseAlvo!))
    if (precisaPontos)
      setM((v) => {
        v.animarDe = v.pontos
        v.pontos += 100
        v.nacoes[c.usuario.nacao] += 100
      })
    if (precisaVoce) setM((v) => void (v.pontos = 1300))
    if (precisaPos) {
      set((x) => void (x.olimpiadas.fase = 'venceu'))
      setM((v) => void (v.trajeResgatado = true))
      const destino = t === 'pos-evento-perfil' ? { mod: 'perfil', tela: 'avatar', p: { novoItem: 'armadura-olimpica' } } : t === 'pos-evento-home' ? { mod: 'home' } : { mod: 'olimpiadas', tela: t }
      setOlimpiadas(false, { encerrou: true, destino })
    }
  })
  useLayoutEffect(() => {
    if (!ajustando && t && !podeVoltar) feito.current = t
  })

  /* ---------- O06: abre o menu da casca (sidebar do evento aberta) */
  useEffect(() => {
    if (t !== 'sidebar-aberta' || podeVoltar) return
    const id = window.setTimeout(() => abrirPainel('menu'), 350)
    return () => window.clearTimeout(id)
  }, [t, podeVoltar, abrirPainel])

  if (ajustando) return null

  /* ---------- evento desligado */
  if (!o.ativa) {
    if (t === 'podio-final' && o.encerrou) return <FimPodio resultado={o.fase === 'perdeu' ? 'perdeu' : 'venceu'} leitura />
    if (o.encerrou) return <Classificacao op={{ final: true, recorte: t === 'ranking-final-alunos' ? 'nacao' : undefined }} />
    return <Desligadas />
  }

  /* ---------- classificação (sidebar do evento) */
  if (t?.startsWith('classificacao') || t === 'fim-ranking') {
    const rec = t.replace('classificacao', '').replace(/^-/, '')
    const op: OpcoesRanking = {
      vazio: rec === 'vazio' || rec === 'alunos-vazio',
      recorte: rec === 'alunos-vazio' ? 'nacao' : rec === 'voce-1o' ? 'turma' : (['nacao', 'escola', 'ano', 'turma'] as const).find((r) => r === rec),
    }
    return <Classificacao key={t} op={op} />
  }

  /* ---------- telas por fase */
  switch (o.fase) {
    case 'abertura': {
      const passo = t?.startsWith('onboarding-') ? Number(t.slice(-1)) - 1 : 0
      return <Onboarding key={t ?? 'onb'} passoInicial={passo} />
    }
    case 'fechada':
      return <ArenaHome key="fechada" fechada op={opHome(t, p)} />
    case 'finais':
      return <MomentosFinais />
    case 'venceu':
      if (t === 'recompensa' || t === 'recompensa-confete' || t === 'resgatando') return <Recompensa key={t} confeteInicial={t === 'recompensa-confete'} resgatando={t === 'resgatando'} />
      return <FimPodio key="venceu" resultado="venceu" />
    case 'perdeu':
      return <FimPodio key="perdeu" resultado="perdeu" />
    default:
      if (t === 'quiz') return <TelaQuiz key={`q${String(p.d)}`} d={typeof p.d === 'number' ? p.d : DESAFIO_EXEMPLO} />
      if (t === 'quiz-resultado') return <TelaResultado />
      return <ArenaHome key="aberta" op={opHome(t, p)} />
  }
}

function opHome(t: string | undefined, p: Record<string, unknown>): OpcoesHome {
  return {
    info: t === 'arena-info',
    regras: t === 'regras',
    regrasDica: t === 'regras-dica',
    sorteio: t === 'sorteio' || p.sortear ? 'girando' : t === 'sorteio-definido' ? 'definido' : undefined,
    portoes: !!p.portoes,
  }
}

/** módulo aberto com o evento desligado e sem edição encerrada */
function Desligadas() {
  const { ir, setOlimpiadas } = useSquad()
  return (
    <div className="sq-pagina">
      <div className="sq-card ol-desligadas">
        <img src="./squad/olimpiadas/icone-trofeu.webp" alt="" />
        <h1 className="sq-h2">As Olimpíadas não estão acontecendo agora</h1>
        <p className="sq-sub">Quando o evento começar, a Arena abre para todos os Exploradores. Fique de olho!</p>
        <div className="ol-desligadas__acoes">
          <Botao ic={<Home />} onClick={() => ir('home')}>
            Ir para a home
          </Botao>
          <Botao v="contorno" ic={<CalendarClock />} onClick={() => setOlimpiadas(true, { fase: 'abertura' })}>
            Ligar o evento (protótipo)
          </Botao>
        </div>
      </div>
    </div>
  )
}
