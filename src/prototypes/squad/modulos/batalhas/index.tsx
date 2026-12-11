// Módulo Batalhas · Squad (Figma CBE2pVYJ87snfxG0MljrHW): Batalha Vs. (colegas, 24 h para o oponente, rankings)
// e Batalha Solo (contra o Mistério, resultado na hora). Atalhos: #/p/squad?screen=batalhas.<id> (ver TELAS).
import { useCallback, useMemo } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Passos } from './comum'
import { HIST_SOLO, HIST_VS, type Andamento, type DiscId } from './dados'
import { ARENA_BATALHAS, partidaDe, partidaDemo, useArena, useResolverPendentes, type DiscReal, type Modo, type Partida, type Res } from './estado'
import { EscolherDisciplina, EscolherOponente } from './oponente'
import { Preparando, QuizBatalha, Resultado, RevisarQuestao } from './partida'
import { TelaAndamento, TelaEscolha, TelaHistorico, TelaHomeVs, TelaRanking, TelaSoloHome } from './telas'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'escolha', rot: 'Escolha do tipo de batalha (com desafio da Beatriz)' },
  { id: 'vs', rot: 'Batalha Vs. · Home' },
  { id: 'vs-vazia', rot: 'Batalha Vs. · Home vazia' },
  { id: 'vs-tipo', rot: 'Batalha Vs. · Como você quer batalhar?' },
  { id: 'andamento', rot: 'Batalha Vs. · Batalhas em andamento' },
  { id: 'historico', rot: 'Batalha Vs. · Histórico' },
  { id: 'desafio', rot: 'Batalha Vs. · Aceitar desafio da Beatriz (Preparando)' },
  { id: 'oponente', rot: 'Passo 1 · Escolher oponente (grade)' },
  { id: 'oponente-lista', rot: 'Passo 1 · Escolher oponente (lista)' },
  { id: 'oponente-selecionado', rot: 'Passo 1 · Oponente selecionado' },
  { id: 'oponente-surpresa', rot: 'Passo 1 · Oponente Surpresa selecionado' },
  { id: 'oponente-turma', rot: 'Passo 1 · Trocar turma (lista aberta)' },
  { id: 'oponente-nacao', rot: 'Passo 1 · De qual nação?' },
  { id: 'oponente-filtro', rot: 'Passo 1 · Filtro Yugen' },
  { id: 'oponente-vazio', rot: 'Passo 1 · Busca sem resultado' },
  { id: 'disciplina', rot: 'Passo 2 · Escolher disciplina' },
  { id: 'disciplina-selecionada', rot: 'Passo 2 · Disciplina selecionada' },
  { id: 'preparando', rot: 'Passo 3 · Preparando (entrada VS)' },
  { id: 'pronta', rot: 'Passo 3 · Disciplina revelada' },
  { id: 'preparando-surpresa', rot: 'Passo 3 · Oponente e disciplina surpresa' },
  { id: 'quiz', rot: 'Quiz Vs. · oponente joga depois' },
  { id: 'quiz-desafio', rot: 'Quiz Vs. · desafio recebido (oponente já jogou)' },
  { id: 'quiz-sair', rot: 'Quiz Vs. · Sair da batalha?' },
  { id: 'venceu', rot: 'Resultado Vs. · Venceu' },
  { id: 'perdeu', rot: 'Resultado Vs. · Perdeu' },
  { id: 'empate', rot: 'Resultado Vs. · Empate' },
  { id: 'aguardando', rot: 'Resultado Vs. · Aguardando oponente (resolve sozinho)' },
  { id: 'aguardando-astra', rot: 'Resultado Vs. · Aguardando oponente Astra' },
  { id: 'regras', rot: 'Resultado Vs. · Como funciona a Batalha VS' },
  { id: 'revanche', rot: 'Resultado Vs. · Pronto para tentar de novo?' },
  { id: 'revisar', rot: 'Revisar · Revise suas questões' },
  { id: 'revisar-certa', rot: 'Revisar · Questão certa' },
  { id: 'revisar-errada', rot: 'Revisar · Questão errada' },
  { id: 'revisar-solucao', rot: 'Revisar · Solução' },
  { id: 'ranking', rot: 'Ranking · Alunos' },
  { id: 'ranking-voce-1o', rot: 'Ranking · Você em 1º' },
  { id: 'ranking-minha-turma', rot: 'Ranking · Minha turma' },
  { id: 'ranking-vazio', rot: 'Ranking · Alunos vazio' },
  { id: 'ranking-turmas', rot: 'Ranking · Turmas' },
  { id: 'ranking-turmas-vazio', rot: 'Ranking · Turmas vazio' },
  { id: 'solo', rot: 'Batalha Solo · Home' },
  { id: 'solo-vazia', rot: 'Batalha Solo · Home vazia' },
  { id: 'solo-historico', rot: 'Batalha Solo · Histórico' },
  { id: 'solo-disciplina', rot: 'Batalha Solo · Escolher disciplina' },
  { id: 'solo-preparando', rot: 'Batalha Solo · Preparando' },
  { id: 'solo-pronta', rot: 'Batalha Solo · Disciplina revelada' },
  { id: 'solo-quiz', rot: 'Batalha Solo · Quiz (Mistério ao vivo)' },
  { id: 'solo-quiz-sair', rot: 'Batalha Solo · Sair da batalha?' },
  { id: 'solo-venceu', rot: 'Batalha Solo · Venceu' },
  { id: 'solo-perdeu', rot: 'Batalha Solo · Perdeu' },
  { id: 'solo-revanche', rot: 'Batalha Solo · Achou que seria fácil?' },
]

