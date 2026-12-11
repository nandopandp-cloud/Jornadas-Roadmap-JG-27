// Liga das Estrelas: missões semanais, estrelas, ranking (nações e alunos), baú de recompensas e fim de temporada.
// Atalhos: #/p/squad?screen=liga.<tela> (ver TELAS). Estado do módulo em c.mods.liga (ver regras.ts).
import { useEffect, useLayoutEffect, useRef } from 'react'
import { useSquad } from '../../nucleo/estado'
import type { Conta } from '../../nucleo/dados'
import type { Recorte } from './dados'
import { FluxoBau, type FaseBau } from './recompensas'
import { MISSOES, estadoLiga, ligaDe, type Nacao } from './regras'
import { Principal, aplicarSemana, mudarLiga } from './telas-principal'
import { Fim, Onboarding, Resultado } from './telas-temporada'
import './liga.css'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'onboarding-1', rot: 'Onboarding 1 · Boas-vindas' },
  { id: 'onboarding-2', rot: 'Onboarding 2 · Estrelas e ranking' },
  { id: 'onboarding-3', rot: 'Onboarding 3 · Início da corrida' },
  { id: 'onboarding-4', rot: 'Onboarding 3 · Temporada de Halloween' },
  { id: 'missoes', rot: 'Missões (estado atual)' },
  { id: 'missoes-inicial', rot: 'Missões · inicial, ranking vazio' },
  { id: 'missoes-progresso', rot: 'Missões · em progresso (a coletar, continuar, começar, coletada)' },
  { id: 'missoes-yugen', rot: 'Missões · nação Yugen' },
  { id: 'missoes-astra', rot: 'Missões · nação Astra' },
  { id: 'bau-liberado', rot: 'Missões · recompensa desbloqueada' },
  { id: 'missoes-coletadas', rot: 'Missões · semana finalizada' },
  { id: 'missoes-1o-lugar', rot: 'Missões · semana finalizada e 1º lugar' },
  { id: 'como-funciona', rot: 'Modal Como funciona' },
  { id: 'ranking-nacoes', rot: 'Ranking · todas as nações' },
  { id: 'ranking-nacoes-vazio', rot: 'Ranking · nações vazio' },
  { id: 'ranking-alunos', rot: 'Ranking · sua nação' },
  { id: 'ranking-escola', rot: 'Ranking · sua escola' },
  { id: 'ranking-ano', rot: 'Ranking · seu ano letivo' },
  { id: 'ranking-turma', rot: 'Ranking · sua turma' },
  { id: 'ranking-top3', rot: 'Ranking · você no pódio' },
  { id: 'ranking-alunos-vazio', rot: 'Ranking · alunos vazio' },
  { id: 'bau', rot: 'Baú semanal · abertura' },
  { id: 'recompensas', rot: 'Recompensas · itens' },
  { id: 'visualizador', rot: 'Recompensas · visualizador de item' },
  { id: 'pacote', rot: 'Pacote Galáctico' },
  { id: 'carta', rot: 'Carta a revelar' },
  { id: 'carta-revelada', rot: 'Carta revelada' },
  { id: 'panorama', rot: 'Panorama do cenário' },
  { id: 'fim', rot: 'Fim do evento · Momentos finais' },
  { id: 'resultado', rot: 'Resultado final' },
  { id: 'resultado-natuur-yugen-astra', rot: 'Resultado · 1º Natuur 2º Yugen 3º Astra' },
  { id: 'resultado-natuur-astra-yugen', rot: 'Resultado · 1º Natuur 2º Astra 3º Yugen' },
  { id: 'resultado-yugen-natuur-astra', rot: 'Resultado · 1º Yugen 2º Natuur 3º Astra' },
  { id: 'resultado-yugen-astra-natuur', rot: 'Resultado · 1º Yugen 2º Astra 3º Natuur' },
  { id: 'resultado-astra-yugen-natuur', rot: 'Resultado · 1º Astra 2º Yugen 3º Natuur' },
  { id: 'resultado-astra-natuur-yugen', rot: 'Resultado · 1º Astra 2º Natuur 3º Yugen' },
  { id: 'bau-final', rot: 'Baú final da temporada' },
]

const FLUXO: Record<string, FaseBau> = {
  bau: 'abrindo',
  recompensas: 'itens',
  visualizador: 'visualizador',
  pacote: 'pacote',
  carta: 'carta',
  'carta-revelada': 'revelada',
  panorama: 'panorama',
}

