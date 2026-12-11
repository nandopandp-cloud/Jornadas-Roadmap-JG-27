// "Cérebro" simulado do Edu: um roteador por palavras-chave que conhece a plataforma (pontos, elo, liga,
// ofensiva, atividades, poderes, cada área) e explica conteúdos com tom amigável para 10–12 anos.
// Com uma questão aberta, dá dicas sem entregar a resposta.
import { TIPOS_ATIVIDADE, type Conta } from '../../nucleo/dados'
import { eloAtual } from '../galaxia/regras'
import { PODERES, qtdPoderes } from '../poderes/dados'
import { ATALHOS_FIXOS, type Atalho, type Espera, type Msg } from './dados'

export type Resposta = { texto: string; atalhos?: Atalho[]; sugestoes?: string[]; topico?: string; espera?: Espera; titulo?: string }
export type Questao = { texto: string; enunciado: string }
export type Contexto = { c: Conta; questao?: Questao | null; historico: Msg[] }

export const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
const n = (v: number) => v.toLocaleString('pt-BR')

/* ------------------------------------------------------------ conteúdos */
type Exercicio = Espera & { pergunta: string }
type Topico = {
  id: string
  titulo: string
  re: RegExp
  explica: string
  espera?: Espera
  resumo: string
  exemplo: string
  exercicio?: Exercicio
  /** dica socrática quando a questão aberta é deste assunto (nunca dá a resposta) */
  socratico?: string
  atalhos?: Atalho[]
}

