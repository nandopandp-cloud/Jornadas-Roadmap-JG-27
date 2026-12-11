// Planetas · Explorar planetas (grade com busca, filtro de galáxias e de status) e o drawer "Explore outros planetas".
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Search, X, XCircle } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { arte, cx } from '../../nucleo/ui'
import { CartaoPlaneta, Multi } from './comum'
import { GALAXIAS, TODOS, type GalaxiaId, type PlanetaCat } from './dados'
import { progDe, statusPlaneta, usePlanetas, type StatusPl } from './estado'

const OPC_GAL = GALAXIAS.map((g) => ({ id: g.id, rot: g.nome }))
const OPC_ST: { id: StatusPl; rot: string }[] = [
  { id: 'nao-iniciado', rot: 'Não iniciado' },
  { id: 'andamento', rot: 'Em andamento' },
  { id: 'concluido', rot: 'Concluído' },
]

const normal = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function useFiltro(galIni: GalaxiaId[], buscaIni = '', stIni: StatusPl[] = []) {
  const { e } = usePlanetas()
  const [busca, setBusca] = useState(buscaIni)
  const [gals, setGals] = useState<GalaxiaId[]>(galIni)
  const [sts, setSts] = useState<StatusPl[]>(stIni)
  const lista = useMemo(() => {
    const b = normal(busca.trim())
    return TODOS.filter((p) => gals.includes(p.galaxia) && (!b || normal(p.nome).includes(b)) && (sts.length === 0 || sts.includes(statusPlaneta(progDe(e, p), p))))
  }, [busca, gals, sts, e])
  return { e, busca, setBusca, gals, setGals, sts, setSts, lista }
}

function Busca({ valor, onChange, foco }: { valor: string; onChange: (v: string) => void; foco?: boolean }) {
  return (
    <label className={cx('pl-busca', valor && 'pl-busca--ativa')}>
      <Search />
      <input value={valor} onChange={(ev) => onChange(ev.target.value)} placeholder="Buscar planeta..." aria-label="Buscar planeta" autoFocus={foco} />
      {valor && (
        <button type="button" aria-label="Limpar busca" onClick={() => onChange('')}>
          <XCircle />
        </button>
      )}
    </label>
  )
}

function Vazio() {
  return (
    <motion.div className="pl-vazio" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
      <img src={arte('planetas/vazio-busca')} alt="" />
      <b>Não achamos nada por aqui!</b>
      <p>Tente escrever de outro jeito ou buscar outro planeta.</p>
    </motion.div>
  )
}

const resultados = (n: number) => (
  <p className="pl-resultados" aria-live="polite">
    <b>{n}</b> {n === 1 ? 'resultado encontrado' : 'resultados encontrados'}
  </p>
)

