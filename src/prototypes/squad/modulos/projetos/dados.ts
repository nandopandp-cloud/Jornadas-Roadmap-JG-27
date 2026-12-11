// Dados de exemplo do Projeto em grupo (atividade a4 de c.atividades: "Horta sustentável na escola").
import type { Questao } from '../../quiz'

/** id do Projeto em c.atividades (Escolas/Home); usado quando o módulo abre sem id */
export const ID_PADRAO = 'a4'

export const PROJETO = {
  titulo: 'Horta sustentável na escola',
  professor: { nome: 'Fernanda Cristina', iniciais: 'FC' },
  disciplina: 'Ciências da Natureza',
  comeca: '01/12/2026 às 08:00h',
  termina: '16/12/2026 às 23:59h',
  expirouEm: '09/12/2026',
  mensagem: 'Olá, equipe! Capricharam no plano da horta: ele vai virar realidade no ano que vem. Obrigada pelo cuidado com cada etapa!',
  instrucoes:
    'Olá, equipe! A escola vai ganhar uma horta, e vocês são o grupo responsável por planejar como ela vai funcionar. Pesquisem quais plantas crescem bem na nossa região, como preparar o solo e como reaproveitar restos de alimentos na compostagem. Pensem também em como cuidar da horta sem desperdiçar água e em quem vai ajudar em cada tarefa. O objetivo é criar um plano criativo, possível de fazer na escola, e que ensine a comunidade a cuidar do meio ambiente.',
}

export const TAREFAS = [
  { titulo: 'Instruções do projeto', desc: 'Leia, assista e planeje como você vai criar.' },
  { titulo: 'Envie o seu projeto', desc: 'Faça o upload do arquivo que você criou.' },
  { titulo: 'Autoavaliação', desc: 'O que você aprendeu? Reflita sobre sua jornada.' },
  { titulo: 'Quiz final', desc: 'Mostre o que você aprendeu sobre o tema.' },
]

export const PASSOS = [
  { titulo: 'Pesquisem', texto: 'Leiam os materiais e escolham 3 plantas que crescem bem na nossa região. Anotem quanto sol, quanta água e quanto espaço cada uma precisa para crescer.' },
  { titulo: 'Planejem', texto: 'Desenhem o mapa da horta: onde fica cada canteiro, a composteira e o ponto de água. Sempre que der, usem materiais reaproveitados, como garrafas PET e caixotes.' },
  { titulo: 'Dividam as tarefas', texto: 'Combinem no Ambiente do grupo quem rega, quem cuida da compostagem e quem registra o crescimento das plantas. Todo mundo participa!' },
  { titulo: 'Registrem', texto: 'Fotografem ou desenhem cada etapa e montem um arquivo (PDF, DOCX ou imagem) com o plano completo para enviar na Tarefa 2.' },
]

export const TOPICOS = [
  { id: 'plantas', titulo: 'Plantas: do solo à colheita' },
  { id: 'sustentabilidade', titulo: 'Sustentabilidade e reaproveitamento' },
]

export const EMOCOES = [
  { rot: 'Foi incrível!', arte: 'projetos/emocao-1-foi-incrivel', cor: '#d31510', tinta: '#f1aaa8' },
  { rot: 'Foi bom!', arte: 'projetos/emocao-2-foi-bom', cor: '#dba300', tinta: '#f2df9f' },
  { rot: 'Mais ou menos', arte: 'projetos/emocao-3-mais-ou-menos', cor: '#e46f00', tinta: '#f5c79c' },
  { rot: 'Não gostei muito', arte: 'projetos/emocao-4-nao-gostei-muito', cor: '#8e3be8', tinta: '#d6c2f8' },
  { rot: 'Foi ruim', arte: 'projetos/emocao-5-foi-ruim', cor: '#2f86f0', tinta: '#b9d8fb' },
]

export const PERGUNTAS = [
  {
    texto: 'Como a horta pode mudar a forma como as pessoas da escola pensam sobre alimentação e meio ambiente?',
    fala: 'A horta pode mostrar que dá para plantar o próprio alimento e reaproveitar o que antes ia para o lixo.',
    exemplo:
      'A horta pode aproximar as pessoas da comida de verdade. Quando a gente planta, rega e colhe, entende o trabalho que existe por trás de cada alimento e passa a desperdiçar menos. A compostagem também mostra que os restos podem virar adubo em vez de lixo.',
  },
  {
    texto: 'O que você faria diferente se fosse começar este projeto de novo? Por quê?',
    fala: 'Eu dividiria as tarefas logo no primeiro dia, para ninguém ficar sobrecarregado.',
    exemplo: 'Eu dividiria as tarefas logo no primeiro dia e faria um calendário de rega. Assim ninguém ficaria sobrecarregado e as plantas não passariam sede no fim de semana.',
  },
]

