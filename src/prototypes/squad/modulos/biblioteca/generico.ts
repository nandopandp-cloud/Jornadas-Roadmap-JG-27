// Biblioteca · conteúdo genérico para demonstrar a jornada inteira.
// Todo assunto que ainda não tem tópicos escritos ganha tópicos gerados aqui (resumo com 6 seções + treino de 5 questões,
// um de cada tipo do motor). Os textos são de demonstração: servem para navegar, ler, treinar e ganhar pontos de ponta a ponta.
// Os tópicos escritos à mão (Decimais, Indo-arábico, Egito…) continuam como estão.
import type { Questao } from '../../quiz/tipos'
import type { Assunto, Secao, Topico, Unidade } from './dados'

/** títulos dos tópicos gerados, na ordem da trilha do assunto (até 12) */
const PADROES = [
  (a: string) => `Primeiros passos: ${a}`,
  (a: string) => `${a}: conceitos principais`,
  (a: string) => `${a} no dia a dia`,
  (a: string) => `${a}: passo a passo`,
  (a: string) => `${a}: erros comuns`,
  (a: string) => `${a} na prática`,
  (a: string) => `${a} e outros conteúdos`,
  (a: string) => `${a}: desafios`,
  (a: string) => `${a}: curiosidades`,
  (a: string) => `${a}: revisão geral`,
  (a: string) => `${a}: aprofundamento`,
  (a: string) => `${a}: projeto final`,
]

/** número estável a partir de um texto (duração do vídeo etc.) */
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

/** outra disciplina, para a afirmação falsa do treino */
const OUTRA: Record<string, string> = {
  Matemática: 'Artes',
  Português: 'Matemática',
  História: 'Ciências da Natureza',
  'Ciências da Natureza': 'História',
  Inglês: 'Geografia',
  Geografia: 'Inglês',
  Artes: 'Matemática',
}

function secoes(t: string, a: string, disc: string, ano: number, k: number): Secao[] {
  return [
    {
      tipo: 'texto',
      titulo: 'Introdução',
      paragrafos: [
        `Neste tópico de ${disc} do ${ano}º ano, você vai estudar “${t}”, uma parte do assunto ${a}. Leia com calma, observe os exemplos e, no fim, teste o que aprendeu no treino.`,
      ],
    },
    {
      tipo: 'texto',
      titulo: 'A ideia central',
      paragrafos: [
        `${a} aparece em muitas situações do nosso dia a dia. Entender este tópico ajuda você a resolver problemas com mais segurança e a fazer conexões com outros conteúdos de ${disc}.`,
        'Uma boa estratégia é observar o que se repete nos exemplos, anotar as palavras-chave e tentar explicar a ideia com as suas próprias palavras.',
      ],
    },
    {
      tipo: 'texto',
      titulo: 'Exemplo comentado',
      paragrafos: [
        `Imagine que a sua turma recebeu um desafio sobre ${a}. O primeiro passo é ler o enunciado com atenção e separar o que já se sabe do que se quer descobrir.`,
        'Depois, escolha um caminho, faça o registro de cada etapa e confira se o resultado faz sentido. Se não fizer, volte um passo: errar e corrigir também é aprender!',
      ],
    },
    {
      tipo: 'texto',
      titulo: 'Para lembrar',
      paragrafos: [
        `• “${t}” faz parte do assunto ${a}.`,
        '• Ler o enunciado com atenção evita a maioria dos erros.',
        k === 0 ? '• Este é o primeiro tópico da trilha: os próximos aprofundam o que você viu aqui.' : '• Revise os tópicos anteriores sempre que surgir uma dúvida.',
      ],
    },
    {
      tipo: 'faq',
      titulo: 'Perguntas Frequentes',
      perguntas: [
        { p: 'Preciso ler tudo antes de fazer o treino?', r: 'É o ideal! O treino usa o que aparece no resumo, então ler antes ajuda você a acertar mais.' },
        { p: 'E se eu errar no treino?', r: 'Sem problema: veja a solução de cada questão e tente de novo. Os erros mostram o que vale revisar.' },
        { p: `Onde mais eu encontro ${a}?`, r: `Em Treinos, Batalhas e nas atividades da sua escola de ${disc}.` },
      ],
    },
    { tipo: 'video', titulo: `Vídeo - ${t.toUpperCase()}`, thumb: 'biblioteca/video-thumb-professora', atual: 0, total: 120 + (hash(t) % 120) },
  ]
}