const TOPICOS: Topico[] = [
  {
    id: 'divisao-virgula',
    titulo: 'Ajuda com divisão com vírgula',
    re: /divis\w*.{0,30}virgula|virgula.{0,30}divi|dividir .{0,15}\d+,\d/,
    explica:
      'Claro que ajudo, explorador! 🚀 Divisão com vírgula assusta no começo, mas tem um truque: a gente empurra a vírgula pra transformar em conta normal.\n\nBora com um exemplo fácil: **6,4 ÷ 2**. Esquece a vírgula por um instante e divide **64 ÷ 2 = 32**. Agora é só devolver a vírgula pro mesmo lugar: 3,2. Pronto!\n\nAntes de eu te dar os exercícios, me conta: no **8,6 ÷ 2**, quanto dá se você tirar a vírgula e **dividir 86 por 2**? Tenta aí que eu confiro com você.',
    espera: {
      certo: '4[,.]3|\\b43\\b',
      resposta: '4,3',
      acerto: 'Isso mesmo! 🌟 **86 ÷ 2 = 43**, e a vírgula volta pro mesmo lugar: **4,3**. Você pegou o jeito rapidinho!',
      erro: 'Quase! Faz assim: tira a vírgula e divide **86 ÷ 2**. Quanto dá? Depois é só colocar a vírgula de volta antes do último número. Tenta de novo! 😉',
    },
    resumo: '**Resumo: divisão com vírgula** 📌\n• Tire a vírgula e faça a conta normal.\n• Devolva a vírgula para o mesmo lugar no resultado.\n• Exemplo: 6,4 ÷ 2 → 64 ÷ 2 = 32 → **3,2**.',
    exemplo: 'Imagina que um lanche custa **R$ 7,50** e você vai dividir com um amigo 🥪. **750 ÷ 2 = 375**, devolve a vírgula: **R$ 3,75** para cada um!',
    exercicio: {
      pergunta: 'Bora treinar! 💪\n\n1. **9,6 ÷ 3**\n2. **12,8 ÷ 4**\n3. **7,5 ÷ 5**\n\nComeça pela primeira: quanto dá **9,6 ÷ 3**?',
      certo: '3[,.]2',
      resposta: '3,2',
      acerto: 'Mandou bem! 🎯 **96 ÷ 3 = 32**, com a vírgula de volta: **3,2**. Agora faz a 2 e a 3 no caderno e me conta o que deu!',
      erro: 'Quase lá! Tira a vírgula: **96 ÷ 3**. Quanto dá? Depois devolve a vírgula. Tenta de novo! 😉',
    },
  },
  {
    id: 'fracoes',
    titulo: 'Ajuda com frações',
    re: /fra[cç](ao|oes|ão|ões)|numerador|denominador/,
    explica:
      'Fração é um jeito de mostrar **partes de um inteiro** 🍕. Pensa numa pizza cortada em **8 pedaços iguais**. Se você come **3**, comeu **3/8** da pizza.\n\n• O número de baixo (**denominador**) diz em quantas partes o inteiro foi dividido.\n• O de cima (**numerador**) diz quantas partes você pegou.\n\nMe conta: se uma barra de chocolate tem 4 pedaços e você come 1, que fração você comeu?',
    espera: {
      certo: '1\\s*/\\s*4|um quarto|1 quarto',
      resposta: '1/4',
      acerto: 'Exatamente! **1/4** (um quarto) 🍫. O 4 é o total de pedaços e o 1 é o que você comeu. Você já entendeu a ideia de fração!',
      erro: 'Quase! A barra tem **4** pedaços (vai embaixo) e você comeu **1** (vai em cima). Como fica a fração? 😉',
    },
    resumo: '**Resumo: frações** 📌\n• Fração = partes de um inteiro.\n• Denominador (embaixo) = em quantas partes dividi.\n• Numerador (em cima) = quantas partes peguei.\n• Mesmo denominador: soma os de cima e mantém o de baixo (2/8 + 3/8 = **5/8**).',
    exemplo: 'Uma caixa tem **12 ovos** e você usou **3** pro bolo 🥚. Você usou **3/12** dos ovos, que é o mesmo que **1/4**, porque 3 cabe 4 vezes em 12!',
    exercicio: {
      pergunta: 'Desafio rápido 🧠: Lia dividiu uma pizza em **8 pedaços**. Ela comeu **2** e o irmão comeu **3**. Que fração da pizza os dois comeram juntos?',
      certo: '5\\s*/\\s*8|cinco oitavos',
      resposta: '5/8',
      acerto: 'Acertou! 🍕 **2/8 + 3/8 = 5/8**. Como o denominador é igual, é só somar os de cima.',
      erro: 'Hmm, quase! A pizza continua com **8 pedaços** (embaixo). Quantos pedaços os dois comeram juntos (em cima)?',
    },
    socratico: 'Bora pensar juntos, sem eu te entregar a resposta 😉\n\nPrimeiro: em **quantas partes iguais** o inteiro foi dividido? Esse número vai embaixo.\n\nDepois: **quantas partes** a questão está considerando? Esse vai em cima.\n\nCom esses dois números na mão, qual alternativa combina?',
  },
  {
    id: 'decimais',
    titulo: 'Números decimais',
    re: /decima|numeros? com virgula|virgula/,
    explica:
      'Números decimais são os que têm **vírgula** 💰. Você usa eles toda hora com dinheiro: **R$ 2,50** são 2 reais inteiros e mais 50 centavos.\n\n• O que vem **antes** da vírgula é a parte inteira.\n• O que vem **depois** são pedaços menores que 1.\n• **0,5** é o mesmo que **metade** (5/10).\n\nPergunta pra você: qual é maior, **0,5** ou **0,25**?',
    espera: {
      certo: '0[,.]5(?!\\d)|0[,.]50|o primeiro|primeiro',
      resposta: '0,5',
      acerto: 'Isso! 🎉 **0,5** é maior. Pensa em dinheiro: **R$ 0,50** compra mais bala que **R$ 0,25**. Não é o número de algarismos que manda, é o valor!',
      erro: 'Cuidado com a pegadinha! 😉 Pensa em dinheiro: **R$ 0,50** ou **R$ 0,25**, qual compra mais bala?',
    },
    resumo: '**Resumo: números decimais** 📌\n• A vírgula separa a parte inteira das partes menores.\n• 0,1 = um décimo · 0,01 = um centésimo.\n• Para comparar, iguale as casas: 0,5 = **0,50** > 0,25.',
    exemplo: 'Na corrida da escola, Ana fez **12,4 segundos** e Beto **12,38** ⏱️. Iguala as casas: 12,40 e 12,38. Quem foi mais rápido? O Beto, por 2 centésimos!',
    exercicio: {
      pergunta: 'Treino rápido ✏️: coloque em ordem do menor para o maior: **0,7 · 0,07 · 0,77**. Qual é o **menor**?',
      certo: '0[,.]07',
      resposta: '0,07',
      acerto: 'Perfeito! 🌟 **0,07 < 0,7 < 0,77**. Igualando as casas: 0,07 · 0,70 · 0,77.',
      erro: 'Quase! Iguala as casas: **0,07 · 0,70 · 0,77**. Agora fica fácil ver o menor, né?',
    },
  },
  {
    id: 'porcentagem',
    titulo: 'Porcentagem',
    re: /porcent|%/,
    explica: '**Porcentagem** quer dizer "**por cem**" 💯. **50%** é 50 de cada 100, ou seja, **metade**. **25%** é um quarto, **10%** é um décimo.\n\nTruque: para achar **10%** de um número, é só "andar" a vírgula uma casa pra esquerda. 10% de 80 = **8**.\n\nE aí, quanto é **10% de 50**?',
    espera: { certo: '\\b5\\b|cinco', resposta: '5', acerto: 'Certinho! ✅ 10% de 50 = **5**. Agora você já consegue achar 20% (é só dobrar: 10).', erro: 'Quase! Anda a vírgula de 50,0 uma casa pra esquerda. Que número sobra? 😉' },
    resumo: '**Resumo: porcentagem** 📌\n• % = "por cem".\n• 50% = metade · 25% = um quarto · 10% = um décimo.\n• 10% de um número: divida por 10.',
    exemplo: 'Uma camiseta de **R$ 40** está com **25% de desconto** 👕. 25% é um quarto: 40 ÷ 4 = **R$ 10** de desconto. Você paga **R$ 30**!',
  },
  {
    id: 'multiplicacao',
    titulo: 'Tabuada e multiplicação',
    re: /tabuada|multiplica/,
    explica: '**Multiplicar** é somar o mesmo número várias vezes ✖️. **4 × 3** é o mesmo que **3 + 3 + 3 + 3 = 12**.\n\nTruque da tabuada do 9: **9 × 6**? Pensa em **10 × 6 = 60** e tira um 6: **54**!\n\nTenta você: quanto é **9 × 7**?',
    espera: { certo: '\\b63\\b|sessenta e tres', resposta: '63', acerto: 'Boa! 🎯 **10 × 7 = 70**, menos 7 = **63**. Esse truque funciona pra toda a tabuada do 9!', erro: 'Quase! Faz **10 × 7 = 70** e tira um 7. Quanto fica?' },
    resumo: '**Resumo: multiplicação** 📌\n• Multiplicar = somar parcelas iguais.\n• A ordem não muda o resultado (3 × 4 = 4 × 3).\n• Truque do 9: faça ×10 e tire uma vez o número.',
    exemplo: 'Uma caixa tem **6 lápis** e você comprou **5 caixas** ✏️. São **5 × 6 = 30 lápis**!',
  },
  {
    id: 'ecossistemas',
    titulo: 'Ecossistemas',
    re: /ecossistema|biodiversidade|cadeia alimentar|teia alimentar|produtor|consumidor|decompositor/,
    explica:
      'Um **ecossistema** é um lugar onde **seres vivos** (plantas, animais, fungos…) e **coisas não vivas** (água, solo, luz, ar) convivem e dependem uns dos outros 🌳.\n\nA energia passa de um ser vivo para outro pela **cadeia alimentar**:\n• **Produtores**: as plantas, que fazem o próprio alimento com a luz do Sol.\n• **Consumidores**: os animais, que comem plantas ou outros animais.\n• **Decompositores**: fungos e bactérias, que "reciclam" o que morreu.\n\nMe diz: na cadeia **capim → gafanhoto → sapo**, quem é o produtor?',
    espera: { certo: 'capim', resposta: 'capim', acerto: 'Isso aí! 🌱 O **capim** é o produtor porque faz o próprio alimento pela fotossíntese. O gafanhoto e o sapo são consumidores.', erro: 'Hmm, pensa: quem nessa cadeia **não come ninguém** e faz o próprio alimento com a luz do Sol? 🌞' },
    resumo: '**Resumo: ecossistemas** 📌\n• Ecossistema = seres vivos + ambiente (água, solo, luz).\n• Produtores → consumidores → decompositores.\n• Se um ser vivo some, a cadeia toda sente. Por isso a **biodiversidade** é tão importante!',
    exemplo: 'Pensa numa **lagoa** 🐸: as algas são produtoras, os girinos comem as algas, os peixes comem os girinos e as garças comem os peixes. Quando algo morre, as bactérias decompõem e devolvem nutrientes para a água!',
    exercicio: {
      pergunta: 'Desafio 🧠: numa floresta, os **sapos** começaram a sumir. O que você acha que acontece com a quantidade de **gafanhotos**: aumenta ou diminui?',
      certo: 'aumenta|aumentar|mais gafanhoto|cresce',
      resposta: 'aumenta',
      acerto: 'Exatamente! 🦗 Sem os sapos para comê-los, os gafanhotos **aumentam** e podem acabar com o capim. É assim que um desequilíbrio se espalha no ecossistema.',
      erro: 'Pensa assim: quem come os gafanhotos? Se esse predador some, sobram mais ou menos gafanhotos? 🤔',
    },
    socratico: 'Vamos por partes, sem eu te dar a resposta 😉\n\n• Quem nessa situação **faz o próprio alimento**?\n• Quem **come** quem?\n• Se um desses seres sumisse, **quem sentiria primeiro**?\n\nDesenha a cadeia com setinhas no caderno. Qual alternativa combina com o seu desenho?',
    atalhos: [{ rot: 'Planetas: Ciências', mod: 'planetas' }],
  },
  {
    id: 'ciclo-agua',
    titulo: 'Ciclo da água',
    re: /ciclo da agua|evapora|condensa|precipita/,
    explica: 'O **ciclo da água** é a viagem sem fim que a água faz pelo planeta 💧:\n\n1. **Evaporação**: o Sol esquenta rios e mares e a água vira vapor.\n2. **Condensação**: lá em cima é frio, o vapor vira gotinhas e forma as **nuvens**.\n3. **Precipitação**: as gotas ficam pesadas e caem como **chuva** (ou neve, ou granizo).\n4. **Infiltração**: a água entra no solo e volta para rios e lençóis subterrâneos.\n\nPergunta: quando o vapor vira nuvem, que etapa é essa?',
    espera: { certo: 'condensa', resposta: 'condensação', acerto: 'Isso! ☁️ **Condensação**: o vapor esfria e vira gotinhas. Igual ao vidro do banheiro embaçado depois do banho!', erro: 'Quase! É quando o vapor **esfria** e vira gotinhas… o nome começa com "con" 😉' },
    resumo: '**Resumo: ciclo da água** 📌\nEvaporação → Condensação → Precipitação → Infiltração → e começa de novo! Quem move tudo isso é a **energia do Sol**.',
    exemplo: 'Sabe quando você deixa um copo de água gelada na mesa e ele fica "suando"? 🥤 É o vapor do ar que encostou no copo frio e **condensou**, igualzinho às nuvens!',
  },
  {
    id: 'fotossintese',
    titulo: 'Fotossíntese',
    re: /fotossintese|clorofila/,
    explica: '**Fotossíntese** é a "cozinha" das plantas 🌿. Elas pegam:\n• **luz do Sol**,\n• **água** (pelas raízes) e\n• **gás carbônico** (do ar)\n\ne produzem o próprio **alimento** (açúcar) e ainda soltam **oxigênio**, que a gente respira! Quem captura a luz é a **clorofila**, o pigmento que deixa as folhas verdes.',
    resumo: '**Resumo: fotossíntese** 📌\nLuz + água + gás carbônico → açúcar (alimento) + **oxigênio**. Acontece nas folhas, graças à clorofila.',
    exemplo: 'Se você deixar uma plantinha num armário escuro por uns dias 🌱, as folhas ficam amareladas: sem luz, não tem fotossíntese e a planta fica sem alimento.',
  },
  {
    id: 'poluicao',
    titulo: 'Poluição e saúde',
    re: /polui|queima(da)? de lixo|queimar lixo|fumaca|efeito estufa|lixo queimad/,
    explica: 'A **poluição do ar** acontece quando gases e partículas que fazem mal entram na atmosfera 🏭. Vêm de fumaça de carros, fábricas, queimadas e **queima de lixo**.\n\nQuando a gente respira esse ar, os poluentes entram pelo nariz e chegam aos **pulmões**. Por isso a poluição está ligada a **tosse**, **falta de ar**, **bronquite** e crises de **asma**.',
    resumo:
      'Nesta questão, vimos que a **poluição atmosférica** pode prejudicar diretamente a **saúde das pessoas**.\n\nA fumaça gerada pela queima de lixo libera substâncias poluentes no ar, que podem ser inaladas pela população. Esses poluentes podem causar **problemas respiratórios**, como **tosse**, **falta de ar**, **bronquite** e **agravamento da asma**.\n\nPor isso, é importante evitar práticas que contaminam o ar e cuidar do meio ambiente para proteger a saúde de todos.',
    exemplo: 'Em dias de **muita queimada**, cidades perto da Amazônia ficam com o céu cinza 🌫️ e os postos de saúde recebem mais crianças com tosse e crise de asma. É a poluição chegando direto nos pulmões.',
    socratico: 'Vamos pensar juntos, sem eu te entregar a resposta 😉\n\nA charge mostra alguém **queimando lixo** e a fumaça indo para a casa do vizinho. Quando a fumaça entra no nosso corpo, **por onde ela passa primeiro**? Que parte do corpo você acha que sofre mais?\n\nAgora olha as alternativas: alguma delas fala de **melhorar** o ar ou de afetar **só** os animais? Palavras como "apenas" e "melhora" costumam ser pegadinhas. Qual sobra?',
  },
  {
    id: 'sistema-solar',
    titulo: 'Sistema Solar',
    re: /sistema solar|orbita|mercurio|venus|marte|jupiter|saturno|urano|netuno/,
    explica: 'O **Sistema Solar** é a nossa vizinhança no espaço 🪐: o **Sol** no centro e **8 planetas** girando em volta dele.\n\nEm ordem: **Mercúrio, Vênus, Terra, Marte, Júpiter, Saturno, Urano e Netuno**. Os quatro primeiros são **rochosos**; os quatro últimos são **gigantes gasosos** (ou de gelo).\n\nDica para decorar: "**M**inha **V**ó **T**em **M**uitas **J**oias, **S**ó **U**sa **N**o pescoço".',
    resumo: '**Resumo: Sistema Solar** 📌\n• Sol no centro + 8 planetas.\n• Rochosos: Mercúrio, Vênus, Terra, Marte.\n• Gasosos: Júpiter, Saturno, Urano, Netuno.\n• Júpiter é o maior; Mercúrio, o menor e mais perto do Sol.',
    exemplo: 'Se o Sol fosse do tamanho de uma **bola de praia** 🏖️, a Terra seria do tamanho de uma **ervilha** e ficaria a uns 25 metros de distância!',
    atalhos: [{ rot: 'Explorar Planetas', mod: 'planetas' }],
  },
  {
    id: 'verbos',
    titulo: 'Regras de verbos',
    re: /verbo|conjuga/,
    explica: '**Verbo** é a palavra que indica **ação** (correr), **estado** (estar, ser) ou **fenômeno da natureza** (chover) ✍️.\n\nTruque: tente colocar "eu", "você" ou "nós" antes e mudar o tempo. "Eu corro, eu corri, eu correrei" funciona? Então é verbo!\n\nTeste: na frase "**O cachorro latiu a noite toda**", qual é o verbo?',
    espera: { certo: 'latiu|latir', resposta: 'latiu', acerto: 'Certíssimo! 🐶 **Latiu** é o verbo (ação de latir, no passado).', erro: 'Quase! Procure a palavra que mostra o que o cachorro **fez**. 😉' },
    resumo: '**Resumo: verbos** 📌\n• Ação, estado ou fenômeno da natureza.\n• Mudam com a pessoa (eu, tu, ele…) e com o tempo (passado, presente, futuro).\n• Terminações do infinitivo: **-ar**, **-er**, **-ir**.',
    exemplo: 'Em "**Amanhã nós vamos viajar**", os verbos são **vamos** e **viajar**: um mostra quem e quando, o outro mostra a ação 🚌.',
  },
  {
    id: 'tabela-periodica',
    titulo: 'Tabela periódica',
    re: /tabela periodica|elementos? quimico/,
    explica: 'A **tabela periódica** é como um "mapa" de todos os elementos químicos 🧪, organizados pelo **número atômico** (quantos prótons o átomo tem).\n\nElementos da mesma **coluna** (família) se comportam de jeito parecido. O **H** (hidrogênio) é o número 1; o **O** (oxigênio), que a gente respira, é o 8!',
    resumo: '**Resumo: tabela periódica** 📌\n• Mais de 110 elementos.\n• Linhas = períodos; colunas = famílias.\n• Mesma família = comportamento parecido.',
    exemplo: 'A água é **H₂O**: 2 átomos de hidrogênio (H) e 1 de oxigênio (O). Os dois estão na tabela periódica 💧!',
  },
  {
    id: 'revolucao-industrial',
    titulo: 'Revolução Industrial',
    re: /revolucao industrial|maquina a vapor|fabricas?/,
    explica: 'A **Revolução Industrial** começou na **Inglaterra**, por volta de **1760** ⚙️. As coisas que eram feitas à mão passaram a ser feitas por **máquinas**, como a **máquina a vapor**.\n\nIsso mudou o trabalho: muita gente saiu do campo para trabalhar em **fábricas** nas cidades, com jornadas longas (até crianças trabalhavam!). Com o tempo, os trabalhadores se organizaram e conquistaram direitos.',
    resumo: '**Resumo: Revolução Industrial** 📌\n• Inglaterra, séc. XVIII.\n• Máquinas substituem o trabalho manual.\n• Êxodo rural, cidades crescem, fábricas.\n• Lutas por direitos trabalhistas.',
    exemplo: 'Antes, um artesão levava **dias** para fazer um tecido. Com o tear mecânico, uma fábrica fazia **centenas** no mesmo tempo 🧵.',
  },
  {
    id: 'brasil-1500',
    titulo: 'História do Brasil em 1500',
    re: /1500|cabral|descobrimento|chegada dos portugueses/,
    explica: 'Em **22 de abril de 1500**, a esquadra de **Pedro Álvares Cabral** chegou ao litoral da Bahia 🌊. Mas aqui já viviam **milhões de indígenas**, de muitos povos diferentes!\n\nPor isso muitos historiadores preferem dizer "**chegada dos portugueses**" em vez de "descobrimento". O que você acha dessa diferença?',
    resumo: '**Resumo: Brasil em 1500** 📌\n• 22/04/1500: chegada de Cabral.\n• Território já habitado por povos indígenas.\n• A carta de Pero Vaz de Caminha é o primeiro registro escrito.',
    exemplo: 'Na **carta de Pero Vaz de Caminha**, ele descreve os indígenas e diz que a terra era tão boa que "em se plantando, tudo dá" 📜.',
  },
  {
    id: 'equacao',
    titulo: 'Equações do 1º grau',
    re: /equa[cç](ao|oes|ão|ões)|incognita|valor de x/,
    explica: 'Uma **equação** é como uma **balança equilibrada** ⚖️: o que está de um lado é igual ao que está do outro. O **x** é o número escondido.\n\nEm **x + 5 = 12**, pergunte: "que número somado com 5 dá 12?". Ou tire 5 dos dois lados: **x = 12 − 5**.\n\nQuanto vale o **x**?',
    espera: { certo: '\\b7\\b|sete', resposta: '7', acerto: 'Isso! ⚖️ **x = 7**, porque 7 + 5 = 12. A balança ficou equilibrada!', erro: 'Quase! Faz **12 − 5**. Quanto dá? 😉' },
    resumo: '**Resumo: equação do 1º grau** 📌\n• Igualdade com um valor desconhecido (x).\n• O que faz de um lado, faz do outro.\n• Confira trocando o x pelo resultado.',
    exemplo: 'Você tinha algumas figurinhas, ganhou **8** e ficou com **20** 🃏. Equação: **x + 8 = 20** → x = **12** figurinhas no começo.',
  },
  {
    id: 'musica',
    titulo: 'Música na sociedade brasileira',
    re: /musica|luiz gonzaga|funk|\baxe\b|samba/,
    explica: 'A música no Brasil é muito mais que diversão 🎶: ela **conta histórias**, mostra a **identidade** dos povos e as **dificuldades** de cada lugar.\n\nPense comigo: quando Luiz Gonzaga canta sobre o sertão, ele está só fazendo uma melodia para dançar, ou está também contando a vida de um povo?',
    resumo: '**Resumo: música e sociedade** 📌\n• A música expressa identidade, história e cultura.\n• Cada gênero retrata uma realidade: baião (sertão), funk (periferia), axé (Bahia), samba (morros cariocas).',
    exemplo: 'A música **"Asa Branca"** fala da seca e de quem precisou sair do sertão 🌵. Ela é quase um retrato da história de muitas famílias nordestinas.',
    socratico:
      'Para compreendermos o papel da música na sociedade brasileira, vamos olhar para os exemplos que o texto nos trouxe.\n\nPense comigo: quando Luiz Gonzaga canta sobre o sertão, ele está apenas fazendo uma melodia para dançar, ou ele está também contando a história, as dificuldades e a identidade de um povo?\n\nDa mesma forma, quando artistas de funk retratam a vida na periferia ou quando o axé celebra a cultura baiana, o que isso nos diz sobre a importância da música para essas pessoas?',
  },
]
const TOPICO = Object.fromEntries(TOPICOS.map((t) => [t.id, t]))
const acharTopico = (t: string) => TOPICOS.find((x) => x.re.test(t))

