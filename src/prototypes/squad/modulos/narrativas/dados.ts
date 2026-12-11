// Dados do módulo Narrativas (Figma ocx9cEoqU2TnaFt1IbSoxC).
//
// ─── Ids das narrativas (para abrir de outros módulos) ───────────────────────────────
//   ir('narrativas', 'detalhe', { id: '<id>' })
//
//   Planeta da Tecnologia (Galáxia Atlas)
//     'ada-lovelace'        Ada Lovelace                                (concluída no exemplo)
//     'alan-turing'         Alan Turing                                 (capítulo 1 concluído)
//     'steve-jobs'          Steve Jobs
//     'grace-hopper'        Grace Hopper                                (novo)
//     'margaret-hamilton'   Margaret Hamilton
//   Planeta da Mitologia (Galáxia Atlas)
//     'dragao-celestial'    Mitos: O Dragão Celestial e seus Segredos   (capítulo 1 concluído)
//     'folclore-brasileiro' Mitos e lendas do Folclore Brasileiro
//     'deuses-chineses'     Os Deuses da Mitologia Chinesa
//     'coelho-da-lua'       Mito de Tsukimi e a Lenda do Coelho da Lua
//     'raposa-nove-caudas'  Mitos: A Raposa das Nove Caudas             (concluída no exemplo)
//   Planeta da Fantasia (Galáxia Lumina)
//     'festival-da-lua'     Chang'e e o Festival da Lua                 (novo)
//
//   Outras telas: ir('narrativas') = galáxias · ir('narrativas', 'planeta', { planeta: 'tecnologia' })
//
// Correções em relação ao Figma (incoerências apontadas no spec):
//   - o planeta das biografias é "Planeta da Tecnologia" em todo lugar (o Figma alternava com "Computação")
//     e fica na Galáxia Atlas (o banner já usava o céu da Atlas; o texto dizia Lumina);
//   - o leitor mostra o número real do capítulo (o Figma mostrava "Capítulo 1" no título do capítulo 2);
//   - "x / y páginas | x / 1 quiz" e o % de progresso são calculados a partir do estado
//     (páginas + quiz de cada capítulo concluído ÷ total), então capítulo não iniciado nunca mostra "1/1 quiz";
//   - "0000 Narrativas" vira a contagem real; o drawer mostra só os planetas da galáxia escolhida.
import type { Questao } from '../../quiz'

export type Galaxia = { id: string; nome: string; desc: string; card: string; banner: string; claro?: boolean }
export type Planeta = { id: string; nome: string; galaxia: string; arte: string; cor: string }
export type Pagina = { texto: string[]; img?: { n: string; legenda: string } }
export type Capitulo = { titulo: string; paginas: Pagina[]; quiz: Questao[] }
export type Narrativa = { id: string; titulo: string; nome: string; desc: string; planeta: string; capa: string; novo?: boolean; capitulos: Capitulo[] }

/* ------------------------------------------------------------------ galáxias */
export const GALAXIAS: Galaxia[] = [
  { id: 'atlas', nome: 'Galáxia Atlas', desc: 'Onde antigas civilizações guardam conhecimentos poderosos.', card: 'planetas/galaxia-atlas-fundo', banner: 'planetas/galaxia-atlas-fundo' },
  { id: 'nebular', nome: 'Galáxia Nebular', desc: 'Mistérios cósmicos esperam por novos exploradores.', card: 'planetas/galaxia-nebular-fundo', banner: 'narrativas/fundo-nuvens-magenta' },
  { id: 'orion', nome: 'Galáxia Orion', desc: 'O ponto de encontro entre estrelas, planetas e exploradores.', card: 'planetas/galaxia-orion-fundo', banner: 'planetas/galaxia-orion-fundo' },
  { id: 'lumina', nome: 'Galáxia Lumina', desc: 'Uma galáxia iluminada pela energia da criatividade.', card: 'narrativas/fundo-claro-lumina', banner: 'narrativas/fundo-claro-lumina', claro: true },
]

/* ------------------------------------------------------------------ planetas */
export const PLANETAS: Planeta[] = [
  { id: 'tecnologia', nome: 'Planeta da Tecnologia', galaxia: 'atlas', arte: 'planetas/planeta-tecnologia', cor: '#2f6fd6' },
  { id: 'mitologia', nome: 'Planeta da Mitologia', galaxia: 'atlas', arte: './planetas/planeta-mitologia/poster.webp', cor: '#7a3fd6' },
  { id: 'perierga', nome: 'Planeta Perierga', galaxia: 'atlas', arte: 'planetas/planeta-perierga', cor: '#d9690c' },
  { id: 'fantasia', nome: 'Planeta da Fantasia', galaxia: 'lumina', arte: './planetas/planeta-fantasia/poster.webp', cor: '#9a6be0' },
  { id: 'artes', nome: 'Planeta das Artes', galaxia: 'lumina', arte: './planetas/planeta-artes/poster.webp', cor: '#c9971c' },
  { id: 'musica', nome: 'Planeta da Música', galaxia: 'nebular', arte: './planetas/planeta-musica/poster.webp', cor: '#0d7a50' },
  { id: 'empreendedorismo', nome: 'Planeta do Empreendedorismo', galaxia: 'orion', arte: './planetas/planeta-empreendedorismo/poster.webp', cor: '#c23fc5' },
]

/* ------------------------------------------------------------------ questões */
let seq = 0
const LETRAS = ['a', 'b', 'c', 'd']
/** questão de múltipla escolha (correta = índice 0–3) */
const q = (enunciado: string, alts: string[], correta: number, solucao: string): Questao => {
  const id = `nr-q${++seq}`
  return { id, tipo: 'multipla', enunciado, alternativas: alts.map((texto, i) => ({ id: LETRAS[i], texto })), correta: LETRAS[correta], solucao, disciplina: 'Narrativas' }
}
const pg = (...texto: string[]): Pagina => ({ texto })
const pgi = (n: string, legenda: string, ...texto: string[]): Pagina => ({ texto, img: { n, legenda } })

