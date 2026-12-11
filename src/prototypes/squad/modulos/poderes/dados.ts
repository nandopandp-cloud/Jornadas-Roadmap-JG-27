// Poderes: Luz Cósmica, Missão Arriscada e Cartas da Verdade (Figma rcKoKnF25iNUvN8YbhN0fq).
// Os ids abaixo são usados também pela Prova Genial e pelas Batalhas: não mude.
import type { Conta } from '../../nucleo/dados'

export type PoderId = 'luz-cosmica' | 'missao-arriscada' | 'cartas-da-verdade'

export type Poder = {
  id: PoderId
  nome: string
  /** texto do cartão "Escolha um poder" */
  descricao: string
  /** arte grande (cartão e tile do modal) */
  arte: string
  /** arte pequena (pílula "Ativada", lista de progresso e resultado) */
  mini: string
  /** cor principal, cor clara (pílula ativa) e fundo do cartão selecionado */
  cor: string
  corClara: string
  corFundo: string
  /** modal "<Poder> ativada!" */
  ativado: { titulo: string; texto: string }
  /** como funciona, em passos curtos (página dos poderes) */
  regras: string[]
  /** quando vale a pena usar */
  dica: string
}

export const PODERES: Poder[] = [
  {
    id: 'luz-cosmica',
    nome: 'Luz Cósmica',
    descricao: 'Errou? Sem problemas! Você terá mais uma chance de responder.',
    arte: 'poderes/luz-cosmica',
    mini: 'poderes/luz-cosmica-mini',
    cor: '#e3b226',
    corClara: '#f8eba7',
    corFundo: '#faf0d5',
    ativado: { titulo: 'Luz Cósmica ativada!', texto: 'Se você errar esta questão, poderá responder novamente' },
    regras: ['Ative antes de responder.', 'Se errar, a Luz Cósmica te salva e você tenta de novo.', 'A segunda resposta vale normalmente.'],
    dica: 'Boa para questões em que você está em dúvida entre duas alternativas.',
  },
  {
    id: 'missao-arriscada',
    nome: 'Missão Arriscada',
    descricao: 'Acerte e ganhe o dobro de pontos. Erre e perca o dobro.',
    arte: 'poderes/missao-arriscada',
    mini: 'poderes/missao-arriscada-mini',
    cor: '#f2792b',
    corClara: '#ffdfad',
    corFundo: '#fff1dc',
    ativado: { titulo: 'Missão Arriscada ativada!', texto: 'Você ganha o dobro de pontos se acertar, mas perde o dobro se errar.' },
    regras: ['Ative antes de responder.', 'Acertou: a questão vale o dobro de pontos.', 'Errou: você perde o dobro.'],
    dica: 'Use quando tiver certeza da resposta. Confiança é tudo!',
  },
  {
    id: 'cartas-da-verdade',
    nome: 'Cartas da Verdade',
    descricao: 'Elimine as alternativas erradas e foque na resposta certa.',
    arte: 'poderes/cartas-da-verdade',
    mini: 'poderes/cartas-da-verdade-mini',
    cor: '#9b51e0',
    corClara: '#e6d0ff',
    corFundo: '#f3e8ff',
    ativado: { titulo: 'Cartas da Verdade ativada!', texto: 'As cartas mostraram o caminho! 2 alternativas erradas desapareceram.' },
    regras: ['Ative antes de responder.', 'As cartas eliminam de 0 a 3 alternativas erradas (é sorte!).', 'A alternativa certa nunca some.'],
    dica: 'Ótima quando você não faz ideia por onde começar.',
  },
]

export const PODER = Object.fromEntries(PODERES.map((p) => [p.id, p])) as Record<PoderId, Poder>

/** quantidade inicial de cada poder quando a conta ainda não tem nenhum registrado */
export const QTD_INICIAL = 2

/** quantos poderes de cada tipo o explorador tem (2 de cada se a conta ainda não registrou) */
export function qtdPoderes(c: Conta): Record<PoderId, number> {
  const vazio = !c.poderes || Object.keys(c.poderes).length === 0
  return Object.fromEntries(PODERES.map((p) => [p.id, vazio ? QTD_INICIAL : c.poderes[p.id] ?? 0])) as Record<PoderId, number>
}

/** texto do modal de Cartas da Verdade conforme quantas alternativas sumiram */
export function textoCartas(n: number) {
  if (n === 0) return 'As cartas ficaram em silêncio desta vez… nenhuma alternativa foi eliminada. Confie no seu raciocínio!'
  if (n === 1) return 'As cartas mostraram o caminho! 1 alternativa errada desapareceu.'
  return `As cartas mostraram o caminho! ${n} alternativas erradas desapareceram.`
}

/* ------------------------------------------------------------ área de treino */
export type AltTreino = { id: string; texto: string }
export type QuestaoTreino = { id: string; disciplina: string; apoio?: string; img?: string; fonte?: string; enunciado: string; alternativas: AltTreino[]; correta: string }

