// Estado global da Squad: conta do explorador, navegação entre módulos, avisos e recompensas.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { CONTA_INICIAL, type Conta, type FaseOlimpiadas } from './dados'

export type Rota = { mod: string; tela?: string; p?: Record<string, unknown> }
export type AvisoT = { id: number; tipo: 'ok' | 'erro' | 'aviso' | 'info' | 'premio'; titulo: string; texto?: string; icone?: string }
/** `estrelas` só valem com `liga: true`: estrelas da Liga vêm apenas das missões da área da Liga */
export type Premio = { pontos?: number; estrelas?: number; motivo?: string; silencioso?: boolean; liga?: boolean }

type Ctx = {
  c: Conta
  /** muda a conta (recebe uma cópia mutável) */
  set: (f: (c: Conta) => void) => void
  rota: Rota
  /** navega para um módulo (e tela/parâmetros) */
  ir: (mod: string, tela?: string, p?: Record<string, unknown>) => void
  /** troca só a tela dentro do módulo atual */
  tela: (tela: string, p?: Record<string, unknown>) => void
  voltar: () => void
  podeVoltar: boolean
  aviso: (tipo: AvisoT['tipo'], titulo: string, texto?: string, icone?: string) => void
  avisos: AvisoT[]
  fecharAviso: (id: number) => void
  /** soma pontos/estrelas, atualiza elo e liga, mostra o aviso de recompensa */
  premiar: (p: Premio) => void
  /** último ganho (a barra superior anima) */
  ganho: { id: number; pontos: number; estrelas: number } | null
  /** painéis globais da casca */
  painel: string | null
  abrirPainel: (p: string | null) => void
  /**
   * liga/desliga o modo Olimpíadas (evento sazonal que trava a plataforma).
   * Ex.: setOlimpiadas(true, { fase: 'aberta' }) · ao sair do evento: setOlimpiadas(false, { encerrou: true, destino: { mod: 'perfil', tela: 'avatar' } })
   */
  setOlimpiadas: (ativa: boolean, o?: { fase?: FaseOlimpiadas; encerrou?: boolean; destino?: Rota }) => void
  /** tela imersiva: esconde sidebar e barra superior */
  cheia: boolean
  setCheia: (v: boolean) => void
}

const C = createContext<Ctx>(null as unknown as Ctx)
export const useSquad = () => useContext(C)

const clonar = <T,>(v: T): T => JSON.parse(JSON.stringify(v))

