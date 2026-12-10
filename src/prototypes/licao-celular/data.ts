// Dados de exemplo da jornada Criar Lição · Celular (Educadores).
// Textos e números tirados das telas do Figma neEmR2iYdkUNrop1vcazYA (página "Telas: Criar Lição · Celular").

export type Disc = 'ciencias' | 'geografia' | 'historia' | 'ingles' | 'matematica' | 'portugues'

export const DISCIPLINAS: { id: Disc; nome: string; rotulo: string; cor: string; arte: string; emblema: string }[] = [
  { id: 'ciencias', nome: 'Ciências', rotulo: 'CIÊNCIAS', cor: '#009d28', arte: 'disc-ciencias', emblema: 'emb-ciencias' },
  { id: 'geografia', nome: 'Geografia', rotulo: 'GEOGRAFIA', cor: '#2e84e5', arte: 'disc-geografia', emblema: 'disc-geografia' },
  { id: 'historia', nome: 'História', rotulo: 'HISTÓRIA', cor: '#ffa800', arte: 'disc-historia', emblema: 'emb-historia' },
  { id: 'ingles', nome: 'Inglês', rotulo: 'INGLÊS', cor: '#00a199', arte: 'disc-ingles', emblema: 'disc-ingles' },
  { id: 'matematica', nome: 'Matemática', rotulo: 'MATEMÁTICA', cor: '#e85c5c', arte: 'disc-matematica', emblema: 'emb-matematica' },
  { id: 'portugues', nome: 'Português', rotulo: 'PORTUGUÊS', cor: '#ffa800', arte: 'disc-portugues', emblema: 'disc-portugues' },
]
export const disc = (id: Disc) => DISCIPLINAS.find((d) => d.id === id)!
export const LIMITE_DISCIPLINAS = 5

export const ATIVIDADES = [
  { id: 'tarefa', arte: 'ativ-0' },
  { id: 'campeonato', arte: 'ativ-1' },
  { id: 'aula-invertida', arte: 'ativ-2' },
  { id: 'redacao', arte: 'ativ-3' },
  { id: 'desafio', arte: 'ativ-4' },
  { id: 'prova-genial', arte: 'ativ-5' },
  { id: 'raio-x', arte: 'ativ-6' },
  { id: 'licao', arte: 'ativ-7' },
  { id: 'projetos', arte: 'ativ-8' },
]

// ---------- Configurações iniciais ----------
export const ESCOLA = 'Escola Edebê'
export const ANOS_EF = ['1º ano', '2º ano', '3º ano', '4º ano', '5º ano', '6º ano', '7º ano', '8º ano', '9º ano']
export const ANOS_EM = ['1º ano E.M', '2º ano E.M', '3º ano E.M']
const ALUNOS = [26, 12, 31, 28, 24]
export type Turma = { id: string; nome: string; estudantes: number }
export function turmasDoAno(ano: string): Turma[] {
  const em = ano.includes('E.M')
  const n = parseInt(ano, 10)
  if (em) return ['A', 'B', 'C'].map((l, i) => ({ id: `${n}EM-${l}`, nome: `EDEBE ${n}º ano E.M - ${l}`, estudantes: ALUNOS[i + 2] }))
  return [1, 2, 3, 4, 5].map((k, i) => ({ id: `${n}0${k}`, nome: `EDEBE ${n}º ano - ${n}0${k}`, estudantes: ALUNOS[i] }))
}

// ---------- Catálogo de tópicos (BNCC) ----------
export type Topico = {
  id: string
  nome: string
  bncc: string
  q: number
  obj: number
  dis: number
  flu: number
  resumos: number
  ano: number
  /** grupo: só agrupa tópicos, não tem questões nem caixa de seleção */
  grupo?: boolean
  subs?: Topico[]
}
export type Objeto = { nome: string; topicos: Topico[] }
export type Unidade = { nome: string; ano: number; objetos: Objeto[] }