/* ------------------------------------------------------------ plataforma */
type Area = { mod: string; re: RegExp; titulo: string; rot: string; texto: (c: Conta) => string }
const AREAS: Area[] = [
  { mod: 'batalhas', re: /batalha|desafiar alguem|duelo|\bvs\b/, titulo: 'Como funcionam as batalhas', rot: 'Ir para Batalhas', texto: () => 'Nas **Batalhas** você responde questões contra um colega (**VS**) ou contra o relógio (**Solo**) ⚔️. Quem acerta mais e mais rápido vence. Cada acerto vale **10 pontos**, e acertando todas você ganha **+10 de bônus**. Dá até para usar **poderes** na rodada decisiva!' },
  { mod: 'campeonato', re: /campeonato|torneio/, titulo: 'Campeonato', rot: 'Ver o Campeonato', texto: () => 'O **Campeonato** é um torneio da sua escola 🏆. Você escolhe o conteúdo, responde as rodadas e vê sua turma subir no placar.' },
  { mod: 'planetas', re: /planeta/, titulo: 'Os Planetas', rot: 'Explorar Planetas', texto: () => 'Cada **planeta** é uma disciplina cheia de lições e missões 🪐. Conforme você conclui as atividades, o planeta sobe de nível e você desbloqueia novas áreas.' },
  { mod: 'narrativas', re: /narrativa|historias? interativ/, titulo: 'Narrativas', rot: 'Abrir Narrativas', texto: () => 'Em **Narrativas** você lê histórias interativas 📖 e responde perguntas no meio do caminho. Cada história concluída vale pontos e conta para a Liga das Estrelas!' },
  { mod: 'treinos', re: /\btreinos?\b|treinar|praticar/, titulo: 'Treinos', rot: 'Abrir Treinos', texto: () => 'Em **Treinos** você pratica no seu ritmo 🚀: escolhe a disciplina, responde questões e vê a correção na hora. É o melhor jeito de se preparar para uma prova!' },
  { mod: 'biblioteca', re: /biblioteca|livros?\b/, titulo: 'Biblioteca', rot: 'Abrir a Biblioteca', texto: () => 'Na **Biblioteca** ficam livros e conteúdos para ler quando quiser 📚. Ótimo para revisar antes de uma atividade.' },
  { mod: 'redacao', re: /redac/, titulo: 'Redação', rot: 'Abrir Redação', texto: () => 'Em **Redação** você escreve seus textos e recebe correção com dicas de melhoria ✍️. Dica de ouro: planeje antes (início, meio e fim) e releia em voz alta no final.' },
  { mod: 'base', re: /nacao|base da|natuur|yugen|astra|amara|arya|enrico/, titulo: 'Base da Nação', rot: 'Visitar a Base da Nação', texto: (c) => `Você é da nação **${NACOES[c.usuario.nacao]}**! 🛡️ Na **Base da Nação** você conhece as histórias, os líderes e as habilidades da sua nação. Começa pela história "A Grande Partilha", que conta como as três nações surgiram.` },
  { mod: 'lojinha', re: /loja|lojinha|comprar|trocar (meus )?pontos/, titulo: 'Lojinha', rot: 'Abrir a Lojinha', texto: (c) => `Na **Lojinha** você troca seus pontos por itens para o avatar, poderes e outras surpresas 💎. Hoje você tem **${n(c.pontos)} pontos** para gastar.` },
  { mod: 'conquistas', re: /conquista|medalha|trofeu|emblema/, titulo: 'Conquistas', rot: 'Ver Conquistas', texto: (c) => `Suas **Conquistas** são medalhas por marcos especiais 🏅 (ofensiva longa, batalhas vencidas, planetas completos…). Você já tem **${c.conquistas.length}** ${c.conquistas.length === 1 ? 'conquista' : 'conquistas'}.` },
  { mod: 'perfil', re: /perfil|avatar|minha foto|meu personagem/, titulo: 'Seu perfil', rot: 'Abrir o Perfil', texto: (c) => `No **Perfil** você vê seus dados (${c.usuario.turma}, ${c.usuario.escola}) e pode **personalizar o avatar** 🧑‍🚀 com os itens que ganhou.` },
  { mod: 'desafio', re: /desafio/, titulo: 'Desafio Adaptativo', rot: 'Abrir o Desafio', texto: () => 'O **Desafio Adaptativo** ajusta as questões ao seu nível 🎯: acertou, a próxima fica mais difícil; errou, ela fica mais tranquila. Assim você sempre aprende no ponto certo.' },
  { mod: 'raio-x', re: /raio[- ]?x|diagnostico/, titulo: 'Raio-X', rot: 'Abrir o Raio-X', texto: () => 'O **Raio-X** é um diagnóstico 🩻: mostra o que você já domina e o que vale revisar. Não precisa ficar nervoso, ele serve para te ajudar!' },
  { mod: 'projetos', re: /projeto/, titulo: 'Projetos', rot: 'Abrir Projetos', texto: () => 'Em **Projetos** você trabalha em grupo em missões maiores 🌱, como a horta sustentável da escola, entregando etapas até o fim.' },
  { mod: 'cronograma', re: /cronograma|calendario/, titulo: 'Cronograma', rot: 'Ver o Cronograma', texto: () => 'O **Cronograma** mostra quais planetas e conteúdos sua escola vai estudar em cada semana 🗓️.' },
  { mod: 'olimpiadas', re: /olimpiada/, titulo: 'Olimpíadas', rot: 'Ver as Olimpíadas', texto: () => 'As **Olimpíadas** são um evento especial em que as nações competem por pontos 🥇. Quando estão acontecendo, a plataforma fica focada na Arena!' },
  { mod: 'escolas', re: /escola|professor/, titulo: 'Escola', rot: 'Abrir Escola', texto: (c) => `Em **Escola** ficam as atividades e avaliações que seus professores da ${c.usuario.escola} enviaram 🎓.` },
]
const NACOES = { natuur: 'Natuur', yugen: 'Yugen', astra: 'Astra' } as const

