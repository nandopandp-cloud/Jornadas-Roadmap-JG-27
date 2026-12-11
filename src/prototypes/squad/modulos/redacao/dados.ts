// Dados de exemplo da Redação (atividade enviada pelo professor).
// Os textos de proposta e critérios foram corrigidos para combinar com o gênero (texto de opinião).

export const LACUNA = '[... complete aqui ...]'

export type Formato = 'zero' | 'foto' | 'arquivo'

/** id da Redação em c.atividades (Escolas/Home); usado quando o módulo abre sem id */
export const ID_PADRAO = 'a2'

export const ATIVIDADE = {
  tema: 'Celular na escola: ajuda ou atrapalha?',
  genero: 'Opinativo e argumentativo',
  generoTexto: 'É um texto em que você apresenta sua opinião sobre um tema e defende seu ponto de vista para convencer o leitor.',
  generoEspera: ['Deixar claro o seu ponto de vista.', 'Justificar com argumentos, exemplos ou fatos.', 'Concluir retomando a sua opinião.'],
  professor: { nome: 'Fernanda Cristina', iniciais: 'FC' },
  mensagem: [
    'Olá, turminha!',
    'Nesta atividade, vocês vão escrever um texto de opinião sobre o uso do celular na escola. Leiam os materiais com atenção, pensem no que vocês acreditam e defendam o seu ponto de vista com bons argumentos.',
    'Boa atividade!',
  ],
  comeca: '02/12/2026 às 08:00h',
  termina: '18/12/2026 às 23:59h',
  terminou: '09/12/2026 às 23:59h',
  expirouEm: '09/12/2026',
  proposta:
    'Escreva um texto de opinião que responda à pergunta “Celular na escola: ajuda ou atrapalha?”. Deixe clara a sua opinião logo no começo, apresente pelo menos dois argumentos com explicações, exemplos ou fatos (você pode usar os materiais de apoio e o que vive no dia a dia) e termine retomando o seu ponto de vista. Organize o texto em parágrafos e revise a escrita antes de enviar.',
}

export const ETAPAS = ['Veja as instruções', 'Leia os materiais de apoio', 'Escreva o seu texto', 'Revise e envie']

export type Criterio = { titulo: string; descricao: string; feedback: [string, string, string] }