export const QUESTOES_TREINO: QuestaoTreino[] = [
  {
    id: 'pt1',
    disciplina: 'Ciências',
    apoio:
      'A poluição atmosférica é uma ameaça silenciosa que afeta diretamente a saúde humana. Os poluentes presentes no ar, como partículas finas, dióxido de enxofre, óxidos de nitrogênio e ozônio, são inalados diariamente por milhões de pessoas em todo o mundo.',
    img: 'poderes/questao-exemplo-poluicao',
    fonte: 'Fonte da imagem: https://br.pinterest.com/pin/705728204095982051. Acesso: 23/04/2024.',
    enunciado: 'Identifique a alternativa que demonstra um impacto na saúde da população causado pela poluição atmosférica.',
    alternativas: [
      { id: 'A', texto: 'A poluição atmosférica pode causar problemas respiratórios, como tosse, falta de ar, bronquite e agravamento da asma.' },
      { id: 'B', texto: 'A poluição atmosférica melhora a qualidade do ar e reduz os riscos de doenças respiratórias.' },
      { id: 'C', texto: 'A poluição atmosférica afeta apenas os animais e não causa impactos na saúde humana.' },
      { id: 'D', texto: 'A poluição atmosférica contribui apenas para o aumento da temperatura, sem relação com doenças.' },
    ],
    correta: 'A',
  },
  {
    id: 'pt2',
    disciplina: 'Matemática',
    apoio: 'Lia dividiu uma pizza em 8 pedaços iguais. Ela comeu 2 pedaços e o irmão dela comeu 3.',
    enunciado: 'Que fração da pizza os dois comeram juntos?',
    alternativas: [
      { id: 'A', texto: '2/8' },
      { id: 'B', texto: '5/8' },
      { id: 'C', texto: '3/8' },
      { id: 'D', texto: '5/16' },
    ],
    correta: 'B',
  },
  {
    id: 'pt3',
    disciplina: 'Ciências',
    apoio: 'Em um ecossistema, os seres vivos dependem uns dos outros para obter energia. Essa relação pode ser representada por uma cadeia alimentar.',
    enunciado: 'Na cadeia alimentar capim → gafanhoto → sapo → cobra, qual ser vivo é o produtor?',
    alternativas: [
      { id: 'A', texto: 'O sapo, porque come o gafanhoto.' },
      { id: 'B', texto: 'A cobra, porque está no fim da cadeia.' },
      { id: 'C', texto: 'O capim, porque produz o próprio alimento pela fotossíntese.' },
      { id: 'D', texto: 'O gafanhoto, porque é o primeiro animal da cadeia.' },
    ],
    correta: 'C',
  },
]

/** pontos-base por questão da área de treino */
export const PONTOS_QUESTAO = 20

/* ------------------------------------------------------------ histórico */
export type UsoPoder = { id: string; poder: PoderId; onde: string; questao: string; resultado: 'acertou' | 'errou' | 'salvo'; quando: string; pontos?: number }

/** usos de exemplo (a Prova Genial "Grande viagem ao Egito" do Figma) */
export const USOS_EXEMPLO: UsoPoder[] = [
  { id: 'u2', poder: 'cartas-da-verdade', onde: 'Prova Genial · Grande viagem ao Egito', questao: 'Questão 5', resultado: 'acertou', quando: '30/06/2026' },
  { id: 'u1', poder: 'luz-cosmica', onde: 'Prova Genial · Grande viagem ao Egito', questao: 'Questão 1', resultado: 'salvo', quando: '30/06/2026' },
  { id: 'u0', poder: 'missao-arriscada', onde: 'Batalha VS · Ciências contra Beatriz', questao: 'Rodada 3', resultado: 'acertou', quando: '24/06/2026', pontos: 40 },
]

/** resultado de exemplo da Prova Genial (Figma: "Grande viagem ao Egito") */
export type StatusQ = 'acertou' | 'errou' | 'parcial'
export const RESULTADO_EXEMPLO: { titulo: string; data: string; questoes: { n: number; status: StatusQ; poder?: PoderId }[]; poderesUsados: number; poderesTotal: number; tempo: string } = {
  titulo: 'Grande viagem ao Egito',
  data: '30/06/2026',
  questoes: [
    { n: 1, status: 'acertou', poder: 'luz-cosmica' },
    { n: 2, status: 'errou' },
    { n: 3, status: 'errou' },
    { n: 4, status: 'errou' },
    { n: 5, status: 'acertou', poder: 'cartas-da-verdade' },
    { n: 6, status: 'parcial' },
    { n: 7, status: 'errou' },
    { n: 8, status: 'errou' },
    { n: 9, status: 'errou' },
    { n: 10, status: 'errou' },
  ],
  poderesUsados: 2,
  poderesTotal: 4,
  tempo: '4h',
}
