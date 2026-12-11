// Base da Nação (Figma FkuFYTSfAzMdT0TWrzmAC1): nações, histórias e habilidades.
export type NacaoId = 'natuur' | 'yugen' | 'astra'

export type Habilidade = { id: string; nome: string; icone: 'leaf' | 'target' | 'book' | 'brain' | 'lightbulb' | 'search' | 'shield' | 'heart' | 'refresh'; texto: string; arte: string }
export type Historia = { id: string; titulo: string; arte: string; paragrafos: string[] }
export type Nacao = { id: NacaoId; nome: string; cor: string; vidro: string; lema: string; lider: string; historias: string[]; habilidades: Habilidade[] }

const b = (n: string) => `base-da-nacao/${n}`

export const HISTORIAS: Record<string, Historia> = {
  'a-grande-partilha': {
    id: 'a-grande-partilha',
    titulo: 'A Grande Partilha',
    arte: b('historia-a-grande-partilha'),
    paragrafos: [
      'No ano de 2053, a ONAC (Organização das Nações Autênticamente Conectadas) convocou uma votação histórica, que ficou conhecida como "A Grande Partilha". O objetivo era dividir a população mundial em três grandes nações, cada uma com seu próprio líder, para garantir que o planeta continuasse pacífico, equilibrado e harmônico.',
      'A votação ocorreu em um clima de grande expectativa, com representantes de todos os países presentes na assembleia. Após uma longa e intensa votação, os resultados foram finalmente anunciados.',
      'Amara Luna, a valente engenheira ambiental brasileira, foi eleita para liderar a primeira nação, que seria responsável pela gestão do meio ambiente e dos recursos naturais do planeta. Enrico Ricci, o idealista cientista social italiano, foi escolhido para liderar a segunda nação, responsável pela gestão das questões sociais, culturais e políticas do mundo. Arya Bhasin, a sábia cientista de dados indiana, foi eleita para liderar a terceira nação, encarregada da pesquisa, tecnologia e inovação.',
      'Os três líderes, já não tão jovens, foram aclamados com entusiasmo pela multidão reunida, com a certeza de que juntos seriam capazes de levar o planeta a um novo patamar de desenvolvimento e cooperação. E assim, começou uma nova era para a humanidade, liderada por representantes que provaram para todos que suas intenções são defender o melhor para a Terra.',
    ],
  },
  'amara-luna': {
    id: 'amara-luna',
    titulo: 'Amara Luna',
    arte: b('historia-amara-luna'),
    paragrafos: [
      'Amara Luna cresceu às margens de um rio da Amazônia, aprendendo com a avó a ler o céu antes da chuva e a ouvir o que a floresta tinha a dizer. Ainda menina, plantava mudas nas áreas queimadas perto de casa e anotava num caderno quantas delas sobreviviam a cada estação.',
      'Já engenheira ambiental, Amara ficou conhecida por projetar sistemas que limpavam rios usando apenas plantas e micro-organismos. "A natureza já sabe se curar", dizia ela. "Nosso trabalho é não atrapalhar e dar uma mãozinha."',
      'Quando foi eleita na Grande Partilha para liderar a nação Natuur, Amara prometeu que nenhuma decisão seria tomada sem antes perguntar: "isso é bom para a Terra daqui a cem anos?". Foi assim que nasceram as três habilidades que todo explorador Natuur aprende: Harmonia, Instinto e Sabedoria.',
      'Até hoje, os exploradores contam que Amara visita a Base da Nação ao pôr do sol para regar a grande árvore do salão. Dizem que cada nova folha que brota ali representa um explorador que escolheu cuidar do planeta.',
    ],
  },
  'arya-bhasin': {
    id: 'arya-bhasin',
    titulo: 'Arya Bhasin',
    arte: b('historia-arya-bhasin'),
    paragrafos: [
      'Arya Bhasin aprendeu a programar aos nove anos, num computador antigo montado com peças que o pai consertava numa pequena oficina em Bangalore, na Índia. Seu primeiro programa contava quantas estrelas dava para ver da janela em cada noite do ano.',
      'Como cientista de dados, Arya descobriu que os números escondem histórias: sobre o clima, sobre as doenças, sobre o jeito como as pessoas aprendem. Ela criou ferramentas que ajudavam cidades inteiras a prever enchentes e a salvar milhares de vidas.',
      'Na Grande Partilha, Arya foi eleita para liderar a nação Yugen, responsável pela pesquisa, tecnologia e inovação. Seu primeiro decreto foi simples: "Toda pergunta merece ser investigada." Desde então, os exploradores Yugen treinam Lógica, Criatividade e Curiosidade.',
      'No salão roxo da Base Yugen, há uma tela gigante onde qualquer explorador pode deixar uma pergunta. Arya lê todas, e as melhores viram projetos de pesquisa da nação inteira.',
    ],
  },
  'enrico-ricci': {
    id: 'enrico-ricci',
    titulo: 'Enrico Ricci',
    arte: b('historia-enrico-ricci'),
    paragrafos: [
      'Enrico Ricci nasceu em Nápoles, na Itália, numa rua cheia de música, feiras e vizinhos que se ajudavam. Desde pequeno, ele organizava mutirões para consertar a praça do bairro e mediava as brigas do futebol com uma paciência que impressionava os adultos.',
      'Ao se tornar cientista social, Enrico viajou por dezenas de países estudando como as comunidades resolvem seus problemas juntas. Ele descobriu que as soluções mais fortes nasciam quando todos tinham voz, inclusive as crianças.',
      'Eleito na Grande Partilha para liderar a nação Astra, responsável pelas questões sociais, culturais e políticas, Enrico escolheu como lema: "Ninguém fica para trás." Assim surgiram as habilidades Astra: Coragem, Empatia e Resiliência.',
      'Nos estandartes laranja da Base Astra estão bordados os nomes de exploradores que ajudaram alguém sem esperar nada em troca. Enrico diz que esse é o maior título que alguém pode conquistar.',
    ],
  },
}

