// Dados da Prova Genial (Figma 9vEVlpuGZRlVqbkwZffwMB · poderes rcKoKnF25iNUvN8YbhN0fq).
// Provas de exemplo, poderes, regras de pontuação e a sessão de prova guardada no estado do módulo.
import { PONTOS_ACERTO, pontosQuiz } from '../../nucleo/regras'
import type { Atividade } from '../../nucleo/dados'
import type { Questao } from '../../quiz/tipos'

/* ------------------------------------------------------------------ disciplinas */
export type Disciplina = { id: string; nome: string; cor: string; cor2: string; icone?: string; emoji: string }

export const DISCIPLINAS: Record<string, Disciplina> = {
  matematica: { id: 'matematica', nome: 'Matemática', cor: '#e5484d', cor2: '#b4262b', icone: 'prova-genial/disciplina-matematica-regua', emoji: '📐' },
  historia: { id: 'historia', nome: 'História', cor: '#f0b429', cor2: '#c48a0a', icone: 'prova-genial/disciplina-historia-piramides', emoji: '🏛️' },
  ciencias: { id: 'ciencias', nome: 'Ciências da natureza', cor: '#2e9e6a', cor2: '#1d7a4f', icone: 'prova-genial/disciplina-ciencias-frasco', emoji: '🧪' },
  geografia: { id: 'geografia', nome: 'Geografia', cor: '#3b82f6', cor2: '#1f5fc8', emoji: '🌍' },
  portugues: { id: 'portugues', nome: 'Português', cor: '#f2792b', cor2: '#c2571a', emoji: '📖' },
}

/** acha a disciplina pelo nome livre (ex.: "Matemática", "Ciências") */
export function disciplinaPorNome(nome: string): Disciplina {
  const n = nome
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
  if (n.includes('mat')) return DISCIPLINAS.matematica
  if (n.includes('hist')) return DISCIPLINAS.historia
  if (n.includes('cien')) return DISCIPLINAS.ciencias
  if (n.includes('geo')) return DISCIPLINAS.geografia
  if (n.includes('port') || n.includes('lingua')) return DISCIPLINAS.portugues
  return DISCIPLINAS.matematica
}

/* ------------------------------------------------------------------ poderes */
export type PoderId = 'luz-cosmica' | 'missao-arriscada' | 'cartas-da-verdade'

export const PODERES: { id: PoderId; nome: string; desc: string; ativadoTitulo: string; ativadoTexto: string; arte: string; mini: string; tom: 'luz' | 'missao' | 'cartas' }[] = [
  {
    id: 'luz-cosmica',
    nome: 'Luz Cósmica',
    desc: 'Errou? Sem problemas! Você terá mais uma chance de responder.',
    ativadoTitulo: 'Luz Cósmica ativada!',
    ativadoTexto: 'Se você errar esta questão, poderá responder novamente',
    arte: 'poderes/luz-cosmica',
    mini: 'poderes/luz-cosmica-mini',
    tom: 'luz',
  },
  {
    id: 'missao-arriscada',
    nome: 'Missão Arriscada',
    desc: 'Acerte e ganhe o dobro de pontos. Erre e perca os pontos da questão.',
    ativadoTitulo: 'Missão Arriscada ativada!',
    ativadoTexto: 'Se acertar, esta questão vale o dobro. Se errar, você perde os pontos dela.',
    arte: 'poderes/missao-arriscada',
    mini: 'poderes/missao-arriscada-mini',
    tom: 'missao',
  },
  {
    id: 'cartas-da-verdade',
    nome: 'Cartas da Verdade',
    desc: 'Vire uma carta e descubra se a alternativa marcada está certa.',
    ativadoTitulo: 'Cartas da Verdade ativada!',
    ativadoTexto: 'Marque uma alternativa e vire a carta: ela revela se a sua escolha está certa ou errada antes de você seguir.',
    arte: 'poderes/cartas-da-verdade',
    mini: 'poderes/cartas-da-verdade-mini',
    tom: 'cartas',
  },
]
export const PODER = Object.fromEntries(PODERES.map((p) => [p.id, p])) as Record<PoderId, (typeof PODERES)[number]>

/** regra decidida: no máximo 2 poderes por prova */
export const LIMITE_PODERES = 2
/** regra decidida: na 3ª saída a prova é bloqueada e enviada */
export const LIMITE_SAIDAS = 3

