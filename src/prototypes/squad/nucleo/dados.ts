// Conta do explorador de exemplo (estado inicial da Squad).
// Os módulos guardam o próprio estado em `mods` (ver useModulo).

export type Notificacao = { id: string; titulo: string; texto: string; quando: string; lida: boolean; icone: string; destino?: { mod: string; tela?: string; p?: Record<string, unknown> } }
export type TipoAtividade = 'prova-genial' | 'tarefa' | 'raio-x' | 'redacao' | 'projeto' | 'desafio-adaptativo' | 'licao' | 'campeonato' | 'aula-invertida'
export type Atividade = {
  id: string
  tipo: TipoAtividade
  titulo: string
  disciplina: string
  /** texto curto do prazo (ex.: "Entrega em 3 dias") */
  prazo: string
  /** dias até a entrega (ordenação; negativo = atrasada) */
  dias: number
  professor: string
  status: 'nova' | 'andamento' | 'concluida' | 'atrasada' | 'expirada'
  nota?: number
}

/** tipo de atividade → módulo, rótulo, arte e cor (avaliações em azul, atividades em laranja) */
export const TIPOS_ATIVIDADE: Record<TipoAtividade, { mod: string; rot: string; arte: string; avaliacao?: boolean }> = {
  'prova-genial': { mod: 'prova-genial', rot: 'Prova Genial', arte: 'home/atividade-prova-genial', avaliacao: true },
  'raio-x': { mod: 'raio-x', rot: 'Raio-X', arte: 'home/atividade-raio-x', avaliacao: true },
  redacao: { mod: 'redacao', rot: 'Redação', arte: 'home/atividade-redacao' },
  tarefa: { mod: 'tarefas', rot: 'Tarefas', arte: 'home/atividade-tarefa' },
  projeto: { mod: 'projetos', rot: 'Projetos', arte: 'home/atividade-projeto' },
  'desafio-adaptativo': { mod: 'desafio', rot: 'Desafio', arte: 'home/atividade-desafio' },
  licao: { mod: 'licao', rot: 'Lição', arte: 'home/atividade-licao' },
  campeonato: { mod: 'campeonato', rot: 'Campeonato', arte: 'home/atividade-campeonato' },
  'aula-invertida': { mod: 'licao', rot: 'Aula invertida', arte: 'home/atividade-aula-invertida' },
}

export type FaseOlimpiadas = 'abertura' | 'aberta' | 'fechada' | 'finais' | 'venceu' | 'perdeu'
export const FASES_OLIMPIADAS: { id: FaseOlimpiadas; rot: string }[] = [
  { id: 'abertura', rot: 'Abertura (onboarding)' },
  { id: 'aberta', rot: 'Arena aberta' },
  { id: 'fechada', rot: 'Arena fechada (noite)' },
  { id: 'finais', rot: 'Momentos finais' },
  { id: 'venceu', rot: 'Encerrado · nação venceu' },
  { id: 'perdeu', rot: 'Encerrado · nação não venceu' },
]

export type Conta = {
  logado: boolean
  onboardingFeito: boolean
  usuario: { nome: string; nomeCompleto: string; email: string; senha: string; avatar: string; escola: string; turma: string; ano: string; nacao: 'natuur' | 'yugen' | 'astra' }
  pontos: number
  ofensiva: { dias: number; recorde: number; hojeFeito: boolean; protetores: number }
  elo: { pts: number }
  liga: { ativa: boolean; estrelas: number; meta: number; resgatada: boolean; terminaEm: string }
  galaxia: string
  /** Olimpíadas: evento sazonal. Ligado, a plataforma inteira fica restrita à jornada das Olimpíadas */
  olimpiadas: {
    ativa: boolean
    /** fase do evento enquanto ativo */
    fase: FaseOlimpiadas
    /** o evento já aconteceu: a plataforma normal mostra "Olimpíadas · Novo!" com o ranking final */
    encerrou: boolean
    /** selo "Novo!" no item pós-evento (some depois da 1ª visita) */
    novo: boolean
  }
  planetas: Record<string, { nivel: number; total: number }>
  poderes: Record<string, number>
  conquistas: string[]
  notificacoes: Notificacao[]
  atividades: Atividade[]
  historico: { quando: number; pontos: number; estrelas: number; motivo: string }[]
  mods: Record<string, unknown>
}