function sobreAtividades(c: Conta): Resposta {
  const pend = c.atividades.filter((a) => a.status !== 'concluida' && a.status !== 'expirada').sort((a, b) => a.dias - b.dias)
  if (!pend.length)
    return {
      texto: 'Uau, você está **em dia** com tudo! 🎉 Nenhuma atividade pendente. Que tal aproveitar para treinar ou batalhar um pouquinho?',
      atalhos: [
        { rot: 'Treinar', mod: 'treinos' },
        { rot: 'Batalhar', mod: 'batalhas' },
      ],
      titulo: 'Atividades pendentes',
    }
  const lista = pend
    .slice(0, 3)
    .map((a) => `• **${a.titulo}** (${TIPOS_ATIVIDADE[a.tipo].rot} · ${a.disciplina}) – ${a.prazo.toLowerCase()}${a.status === 'andamento' ? ', já começada' : ''}`)
    .join('\n')
  const prim = pend[0]
  return {
    texto: `Você tem **${pend.length} ${pend.length === 1 ? 'atividade pendente' : 'atividades pendentes'}** 📋. As mais urgentes:\n\n${lista}\n\nMinha dica: comece por **${prim.titulo}**, que vence primeiro. Quer que eu te ajude com o conteúdo dela?`,
    atalhos: [
      { rot: `Abrir ${TIPOS_ATIVIDADE[prim.tipo].rot}`, mod: TIPOS_ATIVIDADE[prim.tipo].mod },
      { rot: 'Ver todas em Escola', mod: 'escolas' },
    ],
    sugestoes: [`Me ajuda com ${prim.disciplina.toLowerCase()}`, 'Como funciona a ofensiva?'],
    titulo: 'Atividades pendentes',
  }
}

