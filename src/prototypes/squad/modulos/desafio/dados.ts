// Desafio Adaptativo (Figma mo1w7ILiv5XD1HKSWDSJh8): níveis, regras do ciclo, resultados, tópicos e ranking.

export type Nivel = 'B' | 'I' | 'A'
export type Desfecho = 'sobe' | 'fica' | 'desce' | 'completo'

export const RODADAS = 5
export const QUESTOES_RODADA = 10
export const QUESTOES_CURTO = 3

export type InfoNivel = {
  interno: 'Beginner' | 'Intermediate' | 'Advanced'
  nome: string
  cenario: string
  fundo: string
  nave: string
  item: string
  recurso: string
  recursoColetado: string
  meta: number
  metaTexto: [string, string]
  intro: { titulo: string; texto: string }
  missao: string
  comoTitulo: string
  comoTexto: string
  cor: string
  corBorda: string
}

const D = 'desafio-adaptativo/'

export const NIVEIS: Record<Nivel, InfoNivel> = {
  B: {
    interno: 'Beginner',
    nome: 'Prática',
    cenario: 'Base Lunar',
    fundo: D + 'fundo-base-lunar',
    nave: D + 'nave-estacao-reparo',
    item: D + 'item-ferramenta',
    recurso: 'Ferramentas',
    recursoColetado: 'reparos feitos',
    meta: 50,
    metaTexto: ['Você precisa de ', ' de ferramentas para consertar a nave'],
    intro: { titulo: 'Sua nave precisa de reparos!', texto: 'Você precisou retornar à Base Lunar. Utilize as ferramentas para fazer reparos na nave.' },
    missao: 'Responda às questões e junte ferramentas para consertar sua nave.',
    comoTitulo: 'Cada acerto te dá uma ferramenta',
    comoTexto: 'Quanto mais acertos, mais reparos são feitos na nave!',
    cor: '#ffebe7',
    corBorda: '#f5b3ad',
  },
  I: {
    interno: 'Intermediate',
    nome: 'Iniciante',
    cenario: 'Planeta desconhecido',
    fundo: D + 'fundo-planeta-desconhecido',
    nave: D + 'nave-plataforma-pouso',
    item: D + 'item-cristal',
    recurso: 'Cristais',
    recursoColetado: 'cristais coletados',
    meta: 65,
    metaTexto: ['Você precisa de ', ' de cristais para energizar sua nave.'],
    intro: { titulo: 'Você pousou em um Planeta desconhecido!', texto: 'Durante sua exploração espacial, você caiu em um buraco negro e encontrou um planeta desconhecido.' },
    missao: 'Responda às questões e colete cristais para abastecer sua nave.',
    comoTitulo: 'Cada acerto te dá 1 cristal de energia',
    comoTexto: 'Quanto mais você acertar, mais energia sua nave terá!',
    cor: '#ffeccc',
    corBorda: '#f6c27a',
  },
  A: {
    interno: 'Advanced',
    nome: 'Super Desafio',
    cenario: 'Chuva de meteoros',
    fundo: D + 'fundo-chuva-meteoros',
    nave: D + 'nave-escudo-energia',
    item: D + 'item-escudo',
    recurso: 'Escudos',
    recursoColetado: 'escudos ativados',
    meta: 80,
    metaTexto: ['Você precisa de ', ' de escudos para sair do buraco negro'],
    intro: { titulo: 'Uma chuva de meteoros vem em sua direção!', texto: 'Após decolar do planeta desconhecido uma chuva de meteoros cruzou seu caminho' },
    missao: 'Ative os escudos da nave acertando as questões.',
    comoTitulo: 'Cada acerto ativa 1 escudo da nave',
    comoTexto: 'Quanto mais acertos, mais protegida sua nave fica!',
    cor: '#f1e8ff',
    corBorda: '#c9a8f5',
  },
}

