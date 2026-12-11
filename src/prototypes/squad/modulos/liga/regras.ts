// Regras da Liga das Estrelas.
// Leve de propósito: a Home importa daqui para desenhar o cartão da Liga.
import type { Conta } from '../../nucleo/dados'

export type FaseLiga = 'inicial' | 'progresso' | 'pronto' | 'coletado' | 'inativa'

/**
 * Situação da semana na Liga:
 * - inativa: sem temporada (ou temporada encerrada)
 * - coletado: baú semanal já resgatado
 * - pronto: estrelas ≥ meta e baú ainda fechado
 * - progresso: já tem estrelas
 * - inicial: nenhuma estrela ainda
 */
export function estadoLiga(c: Conta): FaseLiga {
  const l = c.liga
  if (!l.ativa) return 'inativa'
  if (l.resgatada) return 'coletado'
  if (l.estrelas >= l.meta) return 'pronto'
  if (l.estrelas > 0) return 'progresso'
  return 'inicial'
}

export type MissaoId = 'narrativa' | 'treino' | 'batalha-solo' | 'batalha-vs'

export type Missao = {
  id: MissaoId
  categoria: string
  titulo: string
  descricao: string
  meta: number
  estrelas: number
  icone: string
  iconeCinza: string
  /** módulo da Squad que abre ao começar */
  destino: { mod: string; tela?: string; p?: Record<string, unknown> }
  /** como contamos o avanço (aviso ao voltar) */
  feitoTxt: string
}

const l = (n: string) => `liga-das-estrelas/${n}`

/** 4 missões semanais (100 estrelas cada; 400 abre o baú) */
export const MISSOES: Missao[] = [
  {
    id: 'narrativa',
    categoria: 'Narrativa',
    titulo: 'Leitor Veloz',
    descricao: 'Leia 1 Narrativa',
    meta: 1,
    estrelas: 100,
    icone: 'comum/sidebar/narrativas.svg',
    iconeCinza: l('missao-narrativa-cinza'),
    destino: { mod: 'narrativas', p: { origem: 'liga' } },
    feitoTxt: 'Narrativa lida',
  },
  {
    id: 'treino',
    categoria: 'Treino',
    titulo: 'Treinamento Estelar',
    descricao: 'Complete 2 Treinos',
    meta: 2,
    estrelas: 100,
    icone: l('missao-treino'),
    iconeCinza: l('missao-treino-cinza'),
    destino: { mod: 'treinos', p: { origem: 'liga' } },
    feitoTxt: 'Treino completo',
  },
  {
    id: 'batalha-solo',
    categoria: 'Batalha Solo',
    titulo: 'Desvendando Mistérios',
    descricao: 'Vença 1 Batalha Solo',
    meta: 1,
    estrelas: 100,
    icone: l('missao-batalha-solo'),
    iconeCinza: l('missao-batalha-solo-cinza'),
    destino: { mod: 'batalhas', p: { modo: 'solo', origem: 'liga' } },
    feitoTxt: 'Batalha Solo vencida',
  },
  {
    id: 'batalha-vs',
    categoria: 'Batalha VS',
    titulo: 'Lutador das Estrelas',
    descricao: 'Vença 1 Batalha VS',
    meta: 1,
    estrelas: 100,
    icone: l('missao-batalha-vs'),
    iconeCinza: l('missao-batalha-vs-cinza'),
    destino: { mod: 'batalhas', p: { modo: 'vs', origem: 'liga' } },
    feitoTxt: 'Batalha VS vencida',
  },
]

export type Nacao = 'natuur' | 'yugen' | 'astra'

/** estado próprio do módulo guardado em c.mods.liga */
export type EstadoLiga = {
  /** onboarding de 3 passos já visto */
  onboarding: boolean
  /** passo 3 do onboarding: temporada padrão ou de Halloween */
  temporada: 'padrao' | 'halloween'
  /** avanço e coleta de cada missão */
  missoes: Record<MissaoId, { feito: number; coletada: boolean }>
  /** missão aberta em outra jornada: ao voltar para a Liga, conta +1 */
  pendente: MissaoId | null
  /** início de temporada: ninguém pontuou ainda (ranking vazio) */
  rankingVazio: boolean
  /** cenário do ranking em que o explorador pode liderar (atalho "1º lugar") */
  lider: boolean
  /** corrida em andamento, apuração ("Momentos finais") ou resultado publicado */
  fase: 'corrida' | 'apuracao' | 'resultado'
  /** recompensa final (fim da temporada) coletada */
  finalColetada: boolean
  /** pacote galáctico já aberto (carta revelada) */
  cartaRevelada: boolean
  /** recompensas recebidas (vão para o perfil) */
  recompensas: string[]
}

export const LIGA_INICIAL: EstadoLiga = {
  onboarding: false,
  temporada: 'padrao',
  missoes: {
    narrativa: { feito: 0, coletada: false },
    treino: { feito: 0, coletada: false },
    'batalha-solo': { feito: 0, coletada: false },
    'batalha-vs': { feito: 0, coletada: false },
  },
  pendente: null,
  rankingVazio: false,
  lider: false,
  fase: 'corrida',
  finalColetada: false,
  cartaRevelada: false,
  recompensas: [],
}

/** estado do módulo lido da conta (com padrões) */
export const ligaDe = (c: Conta): EstadoLiga => ({ ...LIGA_INICIAL, ...((c.mods.liga as Partial<EstadoLiga> | undefined) ?? {}) })

export type SituacaoMissao = 'comecar' | 'continuar' | 'coletar' | 'coletada'
export function situacaoMissao(m: Missao, s: { feito: number; coletada: boolean }): SituacaoMissao {
  if (s.coletada) return 'coletada'
  if (s.feito >= m.meta) return 'coletar'
  if (s.feito > 0) return 'continuar'
  return 'comecar'
}