const PASSOS_VS = ['Escolher oponente', 'Escolher disciplina', 'Iniciar batalha Vs.']
const PASSOS_SOLO = ['Escolher disciplina', 'Iniciar Batalha Solo']

export default function Modulo() {
  const { rota, tela, voltar } = useSquad()
  const arena = useArena('batalhas', ARENA_BATALHAS)
  const { a } = arena
  const p = useMemo(() => rota.p ?? {}, [rota.p])
  const t = rota.tela ?? (p.modo === 'vs' ? 'vs' : p.modo === 'solo' ? 'solo' : 'escolha')
  useResolverPendentes(arena, !['resultado', 'quiz', 'aguardando', 'aguardando-astra'].includes(t))

  /** aceitar um desafio / continuar uma batalha "Sua vez" */
  const aceitar = useCallback(
    (i: Andamento) => {
      if (i.partida && a.partidas[i.partida] && a.partidas[i.partida].respostas.length < 5) return tela('quiz', { pid: i.partida })
      tela('preparando', { modo: 'vs', op: i.op, disc: i.disc, andamento: i.id, conhecido: i.opAcertos })
    },
    [a.partidas, tela],
  )
  const iniciar = (modo: Modo, extra: { andamento?: string; conhecido?: number }) => (op: string, disc: DiscReal) => {
    const nova = arena.criar({ modo, op, disc, andamento: extra.andamento, delesConhecido: extra.conhecido })
    tela('quiz', { pid: nova.id })
  }

  const desafioBeatriz = a.andamento.find((i) => i.id === 'and-beatriz')
  const conhecido = typeof p.conhecido === 'number' ? p.conhecido : undefined

  switch (t) {
    case 'vs':
    case 'vs-vazia':
    case 'vs-tipo':
      return <TelaHomeVs key={t} a={a} vazia={t === 'vs-vazia'} tipoAberto={t === 'vs-tipo' || !!p.tipo} aceitar={aceitar} />
    case 'andamento':
      return <TelaAndamento a={a} aceitar={aceitar} voltar={() => tela('vs')} />
    case 'historico':
      return <TelaHistorico lista={a.historico.length ? a.historico : HIST_VS} titulo="Histórico de Batalhas Vs." voltar={() => tela('vs')} rotVoltar="Voltar para Batalha Vs." aoAbrir={(r) => tela('resultado', { reg: r.id, modo: 'vs' })} />
    case 'solo-historico':
      return <TelaHistorico solo lista={a.solo.length ? a.solo : HIST_SOLO} titulo="Histórico de Batalhas Solo" voltar={() => tela('solo')} rotVoltar="Voltar para Batalha Solo" aoAbrir={(r) => tela('resultado', { reg: r.id, modo: 'solo' })} />
    case 'desafio':
      return desafioBeatriz ? (
        <div className="sq-pagina bt-pg">
          <Preparando key="desafio" cenario="nave" op={desafioBeatriz.op} disc={desafioBeatriz.disc} aoVoltar={() => tela('vs')} aoIniciar={iniciar('vs', { andamento: desafioBeatriz.id, conhecido: desafioBeatriz.opAcertos })} />
        </div>
      ) : (
        <TelaHomeVs a={a} aceitar={aceitar} />
      )
    case 'oponente':
    case 'oponente-lista':
    case 'oponente-selecionado':
    case 'oponente-surpresa':
    case 'oponente-turma':
    case 'oponente-nacao':
    case 'oponente-filtro':
    case 'oponente-vazio':
      return (
        <div className="sq-pagina bt-pg">
          <EscolherOponente
            key={t}
            comTurma
            passos={<Passos passos={PASSOS_VS} atual={0} />}
            inicial={{
              vista: t === 'oponente-lista' ? 'lista' : 'grade',
              sel: t === 'oponente-selecionado' ? 'ana-oliveira' : t === 'oponente-surpresa' ? 'surpresa' : (p.op as string | undefined),
              menuTurma: t === 'oponente-turma',
              folhaNacao: t === 'oponente-nacao',
              nacao: t === 'oponente-filtro' ? 'yugen' : undefined,
              busca: t === 'oponente-vazio' ? 'Zé Ninguém' : undefined,
            }}
            aoVoltar={() => tela('vs')}
            aoContinuar={(op) => tela('disciplina', { op })}
          />
        </div>
      )
    case 'disciplina':
    case 'disciplina-selecionada':
      return (
        <div className="sq-pagina bt-pg">
          <EscolherDisciplina
            key={t}
            passos={<Passos passos={PASSOS_VS} atual={1} />}
            titulo="Escolha a disciplina da Batalha Vs."
            inicial={t === 'disciplina-selecionada' ? 'matematica' : (p.disc as DiscId | undefined)}
            aoVoltar={() => (p.rapida ? tela('vs') : tela('oponente', { op: p.op }))}
            aoContinuar={(d) => tela('preparando', { modo: 'vs', op: p.op ?? 'surpresa', disc: d })}
          />
        </div>
      )
    case 'preparando':
    case 'pronta':
    case 'preparando-surpresa':
      return (
        <div className="sq-pagina bt-pg">
          <Preparando
            key={t + JSON.stringify(p)}
            cenario="nave"
            op={t === 'preparando-surpresa' ? 'surpresa' : ((p.op as string) ?? 'bruno-tamburro')}
            disc={t === 'preparando-surpresa' ? 'surpresa' : ((p.disc as DiscId) ?? 'matematica')}
            pronta={t === 'pronta'}
            aoVoltar={() => (p.andamento ? tela('vs') : tela('disciplina', { op: p.op }))}
            aoIniciar={iniciar('vs', { andamento: p.andamento as string | undefined, conhecido })}
          />
        </div>
      )
    case 'solo-disciplina':
      return (
        <div className="sq-pagina bt-pg">
          <EscolherDisciplina passos={<Passos passos={PASSOS_SOLO} atual={0} />} titulo="Escolha a disciplina da Batalha Solo" inicial={p.disc as DiscId | undefined} aoVoltar={() => tela('solo')} aoContinuar={(d) => tela('solo-preparando', { disc: d })} />
        </div>
      )
    case 'solo-preparando':
    case 'solo-pronta':
      return (
        <div className="sq-pagina bt-pg">
          <Preparando key={t + JSON.stringify(p)} cenario="misterio" op="misterio" disc={(p.disc as DiscId) ?? 'matematica'} pronta={t === 'solo-pronta'} aoVoltar={() => tela('solo-disciplina', { disc: p.disc })} aoIniciar={iniciar('solo', {})} />
        </div>
      )
    case 'quiz':
    case 'quiz-desafio':
    case 'quiz-sair':
    case 'solo-quiz':
    case 'solo-quiz-sair':
      return <TelaQuiz key={t + String(p.pid)} t={t} p={p} arena={arena} />
    case 'resultado':
    case 'venceu':
    case 'perdeu':
    case 'empate':
    case 'aguardando':
    case 'aguardando-astra':
    case 'regras':
    case 'revanche':
    case 'revisar':
    case 'solo-venceu':
    case 'solo-perdeu':
    case 'solo-revanche': {
      const solo = t.startsWith('solo') || p.modo === 'solo'
      const resAtalho: Record<string, Res> = { venceu: 'venceu', perdeu: 'perdeu', empate: 'empate', aguardando: 'aguardando', 'aguardando-astra': 'aguardando', regras: 'venceu', revanche: 'perdeu', revisar: 'venceu', 'solo-venceu': 'venceu', 'solo-perdeu': 'perdeu', 'solo-revanche': 'perdeu' }
      const partida = partidaDe(a, t === 'resultado' ? p : { ...p, res: resAtalho[t], modo: solo ? 'solo' : 'vs', op: t === 'aguardando-astra' ? 'lucas-rufino' : t === 'aguardando' ? 'maria-costa' : p.op }, solo ? 'solo' : 'vs')
      const ps = partida.modo === 'solo'
      return (
        <Resultado
          key={t + partida.id}
          partida={partida}
          cenario={ps ? 'misterio' : 'nave'}
          rotVoltar="Voltar para batalha"
          modalInicial={t === 'regras' ? 'regras' : t === 'revanche' || t === 'solo-revanche' ? 'revanche' : t === 'revisar' ? 'revisar' : undefined}
          aoVoltar={() => tela(ps ? 'solo' : 'vs')}
          aoRevanche={() => tela(ps ? 'solo-preparando' : 'preparando', { modo: partida.modo, op: partida.op, disc: partida.disc })}
          aoRevisar={(i) => tela('revisar-questao', { ...(t === 'resultado' ? p : { res: resAtalho[t], modo: ps ? 'solo' : 'vs', op: partida.op }), pid: partida.id, i })}
          aoResolver={arena.resolver}
        />
      )
    }
    case 'revisar-questao':
    case 'revisar-certa':
    case 'revisar-errada':
    case 'revisar-solucao': {
      const partida = partidaDe(a, t === 'revisar-questao' ? p : { res: 'venceu', modo: 'vs' }, 'vs')
      const i = t === 'revisar-errada' ? 1 : typeof p.i === 'number' ? p.i : 0
      return <RevisarQuestao key={t + i} partida={partida} i={i} solucaoAberta={t === 'revisar-solucao'} aoVoltar={() => (t === 'revisar-questao' ? voltar() : tela('venceu'))} />
    }
    case 'ranking':
    case 'ranking-voce-1o':
    case 'ranking-minha-turma':
    case 'ranking-vazio':
    case 'ranking-turmas':
    case 'ranking-turmas-vazio':
      return <TelaRanking key={t} a={a} aba={t.startsWith('ranking-turmas') ? 'turmas' : 'alunos'} filtro={t === 'ranking-minha-turma' ? 'minha' : 'todas'} vazio={t.endsWith('vazio')} eu1={t === 'ranking-voce-1o'} />
    case 'solo':
    case 'solo-vazia':
      return <TelaSoloHome key={t} a={a} vazia={t === 'solo-vazia'} />
    default:
      return <TelaEscolha a={a} aceitar={aceitar} />
  }
}

