// Dados de exemplo das Batalhas (Figma CBE2pVYJ87snfxG0MljrHW): disciplinas, colegas, rankings, histórico e questões.
import type { Questao } from '../../quiz/tipos'

export type Nacao = 'natuur' | 'yugen' | 'astra'
export type DiscId = 'surpresa' | 'matematica' | 'portugues' | 'ciencias' | 'historia' | 'ingles' | 'geografia' | 'educacao-fisica'
export type Elo = 'Madeira' | 'Bronze' | 'Prata' | 'Ouro' | 'Diamante' | 'Prisma Estelar'

export type Disciplina = { id: DiscId; nome: string; cor: string; arte: string; topico: string }

export const DISCIPLINAS: Disciplina[] = [
  { id: 'surpresa', nome: 'Disciplina Surpresa', cor: '#7326d3', arte: 'batalhas/disc-surpresa', topico: 'Surpresa' },
  { id: 'matematica', nome: 'Matemática', cor: '#d31510', arte: 'batalhas/disc-matematica', topico: 'Frações, operações e medidas' },
  { id: 'portugues', nome: 'Português', cor: '#e46f00', arte: 'batalhas/disc-portugues', topico: 'Classes de palavras e gêneros textuais' },
  { id: 'ciencias', nome: 'Ciências da Natureza', cor: '#008f5d', arte: 'batalhas/disc-ciencias', topico: 'Biodiversidade e sua importância para os ecossistemas' },
  { id: 'historia', nome: 'História', cor: '#c99400', arte: 'batalhas/disc-historia', topico: 'Antiguidade e formação do Brasil' },
  { id: 'ingles', nome: 'Inglês', cor: '#00a19a', arte: 'batalhas/disc-ingles', topico: 'Vocabulary: everyday words' },
  { id: 'geografia', nome: 'Geografia', cor: '#147af3', arte: 'batalhas/disc-geografia', topico: 'Planeta Terra e cartografia' },
  { id: 'educacao-fisica', nome: 'Educação Física', cor: '#e05a00', arte: 'batalhas/disc-educacao-fisica', topico: 'Esporte, corpo e saúde' },
]
export const DISC = Object.fromEntries(DISCIPLINAS.map((d) => [d.id, d])) as Record<DiscId, Disciplina>
/** disciplinas reais (sem a Surpresa) */
export const DISC_REAIS = DISCIPLINAS.filter((d) => d.id !== 'surpresa')

export const NACOES: { id: Nacao; nome: string; cor: string; fundo: string; emblema: string }[] = [
  { id: 'yugen', nome: 'Yugen', cor: '#7326d3', fundo: 'batalhas/fundo-cidade-yugen', emblema: 'comum/emblema-yugen' },
  { id: 'astra', nome: 'Astra', cor: '#cb5d00', fundo: 'batalhas/fundo-deserto-astra', emblema: 'comum/emblema-astra' },
  { id: 'natuur', nome: 'Natuur', cor: '#008f5d', fundo: 'batalhas/fundo-floresta-natuur', emblema: 'comum/emblema-natuur' },
]
export const NACAO = Object.fromEntries(NACOES.map((n) => [n.id, n])) as Record<Nacao, (typeof NACOES)[number]>

/** personagem da nação por pose (só a Natuur tem vitória/derrota; as outras usam a pose mais próxima) */
export function personagem(n: Nacao, pose: 'base' | 'punho' | 'vitoria' | 'derrota' = 'base') {
  if (n === 'natuur') return pose === 'base' ? 'batalhas/personagem-natuur' : `batalhas/personagem-natuur-${pose}`
  if (n === 'astra') return pose === 'punho' || pose === 'vitoria' ? 'batalhas/personagem-astra-punho' : 'batalhas/personagem-astra'
  return pose === 'punho' || pose === 'derrota' ? 'batalhas/personagem-yugen-bracos-cruzados' : 'batalhas/personagem-yugen'
}