/** 5 critérios de 0 a 2 pontos (nota de 0 a 10). feedback[n] = retorno para a nota n */
export const CRITERIOS: Criterio[] = [
  {
    titulo: 'Seguir o tema e o tipo de texto',
    descricao: 'Se o texto responde à pergunta da proposta e é um texto de opinião, com o seu ponto de vista sobre o celular na escola.',
    feedback: [
      'O texto se afastou da pergunta da proposta ou não mostrou a sua opinião. Comece dizendo o que você pensa sobre o celular na escola.',
      'Você falou do tema, mas a sua opinião ficou escondida. Use frases como “Na minha opinião…” ou “Eu acredito que…” logo no começo.',
      'Você manteve o foco no tema e escreveu um texto de opinião, como a proposta pedia. Muito bem!',
    ],
  },
  {
    titulo: 'Organizar suas ideias',
    descricao: 'Se o texto tem começo, meio e fim: apresenta a opinião, desenvolve os argumentos e conclui retomando o ponto de vista, em parágrafos.',
    feedback: [
      'O texto ficou em um bloco só. Separe em parágrafos: um para a opinião, outros para os argumentos e um para a conclusão.',
      'Já dá para ver começo e fim, mas falta um parágrafo só para os argumentos. Organize melhor as partes do texto.',
      'Sua opinião aparece logo no início e se mantém até o final. Quem lê entende o que você pensa.',
    ],
  },
  {
    titulo: 'Desenvolver bem o assunto',
    descricao: 'Se os argumentos defendem a opinião com explicações, exemplos ou fatos, e não só repetem a mesma ideia.',
    feedback: [
      'Os argumentos ficaram curtos. Explique por que você pensa assim e conte um exemplo.',
      'Você deu bons motivos, mas eles podem crescer. Um exemplo do seu dia a dia deixaria o argumento ainda mais forte.',
      'Você deu bons motivos para defender o que pensa e explicou cada um deles com exemplos.',
    ],
  },
  {
    titulo: 'Conectar as ideias e respeitar as informações',
    descricao: 'Se usa palavras de ligação (como “além disso”, “por isso”, “porém”) para ligar as ideias e se usa as informações dos materiais sem mudar o sentido.',
    feedback: [
      'As ideias ficaram soltas. Use palavras como “por isso”, “além disso” e “porém” para ligar uma frase à outra.',
      'Algumas ideias ficaram soltas. Use palavras como “por isso” e “além disso” para ligar os parágrafos e mostrar como uma ideia leva à outra.',
      'As ideias estão bem ligadas: você usou palavras de ligação variadas e o texto flui do começo ao fim.',
    ],
  },
  {
    titulo: 'Escrever com clareza e atenção às regras',
    descricao: 'Se usa frases claras, palavras adequadas e respeita a ortografia, a acentuação e a pontuação esperadas para o ano escolar.',
    feedback: [
      'Apareceram muitos erros de acento, vírgula e ortografia que atrapalham a leitura. Releia o texto com calma antes de enviar.',
      'O texto está claro na maior parte, mas algumas frases ficaram longas demais ou sem pontuação. Releia em voz alta para achar esses pontos.',
      'Frases claras, bem pontuadas e com letra maiúscula no lugar certo. Ótima revisão!',
    ],
  },
]

/* ------------------------------------------------------------------ materiais de apoio */
export type Material =
  | { tipo: 'video'; texto: string; fonte: string; capa: string }
  | { tipo: 'texto'; paragrafos: string[]; fonte?: string; link?: string }
  | { tipo: 'imagem'; img: string; fonte: string; link: string }
  | { tipo: 'pdf'; nome: string; tamanho: string }

export const MATERIAIS: Material[] = [
  {
    tipo: 'video',
    texto: 'O vídeo mostra estudantes e professores contando como o celular aparece no dia a dia da escola: para pesquisar, gravar experiências e tirar dúvidas, mas também como fonte de distração nas aulas e no recreio.',
    fonte: 'Fonte: vídeo ilustrativo elaborado para fins educacionais.',
    capa: 'redacao/material-video-capa-laboratorio',
  },
  {
    tipo: 'texto',
    paragrafos: [
      'Nos últimos anos, o celular passou a fazer parte da rotina de quase todo mundo. Com ele, é possível conversar com a família, ouvir música, jogar, pesquisar e até estudar. Por isso, muita gente se pergunta: esse aparelho deve ou não ser usado na escola?',
      'Quem defende o uso lembra que o celular pode ser uma ferramenta de aprendizagem. Em poucos segundos, o estudante encontra um mapa, assiste a um vídeo sobre o corpo humano ou fotografa uma experiência de Ciências para analisar depois. Para quem não tem computador em casa, o celular pode ser o principal meio de acesso à internet.',
      'Por outro lado, muitos professores contam que as notificações e os jogos tiram a atenção das aulas. Quando o aparelho fica na mão o tempo todo, fica mais difícil se concentrar, conversar com os colegas e brincar no recreio.',
      'Em janeiro de 2025, foi sancionada no Brasil a Lei nº 15.100, que restringe o uso de celulares pelos estudantes nas escolas de educação básica, durante as aulas, o recreio e os intervalos. O uso continua permitido em atividades pedagógicas orientadas pelo professor e em situações de acessibilidade, saúde ou emergência.',
      'A lei não resolve todas as dúvidas. Cada escola precisa combinar como os aparelhos serão guardados e em quais atividades poderão ser usados. Também é importante ensinar os estudantes a usar a tecnologia com responsabilidade, inclusive fora da escola.',
      'Imagine duas turmas. Na primeira, o celular fica guardado e só aparece quando a professora propõe uma pesquisa. Na segunda, cada um usa quando quer. Em qual delas você acha que as pessoas aprendem e convivem melhor?',
    ],
  },
  {
    tipo: 'imagem',
    img: 'redacao/material-imagem-alunos-computador',
    fonte: 'Fonte: imagem ilustrativa de estudantes usando tecnologia em uma atividade orientada.',
    link: 'Veja a matéria completa',
  },
  { tipo: 'pdf', nome: 'Combinados de uso do celular na escola.pdf', tamanho: '320 KB' },
  {
    tipo: 'texto',
    paragrafos: [
      'O celular pode ajudar a aprender quando é usado com um objetivo: pesquisar um assunto, registrar uma atividade ou praticar uma língua.',
      'O mesmo aparelho pode atrapalhar quando vira distração, quando é usado para expor colegas ou quando ocupa o tempo de brincar e conversar.',
      'Por isso, mais do que proibir ou liberar, é importante combinar regras claras e entender por que elas existem.',
      'E você? Acha que o celular ajuda ou atrapalha na escola? Defenda a sua opinião com bons argumentos.',
    ],
    fonte: 'Fonte: texto autoral elaborado para fins educacionais.',
    link: 'Link de aprofundamento',
  },
]

