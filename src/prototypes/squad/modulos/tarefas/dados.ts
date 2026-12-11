// Tarefas · tópicos, questões e mensagens do professor (dados de exemplo do Figma "Conhecendo as pirâmides").
import type { Atividade } from '../../nucleo/dados'
import type { Questao } from '../../quiz'
import { extra } from '../escolas/dados'
import type { GrupoTopicos, Professor } from '../escolas/comum'

export type Topico = { id: string; disciplina: string; nome: string; questoes: Questao[] }

/** múltipla escolha curta: correta = índice da alternativa certa */
const mq = (id: string, enunciado: string, alts: string[], correta: number, o: { apoio?: string; img?: string; solucao?: string } = {}): Questao => ({
  id,
  tipo: 'multipla',
  enunciado,
  alternativas: alts.map((texto, i) => ({ id: `${id}-${i}`, texto })),
  correta: `${id}-${correta}`,
  ...o,
})

/* ------------------------------------------------------------------ banco por tópico */
const BANCO: Record<string, Omit<Topico, 'id'>> = {
  'piramides-mat': {
    disciplina: 'Matemática',
    nome: 'Pirâmides: geometria espacial e suas aplicações',
    questoes: [
      mq('pm1', 'Quantas faces tem uma pirâmide de base quadrada?', ['4 faces', '5 faces', '6 faces', '8 faces'], 1, { solucao: 'São 4 faces triangulares laterais + 1 base quadrada = 5 faces.' }),
      mq('pm2', 'Qual é o formato das faces laterais de uma pirâmide?', ['Quadrados', 'Círculos', 'Triângulos', 'Retângulos'], 2),
      mq('pm3', 'Uma pirâmide de base quadrada tem quantos vértices?', ['4', '5', '6', '8'], 1, { solucao: '4 vértices na base e 1 no topo (ápice).' }),
      mq('pm4', 'Qual sólido abaixo NÃO é uma pirâmide?', ['Tetraedro', 'Pirâmide hexagonal', 'Cubo', 'Pirâmide triangular'], 2),
      mq('pm5', 'O ponto mais alto de uma pirâmide, onde as faces laterais se encontram, chama-se:', ['Aresta', 'Ápice (vértice)', 'Base', 'Diagonal'], 1),
    ],
  },
  'piramides-hist': {
    disciplina: 'História',
    nome: 'As pirâmides do Egito',
    questoes: [
      mq('ph1', 'As grandes pirâmides de Gizé foram construídas principalmente para:', ['Servir de templos para festas', 'Ser túmulos dos faraós', 'Guardar a colheita de trigo', 'Proteger a cidade de invasões'], 1, { img: 'prova-genial/foto-piramides-exemplo' }),
      mq('ph2', 'Às margens de qual rio se desenvolveu a civilização egípcia?', ['Rio Nilo', 'Rio Amazonas', 'Rio Tigre', 'Rio Danúbio'], 0),
      mq('ph3', 'Como era chamado o governante do Antigo Egito?', ['Imperador', 'Faraó', 'César', 'Rei Sol'], 1),
      mq('ph4', 'A escrita dos antigos egípcios, feita com desenhos e símbolos, é chamada de:', ['Cuneiforme', 'Alfabeto latino', 'Hieróglifos', 'Braille'], 2),
    ],
  },
  'ciencias-1': {
    disciplina: 'Ciências',
    nome: 'Cadeias e teias alimentares',
    questoes: [
      mq('ci1', 'Em uma cadeia alimentar, as plantas são chamadas de:', ['Consumidores', 'Produtores', 'Decompositores', 'Predadores'], 1),
      mq('ci2', 'Fungos e bactérias que transformam restos de seres vivos são:', ['Produtores', 'Consumidores primários', 'Decompositores', 'Herbívoros'], 2),
      mq('ci3', 'Um animal que come apenas plantas é chamado de:', ['Carnívoro', 'Onívoro', 'Herbívoro', 'Decompositor'], 2),
      mq('ci4', 'Na cadeia "capim → gafanhoto → sapo → cobra", o sapo é:', ['Produtor', 'Consumidor secundário', 'Consumidor primário', 'Decompositor'], 1),
    ],
  },
  'ciencias-2': {
    disciplina: 'Ciências da Natureza',
    nome: 'Biomas brasileiros e biodiversidade',
    questoes: [
      mq('cb1', 'Qual bioma brasileiro é conhecido como a maior floresta tropical do mundo?', ['Caatinga', 'Amazônia', 'Pampa', 'Cerrado'], 1),
      mq('cb2', 'O bioma com clima semiárido, típico do Nordeste, é a:', ['Mata Atlântica', 'Caatinga', 'Amazônia', 'Pantanal'], 1),
      mq('cb3', 'Biodiversidade significa:', ['A quantidade de chuva de uma região', 'A variedade de seres vivos de um lugar', 'O tamanho de uma floresta', 'A temperatura média do ar'], 1),
      mq('cb4', 'A maior planície alagável do planeta fica no bioma:', ['Pantanal', 'Pampa', 'Cerrado', 'Caatinga'], 0),
    ],
  },
  portugues: {
    disciplina: 'Língua Portuguesa',
    nome: 'Leitura e interpretação de textos',
    questoes: [
      mq('lp1', 'Em "O menino correu rapidamente", a palavra "rapidamente" é um:', ['Substantivo', 'Adjetivo', 'Advérbio', 'Verbo'], 2),
      mq('lp2', 'Qual frase está escrita corretamente?', ['Nós vai à escola.', 'Nós vamos à escola.', 'Nós vamo na escola.', 'Nós iremo à escola.'], 1),
      mq('lp3', 'O narrador que participa da história é chamado de narrador:', ['Observador', 'Personagem', 'Onisciente', 'Ausente'], 1),
      mq('lp4', 'Um texto que conta uma história com moral no final é uma:', ['Receita', 'Notícia', 'Fábula', 'Bula'], 2),
    ],
  },
  geografia: {
    disciplina: 'Geografia',
    nome: 'Cidades e paisagens',
    questoes: [
      mq('ge1', 'O crescimento das cidades com a saída de pessoas do campo é chamado de:', ['Urbanização', 'Desmatamento', 'Erosão', 'Migração animal'], 0),
      mq('ge2', 'Qual elemento é típico de uma paisagem urbana?', ['Plantação extensa', 'Prédios e avenidas', 'Floresta fechada', 'Rios sem pontes'], 1),
      mq('ge3', 'A forma de relevo mais plana e baixa é a:', ['Montanha', 'Planalto', 'Planície', 'Serra'], 2),
      mq('ge4', 'O instrumento que indica os pontos cardeais é a:', ['Régua', 'Bússola', 'Lupa', 'Balança'], 1),
    ],
  },
  ingles: {
    disciplina: 'Língua Inglesa',
    nome: 'Present continuous',
    questoes: [
      mq('in1', 'Complete: "She ___ reading a book now."', ['am', 'is', 'are', 'be'], 1),
      mq('in2', 'Complete: "They ___ playing soccer."', ['is', 'am', 'are', 'was'], 2),
      mq('in3', 'Qual frase está no present continuous?', ['I play guitar.', 'I am playing guitar.', 'I played guitar.', 'I will play guitar.'], 1),
      mq('in4', '"Estou estudando" em inglês é:', ['I study', 'I am studying', 'I studied', 'I studies'], 1),
    ],
  },
  historia: {
    disciplina: 'História',
    nome: 'Brasil Colônia',
    questoes: [
      mq('hi1', 'Qual foi o principal produto da economia do Brasil Colônia no Nordeste?', ['Café', 'Açúcar', 'Borracha', 'Soja'], 1),
      mq('hi2', 'Os engenhos eram lugares onde se produzia:', ['Ouro', 'Algodão', 'Açúcar', 'Ferro'], 2),
      mq('hi3', 'Em que ano os portugueses chegaram ao território que hoje é o Brasil?', ['1500', '1822', '1888', '1492'], 0),
      mq('hi4', 'A primeira capital do Brasil foi:', ['Rio de Janeiro', 'Brasília', 'Salvador', 'São Paulo'], 2),
    ],
  },
  'ciencias-3': {
    disciplina: 'Ciências da Natureza',
    nome: 'Sistema solar',
    questoes: [
      mq('ss1', 'Qual é o planeta mais próximo do Sol?', ['Vênus', 'Terra', 'Mercúrio', 'Marte'], 2),
      mq('ss2', 'O maior planeta do sistema solar é:', ['Saturno', 'Júpiter', 'Netuno', 'Terra'], 1),
      mq('ss3', 'A Terra leva quanto tempo para dar uma volta completa ao redor do Sol?', ['Um dia', 'Um mês', 'Um ano', 'Uma semana'], 2),
      mq('ss4', 'O planeta conhecido pelos seus anéis bem visíveis é:', ['Saturno', 'Marte', 'Mercúrio', 'Vênus'], 0),
    ],
  },
  'portugues-2': {
    disciplina: 'Língua Portuguesa',
    nome: 'Realismo e Machado de Assis',
    questoes: [
      mq('ma1', 'Machado de Assis é o autor de:', ['Dom Casmurro', 'O Cortiço', 'Iracema', 'Vidas Secas'], 0),
      mq('ma2', 'O Realismo se preocupava em retratar:', ['Seres mágicos', 'A sociedade como ela é', 'Apenas a natureza', 'Heróis invencíveis'], 1),
      mq('ma3', 'Machado de Assis fundou a:', ['Academia Brasileira de Letras', 'Semana de Arte Moderna', 'Biblioteca Nacional', 'Imprensa Régia'], 0),
    ],
  },
}

