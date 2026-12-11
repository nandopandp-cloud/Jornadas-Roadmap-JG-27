// Banco de questões do 6º ano (Exploradores) + exemplos do Figma "Modelo de Questões de Quiz".
// Uso: sortear('matematica', 5) · sortear('Ciências da Natureza', 10, ['multipla', 'verdadeiro-falso'])
import { embaralhar } from './correcao'
import type { Questao, TipoQuestao } from './tipos'

const EX = 'quiz/exemplos/'
const FONTE = 'https://br.pinterest.com/pin/705728204095982051. Acesso: 23/04/2024.'

/* =====================================================================
   Exemplos do Figma (um por tipo/variante) — usados na vitrine "Tipos de questão"
   ===================================================================== */
export const EXEMPLOS: Record<string, Questao> = {
  'me-texto': {
    id: 'ex-me-texto',
    tipo: 'multipla',
    disciplina: 'Ciências',
    topico: 'Biodiversidade e sua importância para os ecossistemas',
    apoio:
      'A poluição atmosférica é uma ameaça silenciosa que afeta diretamente a saúde humana. Os poluentes presentes no ar, como partículas finas, dióxido de enxofre, óxidos de nitrogênio e ozônio, são inalados diariamente por milhões de pessoas em todo o mundo.',
    enunciado: 'Identifique a alternativa que demonstra um impacto na saúde da população causado pela poluição atmosférica.',
    alternativas: [
      { id: 'a', texto: 'A poluição atmosférica pode causar problemas respiratórios, como tosse, falta de ar, bronquite e agravamento da asma.' },
      { id: 'b', texto: 'A poluição atmosférica melhora a qualidade do ar e reduz os riscos de doenças respiratórias.' },
      { id: 'c', texto: 'A poluição atmosférica afeta apenas os animais e não causa impactos na saúde humana.' },
      { id: 'd', texto: 'A poluição atmosférica contribui apenas para o aumento da temperatura, sem relação com doenças.' },
    ],
    correta: 'a',
    solucao:
      'A poluição atmosférica causa sérios impactos à saúde humana, especialmente ao sistema respiratório. Poluentes como partículas finas, dióxido de enxofre, óxidos de nitrogênio e ozônio, quando inalados, irritam as vias aéreas e podem desencadear tosse, falta de ar, bronquite e agravar condições como a asma.\nAs demais alternativas estão incorretas: a poluição não melhora a qualidade do ar (B), afeta tanto humanos quanto animais (C) e está associada a diversas doenças além do aumento de temperatura (D).',
  },
  'me-enunciado-imagem': {
    id: 'ex-me-img',
    tipo: 'multipla',
    disciplina: 'Ciências',
    topico: 'Biodiversidade e sua importância para os ecossistemas',
    apoio:
      'A poluição atmosférica é uma ameaça silenciosa que afeta diretamente a saúde humana. Os poluentes presentes no ar, como partículas finas, dióxido de enxofre, óxidos de nitrogênio e ozônio, são inalados diariamente por milhões de pessoas em todo o mundo.',
    img: 'quiz/exemplo-charge-poluicao',
    fonte: FONTE,
    enunciado: 'Identifique a alternativa que demonstra um impacto na saúde da população causado pela poluição atmosférica.',
    alternativas: [
      { id: 'a', texto: 'A poluição atmosférica pode causar problemas respiratórios, como tosse, falta de ar, bronquite e agravamento da asma.' },
      { id: 'b', texto: 'A poluição atmosférica melhora a qualidade do ar e reduz os riscos de doenças respiratórias.' },
      { id: 'c', texto: 'A poluição atmosférica afeta apenas os animais e não causa impactos na saúde humana.' },
      { id: 'd', texto: 'A poluição atmosférica contribui apenas para o aumento da temperatura, sem relação com doenças.' },
    ],
    correta: 'a',
    solucao:
      'A charge mostra a queima de lixo e a fumaça chegando às pessoas. Essa fumaça carrega poluentes que irritam as vias aéreas e podem desencadear tosse, falta de ar, bronquite e crises de asma.\nAs demais alternativas estão incorretas: a poluição não melhora o ar (B), afeta humanos e animais (C) e causa doenças além do aquecimento (D).',
  },
  'me-alternativas-imagem': {
    id: 'ex-me-alt-img',
    tipo: 'multipla',
    disciplina: 'Matemática',
    topico: 'Geometria espacial',
    apoio: 'Veja o chapéu do aniversário de Alícia.',
    img: EX + 'chapeu-aniversario',
    fonte: 'https://www.creativecenter.brother/pt-pt/home/home-category/party-decorations/birthday-party/birthday-party-hat-dots. Acesso: 23/04/2024.',
    enunciado: 'Qual das figuras abaixo tem o mesmo formato do chapéu?',
    alternativas: [
      { id: 'a', texto: '', img: EX + 'cone' },
      { id: 'b', texto: '', img: EX + 'esfera' },
      { id: 'c', texto: '', img: EX + 'cilindro' },
      { id: 'd', texto: '', img: EX + 'cubo' },
    ],
    correta: 'a',
    solucao: 'O chapéu tem uma base circular e termina em uma ponta (vértice). Esse sólido geométrico é o cone.',
  },
  'class-imagem': {
    id: 'ex-class-img',
    tipo: 'multipla',
    disciplina: 'Matemática',
    topico: 'Simetria',
    img: EX + 'joaninha-metade',
    fonte: FONTE,
    enunciado: 'Qual das opções seria a imagem completa?',
    alternativas: [
      { id: 'a', texto: '', img: EX + 'joaninha-inteira' },
      { id: 'b', texto: '', img: EX + 'maca-metade-grade' },
    ],
    correta: 'a',
    solucao: 'A imagem mostra metade de uma joaninha. Espelhando essa metade pelo eixo de simetria, formamos a joaninha inteira (opção A).',
  },
  'class-fracoes': {
    id: 'ex-class-frac',
    tipo: 'multipla',
    disciplina: 'Matemática',
    topico: 'Frações',
    enunciado: 'Lia dividiu uma pizza em 4 pedaços iguais. Ela comeu 1 pedaço. Quantos pedaços sobraram?',
    alternativas: [
      { id: 'a', texto: '3 pedaços', img: EX + 'pizza-4-pedacos' },
      { id: 'b', texto: '2 pedaços', img: EX + 'pizza-2-fatias' },
    ],
    correta: 'a',
    solucao: 'A pizza tinha 4 pedaços. Se Lia comeu 1, sobraram 4 − 1 = 3 pedaços, ou seja, 3/4 da pizza.',
  },
  vf: {
    id: 'ex-vf',
    tipo: 'verdadeiro-falso',
    disciplina: 'Ciências',
    topico: 'Seres vivos',
    img: EX + 'gato-foto',
    fonte: FONTE,
    enunciado: 'O nome desse animal é gato?',
    afirmacoes: [{ id: 'a', texto: 'O nome desse animal é gato.', verdadeira: true }],
    solucao: 'Sim! A foto mostra um gato doméstico, um mamífero de pelo listrado, bigodes e orelhas pontudas.',
  },
  'vf-varias': {
    id: 'ex-vf-varias',
    tipo: 'verdadeiro-falso',
    disciplina: 'Ciências',
    topico: 'Sistema solar',
    enunciado: 'Marque V (verdadeiro) ou F (falso) para cada afirmação sobre o Sistema Solar:',
    afirmacoes: [
      { id: 'a', texto: 'O Sol é uma estrela.', verdadeira: true },
      { id: 'b', texto: 'A Lua tem luz própria.', verdadeira: false },
      { id: 'c', texto: 'Júpiter é o maior planeta do Sistema Solar.', verdadeira: true },
    ],
    solucao: 'O Sol é uma estrela e Júpiter é o maior planeta. A Lua não tem luz própria: ela reflete a luz do Sol.',
  },
  relacione: {
    id: 'ex-relacione',
    tipo: 'relacione',
    disciplina: 'Português',
    topico: 'Substantivos',
    enunciado: 'Correlacione as colunas abaixo',
    pares: [
      { id: 'a', esquerda: 'Uma fruta', direita: 'Uva' },
      { id: 'b', esquerda: 'Uma cor', direita: 'Amarelo' },
      { id: 'c', esquerda: 'Um país', direita: 'Portugal' },
    ],
    solucao: 'Uva é uma fruta, amarelo é uma cor e Portugal é um país.',
  },
  'ordenar-frase': {
    id: 'ex-ordenar-frase',
    tipo: 'ordenar',
    modo: 'frase',
    disciplina: 'Alfabetização',
    topico: 'Formação de frases',
    img: EX + 'casa',
    fonte: FONTE,
    enunciado: 'Coloque a frase na ordem correta:',
    itens: [
      { id: 'a', texto: 'A' },
      { id: 'b', texto: 'casa' },
      { id: 'c', texto: 'é' },
      { id: 'd', texto: 'bonita' },
    ],
    ordem: ['a', 'b', 'c', 'd'],
    solucao: 'A frase começa com letra maiúscula (A), depois vem o substantivo (casa), o verbo (é) e a característica (bonita): “A casa é bonita”.',
  },
  'correl-coluna': {
    id: 'ex-correl-coluna',
    tipo: 'relacione',
    disciplina: 'Alfabetização',
    topico: 'Leitura de palavras',
    enunciado: 'Relacione o nome do animal com a imagem correta:',
    pares: [
      { id: 'a', esquerda: 'Cavalo', direita: 'Cavalo', imgEsquerda: EX + 'cavalo' },
      { id: 'b', esquerda: 'Sapo', direita: 'Sapo', imgEsquerda: EX + 'sapo' },
      { id: 'c', esquerda: 'Vaca', direita: 'Vaca', imgEsquerda: EX + 'vaca' },
    ],
    solucao: 'A primeira imagem é o cavalo, a segunda é o sapo e a terceira é a vaca.',
  },
  'correl-linha': {
    id: 'ex-correl-linha',
    tipo: 'ordenar',
    disciplina: 'Alfabetização',
    topico: 'Ordem alfabética',
    enunciado: 'Ordene as figuras em ordem alfabética:',
    itens: [
      { id: 'v', texto: 'Vaca', img: EX + 'vaca' },
      { id: 'c', texto: 'Cavalo', img: EX + 'cavalo' },
      { id: 's', texto: 'Sapo', img: EX + 'sapo' },
    ],
    ordem: ['c', 's', 'v'],
    solucao: 'Pela primeira letra: C (cavalo) vem antes de S (sapo), que vem antes de V (vaca).',
  },
  classificar: {
    id: 'ex-classificar',
    tipo: 'classificar',
    disciplina: 'Ciências',
    topico: 'Vertebrados e invertebrados',
    enunciado: 'Classifique cada animal como vertebrado ou invertebrado:',
    grupos: [
      { id: 'v', nome: 'Vertebrado' },
      { id: 'i', nome: 'Invertebrado' },
    ],
    itens: [
      { id: 'sapo', texto: 'Sapo', grupo: 'v', img: EX + 'sapo' },
      { id: 'joan', texto: 'Joaninha', grupo: 'i', img: EX + 'joaninha-inteira' },
      { id: 'vaca', texto: 'Vaca', grupo: 'v', img: EX + 'vaca' },
      { id: 'minh', texto: 'Minhoca', grupo: 'i' },
    ],
    solucao: 'Vertebrados têm coluna vertebral (sapo e vaca). Invertebrados não têm (joaninha, que é um inseto, e minhoca).',
  },
  discursiva: {
    id: 'ex-discursiva',
    tipo: 'discursiva',
    disciplina: 'História',
    topico: 'História do Brasil · República Velha (1889–1930)',
    apoio: 'Durante o período da República Velha, o Brasil vivenciou um domínio político das oligarquias estaduais, especialmente de São Paulo e Minas Gerais.',
    enunciado: 'O que foi a República do Café com Leite e quais foram as principais características desse período na história do Brasil?',
    chaves: ['São Paulo|paulista', 'Minas Gerais|mineiro', 'revezamento|revezar|alternavam|alternância', 'coronelismo|coronéis|coronel', 'política dos governadores|governadores', 'fraude|cabresto'],
    exemploFala:
      'A República do Café com Leite foi um acordo entre São Paulo e Minas Gerais pra revezar o poder. São Paulo mandava na produção de café e Minas na de leite, por isso o nome.',
    solucao:
      'A República do Café com Leite foi um acordo político entre as oligarquias de São Paulo e Minas Gerais durante a República Velha (1889–1930). Os dois estados se revezavam na presidência do Brasil: um mandato para um político paulista, o próximo para um mineiro, e assim por diante.\nAs principais características desse período foram: domínio das oligarquias rurais (cafeicultores paulistas e pecuaristas mineiros); a “política dos governadores”, que garantia apoio mútuo entre governo federal e estadual; o “coronelismo”, em que coronéis locais controlavam os votos da população rural; e eleições fraudulentas com voto de cabresto.',
  },
  'flu-palavra': {
    id: 'ex-flu-palavra',
    tipo: 'fluencia',
    modelo: 'palavra',
    disciplina: 'Alfabetização',
    topico: 'Fluência leitora · palavras',
    enunciado: 'O que você vê na imagem? Aperte o botão pra falar.',
    img: EX + 'maca',
    texto: 'Maçã',
  },
  'flu-duas': {
    id: 'ex-flu-duas',
    tipo: 'fluencia',
    modelo: 'duas-palavras',
    disciplina: 'Alfabetização',
    topico: 'Fluência leitora · palavras',
    enunciado: 'Leia as duas palavras em voz alta.',
    imagens: [
      { img: EX + 'maca', rotulo: 'MAÇÃ' },
      { img: EX + 'gato-desenho', rotulo: 'GATO' },
    ],
    texto: 'Maçã, gato',
  },
  'flu-frase': {
    id: 'ex-flu-frase',
    tipo: 'fluencia',
    modelo: 'frase',
    disciplina: 'Alfabetização',
    topico: 'Fluência leitora · frases',
    enunciado: 'Leia a frase em voz alta.',
    img: EX + 'gato-pulando-sofa',
    texto: 'O gato pulou no sofá.',
  },
  'flu-texto': {
    id: 'ex-flu-texto',
    tipo: 'fluencia',
    modelo: 'texto',
    disciplina: 'Alfabetização',
    topico: 'Fluência leitora · textos',
    enunciado: 'Leia a frase em voz alta.',
    img: EX + 'menina-bicicleta',
    texto: 'Lia ganhou uma bicicleta.\nEla ficou muito feliz.\nNo sábado, foi passear\ncom seu pai.',
  },
  'flu-dialogo': {
    id: 'ex-flu-dialogo',
    tipo: 'fluencia',
    modelo: 'dialogo',
    disciplina: 'Alfabetização',
    topico: 'Fluência leitora · diálogo',
    enunciado: 'Leia a frase.',
    img: EX + 'menino-dialogo-que-bom-te-ver',
    texto: '— Que bom te ver!',
  },
  'flu-entonacao': {
    id: 'ex-flu-entonacao',
    tipo: 'fluencia',
    modelo: 'entonacao',
    disciplina: 'Alfabetização',
    topico: 'Fluência leitora · entonação',
    enunciado: 'Leia a pergunta com a entonação certa.',
    texto: 'Você encontrou meu cachorro?',
  },
  'flu-mic-negado': {
    id: 'ex-flu-mic',
    tipo: 'fluencia',
    modelo: 'palavra',
    disciplina: 'Alfabetização',
    topico: 'Fluência leitora · palavras',
    enunciado: 'O que você vê na imagem? Aperte o botão pra falar.',
    img: EX + 'maca',
    texto: 'Maçã',
    micNegado: true,
  },
  'ditado-letra': {
    id: 'ex-ditado-letra',
    tipo: 'ditado',
    nivel: 'letra',
    disciplina: 'Alfabetização',
    topico: 'Ditado · letras',
    enunciado: 'Qual a primeira letra desse animal?',
    img: EX + 'cavalo',
    resposta: 'C',
    solucao: 'CAVALO começa com a letra C.',
  },
  'ditado-palavra': {
    id: 'ex-ditado-palavra',
    tipo: 'ditado',
    nivel: 'palavra',
    disciplina: 'Alfabetização',
    topico: 'Ditado · palavras',
    enunciado: 'Escute e digite as letras da palavra:',
    img: EX + 'casa',
    resposta: 'CASA',
    solucao: 'Casa se escreve com S entre vogais, que tem som de Z: C-A-S-A.',
  },
  'ditado-frase': {
    id: 'ex-ditado-frase',
    tipo: 'ditado',
    nivel: 'frase',
    disciplina: 'Alfabetização',
    topico: 'Ditado · frases',
    enunciado: 'Escreva abaixo o que você escutou:',
    img: EX + 'casa',
    resposta: 'A casa é bonita.',
    solucao: 'A frase é “A casa é bonita.” — “casa” com S e “é” com acento agudo.',
  },
}