/** estoque de poderes da conta (vazio = 1 de cada) */
export function estoqueDe(poderes: Record<string, number>): Record<PoderId, number> {
  const vazio = !Object.keys(poderes).length
  return Object.fromEntries(PODERES.map((p) => [p.id, vazio ? 1 : Math.max(0, poderes[p.id] ?? 0)])) as Record<PoderId, number>
}

/* ------------------------------------------------------------------ provas */
export type QuestaoPG = Questao & { materia: string }

export type Prova = {
  id: string
  /** atividade em c.atividades (quando houver) */
  atividade?: string
  titulo: string
  professor: string
  mensagem: string[]
  /** imagem anexada pelo professor */
  img?: string
  materias: { id: string; topico: string }[]
  comeca: string
  termina: string
  /** duração em segundos */
  duracao: number
  valor: number
  questoes: QuestaoPG[]
}

const alts = (...t: string[]) => t.map((texto, i) => ({ id: 'abcd'[i], texto }))

/* --- Matemática · frações e números decimais (6º ano) --- */
const MAT_FRACOES: QuestaoPG[] = [
  {
    id: 'f1',
    tipo: 'multipla',
    materia: 'matematica',
    topico: 'Frações: representação',
    apoio: 'Lucas dividiu uma barra de chocolate em 8 pedaços iguais e comeu os pedaços pintados de marrom.',
    img: 'prova-genial/fracao-barra-3-8.svg',
    enunciado: 'Que fração da barra de chocolate Lucas comeu?',
    alternativas: alts('3/8', '5/8', '3/5', '8/3'),
    correta: 'a',
    solucao: 'A barra tem 8 partes iguais (denominador) e Lucas comeu 3 delas (numerador): 3/8.',
  },
  {
    id: 'f2',
    tipo: 'multipla',
    materia: 'matematica',
    topico: 'Frações equivalentes',
    enunciado: 'Qual das frações abaixo é equivalente a 2/3?',
    alternativas: alts('3/4', '4/6', '2/6', '6/4'),
    correta: 'b',
    solucao: 'Multiplicando numerador e denominador de 2/3 por 2, obtemos 4/6.',
  },
  {
    id: 'f3',
    tipo: 'multipla',
    materia: 'matematica',
    topico: 'Frações e decimais',
    enunciado: 'Escrevendo a fração 3/4 na forma de número decimal, obtemos:',
    alternativas: alts('0,34', '3,4', '0,75', '0,43'),
    correta: 'c',
    solucao: '3/4 = 75/100 = 0,75.',
  },
  {
    id: 'f4',
    tipo: 'multipla',
    materia: 'matematica',
    topico: 'Comparação de decimais',
    apoio: 'Na corrida de 50 metros da escola, Ana fez o percurso em 12,5 segundos, Bruno em 12,05 segundos, Carla em 12,48 segundos e Diego em 12,8 segundos.',
    enunciado: 'Quem chegou primeiro, ou seja, fez o menor tempo?',
    alternativas: alts('Ana', 'Carla', 'Diego', 'Bruno'),
    correta: 'd',
    solucao: 'Comparando os décimos: 12,05 tem 0 décimos, o menor de todos. Bruno fez o menor tempo.',
  },
  {
    id: 'f5',
    tipo: 'multipla',
    materia: 'matematica',
    topico: 'Operações com decimais',
    apoio: 'Marina tinha R$ 20,00 e comprou um caderno que custava R$ 12,75.',
    img: 'prova-genial/questao-exemplo-quadro-matematica',
    enunciado: 'Quanto Marina recebeu de troco?',
    alternativas: alts('R$ 7,25', 'R$ 8,25', 'R$ 7,35', 'R$ 8,75'),
    correta: 'a',
    solucao: '20,00 − 12,75 = 7,25. O troco foi de R$ 7,25.',
  },
  {
    id: 'f6',
    tipo: 'multipla',
    materia: 'matematica',
    topico: 'Adição de frações',
    apoio: 'Uma pizza foi dividida em 8 pedaços iguais. João comeu 1/4 da pizza e Maria comeu 3/8.',
    enunciado: 'Que fração da pizza os dois comeram juntos?',
    alternativas: alts('4/12', '4/8', '5/8', '1/2'),
    correta: 'c',
    solucao: '1/4 = 2/8. Então 2/8 + 3/8 = 5/8 da pizza.',
  },
  {
    id: 'f7',
    tipo: 'multipla',
    materia: 'matematica',
    topico: 'Decimais na reta numérica',
    apoio: 'Na reta numérica abaixo, o espaço entre 0 e 1 foi dividido em 10 partes iguais.',
    img: 'prova-genial/reta-numerica-0-1.svg',
    enunciado: 'Qual número o ponto P representa?',
    alternativas: alts('0,07', '0,7', '7', '1,7'),
    correta: 'b',
    solucao: 'Cada parte vale 0,1. O ponto P está na 7ª marca: 0,7.',
  },
  {
    id: 'f8',
    tipo: 'multipla',
    materia: 'matematica',
    topico: 'Comparação de frações',
    enunciado: 'Qual das frações abaixo representa o maior número?',
    alternativas: alts('2/3', '3/4', '7/12', '5/6'),
    correta: 'd',
    solucao: 'Com denominador 12: 2/3 = 8/12, 3/4 = 9/12, 7/12 e 5/6 = 10/12. A maior é 5/6.',
  },
  {
    id: 'f9',
    tipo: 'multipla',
    materia: 'matematica',
    topico: 'Multiplicação de decimais',
    apoio: 'Uma receita de bolo usa 0,5 kg de farinha de trigo. Dona Rita vai fazer 3 bolos para a festa da escola.',
    enunciado: 'Quantos quilos de farinha ela vai usar ao todo?',
    alternativas: alts('0,15 kg', '1,5 kg', '15 kg', '3,5 kg'),
    correta: 'b',
    solucao: '3 × 0,5 = 1,5 kg de farinha.',
  },
  {
    id: 'f10',
    tipo: 'multipla',
    materia: 'matematica',
    topico: 'Fração de uma quantidade',
    apoio: 'A turma do 6º ano A tem 30 estudantes. Em uma pesquisa, 2/5 deles disseram que o esporte favorito é o futebol.',
    enunciado: 'Quantos estudantes preferem futebol?',
    alternativas: alts('6', '10', '12', '15'),
    correta: 'c',
    solucao: '30 ÷ 5 = 6, e 6 × 2 = 12 estudantes.',
  },
]