function sobrePlataforma(t: string, c: Conta): Resposta | null {
  if (/\bpontos?\b|\bpts\b/.test(t)) {
    const ult = c.historico[0]
    return {
      texto: `Você tem **${n(c.pontos)} pontos** 💎.${ult ? ` Seu último ganho foi **+${n(ult.pontos)}** (${ult.motivo}).` : ''}\n\nVocê ganha pontos concluindo **lições, treinos, batalhas, provas e projetos**: em todo quiz, cada acerto vale **10 pontos** e acertar todas dá **+10 de bônus**. Eles servem para **trocar por itens na Lojinha** e também fazem você **subir de elo** na Galáxia dos Campeões.`,
      atalhos: [
        { rot: 'Abrir a Lojinha', mod: 'lojinha' },
        { rot: 'Galáxia dos Campeões', mod: 'galaxia' },
      ],
      sugestoes: ['O que é elo?', 'O que eu tenho pra fazer hoje?'],
      titulo: 'Dúvidas sobre pontos',
    }
  }
  if (/\belos?\b|galaxia|subir de nivel|ranking/.test(t)) {
    const e = eloAtual(c)
    return {
      texto: `Na **Galáxia dos Campeões**, seus pontos de atividades fazem você subir de **elo** 🌌. Hoje você está no elo **${e.elo.nome}** (${e.elo.titulo}), com **${Math.round(e.progresso * 100)}%** da faixa completa.\n\n${e.concluido ? 'Sua meta foi atingida: tem **baú liberado** esperando por você! 🎁' : `Faltam **${n(e.faltam)} pontos** para liberar o baú${e.proximo ? ` e subir para **${e.proximo.nome}**` : ''}.`}`,
      atalhos: [{ rot: 'Ver a Galáxia', mod: 'galaxia' }],
      titulo: 'Como subir de elo',
    }
  }
  if (/\bliga\b|estrelas?/.test(t)) {
    const l = c.liga
    return {
      texto: l.ativa
        ? `A **Liga das Estrelas** está rolando! ⭐ Você tem **${l.estrelas} de ${l.meta} estrelas**${l.estrelas >= l.meta ? ' e já pode **resgatar o prêmio**!' : ` (faltam **${l.meta - l.estrelas}**)`}. A temporada termina em **${l.terminaEm}**.\n\nAs estrelas vêm **só das missões da semana**, na área da Liga. Atividades, treinos e batalhas dão pontos.`
        : 'A **Liga das Estrelas** está pausada agora ⏸️. Quando uma nova temporada começar, eu te aviso!',
      atalhos: [{ rot: 'Abrir a Liga', mod: 'liga' }],
      titulo: 'Liga das Estrelas',
    }
  }
  if (/ofensiva|chama|foguinho|sequencia|dias seguidos|streak/.test(t)) {
    const o = c.ofensiva
    return {
      texto: `Sua **ofensiva** está em **${o.dias} ${o.dias === 1 ? 'dia' : 'dias'} seguidos** 🔥 (recorde: ${o.recorde}).\n\n${o.hojeFeito ? 'Você **já garantiu o dia de hoje**. Mandou bem!' : 'Você **ainda não fez atividade hoje**: faça pelo menos uma para a chama não apagar!'}${o.protetores ? ` Você também tem **${o.protetores} ${o.protetores === 1 ? 'protetor' : 'protetores'}** que salvam a ofensiva se você esquecer um dia.` : ''}`,
      atalhos: [{ rot: 'Ver a Ofensiva', mod: 'ofensiva' }, ...(o.hojeFeito ? [] : [{ rot: 'Fazer um treino rápido', mod: 'treinos' }])],
      titulo: 'Dúvidas sobre a ofensiva',
    }
  }
  if (/poder(es)?\b|luz cosmica|missao arriscada|cartas da verdade/.test(t)) {
    const q = qtdPoderes(c)
    const linhas = PODERES.map((p) => `• **${p.nome}** (você tem ${q[p.id]}): ${p.descricao}`).join('\n')
    return {
      texto: `Os **poderes** são habilidades especiais para usar durante as questões ⚡ (na Prova Genial, quando o professor libera, e nas Batalhas):\n\n${linhas}\n\nÉ **um poder por questão**, e você ativa antes de responder.`,
      atalhos: [
        { rot: 'Ver meus Poderes', mod: 'poderes' },
        { rot: 'Treinar com poderes', mod: 'poderes', tela: 'treino' },
      ],
      titulo: 'Como funcionam os poderes',
    }
  }
  if (/atividade|tarefa|\bprovas?\b|pendente|pra fazer|para fazer|fazer hoje|dever de casa|o que (eu )?tenho/.test(t)) return sobreAtividades(c)
  const a = AREAS.find((x) => x.re.test(t))
  if (a) return { texto: a.texto(c), atalhos: [{ rot: a.rot, mod: a.mod }], titulo: a.titulo }
  return null
}

