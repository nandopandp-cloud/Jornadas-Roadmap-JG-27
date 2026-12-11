// Raio-X · questões, professor e estado de cada missão (respostas, timer, resultado).
import type { Atividade } from '../../nucleo/dados'
import type { Questao } from '../../quiz'
import { completo, corrigir, type Valor } from '../../quiz/correcao'
import type { GrupoTopicos, Professor } from '../escolas/comum'
import { extra } from '../escolas/dados'

const mq = (id: string, enunciado: string, alts: string[], correta: number, o: { apoio?: string; img?: string; fonte?: string } = {}): Questao => ({
  id,
  tipo: 'multipla',
  enunciado,
  alternativas: alts.map((texto, i) => ({ id: `${id}-${'abcd'[i]}`, texto })),
  correta: `${id}-${'abcd'[correta]}`,
  ...o,
})

/** 10 questões da "Missão: Explorando a Matemática" (textos do Figma) */
export const QUESTOES_BASE: Questao[] = [
  mq(
    'rx1',
    'Identifique a alternativa que demonstra um impacto na saúde da população causado pela poluição atmosférica.',
    [
      'A poluição atmosférica pode causar problemas respiratórios, como tosse, falta de ar, bronquite e agravamento da asma.',
      'A poluição atmosférica melhora a qualidade do ar e reduz os riscos de doenças respiratórias.',
      'A poluição atmosférica afeta apenas os animais e não causa impactos na saúde humana.',
      'A poluição atmosférica contribui apenas para o aumento da temperatura, sem relação com doenças.',
    ],
    0,
    {
      apoio:
        'A poluição atmosférica é uma ameaça silenciosa que afeta diretamente a saúde humana. Os poluentes presentes no ar, como partículas finas, dióxido de enxofre, óxidos de nitrogênio e ozônio, são inalados diariamente por milhões de pessoas em todo o mundo.',
      img: 'quiz/exemplo-charge-poluicao',
      fonte: 'https://br.pinterest.com/pin/705728204095982051. Acesso: 23/04/2024.',
    },
  ),
  mq('rx2', 'Quanto é 3/4 de 20?', ['12', '15', '16', '5'], 1),
  mq('rx3', 'Qual número decimal representa a fração 7/10?', ['7,10', '0,07', '0,7', '70'], 2),
  mq(
    'rx4',
    'O tempo total de viagem, incluindo a parada para lanche, foi de:',
    ['2 horas', '2 horas e 30 minutos', '3 horas', '1 hora e 30 minutos'],
    1,
    {
      apoio:
        'Um ônibus saiu da rodoviária às 7h15min com destino a uma cidade turística. No caminho, fez uma parada de 30 minutos para o lanche dos passageiros. O ônibus chegou ao destino final às 9h45min.',
      img: 'prova-genial/questao-exemplo-quadro-matematica',
    },
  ),
  mq('rx5', 'Qual é o perímetro de um quadrado com lados de 6 cm?', ['12 cm', '24 cm', '36 cm', '18 cm'], 1),
  mq('rx6', 'Em uma turma de 40 estudantes, 25% usam óculos. Quantos estudantes usam óculos?', ['4', '25', '10', '15'], 2),
  {
    id: 'rx7',
    tipo: 'discursiva',
    apoio: 'Durante o período da República Velha, o Brasil vivenciou um domínio político das oligarquias estaduais, especialmente de São Paulo e Minas Gerais.',
    enunciado: 'O que foi a República do Café com Leite e quais foram as principais características desse período na história do Brasil?',
    chaves: ['acordo|alianca|revez', 'oligarquia|elite', 'coronel|cabresto', 'presidente|presidencia'],
    exemploFala: 'Foi um acordo entre as oligarquias de São Paulo e Minas Gerais para revezar a presidência, com coronelismo e voto de cabresto.',
  },
  mq('rx8', 'Qual fração é equivalente a 1/2?', ['2/3', '3/6', '1/4', '2/5'], 1),
  mq('rx9', 'A área de um retângulo de 8 m por 5 m é:', ['13 m²', '26 m²', '40 m²', '80 m²'], 2),
  mq(
    'rx10',
    'O túnel em formato de cilindro completo se diferencia do escorregador porque:',
    ['possui duas bases circulares inteiras e uma superfície curva fechada.', 'não tem nenhuma superfície curva.', 'é formado apenas por faces planas, como um cubo.', 'tem a forma de um cone, com uma ponta no topo.'],
    0,
    {
      apoio:
        'No projeto de um novo parquinho da escola, a professora de educação física mostrou aos alunos diferentes equipamentos que serão instalados. Entre eles, há um escorregador com formato de meio cilindro e um túnel em formato de cilindro completo. Ao comparar os dois brinquedos, os alunos perceberam algumas diferenças.',
      img: 'quiz/exemplos/cilindro',
    },
  ),
]