/* --- Grande viagem ao Egito (multidisciplinar, do Figma) --- */
const TEXTO_HIEROGLIFOS =
  'Há mais de 5 mil anos, os egípcios criaram os hieróglifos, uma escrita formada por desenhos que representavam objetos, sons e ideias. Poucas pessoas sabiam ler e escrever. Os escribas, que dominavam essa escrita, eram muito respeitados: registravam as colheitas, os impostos e as leis do faraó em folhas de papiro, feitas de uma planta que crescia às margens do rio Nilo.'

const EGITO: QuestaoPG[] = [
  {
    id: 'e1',
    tipo: 'multipla',
    materia: 'matematica',
    topico: 'Pirâmides: geometria espacial',
    apoio: 'As famosas pirâmides de Gizé têm a base em forma de quadrado e as faces laterais em forma de triângulo.',
    img: 'prova-genial/foto-piramides-exemplo',
    fonte: 'Fonte da imagem: banco de imagens Jovens Gênios. Acesso: 30/06/2026.',
    enunciado: 'Quantas faces, ao todo, tem uma pirâmide de base quadrada?',
    alternativas: alts('4 faces', '5 faces', '6 faces', '8 faces'),
    correta: 'b',
    solucao: '1 base quadrada + 4 faces laterais triangulares = 5 faces.',
  },
  {
    id: 'e2',
    tipo: 'multipla',
    materia: 'matematica',
    topico: 'Pirâmides: geometria espacial',
    apoio: 'Em um passeio pelo planalto de Gizé, um turista fotografou 3 pirâmides grandes e 6 pirâmides pequenas.',
    enunciado: 'Que fração das pirâmides fotografadas corresponde às pirâmides grandes?',
    alternativas: alts('1/2', '1/3', '3/6', '2/3'),
    correta: 'b',
    solucao: 'São 9 pirâmides ao todo e 3 grandes: 3/9 = 1/3.',
  },
  {
    id: 'e3',
    tipo: 'multipla',
    materia: 'historia',
    topico: 'As pirâmides do Egito',
    enunciado: 'As grandes pirâmides do Egito Antigo foram construídas principalmente para:',
    alternativas: alts(
      'servir de túmulo para os faraós e guardar seus pertences para a vida após a morte.',
      'armazenar os grãos colhidos às margens do rio Nilo.',
      'servir de moradia para os trabalhadores que construíam as cidades.',
      'proteger as cidades egípcias contra ataques de povos inimigos.',
    ),
    correta: 'a',
    solucao: 'Os egípcios acreditavam na vida após a morte; as pirâmides eram túmulos dos faraós.',
  },
  {
    id: 'e4',
    tipo: 'discursiva',
    materia: 'historia',
    topico: 'As pirâmides do Egito',
    apoio: 'O historiador grego Heródoto escreveu que "o Egito é uma dádiva do Nilo".',
    enunciado: 'Explique, com suas palavras, por que o rio Nilo foi tão importante para a civilização egípcia.',
    chaves: ['cheia|cheias|enchente|inunda', 'agricultura|plantar|plantaç|colheita|alimento|fértil|fertil', 'água|agua|beber', 'transporte|barco|navega|comércio|comercio'],
    exemploFala: 'O rio Nilo era importante porque nas cheias ele deixava a terra fértil para a agricultura e também servia de caminho para os barcos.',
    solucao: 'As cheias do Nilo deixavam a terra fértil para a agricultura; o rio também dava água e servia para o transporte e o comércio.',
  },
  {
    id: 'e5',
    tipo: 'multipla',
    materia: 'ciencias',
    topico: 'Ecossistemas do deserto do Saara',
    enunciado: 'Qual característica ajuda o dromedário a sobreviver no deserto do Saara?',
    alternativas: alts(
      'Ter pelos grossos para aguentar o frio intenso durante todo o ano.',
      'Precisar beber água várias vezes por dia.',
      'Guardar gordura na corcova e aguentar muitos dias sem beber água.',
      'Ter pés pequenos que afundam na areia.',
    ),
    correta: 'c',
    solucao: 'A gordura da corcova é reserva de energia e o dromedário perde pouca água, aguentando dias sem beber.',
  },
  {
    id: 'e6',
    tipo: 'multipla',
    materia: 'ciencias',
    topico: 'Ecossistemas do deserto do Saara',
    apoio: 'No deserto do Saara chove muito pouco. Mesmo assim, existem oásis: lugares onde a água subterrânea chega perto da superfície.',
    enunciado: 'Por que há mais seres vivos nos oásis do que no restante do deserto?',
    alternativas: alts('Porque nos oásis faz mais frio.', 'Porque nos oásis há água disponível.', 'Porque a areia dos oásis é mais clara.', 'Porque os oásis ficam no alto das montanhas.'),
    correta: 'b',
    solucao: 'A água é o recurso mais raro do deserto; onde ela existe, plantas e animais conseguem viver.',
  },
  {
    id: 'e7',
    tipo: 'multipla',
    materia: 'geografia',
    topico: 'Localização e relevo do Egito Antigo',
    enunciado: 'Em qual continente fica o Egito?',
    alternativas: alts('Ásia', 'Europa', 'África', 'Oceania'),
    correta: 'c',
    solucao: 'O Egito fica no nordeste da África.',
  },
  {
    id: 'e8',
    tipo: 'multipla',
    materia: 'geografia',
    topico: 'Localização e relevo do Egito Antigo',
    enunciado: 'Qual é o rio que atravessa o Egito de sul a norte e deságua no mar Mediterrâneo?',
    alternativas: alts('Rio Amazonas', 'Rio Tigre', 'Rio Ganges', 'Rio Nilo'),
    correta: 'd',
    solucao: 'O rio Nilo corre de sul a norte e deságua no Mediterrâneo, formando um delta.',
  },
  {
    id: 'e9',
    tipo: 'multipla',
    materia: 'portugues',
    topico: 'Interpretação de textos sobre civilizações antigas',
    apoio: TEXTO_HIEROGLIFOS,
    enunciado: 'De acordo com o texto, os hieróglifos eram:',
    alternativas: alts(
      'uma escrita formada por desenhos que representavam objetos, sons e ideias.',
      'as folhas feitas de uma planta do rio Nilo.',
      'as pessoas que registravam as leis do faraó.',
      'os impostos cobrados sobre as colheitas.',
    ),
    correta: 'a',
    solucao: 'O texto diz que os hieróglifos eram "uma escrita formada por desenhos".',
  },
  {
    id: 'e10',
    tipo: 'multipla',
    materia: 'portugues',
    topico: 'Interpretação de textos sobre civilizações antigas',
    apoio: TEXTO_HIEROGLIFOS,
    enunciado: 'No trecho "Os escribas [...] eram muito respeitados", a palavra "respeitados" pode ser trocada, sem mudar o sentido, por:',
    alternativas: alts('esquecidos', 'admirados', 'temidos', 'cansados'),
    correta: 'b',
    solucao: '"Respeitados" tem sentido próximo de "admirados", "valorizados".',
  },
]

