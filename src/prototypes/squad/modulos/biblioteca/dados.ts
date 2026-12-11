// Biblioteca · dados de exemplo: disciplinas, catálogo por ano (unidades temáticas → assuntos → tópicos),
// resumos (6 seções) e questões dos treinos. Só Matemática 6º ano › Números › Sistemas de numeração decimal
// tem o conteúdo do Figma; as outras disciplinas têm 1 tópico escrito à mão e todo o resto recebe conteúdo genérico
// de demonstração (generico.ts), para a jornada inteira ser navegável.
import { ANOS_EXTRAS, topicosGenericos } from './generico'
import type { Questao } from '../../quiz'

export type DiscId = 'matematica' | 'portugues' | 'historia' | 'ciencias' | 'ingles' | 'geografia' | 'artes'

export type Disciplina = { id: DiscId; nome: string; curto: string; cor: string; anel: string; escuro: string }

export const DISCIPLINAS: Disciplina[] = [
  { id: 'matematica', nome: 'Matemática', curto: 'Matemática', cor: '#D31510', anel: '#DA3834', escuro: '#9E100C' },
  { id: 'portugues', nome: 'Português', curto: 'Português', cor: '#E46F00', anel: '#E88426', escuro: '#AB5300' },
  { id: 'historia', nome: 'História', curto: 'História', cor: '#D8A31C', anel: '#DEB13E', escuro: '#A27A15' },
  { id: 'ciencias', nome: 'Ciências da Natureza', curto: 'Ciências', cor: '#008F5D', anel: '#26A075', escuro: '#006B46' },
  { id: 'ingles', nome: 'Inglês', curto: 'Inglês', cor: '#00A19A', anel: '#26AFA9', escuro: '#007974' },
  { id: 'geografia', nome: 'Geografia', curto: 'Geografia', cor: '#3892F3', anel: '#56A2F5', escuro: '#2A6EB6' },
  { id: 'artes', nome: 'Artes', curto: 'Artes', cor: '#C82269', anel: '#D0437F', escuro: '#96194F' },
]
export const DISC = Object.fromEntries(DISCIPLINAS.map((d) => [d.id, d])) as Record<DiscId, Disciplina>
export const ANOS = [6, 7, 8, 9] as const

/* ------------------------------------------------------------------ tipos do conteúdo */
export type Secao =
  | { tipo: 'texto'; titulo: string; paragrafos: string[]; figura?: { img: string; legenda: string; fonte?: string }; depois?: string[] }
  | { tipo: 'faq'; titulo: string; perguntas: { p: string; r: string }[] }
  | { tipo: 'video'; titulo: string; thumb: string; atual: number; total: number }

export type Topico = { id: string; titulo: string; secoes?: Secao[]; treino?: Questao[] }
export type Assunto = { id: string; titulo: string; topicos: Topico[]; /** quantidade de tópicos prevista (assuntos em breve) */ previstos?: number }
export type Unidade = { id: string; nome: string; assuntos: Assunto[] }

/** quantas missões/conteúdos um tópico tem: seções do resumo + 1 treino */
export const SECOES = 6
export const conteudosDoTopico = (t: Topico) => (t.secoes?.length ?? SECOES) + 1
export const temConteudo = (t: Topico) => !!t.secoes?.length

const breve = (id: string, titulo: string, previstos: number): Assunto => ({ id, titulo, topicos: [], previstos })

