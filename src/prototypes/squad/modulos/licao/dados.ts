// Dados do módulo Lição (lado do estudante) · Figma k8R5RAzWwvLpiwwGvPFw6v + conteúdo do protótipo "Lição de Trilha".
//
// ─── Como abrir de outros módulos ───────────────────────────────────────────────────
//   ir('licao', undefined, { id })   ← Escolas, Tarefas, Planetas Cronograma (missão "Atividade da Escola")
//   - sem id (ou id desconhecido): mostra a lição de exemplo "Conhecendo as pirâmides" (o progresso fica salvo por id);
//   - 'piramides'         lição de exemplo, aberta (01/12/2026 → 15/12/2026);
//   - 'piramides-junho'   a mesma lição, já encerrada (16/06 → 30/06/2026): abre direto no resultado "expirada".
//   Ao concluir, a lição grava em useModulo('licao') e, se existir em c.atividades uma atividade com o mesmo id,
//   ela passa a 'concluida'. O botão VOLTAR chama voltar() (volta para quem abriu).
//
// Correções em relação ao Figma: o quiz de História tinha o título "Representação de números negativos" (placeholder);
// as datas "00/00/0000" viraram datas reais; "CONCLUIR LIÇÃO" só aparece quando é o último tópico aberto
// (nos outros casos o botão diz "CONCLUIR TÓPICO", que é o que ele faz).
import type { Questao } from '../../quiz'

export type QuestaoLicao = Extract<Questao, { tipo: 'multipla' }>
export type Conteudo =
  | { id: string; tipo: 'resumo'; titulo: string; secoes: { titulo: string; paragrafos: string[] }[] }
  | { id: string; tipo: 'video'; titulo: string; duracao: number; capa: string; texto: string }
  | { id: string; tipo: 'audio'; titulo: string; duracao: number; paragrafos: string[] }
  | { id: string; tipo: 'quiz'; titulo: string; questoes: QuestaoLicao[] }
export type Topico = { id: 'mat' | 'his'; disciplina: string; titulo: string; conteudos: Conteudo[] }
export type Licao = {
  id: string
  titulo: string
  professor: string
  iniciais: string
  mensagem: string
  foto: string
  /** datas de exibição e limites (ISO) */
  comeca: string
  termina: string
  comecaIso: string
  terminaIso: string
  topicos: Topico[]
}

export const ROTULO_TIPO: Record<Conteudo['tipo'], string> = { resumo: 'Resumo', video: 'Vídeo', audio: 'Áudio', quiz: 'Quiz' }
export const DISCIPLINA: Record<Topico['id'], { cor: string; escuro: string; glifo: string }> = {
  mat: { cor: '#e5484d', escuro: '#a8231f', glifo: 'licao/glifo-matematica' },
  his: { cor: '#f2c230', escuro: '#b88a0a', glifo: 'licao/glifo-historia' },
}
/** pontos por acerto no quiz da lição */
export { BONUS_PERFEITO, PONTOS_ACERTO } from '../../nucleo/regras'

const MENSAGEM =
  'Olá, turminha!\n\nNesta atividade, vocês vão aprender mais sobre as pirâmides e descobrir a relação entre História e Matemática. Leia as questões com atenção, responda com calma e aproveite esse momento de aprendizagem.\n\nBoa atividade!'

