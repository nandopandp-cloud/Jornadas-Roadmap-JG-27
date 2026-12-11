// Minha coleção (Conquistas): banner, 4 abas em cards (Conquistas, Medalhas, Cenários e Cartas).
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useModulo, useSquad } from '../../nucleo/estado'
import { arte, cx } from '../../nucleo/ui'
import { AbaCartas, type CfgCartas } from './aba-cartas'
import { AbaCenarios, AbaMedalhas, type CfgColecao } from './aba-colecao'
import { AbaConquistas, type CfgConquistas } from './aba-conquistas'
import { COLECAO_INICIAL, FIXTURES, GALAXIA } from './dados'
import './conquistas.css'

type AbaId = 'conquistas' | 'medalhas' | 'cenarios' | 'cartas'
const ABAS: { id: AbaId; rot: string; ic: string }[] = [
  { id: 'conquistas', rot: 'Conquistas', ic: 'conquistas/aba-conquistas' },
  { id: 'medalhas', rot: 'Medalhas', ic: 'conquistas/aba-medalhas' },
  { id: 'cenarios', rot: 'Cenários', ic: 'conquistas/aba-cenarios' },
  { id: 'cartas', rot: 'Cartas', ic: 'conquistas/aba-cartas' },
]

type Cfg = { aba: AbaId; conq?: CfgConquistas; col?: CfgColecao; cartas?: CfgCartas }

/** atalhos: cada estado do Figma abre direto */
const ESTADOS: Record<string, { rot: string; cfg: Cfg }> = {
  conquistas: { rot: 'Conquistas · ano atual (ao vivo)', cfg: { aba: 'conquistas' } },
  'sem-progresso': { rot: 'Conquistas · sem progresso', cfg: { aba: 'conquistas', conq: { fixture: FIXTURES['sem-progresso'] } } },
  'em-progresso': { rot: 'Conquistas · em progresso (Figma)', cfg: { aba: 'conquistas', conq: { fixture: FIXTURES['em-progresso'] } } },
  'filtro-ano': { rot: 'Conquistas · filtro de ano aberto', cfg: { aba: 'conquistas', conq: { anoAberto: true } } },
  'ano-2025': { rot: 'Conquistas · 2025 (todas no nível máximo)', cfg: { aba: 'conquistas', conq: { ano: '2025' } } },
  'ano-2024': { rot: 'Conquistas · 2024 (estado final)', cfg: { aba: 'conquistas', conq: { ano: '2024' } } },
  'ano-vazio': { rot: 'Conquistas · ano sem dados (2023)', cfg: { aba: 'conquistas', conq: { ano: '2023' } } },
  'antes-subir': { rot: 'Conquistas · antes de subir de nível', cfg: { aba: 'conquistas', conq: { fixture: FIXTURES['antes-subir'] } } },
  'subiu-nivel': { rot: 'Conquistas · modal Subiu de nível', cfg: { aba: 'conquistas', conq: { fixture: FIXTURES['subiu-nivel'], modal: { id: 'chama-acesa', max: false } } } },
  'antes-max': { rot: 'Conquistas · antes do nível máximo', cfg: { aba: 'conquistas', conq: { fixture: FIXTURES['antes-max'] } } },
  'nivel-max-modal': { rot: 'Conquistas · modal Nível máximo', cfg: { aba: 'conquistas', conq: { fixture: FIXTURES['nivel-max-modal'], modal: { id: 'chama-acesa', max: true } } } },
  'nivel-max': { rot: 'Conquistas · conquista no nível máximo', cfg: { aba: 'conquistas', conq: { fixture: FIXTURES['nivel-max'] } } },

  medalhas: { rot: 'Medalhas · Galáxia Atlas', cfg: { aba: 'medalhas', col: { galaxia: 'atlas' } } },
  'medalhas-lumina': { rot: 'Medalhas · Galáxia Lumina (planeta completo)', cfg: { aba: 'medalhas', col: { galaxia: 'lumina' } } },
  'medalhas-nebular': { rot: 'Medalhas · Galáxia Nebular', cfg: { aba: 'medalhas', col: { galaxia: 'nebular' } } },
  'medalhas-orion': { rot: 'Medalhas · Galáxia Órion', cfg: { aba: 'medalhas', col: { galaxia: 'orion' } } },
  'medalhas-galaxias': { rot: 'Medalhas · seletor de galáxia aberto', cfg: { aba: 'medalhas', col: { galaxia: 'atlas', galaxiaAberta: true } } },
  'medalha-modal': { rot: 'Medalhas · modal da medalha', cfg: { aba: 'medalhas', col: { galaxia: 'lumina', modal: 'kongamato' } } },
  'medalha-visualizador': { rot: 'Medalhas · visualizador', cfg: { aba: 'medalhas', col: { galaxia: 'lumina', modal: 'kongamato', visualizar: true } } },
  'medalha-planeta': { rot: 'Medalhas · modal Medalha do Planeta', cfg: { aba: 'medalhas', col: { galaxia: 'lumina', modal: 'planeta-mitologia' } } },

  cenarios: { rot: 'Cenários · Galáxia Lumina', cfg: { aba: 'cenarios', col: { galaxia: 'lumina' } } },
  'cenarios-filtro': { rot: 'Cenários · filtro de tipo aberto', cfg: { aba: 'cenarios', col: { galaxia: 'lumina', tipoAberto: true } } },
  'cenarios-eventos': { rot: 'Cenários · tipo Eventos', cfg: { aba: 'cenarios', col: { galaxia: 'lumina', tipo: 'eventos' } } },
  'cenario-modal': { rot: 'Cenários · modal do cenário', cfg: { aba: 'cenarios', col: { galaxia: 'lumina', modal: 'kraken' } } },
  'cenario-visualizador': { rot: 'Cenários · visualizador', cfg: { aba: 'cenarios', col: { galaxia: 'lumina', modal: 'kraken', visualizar: true } } },

  cartas: { rot: 'Cartas · padrão (Temporada 2027)', cfg: { aba: 'cartas' } },
  'cartas-temporada': { rot: 'Cartas · filtro de temporada aberto', cfg: { aba: 'cartas', cartas: { temporadaAberta: true } } },
  'cartas-lendario': { rot: 'Cartas · raridade Lendário', cfg: { aba: 'cartas', cartas: { raridade: 'lendario' } } },
  'cartas-minhas': { rot: 'Cartas · Minhas cartas ligado', cfg: { aba: 'cartas', cartas: { minhas: true } } },
  'cartas-todas': { rot: 'Cartas · depois de Carregar mais', cfg: { aba: 'cartas', cartas: { todas: true } } },
  'cartas-vazio': { rot: 'Cartas · filtros sem resultado', cfg: { aba: 'cartas', cartas: { temporada: '2026', raridade: 'lendario', minhas: true } } },
  'carta-visualizador': { rot: 'Cartas · visualizador 3D', cfg: { aba: 'cartas', cartas: { carta: 5 } } },
}