const t = (id: string, nome: string, bncc: string, obj: number, dis: number, flu: number, resumos: number, ano = 6, subs?: Topico[]): Topico => ({
  id,
  nome,
  bncc,
  obj,
  dis,
  flu,
  q: obj + dis + flu,
  resumos,
  ano,
  subs,
})
const grupo = (id: string, nome: string, subs: Topico[]): Topico => ({ id, nome, bncc: '', obj: 0, dis: 0, flu: 0, q: 0, resumos: 0, ano: 6, grupo: true, subs })

export const CATALOGO: Record<Disc, Unidade[]> = {
  matematica: [
    {
      nome: 'Números',
      ano: 6,
      objetos: [
        {
          nome: 'Sistemas de numeração decimal',
          topicos: [
            t('m-repr', 'Representação geométrica dos números naturais', 'EF06MA01', 28, 6, 0, 2),
            t('m-conj', 'Conjunto dos números naturais', 'EF06MA01', 40, 7, 0, 1, 6, [
              grupo('m-leit', 'Leitura e escrita de números naturais', [
                t('m-milhoes', 'Números naturais até a classe dos milhões', 'EF06MA01', 44, 7, 0, 2, 6, [t('m-classes', 'Classes e ordens', 'EF06MA01', 41, 7, 0, 2)]),
              ]),
              t('m-suc', 'Sucessor e antecessor', 'EF06MA01', 40, 6, 0, 2),
            ]),
            t('m-comp', 'Comparação e ordenação de números decimais', 'EF06MA01', 23, 6, 0, 1),
            t('m-indo', 'Comparação do sistema numérico indo-arábico com outros sistemas', 'EF06MA01', 30, 6, 0, 3),
            t('m-rom', 'Sistema de numeração romano', 'EF06MA01', 35, 6, 0, 2),
          ],
        },
        {
          nome: 'Frações',
          topicos: [
            t('m-fr1', 'Adição e subtração de frações com denominadores iguais', 'EF06MA07', 34, 6, 0, 2),
            t('m-fr2', 'Adição e subtração de frações com denominadores diferentes', 'EF06MA07', 38, 7, 0, 2),
            t('m-fr3', 'Comparação e classificação de frações', 'EF06MA07', 48, 8, 0, 3),
            t('m-fr4', 'Problemas com frações', 'EF06MA07', 42, 9, 0, 3),
            t('m-fr5', 'Transformando frações em decimais e decimais em frações', 'EF06MA07', 49, 8, 0, 3),
            t('m-fr6', 'Simplificação de frações', 'EF06MA07', 36, 6, 0, 2),
            t('m-fr7', 'Números mistos', 'EF06MA07', 13, 3, 0, 1),
          ],
        },
      ],
    },
    {
      nome: 'Álgebra',
      ano: 6,
      objetos: [
        { nome: 'Propriedades da igualdade', topicos: [t('m-igual', 'Propriedades da igualdade', 'EF06MA14', 13, 3, 0, 1)] },
        { nome: 'Problemas de partilha', topicos: [t('m-partilha', 'Partilha em partes desiguais', 'EF06MA15', 8, 2, 0, 3)] },
      ],
    },
    {
      nome: 'Geometria',
      ano: 6,
      objetos: [
        {
          nome: 'Prismas e pirâmides',
          topicos: [
            t('m-piramides', 'Pirâmides: geometria espacial e suas aplicações', 'EF06MA17', 30, 6, 0, 3),
            t('m-planif', 'Planificação de prismas e pirâmides', 'EF06MA17', 22, 4, 0, 0),
            t('m-prismas', 'Prismas: elementos e classificação', 'EF06MA17', 26, 5, 0, 2),
          ],
        },
        {
          nome: 'Polígonos',
          topicos: [
            t('m-poligonos', 'Polígonos: classificação e elementos', 'EF06MA18', 31, 5, 0, 2),
            t('m-angulos', 'Ângulos e suas medidas', 'EF06MA25', 27, 6, 0, 1),
          ],
        },
      ],
    },
    {
      nome: 'Grandezas e medidas',
      ano: 6,
      objetos: [
        {
          nome: 'Medidas de comprimento, massa e capacidade',
          topicos: [t('m-medidas', 'Unidades de medida no dia a dia', 'EF06MA24', 33, 5, 0, 2), t('m-perim', 'Perímetro de figuras planas', 'EF06MA28', 25, 4, 0, 1)],
        },
      ],
    },
    {
      nome: 'Probabilidade e estatística',
      ano: 6,
      objetos: [
        {
          nome: 'Cálculo de probabilidade',
          topicos: [t('m-prob', 'Probabilidade de eventos simples', 'EF06MA30', 21, 4, 0, 1), t('m-graf', 'Leitura de tabelas e gráficos', 'EF06MA31', 29, 5, 0, 2)],
        },
      ],
    },
    {
      nome: 'Grandezas e medidas',
      ano: 7,
      objetos: [{ nome: 'Volume', topicos: [t('m-vol7', 'Volume de blocos retangulares', 'EF07MA30', 24, 5, 0, 2, 7)] }],
    },
    {
      nome: 'Grandezas e medidas',
      ano: 8,
      objetos: [{ nome: 'Volume', topicos: [t('m-vol8', 'Volume de prismas e cilindros', 'EF08MA21', 22, 6, 0, 1, 8)] }],
    },
  ],
  historia: [
    {
      nome: 'O mundo clássico e outras sociedades',
      ano: 6,
      objetos: [
        {
          nome: 'Povos da Antiguidade na África',
          topicos: [t('h-egito', 'As pirâmides do Egito', 'EF06HI07', 18, 6, 0, 2), t('h-kush', 'Reino de Kush e a Núbia', 'EF06HI07', 11, 4, 0, 3)],
        },
        { nome: 'Povos da Antiguidade no Oriente Médio', topicos: [t('h-meso', 'Mesopotâmia: escrita e cidades', 'EF06HI07', 14, 5, 0, 3)] },
      ],
    },
    {
      nome: 'Lógicas de organização política',
      ano: 6,
      objetos: [
        {
          nome: 'As noções de cidadania e política na Grécia e em Roma',
          topicos: [t('h-polis', 'A pólis grega e a democracia', 'EF06HI10', 16, 5, 0, 2), t('h-roma', 'A República Romana', 'EF06HI11', 15, 4, 0, 1)],
        },
      ],
    },
    {
      nome: 'Tempo, espaço e formas de registros',
      ano: 6,
      objetos: [{ nome: 'A questão do tempo, sincronias e diacronias', topicos: [t('h-fontes', 'Fontes históricas e o trabalho do historiador', 'EF06HI02', 12, 6, 0, 2)] }],
    },
  ],
  ciencias: [
    {
      nome: 'Matéria e energia',
      ano: 6,
      objetos: [
        {
          nome: 'Misturas homogêneas e heterogêneas',
          topicos: [t('c-mist', 'Misturas homogêneas e heterogêneas', 'EF06CI01', 31, 6, 0, 3), t('c-sep', 'Separação de misturas', 'EF06CI01', 30, 6, 0, 1)],
        },
      ],
    },
    { nome: 'Vida e evolução', ano: 6, objetos: [{ nome: 'Célula como unidade da vida', topicos: [t('c-cel', 'Células: a unidade da vida', 'EF06CI05', 28, 5, 0, 2)] }] },
    { nome: 'Terra e Universo', ano: 6, objetos: [{ nome: 'Forma, estrutura e movimentos da Terra', topicos: [t('c-terra', 'Camadas da Terra', 'EF06CI11', 24, 5, 0, 2)] }] },
  ],
  geografia: [
    {
      nome: 'O sujeito e seu lugar no mundo',
      ano: 6,
      objetos: [{ nome: 'Identidade sociocultural', topicos: [t('g-paisagem', 'Paisagem e lugar', 'EF06GE01', 20, 6, 0, 2), t('g-transf', 'Transformações das paisagens', 'EF06GE02', 18, 5, 0, 1)] }],
    },
    { nome: 'Formas de representação e pensamento espacial', ano: 6, objetos: [{ nome: 'Fenômenos naturais e sociais representados de diferentes maneiras', topicos: [t('g-mapas', 'Escalas e mapas', 'EF06GE08', 22, 4, 0, 2)] }] },
  ],
  ingles: [
    { nome: 'Oralidade', ano: 6, objetos: [{ nome: 'Interação discursiva', topicos: [t('i-greet', 'Greetings and introductions', 'EF06LI01', 18, 3, 6, 2)] }] },
    { nome: 'Leitura', ano: 6, objetos: [{ nome: 'Estratégias de leitura', topicos: [t('i-read', 'Reading short texts', 'EF06LI07', 20, 4, 8, 1)] }] },
  ],
  portugues: [
    {
      nome: 'Leitura',
      ano: 6,
      objetos: [{ nome: 'Reconstrução do contexto de produção', topicos: [t('p-noticia', 'Gêneros jornalísticos: a notícia', 'EF67LP01', 22, 6, 9, 2), t('p-reportagem', 'Reportagem e fato', 'EF67LP03', 19, 5, 7, 1)] }],
    },
    { nome: 'Análise linguística/semiótica', ano: 6, objetos: [{ nome: 'Morfossintaxe', topicos: [t('p-subst', 'Substantivos e adjetivos', 'EF06LP04', 25, 5, 0, 2)] }] },
  ],
}