const TOPICOS: Topico[] = [
  {
    id: "mat",
    disciplina: "Matemática",
    titulo: "Pirâmides: geometria espacial e suas aplicações",
    conteudos: [
      {
        id: "r1",
        tipo: "resumo",
        titulo: "Pirâmides na geometria espacial",
        secoes: [
          {
            titulo: "O que é uma pirâmide?",
            paragrafos: [
              "Na geometria espacial, a pirâmide é um sólido geométrico formado por uma base poligonal e por faces laterais triangulares que se encontram em um único ponto, chamado vértice.",
              "O nome da pirâmide depende do polígono da base: ela pode ser triangular, quadrangular, pentagonal, hexagonal e assim por diante. As pirâmides de Gizé, por exemplo, são pirâmides de base quadrada."
            ]
          },
          {
            titulo: "Elementos de uma pirâmide",
            paragrafos: [
              "Toda pirâmide tem base, faces laterais, arestas da base, arestas laterais, vértice e altura. A altura é a distância do vértice até o plano da base.",
              "Outro elemento importante é o apótema da pirâmide: a altura de cada face lateral triangular. Ele aparece no cálculo da área lateral."
            ]
          },
          {
            titulo: "Pirâmides no mundo real",
            paragrafos: [
              "Além dos monumentos egípcios, encontramos pirâmides em telhados, embalagens, tendas e até na arquitetura moderna, como a pirâmide de vidro do Museu do Louvre, em Paris.",
              "Reconhecer esses formatos ajuda a entender por que a geometria é tão útil em projetos de construção."
            ]
          }
        ]
      },
      {
        id: "v1",
        tipo: "video",
        titulo: "Planificação da pirâmide de base quadrada",
        duracao: 198,
        capa: "licao/foto-piramides-giza",
        texto: "Neste vídeo, você vai ver como uma pirâmide de base quadrada pode ser \"aberta\" no plano. A planificação mostra a base quadrada e os quatro triângulos que formam as faces laterais, ajudando a visualizar como calcular a área total da superfície do sólido."
      },
      {
        id: "a1",
        tipo: "audio",
        titulo: "A matemática por trás das pirâmides",
        duracao: 614,
        paragrafos: [
          "Como os egípcios conseguiam construir pirâmides tão precisas, com faces quase perfeitamente alinhadas aos pontos cardeais?",
          "Neste episódio, vamos conhecer as medidas que eles usavam, como o côvado real, e entender como proporções e ângulos estavam presentes no planejamento dessas obras."
        ]
      },
      {
        id: "r2",
        tipo: "resumo",
        titulo: "Área e volume da pirâmide",
        secoes: [
          {
            titulo: "Área da superfície",
            paragrafos: [
              "A área total de uma pirâmide é a soma da área da base com a área lateral. Em uma pirâmide de base quadrada, a área lateral é formada por quatro triângulos iguais.",
              "Fórmula: Área total = Área da base + 4 × (aresta da base × apótema ÷ 2)."
            ]
          },
          {
            titulo: "Volume",
            paragrafos: [
              "O volume de qualquer pirâmide é um terço do produto da área da base pela altura: V = (Área da base × altura) ÷ 3.",
              "Isso significa que uma pirâmide ocupa exatamente um terço do volume de um prisma com a mesma base e a mesma altura."
            ]
          }
        ]
      },
      {
        id: "q1",
        tipo: "quiz",
        titulo: "Geometria das pirâmides",
        questoes: [
          {
            id: "mat-q1",
            tipo: "multipla",
            enunciado: "Qual é o formato das faces laterais de uma pirâmide?",
            alternativas: [
              {
                id: "a",
                texto: "Quadrados."
              },
              {
                id: "b",
                texto: "Triângulos."
              },
              {
                id: "c",
                texto: "Círculos."
              },
              {
                id: "d",
                texto: "Retângulos."
              }
            ],
            correta: "b",
            solucao: "As faces laterais de qualquer pirâmide são triângulos que se encontram no vértice. O formato da base é que pode variar.",
            disciplina: "Matemática"
          },
          {
            id: "mat-q2",
            tipo: "multipla",
            enunciado: "As pirâmides de Gizé são pirâmides de base:",
            img: "licao/foto-piramides-giza",
            alternativas: [
              {
                id: "a",
                texto: "Triangular."
              },
              {
                id: "b",
                texto: "Pentagonal."
              },
              {
                id: "c",
                texto: "Quadrada."
              },
              {
                id: "d",
                texto: "Hexagonal."
              }
            ],
            correta: "c",
            solucao: "As três grandes pirâmides de Gizé têm base quadrada e quatro faces laterais triangulares.",
            disciplina: "Matemática"
          },
          {
            id: "mat-q3",
            tipo: "multipla",
            enunciado: "Como se calcula o volume de uma pirâmide?",
            alternativas: [
              {
                id: "a",
                texto: "Área da base × altura."
              },
              {
                id: "b",
                texto: "(Área da base × altura) ÷ 2."
              },
              {
                id: "c",
                texto: "(Área da base × altura) ÷ 3."
              },
              {
                id: "d",
                texto: "Aresta × aresta × aresta."
              }
            ],
            correta: "c",
            solucao: "O volume da pirâmide é um terço do volume de um prisma com a mesma base e altura: V = (Ab × h) ÷ 3.",
            disciplina: "Matemática"
          },
          {
            id: "mat-q4",
            tipo: "multipla",
            enunciado: "Quantas arestas tem uma pirâmide de base quadrada?",
            alternativas: [
              {
                id: "a",
                texto: "4 arestas."
              },
              {
                id: "b",
                texto: "6 arestas."
              },
              {
                id: "c",
                texto: "8 arestas."
              },
              {
                id: "d",
                texto: "12 arestas."
              }
            ],
            correta: "c",
            solucao: "São 4 arestas na base e 4 arestas laterais, totalizando 8 arestas.",
            disciplina: "Matemática"
          },
          {
            id: "mat-q5",
            tipo: "multipla",
            enunciado: "O que é a altura de uma pirâmide?",
            alternativas: [
              {
                id: "a",
                texto: "A medida de uma aresta lateral."
              },
              {
                id: "b",
                texto: "A distância do vértice até o plano da base."
              },
              {
                id: "c",
                texto: "O perímetro da base."
              },
              {
                id: "d",
                texto: "A altura de uma face lateral."
              }
            ],
            correta: "b",
            solucao: "A altura é a distância perpendicular do vértice até o plano da base. A altura de uma face lateral se chama apótema.",
            disciplina: "Matemática"
          }
        ]
      }
    ]
  },
  {
    id: "his",
    disciplina: "História",
    titulo: "As pirâmides do Egito",
    conteudos: [
      {
        id: "r1",
        tipo: "resumo",
        titulo: "As pirâmides do Egito",
        secoes: [
          {
            titulo: "A origem das pirâmides",
            paragrafos: [
              "As pirâmides do Egito estão entre os monumentos mais impressionantes da história da humanidade. Construídas há mais de 4.500 anos, elas representam a grandiosidade da civilização egípcia, seus conhecimentos arquitetônicos e suas profundas crenças religiosas.",
              "No Egito Antigo, acreditava-se que a morte era apenas uma passagem para outra existência. Por isso, os faraós recebiam túmulos monumentais, projetados para proteger seus corpos e garantir sua jornada para a vida após a morte.",
              "As primeiras pirâmides surgiram durante o Antigo Império, por volta de 2700 a.C., como uma evolução das mastabas, antigas estruturas funerárias de formato retangular. Com o tempo, essas construções se tornaram símbolos do poder dos faraós e da capacidade de organização da sociedade egípcia."
            ]
          },
          {
            titulo: "A primeira pirâmide: o início de uma revolução arquitetônica",
            paragrafos: [
              "Antes do surgimento das pirâmides, os egípcios enterravam seus governantes e membros da elite em construções conhecidas como mastabas. Essas estruturas possuíam paredes inclinadas, teto plano e câmaras funerárias subterrâneas. Embora fossem relativamente simples, já demonstravam a preocupação dos egípcios em preservar os corpos e os objetos destinados à vida após a morte.",
              "A grande transformação aconteceu durante o reinado do faraó Djoser, da Terceira Dinastia, por volta de 2650 a.C. Seu arquiteto, Imhotep, desenvolveu um projeto inovador: uma construção formada por seis mastabas sobrepostas, criando uma estrutura monumental em formato de degraus. Assim nasceu a Pirâmide de Djoser, localizada em Saqqara, considerada a primeira grande construção monumental em pedra talhada do Egito.",
              "Com aproximadamente 60 metros de altura, a pirâmide fazia parte de um enorme complexo funerário, cercado por muralhas e composto por pátios, templos e estruturas destinadas a cerimônias religiosas. Sua construção exigiu planejamento, conhecimentos matemáticos e a coordenação de numerosos trabalhadores especializados.",
              "A Pirâmide de Djoser representou um marco na história da arquitetura. A utilização de grandes blocos de pedra abriu caminho para construções cada vez maiores e mais sofisticadas. Nos séculos seguintes, os arquitetos egípcios aperfeiçoaram suas técnicas, passando das pirâmides escalonadas para aquelas de faces lisas que se tornariam mundialmente famosas."
            ]
          },
          {
            titulo: "As Grandes Pirâmides de Gizé: o auge do poder dos faraós",
            paragrafos: [
              "O período mais grandioso da construção de pirâmides aconteceu durante a Quarta Dinastia do Egito, aproximadamente entre 2600 e 2500 a.C. Foi nessa época que surgiram as famosas pirâmides do planalto de Gizé, próximas à atual cidade do Cairo. Construídas para os faraós Quéops, Quéfren e Miquerinos, essas estruturas se tornaram alguns dos maiores símbolos da civilização egípcia.",
              "A maior delas, conhecida como Grande Pirâmide de Gizé, foi construída durante o reinado de Quéops. Originalmente, possuía cerca de 146,6 metros de altura e era revestida por blocos de calcário branco cuidadosamente polidos, que refletiam a luz do Sol. Estima-se que sua construção tenha utilizado aproximadamente 2,3 milhões de blocos de pedra, embora os números exatos ainda sejam discutidos.",
              "A pirâmide de Quéfren, construída posteriormente, parece ser mais alta em determinadas perspectivas, pois está localizada em um terreno mais elevado. Próxima a ela encontra-se a Grande Esfinge de Gizé, uma monumental escultura com corpo de leão e cabeça humana, geralmente associada ao reinado desse faraó. Já a pirâmide de Miquerinos é consideravelmente menor, mas também demonstra a habilidade dos construtores egípcios.",
              "Essas pirâmides não eram monumentos isolados. Cada uma integrava um complexo funerário composto por templos, passagens cerimoniais, pirâmides menores e outras construções religiosas. Esses espaços eram utilizados em rituais destinados a manter o culto aos faraós após sua morte.",
              "A precisão dessas construções continua impressionando pesquisadores. A Grande Pirâmide apresenta um alinhamento extraordinariamente próximo dos pontos cardeais, demonstrando o conhecimento dos egípcios sobre geometria, astronomia e técnicas de medição. Por quase quatro milênios, ela permaneceu como a construção humana mais alta do mundo."
            ]
          },
          {
            titulo: "Como as pirâmides foram construídas: engenharia e trabalho coletivo",
            paragrafos: [
              "A construção das pirâmides exigiu uma capacidade de organização extraordinária. Sem máquinas modernas, motores ou equipamentos industriais, os egípcios conseguiram transportar e posicionar enormes blocos de pedra utilizando ferramentas relativamente simples, conhecimentos práticos de engenharia e uma força de trabalho altamente organizada.",
              "Durante muito tempo, difundiu-se a ideia de que as pirâmides haviam sido construídas exclusivamente por escravizados. Entretanto, descobertas arqueológicas revelaram uma realidade mais complexa. Escavações próximas a Gizé identificaram alojamentos, áreas de alimentação, oficinas e sepultamentos de trabalhadores, indicando a participação de equipes organizadas, compostas por artesãos especializados, trabalhadores permanentes e pessoas mobilizadas temporariamente pelo Estado.",
              "Grande parte dos blocos de calcário utilizados nas pirâmides era extraída de pedreiras próximas aos locais de construção. Pedras especiais, como o granito empregado em determinadas câmaras internas, eram transportadas de regiões mais distantes, incluindo Assuã, localizada centenas de quilômetros ao sul de Gizé.",
              "O rio Nilo desempenhava um papel fundamental nesse processo. Embarcações transportavam materiais por suas águas e por canais que facilitavam o acesso às áreas de construção. Documentos antigos, como o Diário de Merer, encontrado em 2013, descrevem operações de transporte de calcário destinadas ao complexo de Quéops, oferecendo evidências importantes sobre a logística dessas obras.",
              "Para movimentar os blocos em terra firme, os trabalhadores provavelmente utilizavam trenós de madeira puxados por cordas. Experimentos modernos demonstraram que umedecer a areia poderia reduzir o atrito, facilitando o deslocamento de cargas pesadas.",
              "Um dos maiores debates entre os pesquisadores envolve a maneira como os blocos eram elevados até os níveis superiores. A hipótese mais aceita envolve diferentes sistemas de rampas, que poderiam ser retas, laterais ou organizadas ao redor da construção. Entretanto, ainda não existe consenso sobre o formato exato utilizado em cada etapa.",
              "Apesar dessas questões em aberto, as evidências mostram que as pirâmides foram resultado de planejamento, experiência acumulada e trabalho coletivo. Sua construção demonstra o elevado desenvolvimento técnico e administrativo alcançado pela civilização egípcia há milhares de anos."
            ]
          },
          {
            titulo: "O legado das pirâmides: monumentos que atravessaram milênios",
            paragrafos: [
              "Após o auge das grandes construções de Gizé, os faraós continuaram erguendo pirâmides durante vários séculos. Entretanto, muitas estruturas posteriores eram menores e utilizavam técnicas e materiais diferentes. Mudanças econômicas, políticas e religiosas contribuíram para a transformação das tradições funerárias do Egito.",
              "Durante o Novo Império, aproximadamente entre 1550 e 1070 a.C., muitos faraós passaram a ser sepultados em tumbas escavadas nas montanhas, especialmente no Vale dos Reis, próximo à antiga cidade de Tebas. A intenção era criar sepultamentos mais protegidos e discretos, embora muitas dessas tumbas também tenham sido saqueadas ao longo da história.",
              "Com o passar dos séculos, as pirâmides sofreram os efeitos da erosão, dos terremotos e da retirada de pedras para outras construções. Grande parte do revestimento branco original desapareceu, deixando expostos os blocos internos que atualmente caracterizam sua aparência.",
              "O interesse científico pelas pirâmides ganhou força especialmente a partir do século XIX, com o desenvolvimento da egiptologia. Desde então, arqueólogos, historiadores, engenheiros e especialistas de diferentes áreas trabalham para compreender melhor sua construção, suas funções religiosas e a sociedade responsável por esses monumentos.",
              "Atualmente, novas tecnologias, como escaneamento a laser, fotogrametria, estudos geofísicos e análises com partículas cósmicas, permitem investigar estruturas internas sem causar danos significativos aos monumentos. Essas pesquisas já identificaram espaços anteriormente desconhecidos na Grande Pirâmide, mostrando que ainda existem descobertas importantes a serem feitas.",
              "Reconhecidas como parte do Patrimônio Mundial da UNESCO desde 1979, as pirâmides de Gizé recebem visitantes de diferentes partes do planeta e representam um dos maiores patrimônios históricos da humanidade.",
              "Mais do que enormes construções de pedra, as pirâmides são testemunhos da criatividade, da organização social e das crenças de uma civilização que marcou profundamente a história. Mesmo depois de milhares de anos, continuam despertando admiração e demonstrando até onde o conhecimento humano pode chegar."
            ]
          }
        ]
      },
      {
        id: "v1",
        tipo: "video",
        titulo: "Como as pirâmides foram construídas?",
        duracao: 173,
        capa: "licao/video-capa-piramides",
        texto: "As Pirâmides do Egito estão entre as construções mais impressionantes da Antiguidade. Erguidas há mais de 4.500 anos, serviam principalmente como túmulos para os faraós, simbolizando seu poder e sua ligação com os deuses. Construídas com enormes blocos de pedra e técnicas avançadas para a época, continuam despertando a curiosidade de pesquisadores e visitantes. A Grande Pirâmide de Gizé é a mais famosa e a única das Sete Maravilhas do Mundo Antigo que permanece de pé."
      },
      {
        id: "a1",
        tipo: "audio",
        titulo: "Pirâmides do Egito: Os Segredos de uma Civilização Milenar",
        duracao: 773,
        paragrafos: [
          "Como os antigos egípcios conseguiram construir monumentos tão grandiosos há mais de 4.500 anos, sem a tecnologia que conhecemos hoje?",
          "Neste episódio, vamos viajar no tempo para explorar a fascinante história das Pirâmides do Egito. Descubra como surgiram essas construções monumentais, quem foram os faraós responsáveis por elas e quais técnicas podem ter sido utilizadas para transportar e erguer milhões de blocos de pedra.",
          "Entre descobertas arqueológicas, curiosidades e mistérios que ainda desafiam os pesquisadores, vamos conhecer os segredos de uma das civilizações mais extraordinárias da história.",
          "Prepare-se para uma viagem ao Egito Antigo e descubra por que suas pirâmides continuam fascinando o mundo até hoje!"
        ]
      },
      {
        id: "q1",
        tipo: "quiz",
        titulo: "As pirâmides do Egito em 5 perguntas",
        questoes: [
          {
            id: "his-q1",
            tipo: "multipla",
            enunciado: "Qual era a principal finalidade das pirâmides construídas no Egito Antigo?",
            img: "licao/quiz-figura-piramides",
            alternativas: [
              {
                id: "a",
                texto: "Servir como moradia para os faraós."
              },
              {
                id: "b",
                texto: "Funcionar como túmulos para os faraós."
              },
              {
                id: "c",
                texto: "Armazenar alimentos durante as secas."
              },
              {
                id: "d",
                texto: "Proteger as cidades contra invasores."
              }
            ],
            correta: "b",
            solucao: "As pirâmides do Egito eram construídas principalmente para servir como túmulos dos faraós. Os antigos egípcios acreditavam na vida após a morte e, por isso, criavam monumentos grandiosos para proteger os corpos dos governantes e ajudá-los em sua jornada para a eternidade.\n\nAlém de sua função funerária, as pirâmides simbolizavam o poder dos faraós e a importância da religião na sociedade egípcia.",
            disciplina: "História"
          },
          {
            id: "his-q2",
            tipo: "multipla",
            enunciado: "Qual construção funerária deu origem às pirâmides egípcias?",
            alternativas: [
              {
                id: "a",
                texto: "Os zigurates."
              },
              {
                id: "b",
                texto: "As mastabas."
              },
              {
                id: "c",
                texto: "Os obeliscos."
              },
              {
                id: "d",
                texto: "Os templos de Karnak."
              }
            ],
            correta: "b",
            solucao: "As mastabas eram estruturas funerárias retangulares, de teto plano. A Pirâmide de Djoser foi criada empilhando seis mastabas, dando início às pirâmides.",
            disciplina: "História"
          },
          {
            id: "his-q3",
            tipo: "multipla",
            enunciado: "Quem foi o arquiteto responsável pela Pirâmide de Djoser?",
            alternativas: [
              {
                id: "a",
                texto: "Imhotep."
              },
              {
                id: "b",
                texto: "Quéops."
              },
              {
                id: "c",
                texto: "Ramsés II."
              },
              {
                id: "d",
                texto: "Tutancâmon."
              }
            ],
            correta: "a",
            solucao: "Imhotep projetou a Pirâmide de Djoser, em Saqqara, por volta de 2650 a.C., a primeira grande construção monumental em pedra talhada do Egito.",
            disciplina: "História"
          },
          {
            id: "his-q4",
            tipo: "multipla",
            enunciado: "Qual rio teve papel fundamental no transporte dos blocos de pedra?",
            alternativas: [
              {
                id: "a",
                texto: "Rio Tigre."
              },
              {
                id: "b",
                texto: "Rio Eufrates."
              },
              {
                id: "c",
                texto: "Rio Nilo."
              },
              {
                id: "d",
                texto: "Rio Jordão."
              }
            ],
            correta: "c",
            solucao: "Embarcações transportavam materiais pelo rio Nilo e por canais. O Diário de Merer descreve esse transporte de calcário para o complexo de Quéops.",
            disciplina: "História"
          },
          {
            id: "his-q5",
            tipo: "multipla",
            enunciado: "Para qual faraó foi construída a Grande Pirâmide de Gizé?",
            alternativas: [
              {
                id: "a",
                texto: "Miquerinos."
              },
              {
                id: "b",
                texto: "Quéfren."
              },
              {
                id: "c",
                texto: "Djoser."
              },
              {
                id: "d",
                texto: "Quéops."
              }
            ],
            correta: "d",
            solucao: "A Grande Pirâmide foi construída durante o reinado de Quéops e tinha cerca de 146,6 metros de altura originalmente.",
            disciplina: "História"
          }
        ]
      }
    ]
  }
]