export const NACOES: Record<NacaoId, Nacao> = {
  natuur: {
    id: 'natuur',
    nome: 'Natuur',
    cor: '#1f9d71',
    vidro: 'rgba(16, 38, 28, 0.72)',
    lema: 'Meio ambiente e recursos naturais',
    lider: 'amara-luna',
    historias: ['a-grande-partilha', 'amara-luna'],
    habilidades: [
      { id: 'harmonia', nome: 'Harmonia', icone: 'leaf', texto: 'Encontra equilíbrio entre suas ações, as pessoas e o ambiente ao seu redor.', arte: b('habilidade-harmonia') },
      { id: 'instinto', nome: 'Instinto', icone: 'target', texto: 'Percebe caminhos e possibilidades, confiando em sua sensibilidade.', arte: b('habilidade-instinto') },
      { id: 'sabedoria', nome: 'Sabedoria', icone: 'book', texto: 'Aprende com experiências para agir de forma consciente.', arte: b('habilidade-sabedoria') },
    ],
  },
  yugen: {
    id: 'yugen',
    nome: 'Yugen',
    cor: '#893de7',
    vidro: 'rgba(30, 16, 48, 0.72)',
    lema: 'Pesquisa, tecnologia e inovação',
    lider: 'arya-bhasin',
    historias: ['a-grande-partilha', 'arya-bhasin'],
    habilidades: [
      { id: 'logica', nome: 'Lógica', icone: 'brain', texto: 'Analisa informações e encontra soluções por meio do raciocínio.', arte: b('habilidade-logica') },
      { id: 'criatividade', nome: 'Criatividade', icone: 'lightbulb', texto: 'Combina ideias e conhecimentos para criar novas possibilidades.', arte: b('habilidade-criatividade') },
      { id: 'curiosidade', nome: 'Curiosidade', icone: 'search', texto: 'Questiona, investiga e busca entender como as coisas funcionam.', arte: b('habilidade-curiosidade') },
    ],
  },
  astra: {
    id: 'astra',
    nome: 'Astra',
    cor: '#cb5d00',
    vidro: 'rgba(44, 24, 12, 0.72)',
    lema: 'Questões sociais, culturais e políticas',
    lider: 'enrico-ricci',
    historias: ['a-grande-partilha', 'enrico-ricci'],
    habilidades: [
      { id: 'coragem', nome: 'Coragem', icone: 'shield', texto: 'Enfrenta desafios e toma iniciativa diante do desconhecido.', arte: b('habilidade-coragem') },
      { id: 'empatia', nome: 'Empatia', icone: 'heart', texto: 'Compreende diferentes perspectivas e considera as necessidades alheias.', arte: b('habilidade-empatia') },
      { id: 'resiliencia', nome: 'Resiliência', icone: 'refresh', texto: 'Persiste diante das dificuldades e aprende com os obstáculos.', arte: b('habilidade-resiliencia') },
    ],
  },
}

export const ORDEM: NacaoId[] = ['natuur', 'yugen', 'astra']
