// Edu (Edubot): tipos, conversas de exemplo (as do Figma YINNQcTc0Jx4HrK8O3WEY1) e atalhos.

/** botão de atalho que leva a outra área da plataforma */
export type Atalho = { rot: string; mod: string; tela?: string; p?: Record<string, unknown> }

/** resposta que o Edu espera do aluno (exercício que ele mesmo propôs) */
export type Espera = { certo: string; resposta: string; acerto: string; erro: string }

export type Msg = {
  id: string
  de: 'aluno' | 'edu'
  /** texto do aluno; no Edu, a versão atual fica em versoes[v] */
  texto: string
  versoes?: string[]
  v?: number
  voto?: 'gostei' | 'nao'
  atalhos?: Atalho[]
  /** respostas rápidas sugeridas logo abaixo da mensagem */
  sugestoes?: string[]
  /** assunto da resposta (para "me dá um exemplo", "exercícios"…) */
  topico?: string
  espera?: Espera
  interrompida?: boolean
}

export type Conversa = { id: string; titulo: string; msgs: Msg[]; quando: number }

/** os 4 atalhos fixos do Figma (rótulo, ícone lucide e prompt com/sem questão aberta) */
export const ATALHOS_FIXOS = [
  { id: 'explique', rot: 'Me explique isso', questao: 'Explique melhor esta questão para mim.', geral: 'Me explique um assunto de um jeito fácil.' },
  { id: 'resumo', rot: 'Faça um resumo', questao: 'Crie um resumo do conteúdo abordado nesta questão.', geral: 'Faça um resumo de um conteúdo para mim.' },
  { id: 'exemplo', rot: 'Me dê um exemplo', questao: 'Me dê um exemplo sobre esta questão.', geral: 'Me dê um exemplo para eu entender melhor.' },
  { id: 'estudar', rot: 'Como estudar isso?', questao: 'Como posso estudar este conteúdo?', geral: 'Como posso estudar melhor?' },
] as const

export const AVISO_IA = 'O Edubot pode cometer erros. Considere verificar informações importantes.'
export const LIMITE = 500

/** falas simuladas do microfone (ditado) */
export const FALA_PAGINA =
  'Edu, me ajuda com a tarefa de matemática? A professora passou umas contas de divisão com vírgula e eu não tô conseguindo entender como faz. Você pode me explicar bem devagar, com um exemplo fácil? E depois me dá uns exercícios parecidos pra eu treinar sozinho, por favor?'
export const FALA_QUESTAO = 'Qual a quantidade de lixo queimada hoje no Brasil'
export const FALAS_EXTRA = ['Edu, quantos pontos eu tenho e o que falta pra subir de elo?', 'Me explica o que é um ecossistema com um exemplo fácil', 'O que eu tenho pra fazer hoje?']

const m = (id: string, de: Msg['de'], texto: string, extra: Partial<Msg> = {}): Msg =>
  de === 'edu' ? { id, de, texto: '', versoes: [texto], v: 0, ...extra } : { id, de, texto, ...extra }

const DIA = 86400000
const agora = Date.UTC(2026, 11, 11, 14)

/** conversas do Figma: a da divisão com vírgula (página cheia) e as três do widget sobre a questão */
export const CONVERSAS_INICIAIS: Conversa[] = [
  {
    id: 'c-mat',
    titulo: 'Ajuda com matemática',
    quando: agora - 1 * 3600000,
    msgs: [
      m('m1', 'aluno', FALA_PAGINA),
      m(
        'm2',
        'edu',
        'Claro que ajudo, explorador! 🚀 Divisão com vírgula assusta no começo, mas tem um truque: a gente empurra a vírgula pra transformar em conta normal.\n\nBora com um exemplo fácil: **6,4 ÷ 2**. Esquece a vírgula por um instante e divide **64 ÷ 2 = 32**. Agora é só devolver a vírgula pro mesmo lugar: 3,2. Pronto!\n\nAntes de eu te dar os exercícios, me conta: no **8,6 ÷ 2**, quanto dá se você tirar a vírgula e **dividir 86 por 2**? Tenta aí que eu confiro com você.',
        { topico: 'divisao-virgula' },
      ),
      m('m3', 'aluno', 'Acho que dá 43... aí volta a vírgula e fica 4,3?'),
      m('m4', 'edu', 'Isso mesmo! 🌟 **86 ÷ 2 = 43**, e a vírgula volta pro mesmo lugar: **4,3**. Você pegou o jeito rapidinho!', {
        topico: 'divisao-virgula',
        sugestoes: ['Me dá uns exercícios parecidos', 'E se o número não for par?'],
      }),
    ],
  },
  {
    id: 'c-pol',
    titulo: 'Resumo: poluição e saúde',
    quando: agora - 1 * DIA,
    msgs: [
      m('p0', 'edu', 'Oi explorador! Em que posso ajudá-lo?'),
      m('p1', 'aluno', 'Crie um resumo do conteúdo abordado nesta questão.'),
      m(
        'p2',
        'edu',
        'Nesta questão, vimos que a **poluição atmosférica** pode prejudicar diretamente a **saúde das pessoas**.\n\nA fumaça gerada pela queima de lixo libera substâncias poluentes no ar, que podem ser inaladas pela população. Esses poluentes podem causar **problemas respiratórios**, como **tosse**, **falta de ar**, **bronquite** e **agravamento da asma**.\n\nPor isso, é importante evitar práticas que contaminam o ar e cuidar do meio ambiente para proteger a saúde de todos.',
        { topico: 'poluicao' },
      ),
    ],
  },
  {
    id: 'c-lixo',
    titulo: 'Lixo queimado no Brasil',
    quando: agora - 1 * DIA - 3600000,
    msgs: [
      m('l1', 'aluno', 'Qual a quantidade de lixo queimada hoje no Brasil'),
      m(
        'l2',
        'edu',
        'Como mencionei, não existe um painel com a contagem exata e atualizada de toneladas de lixo queimadas hoje. As medições oficiais de queimadas e gestão de resíduos funcionam através de estimativas anuais e do monitoramento de focos de incêndio.\n\nAbaixo estão os dados consolidados mais recentes sobre o cenário da queima de resíduos:\n\n**Dados Anuais Estimados**\n• 16 milhões de toneladas: Quantidade estimada de lixo queimada por ano no Brasil.\n• 44 mil toneladas: Média diária de resíduos queimados de forma irregular no país.\n• 7,7% das residências: População brasileira que queima o próprio lixo no quintal.\n• 6% das emissões: Fatia de gases do efeito estufa gerada por resíduos inadequados.',
        { topico: 'poluicao' },
      ),
    ],
  },
  {
    id: 'c-mus',
    titulo: 'Música na sociedade brasileira',
    quando: agora - 3 * DIA,
    msgs: [
      m('u1', 'aluno', 'Explique melhor esta questão para mim.'),
      m(
        'u2',
        'edu',
        'Para compreendermos o papel da música na sociedade brasileira, vamos olhar para os exemplos que o texto nos trouxe.\n\nPense comigo: quando Luiz Gonzaga canta sobre o sertão, ele está apenas fazendo uma melodia para dançar, ou ele está também contando a história, as dificuldades e a identidade de um povo?\n\nDa mesma forma, quando artistas de funk retratam a vida na periferia ou quando o axé celebra a cultura baiana, o que isso nos diz sobre a importância da música para essas pessoas?',
      ),
    ],
  },
]

