// Lojinha dentro da Squad: reaproveita o navegável da Lojinha (src/prototypes/lojinha) sem a casca própria.
// Pontos são os da plataforma (resgate desconta no topo); avatar equipado vira o avatar do explorador.
import { useCallback, useEffect } from 'react'
import { LojinhaEmbutida } from '../../../lojinha'
import { ITEM, type Item } from '../../../lojinha/data'
import type { State as EstadoLoja, Inicio } from '../../../lojinha/store'
import { useSquad } from '../../nucleo/estado'
import { nacaoItemLoja } from '../perfil/dados'

const NOME_NACAO = { natuur: 'Natuur', astra: 'Astra', yugen: 'Yugen' } as const

export const TELAS: { id: string; rot: string }[] = [
  { id: 'loja', rot: 'Vitrine' },
  { id: 'avatares', rot: 'Avatares' },
  { id: 'item', rot: 'Detalhe e resgate' },
  { id: 'cartao', rot: 'Meu Cartão' },
  { id: 'historico', rot: 'Histórico' },
  { id: 'resgates', rot: 'Meus Resgates' },
  { id: 'regras', rot: 'Regras' },
  { id: 'avatares-natuur', rot: 'Avatares · explorador da Natuur' },
  { id: 'avatares-astra', rot: 'Avatares · explorador da Astra (sem trajes no Figma)' },
  { id: 'avatares-yugen', rot: 'Avatares · explorador da Yugen (sem trajes no Figma)' },
  { id: 'loja-astra', rot: 'Vitrine · explorador da Astra' },
]

export default function Lojinha() {
  const { c, set, rota } = useSquad()
  // atalhos "<tela>-<nação>": trocam a nação do explorador antes de abrir
  const [inicio, nacaoAtalho] = (rota.tela ?? 'loja').split('-') as [Inicio, 'natuur' | 'astra' | 'yugen' | undefined]
  useEffect(() => {
    if (!nacaoAtalho) return
    set((x) => {
      if (x.usuario.nacao === nacaoAtalho) return
      x.usuario.nacao = nacaoAtalho
      x.usuario.avatar = nacaoAtalho === 'natuur' ? 'comum/avatar-explorador-padrao' : `comum/explorador-${nacaoAtalho}`
    })
  }, [nacaoAtalho, set])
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
  // trajes, pets e cenários da Lojinha só existem na arte da Natuur: cada explorador vê os da sua nação + itens neutros
  const nacao = c.usuario.nacao ?? 'natuur'
  const filtroItem = useCallback((it: Item) => {
    const n = nacaoItemLoja(it)
    return n === 'todas' || n === nacao
  }, [nacao])
  const aoSalvar = useCallback(
    (s: EstadoLoja) =>
      set((x) => {
        x.mods.lojinha = s
      }),
    [set],
  )
  return (
    <LojinhaEmbutida
      start={inicio}
      ligacao={{
        pontos: c.pontos,
        aoMudarPontos,
        aoEquipar,
        aoSalvar,
        salvo: c.mods.lojinha as EstadoLoja | undefined,
        filtroItem,
        textoVazio: nacao === 'natuur' ? undefined : `Ainda não há itens desta categoria para a nação ${NOME_NACAO[nacao]}. Novidades chegam em breve!`,
      }}
    />
  )
}
