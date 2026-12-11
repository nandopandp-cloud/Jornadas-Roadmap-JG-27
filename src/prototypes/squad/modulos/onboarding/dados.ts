// Dados do Onboarding (Figma RYgLn5kskRDcAy7rcIuItY): quiz de 3 perguntas e as 3 nações.

export type NacaoId = 'natuur' | 'yugen' | 'astra'

/** textos do protótipo (versão mais nova) */
export const PERGUNTAS: { texto: string; alternativas: [string, string, string] }[] = [
  { texto: 'Como você se diverte quando não está na escola?', alternativas: ['Leio livros.', 'Jogo videogame.', 'Assisto TV.'] },
  { texto: 'Como seus amigos te descreveriam?', alternativas: ['Uma pessoa inteligente.', 'Uma pessoa criativa.', 'Uma pessoa corajosa.'] },
  { texto: 'Qual é o melhor lugar para aproveitar um domingo de descanso?', alternativas: ['Na praia.', 'No parque.', 'No shopping.'] },
]

/** ordem do carrossel: Natuur → Yugen → Astra → Natuur */
export const ORDEM: NacaoId[] = ['natuur', 'yugen', 'astra']

export type Valor = { rot: string; ic: 'harmonia' | 'instinto' | 'sabedoria' | 'logica' | 'criatividade' | 'curiosidade' | 'coragem' | 'empatia' | 'resiliencia' }

export const NACOES: Record<
  NacaoId,
  { nome: string; cor: string; corClara: string; painel: string; descCor: string; valores: Valor[]; desc: string; particula: string }
> = {
  natuur: {
    nome: 'Natuur',
    cor: '#008f5d',
    corClara: '#14b073',
    painel: 'rgba(0, 20, 13, 0.64)',
    descCor: '#c2d6cf',
    valores: [
      { rot: 'Harmonia', ic: 'harmonia' },
      { rot: 'Instinto', ic: 'instinto' },
      { rot: 'Sabedoria', ic: 'sabedoria' },
    ],
    desc: 'Esta nação acredita que toda forma de vida merece cuidado e que nossas escolhas devem contribuir para um mundo mais equilibrado.',
    particula: '#c8f7a0',
  },
  yugen: {
    nome: 'Yugen',
    cor: '#893de7',
    corClara: '#a160f5',
    painel: 'rgba(16, 6, 34, 0.66)',
    descCor: '#d6cceb',
    valores: [
      { rot: 'Lógica', ic: 'logica' },
      { rot: 'Criatividade', ic: 'criatividade' },
      { rot: 'Curiosidade', ic: 'curiosidade' },
    ],
    desc: 'Esta nação acredita que compreender o mundo é o primeiro passo para transformá-lo e construir novas possibilidades para o futuro.',
    particula: '#e3c8ff',
  },
  astra: {
    nome: 'Astra',
    cor: '#cb5d00',
    corClara: '#e06d0c',
    painel: 'rgba(30, 12, 2, 0.64)',
    descCor: '#ead6c6',
    valores: [
      { rot: 'Coragem', ic: 'coragem' },
      { rot: 'Empatia', ic: 'empatia' },
      { rot: 'Resiliência', ic: 'resiliencia' },
    ],
    desc: 'Esta nação acredita que grandes mudanças acontecem quando pessoas se unem, enfrentam desafios e seguem em frente juntas.',
    particula: '#ffd2a1',
  },
}

/**
 * Regra de recomendação (sugestão do spec): alternativa 1 → Natuur, 2 → Yugen, 3 → Astra.
 * Vence a nação com mais votos; empate → a nação da resposta da pergunta 2.
 */
export function recomendar(respostas: (number | null)[]): NacaoId {
  const votos = [0, 0, 0]
  respostas.forEach((r) => r != null && votos[r]++)
  const max = Math.max(...votos)
  if (max === 0) return 'natuur'
  const lideres = votos.map((v, i) => (v === max ? i : -1)).filter((i) => i >= 0)
  if (lideres.length === 1) return ORDEM[lideres[0]]
  const p2 = respostas[1]
  return p2 != null ? ORDEM[p2] : ORDEM[lideres[0]]
}