// ---------- Exemplos de questões ----------
export type Questao = { enunciado: string; alternativas: string[]; correta: number }
export const EXEMPLOS: Record<string, Questao[]> = {
  'm-piramides': [
    { enunciado: 'Uma pirâmide de base quadrada tem quantas faces ao todo?', alternativas: ['4 faces', '5 faces', '6 faces', '8 faces'], correta: 1 },
    { enunciado: 'Quantas arestas tem uma pirâmide de base triangular?', alternativas: ['4 arestas', '5 arestas', '6 arestas', '9 arestas'], correta: 2 },
    { enunciado: 'As pirâmides de Gizé têm base quadrada. Quantos vértices tem cada uma delas?', alternativas: ['4 vértices', '5 vértices', '6 vértices', '8 vértices'], correta: 1 },
  ],
  'h-egito': [
    { enunciado: 'Para que eram construídas as pirâmides de Gizé?', alternativas: ['Para guardar alimentos', 'Para guardar o corpo dos faraós', 'Para observar as estrelas', 'Para servir de moradia'], correta: 1 },
    { enunciado: 'Há quanto tempo as pirâmides de Gizé foram construídas?', alternativas: ['Cerca de 500 anos', 'Cerca de 1.500 anos', 'Mais de 4.500 anos', 'Mais de 10.000 anos'], correta: 2 },
  ],
}