/* ------------------------------------------------------------ contas */
function conta(t: string): Resposta | null {
  const m = t.match(/(\d+(?:[.,]\d+)?)\s*(x|\*|×|vezes|\+|mais|-|menos|÷|\/|:|dividido por)\s*(\d+(?:[.,]\d+)?)/)
  if (!m) return null
  const a = parseFloat(m[1].replace(',', '.'))
  const b = parseFloat(m[3].replace(',', '.'))
  const op = m[2]
  let r: number
  let s: string
  let dica = ''
  if (/x|\*|×|vezes/.test(op)) {
    r = a * b
    s = '×'
    if (Number.isInteger(a) && Number.isInteger(b) && b > 10) dica = `Dica: quebre em partes: ${a} × ${b} = ${a} × ${Math.floor(b / 10) * 10} + ${a} × ${b % 10}.`
  } else if (/\+|mais/.test(op)) {
    r = a + b
    s = '+'
  } else if (/-|menos/.test(op)) {
    r = a - b
    s = '−'
  } else {
    if (b === 0) return { texto: 'Opa! Dividir por **zero** não dá 🙅. Pensa: como dividir 10 balas entre **0 amigos**? Não tem como!' }
    r = a / b
    s = '÷'
    if (!Number.isInteger(r)) dica = 'Quando a divisão não é exata, a gente continua colocando vírgula no resultado.'
  }
  const fmt = (v: number) => (Math.round(v * 100) / 100).toLocaleString('pt-BR')
  return { texto: `**${fmt(a)} ${s} ${fmt(b)} = ${fmt(r)}** ✅${dica ? `\n\n${dica}` : ''}\n\nQuer que eu te passe outras parecidas para treinar?`, sugestoes: ['Quero treinar contas'] }
}