/* ------------------------------------------------------------------ Matemática 6º · Sistemas de numeração decimal */
const DECIMAIS: Topico = {
  id: 'comparacao-decimais',
  titulo: 'Comparação e ordenação de números decimais',
  secoes: [
    {
      tipo: 'texto',
      titulo: 'Introdução',
      paragrafos: [
        'Os números decimais fazem parte do nosso dia a dia. Quando olhamos para o preço de um produto no mercado, para a nota de um aluno em uma prova ou mesmo para o marcador de gasolina de um carro, estamos lidando com números que têm casas decimais. Mas como podemos comparar e ordenar esses números corretamente? Vamos aprender!',
      ],
    },
    {
      tipo: 'texto',
      titulo: 'Comparando números decimais',
      paragrafos: [
        'Para saber qual número decimal é maior ou menor, o primeiro passo é observar sua parte inteira. Se um número tiver uma parte inteira maior que o outro, ele será maior. Por exemplo, entre 3,45 e 2,78, o maior é 3,45, pois 3 é maior que 2.',
        'Mas e quando a parte inteira é igual? Nesse caso, devemos comparar a parte decimal. Olhamos dígito por dígito, da esquerda para a direita. Vamos comparar 4,356 e 4,362:',
        'Começamos pela parte inteira: 4 = 4, então seguimos para os decimais.',
        'O primeiro dígito decimal é 3 em ambos os números.',
        'O segundo dígito é 5 no primeiro número e 6 no segundo. Como 6 é maior que 5, concluímos que 4,362 é maior que 4,356.',
        'Se os primeiros dígitos forem iguais, seguimos comparando os próximos até encontrar uma diferença.',
      ],
    },
    {
      tipo: 'texto',
      titulo: 'Ordenando números decimais',
      paragrafos: [
        'Ordenar números decimais significa organizá-los em ordem crescente (do menor para o maior) ou decrescente (do maior para o menor). O processo é o mesmo da comparação: verificamos a parte inteira e, se necessário, a parte decimal.',
        'Exemplo: Vamos ordenar os números 2,4 - 3,12 - 2,38 - 3,09 em ordem crescente.',
        'Primeiro, comparamos as partes inteiras: os menores são os que têm 2 antes da vírgula (2,4 e 2,38).',
        'Como 2,38 tem um decimal menor que 2,4, ele vem primeiro: 2,38 - 2,4.',
        'Agora, comparamos os números que começam com 3: 3,12 e 3,09.',
        'Como 3,09 tem um decimal menor que 3,12, ele vem primeiro.',
        'Ordem final: 2,38 - 2,4 - 3,09 - 3,12.',
      ],
    },
    {
      tipo: 'texto',
      titulo: 'Usando a reta numérica para comparar e ordenar',
      paragrafos: [],
      figura: {
        img: 'biblioteca/reta-numerica-2-3',
        legenda: 'Reta numérica indicando o número 2,3',
        fonte: 'Fonte: https://profwarles.blogspot.com/2020/05/d22-quiz-por-descritor-mat-5-ano-ef.html#google_vignette. Acesso: 07/02/2025.',
      },
      depois: [
        'A reta numérica é uma ferramenta muito útil para visualizar a posição dos números decimais. Quanto mais à direita um número estiver, maior ele é. Se colocarmos os números 2,38 - 2,4 - 3,09 - 3,12 na reta numérica, veremos que eles aparecem exatamente na ordem crescente que encontramos.',
        'Com a prática, comparar e ordenar números decimais se torna uma tarefa simples. Agora, vamos conferir algumas perguntas comuns sobre o tema!',
      ],
    },
    {
      tipo: 'faq',
      titulo: 'Perguntas Frequentes',
      perguntas: [
        { p: 'Como saber se um número decimal é maior que outro?', r: 'Compare primeiro a parte inteira. Se forem iguais, compare os dígitos decimais da esquerda para a direita.' },
        { p: 'E se os números tiverem um número diferente de dígitos decimais?', r: 'Adicione zeros ao final do menor até que tenham o mesmo número de dígitos. Por exemplo, 2,5 pode ser escrito como 2,50 para comparar com 2,49.' },
        { p: 'Qual a diferença entre ordenar em ordem crescente e decrescente?', r: 'Crescente é do menor para o maior (exemplo: 1,2 - 1,5 - 2,3). Decrescente é o contrário (exemplo: 2,3 - 1,5 - 1,2).' },
        { p: 'Por que a reta numérica é útil para comparar números decimais?', r: 'Porque ela mostra a posição exata dos números, ajudando a visualizar qual é maior ou menor.' },
      ],
    },
    { tipo: 'video', titulo: 'Vídeo - COMPARAÇÃO DE NÚMEROS DECIMAIS', thumb: 'biblioteca/video-thumb-youtuber', atual: 75, total: 173 },
  ],
  treino: [
    { id: 'bib-dec-1', tipo: 'multipla', disciplina: 'Matemática', topico: 'Comparação e ordenação de números decimais', enunciado: 'Qual destes números é o maior?', alternativas: [{ id: 'a', texto: '4,356' }, { id: 'b', texto: '4,362' }, { id: 'c', texto: '4,35' }, { id: 'd', texto: '4,3' }], correta: 'b', solucao: 'A parte inteira é 4 em todos. No primeiro decimal, todos têm 3. No segundo, 4,362 tem 6, o maior de todos. Por isso 4,362 é o maior.' },
    { id: 'bib-dec-2', tipo: 'ordenar', disciplina: 'Matemática', topico: 'Comparação e ordenação de números decimais', enunciado: 'Coloque os números em ordem crescente (do menor para o maior):', itens: [{ id: 'a', texto: '2,38' }, { id: 'b', texto: '2,4' }, { id: 'c', texto: '3,09' }, { id: 'd', texto: '3,12' }], ordem: ['a', 'b', 'c', 'd'], solucao: 'Primeiro os que têm 2 inteiros: 2,38 < 2,40. Depois os que têm 3: 3,09 < 3,12.' },
    { id: 'bib-dec-3', tipo: 'verdadeiro-falso', disciplina: 'Matemática', topico: 'Comparação e ordenação de números decimais', enunciado: 'Marque V ou F:', afirmacoes: [{ id: 'a', texto: '2,5 é maior que 2,49.', verdadeira: true }, { id: 'b', texto: '0,7 é menor que 0,65.', verdadeira: false }, { id: 'c', texto: '1,30 e 1,3 representam o mesmo número.', verdadeira: true }], solucao: 'Completando com zeros: 2,50 > 2,49; 0,70 > 0,65; e 1,30 = 1,3, porque zeros à direita da parte decimal não mudam o valor.' },
    { id: 'bib-dec-4', tipo: 'multipla', disciplina: 'Matemática', topico: 'Comparação e ordenação de números decimais', enunciado: 'Na corrida da escola, Ana fez 12,45 s, Bia fez 12,5 s e Caio fez 12,39 s. Quem chegou primeiro (menor tempo)?', alternativas: [{ id: 'a', texto: 'Ana' }, { id: 'b', texto: 'Bia' }, { id: 'c', texto: 'Caio' }, { id: 'd', texto: 'Empataram' }], correta: 'c', solucao: 'Comparando 12,45 · 12,50 · 12,39: o menor é 12,39, o tempo de Caio.' },
    { id: 'bib-dec-5', tipo: 'classificar', disciplina: 'Matemática', topico: 'Comparação e ordenação de números decimais', enunciado: 'Classifique cada número como maior ou menor que 1,5:', grupos: [{ id: 'me', nome: 'Menor que 1,5' }, { id: 'ma', nome: 'Maior que 1,5' }], itens: [{ id: '1', texto: '1,49', grupo: 'me' }, { id: '2', texto: '1,51', grupo: 'ma' }, { id: '3', texto: '0,9', grupo: 'me' }, { id: '4', texto: '2,05', grupo: 'ma' }], solucao: '1,49 e 0,9 ficam à esquerda de 1,5 na reta numérica; 1,51 e 2,05 ficam à direita.' },
  ],
}