/* ------------------------------------------------------------------ quiz (Vs. e Solo) */
function TelaQuiz({ t, p, arena }: { t: string; p: Record<string, unknown>; arena: ReturnType<typeof useArena> }) {
  const { tela, aviso } = useSquad()
  const { a } = arena
  const solo = t.startsWith('solo')
  const partida = useMemo<Partida>(() => {
    if (typeof p.pid === 'string' && a.partidas[p.pid]) return a.partidas[p.pid]
    const base = partidaDemo({ modo: solo ? 'solo' : 'vs', res: 'aguardando', op: t === 'quiz-desafio' ? 'beatriz-lima' : solo ? 'misterio' : 'bruno-tamburro', disc: 'ciencias', id: `demo-quiz-${t}` })
    return { ...base, respostas: [], meus: 0, tempo: 0, premiado: false, resolveEm: undefined, delesConhecido: t === 'quiz-desafio' ? 3 : undefined, andamento: t === 'quiz-desafio' ? 'and-beatriz' : undefined, id: `quiz-${Date.now().toString(36)}` }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const ps = partida.modo === 'solo'
  return (
    <QuizBatalha
      partida={partida}
      modoOp={ps ? 'aovivo' : partida.delesConhecido !== undefined ? 'jogou' : 'depois'}
      sairAberto={t.endsWith('-sair')}
      sairTexto={ps ? 'O progresso dessa batalha será perdido se você sair agora.' : 'Suas respostas ficam salvas. Só o progresso desta questão será perdido se você sair agora.'}
      aoSair={(respostas, tempo) => {
        if (!ps && respostas.length > 0) {
          arena.pausar(partida, respostas, tempo)
          aviso('info', 'Batalha salva', 'Continue quando quiser em "Sua vez de batalhar".')
        }
        tela(ps ? 'solo' : 'vs')
      }}
      aoTerminar={(respostas, tempo) => {
        const fim = arena.concluir(partida, respostas, tempo)
        tela('resultado', { pid: fim.id, modo: fim.modo })
      }}
    />
  )
}
