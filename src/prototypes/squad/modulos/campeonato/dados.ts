// Dados de exemplo do Campeonato (Figma P9CvZVoR2bzVQWPvOXJSAy): campeonatos passados pelo professor,
// ranking próprio, batalhas em andamento e questões da Revolução Industrial.
import type { Questao } from '../../quiz/tipos'
import { AGORA, ANDAMENTO_VS, type Andamento, type Registro } from '../batalhas/dados'
import type { Arena, DiscReal } from '../batalhas/estado'

export type StatusCamp = 'andamento' | 'agendado' | 'concluido' | 'encerrado'

export type Campeonato = {
  id: string
  titulo: string
  professor: string
  disc: DiscReal
  mensagem: string[]
  imagem?: string
  topicos: string[]
  comeca: string
  termina: string
  /** data de fim (concluído/encerrado) */
  fim: string
  status: StatusCamp
  /** posição final (concluído) */
  posFinal?: number
  questoes?: Questao[]
}

const LETRAS = ['a', 'b', 'c', 'd']
function q(id: string, enunciado: string, alts: string[], pos: number, solucao: string, extra?: Partial<{ apoio: string; img: string; fonte: string }>): Questao {
  const ordem = [...alts.slice(1)]
  ordem.splice(pos, 0, alts[0])
  return { id, tipo: 'multipla', disciplina: 'História', topico: 'A Revolução Industrial', enunciado, alternativas: ordem.map((texto, i) => ({ id: LETRAS[i], texto })), correta: LETRAS[pos], solucao, ...extra }
}

/** questões dos tópicos avaliados (Revolução Industrial) */
export const QUESTOES_RI: Questao[] = [
  q(
    'ri-1',
    'Observe a imagem. Ela mostra o interior de uma fábrica de tecidos no século XIX. Qual mudança da Revolução Industrial ela representa?',
    ['A produção em grande escala, com máquinas e muitos operários reunidos', 'O trabalho artesanal feito em casa, por uma única pessoa', 'A agricultura de subsistência no campo', 'O comércio de especiarias pelas Grandes Navegações'],
    0,
    'A imagem mostra muitos operários trabalhando com máquinas no mesmo lugar: é a fábrica, símbolo da produção em grande escala que substituiu o trabalho artesanal.',
    { apoio: 'A Revolução Industrial começou na Inglaterra, no século XVIII, e mudou a forma de produzir: as oficinas dos artesãos deram lugar às fábricas, com máquinas movidas a vapor.', img: 'campeonato/imagem-revolucao-industrial', fonte: 'Fonte da imagem: gravura de fábrica têxtil, século XIX (domínio público).' },
  ),
  q('ri-2', 'Em qual país a Revolução Industrial começou, no século XVIII?', ['Inglaterra', 'Brasil', 'Japão', 'Egito'], 2, 'A Inglaterra tinha carvão, ferro, capital acumulado com o comércio e mão de obra disponível. Por isso a industrialização começou lá.'),
  q('ri-3', 'Qual invenção movimentava as primeiras fábricas e locomotivas?', ['A máquina a vapor', 'O motor elétrico', 'O computador', 'A energia solar'], 1, 'A máquina a vapor, aperfeiçoada por James Watt, queimava carvão para gerar movimento e foi o grande motor da Revolução Industrial.'),
  q('ri-4', 'Como eram as condições de trabalho nas primeiras fábricas?', ['Jornadas longas, salários baixos e até trabalho infantil', 'Jornadas curtas e férias longas', 'Trabalho só nos fins de semana', 'Trabalho em casa, com horário livre'], 3, 'Os operários trabalhavam até 16 horas por dia, em ambientes perigosos, e crianças também eram exploradas. Isso levou às primeiras lutas por direitos trabalhistas.'),
  q('ri-5', 'Qual foi uma consequência da Revolução Industrial nas cidades?', ['O crescimento rápido das cidades (urbanização)', 'O fim das cidades', 'A volta de todos para o campo', 'O desaparecimento do comércio'], 0, 'Muitas pessoas saíram do campo para trabalhar nas fábricas. As cidades cresceram depressa, muitas vezes sem saneamento e moradia adequados.'),
  q('ri-6', 'Qual combustível alimentava as máquinas a vapor?', ['Carvão mineral', 'Gasolina', 'Energia eólica', 'Hidrogênio'], 2, 'O carvão mineral era queimado para aquecer a água e produzir o vapor que movia as máquinas.'),
]

const MENSAGEM_RI = [
  'Preparados, exploradores?',
  'Vamos ver quem domina a Revolução Industrial! Batalhem com tudo, mostrem o que aprenderam e subam no ranking pra dominar o campeonato. Lembrem: valendo uma caixa de bombom!',
  'Boa sorte! 🏭⭐',
]