/* ------------------------------------------------------------------ narrativas */
export const NARRATIVAS: Narrativa[] = [
  /* ======================= Planeta da Tecnologia ======================= */
  {
    id: 'ada-lovelace',
    titulo: 'Ada Lovelace',
    nome: 'Ada Lovelace',
    desc: 'A primeira programadora da história, que imaginou máquinas criando música.',
    planeta: 'tecnologia',
    capa: 'narrativas/retrato-ada-lovelace',
    capitulos: [
      {
        titulo: 'A filha do poeta',
        paginas: [
          pg(
            'Ada nasceu em Londres, na Inglaterra, em 1815. O pai dela era o famoso poeta Lord Byron, mas quem cuidou da sua educação foi a mãe, Annabella, apaixonada por matemática.',
            'Ainda criança, Ada sonhava em voar. Aos 12 anos, estudou o corpo dos pássaros e desenhou planos para uma máquina voadora com asas e motor a vapor. Ela chamava esse estudo de "Voologia".',
          ),
          pg(
            'Aos 13 anos, Ada pegou sarampo e precisou ficar muito tempo de cama. Em vez de desanimar, aproveitou para estudar números, geometria e astronomia.',
            'Ela dizia ter uma "ciência poética": juntar imaginação e lógica para enxergar coisas que as outras pessoas ainda não viam.',
          ),
        ],
        quiz: [
          q('Qual era a profissão do pai de Ada Lovelace?', ['Inventor.', 'Poeta.', 'Médico.', 'Astrônomo.'], 1, 'O pai de Ada era o poeta Lord Byron. Mas foi a mãe, apaixonada por matemática, quem cuidou da educação dela.'),
          q('Como Ada chamava o estudo sobre a sua máquina voadora?', ['Voologia.', 'Pássarologia.', 'Aeronáutica.', 'Ciência do vento.'], 0, 'Aos 12 anos, Ada estudou os pássaros e chamou seu projeto de máquina voadora de "Voologia".'),
        ],
      },
      {
        titulo: 'A Máquina Analítica',
        paginas: [
          pg(
            'Aos 17 anos, Ada conheceu o inventor Charles Babbage. Ele projetava a Máquina Analítica: uma calculadora gigante, movida a vapor, que seguiria instruções escritas em cartões perfurados.',
            'A máquina nunca ficou pronta, mas Ada entendeu a ideia melhor do que quase todo mundo.',
          ),
          pg(
            'Ada traduziu um artigo sobre a máquina e acrescentou as próprias notas. Elas ficaram três vezes maiores que o texto original!',
            'Na "Nota G", ela escreveu, passo a passo, como a máquina poderia calcular uma sequência especial de números. Muita gente considera esse o primeiro programa de computador da história.',
          ),
        ],
        quiz: [
          q('Quem projetou a Máquina Analítica?', ['Alan Turing.', 'Lord Byron.', 'Charles Babbage.', 'Isaac Newton.'], 2, 'A Máquina Analítica foi projetada pelo inventor Charles Babbage. Ada estudou a máquina e escreveu notas sobre ela.'),
          q('Por que Ada é lembrada como a primeira programadora?', ['Porque construiu o primeiro computador.', 'Porque escreveu, passo a passo, instruções para a máquina calcular.', 'Porque inventou os cartões perfurados.', 'Porque consertava máquinas a vapor.'], 1, 'Na Nota G, Ada descreveu passo a passo como a máquina faria um cálculo. Isso é exatamente o que um programa faz.'),
        ],
      },
      {
        titulo: 'Muito além dos números',
        paginas: [
          pg(
            'Ada percebeu algo que nem Babbage tinha imaginado: se a máquina trabalhava com números, também poderia trabalhar com outros símbolos, como letras e notas musicais.',
            'Ela previu que um dia as máquinas poderiam compor músicas. Hoje, computadores fazem músicas, desenhos e jogos, como ela imaginou.',
          ),
          pg(
            'Ada morreu jovem, aos 36 anos, em 1852, e por muito tempo suas notas ficaram esquecidas.',
            'Hoje, uma linguagem de programação se chama Ada em sua homenagem. E, toda segunda terça-feira de outubro, o mundo comemora o Dia de Ada Lovelace, que celebra as mulheres na ciência e na tecnologia.',
          ),
        ],
        quiz: [
          q('Que ideia Ada teve sobre a Máquina Analítica?', ['Que ela só serviria para somar.', 'Que ela poderia trabalhar com símbolos, como notas musicais.', 'Que ela seria movida a energia solar.', 'Que ela nunca funcionaria.'], 1, 'Ada percebeu que a máquina poderia lidar com qualquer símbolo, não só números, e até compor música.'),
          q('Qual destas é uma homenagem a Ada nos dias de hoje?', ['Uma linguagem de programação chamada Ada.', 'Uma nota de dinheiro com o rosto dela.', 'Um planeta com o nome dela.', 'Um prêmio de poesia.'], 0, 'Existe uma linguagem de programação chamada Ada e um dia dedicado a ela: o Dia de Ada Lovelace.'),
        ],
      },
    ],
  },
  {
    id: 'alan-turing',
    titulo: 'Alan Turing',
    nome: 'Alan Turing',
    desc: 'Grande matemático que elevou os patamares da criptografia.',
    planeta: 'tecnologia',
    capa: 'narrativas/retrato-alan-turing',
    capitulos: [
      {
        titulo: 'Quem foi Alan Turing',
        paginas: [
          pg(
            'Alan Mathison Turing nasceu em Londres, na Inglaterra, em 23 de junho de 1912. Desde pequeno, ele era curioso de um jeito diferente: queria saber como as coisas funcionavam por dentro.',
            'Na escola, nem sempre tirava boas notas em tudo, mas em matemática e ciências ele brilhava. Enquanto os colegas decoravam fórmulas, Alan preferia descobrir de onde elas vinham.',
          ),
          pg(
            'Aos 16 anos, Alan ficou amigo de Christopher Morcom, um colega que também amava ciência. Os dois trocavam bilhetes cheios de problemas de matemática e observavam as estrelas juntos.',
            'Christopher morreu muito jovem, e Alan ficou muito triste. Ele decidiu estudar ainda mais, como um jeito de continuar os sonhos que os dois tinham em comum.',
          ),
          pgi(
            'narrativas/ilustracao-maquina-de-turing',
            'Ilustração de uma Máquina de Turing',
            'Na Universidade de Cambridge, Alan fez uma pergunta enorme: será que existe uma máquina capaz de resolver qualquer problema, desde que receba as instruções certas?',
            'Para responder, ele imaginou uma máquina simples: uma fita comprida, dividida em quadradinhos, e uma cabeça que lê, escreve e apaga símbolos seguindo regras. Essa ideia ficou conhecida como Máquina de Turing.',
          ),
          pg(
            'A Máquina de Turing nunca foi construída com engrenagens: ela era uma ideia, um modelo no papel. Mesmo assim, explica como funcionam todos os computadores que usamos hoje, do celular ao videogame.',
            'Por isso, muitas pessoas chamam Alan Turing de pai da ciência da computação. E a aventura dele estava só começando…',
          ),
        ],
        quiz: [
          q('Em quais matérias Alan Turing mais se destacava na escola?', ['Educação física e artes.', 'Matemática e ciências.', 'Música e línguas.', 'Geografia e história.'], 1, 'Alan nem sempre tirava boas notas em tudo, mas brilhava em matemática e ciências.'),
          q('O que era a Máquina de Turing?', ['Um robô de metal que andava sozinho.', 'Um modelo imaginado no papel, que segue regras para ler e escrever símbolos.', 'Um telescópio para observar estrelas.', 'Uma calculadora de bolso.'], 1, 'A Máquina de Turing era uma ideia: uma fita com quadradinhos e uma cabeça que lê e escreve símbolos seguindo regras. Ela explica como os computadores funcionam.'),
        ],
      },
      {
        titulo: 'Alan Turing e a Criptografia',
        paginas: [
          pg(
            'lsw20ppsa-3wiets192mansp-iijdf90s… O que a mensagem anterior pode significar? Talvez seja uma data de aniversário, talvez uma carta secreta, ou por que não a localização de um tesouro perdido?!',
            'Pode ser também que não signifique nada. Só dá para descobrir com a ajuda da criptografia, a área do conhecimento que transforma palavras e mensagens em códigos secretos a partir de uma chave: a informação que ensina a transformar a mensagem em código, ou o código de volta em mensagem.',
            'Observe o código a seguir: "A aifargotpirc anrot o odazidnerpa siam oditrevid". Sem a chave, parece bagunça. A chave aqui é simples: cada palavra foi escrita de trás para a frente. Consegue decifrar?',
          ),
          pgi(
            'narrativas/ilustracao-maquina-enigma',
            'A máquina Enigma, usada para codificar mensagens',
            'Durante a Segunda Guerra Mundial, o exército alemão usava uma máquina chamada Enigma para esconder suas mensagens. Ela parecia uma máquina de escrever, mas, a cada letra digitada, rodas internas giravam e trocavam a letra por outra.',
            'O mais difícil: a chave mudava todos os dias! Havia tantas combinações possíveis que testar uma por uma levaria milhares de anos.',
          ),
          pg(
            'Alan foi trabalhar em segredo em um lugar chamado Bletchley Park, com matemáticos, linguistas e até campeões de palavras cruzadas. A missão era quebrar o código da Enigma.',
            'Ele percebeu que as mensagens tinham padrões: muitas começavam com a previsão do tempo, por exemplo. Usando essas pistas, dava para descartar milhões de combinações de uma vez. Era como procurar uma agulha no palheiro sabendo onde o palheiro é mais fino.',
          ),
        ],
        quiz: [
          q('O que é a "chave" na criptografia?', ['O cadeado da porta do laboratório.', 'A informação que transforma a mensagem em código e o código em mensagem.', 'O nome do espião que envia a mensagem.', 'A primeira letra de cada palavra.'], 1, 'Na criptografia, a chave é a informação que permite codificar e decodificar uma mensagem. Sem ela, o código parece bagunça.'),
          q('Qual era o nome da máquina que o exército alemão usava para esconder mensagens?', ['Enigma.', 'Colossus.', 'Bombe.', 'Mark I.'], 0, 'A Enigma trocava cada letra digitada por outra, e a chave mudava todos os dias.'),
          q('Que pista ajudou Turing a descartar combinações da Enigma?', ['As mensagens eram sempre curtas.', 'As mensagens eram escritas a lápis.', 'Muitas mensagens tinham padrões, como começar com a previsão do tempo.', 'Os alemães contavam a chave pelo rádio.'], 2, 'Mensagens com padrões repetidos (como a previsão do tempo) permitiam descartar milhões de combinações de uma vez.'),
        ],
      },
      {
        titulo: 'Ajudando a vencer a Segunda Guerra Mundial',
        paginas: [
          pg(
            'Quebrar a Enigma à mão era lento demais. Então Alan projetou uma máquina enorme, cheia de tambores giratórios, chamada Bombe. Ela testava combinações muito mais rápido do que qualquer pessoa.',
            'A equipe dava nome para cada Bombe. A primeira se chamava Victory, que quer dizer "vitória" em inglês.',
          ),
          pg(
            'Com as Bombes funcionando, os aliados passaram a ler mensagens secretas, inclusive as que mostravam onde estavam os submarinos no oceano Atlântico. Assim, navios com comida e remédios conseguiam desviar do perigo.',
            'Historiadores acreditam que esse trabalho encurtou a guerra em cerca de dois anos e salvou milhões de vidas.',
          ),
          pg(
            'Por muito tempo, ninguém pôde saber disso. O trabalho em Bletchley Park era ultrassecreto, e quem participou prometeu não contar nada, nem para a própria família.',
            'Só décadas depois o mundo descobriu que um matemático tímido, que adorava correr longas distâncias, tinha sido um dos heróis da guerra.',
          ),
        ],
        quiz: [
          q('Como se chamava a máquina que Turing projetou para testar combinações da Enigma?', ['Victory Code.', 'Bombe.', 'Enigma II.', 'Computador de Cambridge.'], 1, 'A Bombe era uma máquina com tambores giratórios. A primeira delas foi apelidada de Victory.'),
          q('Por que o trabalho em Bletchley Park ficou escondido por tanto tempo?', ['Porque ninguém acreditava nele.', 'Porque era ultrassecreto.', 'Porque os papéis se perderam.', 'Porque Turing não gostava de fama.'], 1, 'O trabalho era ultrassecreto: quem participou prometeu não contar nada por décadas.'),
        ],
      },
      {
        titulo: 'Legado e Curiosidades',
        paginas: [
          pgi(
            'narrativas/ilustracao-computador',
            'Um dos primeiros computadores pessoais',
            'Depois da guerra, Alan ajudou a criar alguns dos primeiros computadores de verdade. Em 1950, ele fez outra pergunta famosa: as máquinas podem pensar?',
            'Para responder, inventou o Teste de Turing: se uma pessoa conversa por mensagens com alguém escondido e não consegue saber se é gente ou máquina, a máquina passou no teste. Essa ideia inspira a inteligência artificial até hoje.',
          ),
          pg(
            'Alan também era um ótimo corredor: completou uma maratona em 2 horas e 46 minutos! E gostava de usar a matemática para entender como surgem as pintas e as listras dos animais.',
            'Infelizmente, Alan foi tratado com muita injustiça na sua época e morreu em 1954. Hoje ele é homenageado no mundo todo: seu rosto está na nota de 50 libras do Reino Unido, e o prêmio mais importante da computação se chama Prêmio Turing.',
          ),
        ],
        quiz: [
          q('O que o Teste de Turing tenta descobrir?', ['Se uma máquina consegue conversar como uma pessoa.', 'Se um computador está com vírus.', 'Qual é o computador mais rápido.', 'Se uma mensagem foi codificada.'], 0, 'No Teste de Turing, se a pessoa não consegue saber se conversa com gente ou com máquina, a máquina passou no teste.'),
          q('Qual destas homenagens a Turing existe de verdade?', ['Uma estátua na Lua.', 'O Prêmio Turing, o mais importante da computação.', 'Um feriado mundial.', 'Uma linguagem de programação chamada Alan.'], 1, 'O Prêmio Turing é o prêmio mais importante da computação. O rosto dele também aparece na nota de 50 libras.'),
        ],
      },
    ],
  },
  {
    id: 'steve-jobs',
    titulo: 'Steve Jobs',
    nome: 'Steve Jobs',
    desc: 'O inventor que levou computadores e celulares para o bolso de todo mundo.',
    planeta: 'tecnologia',
    capa: 'narrativas/retrato-steve-jobs',
    capitulos: [
      {
        titulo: 'Uma garagem e uma ideia',
        paginas: [
          pg(
            'Steve Jobs nasceu em 1955, em São Francisco, nos Estados Unidos, e foi adotado por Paul e Clara Jobs. Paul consertava carros e ensinou Steve a caprichar até nas partes que ninguém vê.',
            'Na adolescência, Steve conheceu Steve Wozniak, um gênio da eletrônica. Os dois ficaram amigos e adoravam montar aparelhos.',
          ),
          pg(
            'Em 1976, na garagem da casa dos pais de Jobs, os dois criaram a Apple. Wozniak montava os circuitos, e Jobs pensava em como deixar tudo bonito, fácil e em como vender.',
            'Para conseguir dinheiro, Jobs vendeu sua van e Wozniak vendeu sua calculadora. O primeiro computador deles, o Apple I, era só uma placa: quem comprava tinha que montar a caixa!',
          ),
        ],
        quiz: [
          q('Onde a Apple começou?', ['Em uma universidade.', 'Em uma garagem.', 'Em um laboratório do governo.', 'Em uma fábrica de carros.'], 1, 'A Apple começou em 1976, na garagem da casa dos pais de Steve Jobs.'),
          q('Quem era Steve Wozniak?', ['O professor de Jobs.', 'Um gênio da eletrônica que criou a Apple com Jobs.', 'O primeiro cliente da Apple.', 'O irmão de Jobs.'], 1, 'Wozniak era amigo de Jobs e montava os circuitos dos computadores. Os dois fundaram a Apple juntos.'),
        ],
      },
      {
        titulo: 'Computadores para todo mundo',
        paginas: [
          pg(
            'Naquela época, usar um computador era difícil: era preciso digitar comandos complicados. Jobs queria que qualquer pessoa conseguisse usar um.',
            'Em 1984, a Apple lançou o Macintosh, com mouse e ícones na tela. Bastava apontar e clicar!',
          ),
          pg(
            'Nem tudo deu certo. Em 1985, Jobs foi afastado da empresa que ele mesmo criou. Em vez de desistir, ele fundou outra empresa e investiu na Pixar, um estúdio de animação.',
            'Anos depois, a Pixar lançou Toy Story, o primeiro longa-metragem feito inteirinho no computador.',
          ),
        ],
        quiz: [
          q('Qual foi a grande novidade do Macintosh, em 1984?', ['Ele era à prova d’água.', 'Ele tinha mouse e ícones na tela.', 'Ele fazia ligações.', 'Ele funcionava sem energia.'], 1, 'Com mouse e ícones, bastava apontar e clicar: não era mais preciso decorar comandos.'),
          q('Qual estúdio Jobs ajudou a crescer depois de sair da Apple?', ['Disney.', 'Pixar.', 'Nintendo.', 'Netflix.'], 1, 'Jobs investiu na Pixar, que lançou Toy Story, o primeiro longa feito todo no computador.'),
        ],
      },
      {
        titulo: 'Pense diferente',
        paginas: [
          pg(
            'Em 1997, Jobs voltou para a Apple, que estava em crise. Com sua equipe, lançou computadores coloridos e simples e, depois, o iPod, que guardava mil músicas no bolso.',
            'Em 2007, apresentou o iPhone: telefone, tocador de música e navegador de internet em um só aparelho, com tela sensível ao toque.',
          ),
          pg(
            'Jobs morreu em 2011, mas suas ideias continuam por perto: em quase todo celular, tablet ou notebook existe um pouco do jeito dele de pensar.',
            'Ele dizia que as pessoas loucas o bastante para achar que podem mudar o mundo são as que mudam. E você, o que gostaria de inventar?',
          ),
        ],
        quiz: [
          q('O que o iPhone juntou em um só aparelho, em 2007?', ['Televisão, rádio e geladeira.', 'Telefone, música e internet.', 'Câmera, impressora e calculadora.', 'Videogame, relógio e lanterna.'], 1, 'O iPhone uniu telefone, tocador de música e navegador de internet, com tela sensível ao toque.'),
          q('Em que ano Jobs voltou para a Apple?', ['1976.', '1984.', '1997.', '2011.'], 2, 'Jobs voltou para a Apple em 1997, quando a empresa estava em crise.'),
        ],
      },
    ],
  },
  {
    id: 'grace-hopper',
    titulo: 'Grace Hopper',
    nome: 'Grace Hopper',
    desc: 'A almirante que ensinou os computadores a entender palavras.',
    planeta: 'tecnologia',
    capa: 'narrativas/retrato-grace-hopper',
    novo: true,
    capitulos: [
      {
        titulo: 'A menina que desmontava relógios',
        paginas: [
          pg(
            'Grace Hopper nasceu em Nova York, em 1906. Aos 7 anos, quis entender como um despertador funcionava. Desmontou um… depois outro… até desmontar sete relógios da casa!',
            'A mãe, em vez de brigar, deixou que ela ficasse com um relógio só para estudar.',
          ),
          pg(
            'Grace adorava matemática e virou professora na universidade. Durante a Segunda Guerra Mundial, entrou para a Marinha dos Estados Unidos.',
            'Lá, foi trabalhar com o Mark I, um computador do tamanho de uma sala, com 15 metros de comprimento!',
          ),
        ],
        quiz: [
          q('Quantos relógios Grace desmontou quando era criança?', ['Dois.', 'Cinco.', 'Sete.', 'Dez.'], 2, 'Curiosa, Grace desmontou sete relógios da casa para entender como funcionavam.'),
          q('Como era o computador Mark I?', ['Cabia na palma da mão.', 'Era do tamanho de uma sala.', 'Era feito de papel.', 'Funcionava com água.'], 1, 'O Mark I tinha cerca de 15 metros de comprimento: ocupava uma sala inteira.'),
        ],
      },
      {
        titulo: 'O primeiro bug',
        paginas: [
          pg(
            'Em 1947, um computador chamado Mark II parou de funcionar. A equipe procurou o problema e encontrou… uma mariposa presa dentro da máquina!',
            'Eles colaram o inseto no caderno de anotações com a frase: "primeiro caso real de bug encontrado". Bug quer dizer "inseto" em inglês.',
          ),
          pg(
            'A palavra bug já era usada para falar de defeitos, mas essa história ficou famosa. Até hoje, quando um programa tem erro, dizemos que ele tem um bug.',
            'E consertar o erro virou debug, que quer dizer "tirar o inseto".',
          ),
        ],
        quiz: [
          q('O que a equipe encontrou dentro do Mark II?', ['Uma mariposa.', 'Um rato.', 'Uma moeda.', 'Uma aranha.'], 0, 'Era uma mariposa presa na máquina. Ela foi colada no caderno como o "primeiro bug".'),
          q('O que significa fazer "debug" em um programa?', ['Apagar o programa.', 'Encontrar e consertar erros.', 'Deixar o programa mais rápido.', 'Instalar um jogo.'], 1, 'Debug é o trabalho de encontrar e corrigir os erros (bugs) de um programa.'),
        ],
      },
      {
        titulo: 'Computadores que entendem palavras',
        paginas: [
          pg(
            'Na época de Grace, programar era escrever longas listas de números. Ela pensou: por que não usar palavras parecidas com as que as pessoas usam?',
            'Muita gente disse que era impossível. Grace criou o primeiro compilador, um programa que traduz palavras para a linguagem da máquina.',
          ),
          pg(
            'As ideias dela deram origem ao COBOL, uma linguagem usada até hoje por bancos.',
            'Grace chegou a almirante da Marinha e ganhou o apelido de "Grace Incrível". Ela costumava dizer que a frase mais perigosa é: "sempre fizemos assim".',
          ),
        ],
        quiz: [
          q('O que faz um compilador?', ['Liga o computador.', 'Traduz palavras para a linguagem da máquina.', 'Imprime documentos.', 'Guarda fotos.'], 1, 'O compilador traduz um programa escrito com palavras para a linguagem que a máquina entende.'),
          q('Qual frase Grace Hopper considerava a mais perigosa?', ['"Não sei."', '"Sempre fizemos assim."', '"Vamos tentar."', '"Deu errado."'], 1, 'Para Grace, repetir algo só porque "sempre foi assim" impede as pessoas de inventar coisas melhores.'),
        ],
      },
    ],
  },
  {
    id: 'margaret-hamilton',
    titulo: 'Margaret Hamilton',
    nome: 'Margaret Hamilton',
    desc: 'A programadora que ajudou a humanidade a pousar na Lua.',
    planeta: 'tecnologia',
    capa: 'narrativas/retrato-margaret-hamilton',
    capitulos: [
      {
        titulo: 'Uma programadora curiosa',
        paginas: [
          pg(
            'Margaret Hamilton nasceu em 1936, nos Estados Unidos. Gostava de matemática e de filosofia e queria entender as grandes perguntas do universo.',
            'Depois da faculdade, foi trabalhar com computadores. Na época, quase ninguém sabia o que era programação, e ela aprendeu fazendo.',
          ),
          pg(
            'Em 1965, Margaret entrou no MIT, uma universidade famosa, para liderar a equipe que criaria os programas da nave Apollo.',
            'A missão era gigante: levar pessoas até a Lua e trazê-las de volta em segurança.',
          ),
        ],
        quiz: [
          q('Margaret liderou os programas de qual missão espacial?', ['Apollo.', 'Voyager.', 'Hubble.', 'Sputnik.'], 0, 'No MIT, Margaret liderou a equipe que criou os programas das naves Apollo.'),
          q('Como Margaret aprendeu a programar?', ['Em um curso on-line.', 'Fazendo, porque quase ninguém sabia o que era programação.', 'Lendo o manual do videogame.', 'Com um robô professor.'], 1, 'Na época, programação era novidade: Margaret aprendeu na prática.'),
        ],
      },
      {
        titulo: 'Rumo à Lua',
        paginas: [
          pg(
            'Margaret levava a filha, Lauren, para o laboratório à noite. Um dia, brincando no simulador, Lauren apertou um botão errado e travou o programa.',
            'Margaret pensou: se uma criança errou, um astronauta cansado também poderia errar. Então criou proteções para o programa lidar com erros.',
          ),
          pg(
            'O código da Apollo foi impresso em papel, e a pilha ficou mais alta que a própria Margaret! Existe uma foto famosa dela ao lado dessa pilha.',
            'Ela também inventou o nome "engenharia de software", para mostrar que programar é tão sério quanto construir pontes.',
          ),
        ],
        quiz: [
          q('O que a filha de Margaret fez no simulador?', ['Desligou a energia.', 'Apertou um botão errado e travou o programa.', 'Desenhou na tela.', 'Encontrou um bug.'], 1, 'O erro de Lauren mostrou que o programa precisava se proteger de erros humanos.'),
          q('Que nome Margaret criou para a área em que trabalhava?', ['Engenharia de software.', 'Ciência de foguetes.', 'Robótica.', 'Astronomia digital.'], 0, 'Margaret criou o nome "engenharia de software" para mostrar a seriedade do trabalho de programar.'),
        ],
      },
      {
        titulo: 'O pouso da Apollo 11',
        paginas: [
          pg(
            'Em 20 de julho de 1969, a Apollo 11 se aproximava da Lua. Minutos antes do pouso, alarmes começaram a tocar: o computador estava recebendo tarefas demais.',
            'Graças ao programa de Margaret, o computador deixou de lado as tarefas menos importantes e manteve só as essenciais para o pouso.',
          ),
          pg(
            'Neil Armstrong e Buzz Aldrin pousaram em segurança. Pela primeira vez, seres humanos pisaram na Lua!',
            'Em 2016, Margaret recebeu a Medalha Presidencial da Liberdade, uma das maiores honras dos Estados Unidos.',
          ),
        ],
        quiz: [
          q('O que o computador da Apollo 11 fez quando os alarmes tocaram?', ['Desligou sozinho.', 'Manteve só as tarefas essenciais para o pouso.', 'Voltou para a Terra.', 'Pediu ajuda pelo rádio.'], 1, 'O programa de Margaret sabia escolher as tarefas mais importantes, e o pouso aconteceu em segurança.'),
          q('Quem pisou na Lua na missão Apollo 11?', ['Margaret e Lauren.', 'Neil Armstrong e Buzz Aldrin.', 'Alan Turing e Ada Lovelace.', 'Yuri Gagarin.'], 1, 'Neil Armstrong e Buzz Aldrin foram os primeiros seres humanos a pisar na Lua.'),
        ],
      },
    ],
  },

  /* ======================= Planeta da Mitologia ======================= */
  {
    id: 'dragao-celestial',
    titulo: 'Mitos: O Dragão Celestial e seus Segredos',
    nome: 'O Dragão Celestial',
    desc: 'Descubra os poderes do dragão sábio que traz a chuva nas lendas da China.',
    planeta: 'mitologia',
    capa: 'narrativas/capa-dragao-celestial',
    capitulos: [
      {
        titulo: 'O guardião das nuvens',
        paginas: [
          pg(
            'Nas lendas da China, os dragões não cospem fogo nem são vilões. Eles são seres sábios, que controlam a chuva, os rios e os ventos.',
            'O mais poderoso de todos era o Dragão Celestial, Tianlong, que protegia o palácio dos deuses no céu.',
          ),
          pg(
            'Diz a lenda que o corpo do dragão mistura partes de nove animais: chifres de cervo, olhos de coelho, escamas de carpa, garras de águia…',
            'Por isso, ele pode nadar, voar e andar. Quando dança entre as nuvens, a chuva cai e as plantações crescem.',
          ),
        ],
        quiz: [
          q('O que os dragões das lendas chinesas controlam?', ['O fogo dos vulcões.', 'A chuva, os rios e os ventos.', 'O dia e a noite.', 'Os terremotos.'], 1, 'Nas lendas chinesas, os dragões são sábios e controlam as águas: chuva, rios e ventos.'),
          q('O corpo do dragão mistura partes de quantos animais?', ['Três.', 'Cinco.', 'Nove.', 'Doze.'], 2, 'O dragão chinês mistura partes de nove animais, como cervo, coelho, carpa e águia.'),
        ],
      },
      {
        titulo: 'A pérola da sabedoria',
        paginas: [
          pg(
            'Em muitas pinturas, o dragão aparece perseguindo uma pérola brilhante. Ela representa a sabedoria e a energia da vida.',
            'Conta-se que quem guarda a pérola com bondade traz fartura para o seu povo.',
          ),
          pg(
            'Uma lenda fala de um menino que encontrou uma pérola mágica e a escondeu na boca para protegê-la de ladrões. Sem querer, ele a engoliu e se transformou em um dragão, que fez chover sobre a aldeia seca.',
            'Desde então, o povo agradece ao dragão sempre que a chuva chega.',
          ),
        ],
        quiz: [
          q('O que a pérola perseguida pelo dragão representa?', ['Riqueza e ouro.', 'A sabedoria e a energia da vida.', 'O mar profundo.', 'A Lua cheia.'], 1, 'A pérola é símbolo de sabedoria e da energia da vida.'),
          q('O que aconteceu com o menino que engoliu a pérola?', ['Ficou invisível.', 'Virou um dragão e fez chover.', 'Ganhou asas de pássaro.', 'Dormiu por cem anos.'], 1, 'O menino se transformou em um dragão e trouxe chuva para a aldeia seca.'),
        ],
      },
      {
        titulo: 'O dragão nas festas',
        paginas: [
          pg(
            'No Ano-Novo Chinês, equipes de dançarinos carregam um dragão gigante de pano em varetas, fazendo-o serpentear pelas ruas.',
            'Segundo a tradição, quanto maior o dragão, mais sorte ele traz. Alguns têm mais de 100 metros!',
          ),
          pg(
            'Há também o Festival do Barco-Dragão, com corridas de barcos compridos decorados com cabeças de dragão.',
            'Os dragões continuam vivos na cultura chinesa como símbolo de força, sorte e proteção.',
          ),
        ],
        quiz: [
          q('Em qual festa acontece a dança do dragão gigante?', ['Carnaval.', 'Ano-Novo Chinês.', 'Festa Junina.', 'Halloween.'], 1, 'No Ano-Novo Chinês, dançarinos fazem um dragão de pano serpentear pelas ruas.'),
          q('O dragão é símbolo de quê na cultura chinesa?', ['Medo e perigo.', 'Força, sorte e proteção.', 'Tristeza.', 'Preguiça.'], 1, 'Na China, o dragão representa força, sorte e proteção.'),
        ],
      },
    ],
  },
  {
    id: 'folclore-brasileiro',
    titulo: 'Mitos e lendas do Folclore Brasileiro',
    nome: 'Folclore Brasileiro',
    desc: 'Mula sem Cabeça, Curupira, Saci e Iara: lendas que atravessam o Brasil.',
    planeta: 'mitologia',
    capa: 'narrativas/capa-folclore-brasileiro',
    capitulos: [
      {
        titulo: 'A Mula sem Cabeça',
        paginas: [
          pg(
            'Em noites escuras, dizem que pelos campos do interior galopa uma mula com fogo no lugar da cabeça. Seus cascos soltam faíscas, e o relincho assusta quem ouve.',
            'É a Mula sem Cabeça, uma das lendas mais famosas do Brasil.',
          ),
          pg(
            'Os mais velhos contam que, ao ouvi-la, é melhor ficar quietinho e esconder tudo o que brilha, para ela não perceber você.',
            'Lendas como essa eram contadas ao redor da fogueira e passavam de avós para netos.',
          ),
        ],
        quiz: [
          q('O que a Mula sem Cabeça tem no lugar da cabeça?', ['Uma coroa.', 'Fogo.', 'Uma lanterna.', 'Nada, ela é invisível.'], 1, 'A lenda conta que a mula tem fogo no lugar da cabeça e solta faíscas pelos cascos.'),
          q('Como as lendas do folclore chegaram até nós?', ['Pela televisão.', 'Contadas de geração em geração.', 'Em livros de ciências.', 'Por cartas oficiais.'], 1, 'As lendas eram contadas ao redor da fogueira e passavam de avós para netos.'),
        ],
      },
      {
        titulo: 'O Curupira e o Saci',
        paginas: [
          pg(
            'O Curupira é o protetor das florestas. Tem cabelos vermelhos como fogo e os pés virados para trás!',
            'Quem entra na mata para caçar ou derrubar árvores sem necessidade segue as pegadas dele… e acaba indo para o lado errado, perdido.',
          ),
          pg(
            'Já o Saci-Pererê é um menino de uma perna só, com gorro vermelho e cachimbo. Adora pregar peças: esconde objetos, dá nós na crina dos cavalos e azeda o leite.',
            'Dizem que quem conseguir pegar o gorro do Saci ganha um desejo.',
          ),
        ],
        quiz: [
          q('Por que as pegadas do Curupira enganam os caçadores?', ['Porque ele voa.', 'Porque os pés dele são virados para trás.', 'Porque ele apaga as pegadas.', 'Porque ele anda na água.'], 1, 'Com os pés virados para trás, as pegadas apontam para o lado contrário de onde ele foi.'),
          q('O que ganha quem pega o gorro do Saci?', ['Um desejo.', 'Uma perna a mais.', 'Um cavalo.', 'Um cachimbo.'], 0, 'A lenda diz que quem pegar o gorro vermelho do Saci ganha um desejo.'),
        ],
      },
      {
        titulo: 'A Iara e o Boto',
        paginas: [
          pg(
            'Nos rios da Amazônia vive a Iara, metade mulher, metade peixe. Seu canto é tão bonito que os pescadores esquecem o caminho de casa.',
            'A lenda lembra que os rios são lindos, mas precisam de respeito e cuidado.',
          ),
          pg(
            'Nas festas da Amazônia, conta-se que o boto-cor-de-rosa vira um moço elegante, de chapéu branco, e vai dançar.',
            'As lendas do nosso folclore misturam histórias indígenas, africanas e europeias e mostram como o Brasil é diverso.',
          ),
        ],
        quiz: [
          q('Onde vive a Iara?', ['Nas montanhas.', 'Nos rios da Amazônia.', 'No deserto.', 'Nas cavernas do Sul.'], 1, 'A Iara vive nos rios da Amazônia e encanta os pescadores com seu canto.'),
          q('As lendas do folclore brasileiro misturam histórias de quais povos?', ['Só europeus.', 'Indígenas, africanos e europeus.', 'Só indígenas.', 'Gregos e romanos.'], 1, 'O folclore brasileiro mistura tradições indígenas, africanas e europeias.'),
        ],
      },
    ],
  },
  {
    id: 'deuses-chineses',
    titulo: 'Os Deuses da Mitologia Chinesa',
    nome: 'Deuses da Mitologia Chinesa',
    desc: 'Pangu, Nüwa e a fênix: como os chineses antigos explicavam o mundo.',
    planeta: 'mitologia',
    capa: 'narrativas/capa-deuses-chineses',
    capitulos: [
      {
        titulo: 'Pangu e o ovo do universo',
        paginas: [
          pg(
            'No começo, segundo um antigo mito chinês, tudo era escuridão dentro de um ovo gigante. Lá dentro dormia Pangu, um gigante com chifres.',
            'Depois de 18 mil anos, ele acordou e quebrou o ovo com um machado. A parte leve subiu e virou o céu; a parte pesada desceu e virou a terra.',
          ),
          pg(
            'Pangu ficou entre o céu e a terra, empurrando um para longe do outro e crescendo um pouco a cada dia.',
            'Quando ele morreu, seu corpo virou o mundo: o sopro virou o vento, a voz virou o trovão, e os olhos viraram o Sol e a Lua.',
          ),
        ],
        quiz: [
          q('Onde Pangu dormia no começo de tudo?', ['Em uma caverna.', 'Dentro de um ovo gigante.', 'No fundo do mar.', 'Em uma nuvem.'], 1, 'O mito conta que tudo era escuridão dentro de um ovo gigante, onde Pangu dormia.'),
          q('No que se transformaram os olhos de Pangu?', ['Nas estrelas.', 'No Sol e na Lua.', 'Nos rios.', 'Nas montanhas.'], 1, 'Quando Pangu morreu, seus olhos viraram o Sol e a Lua.'),
        ],
      },
      {
        titulo: 'Nüwa, a criadora',
        paginas: [
          pg(
            'A deusa Nüwa andava pelo mundo novo e se sentia sozinha. Então pegou barro amarelo da margem de um rio e moldou pequenas figuras.',
            'Ao tocar o chão, as figuras ganharam vida: eram os primeiros seres humanos!',
          ),
          pg(
            'Certa vez, o céu rachou e caíram fogo e água sobre a terra. Nüwa derreteu pedras de cinco cores e consertou o céu.',
            'Dizem que é por isso que o pôr do sol às vezes fica tão colorido.',
          ),
        ],
        quiz: [
          q('Do que Nüwa fez os primeiros seres humanos?', ['De madeira.', 'De barro.', 'De pedra.', 'De nuvens.'], 1, 'Nüwa moldou figuras com barro amarelo, que ganharam vida.'),
          q('Como Nüwa consertou o céu rachado?', ['Com pedras de cinco cores.', 'Com fios de seda.', 'Com a ajuda de Pangu.', 'Com gelo.'], 0, 'Ela derreteu pedras de cinco cores para fechar a rachadura do céu.'),
        ],
      },
      {
        titulo: 'A fênix Fenghuang',
        paginas: [
          pg(
            'A Fenghuang é uma ave mágica com penas de cinco cores. Ela só aparece em tempos de paz e harmonia.',
            'Seu canto é tão bonito que todos os pássaros se reúnem para ouvir.',
          ),
          pg(
            'Na China antiga, a fênix aparecia em roupas de imperatrizes e em casamentos, ao lado do dragão, como sinal de equilíbrio.',
            'Para os chineses, ela lembra que coisas boas acontecem quando as pessoas vivem em harmonia.',
          ),
        ],
        quiz: [
          q('Quando a fênix Fenghuang aparece?', ['Em tempos de guerra.', 'Em tempos de paz e harmonia.', 'Só à noite.', 'Quando chove.'], 1, 'A Fenghuang só aparece quando há paz e harmonia.'),
          q('Ao lado de qual ser a fênix aparece como sinal de equilíbrio?', ['Do tigre.', 'Do dragão.', 'Da tartaruga.', 'Do coelho.'], 1, 'Fênix e dragão juntos simbolizam equilíbrio, por isso aparecem em casamentos.'),
        ],
      },
    ],
  },
  {
    id: 'coelho-da-lua',
    titulo: 'Mito de Tsukimi e a Lenda do Coelho da Lua',
    nome: 'O Coelho da Lua',
    desc: 'Por que existe um coelho na Lua? Uma lenda japonesa sobre bondade.',
    planeta: 'mitologia',
    capa: 'narrativas/capa-coelho-da-lua',
    capitulos: [
      {
        titulo: 'Três amigos e um viajante',
        paginas: [
          pg(
            'Há muito tempo, um macaco, uma raposa e um coelho viviam juntos na floresta. Os três queriam praticar boas ações.',
            'Um dia, apareceu um velho viajante, fraco de fome. O macaco subiu nas árvores e trouxe frutas. A raposa foi ao rio e trouxe um peixe.',
          ),
          pg(
            'O coelho só sabia colher capim, que o viajante não podia comer. Triste, pediu aos amigos que acendessem uma fogueira.',
            'E então pulou no fogo, oferecendo a si mesmo como alimento!',
          ),
        ],
        quiz: [
          q('O que o macaco trouxe para o viajante?', ['Capim.', 'Um peixe.', 'Frutas.', 'Arroz.'], 2, 'O macaco subiu nas árvores e trouxe frutas.'),
          q('O que o coelho fez para ajudar o viajante?', ['Correu para buscar ajuda.', 'Pulou na fogueira, oferecendo a si mesmo.', 'Cantou uma música.', 'Cavou um buraco.'], 1, 'Sem ter o que oferecer, o coelho pulou na fogueira: um gesto de enorme generosidade.'),
        ],
      },
      {
        titulo: 'O coelho na Lua',
        paginas: [
          pg(
            'Mas o coelho não se queimou. O velho viajante era, na verdade, um deus disfarçado, que queria testar a bondade dos animais.',
            'Emocionado, o deus levou o coelho para viver na Lua, para que todos lembrassem do seu gesto.',
          ),
          pg(
            'Olhe para a Lua cheia: as manchas escuras parecem mesmo um coelho!',
            'No Japão, dizem que ele está lá em cima socando arroz para fazer mochi, um bolinho doce.',
          ),
        ],
        quiz: [
          q('Quem era o velho viajante?', ['Um caçador.', 'Um deus disfarçado.', 'O avô do coelho.', 'Um rei.'], 1, 'O viajante era um deus disfarçado que queria testar a bondade dos animais.'),
          q('Segundo os japoneses, o que o coelho faz na Lua?', ['Dorme.', 'Soca arroz para fazer mochi.', 'Conta estrelas.', 'Pinta a Lua.'], 1, 'No Japão, dizem que o coelho soca arroz para fazer mochi, um bolinho doce.'),
        ],
      },
      {
        titulo: 'A festa de Tsukimi',
        paginas: [
          pg(
            'Tsukimi quer dizer "olhar a Lua". No outono, famílias japonesas se reúnem para admirar a Lua cheia mais bonita do ano.',
            'Elas enfeitam a casa com capim-dos-pampas e oferecem bolinhos redondos chamados tsukimi dango.',
          ),
          pg(
            'É uma festa para agradecer a colheita e passar tempo juntos.',
            'Na próxima Lua cheia, procure o coelho… e pense em uma boa ação que você pode fazer!',
          ),
        ],
        quiz: [
          q('O que significa "Tsukimi"?', ['Comer arroz.', 'Olhar a Lua.', 'Coelho mágico.', 'Festa da colheita.'], 1, 'Tsukimi quer dizer "olhar a Lua": as famílias admiram a Lua cheia do outono.'),
          q('Como se chamam os bolinhos oferecidos na festa de Tsukimi?', ['Tsukimi dango.', 'Sushi.', 'Pão de queijo.', 'Bolo da lua.'], 0, 'Os tsukimi dango são bolinhos redondos, como a Lua cheia.'),
        ],
      },
    ],
  },
  {
    id: 'raposa-nove-caudas',
    titulo: 'Mitos: A Raposa das Nove Caudas',
    nome: 'A Raposa das Nove Caudas',
    desc: 'A raposa mágica que fica mais sábia a cada cauda que ganha.',
    planeta: 'mitologia',
    capa: 'narrativas/capa-raposa-nove-caudas',
    capitulos: [
      {
        titulo: 'A kitsune',
        paginas: [
          pg(
            'Nas lendas do Japão, da China e da Coreia, existem raposas mágicas. No Japão, elas se chamam kitsune.',
            'Quanto mais velha e sábia a raposa, mais caudas ela tem. Ao completar mil anos, ganha a nona cauda e pelos dourados ou brancos.',
          ),
          pg(
            'Algumas kitsune são mensageiras de Inari, a divindade do arroz e da fartura.',
            'Por isso, em templos japoneses há estátuas de raposas, muitas vezes com uma chave ou uma joia na boca.',
          ),
        ],
        quiz: [
          q('Como uma kitsune ganha mais caudas?', ['Comendo arroz.', 'Ficando mais velha e mais sábia.', 'Vencendo batalhas.', 'Dormindo muito.'], 1, 'Quanto mais velha e sábia, mais caudas a raposa tem. Com mil anos, ganha a nona.'),
          q('Inari, a quem as raposas servem, é a divindade de quê?', ['Do mar.', 'Do arroz e da fartura.', 'Da guerra.', 'Do fogo.'], 1, 'Inari é a divindade do arroz e da fartura; as kitsune são suas mensageiras.'),
        ],
      },
      {
        titulo: 'Mestras dos disfarces',
        paginas: [
          pg(
            'As kitsune podem se transformar em pessoas, em árvores e até em uma segunda Lua no céu!',
            'Mas sempre há um detalhe que as entrega: uma sombra com rabo ou um reflexo de raposa na água.',
          ),
          pg(
            'Algumas são brincalhonas e pregam peças em quem é ganancioso. Outras ajudam famílias e protegem crianças.',
            'As lendas ensinam que a esperteza pode ser usada para o bem ou para o mal: a escolha é de cada um.',
          ),
        ],
        quiz: [
          q('O que pode entregar o disfarce de uma kitsune?', ['O cheiro de flores.', 'Uma sombra com rabo ou um reflexo de raposa.', 'Uma voz muito grossa.', 'Os sapatos.'], 1, 'Mesmo disfarçada, a sombra ou o reflexo na água podem mostrar a raposa.'),
          q('Que lição as lendas das kitsune ensinam?', ['Que raposas são sempre más.', 'Que a esperteza pode ser usada para o bem ou para o mal.', 'Que não se deve olhar para a Lua.', 'Que é preciso ter nove caudas para ser feliz.'], 1, 'As kitsune mostram que a esperteza é uma ferramenta: o importante é como usamos.'),
        ],
      },
      {
        titulo: 'A joia-estrela',
        paginas: [
          pg(
            'Muitas kitsune guardam uma pérola brilhante chamada hoshi no tama, a joia-estrela. Nela fica parte de sua magia.',
            'Quem encontra a pérola pode pedir à raposa um favor em troca de devolvê-la.',
          ),
          pg(
            'Hoje, a raposa de nove caudas aparece em desenhos, jogos e livros pelo mundo todo.',
            'Ela continua encantando porque mistura mistério, inteligência e magia.',
          ),
        ],
        quiz: [
          q('O que é a hoshi no tama?', ['Uma espada.', 'Uma pérola mágica, a joia-estrela.', 'Um templo.', 'Um tipo de arroz.'], 1, 'A hoshi no tama é a pérola em que a kitsune guarda parte da sua magia.'),
          q('Onde a raposa de nove caudas aparece hoje?', ['Só em museus.', 'Em desenhos, jogos e livros pelo mundo.', 'Em lugar nenhum.', 'Só no Japão.'], 1, 'A raposa de nove caudas virou personagem de desenhos, jogos e livros no mundo todo.'),
        ],
      },
    ],
  },

  /* ======================= Planeta da Fantasia ======================= */
  {
    id: 'festival-da-lua',
    titulo: 'Chang’e e o Festival da Lua',
    nome: 'Chang’e e o Festival da Lua',
    desc: 'A lenda da dama da Lua e da festa das lanternas que reúne as famílias.',
    planeta: 'fantasia',
    capa: 'narrativas/capa-festival-da-lua',
    novo: true,
    capitulos: [
      {
        titulo: 'Os dez sóis',
        paginas: [
          pg(
            'Conta uma lenda chinesa que, antigamente, existiam dez sóis no céu. A terra ficou tão quente que os rios secaram e as plantações morreram.',
            'O arqueiro Hou Yi subiu na montanha mais alta e derrubou nove sóis com suas flechas, deixando só um para iluminar o mundo.',
          ),
          pg(
            'Como recompensa, Hou Yi recebeu um elixir mágico. Quem o bebesse viveria para sempre. Ele entregou o elixir para a esposa, Chang’e, guardar.',
            'Mas um aprendiz ambicioso descobriu o segredo e tentou roubar o elixir.',
          ),
        ],
        quiz: [
          q('Quantos sóis havia no céu no começo da lenda?', ['Dois.', 'Cinco.', 'Dez.', 'Cem.'], 2, 'Eram dez sóis, e o calor estava secando a terra.'),
          q('O que Hou Yi fez com os sóis?', ['Apagou todos.', 'Derrubou nove com flechas.', 'Escondeu-os no mar.', 'Pintou-os de azul.'], 1, 'Hou Yi derrubou nove sóis e deixou apenas um para iluminar o mundo.'),
        ],
      },
      {
        titulo: 'A dama da Lua',
        paginas: [
          pg(
            'Para impedir o roubo, Chang’e bebeu o elixir. Seu corpo ficou leve, leve… e ela flutuou até a Lua, onde vive até hoje, ao lado de um coelho de jade.',
            'Com saudade, Hou Yi colocou na janela as frutas e os doces preferidos dela.',
          ),
          pg(
            'Assim nasceu o Festival do Meio do Outono: famílias se reúnem sob a Lua cheia, acendem lanternas e comem bolos da lua, redondos como ela.',
            'É uma festa sobre saudade, reencontro e união.',
          ),
        ],
        quiz: [
          q('Por que Chang’e bebeu o elixir?', ['Para ficar mais forte.', 'Para impedir que ele fosse roubado.', 'Porque estava com sede.', 'Para visitar o Sol.'], 1, 'Chang’e bebeu o elixir para que o aprendiz ambicioso não o roubasse.'),
          q('O que as famílias comem no Festival do Meio do Outono?', ['Pipoca.', 'Bolos da lua.', 'Sopa de peixe.', 'Pão de mel.'], 1, 'Os bolos da lua são redondos como a Lua cheia e simbolizam a união da família.'),
        ],
      },
    ],
  },
]

