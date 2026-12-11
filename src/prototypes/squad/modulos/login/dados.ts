// Dados de exemplo do Login (Figma hw8ercg1OS1iSVWijxmbIl): ícones do código, carteirinha e cenários do protótipo.

/** ícones da grade do código (2 linhas × 6), na ordem do Figma */
export const ICONES = [
  { id: 'foguete', rot: 'Foguete' },
  { id: 'planeta', rot: 'Planeta' },
  { id: 'estrela', rot: 'Estrela' },
  { id: 'lua', rot: 'Lua' },
  { id: 'alien', rot: 'Alienígena' },
  { id: 'satelite', rot: 'Satélite' },
  { id: 'astronauta', rot: 'Astronauta' },
  { id: 'sol', rot: 'Sol' },
  { id: 'asteroide', rot: 'Asteroide' },
  { id: 'cometa', rot: 'Cometa' },
  { id: 'via-lactea', rot: 'Via Láctea' },
  { id: 'ovni', rot: 'OVNI' },
] as const

export type IconeId = (typeof ICONES)[number]['id']

export const ROTULO_ICONE = Object.fromEntries(ICONES.map((i) => [i.id, i.rot])) as Record<IconeId, string>

/** código certo: o que está impresso na carteirinha de exemplo */
export const CODIGO_CERTO: IconeId[] = ['foguete', 'estrela', 'alien', 'lua', 'planeta', 'cometa']

/** dados da carteirinha (ID de exemplo do Figma) */
export const ID_CARTEIRINHA = '004812'

export const TENTATIVAS_CODIGO = 5
export const PAUSA_CODIGO_SEG = 5 * 60
export const ERROS_ATE_BLOQUEIO = 5
export const BLOQUEIO_SEG = 15 * 60

/** cenário simulado da próxima entrada (vale uma vez e volta ao normal) */
export type Cenario = 'normal' | 'sem-conexao' | 'erro-servidor' | 'pausado'
export const CENARIOS: { id: Cenario; rot: string }[] = [
  { id: 'normal', rot: 'Normal' },
  { id: 'sem-conexao', rot: 'Sem conexão' },
  { id: 'erro-servidor', rot: 'Erro no servidor' },
  { id: 'pausado', rot: 'Acesso pausado' },
]

/** resultado simulado da câmera / leitura do QR Code */
export type CenarioQr = 'ok' | 'camera' | 'nao-reconhecido' | 'nao-funcionou'
export const CENARIOS_QR: { id: CenarioQr; rot: string }[] = [
  { id: 'ok', rot: 'Lê certinho' },
  { id: 'camera', rot: 'Câmera não liga' },
  { id: 'nao-reconhecido', rot: 'QR não reconhecido' },
  { id: 'nao-funcionou', rot: 'QR não funciona' },
]

/** e-mails especiais do protótipo (qualquer senha) */
export const EMAILS_ESPECIAIS: { prefixo: string; cenario: Exclude<Cenario, 'normal'> }[] = [
  { prefixo: 'semrede@', cenario: 'sem-conexao' },
  { prefixo: 'erro@', cenario: 'erro-servidor' },
  { prefixo: 'pausado@', cenario: 'pausado' },
]

/** estado do módulo guardado na conta (sobrevive à navegação) */
export type EstadoLogin = {
  errosEmail: number
  bloqueadoAte: number
  cenario: Cenario
  cenarioQr: CenarioQr
  tentativasCodigo: number
  pausaAte: number
}
export const ESTADO_INICIAL: EstadoLogin = {
  errosEmail: 0,
  bloqueadoAte: 0,
  cenario: 'normal',
  cenarioQr: 'ok',
  tentativasCodigo: TENTATIVAS_CODIGO,
  pausaAte: 0,
}

export const emailValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim())

/** cores de fundo do avatar por nação */
export const COR_NACAO: Record<string, string> = { natuur: '#008f5d', yugen: '#893de7', astra: '#cb5d00' }