/** lista da vitrine (treinos.tipos-de-questao) */
export const VITRINE: { id: keyof typeof EXEMPLOS & string; rot: string; grupo: string }[] = [
  { id: 'me-texto', rot: 'Múltipla escolha · só texto', grupo: 'Múltipla escolha' },
  { id: 'me-enunciado-imagem', rot: 'Múltipla escolha · imagem no enunciado', grupo: 'Múltipla escolha' },
  { id: 'me-alternativas-imagem', rot: 'Múltipla escolha · alternativas em imagem', grupo: 'Múltipla escolha' },
  { id: 'class-imagem', rot: 'Classificação · imagem sem texto', grupo: 'Classificação (escolha binária)' },
  { id: 'class-fracoes', rot: 'Classificação · imagem com texto (frações)', grupo: 'Classificação (escolha binária)' },
  { id: 'vf', rot: 'Verdadeiro ou falso', grupo: 'Classificação (escolha binária)' },
  { id: 'vf-varias', rot: 'Verdadeiro ou falso · várias afirmações', grupo: 'Classificação (escolha binária)' },
  { id: 'relacione', rot: 'Relacione os cards', grupo: 'Relacionar e ordenar' },
  { id: 'correl-coluna', rot: 'Correlacione por coluna (imagens)', grupo: 'Relacionar e ordenar' },
  { id: 'correl-linha', rot: 'Correlacione por linha (ordenar lista)', grupo: 'Relacionar e ordenar' },
  { id: 'ordenar-frase', rot: 'Ordenar fatores (montar frase)', grupo: 'Relacionar e ordenar' },
  { id: 'classificar', rot: 'Classificar em grupos', grupo: 'Relacionar e ordenar' },
  { id: 'discursiva', rot: 'Discursiva (correção por IA)', grupo: 'Resposta aberta' },
  { id: 'flu-palavra', rot: 'Fluência leitora · palavra', grupo: 'Fluência leitora' },
  { id: 'flu-duas', rot: 'Fluência leitora · duas palavras', grupo: 'Fluência leitora' },
  { id: 'flu-frase', rot: 'Fluência leitora · frase curta', grupo: 'Fluência leitora' },
  { id: 'flu-texto', rot: 'Fluência leitora · pequeno texto', grupo: 'Fluência leitora' },
  { id: 'flu-dialogo', rot: 'Fluência leitora · diálogo', grupo: 'Fluência leitora' },
  { id: 'flu-entonacao', rot: 'Fluência leitora · entonação', grupo: 'Fluência leitora' },
  { id: 'flu-mic-negado', rot: 'Fluência leitora · microfone negado', grupo: 'Fluência leitora' },
  { id: 'ditado-letra', rot: 'Ditado · letra', grupo: 'Ditado' },
  { id: 'ditado-palavra', rot: 'Ditado · palavra', grupo: 'Ditado' },
  { id: 'ditado-frase', rot: 'Ditado · frase', grupo: 'Ditado' },
]

