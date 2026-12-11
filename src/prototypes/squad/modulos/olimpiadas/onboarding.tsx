// O01–O03 · Onboarding da Arena (tela cheia): "A Arena está aberta!" → recompensa da temporada → "A competição vai começar!"
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSquad, useTelaCheia } from '../../nucleo/estado'
import { Botao, arte, cx } from '../../nucleo/ui'
import { Cena, useRaiz } from './comum'

const PASSOS = [
  {
    arte: 'olimpiadas/onboarding-arena-aberta',
    sobre: 'Nova rota encontrada',
    titulo: 'A Arena está aberta!',
    texto: 'Por alguns dias, todos os Exploradores se encontram aqui. Enfrente desafios, ganhe pontos e ajude sua nação a chegar ao topo.',
  },
  {
    arte: 'olimpiadas/fundo-pedestal-vazio',
    sobre: 'Recompensa da temporada',
    titulo: 'Qual nação sairá vitoriosa?',
    texto: 'No fim da temporada, os Exploradores da nação vencedora receberão uma recompensa.',
  },
  {
    arte: 'olimpiadas/onboarding-portoes-abertos',
    sobre: 'Os portões se abriram',
    titulo: 'A competição vai começar!',
    texto: 'Novos desafios esperam por você. Junte pontos e ajude sua nação na busca pela vitória.',
  },
]

export function Onboarding({ passoInicial = 0 }: { passoInicial?: number }) {
  useTelaCheia()
  const { setOlimpiadas } = useSquad()
  const [passo, setPasso] = useState(passoInicial)
  const [fechando, setFechando] = useState(false)
  const p = PASSOS[passo]

  const comecar = () => {
    if (fechando) return
    setFechando(true)
    // os portões se fecham sobre a tela e reabrem já na Home da Arena
    window.setTimeout(() => setOlimpiadas(true, { fase: 'aberta', destino: { mod: 'olimpiadas', p: { portoes: true } } }), 750)
  }
  const avancar = () => (passo < 2 ? setPasso(passo + 1) : comecar())

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') avancar()
      if (e.key === 'ArrowLeft') setPasso((v) => Math.max(0, v - 1))
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  return (
    <div className="ol-onb">
      {/* coluna do texto: a mesma arte desfocada com véu azul-petróleo */}
      <section className="ol-onb__texto">
        <AnimatePresence initial={false}>
          <motion.img key={p.arte} className="ol-onb__desfoque" src={arte(p.arte)} alt="" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} />
        </AnimatePresence>
        <div className="ol-onb__veu" />
        <div className="ol-onb__conteudo">
          <div className="ol-passos" role="tablist" aria-label="Passos">
            {PASSOS.map((_, i) => (
              <button key={i} type="button" role="tab" aria-selected={i === passo} aria-label={`Passo ${i + 1}`} className={cx(i === passo && 'ol-passos--ativo')} onClick={() => setPasso(i)} />
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={passo} className="ol-onb__bloco" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.28 }}>
              <span className="ol-onb__sobre">{p.sobre}</span>
              <h1 className="ol-onb__titulo">{p.titulo}</h1>
              <p className="ol-onb__p">{p.texto}</p>
            </motion.div>
          </AnimatePresence>
          <Botao t="g" cheio onClick={avancar} icFim={<ArrowRight />} carregando={fechando}>
            {passo < 2 ? 'Próximo' : 'Começar'}
          </Botao>
        </div>
      </section>

      {/* coluna da arte */}
      <section className="ol-onb__arte">
        <AnimatePresence initial={false}>
          <motion.div key={passo} className="ol-onb__quadro" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            {passo === 1 ? (
              <Cena img={p.arte} proporcao={1.6} foco={66} className="ol-kenburns">
                <TrajeGirando style={{ left: '66%', top: '21%', height: '44%' }} />
              </Cena>
            ) : (
              <Cena img={p.arte} proporcao={passo === 0 ? 1.6 : 2} foco={passo === 0 ? 55 : 66} className="ol-kenburns" />
            )}
          </motion.div>
        </AnimatePresence>
      </section>
      <Portoes estado={fechando ? 'fechando' : 'oculto'} />
    </div>
  )
}

/** o Traje dourado flutuando dentro da redoma (sem giro: só sobe e desce, balança de leve e brilha) */
export function TrajeGirando({ style }: { style?: React.CSSProperties }) {
  return (
    <div className="ol-traje" style={style}>
      <span className="ol-traje__luz" />
      <img src={arte('olimpiadas/traje-dourado')} alt="Traje dourado" draggable={false} />
      <i className="ol-brilho" style={{ left: '8%', top: '12%' }} />
      <i className="ol-brilho" style={{ right: '4%', top: '40%', animationDelay: '.7s' }} />
      <i className="ol-brilho" style={{ left: '20%', bottom: '10%', animationDelay: '1.3s' }} />
    </div>
  )
}

/** portões da Arena: fecham sobre a tela (saída do onboarding) e abrem na Home */
export function Portoes({ estado }: { estado: 'fechando' | 'abrindo' | 'oculto' }) {
  const [vivo, setVivo] = useState(estado !== 'oculto')
  const raiz = useRaiz()
  useEffect(() => {
    if (estado !== 'oculto') setVivo(true)
    if (estado === 'abrindo') {
      const t = window.setTimeout(() => setVivo(false), 2100)
      return () => window.clearTimeout(t)
    }
  }, [estado])
  if (!vivo || estado === 'oculto' || !raiz) return null
  const fechado = { x: '0%' }
  const aberto = (lado: number) => ({ x: `${lado * 102}%` })
  const de = estado === 'fechando' ? aberto : () => fechado
  const para = estado === 'fechando' ? () => fechado : aberto
  const trans = estado === 'fechando' ? { duration: 0.65, ease: [0.6, 0, 0.9, 0.6] as const } : { duration: 1.1, delay: 0.55, ease: [0.3, 0.1, 0.2, 1] as const }
  return createPortal(
    <div className="ol-portoes" aria-hidden>
      {[-1, 1].map((lado) => (
        <motion.div key={lado} className={cx('ol-portao', lado < 0 ? 'ol-portao--esq' : 'ol-portao--dir')} initial={de(lado)} animate={para(lado)} transition={trans}>
          <span className="ol-portao__emblema">
            <img src={arte('olimpiadas/icone-trofeu')} alt="" />
          </span>
        </motion.div>
      ))}
      {estado === 'abrindo' && <motion.div className="ol-portoes__luz" initial={{ opacity: 0, scaleX: 0.02 }} animate={{ opacity: [0, 1, 0], scaleX: [0.02, 0.3, 1.6] }} transition={{ duration: 1.4, delay: 0.45 }} />}
    </div>,
    raiz,
  )
}