export const ELOS: Record<Elo, { titulo: string; emblema: string }> = {
  Madeira: { titulo: 'Iniciante', emblema: 'galaxia-dos-campeoes/emblema-madeira' },
  Bronze: { titulo: 'Aprendiz', emblema: 'galaxia-dos-campeoes/emblema-bronze' },
  Prata: { titulo: 'Aventureiro', emblema: 'galaxia-dos-campeoes/emblema-prata' },
  Ouro: { titulo: 'Gladiador', emblema: 'galaxia-dos-campeoes/emblema-ouro' },
  Diamante: { titulo: 'Estrategista', emblema: 'galaxia-dos-campeoes/emblema-diamante' },
  'Prisma Estelar': { titulo: 'Lenda', emblema: 'galaxia-dos-campeoes/emblema-prisma-estelar' },
}

export type Colega = { id: string; nome: string; nacao: Nacao; elo: Elo; vitorias: number; turma: string }

export const MINHA_TURMA = '6º ano A'
export const TURMAS = ['6º ano A', '6º ano B', '6º ano C', '6º ano D', '6º ano E']

const c = (nome: string, nacao: Nacao, elo: Elo, vitorias: number, turma: string): Colega => ({
  id: nome
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z]+/g, '-'),
  nome,
  nacao,
  elo,
  vitorias,
  turma,
})

export const COLEGAS: Colega[] = [
  // 6º ano A (minha turma)
  c('Carlos Silva', 'yugen', 'Bronze', 1, '6º ano A'),
  c('Ana Oliveira', 'astra', 'Ouro', 128, '6º ano A'),
  c('Pedro Santos', 'yugen', 'Diamante', 1205, '6º ano A'),
  c('Maria Costa', 'natuur', 'Prata', 51, '6º ano A'),
  c('Lucas Ferreira', 'astra', 'Diamante', 1025, '6º ano A'),
  c('Kauê Rufino', 'natuur', 'Prisma Estelar', 2246, '6º ano A'),
  c('Juliana Mendes', 'yugen', 'Ouro', 186, '6º ano A'),
  c('Rafael Souza', 'natuur', 'Prata', 58, '6º ano A'),
  c('Hillairy Morais', 'yugen', 'Bronze', 2, '6º ano A'),
  c('Miguel Arrascaeta', 'yugen', 'Diamante', 998, '6º ano A'),
  c('Beatriz Lima', 'yugen', 'Ouro', 342, '6º ano A'),
  c('Bruno Tamburro', 'yugen', 'Ouro', 410, '6º ano A'),
  c('Fernanda Araújo', 'natuur', 'Prata', 77, '6º ano A'),
  c('Lucas Rufino', 'astra', 'Diamante', 903, '6º ano A'),
  c('Sofia Costa', 'yugen', 'Prata', 64, '6º ano A'),
  // 6º ano B
  c('Lucas Santos', 'yugen', 'Prisma Estelar', 2592, '6º ano B'),
  c('Isabela Costa', 'yugen', 'Diamante', 1187, '6º ano B'),
  c('Enzo Barbosa', 'natuur', 'Ouro', 300, '6º ano B'),
  c('Valentina Reis', 'astra', 'Prata', 196, '6º ano B'),
  c('Davi Nogueira', 'natuur', 'Bronze', 12, '6º ano B'),
  c('Laura Pires', 'astra', 'Ouro', 233, '6º ano B'),
  c('Heitor Campos', 'yugen', 'Madeira', 0, '6º ano B'),
  // 6º ano C
  c('João Almeida', 'astra', 'Diamante', 1797, '6º ano C'),
  c('Sofia Pereira', 'astra', 'Ouro', 663, '6º ano C'),
  c('Maria Silva', 'natuur', 'Diamante', 1932, '6º ano C'),
  c('Pedro Lima', 'yugen', 'Prisma Estelar', 2171, '6º ano C'),
  c('Helena Rocha', 'astra', 'Prata', 88, '6º ano C'),
  c('Arthur Dias', 'natuur', 'Bronze', 9, '6º ano C'),
  // 6º ano D
  c('Ana Paula Santos', 'natuur', 'Ouro', 412, '6º ano D'),
  c('Carlos Eduardo Silva', 'astra', 'Prata', 97, '6º ano D'),
  c('Gabriel Souza', 'astra', 'Diamante', 1149, '6º ano D'),
  c('Lorena Batista', 'yugen', 'Bronze', 15, '6º ano D'),
  c('Samuel Freitas', 'natuur', 'Prata', 70, '6º ano D'),
  // 6º ano E
  c('Ana Oliveira Prado', 'astra', 'Prisma Estelar', 2453, '6º ano E'),
  c('Cecília Duarte', 'astra', 'Ouro', 290, '6º ano E'),
  c('Bernardo Lopes', 'yugen', 'Prata', 44, '6º ano E'),
  c('Lívia Moura', 'natuur', 'Bronze', 6, '6º ano E'),
  c('Nicolas Farias', 'astra', 'Madeira', 0, '6º ano E'),
]
export const COLEGA = Object.fromEntries(COLEGAS.map((x) => [x.id, x])) as Record<string, Colega>