/** estado da conta exigido por cada atalho (aplicado uma vez por rota) */
function preset(t: string, c: Conta): ((x: Conta) => void) | null {
  const visto = (x: Conta) => mudarLiga(x, (m) => (m.onboarding = true))
  const comEstrelas = (x: Conta) => x.liga.estrelas === 0 && aplicarSemana(x, 'progresso')
  if (t === 'onboarding-4') return (x) => mudarLiga(x, (m) => (m.temporada = 'halloween'))
  if (t === 'missoes' || t === 'ranking' || t === 'como-funciona') return ligaDe(c).onboarding ? null : visto
  if (t === 'missoes-inicial') return (x) => aplicarSemana(x, 'inicial')
  if (t === 'missoes-progresso') return (x) => aplicarSemana(x, 'progresso')
  if (t === 'bau-liberado') return (x) => aplicarSemana(x, 'pronto')
  if (t === 'missoes-coletadas') return (x) => aplicarSemana(x, 'coletado')
  if (t === 'missoes-1o-lugar' || t === 'ranking-top3')
    return (x) => {
      aplicarSemana(x, 'coletado')
      mudarLiga(x, (m) => (m.lider = true))
    }
  const nac = t.match(/^missoes-(natuur|yugen|astra)$/)
  if (nac)
    return (x) => {
      aplicarSemana(x, 'progresso')
      x.usuario.nacao = nac[1] as Nacao
    }
  if (t === 'ranking-nacoes-vazio' || t === 'ranking-alunos-vazio')
    return (x) => {
      aplicarSemana(x, 'inicial')
      mudarLiga(x, (m) => (m.rankingVazio = true))
    }
  if (t.startsWith('ranking-'))
    return (x) => {
      visto(x)
      comEstrelas(x)
    }
  if (t === 'fim')
    return (x) => {
      comEstrelas(x)
      mudarLiga(x, (m) => {
        m.onboarding = true
        m.fase = 'apuracao'
        m.finalColetada = false
      })
    }
  if (t === 'resultado' || t.startsWith('resultado-') || t === 'bau-final')
    return (x) => {
      if (x.liga.estrelas === 0) aplicarSemana(x, 'coletado')
      mudarLiga(x, (m) => {
        m.onboarding = true
        m.fase = 'resultado'
        if (t === 'bau-final') m.finalColetada = false
      })
    }
  if (FLUXO[t]) return estadoLiga(c) === 'pronto' ? null : (x) => aplicarSemana(x, 'pronto')
  return null
}

const RECORTE: Record<string, Recorte> = {
  'ranking-nacoes': 'nacoes',
  'ranking-nacoes-vazio': 'nacoes',
  'ranking-alunos': 'nacao',
  'ranking-alunos-vazio': 'nacao',
  'ranking-escola': 'escola',
  'ranking-ano': 'ano',
  'ranking-turma': 'turma',
  'ranking-top3': 'turma',
}

export default function Modulo() {
  const { c, set, rota, tela, voltar, podeVoltar, aviso } = useSquad()
  const t = rota.tela ?? ''
  const aplicados = useRef(new WeakSet<object>())
  const fn = aplicados.current.has(rota) ? null : preset(t, c)

  useLayoutEffect(() => {
    if (aplicados.current.has(rota)) return
    aplicados.current.add(rota)
    if (fn) set(fn)
  })

  // missão aberta em outra jornada: ao voltar para a Liga, conta +1 no avanço
  const contou = useRef(false)
  useEffect(() => {
    const m = ligaDe(c)
    if (contou.current || !m.pendente) return
    contou.current = true
    const ms = MISSOES.find((x) => x.id === m.pendente)
    set((x) =>
      mudarLiga(x, (mm) => {
        if (ms && mm.missoes[ms.id].feito < ms.meta) mm.missoes[ms.id].feito += 1
        mm.pendente = null
      }),
    )
    if (ms) {
      const feito = Math.min(ms.meta, m.missoes[ms.id].feito + 1)
      if (feito >= ms.meta) aviso('ok', 'Missão concluída!', `${ms.titulo}: colete suas ${ms.estrelas} estrelas.`)
      else aviso('ok', 'Missão avançou!', `${ms.feitoTxt}: ${feito}/${ms.meta}.`)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (fn) return null
  const m = ligaDe(c)

  // onboarding
  const passo = t.match(/^onboarding-(\d)$/)
  if (passo) return <Onboarding key={t} passo={Math.max(0, Math.min(3, +passo[1] - 1))} />
  if (t === 'onboarding-halloween') return <Onboarding key={t} passo={3} />
  if (!t && !m.onboarding) return <Onboarding passo={0} />

  // fim de temporada
  if (t === 'fim' || (!t && m.fase === 'apuracao')) return <Fim />
  const ordem = t.match(/^resultado-(natuur|yugen|astra)-(natuur|yugen|astra)-(natuur|yugen|astra)$/)
  if (t === 'resultado' || ordem || (!t && m.fase === 'resultado'))
    return <Resultado key={t} ordem={ordem ? (ordem.slice(1, 4) as Nacao[]) : undefined} />

  // baú semanal e final
  if (FLUXO[t] || t === 'bau-final') {
    const final = t === 'bau-final'
    return (
      <FluxoBau
        key={t}
        fundo="liga-das-estrelas/fundo-bau-liga"
        inicio={final ? 'abrindo' : FLUXO[t]}
        voltarRot="Voltar para a Liga"
        aoRevelarCarta={() => set((x) => mudarLiga(x, (mm) => (mm.cartaRevelada = true)))}
        aoColetar={() => {
          set((x) => {
            if (!final) x.liga.resgatada = true
            mudarLiga(x, (mm) => {
              if (final) mm.finalColetada = true
              mm.recompensas = Array.from(new Set([...mm.recompensas, 'traje-halloween', 'fundo-halloween', 'carta-sylvaris-prime']))
            })
          })
          aviso('ok', 'Recompensas coletadas!', 'Você pode ver as recompensas no seu perfil.')
          tela(final ? 'resultado' : 'missoes')
        }}
        aoSair={() => (podeVoltar ? voltar() : tela(final ? 'resultado' : 'missoes'))}
      />
    )
  }

  // página principal (Missões | Ranking)
  const aba = t.startsWith('ranking') ? 'ranking' : 'missoes'
  return <Principal key={t} abaInicial={aba} recorteInicial={RECORTE[t] ?? 'nacoes'} comoInicial={t === 'como-funciona'} />
}