const INDO_ARABICO: Topico = {
  id: 'indo-arabico',
  titulo: 'Comparação do sistema numérico indo-arábico com outros sistemas',
  secoes: [
    { tipo: 'texto', titulo: 'Introdução', paragrafos: ['Ao longo da história, vários povos criaram formas diferentes de contar e registrar quantidades: os egípcios, os babilônios, os romanos e os maias tinham seus próprios símbolos. O sistema que usamos hoje, com os algarismos de 0 a 9, é chamado de indo-arábico. Vamos entender por que ele se espalhou pelo mundo.'] },
    { tipo: 'texto', titulo: 'Como funciona o sistema indo-arábico', paragrafos: ['O sistema indo-arábico é decimal: agrupamos as quantidades de 10 em 10. Dez unidades formam uma dezena, dez dezenas formam uma centena, e assim por diante.', 'Ele também é posicional: o valor de um algarismo depende da posição que ele ocupa. No número 333, cada 3 vale uma coisa diferente: 300, 30 e 3.', 'E ele tem o zero, que marca uma posição vazia. Sem o zero, seria difícil diferenciar 205 de 25.'] },
    { tipo: 'texto', titulo: 'Outros sistemas de numeração', paragrafos: ['Os egípcios usavam desenhos (hieróglifos) para 1, 10, 100, 1.000… e repetiam os símbolos: para escrever 30, desenhavam três símbolos de 10.', 'Os romanos usavam letras (I, V, X, L, C, D, M) e regras de soma e subtração. Não havia zero.', 'Os babilônios agrupavam de 60 em 60. É por isso que até hoje a hora tem 60 minutos e o minuto tem 60 segundos!'] },
    { tipo: 'texto', titulo: 'Comparando os sistemas', paragrafos: ['Nos sistemas aditivos, como o egípcio, números grandes exigem muitos símbolos. No indo-arábico, com apenas 10 algarismos escrevemos qualquer número, por maior que seja.', 'Fazer contas também fica bem mais fácil: armar uma soma ou uma multiplicação com algarismos romanos seria um desafio e tanto!'] },
    { tipo: 'faq', titulo: 'Perguntas Frequentes', perguntas: [{ p: 'Por que o sistema se chama indo-arábico?', r: 'Porque foi criado na Índia e levado para a Europa pelos árabes, por volta do século IX.' }, { p: 'O que quer dizer “posicional”?', r: 'Que o valor do algarismo muda conforme a posição: no 52, o 5 vale 50; no 25, vale 5.' }, { p: 'Algum outro sistema ainda é usado hoje?', r: 'Sim! Os algarismos romanos aparecem em relógios, nomes de séculos e capítulos de livros.' }] },
    { tipo: 'video', titulo: 'Vídeo - SISTEMAS DE NUMERAÇÃO PELO MUNDO', thumb: 'biblioteca/video-thumb-professora', atual: 0, total: 214 },
  ],
  treino: [
    { id: 'bib-ia-1', tipo: 'multipla', disciplina: 'Matemática', topico: 'Sistema indo-arábico', enunciado: 'No número 4.725, quanto vale o algarismo 7?', alternativas: [{ id: 'a', texto: '7' }, { id: 'b', texto: '70' }, { id: 'c', texto: '700' }, { id: 'd', texto: '7.000' }], correta: 'c', solucao: 'O 7 ocupa a ordem das centenas, então vale 700.' },
    { id: 'bib-ia-2', tipo: 'relacione', disciplina: 'Matemática', topico: 'Sistemas de numeração', enunciado: 'Relacione cada povo à característica do seu sistema:', pares: [{ id: 'a', esquerda: 'Babilônios', direita: 'Agrupavam de 60 em 60' }, { id: 'b', esquerda: 'Romanos', direita: 'Usavam letras' }, { id: 'c', esquerda: 'Egípcios', direita: 'Usavam hieróglifos' }], solucao: 'Babilônios: base 60. Romanos: letras I, V, X, L, C, D e M. Egípcios: hieróglifos repetidos.' },
    { id: 'bib-ia-3', tipo: 'verdadeiro-falso', disciplina: 'Matemática', topico: 'Sistema indo-arábico', enunciado: 'O sistema indo-arábico tem um símbolo para o zero.', afirmacoes: [{ id: 'a', texto: 'O sistema indo-arábico tem um símbolo para o zero.', verdadeira: true }], solucao: 'Sim! O zero marca as posições vazias, como em 205.' },
  ],
}

const NATURAIS: Topico = {
  id: 'naturais',
  titulo: 'Conjunto dos números naturais',
  secoes: [
    { tipo: 'texto', titulo: 'Introdução', paragrafos: ['Quando contamos pessoas numa fila, figurinhas num álbum ou dias até as férias, usamos os números naturais. Eles foram os primeiros números que a humanidade usou e são a base para todos os outros.'] },
    { tipo: 'texto', titulo: 'Quem são os números naturais', paragrafos: ['O conjunto dos números naturais é representado pela letra ℕ e começa no zero: ℕ = {0, 1, 2, 3, 4, 5, …}.', 'As reticências mostram que ele é infinito: não existe um “maior número natural”, porque sempre dá para somar 1.'] },
    { tipo: 'texto', titulo: 'Sucessor e antecessor', paragrafos: ['O sucessor de um número natural é o número que vem logo depois dele: o sucessor de 9 é 10.', 'O antecessor é o que vem logo antes: o antecessor de 10 é 9. O zero é o único natural que não tem antecessor natural.'] },
    { tipo: 'texto', titulo: 'Números consecutivos, pares e ímpares', paragrafos: ['Números consecutivos são os que vêm um depois do outro, como 14, 15 e 16.', 'Os naturais pares terminam em 0, 2, 4, 6 ou 8. Os ímpares terminam em 1, 3, 5, 7 ou 9.'] },
    { tipo: 'faq', titulo: 'Perguntas Frequentes', perguntas: [{ p: 'O zero é um número natural?', r: 'Sim. Na escola brasileira, o conjunto ℕ começa no zero.' }, { p: 'Números com vírgula são naturais?', r: 'Não. 2,5 não é natural; os naturais são só os números inteiros a partir do zero.' }, { p: 'O que significa ℕ*?', r: 'É o conjunto dos naturais sem o zero: {1, 2, 3, …}.' }] },
    { tipo: 'video', titulo: 'Vídeo - NÚMEROS NATURAIS', thumb: 'biblioteca/video-thumb-professora', atual: 0, total: 186 },
  ],
  treino: [
    { id: 'bib-nat-1', tipo: 'multipla', disciplina: 'Matemática', topico: 'Números naturais', enunciado: 'Qual é o sucessor de 999?', alternativas: [{ id: 'a', texto: '998' }, { id: 'b', texto: '1.000' }, { id: 'c', texto: '9.999' }, { id: 'd', texto: '1.001' }], correta: 'b', solucao: 'O sucessor é o número que vem logo depois: 999 + 1 = 1.000.' },
    { id: 'bib-nat-2', tipo: 'classificar', disciplina: 'Matemática', topico: 'Números naturais', enunciado: 'Quais números são naturais?', grupos: [{ id: 's', nome: 'É natural' }, { id: 'n', nome: 'Não é natural' }], itens: [{ id: '1', texto: '0', grupo: 's' }, { id: '2', texto: '2,5', grupo: 'n' }, { id: '3', texto: '48', grupo: 's' }, { id: '4', texto: '−3', grupo: 'n' }], solucao: 'Os naturais são 0, 1, 2, 3… Números com vírgula ou negativos não fazem parte de ℕ.' },
    { id: 'bib-nat-3', tipo: 'verdadeiro-falso', disciplina: 'Matemática', topico: 'Números naturais', enunciado: 'Marque V ou F:', afirmacoes: [{ id: 'a', texto: 'O antecessor de 1 é 0.', verdadeira: true }, { id: 'b', texto: 'Existe um maior número natural.', verdadeira: false }], solucao: '0 vem antes de 1. E não existe o maior natural: sempre dá para somar 1.' },
  ],
}