/** oponente da Batalha Solo */
export const MISTERIO: Colega = { id: 'misterio', nome: 'Mistério', nacao: 'yugen', elo: 'Prisma Estelar', vitorias: 0, turma: '' }
export const colega = (id?: string | null): Colega => (id === 'misterio' ? MISTERIO : (id && COLEGA[id]) || COLEGA['bruno-tamburro'])

/* ------------------------------------------------------------------ ranking geral (6º ano) */
export type LinhaRank = { id: string; nome: string; nacao: Nacao; turma: string; vitorias: number; eu?: boolean }

export const RANKING_ALUNOS: LinhaRank[] = [
  ['lucas-santos', 2592],
  ['ana-oliveira-prado', 2453],
  ['pedro-lima', 2171],
  ['maria-silva', 1932],
  ['joao-almeida', 1797],
  ['isabela-costa', 1187],
  ['gabriel-souza', 1149],
  ['sofia-pereira', 663],
  ['enzo-barbosa', 300],
  ['valentina-reis', 196],
  ['laura-pires', 21],
  ['davi-nogueira', 12],
  ['lorena-batista', 9],
  ['arthur-dias', 7],
  ['livia-moura', 4],
].map(([id, v]) => {
  const x = COLEGA[id as string]
  return { id: x.id, nome: x.nome, nacao: x.nacao, turma: x.turma, vitorias: v as number }
})

/** vitórias do explorador no ranking geral (antes das batalhas desta sessão) */
export const MINHAS_VITORIAS_RANKING = 24

/** turmas do 6º ano no ranking (vitórias completas contra outras turmas) */
export const RANKING_TURMAS: { turma: string; vitorias: number; destaque: string; destaqueVit: number }[] = [
  { turma: '6º ano B', vitorias: 2876, destaque: 'Lucas Santos', destaqueVit: 2592 },
  { turma: '6º ano E', vitorias: 2592, destaque: 'Ana Oliveira Prado', destaqueVit: 2453 },
  { turma: '6º ano C', vitorias: 2453, destaque: 'Pedro Lima', destaqueVit: 2171 },
  { turma: '6º ano F', vitorias: 2171, destaque: 'Rita Gomes', destaqueVit: 980 },
  { turma: '6º ano D', vitorias: 1932, destaque: 'Gabriel Souza', destaqueVit: 1149 },
  { turma: '6º ano G', vitorias: 1797, destaque: 'Otávio Prates', destaqueVit: 911 },
  { turma: '6º ano H', vitorias: 1187, destaque: 'Clara Nunes', destaqueVit: 640 },
  { turma: '6º ano I', vitorias: 1149, destaque: 'Vitor Hugo', destaqueVit: 502 },
  { turma: '6º ano J', vitorias: 663, destaque: 'Mirela Sá', destaqueVit: 301 },
  { turma: '6º ano K', vitorias: 300, destaque: 'Igor Tavares', destaqueVit: 120 },
  { turma: '6º ano A', vitorias: 206, destaque: 'Kauê Rufino', destaqueVit: 2246 },
]

/* ------------------------------------------------------------------ questões (6º ano, 4 alternativas) */
const LETRAS = ['a', 'b', 'c', 'd']
let semente = 0
/** cria uma questão de múltipla escolha; a correta vem primeiro em `alts` e é colocada numa posição variada */
function mq(id: string, disciplina: string, topico: string, enunciado: string, alts: string[], solucao: string, extra?: { apoio?: string; img?: string; fonte?: string; pos?: number }): Questao {
  const pos = extra?.pos ?? (semente++ * 7 + 3) % 4
  const ordem = [...alts.slice(1)]
  ordem.splice(pos, 0, alts[0])
  return {
    id,
    tipo: 'multipla',
    disciplina,
    topico,
    enunciado,
    alternativas: ordem.map((texto, i) => ({ id: LETRAS[i], texto })),
    correta: LETRAS[pos],
    solucao,
    ...(extra?.apoio ? { apoio: extra.apoio } : {}),
    ...(extra?.img ? { img: extra.img, fonte: extra.fonte } : {}),
  }
}