/* ------------------------------------------------------------ resposta principal */
const nome = (c: Conta) => c.usuario.nome

/** saudação ao abrir o painel */
export function saudacao(c: Conta, questao: boolean): Resposta {
  if (questao)
    return {
      texto: 'Precisa de uma dica nesta questão? 💡\n\nPosso **explicar o assunto**, dar um **exemplo** ou fazer um **resumo**. Só não vale eu entregar a resposta, combinado? 😉',
      sugestoes: ['Me dá uma dica', 'Faça um resumo', 'Não entendi o enunciado'],
    }
  return {
    texto: `Oi, ${nome(c)}! Em que posso ajudar? 🤖\n\nPosso tirar dúvidas de **conteúdo** ou te contar como funciona qualquer área da plataforma.`,
    sugestoes: ['O que eu tenho pra fazer hoje?', 'Quantos pontos eu tenho?', 'Como funciona a ofensiva?', 'Me explica frações'],
  }
}

export function responder(pergunta: string, { c, questao, historico }: Contexto): Resposta {
  const t = norm(pergunta)
  const ultimoEdu = [...historico].reverse().find((m) => m.de === 'edu')
  const topicoAnterior = [...historico].reverse().find((m) => m.topico)?.topico
  const qTopico = questao ? acharTopico(norm(questao.texto)) : undefined
  const tp = acharTopico(t)

  // 1. atalhos fixos (chips)
  const chip = ATALHOS_FIXOS.find((a) => norm(a.questao) === t || norm(a.geral) === t)
  if (chip) return porChip(chip.id, c, questao, qTopico ?? (topicoAnterior ? TOPICO[topicoAnterior] : undefined))

  // 2. pedir a resposta da questão
  if (questao && /(qual|me (da|de|diz|fala|passa)|fala).{0,25}(resposta|alternativa|letra|gabarito)|resposta certa|qual (e )?a certa|e a (letra )?[abcd]\b\??$/.test(t))
    return {
      texto: 'Ahh, essa eu não posso fazer 🙈 Se eu te der a resposta, quem perde a chance de aprender é você!\n\nMas te dou uma dica de ouro: **elimine primeiro as alternativas exageradas** (com "apenas", "nunca", "sempre") e depois compare as que sobrarem com o texto de apoio.\n\nQual você acha que é? Me conta seu raciocínio que eu te digo se está no caminho certo.',
      sugestoes: ['Me dá uma dica', 'Me dê um exemplo sobre esta questão.'],
      topico: qTopico?.id,
    }

  // 3. o aluno respondendo um exercício que o Edu propôs
  if (ultimoEdu?.espera && !tp && !/\?$/.test(pergunta.trim())) {
    const e = ultimoEdu.espera
    if (new RegExp(e.certo, 'i').test(t)) return { texto: e.acerto, topico: ultimoEdu.topico, sugestoes: ['Me dá mais um exercício', 'Me dê um exemplo'] }
    if (!/nao sei|desisto|me fala|qual e/.test(t)) return { texto: e.erro, topico: ultimoEdu.topico, espera: e }
    return { texto: `Sem problemas! A resposta é **${e.resposta}**. ${e.acerto.replace(/^[^!]*!\s*/, '')}`, topico: ultimoEdu.topico, sugestoes: ['Me dá mais um exercício'] }
  }

  // 4. conversa
  if (/^(oi+|ola|e ai|eai|bom dia|boa tarde|boa noite|hey|salve)\b/.test(t) && t.length < 25) return saudacao(c, !!questao)
  if (/obrigad|valeu|vlw|brigad/.test(t)) return { texto: `Por nada, ${nome(c)}! 💚 Sempre que precisar, é só chamar. Bons estudos!` }
  if (/quem e voce|o que voce faz|voce e um robo|seu nome|como voce funciona/.test(t))
    return {
      texto: 'Eu sou o **Edu**, o assistente dos Exploradores 🤖✨. Posso explicar conteúdos, criar exemplos e exercícios, resumir assuntos e te contar como funciona cada área da plataforma.\n\nSó não faço a sua lição por você, combinado? A gente aprende **junto**!',
      sugestoes: ['Me explica frações', 'O que eu tenho pra fazer hoje?'],
    }

  // 5. pedidos sobre o assunto atual (exemplo, resumo, exercício, não entendi)
  const atual = tp ?? qTopico ?? (topicoAnterior ? TOPICO[topicoAnterior] : undefined)
  if (atual && /exercicio|exercicios|treinar|praticar|mais um|parecid/.test(t) && !/^(como|o que)/.test(t)) {
    const ex = atual.exercicio
    if (ex) return { texto: ex.pergunta, topico: atual.id, espera: { certo: ex.certo, resposta: ex.resposta, acerto: ex.acerto, erro: ex.erro } }
    return { texto: `Para treinar **${atual.titulo.toLowerCase()}**, o melhor lugar é a área de **Treinos** 💪: lá tem questões com correção na hora.`, topico: atual.id, atalhos: [{ rot: 'Abrir Treinos', mod: 'treinos' }] }
  }
  if (atual && /exemplo/.test(t)) return { texto: atual.exemplo, topico: atual.id, sugestoes: ['Me dá um exercício', 'Faça um resumo'] }
  if (atual && /resum/.test(t)) return { texto: atual.resumo, topico: atual.id, sugestoes: ['Me dê um exemplo'] }
  if (/nao entendi|explica de novo|mais devagar|mais facil|nao sei|dica/.test(t)) {
    if (questao) return porChip('explique', c, questao, qTopico)
    if (atual) return { texto: `Sem problemas, vou de outro jeito! 😊\n\n${atual.exemplo}`, topico: atual.id, sugestoes: ['Faça um resumo', 'Me dá um exercício'] }
  }
  if (atual?.id === 'divisao-virgula' && /nao for par|impar|sobra|resto|nao da exato/.test(t))
    return { texto: 'Boa pergunta! 🤓 Quando sobra resto, a gente coloca uma **vírgula** no resultado e um **zero** no resto para continuar.\n\nExemplo: **5 ÷ 2**. Dá 2 e sobra 1. Coloca a vírgula, o 1 vira 10, e **10 ÷ 2 = 5**. Resultado: **2,5**!', topico: 'divisao-virgula', sugestoes: ['Me dá uns exercícios parecidos'] }

  // 6. conteúdo novo
  if (tp) return { texto: tp.explica, topico: tp.id, espera: tp.espera, atalhos: tp.atalhos, sugestoes: tp.espera ? undefined : ['Me dê um exemplo', 'Faça um resumo'], titulo: tp.titulo }

  // 7. contas
  const r = conta(t)
  if (r) return { ...r, titulo: 'Ajuda com contas' }
  if (/treinar contas|exercicio de conta/.test(t))
    return { ...{ texto: TOPICO.multiplicacao.explica, topico: 'multiplicacao', espera: TOPICO.multiplicacao.espera } }

  // 8. plataforma
  const p = sobrePlataforma(t, c)
  if (p) return p

  // 9. pedido genérico de ajuda com uma disciplina
  const disc = t.match(/(matematica|ciencias|portugues|lingua portuguesa|historia|geografia|ingles)/)
  if (disc)
    return {
      texto: `Bora estudar **${disc[1].replace('matematica', 'Matemática').replace('ciencias', 'Ciências').replace('historia', 'História').replace('geografia', 'Geografia').replace('portugues', 'Português')}**! 📚 Me conta qual é o assunto (por exemplo, o título da atividade) que eu explico do começo, com exemplo e exercício.`,
      sugestoes: disc[1] === 'matematica' ? ['Me explica frações', 'Números decimais', 'Divisão com vírgula'] : disc[1] === 'ciencias' ? ['O que é um ecossistema?', 'Ciclo da água', 'Fotossíntese'] : ['Regras de verbos', 'Brasil em 1500'],
    }

  // 10. não entendi
  return {
    texto: questao
      ? 'Hmm, não tenho certeza se entendi 🤔 Quer que eu **explique o assunto** desta questão, dê um **exemplo** ou faça um **resumo**?'
      : `Hmm, ainda estou aprendendo sobre isso 🤔 Mas posso te ajudar com **conteúdos** (frações, decimais, ecossistemas, ciclo da água, verbos…) ou com a **plataforma** (pontos, liga, ofensiva, atividades, poderes). Tenta perguntar de outro jeito?`,
    sugestoes: questao ? ['Me explique isso', 'Faça um resumo'] : ['O que eu tenho pra fazer hoje?', 'Me explica frações', 'Como funcionam os poderes?'],
  }
}