const GEOMETRICA: Topico = {
  id: 'representacao-geometrica',
  titulo: 'Representação geométrica dos números naturais',
  secoes: [
    { tipo: 'texto', titulo: 'Introdução', paragrafos: ['Dá para “desenhar” os números? Sim! A reta numérica é um jeito de enxergar os números naturais como pontos numa linha, todos bem organizados.'] },
    { tipo: 'texto', titulo: 'Construindo a reta numérica', paragrafos: ['Traçamos uma reta, marcamos um ponto para o zero (a origem) e escolhemos uma distância fixa, a unidade.', 'A partir do zero, marcamos 1, 2, 3, 4… sempre com a mesma distância entre um número e o próximo.'] },
    { tipo: 'texto', titulo: 'Comparando na reta', paragrafos: ['Na reta numérica, quanto mais à direita, maior o número. Por isso 7 > 4: o 7 está à direita do 4.', 'A distância entre dois números mostra a diferença entre eles: de 4 até 7 há 3 unidades.'] },
    { tipo: 'texto', titulo: 'Escalas diferentes', paragrafos: ['Nem sempre a reta vai de 1 em 1. Podemos marcar de 10 em 10, de 100 em 100 ou de 1.000 em 1.000, conforme os números que queremos mostrar.', 'O importante é manter sempre a mesma distância entre as marcações.'] },
    { tipo: 'faq', titulo: 'Perguntas Frequentes', perguntas: [{ p: 'Onde fica o zero na reta?', r: 'Na origem, o ponto de partida. Os naturais ficam todos à direita dele.' }, { p: 'A reta termina?', r: 'Não. A seta na ponta mostra que ela continua para sempre, como os números naturais.' }] },
    { tipo: 'video', titulo: 'Vídeo - A RETA NUMÉRICA', thumb: 'biblioteca/video-thumb-professora', atual: 0, total: 142 },
  ],
  treino: [
    { id: 'bib-geo-1', tipo: 'multipla', disciplina: 'Matemática', topico: 'Reta numérica', enunciado: 'Numa reta numérica marcada de 10 em 10, que número fica entre 40 e 60?', alternativas: [{ id: 'a', texto: '45' }, { id: 'b', texto: '50' }, { id: 'c', texto: '55' }, { id: 'd', texto: '70' }], correta: 'b', solucao: 'De 10 em 10: 40, 50, 60. O número do meio é 50.' },
    { id: 'bib-geo-2', tipo: 'ordenar', disciplina: 'Matemática', topico: 'Reta numérica', enunciado: 'Ordene os números como aparecem na reta, da esquerda para a direita:', itens: [{ id: 'a', texto: '3' }, { id: 'b', texto: '8' }, { id: 'c', texto: '12' }, { id: 'd', texto: '20' }], ordem: ['a', 'b', 'c', 'd'], solucao: 'Na reta, os números crescem da esquerda para a direita: 3, 8, 12, 20.' },
  ],
}

const ROMANO: Topico = {
  id: 'romano',
  titulo: 'Sistema de numeração romano',
  secoes: [
    { tipo: 'texto', titulo: 'Introdução', paragrafos: ['Você já viu números escritos com letras em relógios, nomes de reis ou capítulos de livros? Eles são os algarismos romanos, usados pelos antigos romanos há mais de 2 mil anos.'] },
    { tipo: 'texto', titulo: 'Os sete símbolos', paragrafos: ['I = 1 · V = 5 · X = 10 · L = 50 · C = 100 · D = 500 · M = 1.000.', 'Com só esses sete símbolos, os romanos escreviam todos os números de que precisavam.'] },
    { tipo: 'texto', titulo: 'Regras de soma e subtração', paragrafos: ['Símbolo menor depois de um maior: soma. VI = 5 + 1 = 6.', 'Símbolo menor antes de um maior: subtrai. IV = 5 − 1 = 4; IX = 10 − 1 = 9.', 'I, X, C e M podem se repetir até três vezes seguidas: III = 3, XXX = 30.'] },
    { tipo: 'texto', titulo: 'Onde usamos hoje', paragrafos: ['Séculos (século XXI), nomes de papas e reis (Pedro II), capítulos e mostradores de relógio.', 'Repare: o sistema romano não tem zero e não é posicional, por isso não é usado para fazer contas.'] },
    { tipo: 'faq', titulo: 'Perguntas Frequentes', perguntas: [{ p: 'Como escrevo 2026 em romanos?', r: 'MMXXVI: M + M = 2.000, XX = 20 e VI = 6.' }, { p: 'Por que não posso escrever IIII?', r: 'Porque a regra só permite repetir até três vezes; 4 é IV.' }] },
    { tipo: 'video', titulo: 'Vídeo - ALGARISMOS ROMANOS', thumb: 'biblioteca/video-thumb-professora', atual: 0, total: 158 },
  ],
  treino: [
    { id: 'bib-rom-1', tipo: 'relacione', disciplina: 'Matemática', topico: 'Algarismos romanos', enunciado: 'Relacione cada número romano ao seu valor:', pares: [{ id: 'a', esquerda: 'IX', direita: '9' }, { id: 'b', esquerda: 'XL', direita: '40' }, { id: 'c', esquerda: 'LX', direita: '60' }, { id: 'd', esquerda: 'XC', direita: '90' }], solucao: 'IX = 10 − 1; XL = 50 − 10; LX = 50 + 10; XC = 100 − 10.' },
    { id: 'bib-rom-2', tipo: 'multipla', disciplina: 'Matemática', topico: 'Algarismos romanos', enunciado: 'Estamos no século XXI. Que número é esse?', alternativas: [{ id: 'a', texto: '19' }, { id: 'b', texto: '20' }, { id: 'c', texto: '21' }, { id: 'd', texto: '22' }], correta: 'c', solucao: 'XXI = 10 + 10 + 1 = 21.' },
  ],
}

