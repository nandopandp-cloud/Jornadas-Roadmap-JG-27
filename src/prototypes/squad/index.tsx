// Squad · navegável da plataforma nova dos Exploradores (todas as jornadas integradas).
// Atalhos: #/p/squad?screen=<modulo> ou <modulo>.<tela> (ex.: batalhas.sala), mais os especiais abaixo.
import { AnimatePresence, motion } from 'framer-motion'
import { Component, Suspense, useState, type ReactNode } from 'react'
import type { PrototypeProps } from '../../platform/journeys'
import { Casca } from './casca/Casca'
import { MODULO, SEM_CASCA } from './modulos'
import { SquadProvider, useSquad, type Rota } from './nucleo/estado'
import type { Conta } from './nucleo/dados'
import { Avisos, Botao, RaizPortais, Vazio } from './nucleo/ui'
import './nucleo/squad.css'

type Inicio = { rota: Rota; conta?: Partial<Conta> }

/** atalhos especiais (além de <modulo> e <modulo>.<tela>) */
const ESPECIAIS: Record<string, () => Inicio> = {
  // 1º acesso: login → onboarding das nações → Home (é a entrada padrão de #/p/squad)
  entrada: () => ({ rota: { mod: 'login' }, conta: { logado: false, onboardingFeito: false } }),
  'primeiro-acesso': () => ({ rota: { mod: 'login' }, conta: { logado: false, onboardingFeito: false } }),
  // quem já escolheu a nação: login → Home
  'entrada-retorno': () => ({ rota: { mod: 'login' }, conta: { logado: false } }),
  'olimpiadas-ligadas': () => ({ rota: { mod: 'olimpiadas' }, conta: { olimpiadas: { ativa: true, fase: 'abertura', encerrou: false, novo: false } } }),
}

function resolver(screen?: string | null): Inicio {
  if (!screen) return ESPECIAIS.entrada()
  if (ESPECIAIS[screen]) return ESPECIAIS[screen]()
  const [mod, ...resto] = screen.split('.')
  const tela = resto.join('.') || undefined
  if (!MODULO[mod]) return { rota: { mod: 'home' } }
  if (mod === 'login') return { rota: { mod, tela }, conta: { logado: false, onboardingFeito: false } }
  if (mod === 'onboarding') return { rota: { mod, tela }, conta: { onboardingFeito: false } }
  if (mod === 'olimpiadas' && tela === 'ranking-final') return { rota: { mod, tela }, conta: { olimpiadas: { ativa: false, fase: 'venceu', encerrou: true, novo: true } } }
  if (mod === 'olimpiadas') return { rota: { mod, tela }, conta: { olimpiadas: { ativa: true, fase: 'aberta', encerrou: false, novo: false } } }
  return { rota: { mod, tela } }
}

/** erro de carregar um pedaço do app (deploy novo com a aba aberta) */
const ehVersaoAntiga = (e: Error) => /dynamically imported module|Importing a module script failed|error loading dynamically imported|Failed to fetch/i.test(e.message)

class Protecao extends Component<{ children: ReactNode; chave: string }, { erro: Error | null }> {
  state = { erro: null as Error | null }
  static getDerivedStateFromError(erro: Error) {
    return { erro }
  }
  componentDidUpdate(p: { chave: string }) {
    if (p.chave !== this.props.chave && this.state.erro) this.setState({ erro: null })
  }
  componentDidCatch(erro: Error) {
    // nova versão publicada com a página aberta: os arquivos antigos saem do ar → recarrega uma vez sozinho
    if (ehVersaoAntiga(erro)) {
      const ult = Number(sessionStorage.getItem('sq-recarga') ?? 0)
      if (Date.now() - ult > 15000) {
        sessionStorage.setItem('sq-recarga', String(Date.now()))
        window.location.reload()
      }
    }
  }
  render() {
    if (this.state.erro && ehVersaoAntiga(this.state.erro))
      return (
        <div className="sq-pagina">
          <div className="sq-card">
            <Vazio titulo="Temos uma versão nova da Squad!" texto="Recarregue para continuar de onde parou.">
              <Botao onClick={() => window.location.reload()}>Recarregar</Botao>
            </Vazio>
          </div>
        </div>
      )
    if (this.state.erro)
      return (
        <div className="sq-pagina">
          <div className="sq-card">
            <Vazio titulo="Ops! Algo deu errado nesta tela." texto={String(this.state.erro.message)}>
              <Botao onClick={() => window.location.reload()}>Recarregar</Botao>
            </Vazio>
          </div>
        </div>
      )
    return this.props.children
  }
}

function Palco() {
  const { rota } = useSquad()
  const def = MODULO[rota.mod] ?? MODULO.home
  const Comp = def.comp
  const chave = `${rota.mod}:${rota.tela ?? ''}`
  const conteudo = (
    <Protecao chave={chave}>
      <Suspense fallback={<div className="sq-carregando">Carregando…</div>}>
        <AnimatePresence mode="wait">
          <motion.div key={rota.mod} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} style={{ minHeight: '100%' }}>
            <Comp />
          </motion.div>
        </AnimatePresence>
      </Suspense>
    </Protecao>
  )
  if (SEM_CASCA.has(def.id)) return <div className="sq-conteudo sq-conteudo--cheio">{conteudo}</div>
  return <Casca>{conteudo}</Casca>
}

export default function Squad({ startScreen }: PrototypeProps) {
  const ini = resolver(startScreen)
  const [raiz, setRaiz] = useState<HTMLDivElement | null>(null)
  return (
    <div className="sq" ref={setRaiz}>
      <RaizPortais.Provider value={raiz}>
        <SquadProvider key={startScreen ?? ''} rotaInicial={ini.rota} inicial={ini.conta}>
          <Palco />
          <Avisos />
        </SquadProvider>
      </RaizPortais.Provider>
    </div>
  )
}