export const PROVAS: Record<string, Prova> = {
  a1: {
    id: 'a1',
    atividade: 'a1',
    titulo: 'Frações e números decimais',
    professor: 'Fernando Rodrigues',
    mensagem: ['Chegou a hora de mostrar tudo o que vocês aprenderam sobre frações e números decimais!', 'Leiam cada questão com calma, façam as contas no caderno e confiram antes de seguir.', 'Boa prova! 🌟'],
    img: 'prova-genial/questao-exemplo-quadro-matematica',
    materias: [{ id: 'matematica', topico: 'Frações: representação, equivalência e comparação' }, { id: 'matematica', topico: 'Números decimais: comparação e operações' }],
    comeca: '09/12/2026 às 07:00h',
    termina: '13/12/2026 às 23:59h',
    duracao: 60 * 60,
    valor: 10,
    questoes: MAT_FRACOES,
  },
  egito: {
    id: 'egito',
    titulo: 'Grande viagem ao Egito',
    professor: 'Fernando Rodrigues',
    mensagem: ['Chegou a hora de mostrar tudo o que vocês aprenderam!', 'Tenho certeza de que vocês vão se sair muito bem. Divirtam-se resolvendo os desafios!', 'Boa prova! 🌟'],
    img: 'prova-genial/foto-piramides-exemplo',
    materias: [
      { id: 'matematica', topico: 'Pirâmides: geometria espacial e suas aplicações' },
      { id: 'historia', topico: 'As pirâmides do Egito' },
      { id: 'ciencias', topico: 'Ecossistemas e biodiversidade no deserto do Saara' },
      { id: 'geografia', topico: 'Localização e relevo do Egito Antigo' },
      { id: 'portugues', topico: 'Interpretação de textos sobre civilizações antigas' },
    ],
    comeca: '08/12/2026 às 08:00h',
    termina: '15/12/2026 às 23:59h',
    duracao: 4 * 60 * 60,
    valor: 10,
    questoes: EGITO,
  },
}