function treino(id: string, t: string, a: string, disc: string): Questao[] {
  const base = { disciplina: disc, topico: t }
  return [
    {
      ...base,
      id: `${id}-q1`,
      tipo: 'multipla',
      enunciado: `Qual é a melhor forma de começar a estudar “${t}”?`,
      alternativas: [
        { id: 'a', texto: 'Pular direto para o treino sem ler nada' },
        { id: 'b', texto: 'Ler o resumo com atenção e observar os exemplos' },
        { id: 'c', texto: 'Decorar as respostas do treino' },
        { id: 'd', texto: 'Estudar só na véspera da prova' },
      ],
      correta: 'b',
      solucao: 'Ler o resumo e observar os exemplos prepara você para entender o conteúdo, não só para acertar.',
    },
    {
      ...base,
      id: `${id}-q2`,
      tipo: 'verdadeiro-falso',
      enunciado: 'Marque V ou F:',
      afirmacoes: [
        { id: 'a', texto: `“${t}” faz parte do assunto ${a}.`, verdadeira: true },
        { id: 'b', texto: `Este tópico é da disciplina ${OUTRA[disc] ?? 'Artes'}.`, verdadeira: false },
        { id: 'c', texto: 'Errar no treino também faz parte do aprendizado.', verdadeira: true },
      ],
      solucao: `O tópico é de ${disc}, dentro do assunto ${a}. E errar faz parte: a solução mostra o caminho certo.`,
    },
    {
      ...base,
      id: `${id}-q3`,
      tipo: 'ordenar',
      enunciado: 'Ordene as etapas deste tópico, da primeira à última:',
      itens: [
        { id: 'a', texto: 'Ler a introdução' },
        { id: 'b', texto: 'Estudar o exemplo comentado' },
        { id: 'c', texto: 'Assistir ao vídeo' },
        { id: 'd', texto: 'Fazer o treino' },
      ],
      ordem: ['a', 'b', 'c', 'd'],
      solucao: 'O resumo começa pela introdução, passa pelo exemplo e termina no vídeo. Depois vem o treino.',
    },
    {
      ...base,
      id: `${id}-q4`,
      tipo: 'relacione',
      enunciado: 'Relacione cada parte do tópico ao que ela faz:',
      pares: [
        { id: 'a', esquerda: 'Introdução', direita: 'Apresenta o tema' },
        { id: 'b', esquerda: 'Perguntas frequentes', direita: 'Tira dúvidas comuns' },
        { id: 'c', esquerda: 'Treino', direita: 'Testa o que você aprendeu' },
      ],
      solucao: 'A introdução apresenta, as perguntas frequentes esclarecem e o treino verifica o que você aprendeu.',
    },
    {
      ...base,
      id: `${id}-q5`,
      tipo: 'classificar',
      enunciado: 'Classifique cada atitude de estudo:',
      grupos: [
        { id: 'ajuda', nome: 'Ajuda a aprender' },
        { id: 'atrapalha', nome: 'Atrapalha' },
      ],
      itens: [
        { id: '1', texto: 'Explicar com as suas palavras', grupo: 'ajuda' },
        { id: '2', texto: 'Revisar os erros', grupo: 'ajuda' },
        { id: '3', texto: 'Estudar com notificações ligadas', grupo: 'atrapalha' },
        { id: '4', texto: 'Copiar sem entender', grupo: 'atrapalha' },
      ],
      solucao: 'Explicar e revisar fixam o conteúdo; distrações e cópias sem entender atrapalham.',
    },
  ]
}

/** tópicos genéricos de um assunto (n = quantidade prevista) */
export function topicosGenericos(prefixo: string, a: Assunto, disc: string, ano: number, n: number): Topico[] {
  return Array.from({ length: Math.min(n, PADROES.length) }, (_, k) => {
    const id = `${prefixo}-${a.id}-${k + 1}`
    const titulo = PADROES[k](a.titulo)
    return { id, titulo, secoes: secoes(titulo, a.titulo, disc, ano, k), treino: treino(`bib-${id}`, titulo, a.titulo, disc) }
  })
}

/** unidades de demonstração dos anos que ainda não existiam (7º ao 9º fora de Matemática): 3 tópicos por assunto */
const u = (id: string, nome: string, assuntos: [string, string][]): Unidade => ({ id, nome, assuntos: assuntos.map(([aid, titulo]) => ({ id: aid, titulo, topicos: [], previstos: 3 })) })