/* ------------------------------------------------------------------ textos de exemplo */
// usados nos atalhos do editor (mesmos tamanhos dos frames do Figma)
const P1 =
  'Na minha opinião, o celular pode ajudar na escola, desde que seja usado com regras. Hoje quase todo estudante tem um aparelho e sabe mexer nele.'
const P2 =
  'Em primeiro lugar, o celular é uma ótima ferramenta de pesquisa. Por exemplo, na aula de Ciências, a professora pediu para a gente procurar fotos de planetas e em poucos minutos a turma toda tinha encontrado imagens incríveis. Além disso, dá para gravar experiências e rever depois em casa, o que ajuda quem tem mais dificuldade.'
const P3 =
  'Por outro lado, sei que o celular também atrapalha quando vira distração. Muitos colegas ficam jogando ou vendo vídeos no meio da explicação. Por isso, acredito que o melhor caminho é combinar quando ele pode ser usado e deixar o aparelho guardado no resto do tempo.'
const P4 =
  'Portanto, o celular ajuda mais do que atrapalha, mas só quando existe combinado. Com regras claras e a orientação dos professores, ele pode virar um aliado para aprender.'

export const EXEMPLOS = {
  vazio: '',
  abaixo: 'Eu acho que o celular na escola pode ajudar e atrapalhar ao mesmo tempo. Ele ajuda a pesquisar coisas para os trabalhos, mas também distrai muito os alunos durante a aula.',
  minimo: [P1, P2 + ' ' + P3.split('. ').slice(0, 1).join('') + '.'].join('\n\n'),
  medio: [P1, P2, P3].join('\n\n'),
  longo: [
    P1,
    P2,
    'Outro ponto importante é a comunicação com a família. Quando a aula termina mais cedo ou acontece algum imprevisto, o estudante consegue avisar os pais rapidamente. Isso traz mais segurança para todo mundo, principalmente para quem volta sozinho para casa.',
    'Também existem aplicativos que ajudam a estudar de um jeito divertido. Eu uso um aplicativo de inglês que tem jogos e desafios, e aprendi muitas palavras novas brincando. Se a escola indicar aplicativos assim, todo mundo pode aproveitar.',
    P3,
    'Além disso, existe a questão da convivência. No recreio, se cada um fica olhando para a própria tela, as brincadeiras e as conversas acabam. A escola é um lugar para fazer amigos, e isso não pode ser trocado por um aparelho.',
    'Em 2025, uma lei passou a restringir o uso do celular nas escolas, mas permitiu o uso em atividades orientadas pelo professor. Para mim, essa regra faz sentido, porque separa o uso para aprender do uso só para passar o tempo.',
    P4,
  ].join('\n\n'),
  final: [P1, P2, P3, P4].join('\n\n'),
}