/* ------------------------------------------------------------------ demais disciplinas (6º ano) */
const PT_SUBST: Topico = {
  id: 'substantivos-adjetivos',
  titulo: 'Substantivos e adjetivos',
  secoes: [
    { tipo: 'texto', titulo: 'Introdução', paragrafos: ['Toda frase que a gente fala ou escreve tem palavras que dão nome às coisas e palavras que contam como essas coisas são. Elas são os substantivos e os adjetivos, duas classes de palavras que andam quase sempre juntas.'] },
    { tipo: 'texto', titulo: 'O que é substantivo', paragrafos: ['Substantivo é a palavra que nomeia seres, objetos, lugares, sentimentos e ideias: menino, cidade, amizade, Brasil.', 'Ele pode ser comum (cachorro) ou próprio (Totó), simples (flor) ou composto (beija-flor).'] },
    { tipo: 'texto', titulo: 'O que é adjetivo', paragrafos: ['Adjetivo é a palavra que dá uma característica ao substantivo: céu azul, prova difícil, cachorro brincalhão.', 'O adjetivo concorda com o substantivo em gênero e número: menino alto, meninas altas.'] },
    { tipo: 'texto', titulo: 'Juntos na frase', paragrafos: ['Na frase “A menina curiosa leu um livro antigo”, menina e livro são substantivos; curiosa e antiga… ops, antigo, são adjetivos!', 'Trocar o adjetivo muda o sentido: um livro antigo é bem diferente de um livro novo.'] },
    { tipo: 'faq', titulo: 'Perguntas Frequentes', perguntas: [{ p: 'Como descubro se a palavra é substantivo?', r: 'Tente colocar “o”, “a”, “um” ou “uma” antes dela: o sonho, uma ideia.' }, { p: 'Uma palavra pode mudar de classe?', r: 'Pode! Em “o azul do mar”, azul virou substantivo.' }] },
    { tipo: 'video', titulo: 'Vídeo - SUBSTANTIVO OU ADJETIVO?', thumb: 'biblioteca/video-thumb-professora', atual: 0, total: 165 },
  ],
  treino: [
    { id: 'bib-pt-1', tipo: 'classificar', disciplina: 'Português', topico: 'Substantivos e adjetivos', enunciado: 'Classifique as palavras:', grupos: [{ id: 's', nome: 'Substantivo' }, { id: 'a', nome: 'Adjetivo' }], itens: [{ id: '1', texto: 'amizade', grupo: 's' }, { id: '2', texto: 'gentil', grupo: 'a' }, { id: '3', texto: 'escola', grupo: 's' }, { id: '4', texto: 'enorme', grupo: 'a' }], solucao: 'Amizade e escola nomeiam; gentil e enorme caracterizam.' },
    { id: 'bib-pt-2', tipo: 'multipla', disciplina: 'Português', topico: 'Substantivos e adjetivos', enunciado: 'Em “O gato preguiçoso dormiu no sofá”, qual palavra é adjetivo?', alternativas: [{ id: 'a', texto: 'gato' }, { id: 'b', texto: 'preguiçoso' }, { id: 'c', texto: 'dormiu' }, { id: 'd', texto: 'sofá' }], correta: 'b', solucao: '“Preguiçoso” dá uma característica ao gato.' },
  ],
}

const HIS_EGITO: Topico = {
  id: 'egito-nilo',
  titulo: 'A vida às margens do Nilo',
  secoes: [
    { tipo: 'texto', titulo: 'Introdução', paragrafos: ['Há mais de 5 mil anos, no meio de um grande deserto no norte da África, surgiu uma das civilizações mais impressionantes da história: o Egito Antigo. E tudo começou graças a um rio.'] },
    { tipo: 'texto', titulo: 'O presente do Nilo', paragrafos: ['Todo ano, o rio Nilo enchia e alagava suas margens. Quando as águas baixavam, deixavam uma lama escura e fértil, ótima para plantar trigo, cevada e linho.', 'Por isso o historiador grego Heródoto disse que “o Egito é uma dádiva do Nilo”.'] },
    { tipo: 'texto', titulo: 'Faraós e pirâmides', paragrafos: ['O Egito era governado pelo faraó, considerado um deus vivo. Ele controlava as terras, os celeiros e o exército.', 'As pirâmides eram túmulos para os faraós. A Grande Pirâmide de Gizé levou cerca de 20 anos para ficar pronta.'] },
    { tipo: 'texto', titulo: 'Escrita e conhecimento', paragrafos: ['Os egípcios criaram os hieróglifos, uma escrita feita com desenhos, e escreviam em papiro, um tipo de papel feito de uma planta do Nilo.', 'Eles também se destacaram na medicina, na astronomia e na matemática, que usavam para medir terras depois das cheias.'] },
    { tipo: 'faq', titulo: 'Perguntas Frequentes', perguntas: [{ p: 'Por que os egípcios faziam múmias?', r: 'Acreditavam na vida após a morte e queriam preservar o corpo para essa nova vida.' }, { p: 'Quem decifrou os hieróglifos?', r: 'O francês Champollion, em 1822, com a ajuda da Pedra de Roseta.' }] },
    { tipo: 'video', titulo: 'Vídeo - O EGITO ANTIGO', thumb: 'biblioteca/video-thumb-professora', atual: 0, total: 201 },
  ],
  treino: [
    { id: 'bib-his-1', tipo: 'multipla', disciplina: 'História', topico: 'Egito Antigo', enunciado: 'Por que as cheias do Nilo eram importantes para os egípcios?', alternativas: [{ id: 'a', texto: 'Traziam ouro das montanhas' }, { id: 'b', texto: 'Deixavam o solo fértil para a agricultura' }, { id: 'c', texto: 'Afastavam os inimigos' }, { id: 'd', texto: 'Formavam o deserto' }], correta: 'b', solucao: 'A lama deixada pelas cheias adubava as margens e permitia plantar.' },
    { id: 'bib-his-2', tipo: 'verdadeiro-falso', disciplina: 'História', topico: 'Egito Antigo', enunciado: 'Marque V ou F:', afirmacoes: [{ id: 'a', texto: 'As pirâmides eram túmulos dos faraós.', verdadeira: true }, { id: 'b', texto: 'Os hieróglifos eram escritos em papel de bambu.', verdadeira: false }], solucao: 'As pirâmides eram túmulos; os hieróglifos eram escritos em papiro.' },
  ],
}

const CIE_MISTURAS: Topico = {
  id: 'misturas',
  titulo: 'Misturas homogêneas e heterogêneas',
  secoes: [
    { tipo: 'texto', titulo: 'Introdução', paragrafos: ['O suco que você toma, o ar que respira e a areia da praia têm algo em comum: são misturas! Quase tudo à nossa volta é formado por mais de uma substância.'] },
    { tipo: 'texto', titulo: 'Mistura homogênea', paragrafos: ['Na mistura homogênea não conseguimos ver as partes separadas: ela tem uma única fase.', 'Exemplos: água com açúcar dissolvido, ar atmosférico e café coado.'] },
    { tipo: 'texto', titulo: 'Mistura heterogênea', paragrafos: ['Na mistura heterogênea dá para ver duas ou mais fases.', 'Exemplos: água e óleo, areia e água, granito (com seus grãos de cores diferentes).'] },
    { tipo: 'texto', titulo: 'Separando misturas', paragrafos: ['Filtração: separa um sólido de um líquido, como no café coado.', 'Decantação: deixa a parte mais pesada descer, como areia no fundo da água.', 'Evaporação: o líquido evapora e o sólido fica, como nas salinas que produzem sal.'] },
    { tipo: 'faq', titulo: 'Perguntas Frequentes', perguntas: [{ p: 'O leite é homogêneo?', r: 'A olho nu parece, mas no microscópio vemos gotinhas de gordura: ele é heterogêneo.' }, { p: 'Quantas fases tem água, óleo e areia?', r: 'Três: dá para ver cada componente separado.' }] },
    { tipo: 'video', titulo: 'Vídeo - MISTURAS NO DIA A DIA', thumb: 'biblioteca/video-thumb-professora', atual: 0, total: 177 },
  ],
  treino: [
    { id: 'bib-cie-1', tipo: 'classificar', disciplina: 'Ciências', topico: 'Misturas', enunciado: 'Classifique cada mistura:', grupos: [{ id: 'ho', nome: 'Homogênea' }, { id: 'he', nome: 'Heterogênea' }], itens: [{ id: '1', texto: 'Água com açúcar dissolvido', grupo: 'ho' }, { id: '2', texto: 'Água e óleo', grupo: 'he' }, { id: '3', texto: 'Ar atmosférico', grupo: 'ho' }, { id: '4', texto: 'Areia e água', grupo: 'he' }], solucao: 'Homogêneas têm uma fase só; nas heterogêneas vemos as partes separadas.' },
    { id: 'bib-cie-2', tipo: 'multipla', disciplina: 'Ciências', topico: 'Misturas', enunciado: 'Qual método separa a areia da água?', alternativas: [{ id: 'a', texto: 'Filtração' }, { id: 'b', texto: 'Ímã' }, { id: 'c', texto: 'Congelamento' }, { id: 'd', texto: 'Peneira de furos grandes' }], correta: 'a', solucao: 'O filtro segura a areia e deixa a água passar.' },
  ],
}

