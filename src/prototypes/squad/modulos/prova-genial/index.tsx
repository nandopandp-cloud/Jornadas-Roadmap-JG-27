// Módulo Prova Genial · Squad (Figma 9vEVlpuGZRlVqbkwZffwMB; poderes rcKoKnF25iNUvN8YbhN0fq).
// Fluxo: missão (vinda de Escolas com { id } ou sem id = atividade a1 "Frações e números decimais")
// → escolha da matéria (prova com várias) → questões com cronômetro, poderes e antifraude → resultado.
// Atalhos: #/p/squad?screen=prova-genial.<id> (ver TELAS). Cada atalho semeia uma sessão coerente.
import { useCallback, useMemo } from 'react'
import { useModulo, useSquad } from '../../nucleo/estado'
import { PROVAS, corrigir, provaPorId, sessaoNova, type BaseTela, type Ctl, type EstadoModulo, type Prova, type Sessao } from './dados'
import './prova-genial.css'
import { TelaQuestao } from './tela-questao'
import { TelaResultado } from './tela-resultado'
import { TelaMaterias, TelaMissao } from './telas-missao'

type Preset = { rot: string; base: BaseTela; prova?: keyof typeof PROVAS; camada?: string; semear?: (p: Prova, s: Sessao) => void }

const MIN = 60 * 1000
/** prova em andamento com o tempo cheio (menos 1 s, como no Figma) */
const andamento = (p: Prova, s: Sessao, restanteMs = p.duracao * 1000 - 1000) => {
  s.status = 'andamento'
  s.fimEm = Date.now() + restanteMs
}
/** responde questões: certas = índices que acertam; as demais da lista erram */
const responder = (p: Prova, s: Sessao, idx: number[], certas: number[] = idx) => {
  for (const i of idx) {
    const q = p.questoes[i]
    if (!q) continue
    if (q.tipo === 'multipla') {
      const errada = q.alternativas.find((a) => a.id !== q.correta)!.id
      s.respostas[q.id] = { alt: certas.includes(i) ? q.correta : errada }
    } else if (q.tipo === 'discursiva') {
      s.respostas[q.id] = { texto: certas.includes(i) ? (q.exemploFala ?? 'Resposta completa.') : 'Porque o rio tinha muita água.' }
    }
  }
}
const concluida = (_p: Prova, s: Sessao, fim: Sessao['fim'], tempoUsado: number) => {
  s.status = 'concluida'
  s.fim = fim
  s.concluidaEm = new Date().toLocaleDateString('pt-BR')
  s.tempoUsado = tempoUsado
  s.notaLiberada = true
  s.dicaLista = true
}
const q1 = (p: Prova) => p.questoes[0].id