// ---------- Resumos ----------
export type Secao = { titulo?: string; html: string }
export type ResumoBase = { id: string; titulo: string; minutos: number; secoes: Secao[]; topicoNome?: string }

export const RESUMO_PIRAMIDES: ResumoBase = {
  id: 'rp-1',
  titulo: 'Pirâmides e prismas: elementos e classificação',
  minutos: 5,
  secoes: [
    {
      html: '<p><b>Poliedros</b> são sólidos geométricos formados apenas por faces planas, que são polígonos. Prismas e pirâmides são os poliedros mais comuns no dia a dia.</p><ul><li><b>Prismas</b> têm duas bases iguais e paralelas.</li><li><b>Pirâmides</b> têm uma só base e um vértice no topo.</li></ul>',
    },
    {
      titulo: 'Elementos de uma pirâmide',
      html: '<p>Toda pirâmide tem uma <b>base</b>, que é um polígono, e <b>faces laterais</b> triangulares que se encontram em um mesmo ponto: o <b>vértice</b>.</p><img src="./licm/piramide.png" alt="Pirâmide com vértice, aresta lateral, face lateral, base e aresta da base" /><p>As linhas onde as faces se encontram são as <b>arestas</b>.</p>',
    },
    {
      titulo: 'Como nomear uma pirâmide',
      html: '<p>A pirâmide recebe o nome do polígono da base:</p><ul><li>base quadrada → pirâmide de base quadrada;</li><li>base triangular → pirâmide de base triangular;</li><li>base hexagonal → pirâmide de base hexagonal.</li></ul>',
    },
  ],
}