export function Lista({
  aoVoltar,
  aoAbrir,
  buscaInicial,
  statusInicial,
  menuGalaxias,
  menuFiltro,
}: {
  aoVoltar: () => void
  aoAbrir: (p: PlanetaCat) => void
  buscaInicial?: string
  statusInicial?: StatusPl[]
  menuGalaxias?: boolean
  menuFiltro?: boolean
}) {
  const f = useFiltro(
    GALAXIAS.map((g) => g.id),
    buscaInicial,
    statusInicial,
  )
  return (
    <div className="sq-pagina pl-pagina">
      <button type="button" className="pl-voltar" onClick={aoVoltar}>
        <ArrowLeft /> Voltar
      </button>
      <div className="pl-filtros">
        <Busca valor={f.busca} onChange={f.setBusca} />
        <Multi rotulo="Galáxias" opcoes={OPC_GAL} valor={f.gals} onChange={f.setGals} abertoInicial={menuGalaxias} />
        <Multi rotulo="Filtrar por" opcoes={OPC_ST} valor={f.sts} onChange={f.setSts} contar="se-algum" abertoInicial={menuFiltro} alinhar="dir" />
      </div>
      {resultados(f.lista.length)}
      {f.lista.length === 0 ? (
        <Vazio />
      ) : (
        <motion.div layout className="pl-grade">
          <AnimatePresence>
            {f.lista.map((p, i) => (
              <CartaoPlaneta key={p.id} p={p} pr={progDe(f.e, p)} i={i} onClick={() => aoAbrir(p)} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ drawer "Explore outros planetas" */
const raiz = () => (document.querySelector('.sq') as HTMLElement | null) ?? document.body

export function Trocar({ aberto, onFechar, galaxia, atual, aoAbrir, buscaInicial }: { aberto: boolean; onFechar: () => void; galaxia: GalaxiaId; atual: string; aoAbrir: (p: PlanetaCat) => void; buscaInicial?: string }) {
  useEffect(() => {
    if (!aberto) return
    const k = (ev: KeyboardEvent) => ev.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberto, onFechar])
  return createPortal(
    <AnimatePresence>
      {aberto && (
        <>
          <motion.div key="v" className="pl-drawer-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onFechar} />
          <motion.section
            key="d"
            className="pl-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Explore outros planetas"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 260 }}
          >
            <CorpoTrocar galaxia={galaxia} atual={atual} aoAbrir={aoAbrir} onFechar={onFechar} buscaInicial={buscaInicial} />
          </motion.section>
        </>
      )}
    </AnimatePresence>,
    raiz(),
  )
}

function CorpoTrocar({ galaxia, atual, aoAbrir, onFechar, buscaInicial }: { galaxia: GalaxiaId; atual: string; aoAbrir: (p: PlanetaCat) => void; onFechar: () => void; buscaInicial?: string }) {
  const f = useFiltro([galaxia], buscaInicial)
  const faixa = useRef<HTMLDivElement>(null)
  const [pontas, setPontas] = useState({ ini: true, fim: false })
  const medir = () => {
    const el = faixa.current
    if (!el) return
    setPontas({ ini: el.scrollLeft < 8, fim: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
  }
  useEffect(medir, [f.lista.length])
  const rolar = (d: number) => faixa.current?.scrollBy({ left: d * 300, behavior: 'smooth' })
  return (
    <>
      <button type="button" className="pl-drawer__fechar" onClick={onFechar}>
        Fechar <X />
      </button>
      <div className="pl-drawer__cab">
        <h2>Explore outros planetas</h2>
        <p>Explore os planetas disponíveis e escolha para onde quer ir.</p>
      </div>
      <div className="pl-drawer__filtros">
        <Multi rotulo="Galáxias" opcoes={OPC_GAL} valor={f.gals} onChange={f.setGals} />
        <Busca valor={f.busca} onChange={f.setBusca} />
      </div>
      {(f.busca || f.lista.length === 0) && resultados(f.lista.length)}
      {f.lista.length === 0 ? (
        <Vazio />
      ) : (
        <div className="pl-drawer__faixa-env">
          <div className="pl-drawer__faixa" ref={faixa} onScroll={medir}>
            {f.lista.map((p, i) => (
              <div key={p.id} className={cx('pl-drawer__item', p.id === atual && 'pl-drawer__item--atual')}>
                {p.id === atual && <span className="pl-drawer__aqui">Você está aqui</span>}
                <CartaoPlaneta p={p} pr={progDe(f.e, p)} i={i} onClick={() => aoAbrir(p)} />
              </div>
            ))}
          </div>
          {!pontas.ini && (
            <button type="button" className="pl-rolar pl-rolar--esq" aria-label="Voltar" onClick={() => rolar(-1)}>
              <ArrowLeft />
            </button>
          )}
          {!pontas.fim && (
            <button type="button" className="pl-rolar pl-rolar--dir" aria-label="Mais planetas" onClick={() => rolar(1)}>
              <ArrowRight />
            </button>
          )}
        </div>
      )}
    </>
  )
}