/** +10 questões de Geografia (Raio-X de 20 questões, com "CARREGAR MAIS") */
export const QUESTOES_GEO: Questao[] = [
  mq('rg1', 'A forma de relevo elevada e com topo plano, desgastada pela erosão, é o:', ['Planalto', 'Vale', 'Litoral', 'Delta'], 0),
  mq('rg2', 'As planícies são áreas:', ['Muito altas e pontiagudas', 'Planas, onde predomina a sedimentação', 'Sempre cobertas de gelo', 'Formadas só por vulcões'], 1),
  mq('rg3', 'Depressão relativa é uma área:', ['Acima do nível do mar, mais baixa que o entorno', 'Abaixo do nível do mar', 'No fundo do oceano', 'No topo de montanhas'], 0),
  mq('rg4', 'O agente externo que mais modela o relevo brasileiro é:', ['O vento polar', 'A água das chuvas e rios', 'Os terremotos', 'Os vulcões ativos'], 1),
  mq('rg5', 'O Pantanal está localizado principalmente em uma:', ['Cordilheira', 'Planície', 'Montanha', 'Ilha'], 1),
  mq('rg6', 'O ponto mais alto do Brasil é o:', ['Pico da Bandeira', 'Pico da Neblina', 'Monte Roraima', 'Pão de Açúcar'], 1),
  mq('rg7', 'A erosão é o processo de:', ['Desgaste e transporte do solo', 'Formação de vulcões', 'Congelamento de rios', 'Crescimento de florestas'], 0),
  mq('rg8', 'O instrumento que mostra o relevo com curvas de nível é o:', ['Mapa topográfico', 'Globo político', 'Planisfério climático', 'Calendário'], 0),
  mq('rg9', 'Qual região brasileira tem o maior número de planaltos antigos?', ['Somente a Norte', 'Centro-Oeste e Sudeste', 'Nenhuma', 'Apenas o litoral'], 1),
  mq('rg10', 'A Serra do Mar fica próxima:', ['Ao litoral do Sudeste e Sul', 'Ao interior da Amazônia', 'Ao Pantanal', 'Ao sertão nordestino'], 0),
]

export function questoesDe(a: Atividade): Questao[] {
  if (a.id === 'e2') return [...QUESTOES_GEO, ...QUESTOES_BASE]
  return QUESTOES_BASE
}

/* ------------------------------------------------------------------ professor e tópicos */
export function professorDe(a: Atividade, comImagem?: boolean): Professor {
  return {
    nome: a.professor,
    mensagem:
      'Olá, turminha!\n\nNesta atividade, vocês vão aprender mais sobre as pirâmides e descobrir a relação entre História e Matemática. Leia as questões com atenção, responda com calma e aproveite esse momento de aprendizagem.\n\nBoa atividade!',
    imagens: comImagem ? ['prova-genial/foto-piramides-exemplo'] : undefined,
    disciplinas: [a.disciplina],
    comeca: '01/12/2026 às 08:00h',
    termina: extra(a).em ? `${extra(a).em} às 23:59h` : '18/12/2026 às 23:59h',
  }
}

export function topicosDe(a: Atividade): GrupoTopicos[] {
  if (a.disciplina === 'Geografia') return [{ disciplina: 'Geografia', itens: ['Relevo brasileiro: planaltos, planícies e depressões', 'Agentes externos do relevo', 'Leitura de mapas topográficos'] }]
  return [{ disciplina: a.disciplina, itens: ['Pirâmides: geometria espacial e suas aplicações', 'Frações e porcentagens', 'Grandezas e medidas', 'Geometria plana'] }]
}

/* ------------------------------------------------------------------ estado */
export type StatusQ = 'ok' | 'erro' | 'parcial' | 'nao'
export type ProvaRX = {
  /** momento em que começou (ms) */
  inicio?: number
  /** tempo total em segundos */
  duracao: number
  resp: (Valor | null)[]
  atual: number
  /** tooltip da lista já foi visto */
  tooltip: boolean
  /** já passou pela última questão (mostra o alerta de pendências) */
  fimVisto?: boolean
  fim?: { em: string; usado: number; motivo: 'finalizou' | 'tempo' | 'expirou' }
  aval?: number
  texto?: string
}
export type EstRX = { por: Record<string, ProvaRX> }
export const RX_INICIAL: EstRX = { por: {} }
export const DURACAO = 4 * 3600

