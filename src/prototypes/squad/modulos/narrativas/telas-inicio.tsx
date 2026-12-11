// Narrativas · Galáxias (carrossel + busca), gaveta "Escolha um Planeta", transição de nuvens e página do planeta.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpDown, BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, Clock, Info, Search, Sparkles, XCircle } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Barra, Botao, Vazio, arte, cx } from '../../nucleo/ui'
import { CardNarrativa, Folha } from './comum'
import { GALAXIA, GALAXIAS, NARRATIVAS, PLANETA, PLANETAS, ROTULO_STATUS, estDe, normalizar, progressoPlaneta, statusDe, type Status } from './dados'
import { useNarr } from './estado'

/* ================================================================== Galáxias + busca */
const FILTROS: Status[] = ['nao-iniciado', 'andamento', 'concluido', 'novo']

export function Inicio() {
  const { p } = useNarr()
  const [q, setQ] = useState(String(p.q ?? ''))
  const [filtros, setFiltros] = useState<Status[]>((p.filtros as Status[]) ?? [])
  const [gaveta, setGaveta] = useState<string | null>((p.gaveta as string) ?? null)
  const buscando = q.trim().length > 0 || filtros.length > 0

  return (
    <div className="nr-inicio">
      <header className="nr-inicio__cab">
        <h1 className="nr-titulo">
          Narrativas <DicaInfo />
        </h1>
        <p className="nr-inicio__sub">Aqui você encontra histórias, registros e aventuras de cada planeta do Universo Explorador. Escolha uma galáxia e comece sua jornada.</p>
      </header>
      <label className={cx('nr-busca', q && 'nr-busca--cheia')}>
        <Search aria-hidden />
        <input type="search" placeholder="Buscar narrativa ou aventura..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar narrativa ou aventura" />
        {q && (
          <button type="button" className="nr-busca__limpar" aria-label="Limpar busca" onClick={() => setQ('')}>
            <XCircle />
          </button>
        )}
      </label>

      <AnimatePresence mode="wait" initial={false}>
        {buscando ? (
          <motion.div key="busca" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
            <Resultados q={q} filtros={filtros} setFiltros={setFiltros} filtroAberto={!!p.filtroAberto} limpar={() => (setQ(''), setFiltros([]))} />
          </motion.div>
        ) : (
          <motion.div key="galaxias" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
            <Carrossel inicial={Math.max(0, GALAXIAS.findIndex((g) => g.id === (p.galaxia ?? p.gaveta)))} onVer={(g) => setGaveta(g)} />
          </motion.div>
        )}
      </AnimatePresence>
      <GavetaPlanetas galaxia={gaveta} onFechar={() => setGaveta(null)} />
    </div>
  )
}