const CIE = 'Ciências da Natureza'
const T_CIE = DISC.ciencias.topico
const MAT = 'Matemática'
const T_MAT = DISC.matematica.topico
const POR = 'Português'
const T_POR = DISC.portugues.topico
const HIS = 'História'
const T_HIS = DISC.historia.topico
const ING = 'Inglês'
const T_ING = DISC.ingles.topico
const GEO = 'Geografia'
const T_GEO = DISC.geografia.topico
const EF = 'Educação Física'
const T_EF = DISC['educacao-fisica'].topico

export const QUESTOES: Record<Exclude<DiscId, 'surpresa'>, Questao[]> = {
  ciencias: [
    mq(
      'cie-1',
      CIE,
      T_CIE,
      'Identifique a alternativa que demonstra um impacto na saúde da população causado pela poluição atmosférica.',
      [
        'A poluição atmosférica pode causar problemas respiratórios, como tosse, falta de ar, bronquite e agravamento da asma.',
        'A poluição atmosférica melhora a qualidade do ar e reduz os riscos de doenças respiratórias.',
        'A poluição atmosférica afeta apenas os animais e não causa impactos na saúde humana.',
        'A poluição atmosférica contribui apenas para o aumento da temperatura, sem relação com doenças.',
      ],
      'A poluição causa sérios impactos à saúde humana, especialmente ao sistema respiratório. Poluentes como partículas finas, dióxido de enxofre, óxidos de nitrogênio e ozônio, quando inalados, irritam as vias aéreas e podem desencadear tosse, falta de ar, bronquite e agravar condições como a asma. As demais alternativas estão incorretas: a poluição não melhora a qualidade do ar (B), afeta tanto humanos quanto animais (C) e está associada a diversas doenças além do aumento de temperatura (D).',
      {
        pos: 0,
        apoio:
          'A poluição atmosférica é uma ameaça silenciosa que afeta diretamente a saúde humana. Os poluentes presentes no ar, como partículas finas, dióxido de enxofre, óxidos de nitrogênio e ozônio, são inalados diariamente por milhões de pessoas em todo o mundo.',
        img: 'batalhas/quiz-charge-poluicao',
        fonte: 'Fonte da imagem: https://br.pinterest.com/pin/705728204095982051. Acesso: 23/04/2024.',
      },
    ),
    mq('cie-2', CIE, T_CIE, 'Qual gás as plantas retiram do ar para fazer a fotossíntese?', ['Gás carbônico', 'Oxigênio', 'Nitrogênio', 'Hélio'], 'Na fotossíntese, as plantas usam gás carbônico, água e luz do Sol para produzir o próprio alimento e liberam oxigênio.'),
    mq('cie-3', CIE, T_CIE, 'Em uma cadeia alimentar, os seres vivos que produzem o próprio alimento são chamados de:', ['Produtores', 'Consumidores', 'Decompositores', 'Predadores'], 'Plantas e algas são produtoras: fabricam o próprio alimento pela fotossíntese e sustentam toda a cadeia alimentar.'),
    mq('cie-4', CIE, T_CIE, 'Fungos e bactérias que transformam restos de seres vivos em nutrientes para o solo são os:', ['Decompositores', 'Produtores', 'Herbívoros', 'Polinizadores'], 'Os decompositores quebram a matéria orgânica morta e devolvem nutrientes ao solo, fechando o ciclo da matéria.'),
    mq('cie-5', CIE, T_CIE, 'Qual atitude ajuda a diminuir a poluição do ar nas cidades?', ['Usar transporte coletivo ou bicicleta', 'Queimar o lixo no quintal', 'Deixar o carro ligado parado', 'Cortar as árvores das praças'], 'Menos carros nas ruas significa menos gases poluentes. Queimar lixo e cortar árvores pioram a qualidade do ar.'),
    mq('cie-6', CIE, T_CIE, 'Por que a biodiversidade é importante para os ecossistemas?', ['Porque cada espécie tem um papel que mantém o equilíbrio do ambiente', 'Porque só os animais grandes importam', 'Porque ela aumenta a poluição', 'Porque nenhuma espécie depende de outra'], 'Cada espécie participa das relações do ecossistema (alimentação, polinização, decomposição). Quando uma some, o equilíbrio é afetado.'),
  ],
  matematica: [
    mq('mat-1', MAT, T_MAT, 'Quanto é 3/4 de 20?', ['15', '12', '16', '5'], '20 dividido por 4 é 5. Como queremos 3 partes, 3 × 5 = 15.'),
    mq('mat-2', MAT, T_MAT, 'Qual número decimal representa a fração 1/2?', ['0,5', '0,2', '1,2', '0,05'], '1 dividido por 2 é 0,5 (cinco décimos).'),
    mq('mat-3', MAT, T_MAT, 'Qual é o resultado de 125 + 378?', ['503', '493', '403', '513'], 'Somando unidades (5 + 8 = 13, vai 1), dezenas (2 + 7 + 1 = 10, vai 1) e centenas (1 + 3 + 1 = 5): 503.'),
    mq('mat-4', MAT, T_MAT, 'Um retângulo tem 8 cm de comprimento e 5 cm de largura. Qual é o seu perímetro?', ['26 cm', '40 cm', '13 cm', '30 cm'], 'Perímetro é a soma dos lados: 8 + 5 + 8 + 5 = 26 cm.'),
    mq('mat-5', MAT, T_MAT, 'Qual destes números é múltiplo de 7?', ['42', '36', '50', '15'], '42 = 7 × 6. Os outros não podem ser divididos por 7 sem sobrar resto.'),
    mq('mat-6', MAT, T_MAT, 'Ana comprou 3 cadernos de R$ 12,50 cada. Quanto ela gastou?', ['R$ 37,50', 'R$ 36,50', 'R$ 35,00', 'R$ 38,00'], '3 × 12,50 = 37,50. Ela gastou R$ 37,50.'),
  ],
  portugues: [
    mq('por-1', POR, T_POR, 'Na frase "O menino corajoso salvou o gato", qual palavra é um adjetivo?', ['corajoso', 'menino', 'salvou', 'gato'], '"Corajoso" dá uma característica ao substantivo "menino". Por isso é um adjetivo.'),
    mq('por-2', POR, T_POR, 'Qual é o plural correto de "cidadão"?', ['cidadãos', 'cidadões', 'cidadães', 'cidadãoes'], 'O plural de "cidadão" é "cidadãos", assim como "irmão" vira "irmãos".'),
    mq('por-3', POR, T_POR, 'Qual palavra está escrita corretamente?', ['exceção', 'esceção', 'excessão', 'exseção'], 'A grafia correta é "exceção", com X e Ç.'),
    mq('por-4', POR, T_POR, 'Em "Choveu muito ontem", o verbo está em qual tempo?', ['Passado (pretérito)', 'Presente', 'Futuro', 'Infinitivo'], '"Choveu" indica algo que já aconteceu, e a palavra "ontem" reforça o tempo passado.'),
    mq('por-5', POR, T_POR, 'Qual palavra é sinônimo de "alegre"?', ['contente', 'triste', 'cansado', 'bravo'], 'Sinônimos têm sentido parecido: "alegre" e "contente" expressam felicidade.'),
    mq('por-6', POR, T_POR, 'Qual gênero textual conta uma história curta, muitas vezes com animais, e termina com uma moral?', ['Fábula', 'Receita', 'Notícia', 'Bula de remédio'], 'A fábula traz personagens (geralmente animais) e um ensinamento no final, a moral da história.'),
  ],
  historia: [
    mq('his-1', HIS, T_HIS, 'Qual povo construiu as pirâmides de Gizé?', ['Egípcios', 'Romanos', 'Gregos', 'Vikings'], 'As pirâmides de Gizé foram construídas no Egito Antigo como túmulos para os faraós.'),
    mq('his-2', HIS, T_HIS, 'A escrita cuneiforme foi criada por qual povo da Mesopotâmia?', ['Sumérios', 'Egípcios', 'Maias', 'Chineses'], 'Os sumérios criaram a escrita cuneiforme, feita com marcas em forma de cunha em placas de argila.'),
    mq('his-3', HIS, T_HIS, 'Em que ano os portugueses chegaram ao território que hoje é o Brasil?', ['1500', '1822', '1492', '1889'], 'A frota de Pedro Álvares Cabral chegou em 1500. 1822 é a Independência e 1889, a Proclamação da República.'),
    mq('his-4', HIS, T_HIS, 'Na Grécia Antiga, qual cidade é conhecida como berço da democracia?', ['Atenas', 'Esparta', 'Roma', 'Troia'], 'Em Atenas, os cidadãos participavam das decisões em assembleias. Essa foi a origem da democracia.'),
    mq('his-5', HIS, T_HIS, 'Quem vivia no território do Brasil antes da chegada dos portugueses?', ['Povos indígenas', 'Romanos', 'Vikings', 'Egípcios'], 'Milhões de indígenas, de centenas de povos diferentes, já viviam aqui muito antes de 1500.'),
    mq('his-6', HIS, T_HIS, 'O que os historiadores usam para estudar o passado?', ['Fontes históricas, como documentos e objetos', 'Apenas a imaginação', 'Só filmes de ficção', 'Previsões do futuro'], 'Documentos, fotos, objetos, construções e relatos são fontes históricas que ajudam a entender o passado.'),
  ],
  ingles: [
    mq('ing-1', ING, T_ING, 'Como se diz "maçã" em inglês?', ['Apple', 'Orange', 'Grape', 'Pear'], '"Apple" é maçã. "Orange" é laranja, "grape" é uva e "pear" é pera.'),
    mq('ing-2', ING, T_ING, 'Complete a frase: "She ___ a student."', ['is', 'are', 'am', 'be'], 'Com "she" (ela), o verbo "to be" fica "is": "She is a student".'),
    mq('ing-3', ING, T_ING, 'Qual é a tradução de "Good morning"?', ['Bom dia', 'Boa noite', 'Boa tarde', 'Tchau'], '"Good morning" é usado pela manhã e significa "bom dia".'),
    mq('ing-4', ING, T_ING, 'Qual é a cor "blue"?', ['Azul', 'Verde', 'Amarelo', 'Vermelho'], '"Blue" é azul. Verde é "green", amarelo é "yellow" e vermelho é "red".'),
    mq('ing-5', ING, T_ING, 'Qual destas palavras é um dia da semana?', ['Monday', 'March', 'Summer', 'Morning'], '"Monday" é segunda-feira. "March" é um mês, "summer" é uma estação e "morning" é manhã.'),
    mq('ing-6', ING, T_ING, 'Qual é o plural de "child" (criança)?', ['children', 'childs', 'childes', 'childrens'], '"Child" tem plural irregular: "children".'),
  ],
  geografia: [
    mq('geo-1', GEO, T_GEO, 'Qual é o maior oceano do planeta?', ['Pacífico', 'Atlântico', 'Índico', 'Ártico'], 'O Oceano Pacífico é o maior e mais profundo da Terra.'),
    mq('geo-2', GEO, T_GEO, 'A linha imaginária que divide a Terra em Hemisfério Norte e Hemisfério Sul é a:', ['Linha do Equador', 'Meridiano de Greenwich', 'Trópico de Câncer', 'Círculo Polar Ártico'], 'A Linha do Equador divide o planeta em Norte e Sul. Greenwich divide em Leste e Oeste.'),
    mq('geo-3', GEO, T_GEO, 'Qual instrumento indica a direção norte?', ['Bússola', 'Termômetro', 'Régua', 'Balança'], 'A agulha imantada da bússola aponta para o norte magnético da Terra.'),
    mq('geo-4', GEO, T_GEO, 'O movimento que a Terra faz em torno de si mesma, formando o dia e a noite, é a:', ['Rotação', 'Translação', 'Erosão', 'Evaporação'], 'Na rotação, a Terra gira em torno do próprio eixo em cerca de 24 horas, gerando o dia e a noite.'),
    mq('geo-5', GEO, T_GEO, 'Qual é a capital do Brasil?', ['Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador'], 'Brasília é a capital desde 1960. Antes, a capital foi Salvador e depois o Rio de Janeiro.'),
    mq('geo-6', GEO, T_GEO, 'Em um mapa, a escala serve para:', ['Mostrar quantas vezes o tamanho real foi reduzido', 'Indicar a cor dos rios', 'Mostrar a temperatura', 'Indicar o horário'], 'A escala relaciona a distância no mapa com a distância real, por exemplo: 1 cm no mapa = 1 km no terreno.'),
  ],
  'educacao-fisica': [
    mq('ef-1', EF, T_EF, 'Quantos jogadores de cada time ficam em quadra no vôlei?', ['6', '5', '11', '7'], 'No vôlei de quadra, cada time joga com 6 atletas.'),
    mq('ef-2', EF, T_EF, 'Antes de praticar atividade física, é importante:', ['Fazer um aquecimento', 'Ficar sem beber água', 'Comer muito', 'Dormir um pouco'], 'O aquecimento prepara músculos e articulações e ajuda a evitar lesões.'),
    mq('ef-3', EF, T_EF, 'Em qual esporte se usa raquete e peteca?', ['Badminton', 'Tênis de mesa', 'Handebol', 'Basquete'], 'No badminton, os jogadores rebatem uma peteca com raquetes por cima de uma rede.'),
    mq('ef-4', EF, T_EF, 'Beber água durante a atividade física serve para:', ['Repor o líquido perdido no suor', 'Deixar o corpo mais pesado', 'Parar de suar', 'Diminuir a força'], 'Quando suamos, perdemos água. Hidratar-se mantém o corpo funcionando bem.'),
    mq('ef-5', EF, T_EF, 'Quantos jogadores cada time tem em campo no futebol de campo?', ['11', '9', '7', '12'], 'No futebol de campo, cada time joga com 11 atletas, contando o goleiro.'),
    mq('ef-6', EF, T_EF, 'Qual atividade é um exemplo de exercício aeróbico?', ['Correr', 'Dormir', 'Ler', 'Assistir TV'], 'Exercícios aeróbicos, como correr, pedalar e nadar, fortalecem o coração e os pulmões.'),
  ],
}