/** Resumos prontos da plataforma, por tópico. */
export const RESUMOS_PLATAFORMA: Record<string, ResumoBase[]> = {
  'm-piramides': [
    RESUMO_PIRAMIDES,
    {
      id: 'rp-2',
      titulo: 'Sólidos geométricos no dia a dia',
      minutos: 4,
      secoes: [
        { titulo: 'Onde estão os sólidos', html: '<p>Caixas de leite lembram prismas, casquinhas de sorvete lembram cones e telhados podem ter a forma de pirâmides.</p>' },
        { titulo: 'Olhe ao redor', html: '<p>Observe os objetos da sua casa e tente descobrir qual sólido geométrico cada um lembra.</p>' },
      ],
    },
    {
      id: 'rp-3',
      titulo: 'Contando faces, arestas e vértices',
      minutos: 3,
      secoes: [
        { titulo: 'Faces, arestas e vértices', html: '<p>Faces são as superfícies planas; arestas, as linhas onde duas faces se encontram; vértices, os pontos onde as arestas se encontram.</p>' },
        { titulo: 'Na pirâmide de base quadrada', html: '<p>São 5 faces, 8 arestas e 5 vértices.</p>' },
      ],
    },
  ],
  'm-planif': [],
}

export const RESUMO_EGITO: ResumoBase = {
  id: 're-1',
  titulo: 'As pirâmides do Egito',
  minutos: 3,
  secoes: [
    {
      titulo: 'A origem das pirâmides',
      html: '<p>As pirâmides do Egito estão entre os monumentos mais impressionantes da história. Construídas há mais de 4.500 anos, elas representam a grandiosidade da civilização egípcia.</p><p>As primeiras surgiram por volta de 2700 a.C., como uma evolução das mastabas, antigas estruturas funerárias de formato retangular.</p>',
    },
    {
      titulo: 'Por que eram tão grandes?',
      html: '<p>No Egito Antigo, acreditava-se que a morte era uma passagem para outra existência. Por isso, os faraós recebiam túmulos monumentais, feitos para proteger seus corpos.</p>',
    },
  ],
}

/** Resumos que o educador já criou (Meu acervo). */
export const ACERVO_RESUMOS: ResumoBase[] = [
  {
    id: 'ra-1',
    titulo: 'Pirâmides na arquitetura: do Egito ao Louvre',
    minutos: 4,
    topicoNome: 'Pirâmides: geometria espacial e suas aplicações',
    secoes: [
      { titulo: 'Pirâmides pelo mundo', html: '<p>Do Egito Antigo ao Museu do Louvre, em Paris, a forma de pirâmide aparece em construções de várias épocas.</p>' },
      { titulo: 'Por que essa forma?', html: '<p>A base larga distribui o peso e deixa a construção mais estável.</p>' },
    ],
  },
  {
    id: 'ra-2',
    titulo: 'Planificação: do sólido ao molde',
    minutos: 3,
    topicoNome: 'Planificação de prismas e pirâmides',
    secoes: [{ titulo: 'Abrindo um sólido', html: '<p>Planificar é abrir um sólido sobre uma superfície plana, como se fosse desmontar uma caixa.</p>' }],
  },
  {
    id: 'ra-3',
    titulo: 'O cotidiano no Egito Antigo',
    minutos: 4,
    topicoNome: 'As pirâmides do Egito',
    secoes: [
      { titulo: 'Às margens do Nilo', html: '<p>A maior parte da população vivia perto do rio Nilo e trabalhava na agricultura.</p>' },
      { titulo: 'Escrita e religião', html: '<p>Os hieróglifos registravam a história dos faraós e as crenças sobre a vida após a morte.</p>' },
    ],
  },
  {
    id: 'ra-4',
    titulo: 'Frações no dia a dia',
    minutos: 5,
    topicoNome: 'Frações e suas representações',
    secoes: [{ titulo: 'Dividindo a pizza', html: '<p>Quando dividimos uma pizza em 8 pedaços iguais, cada pedaço é 1/8 da pizza.</p>' }],
  },
]