/** regra do fluxograma: o nível só muda no fim do ciclo (5 rodadas) */
export function avaliar(nivel: Nivel, pct: number): { desfecho: Desfecho; destino: Nivel } {
  if (nivel === 'I') return pct >= 65 ? { desfecho: 'sobe', destino: 'A' } : pct >= 50 ? { desfecho: 'fica', destino: 'I' } : { desfecho: 'desce', destino: 'B' }
  if (nivel === 'B') return pct >= 50 ? { desfecho: 'sobe', destino: 'I' } : { desfecho: 'fica', destino: 'B' }
  return pct >= 80 ? { desfecho: 'completo', destino: 'A' } : pct >= 65 ? { desfecho: 'fica', destino: 'A' } : { desfecho: 'desce', destino: 'I' }
}

export type InfoResultado = { nave: string; titulo: string; texto: string; botao: string; fundo: string }

/** os 8 resultados de ciclo do Figma */
export const RESULTADOS: Record<string, InfoResultado> = {
  'B-sobe': { nave: D + 'nave-em-voo', titulo: 'Reparos concluídos!', texto: 'Você fez os reparos necessários na nave e já pode voltar a explorar o universo.', botao: 'Continuar', fundo: NIVEIS.I.fundo },
  'B-fica': { nave: D + 'nave-estacao-reparo', titulo: 'Sua nave ainda precisa de reparos!', texto: 'Os ajustes na nave ainda não foram suficientes. Permaneça na Base Lunar para realizar os reparos necessários.', botao: 'Tentar novamente', fundo: NIVEIS.B.fundo },
  'I-sobe': { nave: D + 'nave-em-voo', titulo: 'Energia suficiente!', texto: 'Sua nave reuniu energia suficiente para deixar o planeta desconhecido. Agora você seguirá para uma região ainda mais desafiadora da galáxia.', botao: 'Continuar', fundo: NIVEIS.A.fundo },
  'I-fica': { nave: D + 'nave-plataforma-pouso', titulo: 'Quase lá!', texto: 'Você coletou vários cristais, mas sua nave precisa de mais energia para seguir viagem. Continue explorando este planeta.', botao: 'Tentar novamente', fundo: NIVEIS.I.fundo },
  'I-desce': { nave: D + 'nave-estacao-reparo', titulo: 'Sua nave precisa de reparos!', texto: 'Esta rota apresentou danos inesperados. Retorne à Base Lunar para fazer os reparos antes de continuar.', botao: 'Ir para Base Lunar', fundo: NIVEIS.B.fundo },
  'A-completo': { nave: D + 'nave-portal-buraco-negro', titulo: 'Escudos ativados com sucesso!', texto: 'Sua nave atravessou a chuva de meteoros, escapou do buraco negro e completou a jornada com sucesso. Agora é hora de voltar para casa!', botao: 'Continuar', fundo: D + 'fundo-buraco-negro' },
  'A-fica': { nave: D + 'nave-escudo-energia', titulo: 'Quase lá!', texto: 'Você ativou os escudos, mas a quantidade de meteoros ainda é muito grande. Ative mais escudos para superar o desafio.', botao: 'Tentar novamente', fundo: NIVEIS.A.fundo },
  'A-desce': { nave: D + 'nave-em-voo', titulo: 'A chuva de meteoros está muito forte!', texto: 'Volte para o planeta desconhecido para coletar mais recursos.', botao: 'Ir para planeta', fundo: NIVEIS.I.fundo },
}

/* ------------------------------------------------------------------ atividade */
export const ATIVIDADE = {
  titulo: 'Grande viagem ao Egito',
  professor: 'Fernando Rodrigues',
  iniciais: 'FA',
  mensagem: ['Chegou a hora de mostrar tudo o que vocês aprenderam!', 'Tenho certeza de que vocês vão se sair muito bem. Divirtam-se resolvendo os desafios!', 'Boa prova! 🌟'],
  imagem: 'licao/foto-piramides-giza',
  comeca: '01/06/2026 às 08:00h',
  termina: '30/06/2026 às 23:59h',
  finalizada: '30/06/2026',
  topicoQuiz: 'Pirâmides: geometria espacial e suas aplicações',
}