/** todas as questões por disciplina (para montar provas de atividades criadas em outros módulos) */
const BANCO_PG: QuestaoPG[] = [...MAT_FRACOES, ...EGITO]

/* --- Matemática · equações (para atividades "Equações do 1º grau") --- */
const MAT_EQUACOES: QuestaoPG[] = [
  { id: 'q1', tipo: 'multipla', materia: 'matematica', topico: 'Equações do 1º grau', enunciado: 'Qual é o valor de x na equação x + 7 = 15?', alternativas: alts('x = 8', 'x = 22', 'x = 7', 'x = 9'), correta: 'a', solucao: 'x = 15 − 7 = 8.' },
  { id: 'q2', tipo: 'multipla', materia: 'matematica', topico: 'Equações do 1º grau', enunciado: 'Qual é o valor de x na equação 3x = 21?', alternativas: alts('x = 18', 'x = 7', 'x = 24', 'x = 63'), correta: 'b', solucao: 'x = 21 ÷ 3 = 7.' },
  { id: 'q3', tipo: 'multipla', materia: 'matematica', topico: 'Equações do 1º grau', enunciado: 'Resolvendo 2x − 4 = 10, encontramos:', alternativas: alts('x = 3', 'x = 5', 'x = 7', 'x = 14'), correta: 'c', solucao: '2x = 14, então x = 7.' },
  { id: 'q4', tipo: 'multipla', materia: 'matematica', topico: 'Problemas com equações', apoio: 'Pensei em um número, somei 12 e obtive 30.', enunciado: 'Em que número eu pensei?', alternativas: alts('42', '12', '20', '18'), correta: 'd', solucao: 'x + 12 = 30, então x = 18.' },
  { id: 'q5', tipo: 'multipla', materia: 'matematica', topico: 'Problemas com equações', apoio: 'Ana comprou 4 cadernos iguais e pagou R$ 36,00 no total.', enunciado: 'Qual equação representa o preço x de cada caderno?', alternativas: alts('4x = 36', 'x + 4 = 36', 'x − 4 = 36', '36x = 4'), correta: 'a', solucao: '4 cadernos de x reais custam 4x = 36.' },
  { id: 'q6', tipo: 'multipla', materia: 'matematica', topico: 'Equações do 1º grau', enunciado: 'Qual é o valor de x em x ÷ 5 = 6?', alternativas: alts('x = 11', 'x = 30', 'x = 1', 'x = 56'), correta: 'b', solucao: 'x = 6 × 5 = 30.' },
]