export const CAMPEONATOS: Campeonato[] = [
  {
    id: 'a5',
    titulo: 'A Revolução Industrial e as mudanças no trabalho',
    professor: 'Paulo Henrique',
    disc: 'historia',
    mensagem: MENSAGEM_RI,
    imagem: 'campeonato/imagem-revolucao-industrial',
    topicos: ['A Revolução Industrial', 'O trabalho nas fábricas', 'Urbanização e sociedade'],
    comeca: '08/12/2026 às 15:00h',
    termina: '17/12/2026 às 00:00h',
    fim: '17/12/2026',
    status: 'andamento',
    questoes: QUESTOES_RI,
  },
  {
    id: 'f9',
    titulo: 'A Revolução Industrial e suas transformações na sociedade',
    professor: 'Fernanda Cristina',
    disc: 'historia',
    mensagem: MENSAGEM_RI,
    imagem: 'campeonato/imagem-revolucao-industrial',
    topicos: ['A Revolução Industrial'],
    comeca: '22/11/2026 às 15:00h',
    termina: '01/12/2026 às 00:00h',
    fim: '01/12/2026',
    status: 'concluido',
    posFinal: 1,
    questoes: QUESTOES_RI,
  },
  {
    id: 'f13',
    titulo: 'Olimpíada de frações da turma',
    professor: 'Fernando Rodrigues',
    disc: 'matematica',
    mensagem: ['Turma, chegou a hora de mostrar quem manda nas frações!', 'Cada vitória vale ponto no ranking. Quem ficar no top 3 ganha medalha na feira de Matemática. Bora!'],
    topicos: ['Frações e números decimais', 'Operações com números naturais'],
    comeca: '20/11/2026 às 08:00h',
    termina: '30/11/2026 às 00:00h',
    fim: '30/11/2026',
    status: 'concluido',
    posFinal: 10,
  },
  {
    id: 'f20',
    titulo: 'Soletrando: desafio da turma',
    professor: 'Fernanda Cristina',
    disc: 'portugues',
    mensagem: ['Quem escreve melhor? Batalhem nas questões de ortografia e classes de palavras!', 'O campeão escolhe o livro da próxima roda de leitura. 📚'],
    topicos: ['Ortografia', 'Classes de palavras', 'Gêneros textuais'],
    comeca: '10/11/2026 às 08:00h',
    termina: '21/11/2026 às 00:00h',
    fim: '21/11/2026',
    status: 'concluido',
    posFinal: 11,
  },
  {
    id: 'sistema-solar',
    titulo: 'Sistema Solar em batalha',
    professor: 'Fernanda Araújo',
    disc: 'ciencias',
    mensagem: ['Exploradores, vamos ver quem conhece melhor o nosso cantinho do universo!', 'Batalhem e subam no ranking. 🚀'],
    topicos: ['Ecossistemas e biodiversidade', 'Ar, poluição e saúde'],
    comeca: '22/06/2026 às 15:00h',
    termina: '30/06/2026 às 00:00h',
    fim: '30/06/2026',
    status: 'encerrado',
  },
]

/** nome da disciplina de uma atividade de Escolas → disciplina da batalha */
export function discDeNome(nome?: string): DiscReal | undefined {
  const n = (nome ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
  if (n.includes('hist')) return 'historia'
  if (n.includes('mat')) return 'matematica'
  if (n.includes('portug') || n.includes('lingua')) return 'portugues'
  if (n.includes('cienc')) return 'ciencias'
  if (n.includes('geo')) return 'geografia'
  if (n.includes('ingl')) return 'ingles'
  if (n.includes('fis')) return 'educacao-fisica'
  return undefined
}

/* ------------------------------------------------------------------ ranking do campeonato (minha turma) */
export const RANKING_CAMP: { id: string; vitorias: number }[] = [
  { id: 'kaue-rufino', vitorias: 10 },
  { id: 'beatriz-lima', vitorias: 8 },
  { id: 'pedro-santos', vitorias: 7 },
  { id: 'ana-oliveira', vitorias: 6 },
  { id: 'lucas-ferreira', vitorias: 5 },
  { id: 'juliana-mendes', vitorias: 4 },
  { id: 'miguel-arrascaeta', vitorias: 3 },
  { id: 'bruno-tamburro', vitorias: 2 },
  { id: 'rafael-souza', vitorias: 2 },
  { id: 'maria-costa', vitorias: 1 },
  { id: 'sofia-costa', vitorias: 1 },
  { id: 'fernanda-araujo', vitorias: 1 },
  { id: 'lucas-rufino', vitorias: 0 },
]
/** vitórias do explorador no campeonato em andamento (antes desta sessão) */
export const MINHAS_VITORIAS_CAMP = 3

const H = 3600_000
const D = 24 * H
const ANDAMENTO_CAMP: Andamento[] = ANDAMENTO_VS.filter((i) => i.id !== 'and-beatriz').map((i, k) => ({ ...i, id: `camp-${i.id}`, disc: 'historia', desafio: false, termina: AGORA + (k + 1) * 2 * H + 17 * 60_000 }))
const HIST_CAMP: Registro[] = (
  [
    ['bruno-tamburro', 'venceu', 4, 2],
    ['maria-costa', 'venceu', 3, 1],
    ['kaue-rufino', 'perdeu', 2, 4],
    ['sofia-costa', 'venceu', 5, 3],
    ['juliana-mendes', 'empate', 3, 3],
  ] as const
).map(([op, res, meus, deles], k) => ({ id: `camp-h${k}`, op, res, meus, deles, disc: 'historia', quando: AGORA - (k + 1) * 0.6 * D }))

export const ARENA_CAMP: Arena = { andamento: ANDAMENTO_CAMP, historico: HIST_CAMP, solo: [], partidas: {}, novasVitorias: 0, vitoriasCamp: 0 }