export const TOPICOS: { disciplina: string; cor: string; arte: string; topico: string; banco: string }[] = [
  { disciplina: 'Matemática', cor: '#d31510', arte: 'treinos/disciplinas/matematica', topico: 'Pirâmides: geometria espacial e suas aplicações', banco: 'matematica' },
  { disciplina: 'História', cor: '#d8a31c', arte: 'treinos/disciplinas/historia', topico: 'As pirâmides do Egito', banco: 'historia' },
  { disciplina: 'Ciências da natureza', cor: '#008f5d', arte: 'treinos/disciplinas/ciencias-da-natureza', topico: 'Ecossistemas e biodiversidade no deserto do Saara', banco: 'ciencias' },
  { disciplina: 'Geografia', cor: '#3892f3', arte: 'treinos/disciplinas/geografia', topico: 'Localização e relevo do Egito Antigo', banco: 'geografia' },
  { disciplina: 'Português', cor: '#e46f00', arte: 'treinos/disciplinas/portugues', topico: 'Interpretação de textos sobre civilizações antigas', banco: 'portugues' },
]

/* ------------------------------------------------------------------ ranking */
export type Aluno = { nome: string; questoes: number; seg: number; avatar: string; voce?: boolean }

const AV = { roxo: D + 'astronauta-roxo', verde: 'comum/explorador-natuur', laranja: 'comum/explorador-astra', azul: 'comum/explorador-yugen' }
const s = (m: number, sec: number, h = 0) => h * 3600 + m * 60 + sec

/** turma — números do Figma (ordenada por menos questões até concluir o Super Desafio; desempate: menor tempo) */
export const TURMA: Aluno[] = [
  { nome: 'Lucas Santos', questoes: 20, seg: s(18, 42), avatar: AV.roxo },
  { nome: 'Kauê Rufino', questoes: 20, seg: s(21, 5), avatar: AV.verde },
  { nome: 'Lucas Ferreira', questoes: 22, seg: s(19, 30), avatar: AV.roxo },
  { nome: 'Ana Oliveira', questoes: 22, seg: s(24, 10), avatar: AV.verde },
  { nome: 'Pedro Lima', questoes: 25, seg: s(26, 48), avatar: AV.laranja },
  { nome: 'Maria Silva', questoes: 25, seg: s(31, 15), avatar: AV.roxo },
  { nome: 'João Almeida', questoes: 28, seg: s(29, 3), avatar: AV.laranja },
  { nome: 'Isabela Costa', questoes: 28, seg: s(5, 12, 1), avatar: AV.laranja },
  { nome: 'Gabriel Souza', questoes: 29, seg: s(33, 40), avatar: AV.verde },
  { nome: 'Sofia Pereira', questoes: 30, seg: s(41, 6), avatar: AV.azul },
  { nome: 'Rafael Mendes', questoes: 34, seg: s(44, 20), avatar: AV.azul },
  { nome: 'Beatriz Rocha', questoes: 36, seg: s(52, 9), avatar: AV.roxo },
  { nome: 'Thiago Nunes', questoes: 40, seg: s(48, 33), avatar: AV.laranja },
  { nome: 'Larissa Melo', questoes: 45, seg: s(58, 1), avatar: AV.verde },
  { nome: 'Caio Duarte', questoes: 52, seg: s(12, 45, 1), avatar: AV.azul },
]

/** Figma: o estudante em 11º, 32 questões, 38m 14s */
export const VOCE_PADRAO = { questoes: 32, seg: s(38, 14) }

export const tempo = (seg: number) => {
  const h = Math.floor(seg / 3600)
  const m = Math.floor((seg % 3600) / 60)
  const ss = seg % 60
  const p = (n: number) => String(n).padStart(2, '0')
  return h ? `${h}h ${p(m)}m ${p(ss)}s` : `${p(m)}m ${p(ss)}s`
}

/** ranking com o estudante inserido na posição certa */
export function montarRanking(voce: Aluno | null): Aluno[] {
  const l = [...TURMA]
  if (voce) l.push(voce)
  return l.sort((a, b) => a.questoes - b.questoes || a.seg - b.seg)
}
export const posicaoDe = (voce: Aluno) => montarRanking(voce).findIndex((a) => a.voce) + 1