/** prova a partir do id (da rota) e das atividades da conta; sem id = a1 (Frações e números decimais) */
export function provaPorId(id: string | undefined, atividades: Atividade[]): Prova {
  const at = atividades.find((a) => a.id === (id ?? 'a1'))
  const fixa = PROVAS[id ?? 'a1']
  if (fixa) return at ? { ...fixa, titulo: at.titulo, professor: at.professor || fixa.professor } : fixa
  if (!at) return PROVAS.a1
  const d = disciplinaPorNome(at.disciplina)
  const titulo = at.titulo.toLowerCase()
  let qs = titulo.includes('equa') ? MAT_EQUACOES : BANCO_PG.filter((q) => q.materia === d.id)
  if (qs.length < 3) qs = MAT_FRACOES
  return {
    ...PROVAS.a1,
    id: at.id,
    atividade: at.id,
    titulo: at.titulo,
    professor: at.professor || PROVAS.a1.professor,
    img: undefined,
    mensagem: [`Chegou a hora da Prova Genial de ${d.nome}!`, 'Leia com atenção e responda com calma. Você consegue!', 'Boa prova! 🌟'],
    materias: [{ id: d.id, topico: at.titulo }],
    termina: at.prazo,
    questoes: qs.slice(0, 10),
  }
}

/** disciplinas distintas da prova, na ordem das questões */
export const materiasDa = (p: Prova) => [...new Set(p.questoes.map((q) => q.materia))].map((id) => DISCIPLINAS[id] ?? DISCIPLINAS.matematica)

/* ------------------------------------------------------------------ sessão (estado do módulo) */
export type Resposta = { alt?: string; texto?: string; eliminadas?: string[] }
export type Sessao = {
  status: 'nao-iniciada' | 'andamento' | 'concluida'
  /** como terminou */
  fim?: 'enviada' | 'tempo' | 'bloqueada' | 'expirada'
  /** timestamp em que o tempo da prova acaba */
  fimEm: number
  atual: number
  respostas: Record<string, Resposta>
  /** questão → poder usado */
  poderes: Record<string, PoderId>
  /** Luz Cósmica já salvou nesta questão */
  luzSalvou: Record<string, boolean>
  /** Cartas da Verdade: alternativa revelada */
  carta: Record<string, string>
  saidas: number
  bloqueada?: boolean
  dicaLista: boolean
  concluidaEm?: string
  tempoUsado?: number
  /** nota liberada pelo professor (false = aguardando correção) */
  notaLiberada?: boolean
  avaliacao?: number
  premio?: { pontos: number }
}

export type EstadoModulo = { sessoes: Record<string, Sessao> }

export const sessaoNova = (p: Prova): Sessao => ({
  status: 'nao-iniciada',
  fimEm: Date.now() + p.duracao * 1000,
  atual: 0,
  respostas: {},
  poderes: {},
  luzSalvou: {},
  carta: {},
  saidas: 0,
  dicaLista: false,
})

/* ------------------------------------------------------------------ correção */
export type StatusQ = 'acertou' | 'errou' | 'parcial' | 'nao-respondeu'

export function respondida(q: QuestaoPG, r?: Resposta) {
  if (!r) return false
  if (q.tipo === 'discursiva') return (r.texto ?? '').trim().length >= 3
  return !!r.alt
}

export function corrigirQuestao(q: QuestaoPG, r?: Resposta): StatusQ {
  if (!respondida(q, r)) return 'nao-respondeu'
  if (q.tipo === 'multipla') return r!.alt === q.correta ? 'acertou' : 'errou'
  if (q.tipo === 'discursiva') {
    const t = (r!.texto ?? '').toLowerCase()
    const achou = q.chaves.filter((k) => k.split('|').some((s) => t.includes(s.toLowerCase()))).length
    return achou >= 2 ? 'acertou' : achou === 1 ? 'parcial' : 'errou'
  }
  return 'errou'
}