/* ------------------------------------------------------------------ histórico e batalhas em andamento (semente) */
const H = 3600_000
const D = 24 * H
export const AGORA = Date.now()

export type ResFinal = 'venceu' | 'perdeu' | 'empate'
export type Registro = { id: string; op: string; res: ResFinal; quando: number; disc: Exclude<DiscId, 'surpresa'>; meus: number; deles: number; partida?: string }

const OPS_HIST = ['carlos-eduardo-silva', 'ana-paula-santos', 'lucas-ferreira', 'juliana-mendes', 'rafael-souza', 'maria-costa', 'pedro-santos', 'kaue-rufino', 'sofia-costa', 'miguel-arrascaeta', 'ana-oliveira', 'hillairy-morais']
const DISCS_HIST: Exclude<DiscId, 'surpresa'>[] = ['ciencias', 'matematica', 'historia', 'portugues', 'geografia', 'ingles', 'educacao-fisica']
// 24 vitórias · 9 derrotas · 3 empates (os números do protótipo a2)
const PADRAO: ResFinal[] = ['venceu', 'perdeu', 'empate', 'venceu', 'venceu', 'perdeu', 'venceu', 'venceu', 'venceu', 'perdeu', 'venceu', 'empate']
export const HIST_VS: Registro[] = Array.from({ length: 36 }, (_, i) => {
  const res = PADRAO[i % 12]
  const meus = res === 'venceu' ? 3 + (i % 3) : res === 'perdeu' ? 1 + (i % 3) : 2 + (i % 2)
  const deles = res === 'venceu' ? meus - 1 - (i % 2) : res === 'perdeu' ? meus + 1 : meus
  return { id: `h${i}`, op: OPS_HIST[i % OPS_HIST.length], res, quando: AGORA - (i === 0 ? 1 * D : 2 * D + i * 9 * H), disc: DISCS_HIST[i % 7], meus, deles: Math.max(0, deles) }
})

