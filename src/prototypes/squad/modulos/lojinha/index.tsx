// Lojinha dentro da Squad: reaproveita o navegável da Lojinha (src/prototypes/lojinha) sem a casca própria.
// Pontos são os da plataforma (resgate desconta no topo); avatar equipado vira o avatar do explorador.
import { useCallback } from 'react'
import { LojinhaEmbutida } from '../../../lojinha'
import { ITEM } from '../../../lojinha/data'
import type { State as EstadoLoja, Inicio } from '../../../lojinha/store'
import { useSquad } from '../../nucleo/estado'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'loja', rot: 'Vitrine' },
  { id: 'avatares', rot: 'Avatares' },
  { id: 'item', rot: 'Detalhe e resgate' },
  { id: 'cartao', rot: 'Meu Cartão' },
  { id: 'historico', rot: 'Histórico' },
  { id: 'resgates', rot: 'Meus Resgates' },
  { id: 'regras', rot: 'Regras' },
]

export default function Lojinha() {
  const { c, set, rota } = useSquad()
  const aoMudarPontos = useCallback(
    (delta: number, motivo: string) =>
      set((x) => {
        x.pontos = Math.max(0, x.pontos + delta)
        x.historico.unshift({ quando: Date.now(), pontos: delta, estrelas: 0, motivo })
      }),
    [set],
  )
  const aoEquipar = useCallback(
    (id: string) =>
      set((x) => {
        x.usuario.avatar = id === 'traje-explorador' ? 'comum/avatar-explorador-padrao' : ITEM[id]?.img ?? x.usuario.avatar
      }),
    [set],
  )
  const aoSalvar = useCallback(
    (s: EstadoLoja) =>
      set((x) => {
        x.mods.lojinha = s
      }),
    [set],
  )
  return (
    <LojinhaEmbutida
      start={(rota.tela as Inicio) ?? 'loja'}
      ligacao={{ pontos: c.pontos, aoMudarPontos, aoEquipar, aoSalvar, salvo: c.mods.lojinha as EstadoLoja | undefined }}
    />
  )
}