function DicaInfo() {
  const [ab, setAb] = useState(false)
  return (
    <span className="nr-dica" onMouseEnter={() => setAb(true)} onMouseLeave={() => setAb(false)}>
      <button type="button" aria-label="Como funcionam as narrativas" aria-expanded={ab} onClick={() => setAb((v) => !v)} onBlur={() => setAb(false)}>
        <Info />
      </button>
      <AnimatePresence>
        {ab && (
          <motion.span className="nr-dica__balao" role="tooltip" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            Leia os capítulos em ordem e responda ao quiz no fim de cada um. Acertando pelo menos metade, o próximo capítulo é liberado e você ganha pontos!
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}

/* ------------------------------------------------------------------ carrossel */
function Carrossel({ inicial, onVer }: { inicial: number; onVer: (g: string) => void }) {
  const [atual, setAtual] = useState(inicial)
  const n = GALAXIAS.length
  const ir = (d: number) => setAtual((a) => (a + d + n) % n)
  return (
    <section className="nr-car" aria-roledescription="carrossel" aria-label="Galáxias">
      <div className="nr-car__trilho">
        {GALAXIAS.map((g, i) => {
          let d = (i - atual + n) % n
          if (d > n / 2) d -= n
          const visivel = Math.abs(d) <= 1
          const centro = d === 0
          return (
            <motion.div
              key={g.id}
              className={cx('nr-gal', centro && 'nr-gal--centro', g.claro && 'nr-gal--claro')}
              initial={false}
              animate={{ x: `${-50 + d * 106}%`, scale: centro ? 1 : 0.9, opacity: visivel ? 1 : 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              style={{ zIndex: centro ? 2 : 1, pointerEvents: visivel ? 'auto' : 'none' }}
              aria-hidden={!centro}
              drag={centro ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) ir(1)
                else if (info.offset.x > 60) ir(-1)
              }}
              onClick={() => !centro && ir(d)}
            >
              <img className="nr-gal__fundo" src={arte(g.card)} alt="" draggable={false} />
              <div className="nr-gal__txt">
                <h2>{g.nome}</h2>
                <p>{g.desc}</p>
                {centro && (
                  <Botao icFim={<ArrowRight />} onClick={() => onVer(g.id)}>
                    Ver planetas
                  </Botao>
                )}
              </div>
            </motion.div>
          )
        })}
        <button type="button" className="nr-seta nr-seta--esq" aria-label="Galáxia anterior" onClick={() => ir(-1)}>
          <ChevronLeft />
        </button>
        <button type="button" className="nr-seta nr-seta--dir" aria-label="Próxima galáxia" onClick={() => ir(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="nr-car__pontos" role="tablist" aria-label="Escolher galáxia">
        {GALAXIAS.map((g, i) => (
          <button key={g.id} type="button" role="tab" aria-selected={i === atual} aria-label={g.nome} className={cx(i === atual && 'nr-on')} onClick={() => setAtual(i)} />
        ))}
      </div>
      <div className="nr-nuvens" aria-hidden>
        <img className="nr-nuvens__base" src={arte('narrativas/nuvem-base.svg')} alt="" />
        <motion.img className="nr-nuvens__ilustra" src={arte('narrativas/ilustracao-telescopio-livro')} alt="" animate={{ y: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ resultados da busca */
function Resultados({ q, filtros, setFiltros, filtroAberto, limpar }: { q: string; filtros: Status[]; setFiltros: (f: Status[]) => void; filtroAberto: boolean; limpar: () => void }) {
  const { m } = useNarr()
  const { tela } = useSquad()
  const lista = useMemo(() => {
    const t = normalizar(q)
    return NARRATIVAS.filter((n) => (!t || normalizar(n.titulo).includes(t)) && (!filtros.length || filtros.includes(statusDe(n, estDe(m, n.id)))))
  }, [q, filtros, m])
  return (
    <section className="nr-res">
      <div className="nr-res__cab">
        <p className="nr-res__qtd" aria-live="polite">
          <b>{lista.length}</b> {lista.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}
        </p>
        <FiltroStatus valor={filtros} onChange={setFiltros} abertoInicial={filtroAberto} />
      </div>
      {lista.length ? (
        <div className="nr-grade">
          {lista.map((n, i) => (
            <CardNarrativa key={n.id} n={n} e={estDe(m, n.id)} indice={i} onAbrir={() => tela('detalhe', { id: n.id })} />
          ))}
        </div>
      ) : (
        <div className="sq-card nr-vazio-busca">
          <Vazio arte="planetas/vazio-busca" titulo="Nenhuma narrativa encontrada" texto="Tente outra palavra ou tire alguns filtros. Que tal procurar por “Mito” ou pelo nome de um cientista?">
            <Botao v="contorno" onClick={limpar}>
              Limpar busca
            </Botao>
          </Vazio>
        </div>
      )}
    </section>
  )
}

function FiltroStatus({ valor, onChange, abertoInicial }: { valor: Status[]; onChange: (v: Status[]) => void; abertoInicial: boolean }) {
  const [ab, setAb] = useState(abertoInicial)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!ab) return
    const f = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setAb(false)
    document.addEventListener('mousedown', f)
    return () => document.removeEventListener('mousedown', f)
  }, [ab])
  return (
    <div className="nr-filtro" ref={ref}>
      <button type="button" className={cx('nr-filtro__bt', valor.length > 0 && 'nr-filtro__bt--ativo')} aria-expanded={ab} aria-haspopup="listbox" onClick={() => setAb((v) => !v)}>
        Filtrar por{valor.length > 0 && <span className="nr-filtro__n">{valor.length}</span>}
        <ChevronDown className={cx(ab && 'nr-gira')} />
      </button>
      <AnimatePresence>
        {ab && (
          <motion.ul className="nr-filtro__lista" role="listbox" aria-multiselectable="true" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
            {FILTROS.map((f) => {
              const on = valor.includes(f)
              return (
                <li key={f}>
                  <button type="button" role="option" aria-selected={on} onClick={() => onChange(on ? valor.filter((x) => x !== f) : [...valor, f])}>
                    {ROTULO_STATUS[f]}
                    <span className={cx('nr-check', on && 'nr-check--on')}>{on && <Check strokeWidth={3.5} />}</span>
                  </button>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ================================================================== gaveta "Escolha um Planeta" */
export function GavetaPlanetas({ galaxia, onFechar }: { galaxia: string | null; onFechar: () => void }) {
  const { m } = useNarr()
  const { tela } = useSquad()
  const faixa = useRef<HTMLDivElement>(null)
  const [podeDir, setPodeDir] = useState(false)
  const planetas = PLANETAS.filter((p) => p.galaxia === galaxia)
  const medir = () => {
    const f = faixa.current
    if (f) setPodeDir(f.scrollLeft + f.clientWidth < f.scrollWidth - 4)
  }
  useEffect(() => {
    const t = window.setTimeout(medir, 350)
    return () => window.clearTimeout(t)
  }, [galaxia])
  return (
    <Folha aberta={!!galaxia} onFechar={onFechar} rotulo="Escolha um Planeta" className="nr-gp">
      <h2 className="nr-gp__titulo">Escolha um Planeta</h2>
      <p className="nr-gp__sub">
        Cada planeta traz uma narrativa diferente. Escolha um para começar.
        {galaxia && <span className="nr-gp__gal">{GALAXIA[galaxia]?.nome}</span>}
      </p>
      <div className="nr-gp__faixa-env">
        <div className="nr-gp__faixa" ref={faixa} onScroll={medir}>
          {planetas.map((pl, i) => {
            const pct = progressoPlaneta(m, pl.id)
            return (
              <motion.button
                key={pl.id}
                type="button"
                className="nr-gp__card"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 + i * 0.06 }}
                whileHover={{ y: -4 }}
                onClick={() => {
                  onFechar()
                  tela('transicao', { planeta: pl.id })
                }}
              >
                {pct !== null && pct > 0 && <span className={cx('nr-selo', pct >= 100 ? 'nr-selo--concluido' : 'nr-selo--andamento')}>{pct >= 100 ? <Check strokeWidth={3} /> : <Clock />}</span>}
                <motion.img src={arte(pl.arte)} alt="" whileHover={{ rotate: 8, scale: 1.05 }} />
                <b>{pl.nome}</b>
                {pct === null ? (
                  <span className="nr-gp__breve">
                    <Sparkles /> Em breve
                  </span>
                ) : (
                  <span className="nr-gp__prog">
                    Progresso:
                    <Barra valor={pct} texto={`${pct}%`} />
                  </span>
                )}
              </motion.button>
            )
          })}
        </div>
        {podeDir && (
          <button type="button" className="nr-seta nr-gp__seta" aria-label="Ver mais planetas" onClick={() => faixa.current?.scrollBy({ left: 280, behavior: 'smooth' })}>
            <ArrowRight />
          </button>
        )}
      </div>
    </Folha>
  )
}

/* ================================================================== transição de nuvens */
export function Transicao() {
  const { p } = useNarr()
  const { tela } = useSquad()
  const pl = PLANETA[String(p.planeta)] ?? PLANETAS[0]
  const g = GALAXIA[pl.galaxia]
  useEffect(() => {
    const t = window.setTimeout(() => tela('planeta', { planeta: pl.id, chegando: true }), 1350)
    return () => window.clearTimeout(t)
  }, [pl.id, tela])
  return (
    <div className="nr-trans" aria-live="polite">
      {/* céu da galáxia na área toda, planeta chegando ao centro e nuvens subindo até cobrir tudo */}
      <motion.img className="nr-trans__fundo" src={arte(g.banner)} alt="" initial={{ scale: 1.2 }} animate={{ scale: 1 }} transition={{ duration: 1.6, ease: 'easeOut' }} />
      <motion.img
        className="nr-trans__planeta"
        src={arte(pl.arte)}
        alt=""
        initial={{ scale: 0.3, opacity: 0, rotate: -25 }}
        animate={{ scale: [0.3, 1, 1.35], opacity: 1, rotate: 0 }}
        transition={{ duration: 1.4, times: [0, 0.55, 1], ease: 'easeInOut' }}
      />
      <motion.div className="nr-trans__nuvens" initial={{ y: '100vh' }} animate={{ y: '-16vh' }} transition={{ delay: 0.55, duration: 0.85, ease: [0.5, 0, 0.3, 1] }}>
        <img src={arte('narrativas/nuvem-base.svg')} alt="" />
        <div />
      </motion.div>
      <motion.p className="nr-trans__txt" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        Viajando para o <b>{pl.nome}</b>…
      </motion.p>
    </div>
  )
}

/* ================================================================== página do planeta */
export function Planeta() {
  const { p, m } = useNarr()
  const { tela } = useSquad()
  const pl = PLANETA[String(p.planeta)] ?? PLANETAS[0]
  const g = GALAXIA[pl.galaxia]
  const lista = NARRATIVAS.filter((n) => n.planeta === pl.id)
  const [gaveta, setGaveta] = useState<string | null>(p.gaveta ? pl.galaxia : null)
  // a cortina de nuvens sai de cena ao terminar (e, por garantia, depois de 1,6 s), para nunca ficar presa sobre o banner
  const [chegou, setChegou] = useState(false)
  useEffect(() => {
    if (!p.chegando) return
    const t = window.setTimeout(() => setChegou(true), 1800)
    return () => window.clearTimeout(t)
  }, [p.chegando])
  const faixa = useRef<HTMLDivElement>(null)
  const [setas, setSetas] = useState({ esq: false, dir: false })
  const medir = () => {
    const f = faixa.current
    if (f) setSetas({ esq: f.scrollLeft > 4, dir: f.scrollLeft + f.clientWidth < f.scrollWidth - 4 })
  }
  useEffect(() => {
    medir()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [pl.id])
  const rolar = (d: number) => faixa.current?.scrollBy({ left: d * (faixa.current.clientWidth * 0.8), behavior: 'smooth' })

  return (
    <div className="nr-planeta" style={{ ['--cor' as string]: pl.cor }}>
      {!!p.chegando && !chegou && (
        <motion.div className="nr-chegada" aria-hidden initial={{ y: 0 }} animate={{ y: '-125vh' }} transition={{ duration: 0.85, ease: [0.45, 0, 0.25, 1] }} onAnimationComplete={() => setChegou(true)}>
          <div />
          <img src={arte('narrativas/nuvem-base.svg')} alt="" />
        </motion.div>
      )}
      <section className="nr-ban">
        <img className="nr-ban__fundo" src={arte(g.banner)} alt="" />
        <div className="nr-ban__faixa">
          <motion.img className="nr-ban__planeta" src={arte(pl.arte)} alt="" initial={{ scale: 0.6, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ delay: p.chegando ? 0.35 : 0, type: 'spring', damping: 14, stiffness: 120 }} />
          <div className="nr-ban__txt">
            <button type="button" className="nr-ban__voltar" onClick={() => tela('inicio', { galaxia: g.id })}>
              <ArrowLeft /> Voltar para Galáxias
            </button>
            <h1>{pl.nome}</h1>
            <p>
              <span>
                <Sparkles /> {g.nome}
              </span>
              <i aria-hidden />
              <span>
                <BookOpen /> {lista.length} {lista.length === 1 ? 'Narrativa' : 'Narrativas'}
              </span>
            </p>
          </div>
          <Botao className="nr-ban__trocar" icFim={<ArrowUpDown />} onClick={() => setGaveta(pl.galaxia)}>
            Trocar planeta
          </Botao>
        </div>
      </section>

      <h2 className="nr-sec">Narrativas do planeta</h2>
      {lista.length ? (
        <div className="nr-faixa-env">
          <div className="nr-faixa" ref={faixa} onScroll={medir}>
            {lista.map((n, i) => (
              <CardNarrativa key={n.id} n={n} e={estDe(m, n.id)} indice={i} onAbrir={() => tela('detalhe', { id: n.id })} />
            ))}
          </div>
          {setas.esq && (
            <button type="button" className="nr-seta nr-faixa__seta nr-faixa__seta--esq" aria-label="Narrativas anteriores" onClick={() => rolar(-1)}>
              <ArrowLeft />
            </button>
          )}
          {setas.dir && (
            <button type="button" className="nr-seta nr-faixa__seta" aria-label="Mais narrativas" onClick={() => rolar(1)}>
              <ArrowRight />
            </button>
          )}
        </div>
      ) : (
        <div className="sq-card nr-vazio-planeta">
          <Vazio arte={pl.arte} titulo="Novas narrativas estão a caminho!" texto={`Os exploradores do ${pl.nome} ainda estão escrevendo as histórias deste planeta. Enquanto isso, que tal visitar outro?`}>
            <Botao v="contorno" icFim={<ArrowUpDown />} onClick={() => setGaveta(pl.galaxia)}>
              Trocar planeta
            </Botao>
          </Vazio>
        </div>
      )}
      <GavetaPlanetas galaxia={gaveta} onFechar={() => setGaveta(null)} />
    </div>
  )
}