export const NARRATIVA = Object.fromEntries(NARRATIVAS.map((n) => [n.id, n])) as Record<string, Narrativa>
export const PLANETA = Object.fromEntries(PLANETAS.map((p) => [p.id, p])) as Record<string, Planeta>
export const GALAXIA = Object.fromEntries(GALAXIAS.map((g) => [g.id, g])) as Record<string, Galaxia>

/* ------------------------------------------------------------------ estado */
/** progresso de uma narrativa: capítulos concluídos em sequência e o capítulo atual lido (quiz pendente) */
export type EstNarr = { feitos: number; lidoPendente?: boolean; aval?: 'gostei' | 'nao'; releituras?: number }
export type ModNarr = { n: Record<string, EstNarr>; fonte: number }

/** estado do exemplo (o mesmo dos prints do Figma) */
export const ESTADO_INICIAL: ModNarr = {
  n: {
    'ada-lovelace': { feitos: 3 },
    'alan-turing': { feitos: 1 },
    'dragao-celestial': { feitos: 1 },
    'raposa-nove-caudas': { feitos: 3 },
  },
  fonte: 18,
}

export const TAMANHOS_FONTE = [16, 18, 20, 22]
/** % mínimo de acertos no quiz do capítulo para liberar o próximo */
export const MINIMO_QUIZ = 0.5
/** pontos do quiz do capítulo: regra única da plataforma (10 por acerto, +10 se acertar todas) */
export { PONTOS_ACERTO } from '../../nucleo/regras'