const PADRAO_SOLO: ResFinal[] = ['venceu', 'perdeu', 'venceu', 'venceu', 'perdeu']
export const HIST_SOLO: Registro[] = Array.from({ length: 25 }, (_, i) => {
  const res = PADRAO_SOLO[i % 5]
  const meus = res === 'venceu' ? 3 + (i % 3) : i % 3
  return { id: `s${i}`, op: 'misterio', res, quando: AGORA - (i === 0 ? 2 * H : i === 1 ? 1 * D : i * 14 * H), disc: DISCS_HIST[(i + 2) % 7], meus, deles: res === 'venceu' ? Math.min(2, meus - 1) : Math.max(3, meus + 1) }
})

export type Andamento = {
  id: string
  op: string
  disc: Exclude<DiscId, 'surpresa'>
  status: 'sua-vez' | 'aguardando'
  termina: number
  /** acertos do oponente (quando ele já jogou e é a sua vez) */
  opAcertos?: number
  /** partida associada (quando você já começou ou terminou) */
  partida?: string
  /** desafio recebido pela notificação */
  desafio?: boolean
}

export const ANDAMENTO_VS: Andamento[] = [
  { id: 'and-beatriz', op: 'beatriz-lima', disc: 'ciencias', status: 'sua-vez', termina: AGORA + 23 * H + 12 * 60_000, opAcertos: 3, desafio: true },
  { id: 'and-bruno', op: 'bruno-tamburro', disc: 'matematica', status: 'sua-vez', termina: AGORA + 5 * H + 28 * 60_000, opAcertos: 2 },
  { id: 'and-fernanda', op: 'fernanda-araujo', disc: 'portugues', status: 'sua-vez', termina: AGORA + 16 * H + 2 * 60_000, opAcertos: 4 },
  { id: 'and-lucas', op: 'lucas-rufino', disc: 'historia', status: 'aguardando', termina: AGORA + 18 * 60_000 },
  { id: 'and-carlos', op: 'carlos-silva', disc: 'geografia', status: 'sua-vez', termina: AGORA + 1 * H + 15 * 60_000, opAcertos: 1 },
  { id: 'and-ana', op: 'ana-oliveira', disc: 'ingles', status: 'aguardando', termina: AGORA + 2 * H + 45 * 60_000 },
  { id: 'and-pedro', op: 'pedro-santos', disc: 'educacao-fisica', status: 'sua-vez', termina: AGORA + 3 * H + 10 * 60_000, opAcertos: 4 },
  { id: 'and-maria', op: 'maria-costa', disc: 'ciencias', status: 'aguardando', termina: AGORA + 5 * H + 28 * 60_000 },
  { id: 'and-kaue', op: 'kaue-rufino', disc: 'matematica', status: 'aguardando', termina: AGORA + 8 * H + 20 * 60_000 },
  { id: 'and-juliana', op: 'juliana-mendes', disc: 'geografia', status: 'sua-vez', termina: AGORA + 10 * H + 45 * 60_000, opAcertos: 3 },
]