export const LICOES: Record<string, Licao> = {
  piramides: {
    id: 'piramides',
    titulo: 'Conhecendo as pirâmides',
    professor: 'Fernando Rodrigues',
    iniciais: 'FR',
    mensagem: MENSAGEM,
    foto: 'licao/foto-piramides-giza',
    comeca: '01/12/2026 às 07:00h',
    termina: '15/12/2026 às 23:59h',
    comecaIso: '2026-12-01T07:00:00',
    terminaIso: '2026-12-15T23:59:00',
    topicos: TOPICOS,
  },
  'piramides-junho': {
    id: 'piramides-junho',
    titulo: 'Conhecendo as pirâmides',
    professor: 'Fernando Rodrigues',
    iniciais: 'FR',
    mensagem: MENSAGEM,
    foto: 'licao/foto-piramides-giza',
    comeca: '16/06/2026 às 07:00h',
    termina: '30/06/2026 às 23:59h',
    comecaIso: '2026-06-16T07:00:00',
    terminaIso: '2026-06-30T23:59:00',
    topicos: TOPICOS,
  },
}
export const LICAO_PADRAO = 'piramides'
/** lição pelo id (id desconhecido usa o conteúdo de exemplo, mantendo o id para salvar o progresso) */
export const licaoDe = (id: string): Licao => LICOES[id] ?? { ...LICOES[LICAO_PADRAO], id }