export type Status = 'nao-iniciado' | 'andamento' | 'concluido' | 'novo'
export const ROTULO_STATUS: Record<Status, string> = { 'nao-iniciado': 'Não iniciado', andamento: 'Em andamento', concluido: 'Concluído', novo: 'Novo' }

export const estDe = (m: ModNarr, id: string): EstNarr => m.n[id] ?? { feitos: 0 }

export function statusDe(n: Narrativa, e: EstNarr): Status {
  if (e.feitos >= n.capitulos.length) return 'concluido'
  if (e.feitos > 0 || e.lidoPendente) return 'andamento'
  return n.novo ? 'novo' : 'nao-iniciado'
}

/** % de progresso: páginas + quiz de cada capítulo concluído ÷ total (páginas lidas do capítulo atual contam) */
export function progressoDe(n: Narrativa, e: EstNarr) {
  const total = n.capitulos.reduce((s, c) => s + c.paginas.length + 1, 0)
  let feito = n.capitulos.slice(0, e.feitos).reduce((s, c) => s + c.paginas.length + 1, 0)
  if (e.lidoPendente && e.feitos < n.capitulos.length) feito += n.capitulos[e.feitos].paginas.length
  return Math.round((feito / total) * 100)
}

/** progresso médio das narrativas de um planeta (null = planeta sem narrativas ainda) */
export function progressoPlaneta(m: ModNarr, planeta: string): number | null {
  const ns = NARRATIVAS.filter((n) => n.planeta === planeta)
  if (!ns.length) return null
  return Math.round(ns.reduce((s, n) => s + progressoDe(n, estDe(m, n.id)), 0) / ns.length)
}

/** busca sem acento e sem diferença de maiúsculas */
export const normalizar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