export const CONTA_INICIAL: Conta = {
  logado: true,
  onboardingFeito: true,
  usuario: {
    nome: 'Franciscleudo',
    nomeCompleto: 'Franciscleudo Andrade Lima',
    email: 'franciscleudo@jovensgenios.com',
    senha: 'Genio@2026',
    avatar: 'comum/avatar-explorador-padrao',
    escola: 'Escola Edebê',
    turma: '6º ano A',
    ano: '6º ano',
    nacao: 'natuur',
  },
  pontos: 245800,
  ofensiva: { dias: 12, recorde: 21, hojeFeito: false, protetores: 2 },
  elo: { pts: 0 },
  liga: { ativa: true, estrelas: 0, meta: 400, resgatada: false, terminaEm: '5 dias 22 horas 05 minutos' },
  galaxia: 'atlas',
  olimpiadas: { ativa: false, fase: 'abertura', encerrou: false, novo: false },
  planetas: {},
  poderes: { 'luz-cosmica': 2, 'missao-arriscada': 2, 'cartas-da-verdade': 2 },
  conquistas: [],
  notificacoes: [
    { id: 'n1', titulo: 'Nova Prova Genial', texto: 'Matemática · Frações e números decimais. Prazo: sexta-feira.', quando: 'há 10 min', lida: false, icone: 'comum/sidebar/escolas.svg', destino: { mod: 'escolas' } },
    { id: 'n2', titulo: 'Você foi desafiado!', texto: 'Beatriz chamou você para uma batalha de Ciências.', quando: 'há 1 h', lida: false, icone: 'comum/sidebar/batalhas.svg', destino: { mod: 'batalhas' } },
    { id: 'n3', titulo: 'A Liga das Estrelas começou', texto: 'Colete 400 estrelas até o fim da temporada e ganhe o Pacote Galáctico.', quando: 'ontem', lida: false, icone: 'comum/sidebar/liga.svg', destino: { mod: 'liga' } },
    { id: 'n4', titulo: 'Sua chama está acesa', texto: '12 dias seguidos! Faça uma atividade hoje para chegar a 13.', quando: 'ontem', lida: true, icone: 'comum/sidebar/flame.svg', destino: { mod: 'ofensiva' } },
    { id: 'n5', titulo: 'Nova narrativa disponível', texto: 'Uma nova história chegou na sua estante.', quando: '2 dias atrás', lida: true, icone: 'comum/sidebar/narrativas.svg', destino: { mod: 'narrativas' } },
  ],
  atividades: [
    { id: 'a1', tipo: 'prova-genial', titulo: 'Frações e números decimais no dia a dia', disciplina: 'Matemática', prazo: 'Entrega em 3hrs', dias: 0, professor: 'Marcos Vieira', status: 'nova' },
    { id: 'a2', tipo: 'redacao', titulo: 'Carta de opinião: celular na escola', disciplina: 'Língua Portuguesa', prazo: 'Entrega amanhã', dias: 1, professor: 'Fernanda Cristina', status: 'andamento' },
    { id: 'a3', tipo: 'tarefa', titulo: 'Ecossistemas e biodiversidade: vida em equilíbrio na natureza', disciplina: 'Ciências', prazo: 'Entrega em 3 dias', dias: 3, professor: 'Fernanda Cristina', status: 'nova' },
    { id: 'a4', tipo: 'projeto', titulo: 'Horta sustentável na escola', disciplina: 'Ciências da Natureza', prazo: 'Entrega em 5 dias', dias: 5, professor: 'Fernanda Cristina', status: 'andamento' },
    { id: 'a5', tipo: 'campeonato', titulo: 'A Revolução Industrial e as mudanças no trabalho', disciplina: 'História', prazo: 'Entrega em 6 dias', dias: 6, professor: 'Paulo Henrique', status: 'nova' },
    { id: 'a6', tipo: 'desafio-adaptativo', titulo: 'Missão espacial: operações com números naturais', disciplina: 'Matemática', prazo: 'Entrega em 8 dias', dias: 8, professor: 'Marcos Vieira', status: 'nova' },
    { id: 'a7', tipo: 'licao', titulo: 'O ciclo da água', disciplina: 'Geografia', prazo: 'Entrega em 9 dias', dias: 9, professor: 'Juliana Prado', status: 'nova' },
    { id: 'a8', tipo: 'raio-x', titulo: 'Raio-X de Língua Portuguesa · 1º bimestre', disciplina: 'Língua Portuguesa', prazo: 'Entrega em 10 dias', dias: 10, professor: 'Fernanda Cristina', status: 'nova' },
    { id: 'a9', tipo: 'tarefa', titulo: 'Análise literária: O Pequeno Príncipe', disciplina: 'Língua Portuguesa', prazo: 'Finalizada', dias: -4, professor: 'Fernanda Cristina', status: 'concluida', nota: 9 },
    { id: 'a10', tipo: 'prova-genial', titulo: 'Equações do 1º grau', disciplina: 'Matemática', prazo: 'Finalizada', dias: -7, professor: 'Marcos Vieira', status: 'concluida', nota: 8.5 },
  ],
  historico: [],
  mods: {},
}