/** tópicos de cada tarefa (por id da atividade); as outras usam a disciplina */
const TOPICOS_DA_TAREFA: Record<string, string[]> = {
  e3: ['piramides-mat', 'piramides-hist'],
  a3: ['ciencias-1', 'ciencias-2'],
  a9: ['portugues', 'portugues-2'],
  f4: ['geografia', 'historia'],
  f5: ['ingles', 'portugues'],
  f6: ['portugues-2', 'portugues'],
  f14: ['historia', 'piramides-hist'],
  f19: ['ciencias-3', 'ciencias-1'],
}
const POR_DISCIPLINA: Record<string, string> = {
  Matemática: 'piramides-mat',
  História: 'historia',
  Ciências: 'ciencias-1',
  'Ciências da Natureza': 'ciencias-2',
  'Língua Portuguesa': 'portugues',
  Geografia: 'geografia',
  'Língua Inglesa': 'ingles',
}

export function topicosDe(a: Atividade): Topico[] {
  const chaves = TOPICOS_DA_TAREFA[a.id] ?? [POR_DISCIPLINA[a.disciplina] ?? 'portugues', 'piramides-hist']
  return chaves.map((k) => ({ id: k, ...BANCO[k] }))
}

/* ------------------------------------------------------------------ professor */
const MSG_PIRAMIDES =
  'Olá, turminha!\n\nNesta atividade, vocês vão aprender mais sobre as pirâmides e descobrir a relação entre História e Matemática. Leia as questões com atenção, responda com calma e aproveite esse momento de aprendizagem.\n\nBoa atividade!'