export type Correcao = {
  itens: { q: QuestaoPG; status: StatusQ; pontos: number; poder?: PoderId }[]
  acertos: number
  parciais: number
  respondidas: number
  nota: number
  porMateria: { d: Disciplina; total: number; acertos: number; parciais: number }[]
  poderesUsados: number
  /** ganhos na plataforma (premiar) */
  pontos: number
}

export function corrigir(p: Prova, s: Sessao): Correcao {
  const vq = p.valor / p.questoes.length
  const itens = p.questoes.map((q) => {
    const status = corrigirQuestao(q, s.respostas[q.id])
    const poder = s.poderes[q.id]
    let pontos = status === 'acertou' ? vq : status === 'parcial' ? vq / 2 : 0
    // Missão Arriscada: dobra os pontos se acertar; perde os pontos da questão se errar
    if (poder === 'missao-arriscada') pontos = status === 'acertou' ? vq * 2 : status === 'parcial' ? vq / 2 : -vq
    return { q, status, pontos, poder }
  })
  const acertos = itens.filter((i) => i.status === 'acertou').length
  const parciais = itens.filter((i) => i.status === 'parcial').length
  const soma = itens.reduce((a, i) => a + i.pontos, 0)
  const nota = Math.max(0, Math.min(p.valor, Math.round(soma * 10) / 10))
  const porMateria = materiasDa(p).map((d) => {
    const doD = itens.filter((i) => i.q.materia === d.id)
    return { d, total: doD.length, acertos: doD.filter((i) => i.status === 'acertou').length, parciais: doD.filter((i) => i.status === 'parcial').length }
  })
  const missao = itens.filter((i) => i.poder === 'missao-arriscada')
  // Missão Arriscada: +10 se acertar, −10 se errar (regra de 10 por acerto)
  const arriscada = missao.reduce((a, i) => a + (i.status === 'acertou' ? PONTOS_ACERTO : i.status === 'errou' ? -PONTOS_ACERTO : 0), 0)
  const respondidas = itens.filter((i) => i.status !== 'nao-respondeu').length
  const pontos = respondidas ? Math.max(0, pontosQuiz(acertos, itens.length, parciais).total + arriscada) : 0
  return { itens, acertos, parciais, respondidas, nota, porMateria, poderesUsados: Object.keys(s.poderes).length, pontos }
}

/* ------------------------------------------------------------------ formatos */
/** "3h 29min 59s" · "29min 59s" · "19s" */
export function tempoTxt(seg: number) {
  const s = Math.max(0, Math.round(seg))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = s % 60
  if (h) return `${h}h ${m}min ${r}s`
  if (m) return `${m}min ${r}s`
  return `${r}s`
}
/** duração curta: "4h", "1h", "1h 30min", "23min" */
export function duracaoTxt(seg: number) {
  const h = Math.floor(seg / 3600)
  const m = Math.round((seg % 3600) / 60)
  if (h && m) return `${h}h ${m}min`
  if (h) return `${h}h`
  return `${Math.max(1, m)}min`
}
export const nota1 = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ','))
export const hoje = () => new Date().toLocaleDateString('pt-BR')

/* ------------------------------------------------------------------ controle entregue às telas */
export type BaseTela = 'missao' | 'materias' | 'questao' | 'resultado'
export type Ctl = {
  prova: Prova
  s: Sessao
  /** muda a sessão desta prova (cópia mutável) */
  mudar: (f: (s: Sessao) => void) => void
  /** troca de tela dentro do módulo (mantém a prova) */
  irTela: (t: BaseTela, p?: Record<string, unknown>) => void
  /** camada (modal/folha) aberta ao entrar pela tela de atalho */
  camada0?: string
}

/** resumo por matéria (tela de escolha de matéria) */
export const resumoMaterias = (prova: Prova, s: Sessao) =>
  materiasDa(prova).map((d) => {
    const doD = prova.questoes.map((q, i) => ({ q, i })).filter(({ q }) => q.materia === d.id)
    return {
      d,
      inicio: doD[0]?.i ?? 0,
      total: doD.length,
      feitas: doD.filter(({ q }) => respondida(q, s.respostas[q.id])).length,
      topico: prova.materias.find((m) => m.id === d.id)?.topico ?? '',
    }
  })