const PRESETS: Record<string, Preset> = {
  missao: { rot: 'Missão · não iniciada (Frações e números decimais)', base: 'missao' },
  'missao-egito': { rot: 'Missão · não iniciada, várias matérias (Grande viagem ao Egito)', base: 'missao', prova: 'egito' },
  topicos: { rot: 'Missão · folha Tópicos avaliados', base: 'missao', prova: 'egito', camada: 'topicos' },
  materias: { rot: 'Escolher matéria (prova com várias matérias)', base: 'materias', prova: 'egito' },
  questao: { rot: 'Questão 1 · padrão com dica da lista (primeiro acesso)', base: 'questao', semear: (p, s) => andamento(p, s) },
  'questao-respondida': {
    rot: 'Questão 2 · com a 1 respondida (Anterior habilitado)',
    base: 'questao',
    semear: (p, s) => {
      andamento(p, s, 52 * MIN)
      responder(p, s, [0])
      s.atual = 1
      s.dicaLista = true
    },
  },
  'questao-egito': { rot: 'Questão de prova com várias matérias (selo da matéria)', base: 'questao', prova: 'egito', semear: (p, s) => andamento(p, s) },
  'questao-escrita': {
    rot: 'Questão de resposta escrita (História)',
    base: 'questao',
    prova: 'egito',
    semear: (p, s) => {
      andamento(p, s, 3 * 60 * MIN)
      responder(p, s, [0, 1, 2])
      s.atual = 3
      s.dicaLista = true
    },
  },
  'poder-escolha': { rot: 'Poderes · folha Escolha um poder', base: 'questao', camada: 'poderes', semear: (p, s) => (andamento(p, s), (s.dicaLista = true)) },
  'poder-selecionado': { rot: 'Poderes · Luz Cósmica selecionada', base: 'questao', camada: 'poderes:luz-cosmica', semear: (p, s) => (andamento(p, s), (s.dicaLista = true)) },
  'poder-luz': {
    rot: 'Poderes · Luz Cósmica ativada (modal)',
    base: 'questao',
    camada: 'ativado',
    semear: (p, s) => {
      andamento(p, s)
      s.dicaLista = true
      s.poderes[q1(p)] = 'luz-cosmica'
    },
  },
  'poder-luz-ativa': {
    rot: 'Poderes · questão com Luz Cósmica ativa',
    base: 'questao',
    semear: (p, s) => {
      andamento(p, s)
      s.dicaLista = true
      s.poderes[q1(p)] = 'luz-cosmica'
    },
  },
  'poder-luz-salvo': {
    rot: 'Poderes · Você foi salvo pela Luz Cósmica!',
    base: 'questao',
    camada: 'luz-salvo',
    semear: (p, s) => {
      andamento(p, s)
      s.dicaLista = true
      s.poderes[q1(p)] = 'luz-cosmica'
      s.luzSalvou[q1(p)] = true
      s.respostas[q1(p)] = { eliminadas: ['b'] }
    },
  },
  'poder-missao': {
    rot: 'Poderes · Missão Arriscada ativada (modal)',
    base: 'questao',
    camada: 'ativado',
    semear: (p, s) => {
      andamento(p, s)
      s.dicaLista = true
      s.poderes[q1(p)] = 'missao-arriscada'
    },
  },
  'poder-cartas': {
    rot: 'Poderes · Cartas da Verdade ativada (modal)',
    base: 'questao',
    camada: 'ativado',
    semear: (p, s) => {
      andamento(p, s)
      s.dicaLista = true
      s.poderes[q1(p)] = 'cartas-da-verdade'
    },
  },
  'poder-cartas-revelada': {
    rot: 'Poderes · carta virada (alternativa marcada está errada)',
    base: 'questao',
    semear: (p, s) => {
      andamento(p, s)
      s.dicaLista = true
      s.poderes[q1(p)] = 'cartas-da-verdade'
      s.respostas[q1(p)] = { alt: 'b' }
      s.carta[q1(p)] = 'b'
    },
  },
  'poder-ultimo': {
    rot: 'Poderes · aviso Resta apenas 1 poder',
    base: 'questao',
    semear: (p, s) => {
      andamento(p, s, 50 * MIN)
      responder(p, s, [0])
      s.poderes[q1(p)] = 'luz-cosmica'
      s.atual = 1
      s.dicaLista = true
    },
  },
  'poder-esgotado': {
    rot: 'Poderes · sem poderes + modal Seus poderes acabaram!',
    base: 'questao',
    camada: 'esgotados',
    semear: (p, s) => {
      andamento(p, s, 41 * MIN)
      responder(p, s, [0, 1])
      s.poderes[p.questoes[0].id] = 'luz-cosmica'
      s.poderes[p.questoes[1].id] = 'cartas-da-verdade'
      s.atual = 2
      s.dicaLista = true
    },
  },
  progresso: {
    rot: 'Folha Progresso da avaliação (poder usado na 1)',
    base: 'questao',
    camada: 'progresso',
    semear: (p, s) => {
      andamento(p, s, 55 * MIN)
      responder(p, s, [0])
      s.poderes[q1(p)] = 'luz-cosmica'
      s.dicaLista = true
    },
  },
  'progresso-egito': {
    rot: 'Folha Progresso agrupada por matéria (Egito)',
    base: 'questao',
    prova: 'egito',
    camada: 'progresso',
    semear: (p, s) => {
      andamento(p, s, 3 * 60 * MIN)
      responder(p, s, [0, 1, 2, 4])
      s.atual = 5
      s.dicaLista = true
    },
  },
  'ultima-pendencias': {
    rot: 'Última questão com pendências (Próximo leva à 3, 5 e 6)',
    base: 'questao',
    semear: (p, s) => {
      andamento(p, s, 35 * MIN)
      responder(p, s, [0, 1, 3, 6, 7, 8, 9])
      s.atual = 9
      s.dicaLista = true
    },
  },
  'progresso-pendencia': {
    rot: 'Folha Progresso com alerta de questões sem resposta',
    base: 'questao',
    camada: 'progresso',
    semear: (p, s) => {
      andamento(p, s, 35 * MIN)
      responder(p, s, [0, 1, 3, 6, 7, 8, 9])
      s.atual = 9
      s.dicaLista = true
    },
  },
  'ultima-questao': {
    rot: 'Última questão · todas respondidas (Finalizar)',
    base: 'questao',
    semear: (p, s) => {
      andamento(p, s, 31 * MIN)
      responder(p, s, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 1, 2, 4, 5, 6, 8, 9])
      s.atual = 9
      s.dicaLista = true
    },
  },
  sair: { rot: 'Modal Espere um pouco! (sair)', base: 'questao', camada: 'sair', semear: (p, s) => (andamento(p, s, 48 * MIN), (s.dicaLista = true)) },
  'timer-alerta': { rot: 'Cronômetro em alerta (≤ 30 min)', base: 'questao', semear: (p, s) => (andamento(p, s, 29 * MIN + 59000), responder(p, s, [0, 1, 2]), (s.atual = 3), (s.dicaLista = true)) },
  'sair-alerta': { rot: 'Modal sair com tempo em alerta', base: 'questao', camada: 'sair', semear: (p, s) => (andamento(p, s, 29 * MIN + 59000), (s.dicaLista = true)) },
  'aviso-bloqueio': {
    rot: 'Antifraude · Sua prova será bloqueada (2ª saída)',
    base: 'questao',
    camada: 'aviso-bloqueio',
    semear: (p, s) => {
      andamento(p, s, 44 * MIN)
      responder(p, s, [0, 1])
      s.atual = 2
      s.saidas = 2
      s.dicaLista = true
    },
  },
  bloqueada: {
    rot: 'Antifraude · Prova bloqueada! (3ª saída, enviada)',
    base: 'questao',
    camada: 'bloqueada',
    semear: (p, s) => {
      andamento(p, s, 40 * MIN)
      responder(p, s, [0, 1, 2, 3], [0, 2, 3])
      s.atual = 4
      s.saidas = 3
      s.bloqueada = true
      s.dicaLista = true
    },
  },
  'missao-continuar': {
    rot: 'Missão · continuar prova (1 saída, tempo correndo)',
    base: 'missao',
    semear: (p, s) => {
      andamento(p, s, 38 * MIN)
      responder(p, s, [0, 1, 2, 3])
      s.atual = 4
      s.saidas = 1
      s.dicaLista = true
    },
  },
  'prazo-encerrando': {
    rot: 'Voltou com o prazo encerrando (19 s → tempo esgotado)',
    base: 'questao',
    semear: (p, s) => {
      andamento(p, s, 19000)
      responder(p, s, [0, 1, 2, 3, 4, 5], [0, 1, 3, 5])
      s.atual = 6
      s.dicaLista = true
    },
  },
  'tempo-esgotado': {
    rot: 'Modal Tempo esgotado!',
    base: 'questao',
    camada: 'tempo',
    semear: (p, s) => {
      andamento(p, s, 0)
      responder(p, s, [0, 1, 2, 3, 4, 5], [0, 1, 3, 5])
      s.atual = 6
      s.dicaLista = true
    },
  },
  conexao: { rot: 'Modal Conexão perdida', base: 'questao', camada: 'conexao', semear: (p, s) => (andamento(p, s, 47 * MIN), (s.dicaLista = true)) },
  'sem-conexao': { rot: 'Modal Ainda sem conexão!', base: 'questao', camada: 'sem-conexao', semear: (p, s) => (andamento(p, s, 47 * MIN), (s.dicaLista = true)) },
  reportar: { rot: 'Reportar problema na questão', base: 'questao', camada: 'reportar', semear: (p, s) => (andamento(p, s, 47 * MIN), (s.dicaLista = true)) },
  resultado: {
    rot: 'Resultado · nota liberada (7 de 10, com poderes)',
    base: 'resultado',
    semear: (p, s) => {
      responder(p, s, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 1, 2, 4, 5, 6, 8])
      s.poderes[p.questoes[0].id] = 'luz-cosmica'
      s.poderes[p.questoes[4].id] = 'missao-arriscada'
      concluida(p, s, 'enviada', 41 * 60 + 12)
      s.premio = { pontos: corrigir(p, s).pontos }
    },
  },
  'resultado-egito': {
    rot: 'Resultado · várias matérias (acertos por matéria, parcial)',
    base: 'resultado',
    prova: 'egito',
    semear: (p, s) => {
      responder(p, s, [0, 1, 2, 4, 5, 6, 7, 8, 9], [0, 2, 4, 6, 7, 8])
      s.respostas.e4 = { texto: 'Porque nas cheias o rio deixava a terra boa para a agricultura.' }
      s.poderes.e1 = 'luz-cosmica'
      s.poderes.e9 = 'cartas-da-verdade'
      concluida(p, s, 'enviada', 2 * 3600 + 14 * 60)
      s.premio = { pontos: corrigir(p, s).pontos }
    },
  },
  'resultado-enviado': {
    rot: 'Resultado · prova enviada, aguardando correção',
    base: 'resultado',
    prova: 'egito',
    semear: (p, s) => {
      responder(p, s, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 2, 3, 4, 6, 7, 8])
      s.poderes.e1 = 'luz-cosmica'
      s.poderes.e5 = 'cartas-da-verdade'
      concluida(p, s, 'enviada', 4 * 3600)
      s.notaLiberada = false
    },
  },
  'resultado-tempo': {
    rot: 'Resultado · tempo esgotado com respostas',
    base: 'resultado',
    semear: (p, s) => {
      responder(p, s, [0, 1, 2], [0])
      s.poderes[q1(p)] = 'luz-cosmica'
      concluida(p, s, 'tempo', p.duracao)
      s.premio = { pontos: corrigir(p, s).pontos }
    },
  },
  'resultado-bloqueada': {
    rot: 'Resultado · prova bloqueada por saídas (enviada)',
    base: 'resultado',
    semear: (p, s) => {
      responder(p, s, [0, 1, 2, 3], [0, 2, 3])
      s.saidas = 3
      concluida(p, s, 'bloqueada', 19 * 60 + 40)
    },
  },
  'resultado-sem-respostas': {
    rot: 'Resultado · expirada sem respostas',
    base: 'resultado',
    prova: 'egito',
    semear: (p, s) => concluida(p, s, 'expirada', p.duracao),
  },
  detalhes: {
    rot: 'Resultado · folha Detalhes da atividade',
    base: 'resultado',
    prova: 'egito',
    camada: 'detalhes',
    semear: (p, s) => {
      responder(p, s, [0, 1, 2, 4, 5, 6, 7, 8, 9], [0, 2, 4, 6, 7, 8])
      concluida(p, s, 'enviada', 2 * 3600)
    },
  },
  revisao: {
    rot: 'Resultado · revisão de questão (errou)',
    base: 'resultado',
    camada: 'revisao:1',
    semear: (p, s) => {
      responder(p, s, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 2, 4, 5, 6, 8])
      s.poderes[q1(p)] = 'luz-cosmica'
      concluida(p, s, 'enviada', 38 * 60)
      s.premio = { pontos: corrigir(p, s).pontos }
    },
  },
}

