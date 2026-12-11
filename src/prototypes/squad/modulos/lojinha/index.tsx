// Lojinha dentro da Squad: reaproveita o navegável da Lojinha (src/prototypes/lojinha) sem a casca própria.
// Pontos são os da plataforma (resgate desconta no topo); avatar equipado vira o avatar do explorador.
// Catálogo: os MESMOS itens do editor de avatar (assets do Drive da nação do explorador: personagens, Yunaras,
// efeitos e cenários), mais os itens físicos e de personalização da jornada da Lojinha.
import { useCallback, useEffect, useMemo } from 'react'
import { LojinhaEmbutida } from '../../../lojinha'
import { ITENS, MOV_TRAJE, RESGATE_TRAJE, type CategoriaId, type Item, type Raridade as RaridadeLoja } from '../../../lojinha/data'
import type { State as EstadoLoja, Inicio } from '../../../lojinha/store'
import { useSquad } from '../../nucleo/estado'
import { arte } from '../../nucleo/ui'
import { avatarDe, chaveLoja, itemDaLoja, resgateEmProcessamento, resgatesIniciais, vitrineLoja, type ItemAvatar, type Nacao } from '../perfil/dados'

const CAT_DA_ABA: Record<ItemAvatar['aba'], CategoriaId> = { personagem: 'avatares', pets: 'pets', efeitos: 'personalizacao', fundo: 'backgrounds' }
const RAR: Record<ItemAvatar['raridade'], RaridadeLoja> = { comum: 'comum', raro: 'raro', lendario: 'lendario', especial: 'epico' }
const COR: Record<Nacao, string> = { natuur: '#dbf5f3', astra: '#fef2e2', yugen: '#f1e8fd' }
const DESC: Record<ItemAvatar['aba'], string> = {
  personagem: 'Um novo visual para o seu explorador, feito para a sua nação. Depois do resgate, aparece no editor de avatar do seu perfil.',
  pets: 'Uma Yunara para acompanhar você em todas as missões. Depois do resgate, escolha ela na aba Pets do editor de avatar.',
  efeitos: 'Um efeito animado por cima do fundo do seu perfil. Depois do resgate, escolha ele na aba Efeitos do editor de avatar.',
  fundo: 'Um cenário para o fundo do seu perfil de explorador. Depois do resgate, escolha ele na aba Fundo do editor de avatar.',
}
/** item do editor → item da Lojinha */
function paraLoja(it: ItemAvatar, n: Nacao, k: number): Item {
  const efeito = it.aba === 'efeitos'
  return {
    id: it.loja!,
    nome: efeito ? `Efeito ${it.nome}` : it.nome,
    cat: CAT_DA_ABA[it.aba],
    raridade: RAR[it.raridade],
    pontos: it.preco ?? 30000,
    img: arte(it.arte ?? ''),
    foto: it.aba === 'fundo' || efeito,
    // o efeito é uma camada transparente: aparece sobre um fundo escuro
    fundo: efeito ? '#2a2350' : COR[n],
    tipo: 'digital',
    descricao: DESC[it.aba],
    novo: 200 - k,
  }
}
/** catálogo da nação: assets do Drive + cards, personalização e recompensas da jornada da Lojinha */
function catalogoDa(n: Nacao) {
  const drive = vitrineLoja(n).map((it, k) => paraLoja(it, n, k))
  const outros = ITENS.filter((i) => i.cat === 'cards' || i.cat === 'personalizacao' || i.cat === 'recompensas')
  const destaques = [`drive-${n}-ferias-explorador`, `drive-${n}-pijama-tigre`, 'drive-cenario-reino-do-gelo', 'cards-estelar']
  return { itens: [...drive, ...outros], destaques }
}
/** resgates e movimentações de exemplo com os itens desta vitrine */
function ajustarInicio(n: Nacao) {
  return (s: EstadoLoja): EstadoLoja => {
    const ini = resgatesIniciais(n)
    const proc = resgateEmProcessamento(n)
    const yunara = itemDaLoja(ini[2].item)!
    const resgates = s.resgates.map((r) => (r.id === RESGATE_TRAJE.id ? { ...r, item: proc.loja!, pontos: proc.preco!, img: undefined } : ini.find((x) => x.id === r.id) ?? r))
    const movs = s.movs.map((m) =>
      m.id === MOV_TRAJE.id ? { ...m, desc: proc.nome, valor: -proc.preco! } : m.id === 'm4' ? { ...m, desc: 'Campus', valor: -ini[0].pontos } : m.id === 'm7' ? { ...m, desc: yunara.nome, valor: -yunara.preco! } : m,
    )
    const view = s.view.id === 'item' ? { ...s.view, item: proc.loja! } : s.view
    return { ...s, view, resgates, movs, avatar: '', favoritos: [`drive-${n}-pijama-tigre`] }
  }
}


export const TELAS: { id: string; rot: string }[] = [
  { id: 'loja', rot: 'Vitrine' },
  { id: 'avatares', rot: 'Avatares' },
  { id: 'item', rot: 'Detalhe e resgate' },
  { id: 'cartao', rot: 'Meu Cartão' },
  { id: 'historico', rot: 'Histórico' },
  { id: 'resgates', rot: 'Meus Resgates' },
  { id: 'regras', rot: 'Regras' },
  { id: 'avatares-natuur', rot: 'Avatares · explorador da Natuur' },
  { id: 'avatares-astra', rot: 'Avatares · explorador da Astra' },
  { id: 'avatares-yugen', rot: 'Avatares · explorador da Yugen' },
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
        const it = itemDaLoja(id)
        if (it?.aba === 'personagem') x.usuario.avatar = avatarDe(it)
      }),
    [set],
  )
  const nacao: Nacao = c.usuario.nacao ?? 'natuur'
  const catalogo = useMemo(() => catalogoDa(nacao), [nacao])
  const ajustar = useMemo(() => ajustarInicio(nacao), [nacao])
  const aoSalvar = useCallback(
    (s: EstadoLoja) =>
      set((x) => {
        x.mods[chaveLoja(nacao)] = s
      }),
    [set, nacao],
  )
  return (
    <LojinhaEmbutida
      key={nacao}
      start={inicio}
      ligacao={{
        pontos: c.pontos,
        aoMudarPontos,
        aoEquipar,
        aoSalvar,
        salvo: c.mods[chaveLoja(nacao)] as EstadoLoja | undefined,
        catalogo,
        ajustarInicio: ajustar,
      }}
    />
  )
}