/* ------------------------------------------------------------------ grupo */
export type Membro = { id: string; nome: string; avatar: string; arquivos: { nome: string; bytes: number }[] }
export const MEMBROS: Membro[] = [
  {
    id: 'bruno',
    nome: 'Bruno Tamburro',
    avatar: 'comum/explorador-natuur',
    arquivos: [
      { nome: 'horta_pesquisa_plantas.pdf', bytes: 120 * 1024 },
      { nome: 'horta_mapa_canteiros.png', bytes: 120 * 1024 },
    ],
  },
  { id: 'julia', nome: 'Júlia Martins', avatar: 'comum/explorador-yugen', arquivos: [] },
  { id: 'lucas', nome: 'Lucas Rufino', avatar: 'comum/explorador-astra', arquivos: [{ nome: 'horta_composteira.docx', bytes: 96 * 1024 }] },
]

export type Msg = { id: string; autor: string; texto: string; quando: string }
export const MURAL_INICIAL: Msg[] = [
  { id: 'm1', autor: 'bruno', texto: 'Gente, achei um vídeo ótimo sobre compostagem! Já coloquei o resumo no meu arquivo.', quando: 'ontem, 16:20' },
  { id: 'm2', autor: 'lucas', texto: 'Posso cuidar do mapa da horta. Alguém tem papel quadriculado?', quando: 'ontem, 16:42' },
  { id: 'm3', autor: 'julia', texto: 'Eu trago garrafas PET para a irrigação por gotejamento 💧', quando: 'hoje, 08:05' },
]
export const RESPOSTAS_MURAL = [
  { autor: 'julia', texto: 'Boa ideia! Combinado 😄' },
  { autor: 'bruno', texto: 'Fechou! Depois eu reviso o arquivo final com você.' },
  { autor: 'lucas', texto: 'Vou anotar no mapa. Valeu!' },
]

export type TarefaGrupo = { id: string; texto: string; resp: string; feita: boolean }
export const TAREFAS_GRUPO: TarefaGrupo[] = [
  { id: 'g1', texto: 'Pesquisar 3 plantas da região', resp: 'bruno', feita: true },
  { id: 'g2', texto: 'Desenhar o mapa da horta', resp: 'lucas', feita: false },
  { id: 'g3', texto: 'Juntar garrafas PET para a irrigação', resp: 'julia', feita: false },
  { id: 'g4', texto: 'Montar o arquivo final do plano', resp: 'voce', feita: false },
]