/* =====================================================================
   Banco por disciplina (6º ano)
   ===================================================================== */
const MAT = 'Matemática'
const POR = 'Português'
const CIE = 'Ciências da Natureza'
const HIS = 'História'
const GEO = 'Geografia'
const ING = 'Inglês'
const ART = 'Artes'
const EDF = 'Educação Física'
const SOC = 'Socioemocional'
const ESP = 'Espanhol'

const abcd = (...t: string[]) => t.map((texto, i) => ({ id: 'abcdefgh'[i], texto }))

export const BANCO: Record<string, Questao[]> = {
  matematica: [
    { id: 'mat-01', tipo: 'multipla', disciplina: MAT, topico: 'Frações', img: EX + 'pizza-4-pedacos', enunciado: 'Lia dividiu uma pizza em 4 pedaços iguais e comeu 1. Que fração da pizza sobrou?', alternativas: abcd('1/4', '2/4', '3/4', '4/4'), correta: 'c', solucao: 'A pizza inteira tem 4/4. Se Lia comeu 1/4, sobraram 4/4 − 1/4 = 3/4.' },
    EXEMPLOS['me-alternativas-imagem'],
    { id: 'mat-03', tipo: 'verdadeiro-falso', disciplina: MAT, topico: 'Números primos', enunciado: 'Marque V ou F para cada afirmação sobre números primos:', afirmacoes: [{ id: 'a', texto: '2 é o único número primo par.', verdadeira: true }, { id: 'b', texto: '9 é um número primo.', verdadeira: false }, { id: 'c', texto: 'Todo número primo tem exatamente dois divisores.', verdadeira: true }], solucao: 'Um número primo tem exatamente dois divisores: 1 e ele mesmo. O 2 é o único primo par. O 9 não é primo, porque é divisível por 1, 3 e 9.' },
    { id: 'mat-04', tipo: 'relacione', disciplina: MAT, topico: 'Potenciação e radiciação', enunciado: 'Relacione cada operação ao seu resultado:', pares: [{ id: 'a', esquerda: '3²', direita: '9' }, { id: 'b', esquerda: '√16', direita: '4' }, { id: 'c', esquerda: '2³', direita: '8' }, { id: 'd', esquerda: '10% de 50', direita: '5' }], solucao: '3² = 3 × 3 = 9; √16 = 4, porque 4 × 4 = 16; 2³ = 2 × 2 × 2 = 8; 10% de 50 = 50 ÷ 10 = 5.' },
    { id: 'mat-05', tipo: 'ordenar', disciplina: MAT, topico: 'Números racionais', enunciado: 'Coloque os números em ordem crescente (do menor para o maior):', itens: [{ id: 'a', texto: '0,25' }, { id: 'b', texto: '1/3' }, { id: 'c', texto: '0,5' }, { id: 'd', texto: '3/4' }], ordem: ['a', 'b', 'c', 'd'], solucao: 'Transformando tudo em decimal: 0,25 < 0,333… (1/3) < 0,5 < 0,75 (3/4).' },
    { id: 'mat-06', tipo: 'classificar', disciplina: MAT, topico: 'Divisibilidade', enunciado: 'Classifique cada número como par ou ímpar:', grupos: [{ id: 'p', nome: 'Par' }, { id: 'i', nome: 'Ímpar' }], itens: [{ id: '14', texto: '14', grupo: 'p' }, { id: '27', texto: '27', grupo: 'i' }, { id: '30', texto: '30', grupo: 'p' }, { id: '41', texto: '41', grupo: 'i' }, { id: '58', texto: '58', grupo: 'p' }], solucao: 'Números pares terminam em 0, 2, 4, 6 ou 8 e são divisíveis por 2. Os ímpares terminam em 1, 3, 5, 7 ou 9.' },
    { id: 'mat-07', tipo: 'discursiva', disciplina: MAT, topico: 'Perímetro e área', enunciado: 'Explique com suas palavras como calcular o perímetro de um retângulo de 8 cm por 3 cm e diga qual é o resultado.', chaves: ['soma|somar|somando|mais|adicion', 'lado', '22'], exemploFala: 'Para achar o perímetro eu somo todos os lados: 8 mais 3 mais 8 mais 3, que dá 22 centímetros.', solucao: 'O perímetro é a soma de todos os lados da figura. Num retângulo de 8 cm por 3 cm: 8 + 3 + 8 + 3 = 22 cm (ou 2 × 8 + 2 × 3 = 22 cm).' },
    { id: 'mat-08', tipo: 'multipla', disciplina: MAT, topico: 'Porcentagem', enunciado: 'Uma bicicleta custa R$ 200,00 e está com 15% de desconto. Quanto é o desconto?', alternativas: abcd('R$ 15,00', 'R$ 20,00', 'R$ 30,00', 'R$ 45,00'), correta: 'c', solucao: '15% de 200 = 15/100 × 200 = 30. O desconto é de R$ 30,00 e a bicicleta sai por R$ 170,00.' },
    { id: 'mat-09', tipo: 'multipla', disciplina: MAT, topico: 'MMC e MDC', enunciado: 'Qual é o mínimo múltiplo comum (MMC) de 4 e 6?', alternativas: abcd('2', '10', '12', '24'), correta: 'c', solucao: 'Múltiplos de 4: 4, 8, 12, 16… Múltiplos de 6: 6, 12, 18… O menor múltiplo comum é 12.' },
    { id: 'mat-10', tipo: 'verdadeiro-falso', disciplina: MAT, topico: 'Números decimais', enunciado: 'O número 0,5 é igual à fração 1/2.', afirmacoes: [{ id: 'a', texto: 'O número 0,5 é igual à fração 1/2.', verdadeira: true }], solucao: '1 ÷ 2 = 0,5. Então 0,5 e 1/2 representam a mesma quantidade: metade.' },
  ],

  portugues: [
    { id: 'por-01', tipo: 'multipla', disciplina: POR, topico: 'Classes de palavras', enunciado: 'Em qual alternativa todas as palavras são substantivos?', alternativas: abcd('casa, correr, bonito', 'escola, amizade, livro', 'feliz, mesa, cantar', 'rápido, sempre, cadeira'), correta: 'b', solucao: 'Substantivos dão nome a seres, objetos, lugares e sentimentos: escola, amizade e livro. Correr e cantar são verbos; bonito, feliz e rápido são adjetivos; sempre é advérbio.' },
    { id: 'por-02', tipo: 'ordenar', modo: 'frase', disciplina: POR, topico: 'Frase e oração', enunciado: 'Organize as palavras para formar uma frase:', itens: [{ id: 'a', texto: 'Os' }, { id: 'b', texto: 'alunos' }, { id: 'c', texto: 'leram' }, { id: 'd', texto: 'o' }, { id: 'e', texto: 'livro' }, { id: 'f', texto: 'inteiro.' }], ordem: ['a', 'b', 'c', 'd', 'e', 'f'], solucao: 'A ordem direta é sujeito (Os alunos) + verbo (leram) + complemento (o livro inteiro): “Os alunos leram o livro inteiro.”' },
    { id: 'por-03', tipo: 'verdadeiro-falso', disciplina: POR, topico: 'Acentuação', enunciado: 'Marque V ou F sobre a sílaba tônica das palavras:', afirmacoes: [{ id: 'a', texto: '“Café” é uma palavra oxítona.', verdadeira: true }, { id: 'b', texto: '“Lâmpada” é uma palavra paroxítona.', verdadeira: false }, { id: 'c', texto: '“Árvore” é uma palavra proparoxítona.', verdadeira: true }], solucao: 'Ca-FÉ tem a última sílaba tônica (oxítona). LÂM-pa-da e ÁR-vo-re têm a antepenúltima sílaba tônica: são proparoxítonas.' },
    { id: 'por-04', tipo: 'relacione', disciplina: POR, topico: 'Figuras de linguagem', enunciado: 'Relacione cada figura de linguagem ao seu exemplo:', pares: [{ id: 'a', esquerda: 'Comparação', direita: 'Ele é forte como um touro.' }, { id: 'b', esquerda: 'Metáfora', direita: 'Sua voz é música.' }, { id: 'c', esquerda: 'Hipérbole', direita: 'Já te falei um milhão de vezes!' }, { id: 'd', esquerda: 'Personificação', direita: 'O vento sussurrava na janela.' }], solucao: 'Comparação usa “como”; metáfora compara sem conectivo; hipérbole exagera; personificação dá características humanas a coisas.' },
    { id: 'por-05', tipo: 'classificar', disciplina: POR, topico: 'Classes de palavras', enunciado: 'Classifique cada palavra como verbo ou adjetivo:', grupos: [{ id: 'v', nome: 'Verbo' }, { id: 'a', nome: 'Adjetivo' }], itens: [{ id: 'correr', texto: 'correr', grupo: 'v' }, { id: 'bonito', texto: 'bonito', grupo: 'a' }, { id: 'estudar', texto: 'estudar', grupo: 'v' }, { id: 'feliz', texto: 'feliz', grupo: 'a' }, { id: 'escrever', texto: 'escrever', grupo: 'v' }, { id: 'alto', texto: 'alto', grupo: 'a' }], solucao: 'Verbos indicam ações (correr, estudar, escrever). Adjetivos dão características (bonito, feliz, alto).' },
    { id: 'por-06', tipo: 'discursiva', disciplina: POR, topico: 'Gêneros textuais', enunciado: 'Qual é a diferença entre um texto narrativo e um texto informativo? Explique com suas palavras.', chaves: ['história|narra|conta|conto', 'personage', 'informa|explica|fato|notícia|real', 'tempo|enredo|lugar|narrador'], exemploFala: 'O texto narrativo conta uma história com personagens e enredo, e o texto informativo explica fatos reais para informar o leitor.', solucao: 'O texto narrativo conta uma história, com narrador, personagens, tempo, lugar e enredo (como contos e fábulas). O texto informativo apresenta fatos e dados reais para informar ou explicar algo ao leitor (como notícias e verbetes).' },
    { id: 'por-07', tipo: 'ditado', nivel: 'frase', disciplina: POR, topico: 'Ortografia', enunciado: 'Escreva abaixo o que você escutou:', resposta: 'O menino leu o livro inteiro.', solucao: 'A frase é “O menino leu o livro inteiro.” Repare na letra maiúscula no começo e no ponto final.' },
    { id: 'por-08', tipo: 'multipla', disciplina: POR, topico: 'Plural', enunciado: 'Qual é o plural correto de “cidadão”?', alternativas: abcd('cidadões', 'cidadãos', 'cidadães', 'cidadãs'), correta: 'b', solucao: 'Cidadão faz o plural em -ãos: cidadãos (assim como irmão → irmãos e mão → mãos).' },
    { id: 'por-09', tipo: 'fluencia', modelo: 'texto', disciplina: POR, topico: 'Leitura em voz alta', enunciado: 'Leia o trecho em voz alta.', texto: 'Era uma vez uma menina que adorava ler.\nTodo sábado ela ia à biblioteca\ne voltava com uma pilha de livros.' },
  ],

  ciencias: [
    EXEMPLOS['me-enunciado-imagem'],
    { id: 'cie-02', tipo: 'multipla', disciplina: CIE, topico: 'Sistema solar', enunciado: 'Qual planeta é conhecido como “Planeta Vermelho”?', alternativas: abcd('Vênus', 'Marte', 'Júpiter', 'Saturno'), correta: 'b', solucao: 'Marte tem a superfície coberta por óxido de ferro (ferrugem), o que dá a cor avermelhada.' },
    { id: 'cie-03', tipo: 'ordenar', disciplina: CIE, topico: 'Sistema solar', enunciado: 'Ordene os planetas do mais próximo ao mais distante do Sol:', itens: [{ id: 'me', texto: 'Mercúrio' }, { id: 've', texto: 'Vênus' }, { id: 'te', texto: 'Terra' }, { id: 'ma', texto: 'Marte' }], ordem: ['me', 've', 'te', 'ma'], solucao: 'A ordem a partir do Sol é: Mercúrio, Vênus, Terra, Marte, Júpiter, Saturno, Urano e Netuno.' },
    { id: 'cie-04', tipo: 'classificar', disciplina: CIE, topico: 'Misturas', enunciado: 'Classifique cada mistura como homogênea ou heterogênea:', grupos: [{ id: 'ho', nome: 'Homogênea' }, { id: 'he', nome: 'Heterogênea' }], itens: [{ id: 'sal', texto: 'Água com sal dissolvido', grupo: 'ho' }, { id: 'oleo', texto: 'Água e óleo', grupo: 'he' }, { id: 'areia', texto: 'Areia e água', grupo: 'he' }, { id: 'cafe', texto: 'Café coado', grupo: 'ho' }], solucao: 'Na mistura homogênea vemos uma única fase (água com sal, café coado). Na heterogênea dá para ver as partes separadas (óleo e água, areia e água).' },
    { id: 'cie-05', tipo: 'verdadeiro-falso', disciplina: CIE, topico: 'Fotossíntese', enunciado: 'A fotossíntese acontece principalmente nas folhas das plantas.', afirmacoes: [{ id: 'a', texto: 'A fotossíntese acontece principalmente nas folhas das plantas.', verdadeira: true }], solucao: 'As folhas têm muitos cloroplastos com clorofila, que captam a luz do Sol para produzir o alimento da planta.' },
    { id: 'cie-06', tipo: 'relacione', disciplina: CIE, topico: 'Corpo humano', enunciado: 'Relacione cada órgão à sua função:', pares: [{ id: 'a', esquerda: 'Coração', direita: 'Bombeia o sangue' }, { id: 'b', esquerda: 'Pulmões', direita: 'Fazem as trocas gasosas' }, { id: 'c', esquerda: 'Estômago', direita: 'Digere os alimentos' }, { id: 'd', esquerda: 'Rins', direita: 'Filtram o sangue' }], solucao: 'O coração bombeia o sangue; os pulmões trocam gás carbônico por oxigênio; o estômago digere; os rins filtram o sangue e formam a urina.' },
    { id: 'cie-07', tipo: 'discursiva', disciplina: CIE, topico: 'A Lua', enunciado: 'Por que a Lua parece mudar de forma ao longo do mês?', chaves: ['sol', 'ilumina|luz|reflete', 'órbita|gira|volta|movimento', 'terra'], exemploFala: 'A Lua não tem luz própria, ela reflete a luz do Sol. Enquanto ela gira em volta da Terra, a gente vê partes diferentes iluminadas.', solucao: 'A Lua não tem luz própria: ela reflete a luz do Sol. Enquanto faz sua órbita em volta da Terra (cerca de 29,5 dias), vemos partes diferentes da face iluminada — são as fases: nova, crescente, cheia e minguante.' },
    { id: 'cie-08', tipo: 'multipla', disciplina: CIE, topico: 'Plantas', enunciado: 'Qual é a principal função das raízes de uma planta?', alternativas: abcd('Produzir flores', 'Absorver água e sais minerais', 'Fazer fotossíntese', 'Espalhar sementes'), correta: 'b', solucao: 'As raízes fixam a planta no solo e absorvem água e sais minerais, que sobem pelo caule até as folhas.' },
    { ...EXEMPLOS.classificar, id: 'cie-09', disciplina: CIE },
  ],

  historia: [
    { id: 'his-01', tipo: 'multipla', disciplina: HIS, topico: 'Brasil Colônia', enunciado: 'Em que ano os portugueses chegaram ao território que hoje é o Brasil?', alternativas: abcd('1492', '1500', '1822', '1889'), correta: 'b', solucao: 'A esquadra de Pedro Álvares Cabral chegou em 22 de abril de 1500. Em 1492 Colombo chegou à América; 1822 é a Independência e 1889, a República.' },
    { id: 'his-02', tipo: 'ordenar', disciplina: HIS, topico: 'Linha do tempo', enunciado: 'Coloque os acontecimentos em ordem cronológica:', itens: [{ id: 'a', texto: 'Chegada dos portugueses' }, { id: 'b', texto: 'Independência do Brasil' }, { id: 'c', texto: 'Abolição da escravidão' }, { id: 'd', texto: 'Proclamação da República' }], ordem: ['a', 'b', 'c', 'd'], solucao: 'Chegada dos portugueses (1500) → Independência (1822) → Abolição (1888) → Proclamação da República (1889).' },
    { id: 'his-03', tipo: 'relacione', disciplina: HIS, topico: 'Antiguidade', enunciado: 'Relacione cada civilização a uma de suas marcas:', pares: [{ id: 'a', esquerda: 'Egito', direita: 'Pirâmides' }, { id: 'b', esquerda: 'Grécia', direita: 'Democracia ateniense' }, { id: 'c', esquerda: 'Roma', direita: 'Coliseu' }, { id: 'd', esquerda: 'Mesopotâmia', direita: 'Escrita cuneiforme' }], solucao: 'Os egípcios construíram as pirâmides; os gregos de Atenas criaram a democracia; os romanos ergueram o Coliseu; e os mesopotâmicos inventaram a escrita cuneiforme.' },
    EXEMPLOS.discursiva,
    { id: 'his-05', tipo: 'verdadeiro-falso', disciplina: HIS, topico: 'Egito Antigo', enunciado: 'Marque V ou F sobre o Egito Antigo:', afirmacoes: [{ id: 'a', texto: 'O rio Nilo foi essencial para a agricultura egípcia.', verdadeira: true }, { id: 'b', texto: 'As pirâmides eram usadas como mercados.', verdadeira: false }, { id: 'c', texto: 'Os egípcios escreviam com hieróglifos.', verdadeira: true }], solucao: 'As cheias do Nilo fertilizavam as margens para o plantio. As pirâmides eram túmulos dos faraós, não mercados. A escrita egípcia era feita com hieróglifos.' },
    { id: 'his-06', tipo: 'classificar', disciplina: HIS, topico: 'Fontes históricas', enunciado: 'Classifique cada fonte histórica:', grupos: [{ id: 'e', nome: 'Escrita' }, { id: 'n', nome: 'Não escrita' }], itens: [{ id: 'carta', texto: 'Carta antiga', grupo: 'e' }, { id: 'pedra', texto: 'Ferramenta de pedra', grupo: 'n' }, { id: 'rupestre', texto: 'Pintura rupestre', grupo: 'n' }, { id: 'jornal', texto: 'Jornal de 1900', grupo: 'e' }, { id: 'vaso', texto: 'Vaso de cerâmica', grupo: 'n' }], solucao: 'Fontes escritas têm texto (cartas, jornais, diários). Fontes não escritas são objetos, imagens, construções e relatos orais.' },
    { id: 'his-07', tipo: 'multipla', disciplina: HIS, topico: 'Pré-História', enunciado: 'O que marca o fim da Pré-História, segundo a divisão tradicional?', alternativas: abcd('A invenção da roda', 'O surgimento da escrita', 'O domínio do fogo', 'A chegada dos europeus à América'), correta: 'b', solucao: 'A divisão tradicional considera que a História começa com a escrita, por volta de 4000 a.C., na Mesopotâmia.' },
    { id: 'his-08', tipo: 'multipla', disciplina: HIS, topico: 'Egito Antigo', enunciado: 'Quem era o faraó no Egito Antigo?', alternativas: abcd('Um sacerdote que cuidava dos templos', 'O rei, considerado um deus vivo', 'Um comerciante do rio Nilo', 'O escriba que registrava as leis'), correta: 'b', solucao: 'O faraó era o governante máximo do Egito e era visto como um deus vivo, com poder político e religioso.' },
  ],

  geografia: [
    { id: 'geo-01', tipo: 'multipla', disciplina: GEO, topico: 'Oceanos', enunciado: 'Qual é o maior oceano do planeta?', alternativas: abcd('Atlântico', 'Índico', 'Pacífico', 'Ártico'), correta: 'c', solucao: 'O Oceano Pacífico é o maior e o mais profundo: cobre cerca de um terço da superfície da Terra.' },
    { id: 'geo-02', tipo: 'relacione', disciplina: GEO, topico: 'Estrutura da Terra', enunciado: 'Relacione cada camada da Terra à sua descrição:', pares: [{ id: 'a', esquerda: 'Crosta', direita: 'Camada mais externa e fina' }, { id: 'b', esquerda: 'Manto', direita: 'Rocha pastosa (magma)' }, { id: 'c', esquerda: 'Núcleo', direita: 'Parte mais interna e quente' }], solucao: 'A crosta é a camada onde vivemos; o manto tem rochas derretidas (magma); o núcleo é a parte central, com temperaturas altíssimas.' },
    { id: 'geo-03', tipo: 'classificar', disciplina: GEO, topico: 'Recursos naturais', enunciado: 'Classifique cada recurso natural:', grupos: [{ id: 'r', nome: 'Renovável' }, { id: 'n', nome: 'Não renovável' }], itens: [{ id: 'sol', texto: 'Energia solar', grupo: 'r' }, { id: 'petroleo', texto: 'Petróleo', grupo: 'n' }, { id: 'vento', texto: 'Vento', grupo: 'r' }, { id: 'carvao', texto: 'Carvão mineral', grupo: 'n' }], solucao: 'Recursos renováveis se recompõem na natureza (sol, vento). Os não renováveis levam milhões de anos para se formar (petróleo, carvão mineral).' },
    { id: 'geo-04', tipo: 'ordenar', disciplina: GEO, topico: 'Escalas geográficas', enunciado: 'Ordene do menor para o maior:', itens: [{ id: 'b', texto: 'Bairro' }, { id: 'm', texto: 'Município' }, { id: 'e', texto: 'Estado' }, { id: 'p', texto: 'País' }, { id: 'c', texto: 'Continente' }], ordem: ['b', 'm', 'e', 'p', 'c'], solucao: 'O bairro fica dentro do município, que fica num estado, que faz parte de um país, localizado num continente.' },
    { id: 'geo-05', tipo: 'verdadeiro-falso', disciplina: GEO, topico: 'Continentes', enunciado: 'O Brasil está localizado no continente americano.', afirmacoes: [{ id: 'a', texto: 'O Brasil está localizado no continente americano.', verdadeira: true }], solucao: 'O Brasil fica na América do Sul, parte do continente americano.' },
    { id: 'geo-06', tipo: 'discursiva', disciplina: GEO, topico: 'Tempo e clima', enunciado: 'Qual é a diferença entre tempo e clima?', chaves: ['momento|agora|hoje|curto|dia', 'longo|anos|padrão|média|período', 'temperatura|chuva|umidade|vento'], exemploFala: 'O tempo é como está a atmosfera agora, hoje, se está chovendo ou com sol. O clima é o padrão de temperatura e chuva de um lugar durante muitos anos.', solucao: 'Tempo é a condição da atmosfera em um momento (está chovendo agora, faz 30 °C hoje). Clima é o padrão de temperatura, chuvas e umidade de um lugar observado ao longo de muitos anos (o clima tropical, por exemplo).' },
    { id: 'geo-07', tipo: 'multipla', disciplina: GEO, topico: 'Orientação', enunciado: 'Que instrumento indica direções usando o campo magnético da Terra?', alternativas: abcd('Termômetro', 'Bússola', 'Barômetro', 'Pluviômetro'), correta: 'b', solucao: 'A agulha imantada da bússola aponta sempre para o norte magnético, ajudando na orientação.' },
    { id: 'geo-08', tipo: 'multipla', disciplina: GEO, topico: 'Coordenadas geográficas', enunciado: 'Qual linha imaginária divide a Terra em hemisférios Norte e Sul?', alternativas: abcd('Meridiano de Greenwich', 'Trópico de Capricórnio', 'Linha do Equador', 'Círculo Polar Ártico'), correta: 'c', solucao: 'A Linha do Equador divide a Terra em Norte e Sul. O Meridiano de Greenwich divide em Leste e Oeste.' },
  ],

  ingles: [
    { id: 'ing-01', tipo: 'multipla', disciplina: ING, topico: 'Verbo to be', enunciado: 'Complete: “She ___ my best friend.”', alternativas: abcd('am', 'is', 'are', 'be'), correta: 'b', solucao: 'Com he, she e it usamos “is”: She is my best friend. Com I usamos “am” e com you/we/they, “are”.' },
    { id: 'ing-02', tipo: 'relacione', disciplina: ING, topico: 'Colors', enunciado: 'Match the colors:', pares: [{ id: 'a', esquerda: 'Red', direita: 'Vermelho' }, { id: 'b', esquerda: 'Blue', direita: 'Azul' }, { id: 'c', esquerda: 'Yellow', direita: 'Amarelo' }, { id: 'd', esquerda: 'Green', direita: 'Verde' }], solucao: 'Red = vermelho, blue = azul, yellow = amarelo, green = verde.' },
    { id: 'ing-03', tipo: 'ordenar', modo: 'frase', disciplina: ING, topico: 'Verbo to be', enunciado: 'Put the words in order:', itens: [{ id: 'a', texto: 'I' }, { id: 'b', texto: 'am' }, { id: 'c', texto: 'eleven' }, { id: 'd', texto: 'years' }, { id: 'e', texto: 'old.' }], ordem: ['a', 'b', 'c', 'd', 'e'], solucao: '“I am eleven years old.” significa “Eu tenho onze anos.” Em inglês, a idade é dita com o verbo to be.' },
    { id: 'ing-04', tipo: 'classificar', disciplina: ING, topico: 'Vocabulary', enunciado: 'Classify the words:', grupos: [{ id: 'an', nome: 'Animal' }, { id: 'fr', nome: 'Fruit' }], itens: [{ id: 'horse', texto: 'Horse', grupo: 'an', img: EX + 'cavalo' }, { id: 'apple', texto: 'Apple', grupo: 'fr', img: EX + 'maca' }, { id: 'cow', texto: 'Cow', grupo: 'an', img: EX + 'vaca' }, { id: 'frog', texto: 'Frog', grupo: 'an', img: EX + 'sapo' }, { id: 'grape', texto: 'Grape', grupo: 'fr' }], solucao: 'Animals: horse (cavalo), cow (vaca), frog (sapo). Fruits: apple (maçã), grape (uva).' },
    { id: 'ing-05', tipo: 'verdadeiro-falso', disciplina: ING, topico: 'Vocabulary', enunciado: 'True or false?', afirmacoes: [{ id: 'a', texto: '“Cat” means “gato”.', verdadeira: true }, { id: 'b', texto: '“Book” means “mesa”.', verdadeira: false }, { id: 'c', texto: '“House” means “casa”.', verdadeira: true }], solucao: 'Cat = gato e house = casa. “Book” significa livro; mesa é “table”.' },
    { id: 'ing-06', tipo: 'multipla', disciplina: ING, topico: 'Vocabulary', img: EX + 'casa', enunciado: 'How do you say “casa” in English?', alternativas: abcd('Horse', 'Home work', 'House', 'Mouse'), correta: 'c', solucao: '“Casa” em inglês é “house”. Horse é cavalo e mouse é rato.' },
    { id: 'ing-07', tipo: 'multipla', disciplina: ING, topico: 'Plural', enunciado: 'What is the plural of “child”?', alternativas: abcd('childs', 'children', 'childrens', 'childes'), correta: 'b', solucao: '“Child” tem plural irregular: children (crianças).' },
    { id: 'ing-08', tipo: 'fluencia', modelo: 'frase', disciplina: ING, topico: 'Greetings', enunciado: 'Read aloud:', texto: 'Hello! My name is Ana.' },
  ],

  artes: [
    { id: 'art-01', tipo: 'multipla', disciplina: ART, topico: 'Cores', enunciado: 'Quais são as cores primárias tradicionais na pintura com tinta?', alternativas: abcd('Verde, laranja e roxo', 'Vermelho, amarelo e azul', 'Preto, branco e cinza', 'Rosa, marrom e bege'), correta: 'b', solucao: 'Vermelho, amarelo e azul não podem ser obtidos pela mistura de outras tintas. Misturando-as, formamos as secundárias: laranja, verde e roxo.' },
    { id: 'art-02', tipo: 'relacione', disciplina: ART, topico: 'Artistas', enunciado: 'Relacione cada artista à sua obra:', pares: [{ id: 'a', esquerda: 'Tarsila do Amaral', direita: 'Abaporu' }, { id: 'b', esquerda: 'Leonardo da Vinci', direita: 'Mona Lisa' }, { id: 'c', esquerda: 'Van Gogh', direita: 'A Noite Estrelada' }, { id: 'd', esquerda: 'Candido Portinari', direita: 'Os Retirantes' }], solucao: 'Abaporu (1928) é de Tarsila; Mona Lisa, de Da Vinci; A Noite Estrelada, de Van Gogh; Os Retirantes, de Portinari.' },
    { id: 'art-03', tipo: 'classificar', disciplina: ART, topico: 'Cores', enunciado: 'Classifique as cores em quentes ou frias:', grupos: [{ id: 'q', nome: 'Quente' }, { id: 'f', nome: 'Fria' }], itens: [{ id: 'verm', texto: 'Vermelho', grupo: 'q' }, { id: 'azul', texto: 'Azul', grupo: 'f' }, { id: 'lar', texto: 'Laranja', grupo: 'q' }, { id: 'verde', texto: 'Verde', grupo: 'f' }, { id: 'amar', texto: 'Amarelo', grupo: 'q' }], solucao: 'Cores quentes lembram o fogo e o sol (vermelho, laranja, amarelo). Cores frias lembram a água e a mata (azul, verde, roxo).' },
    { id: 'art-04', tipo: 'verdadeiro-falso', disciplina: ART, topico: 'História da arte', enunciado: 'Marque V ou F:', afirmacoes: [{ id: 'a', texto: 'Arte rupestre é a pintura feita em paredes de cavernas.', verdadeira: true }, { id: 'b', texto: 'A escultura é uma arte bidimensional.', verdadeira: false }, { id: 'c', texto: 'O teatro grego usava máscaras.', verdadeira: true }], solucao: 'A escultura é tridimensional (tem altura, largura e profundidade). A arte rupestre e as máscaras do teatro grego são marcos da história da arte.' },
    { id: 'art-05', tipo: 'ordenar', disciplina: ART, topico: 'Mistura de cores', enunciado: 'Ordene as etapas para fazer a cor verde com guache:', itens: [{ id: 'a', texto: 'Separar as tintas amarela e azul' }, { id: 'b', texto: 'Colocar as duas na paleta' }, { id: 'c', texto: 'Misturar com o pincel' }, { id: 'd', texto: 'Pintar o desenho' }], ordem: ['a', 'b', 'c', 'd'], solucao: 'Amarelo + azul = verde. Primeiro separamos as cores, colocamos na paleta, misturamos e só então pintamos.' },
    { id: 'art-06', tipo: 'multipla', disciplina: ART, topico: 'Música', enunciado: 'Qual destes é um instrumento de percussão?', alternativas: abcd('Violão', 'Flauta', 'Tambor', 'Violino'), correta: 'c', solucao: 'Instrumentos de percussão produzem som quando batemos neles, como o tambor. Violão e violino são de cordas; a flauta é de sopro.' },
    { id: 'art-07', tipo: 'discursiva', disciplina: ART, topico: 'Arte urbana', enunciado: 'O que é arte urbana? Dê um exemplo.', chaves: ['rua|cidade|urbana|pública|público', 'grafite|grafitti|mural|lambe', 'parede|muro|prédio'], exemploFala: 'Arte urbana é a arte feita nas ruas da cidade, como o grafite pintado nos muros e paredes.', solucao: 'Arte urbana é a produção artística feita em espaços públicos da cidade, como ruas, muros e prédios. Exemplos: grafites, murais, lambe-lambes e intervenções.' },
    { id: 'art-08', tipo: 'multipla', disciplina: ART, topico: 'Modernismo', enunciado: 'Qual movimento artístico brasileiro teve a Semana de Arte Moderna de 1922 como marco?', alternativas: abcd('Barroco', 'Modernismo', 'Renascimento', 'Impressionismo'), correta: 'b', solucao: 'A Semana de 1922, em São Paulo, marcou o Modernismo brasileiro, com artistas como Anita Malfatti, Tarsila do Amaral e Mário de Andrade.' },
  ],

  'educacao-fisica': [
    { id: 'edf-01', tipo: 'multipla', disciplina: EDF, topico: 'Esportes coletivos', enunciado: 'Quantos jogadores de cada time ficam em quadra no vôlei?', alternativas: abcd('5', '6', '7', '11'), correta: 'b', solucao: 'No vôlei de quadra, cada time tem 6 jogadores em quadra.' },
    { id: 'edf-02', tipo: 'relacione', disciplina: EDF, topico: 'Esportes coletivos', enunciado: 'Relacione o esporte ao objeto usado:', pares: [{ id: 'a', esquerda: 'Basquete', direita: 'Cesta' }, { id: 'b', esquerda: 'Futebol', direita: 'Trave' }, { id: 'c', esquerda: 'Vôlei', direita: 'Rede' }], solucao: 'No basquete se marca ponto na cesta; no futebol, o gol é na trave; no vôlei, a bola passa por cima da rede.' },
    { id: 'edf-03', tipo: 'verdadeiro-falso', disciplina: EDF, topico: 'Saúde', enunciado: 'Alongar o corpo antes da atividade física ajuda a prevenir lesões.', afirmacoes: [{ id: 'a', texto: 'Alongar o corpo antes da atividade física ajuda a prevenir lesões.', verdadeira: true }], solucao: 'O aquecimento e o alongamento preparam músculos e articulações para o esforço.' },
    { id: 'edf-04', tipo: 'classificar', disciplina: EDF, topico: 'Tipos de esporte', enunciado: 'Classifique os esportes:', grupos: [{ id: 'i', nome: 'Individual' }, { id: 'c', nome: 'Coletivo' }], itens: [{ id: 'nat', texto: 'Natação', grupo: 'i' }, { id: 'fut', texto: 'Futebol', grupo: 'c' }, { id: 'jud', texto: 'Judô', grupo: 'i' }, { id: 'han', texto: 'Handebol', grupo: 'c' }], solucao: 'Natação e judô são individuais; futebol e handebol são disputados em equipe.' },
    { id: 'edf-05', tipo: 'ordenar', disciplina: EDF, topico: 'Saúde', enunciado: 'Ordene as etapas de uma aula de Educação Física:', itens: [{ id: 'a', texto: 'Aquecimento' }, { id: 'b', texto: 'Atividade principal' }, { id: 'c', texto: 'Volta à calma' }, { id: 'd', texto: 'Hidratação' }], ordem: ['a', 'b', 'c', 'd'], solucao: 'Primeiro aquecemos o corpo, depois fazemos a atividade principal, voltamos à calma com alongamento e nos hidratamos.' },
    { id: 'edf-06', tipo: 'multipla', disciplina: EDF, topico: 'Jogos e brincadeiras', enunciado: 'Qual destas é uma brincadeira popular brasileira?', alternativas: abcd('Críquete', 'Queimada', 'Beisebol', 'Rúgbi'), correta: 'b', solucao: 'A queimada (ou carimba) é uma brincadeira tradicional nas escolas brasileiras.' },
  ],

  socioemocional: [
    { id: 'soc-01', tipo: 'multipla', disciplina: SOC, topico: 'Trabalho em equipe', enunciado: 'Seu grupo discorda sobre como fazer um trabalho. Qual é a melhor atitude?', alternativas: abcd('Fazer tudo sozinho do seu jeito', 'Ouvir as ideias e combinar juntos', 'Desistir do trabalho', 'Deixar o professor decidir tudo'), correta: 'b', solucao: 'Ouvir e combinar juntos valoriza as ideias de todos e fortalece a equipe.' },
    { id: 'soc-02', tipo: 'relacione', disciplina: SOC, topico: 'Emoções', enunciado: 'Relacione a situação à emoção:', pares: [{ id: 'a', esquerda: 'Ganhar um presente', direita: 'Alegria' }, { id: 'b', esquerda: 'Perder o brinquedo favorito', direita: 'Tristeza' }, { id: 'c', esquerda: 'Ouvir um barulho no escuro', direita: 'Medo' }], solucao: 'Reconhecer as emoções ajuda a lidar melhor com elas.' },
    { id: 'soc-03', tipo: 'verdadeiro-falso', disciplina: SOC, topico: 'Empatia', enunciado: 'Marque V ou F:', afirmacoes: [{ id: 'a', texto: 'Empatia é se colocar no lugar do outro.', verdadeira: true }, { id: 'b', texto: 'Errar é sinal de que não somos capazes.', verdadeira: false }, { id: 'c', texto: 'Pedir ajuda é uma atitude corajosa.', verdadeira: true }], solucao: 'Errar faz parte do aprendizado. Empatia e pedir ajuda são atitudes que nos fazem crescer.' },
    { id: 'soc-04', tipo: 'classificar', disciplina: SOC, topico: 'Convivência', enunciado: 'Classifique as atitudes:', grupos: [{ id: 'a', nome: 'Ajuda a turma' }, { id: 'p', nome: 'Prejudica a turma' }], itens: [{ id: 'ouvir', texto: 'Ouvir o colega com atenção', grupo: 'a' }, { id: 'zoar', texto: 'Zoar quem errou', grupo: 'p' }, { id: 'dividir', texto: 'Dividir o material', grupo: 'a' }, { id: 'excluir', texto: 'Excluir alguém do grupo', grupo: 'p' }], solucao: 'Respeito e cooperação ajudam todo mundo a aprender melhor.' },
    { id: 'soc-05', tipo: 'discursiva', disciplina: SOC, topico: 'Autoconhecimento', enunciado: 'Conte uma situação em que você ajudou alguém. Como você se sentiu?', chaves: ['ajudei|ajudar|ajuda', 'senti|feliz|bem|alegre|orgulho', 'amigo|colega|irmão|irmã|mãe|pai|alguém'], exemploFala: 'Eu ajudei um colega a estudar para a prova de matemática e me senti muito feliz quando ele tirou nota boa.', solucao: 'Não existe resposta única! O importante é contar a situação (quem você ajudou e como) e o que sentiu.' },
    { id: 'soc-06', tipo: 'multipla', disciplina: SOC, topico: 'Emoções', enunciado: 'Quando você sente muita raiva, o que pode ajudar a se acalmar?', alternativas: abcd('Gritar com quem estiver perto', 'Respirar fundo e contar até dez', 'Quebrar alguma coisa', 'Guardar para sempre e não falar com ninguém'), correta: 'b', solucao: 'Respirar fundo ajuda o corpo a se acalmar. Depois, conversar sobre o que aconteceu também ajuda.' },
  ],

  espanhol: [
    { id: 'esp-01', tipo: 'multipla', disciplina: ESP, topico: 'Saludos y presentaciones', enunciado: 'Como se diz “bom dia” em espanhol?', alternativas: abcd('Buenas noches', 'Buenos días', 'Hasta luego', 'Buenas tardes'), correta: 'b', solucao: '“Buenos días” = bom dia; “buenas tardes” = boa tarde; “buenas noches” = boa noite.' },
    { id: 'esp-02', tipo: 'relacione', disciplina: ESP, topico: 'Números', enunciado: 'Relacione os números:', pares: [{ id: 'a', esquerda: 'Uno', direita: '1' }, { id: 'b', esquerda: 'Cinco', direita: '5' }, { id: 'c', esquerda: 'Diez', direita: '10' }], solucao: 'Uno = 1, cinco = 5, diez = 10.' },
    { id: 'esp-03', tipo: 'verdadeiro-falso', disciplina: ESP, topico: 'Vocabulario', enunciado: 'Marque V ou F:', afirmacoes: [{ id: 'a', texto: '“Perro” significa cachorro.', verdadeira: true }, { id: 'b', texto: '“Exquisito” significa esquisito.', verdadeira: false }], solucao: '“Exquisito” é um falso amigo: significa delicioso!' },
    { id: 'esp-04', tipo: 'ordenar', modo: 'frase', disciplina: ESP, topico: 'Saludos y presentaciones', enunciado: 'Ordene a frase:', itens: [{ id: 'a', texto: 'Me' }, { id: 'b', texto: 'llamo' }, { id: 'c', texto: 'Pedro.' }], ordem: ['a', 'b', 'c'], solucao: '“Me llamo Pedro.” significa “Eu me chamo Pedro.”' },
    { id: 'esp-05', tipo: 'classificar', disciplina: ESP, topico: 'Vocabulario', enunciado: 'Classifique as palavras:', grupos: [{ id: 'f', nome: 'Familia' }, { id: 'c', nome: 'Colores' }], itens: [{ id: 'madre', texto: 'Madre', grupo: 'f' }, { id: 'rojo', texto: 'Rojo', grupo: 'c' }, { id: 'hermano', texto: 'Hermano', grupo: 'f' }, { id: 'azul', texto: 'Azul', grupo: 'c' }], solucao: 'Madre (mãe) e hermano (irmão) são da família; rojo (vermelho) e azul são cores.' },
    { id: 'esp-06', tipo: 'multipla', disciplina: ESP, topico: 'Vocabulario', img: EX + 'gato-desenho', enunciado: '¿Qué animal es este?', alternativas: abcd('Perro', 'Gato', 'Caballo', 'Vaca'), correta: 'b', solucao: 'É um gato — em espanhol também se diz “gato”.' },
  ],

  alfabetizacao: [
    EXEMPLOS['ordenar-frase'],
    EXEMPLOS['correl-coluna'],
    EXEMPLOS['correl-linha'],
    EXEMPLOS['flu-palavra'],
    EXEMPLOS['flu-frase'],
    EXEMPLOS['ditado-letra'],
    EXEMPLOS['ditado-palavra'],
    EXEMPLOS['ditado-frase'],
  ],
}