export const TELAS: { id: string; rot: string }[] = Object.entries(ESTADOS).map(([id, e]) => ({ id, rot: e.rot }))

export default function Conquistas() {
  const { c, rota, voltar, podeVoltar, ir } = useSquad()
  const est = ESTADOS[rota.tela ?? ''] ?? ESTADOS[(rota.p?.aba as string) ?? ''] ?? ESTADOS.conquistas
  const cfg = est.cfg
  const [aba, setAba] = useState<AbaId>(cfg.aba)
  /** o estado do atalho vale só para a aba inicial (trocar de aba volta ao normal) */
  const [trocou, setTrocou] = useState(false)
  const [m, setM] = useModulo('conquistas', COLECAO_INICIAL)
  const [galLocal, setGalLocal] = useState<string | null>(cfg.col?.galaxia ?? null)
  const galaxia = galLocal ?? (m.galaxia || (GALAXIA[c.galaxia] ? c.galaxia : 'atlas'))
  const setGalaxia = (g: string) => {
    setGalLocal(g)
    setM((v) => {
      v.galaxia = g
    })
  }

  // a tela pode mudar sem desmontar (ex.: Perfil › VER TODAS)
  useEffect(() => {
    setAba(cfg.aba)
    setTrocou(false)
  }, [cfg.aba, rota.tela])
  const de = <T,>(a: AbaId, v: T | undefined): T => (!trocou && cfg.aba === a ? v ?? ({} as T) : ({} as T))

  return (
    <div className="sq-pagina cq">
      <header className="cq-banner">
        <img className="cq-banner__nuvens" src={arte('conquistas/banner-nuvens')} alt="" aria-hidden />
        <motion.img className="cq-banner__avatar" src={arte('conquistas/banner-avatar-trofeu')} alt="" aria-hidden initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', damping: 14, stiffness: 160 }} />
        <div className="cq-banner__txt">
          <button type="button" className="cq-banner__voltar" onClick={() => (podeVoltar ? voltar() : ir('perfil'))}>
            <ArrowLeft /> Voltar
          </button>
          <h1 className="cq-banner__tit">Minha coleção</h1>
          <p className="cq-banner__sub">Confira todos seus maiores feitos na plataforma</p>
        </div>
      </header>

      <nav className="cq-abas" role="tablist" aria-label="Seções da coleção">
        {ABAS.map((a) => (
          <button key={a.id} type="button" role="tab" aria-selected={aba === a.id} className={cx('cq-aba', aba === a.id && 'cq-aba--ativa')} onClick={() => {
              if (a.id !== aba) setTrocou(true)
              setAba(a.id)
            }}>
            <img src={arte(a.ic)} alt="" draggable={false} />
            <span>{a.rot}</span>
          </button>
        ))}
      </nav>

      <motion.section key={aba} className="cq-corpo" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        {aba === 'conquistas' && <AbaConquistas cfg={de('conquistas', cfg.conq)} />}
        {aba === 'medalhas' && <AbaMedalhas galaxia={galaxia} setGalaxia={setGalaxia} cfg={de('medalhas', cfg.col)} />}
        {aba === 'cenarios' && <AbaCenarios galaxia={galaxia} setGalaxia={setGalaxia} cfg={de('cenarios', cfg.col)} />}
        {aba === 'cartas' && <AbaCartas cfg={de('cartas', cfg.cartas)} />}
      </motion.section>
    </div>
  )
}
