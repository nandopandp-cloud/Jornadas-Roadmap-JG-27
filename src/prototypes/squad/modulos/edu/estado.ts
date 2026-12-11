// Estado do Edu guardado na conta (useModulo('edu')): conversas da página cheia e a conversa do drawer.
import { TODAS_CONVERSAS, type Conversa, type Msg } from './dados'

export type EstadoEdu = {
  conversas: Conversa[]
  /** conversa aberta na página cheia (null = tela inicial) */
  atual: string | null
  /** painel "Chats recentes" recolhido */
  recolhido: boolean
  /** conversa do drawer; a chave muda por questão (histórico por questão) */
  painel: { chave: string; msgs: Msg[] }
  /** estado de demonstração pedido por um atalho (ex.: 'ditado', 'resposta') */
  demo?: string | null
}

export const ESTADO_EDU: EstadoEdu = { conversas: TODAS_CONVERSAS, atual: null, recolhido: false, painel: { chave: '', msgs: [] }, demo: null }