/** apelidos aceitos por `sortear` (nomes com acento, ids dos Treinos etc.) */
const APELIDOS: Record<string, string> = {
  matematica: 'matematica',
  portugues: 'portugues',
  'lingua-portuguesa': 'portugues',
  ciencias: 'ciencias',
  'ciencias-da-natureza': 'ciencias',
  biologia: 'ciencias',
  fisica: 'ciencias',
  quimica: 'ciencias',
  historia: 'historia',
  geografia: 'geografia',
  ingles: 'ingles',
  artes: 'artes',
  arte: 'artes',
  'educacao-fisica': 'educacao-fisica',
  socioemocional: 'socioemocional',
  espanhol: 'espanhol',
  alfabetizacao: 'alfabetizacao',
  cidadania: 'socioemocional',
  filosofia: 'socioemocional',
  sociologia: 'socioemocional',
  'ensino-religioso': 'socioemocional',
}

/** "Ciências da Natureza" → "ciencias-da-natureza" */
export const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** chave do BANCO para um nome/id de disciplina (ou undefined se não houver banco próprio) */
export const chaveDisciplina = (d: string) => APELIDOS[slug(d)]

let rodada = 0
/**
 * Sorteia `n` questões da disciplina (aceita "Matemática", "matematica", "ciencias-da-natureza"…).
 * `tipos` filtra os tipos aceitos. Se faltarem questões, completa com as de outras disciplinas.
 * Disciplina sem banco próprio = mistura de todas.
 */
export function sortear(disciplina: string, n: number, tipos?: TipoQuestao[]): Questao[] {
  const k = chaveDisciplina(disciplina)
  const ok = (q: Questao) => !tipos || tipos.includes(q.tipo)
  const semente = `${disciplina}-${n}-${++rodada}-${Date.now()}`
  const proprias = embaralhar((k ? BANCO[k] : []).filter(ok), semente)
  const outras = embaralhar(
    Object.entries(BANCO)
      .filter(([c]) => c !== k && c !== 'alfabetizacao')
      .flatMap(([, l]) => l)
      .filter(ok),
    semente + 'o',
  )
  const vistos = new Set<string>()
  const r: Questao[] = []
  for (const q of [...proprias, ...outras]) {
    if (r.length >= n) break
    if (vistos.has(q.id)) continue
    vistos.add(q.id)
    r.push(q)
  }
  return r
}

/** todas as questões do banco (sem repetir) */
export const TODAS: Questao[] = Array.from(new Map(Object.values(BANCO).flat().map((q) => [q.id, q])).values())