function porChip(id: string, c: Conta, questao: Questao | null | undefined, tp?: Topico): Resposta {
  const enun = questao?.enunciado ? `“${questao.enunciado.length > 140 ? questao.enunciado.slice(0, 140) + '…' : questao.enunciado}”` : ''
  if (questao) {
    if (id === 'explique')
      return {
        texto:
          tp?.socratico ??
          `Vamos pensar juntos, sem eu te entregar a resposta 😉\n\n1. Releia o enunciado e procure a **palavra-chave** do que ele pede: ${enun}\n2. Elimine as alternativas que **exageram** ("apenas", "nunca", "sempre" costumam ser pegadinhas).\n3. Entre as que sobrarem, qual combina mais com o texto de apoio?\n\nQual alternativa você está pensando? Me conta seu raciocínio!`,
        topico: tp?.id,
        sugestoes: ['Me dê um exemplo sobre esta questão.', 'Faça um resumo'],
      }
    if (id === 'resumo') {
      const frase = questao.texto.split(/(?<=[.!?])\s/)[0]
      return { texto: tp?.resumo ?? `**Resumo da questão** 📌\n\n${frase}\n\nA pergunta quer saber: ${enun}\n\nDica: sublinhe as palavras mais importantes do texto de apoio antes de olhar as alternativas.`, topico: tp?.id }
    }
    if (id === 'exemplo') return { texto: tp?.exemplo ?? 'Vou te dar um exemplo parecido 🧩: imagine a mesma situação da questão acontecendo no seu bairro ou na sua escola. O que mudaria? O que continuaria igual? Pensar no dia a dia ajuda a enxergar a resposta!', topico: tp?.id }
    return {
      texto: `Para estudar este conteúdo${tp ? ` (**${tp.titulo.toLowerCase()}**)` : ''} 📚:\n\n1. **Leia** o texto de apoio duas vezes, sublinhando palavras-chave.\n2. **Explique em voz alta** com suas palavras, como se fosse ensinar um colega.\n3. **Faça exercícios** parecidos em Treinos.\n4. **Revise** amanhã por 5 minutinhos. Lembrar no dia seguinte fixa muito mais!`,
      atalhos: [{ rot: 'Abrir Treinos', mod: 'treinos' }],
      topico: tp?.id,
    }
  }
  if (tp) {
    if (id === 'explique') return { texto: tp.explica, topico: tp.id, espera: tp.espera }
    if (id === 'resumo') return { texto: tp.resumo, topico: tp.id }
    if (id === 'exemplo') return { texto: tp.exemplo, topico: tp.id }
  }
  if (id === 'explique') return { texto: 'Claro! 😊 Me conta **qual assunto** você quer entender, que eu explico do começo, bem devagar e com exemplo.', sugestoes: ['Me explica frações', 'O que é um ecossistema?', 'Como funciona o ciclo da água?', 'Divisão com vírgula'] }
  if (id === 'resumo') return { texto: 'Bora! 📌 Me diz **qual conteúdo** você quer resumir (ou cola aqui o texto) que eu monto um resumo em tópicos.', sugestoes: ['Resumo de frações', 'Resumo do ciclo da água', 'Resumo da Revolução Industrial'] }
  if (id === 'exemplo') return { texto: 'Exemplos deixam tudo mais fácil! 🧩 Sobre **qual assunto** você quer um exemplo?', sugestoes: ['Exemplo de fração', 'Exemplo de ecossistema', 'Exemplo de porcentagem'] }
  return {
    texto: `Aqui vão minhas dicas de estudo favoritas, ${nome(c)} 📚:\n\n• **Pouco e todo dia**: 20 minutos diários valem mais que 2 horas na véspera (e ainda mantém sua ofensiva 🔥).\n• **Ensine alguém**: explicar em voz alta mostra o que você ainda não entendeu.\n• **Teste-se**: fazer questões fixa mais do que só reler.\n• **Pausas**: a cada 25 minutos, descanse 5.`,
    atalhos: [
      { rot: 'Abrir Treinos', mod: 'treinos' },
      { rot: 'Ver minha Ofensiva', mod: 'ofensiva' },
    ],
  }
}

/** título curto para uma conversa nova */
export function tituloPara(pergunta: string, r: Resposta) {
  if (r.titulo) return r.titulo
  const s = pergunta.replace(/\s+/g, ' ').trim()
  return s.length > 34 ? s.slice(0, 34).replace(/\s\S*$/, '') + '…' : s
}

/** lê a questão aberta na tela (motor de questões ou área de treino de poderes) */
export function lerQuestao(): Questao | null {
  const partes = [...document.querySelectorAll('.qz-enun, .pd-q__apoio, .pd-q__enun')].map((e) => e.textContent?.trim() ?? '').filter(Boolean)
  if (!partes.length) return null
  return { texto: partes.join(' '), enunciado: partes[partes.length - 1] }
}