const ING_TOBE: Topico = {
  id: 'verb-to-be',
  titulo: 'Verb to be: afirmativa, negativa e interrogativa',
  secoes: [
    { tipo: 'texto', titulo: 'Introdução', paragrafos: ['“I am a student.” Essa frase usa o verbo mais importante do inglês: o verb to be, que significa ser ou estar. Com ele você se apresenta, diz como está e descreve pessoas e coisas.'] },
    { tipo: 'texto', titulo: 'Forma afirmativa', paragrafos: ['I am · You are · He is · She is · It is · We are · They are.', 'Na conversa, usamos as formas curtas: I’m, you’re, he’s, she’s, it’s, we’re, they’re.'] },
    { tipo: 'texto', titulo: 'Forma negativa', paragrafos: ['Basta colocar not depois do verbo: I am not tired. She is not at home.', 'Formas curtas: isn’t e aren’t. Exemplo: They aren’t late.'] },
    { tipo: 'texto', titulo: 'Forma interrogativa', paragrafos: ['Para perguntar, o verbo vem antes do sujeito: Are you ready? Is he your brother?', 'Respostas curtas: Yes, I am. / No, he isn’t.'] },
    { tipo: 'faq', titulo: 'Perguntas Frequentes', perguntas: [{ p: 'Quando uso “is”?', r: 'Com he, she, it e com um nome no singular: Maria is happy.' }, { p: 'Posso responder “Yes, I’m”?', r: 'Não. Na resposta curta afirmativa usamos a forma completa: Yes, I am.' }] },
    { tipo: 'video', titulo: 'Vídeo - VERB TO BE', thumb: 'biblioteca/video-thumb-professora', atual: 0, total: 190 },
  ],
  treino: [
    { id: 'bib-ing-1', tipo: 'multipla', disciplina: 'Inglês', topico: 'Verb to be', enunciado: 'Complete: “She ___ my best friend.”', alternativas: [{ id: 'a', texto: 'am' }, { id: 'b', texto: 'is' }, { id: 'c', texto: 'are' }, { id: 'd', texto: 'be' }], correta: 'b', solucao: 'Com she usamos is.' },
    { id: 'bib-ing-2', tipo: 'relacione', disciplina: 'Inglês', topico: 'Verb to be', enunciado: 'Relacione o pronome ao verbo:', pares: [{ id: 'a', esquerda: 'I', direita: 'am' }, { id: 'b', esquerda: 'He', direita: 'is' }, { id: 'c', esquerda: 'They', direita: 'are' }], solucao: 'I am · he/she/it is · you/we/they are.' },
  ],
}

const GEO_PAISAGEM: Topico = {
  id: 'paisagem-tempo',
  titulo: 'A paisagem ao longo do tempo',
  secoes: [
    { tipo: 'texto', titulo: 'Introdução', paragrafos: ['Tudo aquilo que os nossos sentidos alcançam num lugar é paisagem: as casas, as árvores, o barulho dos carros, o cheiro da padaria. E a paisagem não fica parada: ela muda com o tempo.'] },
    { tipo: 'texto', titulo: 'Paisagem natural e cultural', paragrafos: ['A paisagem natural tem pouca ou nenhuma interferência humana, como uma floresta preservada.', 'A paisagem cultural (ou humanizada) foi transformada pelas pessoas: ruas, plantações, pontes e cidades.'] },
    { tipo: 'texto', titulo: 'O que transforma a paisagem', paragrafos: ['A natureza muda a paisagem com a chuva, o vento, os rios e as estações do ano.', 'As pessoas mudam a paisagem quando constroem, desmatam, plantam ou recuperam áreas verdes.'] },
    { tipo: 'texto', titulo: 'Lendo fotos antigas', paragrafos: ['Comparar fotos antigas e atuais de um mesmo lugar ajuda a perceber o que mudou e o que permaneceu.', 'Essas mudanças contam a história de quem viveu e trabalhou ali.'] },
    { tipo: 'faq', titulo: 'Perguntas Frequentes', perguntas: [{ p: 'Som e cheiro fazem parte da paisagem?', r: 'Sim! Paisagem é tudo o que percebemos com os sentidos.' }, { p: 'Existe paisagem 100% natural?', r: 'Hoje é raro: quase todos os lugares já sofreram alguma ação humana.' }] },
    { tipo: 'video', titulo: 'Vídeo - A PAISAGEM MUDA', thumb: 'biblioteca/video-thumb-professora', atual: 0, total: 168 },
  ],
  treino: [
    { id: 'bib-geo2-1', tipo: 'classificar', disciplina: 'Geografia', topico: 'Paisagem', enunciado: 'Classifique os elementos da paisagem:', grupos: [{ id: 'n', nome: 'Natural' }, { id: 'c', nome: 'Cultural' }], itens: [{ id: '1', texto: 'Cachoeira', grupo: 'n' }, { id: '2', texto: 'Ponte', grupo: 'c' }, { id: '3', texto: 'Montanha', grupo: 'n' }, { id: '4', texto: 'Plantação de café', grupo: 'c' }], solucao: 'Elementos naturais existem sem ação humana; os culturais foram construídos ou modificados por pessoas.' },
    { id: 'bib-geo2-2', tipo: 'verdadeiro-falso', disciplina: 'Geografia', topico: 'Paisagem', enunciado: 'A paisagem de um lugar nunca muda.', afirmacoes: [{ id: 'a', texto: 'A paisagem de um lugar nunca muda.', verdadeira: false }], solucao: 'A paisagem muda pela ação da natureza e das pessoas.' },
  ],
}