/* ------------------------------------------------------------------ estado */
export type EstQuiz = { i: number; respostas: (string | null)[]; sel: string | null; conferida: boolean; aprovado: boolean; acertos: number; premiadas: number[] }
export type EstTopico = { feitos: string[]; secao: Record<string, number>; quiz: EstQuiz; concluido: boolean; iniciado: boolean; ultimo?: string }
export type EstLicao = { topicos: Record<string, EstTopico>; finalizadaEm: string | null; avaliacao?: number; comentario?: string }
export type ModLicao = { licoes: Record<string, EstLicao>; fonte: number; recolhido: boolean }

export const quizVazio = (): EstQuiz => ({ i: 0, respostas: [], sel: null, conferida: false, aprovado: false, acertos: 0, premiadas: [] })
export const topicoVazio = (): EstTopico => ({ feitos: [], secao: {}, quiz: quizVazio(), concluido: false, iniciado: false })
export const licaoVazia = (l: Licao): EstLicao => ({ topicos: Object.fromEntries(l.topicos.map((t) => [t.id, topicoVazio()])), finalizadaEm: null })

export type StatusTopico = 'no' | 'mid' | 'ok'
export const statusTopico = (e: EstTopico): StatusTopico => (e.concluido ? 'ok' : e.iniciado || e.feitos.length > 0 ? 'mid' : 'no')
export const ROTULO_STATUS: Record<StatusTopico, string> = { no: 'Não Iniciado', mid: 'Em andamento', ok: 'Tópico completo' }

/** a lição passou do prazo? (hoje = data do sistema) */
export const expirou = (l: Licao, agora = new Date()) => agora.getTime() > new Date(l.terminaIso).getTime()

export const hojeBr = (d = new Date()) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })

export const fmtTempo = (s: number) => {
  const t = Math.max(0, Math.floor(s))
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}
