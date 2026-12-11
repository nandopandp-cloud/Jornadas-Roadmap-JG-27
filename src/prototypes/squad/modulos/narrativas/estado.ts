// Contexto do módulo Narrativas: estado salvo (useModulo) + parâmetros da tela atual.
import { createContext, useContext, useEffect, useRef } from 'react'
import type { ModNarr } from './dados'

export type NarrCtx = {
  m: ModNarr
  setM: (f: (m: ModNarr) => void) => void
  /** parâmetros da tela (rota.p mesclado com os padrões do atalho) */
  p: Record<string, unknown>
}
export const Ctx = createContext<NarrCtx>(null as unknown as NarrCtx)
export const useNarr = () => useContext(Ctx)

/** roda uma vez por montagem (protege dos efeitos duplos do StrictMode) */
export function useUmaVez(f: () => void, ativo = true) {
  const feito = useRef(false)
  useEffect(() => {
    if (!ativo || feito.current) return
    feito.current = true
    f()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ativo])
}