/** frases inseridas pelo ditado (simulado), em sequência */
export const DITADOS = [
  'Eu também acho que o celular ajuda quando a gente precisa pesquisar uma palavra no dicionário ou ver um vídeo sobre o assunto da aula.',
  'Mas quando ninguém combina as regras, cada um usa do seu jeito e a aula fica bagunçada.',
  'Por isso, defendo que o celular fique guardado e só apareça quando o professor pedir.',
]

/** leitura simulada da letra, uma por foto (com trechos ilegíveis) */
export const LEITURAS_FOTO = [
  `Na minha opinião, o celular na escola mais ajuda do que atrapalha, mas só quando é usado com ${LACUNA}. Muitos estudantes já usam o aparelho para estudar em casa.`,
  `Em primeiro lugar, o celular ajuda a pesquisar. Por exemplo, na aula de Geografia, a turma usou mapas no celular para encontrar os rios do Brasil e ${LACUNA} do que no livro.`,
  'Além disso, o celular serve para falar com a família. Quando acontece algum imprevisto, o estudante consegue avisar os pais rapidamente e todos ficam mais tranquilos.',
  `Por outro lado, o celular pode distrair. Alguns colegas ficam jogando durante a explicação e perdem partes importantes da aula. Por isso, ${LACUNA} combinar regras com a turma.`,
  'Portanto, acredito que o celular deve ficar guardado e aparecer só quando o professor pedir. Assim ele ajuda a aprender sem atrapalhar a convivência.',
  `Também é importante lembrar que nem todo mundo tem celular. A escola precisa ${LACUNA} para que ninguém fique de fora das atividades.`,
]

/** leitura simulada de arquivo: completa (PDF/DOCX) e parcial (imagem) */
export const LEITURA_ARQUIVO = EXEMPLOS.final
export const LEITURA_PARCIAL = [
  `Na minha opinião, o celular pode ajudar na escola, desde que ${LACUNA}. Hoje quase todo estudante tem um aparelho e sabe mexer nele.`,
  `Em primeiro lugar, o celular é uma ótima ferramenta de pesquisa. Na aula de Ciências, a turma procurou fotos de planetas e ${LACUNA}. Além disso, dá para gravar experiências e rever depois em casa.`,
  'Portanto, o celular ajuda mais do que atrapalha, mas só quando existe combinado com os professores.',
].join('\n\n')

/* ------------------------------------------------------------------ correção de exemplo (atalhos do resultado) */
export const COMENTARIOS_EXEMPLO = [
  { trecho: 'Na minha opinião, o celular pode ajudar na escola, desde que seja usado com regras.', texto: 'Ótima abertura: você deixa a sua opinião clara logo na primeira frase e já mostra a condição que vai defender (o uso com regras).' },
  { trecho: 'Por exemplo, na aula de Ciências, a professora pediu para a gente procurar fotos de planetas e em poucos minutos a turma toda tinha encontrado imagens incríveis.', texto: 'Exemplo do dia a dia bem escolhido: ele mostra, na prática, como o celular ajuda a pesquisar.' },
  { trecho: 'Por isso, acredito que o melhor caminho é combinar quando ele pode ser usado e deixar o aparelho guardado no resto do tempo.', texto: 'Você retomou a opinião com uma proposta. Faltou um parágrafo final só para concluir: separe esta ideia e feche o texto com ela.' },
]

export const RECADO_PROFESSOR =
  'Parabéns pelo esforço! Gostei muito de como você explicou o assunto usando exemplos do dia a dia. Na próxima, separe um parágrafo só para a conclusão e capriche na revisão dos acentos e das vírgulas.'