/** resposta que gera cada situação (para montar exemplos coerentes) */
function respostaPara(q: Questao, s: StatusQ): Valor | null {
  if (s === 'nao') return null
  if (q.tipo === 'multipla') {
    if (s === 'ok') return q.correta
    const errada = q.alternativas.find((x) => x.id !== q.correta && x.id.endsWith('-c')) ?? q.alternativas.find((x) => x.id !== q.correta)
    return errada?.id ?? null
  }
  if (q.tipo === 'discursiva') {
    if (s === 'ok') return 'Foi um acordo entre as oligarquias de São Paulo e Minas Gerais para revezar a presidência da República, sustentado pelo coronelismo e pelo voto de cabresto.'
    if (s === 'parcial') return 'A República do Café com Leite foi um acordo entre São Paulo e Minas Gerais pra revezar o poder. São Paulo mandava na produção de café e Minas na de leite, por isso o nome.'
    return 'Foi uma época em que o Brasil exportava muito leite e café para a Europa.'
  }
  return null
}

const ABRV: Record<string, StatusQ> = { o: 'ok', e: 'erro', p: 'parcial', n: 'nao' }
const padraoResp = (qs: Questao[], padrao: string) => qs.map((q, i) => respostaPara(q, ABRV[padrao[i] ?? 'n']))

/** padrões dos exemplos (o = acertou, e = errou, p = parcial, n = não respondeu) */
const PADROES: Record<string, string> = {
  f1: 'onnneepooo',
  f2: 'eonnnnnnnn',
  f15: 'ooooeoooeo',
  f21: 'oooeooopoo',
}

const cache = new Map<string, ProvaRX>()
/** estado salvo da missão ou um padrão coerente com o status da atividade */
export function provaDe(a: Atividade, st: EstRX): ProvaRX {
  const s = st.por[a.id]
  if (s) return s
  const c = cache.get(a.id)
  if (c) return c
  const qs = questoesDe(a)
  let p: ProvaRX = { duracao: DURACAO, resp: qs.map(() => null), atual: 0, tooltip: false }
  if (a.status === 'andamento') {
    const vazias = a.id === 'e2' ? [5, 9, 12, 15, 17, 19] : [3, 4, 5, 6, 7, 8, 9]
    p = { ...p, inicio: Date.now() - 90 * 60 * 1000, resp: qs.map((q, i) => (vazias.includes(i) ? null : respostaPara(q, i % 4 === 1 ? 'erro' : 'ok'))), atual: a.id === 'e2' ? 5 : 3, tooltip: true, fimVisto: a.id === 'e2' }
  } else if (a.status === 'concluida') {
    const pd = PADROES[a.id] ?? 'oooooooeeo'
    p = { ...p, inicio: Date.now() - 4500 * 1000, resp: padraoResp(qs, pd), tooltip: true, fim: { em: extra(a).em ?? '30/06/2026', usado: 4500, motivo: 'finalizou' } }
  } else if (a.status === 'expirada') {
    const pd = extra(a).semRespostas ? 'nnnnnnnnnn' : PADROES[a.id] ?? 'eonnnnnnnn'
    p = { ...p, resp: padraoResp(qs, pd), tooltip: true, fim: { em: extra(a).em ?? '30/06/2026', usado: DURACAO, motivo: 'expirou' } }
  }
  cache.set(a.id, p)
  return p
}

/** situação de cada questão depois de corrigida */
export function situacoes(qs: Questao[], resp: (Valor | null)[]): StatusQ[] {
  return qs.map((q, i) => {
    const v = resp[i]
    if (v === null || v === undefined || !completo(q, v)) return 'nao'
    const c = corrigir(q, v)
    return c.certa ? 'ok' : c.parcial ? 'parcial' : 'erro'
  })
}

export const respondida = (q: Questao, v: Valor | null | undefined) => v !== null && v !== undefined && completo(q, v)

/** "3h 29min 59s" · "29min 59s" · "19s" */
export function tempo(seg: number) {
  const s = Math.max(0, Math.floor(seg))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = s % 60
  if (h) return `${h}h ${m}min ${r}s`
  if (m) return `${m}min ${r}s`
  return `${r}s`
}
/** "1h 15min" · "4h" · "45min" */
export function duracaoCurta(seg: number) {
  const h = Math.floor(seg / 3600)
  const m = Math.round((seg % 3600) / 60)
  if (h && m) return `${h}h ${m}min`
  if (h) return `${h}h`
  return `${Math.max(1, m)}min`
}