export const IMAGENS_PIRAMIDES = ['prova-genial/foto-piramides-exemplo', 'prova-genial/questao-exemplo-quadro-matematica', 'quiz/exemplos/cone', 'quiz/exemplos/cubo', 'quiz/exemplos/esfera']

export const MSG_LONGA =
  MSG_PIRAMIDES +
  '\n\nAntes de começar, revise no caderno o que vimos em sala sobre faces, arestas e vértices. Lembrem que a base de uma pirâmide pode ser triangular, quadrada, pentagonal… e o nome dela vem justamente do formato da base. Na parte de História, pensem em como os egípcios conseguiram erguer construções tão grandes sem máquinas modernas: quem trabalhava nas obras, quanto tempo levava e por que os faraós queriam ser enterrados ali. Se surgir alguma dúvida, anotem para conversarmos na próxima aula.'

export function professorDe(a: Atividade, o: { semImagem?: boolean; semComentario?: boolean; longa?: boolean } = {}): Professor {
  const piramides = a.id === 'e3'
  const ds = [...new Set(topicosDe(a).map((t) => t.disciplina))]
  return {
    nome: a.professor,
    mensagem: o.semComentario
      ? undefined
      : o.longa
        ? MSG_LONGA
        : piramides
          ? MSG_PIRAMIDES
          : `Olá, turminha!\n\nNesta tarefa sobre "${a.titulo}", resolvam os tópicos com calma e na ordem que preferirem. Qualquer dúvida, me procurem na próxima aula.\n\nBoa atividade!`,
    imagens: o.semImagem ? undefined : piramides ? IMAGENS_PIRAMIDES : undefined,
    disciplinas: ds,
    comeca: '01/12/2026 às 08:00h',
    termina: extra(a).em ? `${extra(a).em} às 23:59h` : '13/12/2026 às 23:59h',
  }
}

export const gruposDe = (ts: Topico[]): GrupoTopicos[] => {
  const g: GrupoTopicos[] = []
  ts.forEach((t) => {
    const x = g.find((y) => y.disciplina === t.disciplina)
    if (x) x.itens.push(t.nome)
    else g.push({ disciplina: t.disciplina, itens: [t.nome] })
  })
  return g
}

/* ------------------------------------------------------------------ estado */
export type EstTarefa = { prog: Record<string, number>; acertos: Record<string, number>; aval?: number; texto?: string; em?: string }
export type EstTarefas = { por: Record<string, EstTarefa>; pendente?: { tipo: 'topico'; id: string } }
export const TAREFAS_INICIAL: EstTarefas = { por: {} }

/** progresso de cada tópico (estado salvo ou padrão coerente com o status) */
export function progressoDe(a: Atividade, st: EstTarefas): Record<string, number> {
  const salvo = st.por[a.id]
  if (salvo) return salvo.prog
  const ts = topicosDe(a)
  const r: Record<string, number> = {}
  ts.forEach((t, i) => {
    if (a.status === 'concluida') r[t.id] = 100
    else if (a.status === 'expirada') r[t.id] = extra(a).semRespostas ? 0 : i === 0 ? 100 : 0
    else if (a.status === 'andamento') r[t.id] = i === 0 ? 40 : 0
    else r[t.id] = 0
  })
  return r
}