export const TELAS: { id: string; rot: string }[] = Object.entries(PRESETS).map(([id, p]) => ({ id, rot: p.rot }))

const clonar = <T,>(v: T): T => JSON.parse(JSON.stringify(v))

export default function Modulo() {
  const { rota, c, tela } = useSquad()
  const [m, setM] = useModulo<EstadoModulo>('prova-genial', { sessoes: {} })
  const telaId = rota.tela
  const preset = telaId ? PRESETS[telaId] : undefined
  const provaId = (rota.p?.id as string | undefined) ?? preset?.prova ?? 'a1'
  const prova = provaPorId(provaId, c.atividades)

  // sessão semeada pelo atalho (só vale enquanto não existir sessão guardada desta prova)
  const semente = useMemo(() => {
    const s = sessaoNova(prova)
    if (preset?.semear) preset.semear(prova, s)
    else {
      // atividade já concluída/expirada em Escolas: abre o resultado coerente com a nota
      const at = c.atividades.find((a) => a.id === (prova.atividade ?? prova.id))
      if (at?.status === 'concluida') {
        const n = prova.questoes.length
        const certas = Math.round(((at.nota ?? 0) / prova.valor) * n)
        responder(prova, s, prova.questoes.map((_, i) => i), prova.questoes.map((_, i) => i).slice(0, certas))
        concluida(prova, s, 'enviada', Math.round(prova.duracao * 0.6))
        s.concluidaEm = '04/12/2026'
      } else if (at?.status === 'expirada') concluida(prova, s, 'expirada', prova.duracao)
    }
    return s
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [telaId, prova.id])
  const guardada = m.sessoes[prova.id]
  const s = guardada ?? semente

  const mudar = useCallback(
    (f: (s: Sessao) => void) =>
      setM((v) => {
        const x = v.sessoes[prova.id] ?? clonar(semente)
        f(x)
        v.sessoes[prova.id] = x
      }),
    [setM, prova.id, semente],
  )
  const irTela = useCallback((t: BaseTela, p?: Record<string, unknown>) => tela(t, { id: prova.id, ...p }), [tela, prova.id])

  // tela base: a do atalho, ou a que faz sentido para o estado da sessão
  let base: BaseTela = preset?.base ?? (s.status === 'concluida' ? 'resultado' : 'missao')
  let camada0 = guardada ? undefined : preset?.camada
  if (base === 'questao' && s.status === 'concluida') base = 'resultado'
  if (base === 'questao' && s.status === 'nao-iniciada') base = 'missao'
  if (base === 'resultado' && s.status !== 'concluida') base = 'missao'
  if (base === 'materias' && s.status === 'concluida') base = 'resultado'
  // bloqueada e ainda não enviada: mostra o bloqueio
  if (s.status === 'andamento' && s.bloqueada) {
    base = 'questao'
    camada0 = 'bloqueada'
  }

  const ctl: Ctl = { prova, s, mudar, irTela, camada0 }
  const chave = `${base}:${telaId ?? ''}:${prova.id}`
  return (
    <div key={chave} className="pg">
      {base === 'missao' && <TelaMissao {...ctl} />}
      {base === 'materias' && <TelaMaterias {...ctl} />}
      {base === 'questao' && <TelaQuestao {...ctl} />}
      {base === 'resultado' && <TelaResultado {...ctl} />}
    </div>
  )
}