/* ------------------------------------------------------------------ utilidades */
/** "Termina em 05h 28min" */
export function faltam(ts: number, agora = Date.now()) {
  const m = Math.max(0, Math.round((ts - agora) / 60_000))
  return `${String(Math.floor(m / 60)).padStart(2, '0')}h ${String(m % 60).padStart(2, '0')}min`
}

/** "Ontem", "2 dias atrás", "2 horas atrás"… */
export function haQuanto(ts: number, agora = Date.now()) {
  const s = Math.max(0, (agora - ts) / 1000)
  if (s < 60) return 'Agora mesmo'
  if (s < 3600) return `${Math.floor(s / 60)} min atrás`
  if (s < 86400) return `${Math.floor(s / 3600)} ${Math.floor(s / 3600) === 1 ? 'hora' : 'horas'} atrás`
  const d = Math.floor(s / 86400)
  if (d === 1) return 'Ontem'
  if (d < 7) return `${d} dias atrás`
  const sem = Math.floor(d / 7)
  return `${sem} ${sem === 1 ? 'semana' : 'semanas'} atrás`
}

/** número pseudo-aleatório estável a partir de um texto */
export function hash(t: string) {
  let h = 2166136261
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619)
  return Math.abs(h)
}

export const zeros = (n: number, casas = 5) => String(Math.max(0, n)).padStart(casas, '0')