export const ANOS_EXTRAS: Record<string, Record<number, Unidade[]>> = {
  portugues: {
    7: [u('leitura', 'Leitura', [['textos-argumentativos', 'Textos argumentativos'], ['poemas', 'Poemas']]), u('analise', 'Análise linguística', [['verbos', 'Verbos e tempos verbais'], ['concordancia', 'Concordância']])],
    8: [u('leitura', 'Leitura', [['reportagem', 'Reportagem e notícia'], ['cronica', 'Crônica']]), u('analise', 'Análise linguística', [['oracoes-coordenadas', 'Orações coordenadas'], ['vozes-verbais', 'Vozes verbais']])],
    9: [u('leitura', 'Leitura', [['artigo-opiniao', 'Artigo de opinião'], ['literatura-brasileira', 'Literatura brasileira']]), u('analise', 'Análise linguística', [['oracoes-subordinadas', 'Orações subordinadas'], ['regencia-crase', 'Regência e crase']])],
  },
  historia: {
    7: [u('medieval', 'Mundo medieval', [['feudalismo', 'Feudalismo'], ['bizantino', 'Islã e Império Bizantino']]), u('navegacoes', 'Grandes navegações', [['expansao-maritima', 'Expansão marítima europeia'], ['africa', 'Povos da África']])],
    8: [u('revolucoes', 'Iluminismo e revoluções', [['iluminismo', 'Iluminismo'], ['revolucao-francesa', 'Revolução Francesa']]), u('imperio', 'Brasil Império', [['independencia', 'Independência do Brasil'], ['segundo-reinado', 'Segundo Reinado']])],
    9: [u('seculo-xx', 'Século XX', [['primeira-guerra', 'Primeira Guerra Mundial'], ['segunda-guerra', 'Segunda Guerra Mundial']]), u('republica', 'Brasil República', [['era-vargas', 'Era Vargas'], ['redemocratizacao', 'Redemocratização']])],
  },
  ciencias: {
    7: [u('vida', 'Vida e evolução', [['ecossistemas', 'Ecossistemas brasileiros'], ['microrganismos', 'Microrganismos']]), u('terra', 'Terra e Universo', [['atmosfera', 'Atmosfera'], ['placas', 'Placas tectônicas']])],
    8: [u('materia', 'Matéria e energia', [['fontes-energia', 'Fontes de energia'], ['circuitos', 'Circuitos elétricos']]), u('vida', 'Vida e evolução', [['reproducao', 'Reprodução'], ['endocrino', 'Sistema endócrino']])],
    9: [u('materia', 'Matéria e energia', [['atomos', 'Átomos e elementos'], ['ondas', 'Ondas e radiações']]), u('vida', 'Vida e evolução', [['genetica', 'Genética e hereditariedade'], ['evolucao', 'Evolução das espécies']])],
  },
  ingles: {
    7: [u('vocabulario', 'Vocabulário', [['daily-routine', 'Daily routine'], ['food', 'Food and drinks']]), u('gramatica', 'Gramática', [['simple-present', 'Simple present'], ['can', "Can and can't"]])],
    8: [u('vocabulario', 'Vocabulário', [['jobs', 'Jobs and occupations'], ['travel', 'Travel']]), u('gramatica', 'Gramática', [['simple-past', 'Simple past'], ['comparatives', 'Comparatives']])],
    9: [u('vocabulario', 'Vocabulário', [['technology', 'Technology'], ['environment', 'Environment']]), u('gramatica', 'Gramática', [['present-perfect', 'Present perfect'], ['future', 'Future with will and going to']])],
  },
  geografia: {
    7: [u('territorio', 'Território brasileiro', [['formacao-territorio', 'Formação do território'], ['regioes', 'Regiões do Brasil']]), u('populacao', 'População', [['populacao-brasileira', 'População brasileira'], ['migracoes', 'Migrações']])],
    8: [u('america', 'América', [['continente-americano', 'Continente americano'], ['america-latina', 'América Latina']]), u('africa', 'África', [['continente-africano', 'Continente africano'], ['conflitos', 'Conflitos e cooperação']])],
    9: [u('europa-asia', 'Europa e Ásia', [['europa', 'Continente europeu'], ['asia', 'Continente asiático']]), u('globalizacao', 'Mundo globalizado', [['globalizacao', 'Globalização'], ['blocos', 'Blocos econômicos']])],
  },
  artes: {
    7: [u('visuais', 'Artes visuais', [['perspectiva', 'Perspectiva'], ['barroco', 'Arte barroca']]), u('danca', 'Dança', [['dancas-brasileiras', 'Danças brasileiras']])],
    8: [u('visuais', 'Artes visuais', [['arte-moderna', 'Arte moderna'], ['fotografia', 'Fotografia']]), u('musica', 'Música', [['ritmos', 'Ritmos brasileiros']])],
    9: [u('visuais', 'Artes visuais', [['arte-contemporanea', 'Arte contemporânea'], ['grafite', 'Grafite e arte urbana']]), u('teatro', 'Teatro', [['teatro-brasileiro', 'Teatro brasileiro']])],
  },
}
