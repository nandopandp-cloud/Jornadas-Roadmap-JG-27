// Contexto do módulo Lição: lição atual, estado salvo e navegação interna (intro ↔ conteúdo ↔ resultado).
import { createContext, useContext } from 'react'
import type { EstLicao, Licao, ModLicao } from './dados'

export type Visao = { tela: 'intro' | 'conteudo' | 'resultado'; topico?: 'mat' | 'his'; item?: string; modal?: 'topico' | 'parabens' }
/** estados de interface que os atalhos abrem direto (modais, gavetas…) */
export type Ui = {
  topicos?: boolean
  imagem?: boolean
  modal?: 'reprovado' | 'pendentes' | 'topico' | 'parabens'
  solucao?: boolean
  menu?: boolean
  detalhes?: boolean
  estrelas?: number
  lista?: boolean
}

export type LicaoCtx = {
  l: Licao
  e: EstLicao
  mod: ModLicao
  /** muda o estado salvo desta lição (e as preferências do módulo) */
  mudar: (f: (e: EstLicao, mod: ModLicao) => void) => void
  visao: Visao
  irVisao: (v: Visao) => void
  ui: Ui
  /** sai da lição (volta para quem abriu) */
  sair: () => void
}
export const Ctx = createContext<LicaoCtx>(null as unknown as LicaoCtx)
export const useLicao = () => useContext(Ctx)
