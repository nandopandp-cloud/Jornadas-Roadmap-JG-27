// Planetas · Explorar (carrossel da galáxia): trocar de galáxia, setas, pontos, EXPLORAR.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Globe, Info } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useSquad } from '../../nucleo/estado'
import { arte, Botao, cx } from '../../nucleo/ui'
import { Planeta3D } from './comum'
import { GALAXIA, GALAXIAS, type GalaxiaId, type PlanetaCat } from './dados'
import { progDe, usePlanetas } from './estado'

function useLargura<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(1000)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    setW(el.clientWidth)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

export function Galaxia({
  galaxiaInicial,
  destaque,
  dropdownAberto,
  dicaAberta,
  aoExplorar,
  aoLista,
}: {
  galaxiaInicial: GalaxiaId
  destaque?: string
  dropdownAberto?: boolean
  dicaAberta?: boolean
  aoExplorar: (p: PlanetaCat) => void
  aoLista: () => void
}) {
  const { set } = useSquad()
  const { e, setUltimo } = usePlanetas()
  const [gid, setGid] = useState<GalaxiaId>(galaxiaInicial)
  const g = GALAXIA[gid]
  const inicio = (id: GalaxiaId, alvo?: string) => {
    const gg = GALAXIA[id]
    const k = gg.planetas.findIndex((p) => p.id === (alvo ?? e.ultimo[id]))
    return k >= 0 ? k : gg.atual
  }
  const [idx, setIdx] = useState(() => inicio(galaxiaInicial, destaque))
  const [menu, setMenu] = useState(!!dropdownAberto)
  const [dica, setDica] = useState(!!dicaAberta)
  const [parado, setParado] = useState(false)
  const [palco, w] = useLargura<HTMLDivElement>()
  const menuRef = useRef<HTMLDivElement>(null)

  const n = g.planetas.length
  const circular = n >= 3
  const p = g.planetas[idx]
  const pr = progDe(e, p)
  const feitos = Math.min(pr.nivel, p.niveis)

  // o planeta central vira 3D depois que o carrossel assenta
  useEffect(() => {
    setParado(false)
    const t = window.setTimeout(() => setParado(true), 650)
    return () => window.clearTimeout(t)
  }, [idx, gid])

  useEffect(() => {
    if (!menu) return
    const f = (ev: MouseEvent) => !menuRef.current?.contains(ev.target as Node) && setMenu(false)
    document.addEventListener('mousedown', f)
    return () => document.removeEventListener('mousedown', f)
  }, [menu])

  const ir = (k: number) => {
    const novo = circular ? (k + n) % n : Math.max(0, Math.min(n - 1, k))
    setIdx(novo)
    setUltimo(gid, g.planetas[novo].id)
  }
  const trocarGalaxia = (id: GalaxiaId) => {
    setMenu(false)
    if (id === gid) return
    setGid(id)
    setIdx(inicio(id))
    set((x) => void (x.galaxia = id))
  }

  // teclado: ← → giram o carrossel
  useEffect(() => {
    const k = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement)?.closest('input,textarea,[role=dialog]')) return
      if (ev.key === 'ArrowLeft') ir(idx - 1)
      if (ev.key === 'ArrowRight') ir(idx + 1)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const celular = w < 560
  const tamCentro = celular ? 170 : 230
  const dist = celular ? w * 0.4 : Math.min(400, w * 0.33)

  /** posição de cada planeta em relação ao central */
  const slot = (k: number) => {
    let d = k - idx
    if (circular) {
      if (d > n / 2) d -= n
      if (d < -n / 2) d += n
    }
    return d
  }

  return (
    <div className="pl-hero" style={{ '--gc': g.cor } as CSSProperties}>
      <AnimatePresence initial={false}>
        <motion.div key={gid} className="pl-hero__fundo" style={{ backgroundImage: `url(${arte(g.fundo)})` }} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }} />
      </AnimatePresence>
      <div className="pl-hero__veu" />

      <div className="pl-hero__topo">
        <div className="pl-galsel" ref={menuRef}>
          <button type="button" className="pl-galsel__bt" aria-expanded={menu} aria-haspopup="listbox" onClick={() => setMenu((v) => !v)}>
            <span className="pl-galsel__rot">Trocar de Galáxia</span>
            <span className="pl-galsel__sep" />
            <motion.span key={gid} className="pl-galsel__badge" style={{ background: g.cor }} initial={{ scale: 0.7 }} animate={{ scale: 1 }}>
              {g.nome}
            </motion.span>
            <ChevronDown className={cx('pl-galsel__seta', menu && 'pl-galsel__seta--aberta')} />
          </button>
          <AnimatePresence>
            {menu && (
              <motion.ul role="listbox" className="pl-galsel__lista" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}>
                {GALAXIAS.map((x) => (
                  <li key={x.id}>
                    <button type="button" role="option" aria-selected={x.id === gid} onClick={() => trocarGalaxia(x.id)}>
                      <i style={{ background: x.cor }} />
                      Galáxia {x.nome}
                      {x.id === gid && <Check />}
                    </button>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
        <button type="button" className="pl-globo" onClick={aoLista} aria-label="Explorar planetas">
          <Globe />
          <span>
            Explorar planetas <ArrowRight />
          </span>
        </button>
      </div>

      <div className="pl-hero__tit">
        <h1>
          Planetas
          <span className="pl-dica" onMouseEnter={() => setDica(true)} onMouseLeave={() => setDica(false)}>
            <button type="button" aria-label="Sobre os planetas" onClick={() => setDica((v) => !v)}>
              <Info />
            </button>
            <AnimatePresence>
              {dica && (
                <motion.span className="pl-dica__balao" role="tooltip" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                  Cada planeta é uma trilha de níveis. Complete as missões em ordem para ganhar recompensas e avançar.
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        </h1>
        <p>Explore galáxias, descubra planetas e avance em novos desafios.</p>
      </div>

      <div className="pl-palco" ref={palco} style={{ height: celular ? 230 : 300, '--tc': `${tamCentro}px` } as CSSProperties}>
        {g.planetas.map((q, k) => {
          const d = slot(k)
          const vis = Math.abs(d) <= 1
          const centro = d === 0
          return (
            <motion.button
              key={gid + q.id}
              type="button"
              className={cx('pl-palco__pl', centro && 'pl-palco__pl--centro')}
              style={{ width: tamCentro, height: tamCentro, marginLeft: -tamCentro / 2, zIndex: centro ? 3 : vis ? 2 : 1, pointerEvents: vis ? 'auto' : 'none' }}
              initial={false}
              animate={{ x: Math.sign(d) * Math.min(Math.abs(d), 1.6) * dist, y: centro ? 0 : celular ? 40 : 70, scale: centro ? 1 : vis ? 0.74 : 0.4, opacity: vis ? (centro ? 1 : 0.92) : 0, filter: centro ? 'blur(0px)' : 'blur(0.4px)' }}
              transition={{ duration: 0.56, ease: [0.2, 0.7, 0.3, 1] }}
              onClick={() => (centro ? aoExplorar(q) : ir(k))}
              aria-label={centro ? `Explorar ${q.nome}` : `Ver ${q.nome}`}
              tabIndex={vis ? 0 : -1}
            >
              <img src={arte(q.arte)} alt="" draggable={false} className={cx(centro && parado && q.tem3d && 'pl-palco__img--sob')} />
              {centro && parado && q.tem3d && (
                <motion.span className="pl-palco__3d" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.3 }} onClick={(ev) => ev.stopPropagation()}>
                  <Planeta3D p={q} tamanho={tamCentro} />
                </motion.span>
              )}
            </motion.button>
          )
        })}
        <button type="button" className="pl-seta pl-seta--esq" style={{ marginLeft: -(tamCentro / 2 + (celular ? 30 : 64)) }} onClick={() => ir(idx - 1)} disabled={!circular && idx === 0} aria-label="Planeta anterior">
          <ArrowLeft />
        </button>
        <button type="button" className="pl-seta pl-seta--dir" style={{ marginLeft: tamCentro / 2 + (celular ? -14 : 20) }} onClick={() => ir(idx + 1)} disabled={!circular && idx === n - 1} aria-label="Próximo planeta">
          <ArrowRight />
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={gid + p.id} className="pl-hero__info" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
          <h2>{p.nome}</h2>
          <div className="pl-hero__barra" role="progressbar" aria-valuenow={feitos} aria-valuemin={0} aria-valuemax={p.niveis}>
            <i style={{ width: `${Math.max(4, (feitos / p.niveis) * 100)}%` }} />
            <span>
              {feitos} / {p.niveis} níveis
            </span>
          </div>
          <Botao t="g" className="pl-hero__explorar" icFim={<ArrowRight />} onClick={() => aoExplorar(p)}>
            Explorar
          </Botao>
        </motion.div>
      </AnimatePresence>

      <div className="pl-pontos" role="tablist" aria-label="Planetas da galáxia">
        {g.planetas.map((q, k) => (
          <button key={q.id} type="button" role="tab" aria-selected={k === idx} aria-label={q.nome} className={cx(k === idx && 'pl-pontos--on')} onClick={() => ir(k)} />
        ))}
      </div>
    </div>
  )
}