export function SquadProvider({ inicial, rotaInicial, children }: { inicial?: Partial<Conta>; rotaInicial: Rota; children: ReactNode }) {
  const [c, setC] = useState<Conta>(() => ({ ...clonar(CONTA_INICIAL), ...(inicial ? clonar(inicial) : {}) }))
  const [pilha, setPilha] = useState<Rota[]>([rotaInicial])
  const [avisos, setAvisos] = useState<AvisoT[]>([])
  const [ganho, setGanho] = useState<Ctx['ganho']>(null)
  const [painel, abrirPainel] = useState<string | null>(null)
  const [cheia, setCheia] = useState(false)
  const seq = useRef(0)
  const olimpRef = useRef(c.olimpiadas.ativa)
  olimpRef.current = c.olimpiadas.ativa
  const avisoRef = useRef<Ctx['aviso'] | null>(null)

  const set = useCallback((f: (c: Conta) => void) => {
    setC((v) => {
      const n = clonar(v)
      f(n)
      return n
    })
  }, [])

  const ir = useCallback((mod: string, tela?: string, p?: Record<string, unknown>) => {
    abrirPainel(null)
    // Olimpíadas ligadas: só a jornada das Olimpíadas fica acessível
    if (olimpRef.current && mod !== 'olimpiadas' && mod !== 'login') {
      avisoRef.current?.('info', 'As Olimpíadas estão acontecendo!', 'Durante as Olimpíadas, só a Arena está aberta. Bora conquistar pontos para sua nação!')
      mod = 'olimpiadas'
      tela = undefined
      p = undefined
    }
    setPilha((pl) => [...pl.slice(-30), { mod, tela, p }])
    document.querySelector('.sq-conteudo')?.scrollTo({ top: 0 })
  }, [])
  const tela = useCallback((t: string, p?: Record<string, unknown>) => {
    setPilha((pl) => [...pl.slice(-30), { mod: pl[pl.length - 1].mod, tela: t, p }])
    document.querySelector('.sq-conteudo')?.scrollTo({ top: 0 })
  }, [])
  const voltar = useCallback(() => setPilha((pl) => (pl.length > 1 ? pl.slice(0, -1) : [{ mod: 'home' }])), [])

  const fecharAviso = useCallback((id: number) => setAvisos((l) => l.filter((a) => a.id !== id)), [])
  const aviso = useCallback(
    (tipo: AvisoT['tipo'], titulo: string, texto?: string, icone?: string) => {
      const id = ++seq.current
      setAvisos((l) => [...l.slice(-2), { id, tipo, titulo, texto, icone }])
      window.setTimeout(() => fecharAviso(id), tipo === 'premio' ? 3800 : 5000)
    },
    [fecharAviso],
  )

  avisoRef.current = aviso

  /** liga/desliga o evento das Olimpíadas (muda a dinâmica da plataforma inteira) */
  const setOlimpiadas = useCallback(
    (ativa: boolean, o?: { fase?: FaseOlimpiadas; encerrou?: boolean; destino?: Rota }) => {
      set((x) => {
        x.olimpiadas.ativa = ativa
        if (o?.fase) x.olimpiadas.fase = o.fase
        if (o?.encerrou !== undefined) {
          x.olimpiadas.encerrou = o.encerrou
          x.olimpiadas.novo = o.encerrou
        }
      })
      olimpRef.current = ativa
      abrirPainel(null)
      setPilha([o?.destino ?? { mod: ativa ? 'olimpiadas' : 'home' }])
      document.querySelector('.sq-conteudo')?.scrollTo({ top: 0 })
    },
    [set],
  )

  const premiar = useCallback(
    ({ pontos = 0, estrelas: pedidas = 0, motivo, silencioso, liga }: Premio) => {
      // regra: estrelas só pelas missões da Liga (atividades, batalhas etc. dão só pontos)
      const estrelas = liga ? pedidas : 0
      if (!pontos && !estrelas) return
      set((x) => {
        x.pontos += pontos
        x.elo.pts += pontos
        if (x.liga.ativa) x.liga.estrelas = Math.min(x.liga.meta, x.liga.estrelas + estrelas)
        x.historico.unshift({ quando: Date.now(), pontos, estrelas, motivo: motivo ?? 'Atividade' })
        x.historico = x.historico.slice(0, 50)
        if (!x.ofensiva.hojeFeito) {
          x.ofensiva.hojeFeito = true
          x.ofensiva.dias += 1
          x.ofensiva.recorde = Math.max(x.ofensiva.recorde, x.ofensiva.dias)
        }
      })
      setGanho({ id: ++seq.current, pontos, estrelas })
      if (!silencioso) {
        const partes = [pontos && `+${pontos.toLocaleString('pt-BR')} pontos`, estrelas && `+${estrelas} ${estrelas === 1 ? 'estrela' : 'estrelas'}`].filter(Boolean).join(' · ')
        aviso('premio', partes, motivo)
      }
    },
    [set, aviso],
  )

  const rota = pilha[pilha.length - 1]
  const v = useMemo<Ctx>(
    () => ({ c, set, rota, ir, tela, voltar, podeVoltar: pilha.length > 1, aviso, avisos, fecharAviso, premiar, ganho, painel, abrirPainel, cheia, setCheia, setOlimpiadas }),
    [c, set, rota, ir, tela, voltar, pilha.length, aviso, avisos, fecharAviso, premiar, ganho, painel, cheia, setOlimpiadas],
  )
  return <C.Provider value={v}>{children}</C.Provider>
}

/**
 * Estado próprio de um módulo, guardado na conta (sobrevive à navegação entre módulos).
 * Ex.: const [b, setB] = useModulo('batalhas', { vitorias: 0 })
 */
export function useModulo<T extends object>(mod: string, inicial: T): [T, (f: (v: T) => void) => void] {
  const { c, set } = useSquad()
  const atual = (c.mods[mod] as T | undefined) ?? inicial
  const muda = useCallback(
    (f: (v: T) => void) =>
      set((x) => {
        const v = (x.mods[mod] as T | undefined) ?? clonar(inicial)
        f(v)
        x.mods[mod] = v
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [set, mod],
  )
  return [atual, muda]
}

/** use numa tela imersiva (jogo, abertura de baú…): esconde a casca enquanto a tela estiver montada */
export function useTelaCheia(ativo = true) {
  const { setCheia } = useSquad()
  useEffect(() => {
    if (!ativo) return
    setCheia(true)
    return () => setCheia(false)
  }, [ativo, setCheia])
}