const ART_CORES: Topico = {
  id: 'cores-primarias',
  titulo: 'Cores primárias e secundárias',
  secoes: [
    { tipo: 'texto', titulo: 'Introdução', paragrafos: ['Os artistas criam milhares de tons a partir de poucas cores. O segredo está nas cores primárias e no que acontece quando a gente mistura uma com a outra.'] },
    { tipo: 'texto', titulo: 'Cores primárias', paragrafos: ['Na pintura com tinta, as cores primárias tradicionais são vermelho, amarelo e azul.', 'Elas são chamadas assim porque não podem ser criadas misturando outras tintas.'] },
    { tipo: 'texto', titulo: 'Cores secundárias', paragrafos: ['Misturando duas primárias em partes iguais, nascem as secundárias:', 'Amarelo + azul = verde · Vermelho + amarelo = laranja · Vermelho + azul = roxo.'] },
    { tipo: 'texto', titulo: 'O círculo cromático', paragrafos: ['O círculo cromático organiza as cores em roda. As cores que ficam frente a frente são complementares, como azul e laranja, e criam contraste forte.', 'Tarsila do Amaral usava esses contrastes para deixar suas pinturas vibrantes.'] },
    { tipo: 'faq', titulo: 'Perguntas Frequentes', perguntas: [{ p: 'E o preto e o branco?', r: 'São usados para escurecer ou clarear as cores, criando tons diferentes.' }, { p: 'As primárias da tela do celular são as mesmas?', r: 'Não: na luz, as primárias são vermelho, verde e azul (RGB).' }] },
    { tipo: 'video', titulo: 'Vídeo - MISTURANDO CORES', thumb: 'biblioteca/video-thumb-professora', atual: 0, total: 150 },
  ],
  treino: [
    { id: 'bib-art-1', tipo: 'relacione', disciplina: 'Artes', topico: 'Cores', enunciado: 'Relacione a mistura à cor que ela forma:', pares: [{ id: 'a', esquerda: 'Amarelo + azul', direita: 'Verde' }, { id: 'b', esquerda: 'Vermelho + amarelo', direita: 'Laranja' }, { id: 'c', esquerda: 'Vermelho + azul', direita: 'Roxo' }], solucao: 'Duas primárias misturadas formam uma secundária.' },
    { id: 'bib-art-2', tipo: 'multipla', disciplina: 'Artes', topico: 'Cores', enunciado: 'Qual destas é uma cor primária na pintura?', alternativas: [{ id: 'a', texto: 'Verde' }, { id: 'b', texto: 'Laranja' }, { id: 'c', texto: 'Azul' }, { id: 'd', texto: 'Roxo' }], correta: 'c', solucao: 'Vermelho, amarelo e azul são as primárias tradicionais.' },
  ],
}

/* ------------------------------------------------------------------ catálogo */
type Catalogo = Record<DiscId, Partial<Record<number, Unidade[]>>>

export const CATALOGO: Catalogo = {
  matematica: {
    6: [
      {
        id: 'numeros',
        nome: 'Números',
        assuntos: [
          { id: 'sistemas-numeracao-decimal', titulo: 'Sistemas de numeração decimal', topicos: [INDO_ARABICO, NATURAIS, GEOMETRICA, ROMANO, DECIMAIS] },
          breve('operacoes-naturais', 'Operações com números naturais', 6),
          breve('multiplos-divisores', 'Múltiplos e divisores', 5),
          breve('operacoes-racionais', 'Operações com números racionais', 4),
          breve('fracoes', 'Frações', 7),
          breve('potencias-10', 'Potências de 10', 3),
          breve('porcentagem', 'Porcentagem', 4),
          breve('numeros-primos', 'Números primos', 3),
          breve('potenciacao-naturais', 'Potenciação com Números Naturais', 4),
        ],
      },
      { id: 'algebra', nome: 'Álgebra', assuntos: [breve('igualdade', 'Propriedades da igualdade', 3), breve('sequencias', 'Sequências numéricas', 2)] },
      { id: 'geometria', nome: 'Geometria', assuntos: [breve('plano-cartesiano', 'Plano cartesiano', 3), breve('poligonos', 'Polígonos', 5), breve('prismas', 'Prismas e pirâmides', 4)] },
      { id: 'grandezas', nome: 'Grandezas e medidas', assuntos: [breve('unidades', 'Unidades de medida', 4), breve('perimetro-area', 'Perímetro e área', 5), breve('angulos', 'Ângulos', 3)] },
      { id: 'probabilidade', nome: 'Probabilidade e Estatística', assuntos: [breve('probabilidade', 'Cálculo de probabilidade', 3), breve('graficos', 'Gráficos e tabelas', 4)] },
    ],
    7: [
      {
        id: 'numeros',
        nome: 'Números',
        assuntos: [
          breve('comparacao-inteiros', 'Comparação e Ordenação de Números Inteiros', 6),
          breve('adicao-inteiros', 'Propriedades da adição de números inteiros', 12),
          breve('mult-div-inteiros', 'Multiplicação e Divisão de Números Inteiros', 5),
          breve('potenciacao-inteiros', 'Potenciação de números inteiros', 3),
          breve('radiciacao-inteiros', 'Radiciação de números inteiros', 7),
          breve('multiplicacao-fracoes', 'Multiplicação de frações', 7),
          breve('simplificacao-fracoes', 'Simplificação de frações', 4),
          breve('numeros-mistos', 'Números mistos', 3),
        ],
      },
      { id: 'algebra', nome: 'Álgebra', assuntos: [breve('equacoes-1', 'Equações do 1º grau', 6)] },
    ],
    8: [
      {
        id: 'numeros',
        nome: 'Números',
        assuntos: [
          breve('prop-potenciacao-inteiros', 'Propriedades da Potenciação com Números Inteiros', 6),
          breve('dizimas', 'Dízimas periódicas', 3),
          breve('racionais-decimal', 'Divisão e multiplicação de números racionais na forma decimal', 8),
          breve('racionais-geometrica', 'Representação geométrica dos racionais', 10),
          breve('divisao-euclidiana', 'Divisão euclidiana', 4),
        ],
      },
      { id: 'algebra', nome: 'Álgebra', assuntos: [breve('sistemas-equacoes', 'Sistemas de equações', 5)] },
    ],
    9: [
      {
        id: 'numeros',
        nome: 'Números',
        assuntos: [
          breve('notacao-cientifica', 'Introdução à notação científica', 10),
          breve('irracionais', 'Conjunto dos Números Irracionais', 11),
          breve('aproximacao', 'Aproximação de Números para Múltiplos de Potências de 10', 12),
        ],
      },
      { id: 'algebra', nome: 'Álgebra', assuntos: [breve('equacoes-2', 'Equações do 2º grau', 6)] },
    ],
  },
  portugues: {
    6: [
      { id: 'leitura', nome: 'Leitura', assuntos: [breve('jornalisticos', 'Gêneros jornalísticos', 4), breve('contos', 'Contos e crônicas', 5)] },
      { id: 'analise', nome: 'Análise linguística', assuntos: [{ id: 'classes-palavras', titulo: 'Classes de palavras', topicos: [PT_SUBST] }, breve('pontuacao', 'Pontuação', 3)] },
      { id: 'producao', nome: 'Produção de textos', assuntos: [breve('narrativo', 'Texto narrativo', 4)] },
    ],
  },
  historia: {
    6: [
      { id: 'tempo', nome: 'Tempo e fontes históricas', assuntos: [breve('fontes', 'Fontes históricas', 3), breve('calendarios', 'Calendários e contagem do tempo', 2)] },
      { id: 'antiguidade', nome: 'Antiguidade', assuntos: [{ id: 'egito-antigo', titulo: 'Egito Antigo', topicos: [HIS_EGITO] }, breve('grecia', 'Grécia Antiga', 5), breve('roma', 'Roma Antiga', 5)] },
      { id: 'americas', nome: 'Povos das Américas', assuntos: [breve('indigenas', 'Povos indígenas do Brasil', 4)] },
    ],
  },
  ciencias: {
    6: [
      { id: 'materia', nome: 'Matéria e energia', assuntos: [{ id: 'misturas', titulo: 'Misturas', topicos: [CIE_MISTURAS] }, breve('transformacoes', 'Transformações químicas', 3)] },
      { id: 'vida', nome: 'Vida e evolução', assuntos: [breve('celula', 'A célula', 4), breve('sistema-nervoso', 'Sistema nervoso', 3)] },
      { id: 'terra', nome: 'Terra e Universo', assuntos: [breve('forma-terra', 'Forma da Terra', 2), breve('camadas', 'Camadas da Terra', 3)] },
    ],
  },
  ingles: {
    6: [
      { id: 'vocabulario', nome: 'Vocabulário', assuntos: [breve('family', 'Family members', 3), breve('school', 'School objects', 2)] },
      { id: 'gramatica', nome: 'Gramática', assuntos: [{ id: 'verb-to-be', titulo: 'Verb to be', topicos: [ING_TOBE] }, breve('pronouns', 'Personal pronouns', 2)] },
    ],
  },
  geografia: {
    6: [
      { id: 'lugar', nome: 'O sujeito e seu lugar no mundo', assuntos: [{ id: 'paisagem', titulo: 'Paisagem', topicos: [GEO_PAISAGEM] }, breve('lugar', 'Lugar e identidade', 2)] },
      { id: 'natureza', nome: 'Natureza, ambientes e qualidade de vida', assuntos: [breve('ciclo-agua', 'Ciclo da água', 3), breve('biomas', 'Biomas brasileiros', 6)] },
      { id: 'representacao', nome: 'Formas de representação', assuntos: [breve('mapas', 'Mapas e escalas', 4)] },
    ],
  },
  artes: {
    6: [
      { id: 'visuais', nome: 'Artes visuais', assuntos: [{ id: 'cores', titulo: 'Cores', topicos: [ART_CORES] }, breve('rupestre', 'Arte rupestre', 2)] },
      { id: 'musica', nome: 'Música', assuntos: [breve('instrumentos', 'Instrumentos musicais', 3)] },
      { id: 'teatro', nome: 'Teatro', assuntos: [breve('teatro-grego', 'Teatro grego', 2)] },
    ],
  },
}

