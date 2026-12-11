// Planetas · navegação entre galáxia → lista → planeta → trilha (compartilhada com o módulo cronograma).
import { useLayoutEffect } from 'react'
import { useSquad } from '../../nucleo/estado'
import { acharPlaneta, ehGalaxia, PLANETA, type GalaxiaId } from './dados'
import { lerEstado, usePlanetas, useSincronizarResumo, type StatusPl } from './estado'
import { Galaxia } from './Galaxia'
import { Lista } from './Lista'
import { Trilha, type Cenario } from './Trilha'
import './planetas.css'

export type TelaGalaxia = { tipo: 'galaxia'; galaxia?: GalaxiaId; destaque?: string; menu?: boolean; dica?: boolean }
export type TelaLista = { tipo: 'lista'; busca?: string; status?: StatusPl[]; menuGalaxias?: boolean; menuFiltro?: boolean }
export type TelaTrilha = { tipo: 'trilha'; planeta?: string; chegada?: boolean; cenario?: Cenario }
export type DefTela = (TelaGalaxia | TelaLista | TelaTrilha) & { rot: string }

export function Navegador({ mod, telas, inicial, planetaPadrao }: { mod: 'planetas' | 'cronograma'; telas: Record<string, DefTela>; inicial: DefTela; planetaPadrao: string }) {
  const { rota, tela, voltar, podeVoltar, c, ir } = useSquad()
  const { mudar } = usePlanetas()
  useSincronizarResumo()

  const t = rota.tela
  const p = rota.p
  const def: DefTela = (t && telas[t]) || inicial
  const chave = `${mod}.${t ?? ''}`
  // aberta por atalho (sem parâmetros): aplica o cenário uma vez só
  const viaAtalho = !p && !!t && !!telas[t] && lerEstado(c).semeado !== chave

  useLayoutEffect(() => {
    if (viaAtalho) mudar((n) => void (n.semeado = chave))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const voltarOu = (alt: () => void) => (podeVoltar ? voltar() : alt())
  // o Planeta da Alfabetização tem jornada própria (módulo alfabetizacao)
  const abrir = (pl: { id: string; galaxia?: string }, alvo: 'planeta' | 'trilha') =>
    pl.id === 'planeta-alfabetizacao' ? ir('alfabetizacao') : tela(alvo, alvo === 'planeta' ? { id: pl.id, galaxia: pl.galaxia } : { id: pl.id })

  if (def.tipo === 'galaxia') {
    const g: GalaxiaId = ehGalaxia(p?.galaxia) ? p.galaxia : ehGalaxia(p?.g) ? (p.g as GalaxiaId) : (def.galaxia ?? (ehGalaxia(c.galaxia) ? c.galaxia : 'atlas'))
    const destaque = acharPlaneta(p?.id)?.id ?? def.destaque
    return (
      <div className="sq-pagina pl-pagina pl-pagina--galaxia">
        <Galaxia
          key={g + (destaque ?? '')}
          galaxiaInicial={g}
          destaque={destaque}
          dropdownAberto={viaAtalho && def.menu}
          dicaAberta={viaAtalho && def.dica}
          aoExplorar={(pl) => abrir(pl, 'planeta')}
          aoLista={() => tela('lista', {})}
        />
      </div>
    )
  }

  if (def.tipo === 'lista')
    return (
      <Lista
        buscaInicial={viaAtalho ? def.busca : undefined}
        statusInicial={viaAtalho ? def.status : undefined}
        menuGalaxias={viaAtalho && def.menuGalaxias}
        menuFiltro={viaAtalho && def.menuFiltro}
        aoVoltar={() => voltarOu(() => tela('galaxia', {}))}
        aoAbrir={(pl) => abrir(pl, 'trilha')}
      />
    )

  const pl = acharPlaneta(p?.id) ?? acharPlaneta(def.planeta) ?? PLANETA[planetaPadrao]
  return (
    <Trilha
      key={pl.id}
      p={pl}
      mod={mod}
      chegada={def.chegada || t === 'planeta'}
      cenario={viaAtalho ? def.cenario : undefined}
      aoVoltar={() => voltarOu(() => tela('galaxia', { g: pl.galaxia, id: pl.id }))}
      aoAbrirPlaneta={(q) => abrir(q, 'trilha')}
    />
  )
}