// ---------- Vídeos (YouTube) ----------
export const VIDEO_EXEMPLO = {
  id: '7hm3Gr3Aq2s',
  link: 'https://www.youtube.com/watch?v=7hm3Gr3Aq2s',
  titulo: 'Como as pirâmides do Egito foram construídas?',
  descricao:
    'Como os egípcios cortaram, transportaram e empilharam milhões de blocos de pedra há mais de 4.500 anos, sem rodas nem máquinas, e o que os arqueólogos ainda tentam…',
}

// ---------- Áudios ----------
export type AudioBase = { id: string; titulo: string; arquivo: string; tamanho: string; duracao: string; topicoNome?: string }
export const AUDIO_EGITO: AudioBase = {
  id: 'au-1',
  titulo: 'Pirâmides do Egito: os segredos de uma civilização milenar',
  arquivo: 'piramides-do-egito.mp3',
  tamanho: '4,2 MB',
  duracao: '4:12',
}
export const ACERVO_AUDIOS: AudioBase[] = [
  { id: 'aa-1', titulo: 'Leitura guiada: prismas e pirâmides', arquivo: 'leitura-guiada.mp3', tamanho: '2,8 MB', duracao: '3:40', topicoNome: 'Pirâmides: geometria espacial e suas aplicações' },
  { id: 'aa-2', titulo: 'Podcast: como os egípcios construíram as pirâmides', arquivo: 'podcast-egito.mp3', tamanho: '4,2 MB', duracao: '6:12', topicoNome: 'As pirâmides do Egito' },
  { id: 'aa-3', titulo: 'Entrevista com uma arqueóloga', arquivo: 'entrevista-arqueologa.mp3', tamanho: '5,1 MB', duracao: '8:05', topicoNome: 'Civilizações antigas' },
]

// ---------- Recado ----------
export const RECADO_EXEMPLO =
  '<p><b>Olá, turminha!</b></p><p>Nesta lição, vocês vão aprender mais sobre as pirâmides e descobrir a relação entre Matemática e História. Comecem pelos resumos, vídeos e áudios de cada tópico e, quando se sentirem prontos, façam o quiz.</p><p>Boa atividade!</p>'

export const DICAS = [
  { titulo: 'Apresente a lição', ex: 'Ex.: “Hoje vamos descobrir o que as pirâmides têm a ver com a Matemática.”' },
  { titulo: 'Oriente o caminho', ex: 'Ex.: “Leiam o resumo e assistam ao vídeo antes de fazer o quiz.”' },
  { titulo: 'Lembre o prazo', ex: 'Ex.: “A lição fica aberta até domingo, às 23h59.”' },
]

export const ETAPAS = ['Configurações iniciais', 'Disciplinas', 'Tópicos', 'Conteúdos', 'Recado', 'Resumo']

/** "Agora" do protótipo: define se a lição é enviada ou agendada. */
export const AGORA = new Date(2026, 11, 7, 10, 0)