/* ------------------------------------------------------------------ conteúdo genérico (demonstração da jornada inteira) */
// anos que faltavam (7º ao 9º fora de Matemática) e tópicos gerados para todo assunto ainda sem conteúdo escrito
for (const [disc, anos] of Object.entries(ANOS_EXTRAS)) for (const [ano, us] of Object.entries(anos)) CATALOGO[disc as DiscId][+ano] ??= us
for (const d of DISCIPLINAS)
  for (const [ano, us] of Object.entries(CATALOGO[d.id]))
    for (const un of us ?? []) for (const a of un.assuntos) if (!a.topicos.length) a.topicos = topicosGenericos(`${d.id}-${ano}`, a, d.nome, +ano, a.previstos ?? 3)

/* ------------------------------------------------------------------ índices */
export type Local = { disc: Disciplina; ano: number; unidade: Unidade; assunto: Assunto; topico?: Topico }

export const unidadesDe = (disc: DiscId, ano: number): Unidade[] => CATALOGO[disc]?.[ano] ?? []

/** todos os assuntos de todas as disciplinas/anos (busca global) */
export const TODOS_ASSUNTOS: Local[] = DISCIPLINAS.flatMap((d) =>
  ANOS.flatMap((ano) => unidadesDe(d.id, ano).flatMap((u) => u.assuntos.map((a) => ({ disc: d, ano, unidade: u, assunto: a })))),
)

export const acharAssunto = (disc: DiscId, ano: number, id: string): Local | undefined => TODOS_ASSUNTOS.find((l) => l.disc.id === disc && l.ano === ano && l.assunto.id === id)

const TOPICOS: Local[] = TODOS_ASSUNTOS.flatMap((l) => l.assunto.topicos.map((t) => ({ ...l, topico: t })))
export const acharTopico = (id: string): (Local & { topico: Topico }) | undefined => TOPICOS.find((l) => l.topico?.id === id) as (Local & { topico: Topico }) | undefined

/** normaliza para buscar (sem acento, minúsculas) */
export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()

/* ------------------------------------------------------------------ progresso */
export type ProgTopico = { vistas: number[]; atual: number; treino?: { acertos: number; total: number; pontos: number }; quando: number }
export type EstadoBib = { topicos: Record<string, ProgTopico>; semeado: string[] }
export const ESTADO_INICIAL: EstadoBib = { topicos: {}, semeado: [] }

export const feitosDoTopico = (p?: ProgTopico) => (p ? p.vistas.length + (p.treino ? 1 : 0) : 0)

/** progresso de exemplo (Home "Continue estudando" do Figma) */
export function semearExemplo(m: EstadoBib) {
  const agora = Date.now()
  const faixa = (n: number) => Array.from({ length: n }, (_, i) => i)
  m.topicos['paisagem-tempo'] ??= { vistas: faixa(1), atual: 1, quando: agora - 1000 }
  m.topicos['indo-arabico'] ??= { vistas: faixa(6), atual: 5, quando: agora - 2000 }
  m.topicos['naturais'] ??= { vistas: faixa(2), atual: 2, quando: agora - 3000 }
}