/** títulos que aparecem em "Chats recentes" no Figma (conversas curtas, para o histórico ficar cheio) */
export const CONVERSAS_HISTORICO: Conversa[] = [
  {
    id: 'c-tab',
    titulo: 'Tarefas com a tabela periódica',
    quando: agora - 5 * DIA,
    msgs: [
      m('t1', 'aluno', 'O que é a tabela periódica?'),
      m('t2', 'edu', 'A **tabela periódica** é como um "mapa" de todos os elementos químicos conhecidos 🧪. Eles ficam organizados por **número atômico** (quantos prótons têm no núcleo).\n\nElementos da mesma coluna, chamada **família**, se comportam de jeito parecido. Por exemplo: o sódio (Na) e o potássio (K) são da mesma família e reagem fácil com a água!', { topico: 'tabela-periodica' }),
    ],
  },
  {
    id: 'c-verb',
    titulo: 'Regras de verbos',
    quando: agora - 7 * DIA,
    msgs: [
      m('v1', 'aluno', 'Como eu sei se uma palavra é verbo?'),
      m('v2', 'edu', 'Boa pergunta! ✍️ **Verbo** é a palavra que indica **ação** (correr), **estado** (estar) ou **fenômeno da natureza** (chover).\n\nUm truque: tente colocar "eu", "você" ou "nós" antes e mudar o tempo. "Eu corro, eu corri, eu correrei" funciona? Então é verbo!', { topico: 'verbos' }),
    ],
  },
  {
    id: 'c-his',
    titulo: 'História do Brasil em 1500',
    quando: agora - 9 * DIA,
    msgs: [
      m('h1', 'aluno', 'O que aconteceu no Brasil em 1500?'),
      m('h2', 'edu', 'Em **22 de abril de 1500**, a esquadra de **Pedro Álvares Cabral** chegou ao litoral da Bahia 🌊. Mas atenção: aqui já viviam **milhões de indígenas**, de muitos povos diferentes!\n\nPor isso muitos historiadores preferem dizer "chegada dos portugueses" em vez de "descobrimento". O que você acha dessa diferença?', { topico: 'brasil-1500' }),
    ],
  },
  {
    id: 'c-qui',
    titulo: 'Ajuda com química orgânica',
    quando: agora - 12 * DIA,
    msgs: [
      m('q1', 'aluno', 'O que é química orgânica?'),
      m('q2', 'edu', 'A **química orgânica** estuda as substâncias que têm **carbono** na sua estrutura 🧬, como o açúcar, o álcool e até o plástico.\n\nO carbono é especial porque consegue se ligar a vários outros átomos, formando "correntes" enormes. É por isso que ele está em todos os seres vivos!'),
    ],
  },
  {
    id: 'c-fis',
    titulo: 'Física quântica',
    quando: agora - 15 * DIA,
    msgs: [
      m('f1', 'aluno', 'Física quântica é muito difícil?'),
      m('f2', 'edu', 'Ela parece mágica! ✨ A **física quântica** estuda coisas **muito, muito pequenas**, como átomos e partículas de luz.\n\nNesse mundo minúsculo, as regras são diferentes das do nosso dia a dia. Você vai ver isso com calma lá no Ensino Médio, mas é ótimo já ter curiosidade!'),
    ],
  },
]

export const TODAS_CONVERSAS = [...CONVERSAS_INICIAIS, ...CONVERSAS_HISTORICO]