/* ------------------------------------------------------------------ quiz por tópico */
const D = 'Ciências da Natureza'
export const QUESTOES: Record<string, Questao[]> = {
  plantas: [
    {
      id: 'hp1',
      tipo: 'multipla',
      disciplina: D,
      topico: TOPICOS[0].titulo,
      enunciado: 'Do que uma planta precisa para fazer a fotossíntese e produzir o próprio alimento?',
      alternativas: [
        { id: 'a', texto: 'Luz do sol, água e gás carbônico' },
        { id: 'b', texto: 'Somente terra adubada' },
        { id: 'c', texto: 'Escuridão e muito vento' },
        { id: 'd', texto: 'Apenas água gelada' },
      ],
      correta: 'a',
      solucao: 'Na fotossíntese, a planta usa a luz do sol, a água e o gás carbônico do ar para produzir açúcar (seu alimento) e liberar oxigênio.',
    },
    {
      id: 'hp2',
      tipo: 'multipla',
      disciplina: D,
      topico: TOPICOS[0].titulo,
      enunciado: 'Qual parte da planta absorve a água e os nutrientes do solo?',
      alternativas: [
        { id: 'a', texto: 'A flor' },
        { id: 'b', texto: 'A raiz' },
        { id: 'c', texto: 'O fruto' },
        { id: 'd', texto: 'A semente' },
      ],
      correta: 'b',
      solucao: 'As raízes fixam a planta no solo e absorvem a água e os sais minerais de que ela precisa.',
    },
    {
      id: 'hp3',
      tipo: 'verdadeiro-falso',
      disciplina: D,
      topico: TOPICOS[0].titulo,
      enunciado: 'A afirmação abaixo é verdadeira ou falsa?',
      afirmacoes: [{ id: 'v1', texto: 'Regar a horta no meio do dia, com sol forte, é a melhor forma de economizar água.', verdadeira: false }],
      solucao: 'Com sol forte, boa parte da água evapora. O ideal é regar no começo da manhã ou no fim da tarde.',
    },
    {
      id: 'hp4',
      tipo: 'multipla',
      disciplina: D,
      topico: TOPICOS[0].titulo,
      enunciado: 'Qual é a ordem certa do ciclo de vida de uma planta como o feijão?',
      alternativas: [
        { id: 'a', texto: 'Fruto → semente → flor → planta adulta' },
        { id: 'b', texto: 'Semente → germinação → planta adulta → flor e fruto' },
        { id: 'c', texto: 'Flor → raiz → semente → germinação' },
        { id: 'd', texto: 'Planta adulta → semente → raiz → flor' },
      ],
      correta: 'b',
      solucao: 'A semente germina, a planta cresce, forma flores e depois frutos, que guardam novas sementes.',
    },
    {
      id: 'hp5',
      tipo: 'multipla',
      disciplina: D,
      topico: TOPICOS[0].titulo,
      enunciado: 'Por que é bom plantar espécies diferentes lado a lado na horta?',
      alternativas: [
        { id: 'a', texto: 'Porque assim a horta precisa de mais água' },
        { id: 'b', texto: 'Porque ajuda a equilibrar o solo e diminui o ataque de pragas' },
        { id: 'c', texto: 'Porque as plantas crescem sem luz' },
        { id: 'd', texto: 'Porque não faz nenhuma diferença' },
      ],
      correta: 'b',
      solucao: 'A diversidade de plantas (consórcio) aproveita melhor os nutrientes do solo e dificulta a vida das pragas.',
    },
    {
      id: 'hp6',
      tipo: 'verdadeiro-falso',
      disciplina: D,
      topico: TOPICOS[0].titulo,
      enunciado: 'A afirmação abaixo é verdadeira ou falsa?',
      afirmacoes: [{ id: 'v1', texto: 'Minhocas ajudam a deixar o solo fofo e mais fértil.', verdadeira: true }],
      solucao: 'As minhocas cavam túneis que deixam o ar e a água entrarem, e seus resíduos são um ótimo adubo.',
    },
  ],
  sustentabilidade: [
    {
      id: 'hs1',
      tipo: 'multipla',
      disciplina: D,
      topico: TOPICOS[1].titulo,
      enunciado: 'O que é compostagem?',
      alternativas: [
        { id: 'a', texto: 'Queimar o lixo para diminuir o volume' },
        { id: 'b', texto: 'Transformar restos orgânicos, como cascas de frutas, em adubo' },
        { id: 'c', texto: 'Separar plástico e vidro para a reciclagem' },
        { id: 'd', texto: 'Enterrar pilhas e baterias' },
      ],
      correta: 'b',
      solucao: 'Na compostagem, microrganismos decompõem os restos orgânicos, que viram um adubo rico para a horta.',
    },
    {
      id: 'hs2',
      tipo: 'multipla',
      disciplina: D,
      topico: TOPICOS[1].titulo,
      enunciado: 'Qual destes itens NÃO deve ir para a composteira?',
      alternativas: [
        { id: 'a', texto: 'Casca de banana' },
        { id: 'b', texto: 'Borra de café' },
        { id: 'c', texto: 'Saco plástico' },
        { id: 'd', texto: 'Folhas secas' },
      ],
      correta: 'c',
      solucao: 'Plástico não se decompõe na composteira. Ele deve ir para a coleta seletiva.',
    },
    {
      id: 'hs3',
      tipo: 'verdadeiro-falso',
      disciplina: D,
      topico: TOPICOS[1].titulo,
      enunciado: 'A afirmação abaixo é verdadeira ou falsa?',
      afirmacoes: [{ id: 'v1', texto: 'Garrafas PET podem ser reaproveitadas para fazer um sistema de irrigação por gotejamento.', verdadeira: true }],
      solucao: 'Com pequenos furos na tampa, a garrafa libera a água aos poucos, perto da raiz, e evita desperdício.',
    },
    {
      id: 'hs4',
      tipo: 'multipla',
      disciplina: D,
      topico: TOPICOS[1].titulo,
      enunciado: 'Na regra dos 3 Rs, qual atitude deve vir primeiro?',
      alternativas: [
        { id: 'a', texto: 'Reciclar' },
        { id: 'b', texto: 'Reutilizar' },
        { id: 'c', texto: 'Reduzir' },
        { id: 'd', texto: 'Recolher' },
      ],
      correta: 'c',
      solucao: 'Reduzir vem primeiro: o melhor resíduo é aquele que nem chega a ser produzido.',
    },
    {
      id: 'hs5',
      tipo: 'multipla',
      disciplina: D,
      topico: TOPICOS[1].titulo,
      enunciado: 'Como uma horta na escola ajuda o meio ambiente?',
      alternativas: [
        { id: 'a', texto: 'Aumenta o uso de embalagens plásticas' },
        { id: 'b', texto: 'Reaproveita restos de alimentos e diminui o lixo da escola' },
        { id: 'c', texto: 'Precisa de muitos agrotóxicos' },
        { id: 'd', texto: 'Gasta mais energia elétrica' },
      ],
      correta: 'b',
      solucao: 'Com a compostagem, os restos do lanche viram adubo e a escola manda menos lixo para o aterro.',
    },
    {
      id: 'hs6',
      tipo: 'verdadeiro-falso',
      disciplina: D,
      topico: TOPICOS[1].titulo,
      enunciado: 'A afirmação abaixo é verdadeira ou falsa?',
      afirmacoes: [{ id: 'v1', texto: 'Água da chuva pode ser guardada em recipientes tampados e usada para regar a horta.', verdadeira: true }],
      solucao: 'Guardar a água da chuva economiza água tratada. Os recipientes devem ficar tampados para evitar o mosquito da dengue.',
    },
  ],
}

export const PONTOS_POR_TOPICO = 100
