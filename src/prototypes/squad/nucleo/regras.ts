// Regra única de pontos da plataforma (decisão do usuário, 11/12/2026):
// todo quiz, em qualquer modalidade, vale 10 pontos por acerto e +10 de bônus quando acerta todas.
// Parcial (discursiva) vale metade. Estrelas da Liga NÃO vêm de quiz: só das missões da Liga.

export const PONTOS_ACERTO = 10
export const BONUS_PERFEITO = 10

/** pontos de um quiz: acertos × 10 (+ parciais × 5) e +10 se acertou todas */
export function pontosQuiz(acertos: number, total: number, parciais = 0) {
  const base = acertos * PONTOS_ACERTO + parciais * Math.round(PONTOS_ACERTO / 2)
  const bonus = total > 0 && acertos === total ? BONUS_PERFEITO : 0
  return { base, bonus, total: base + bonus }
}
