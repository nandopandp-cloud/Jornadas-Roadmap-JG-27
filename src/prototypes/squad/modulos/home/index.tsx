// Home da Squad: carrossel de galáxias e planetas (planeta 3D no centro), atividades e avaliações,
// Galáxia dos Campeões, Liga das Estrelas (ou Treino surpresa quando a Liga está desligada).
import { PLANETA } from '../planetas/dados'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight, Shuffle } from 'lucide-react'
import { Suspense, lazy, useEffect, useRef, useState, type CSSProperties } from 'react'
import { PLANETAS } from '../../../planetas/planetas'
import { useSquad } from '../../nucleo/estado'
import { TIPOS_ATIVIDADE, type Atividade, type Conta } from '../../nucleo/dados'
import { Arte, Botao, Modal, arte, cx, num } from '../../nucleo/ui'
import { ELOS, bauPendente, eloAtual, jornadaConcluida, PONTOS_EXEMPLO, type EloId } from '../galaxia/regras'
import { estadoLiga } from '../liga/regras'
import { GALAXIA, GALAXIAS, type GalaxiaId } from './dados'
import './home.css'

const PlanetaGirando = lazy(() => import('../../../planetas/PlanetaGirando').then((m) => ({ default: m.PlanetaGirando })))

export const TELAS: { id: string; rot: string }[] = [
  { id: 'atlas', rot: 'Galáxia Atlas' },
  { id: 'lumina', rot: 'Galáxia Lumina' },
  { id: 'nebular', rot: 'Galáxia Nebular' },
  { id: 'orion', rot: 'Galáxia Órion' },
  { id: 'ativ-vazio', rot: 'Atividades: vazio' },
  { id: 'ativ-1', rot: 'Atividades: 1 item' },
  { id: 'gc-50', rot: 'Galáxia dos Campeões: 50%' },
  { id: 'gc-concluido', rot: 'Galáxia dos Campeões: baú liberado' },
  { id: 'gc-ouro', rot: 'Galáxia dos Campeões: Ouro' },
  { id: 'gc-jornada', rot: 'Galáxia dos Campeões: jornada concluída' },
  { id: 'liga-progresso', rot: 'Liga: em progresso' },
  { id: 'liga-pronto', rot: 'Liga: pronto para resgatar' },
  { id: 'liga-coletado', rot: 'Liga: coletado' },
  { id: 'treino', rot: 'Treino surpresa (Liga desligada)' },
  { id: 'boas-vindas-base', rot: 'Depois do onboarding: conhecer a base' },
]

/** prepara a conta para cada atalho de estado */
function prepararAtalho(t: string, x: Conta) {
  const elo = (id: EloId, k: 'inicial' | 'meio' | 'concluido', baus: number) => {
    x.elo.pts = PONTOS_EXEMPLO[id][k]
    x.mods.galaxia = { ...((x.mods.galaxia as object) ?? {}), baus, recompensas: [] }
  }
  if (t === 'atlas' || t === 'lumina' || t === 'nebular' || t === 'orion') x.galaxia = t
  if (t === 'ativ-vazio') x.atividades.forEach((a) => (a.status = 'concluida'))
  if (t === 'ativ-1') x.atividades.forEach((a, i) => i > 0 && (a.status = 'concluida'))
  if (t === 'gc-50') elo('madeira', 'meio', 0)
  if (t === 'gc-concluido') elo('madeira', 'concluido', 0)
  if (t === 'gc-ouro') elo('ouro', 'meio', 3)
  if (t === 'gc-jornada') elo('prisma', 'concluido', 6)
  if (t === 'liga-progresso') x.liga.estrelas = 100
  if (t === 'liga-pronto') x.liga.estrelas = 400
  if (t === 'liga-coletado') {
    x.liga.estrelas = 400
    x.liga.resgatada = true
  }
  if (t === 'treino') x.liga.ativa = false
}

export default function Home() {
  const { rota, set } = useSquad()
  const [pronto, setPronto] = useState(!rota.tela)
  // atalhos: ajusta a conta uma vez
  useEffect(() => {
    if (!rota.tela || pronto) return
    set((x) => prepararAtalho(rota.tela!, x))
    setPronto(true)
  }, [rota.tela, pronto, set])
  if (!pronto) return null
  return (
    <div className="sq-pagina hm">
      <Carrossel />
      <div className="hm-coluna">
        <CartaoAtividades />
        <CartaoGalaxia />
        <CartaoLiga />
      </div>
      <BoasVindasBase />
    </div>
  )
}

/* =========================================================== carrossel */
function Carrossel() {
  const { c, set, ir } = useSquad()
  const gal = GALAXIA[(c.galaxia as GalaxiaId) ?? 'atlas'] ?? GALAXIAS[0]
  const [i, setI] = useState(gal.atual)
  const [dir, setDir] = useState(1)
  const [menu, setMenu] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const toque = useRef<number | null>(null)
  const n = gal.planetas.length
  const p = gal.planetas[i % n]
  const ant = n > 1 && (gal.id !== 'orion' || i > 0) ? gal.planetas[(i - 1 + n) % n] : null
  const prox = n > 1 ? gal.planetas[(i + 1) % n] : null
  const nivel = c.planetas[p.id]?.nivel ?? p.nivelAmostra
  const total = c.planetas[p.id]?.total ?? PLANETA[p.id]?.niveis ?? 6
  const p3d = p.tem3d ? (PLANETAS as Record<string, (typeof PLANETAS)[keyof typeof PLANETAS]>)[p.id] : undefined

  useEffect(() => setI(gal.atual), [gal.id, gal.atual])
  useEffect(() => {
    if (!menu) return
    const f = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenu(false)
    window.addEventListener('mousedown', f)
    return () => window.removeEventListener('mousedown', f)
  }, [menu])

  const mover = (d: number) => {
    if (n < 2) return
    setDir(d)
    setI((v) => (v + d + n) % n)
  }
  const trocar = (g: GalaxiaId) => {
    setMenu(false)
    set((x) => {
      x.galaxia = g
    })
  }

  return (
    <section
      className="hm-banner"
      style={{ '--gal': gal.cor } as CSSProperties}
      aria-roledescription="carrossel"
      aria-label={`Galáxia ${gal.nome}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') mover(-1)
        if (e.key === 'ArrowRight') mover(1)
      }}
      onTouchStart={(e) => (toque.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (toque.current === null) return
        const dx = e.changedTouches[0].clientX - toque.current
        if (Math.abs(dx) > 50) mover(dx < 0 ? 1 : -1)
        toque.current = null
      }}
    >
      <AnimatePresence initial={false}>
        <motion.img key={gal.id} className="hm-banner__fundo" src={arte(gal.fundo)} alt="" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} />
      </AnimatePresence>
      <div className="hm-banner__veu" />

      {/* seletor de galáxia */}
      <div className="hm-trocar" ref={menuRef}>
        <button type="button" className="hm-trocar__bt" onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-haspopup="listbox">
          <span>Trocar de Galáxia</span>
          <i />
          <b style={{ background: gal.cor }}>{gal.nome.toUpperCase()}</b>
          <ChevronDown size={20} style={{ transform: menu ? 'rotate(180deg)' : undefined, transition: 'transform .2s' }} />
        </button>
        <AnimatePresence>
          {menu && (
            <motion.ul className="hm-trocar__menu" role="listbox" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}>
              {GALAXIAS.map((g) => (
                <li key={g.id}>
                  <button type="button" role="option" aria-selected={g.id === gal.id} onClick={() => trocar(g.id)}>
                    <span className="hm-trocar__cor" style={{ background: g.cor }} />
                    Galáxia {g.nome}
                    {g.id === gal.id && (
                      <span className="hm-trocar__ok">
                        <Check size={14} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>

      {/* palco */}
      <div className="hm-palco">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          {ant && (
            <motion.button
              key={`a-${gal.id}-${ant.id}`}
              type="button"
              className="hm-lado hm-lado--esq"
              aria-label={`Planeta anterior: ${ant.nome}`}
              onClick={() => mover(-1)}
              initial={{ opacity: 0, x: -40 * dir }}
              animate={{ opacity: 0.92, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <img src={arte(ant.arte)} alt="" />
            </motion.button>
          )}
        </AnimatePresence>
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={`c-${gal.id}-${p.id}`}
            className="hm-centro"
            initial={{ opacity: 0, x: 120 * dir, scale: 0.7 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -120 * dir, scale: 0.7 }}
            transition={{ type: 'spring', damping: 24, stiffness: 220 }}
          >
            {p3d ? (
              <Suspense fallback={<img className="hm-centro__img" src={arte(p.arte)} alt={p.nome} />}>
                <PlanetaGirando planeta={p3d} base="./" tamanho="var(--hm-planeta)" alt={p.nome} halo={false} sombra={false} />
              </Suspense>
            ) : (
              <motion.img className="hm-centro__img" src={arte(p.arte)} alt={p.nome} animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }} />
            )}
          </motion.div>
        </AnimatePresence>
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          {prox && prox.id !== ant?.id && (
            <motion.button
              key={`p-${gal.id}-${prox.id}`}
              type="button"
              className="hm-lado hm-lado--dir"
              aria-label={`Próximo planeta: ${prox.nome}`}
              onClick={() => mover(1)}
              initial={{ opacity: 0, x: 40 * dir }}
              animate={{ opacity: 0.92, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <img src={arte(prox.arte)} alt="" />
            </motion.button>
          )}
        </AnimatePresence>
        {n > 1 && (
          <>
            <button type="button" className="hm-seta hm-seta--esq" aria-label="Planeta anterior" onClick={() => mover(-1)}>
              <ArrowLeft size={22} />
            </button>
            <button type="button" className="hm-seta hm-seta--dir" aria-label="Próximo planeta" onClick={() => mover(1)}>
              <ArrowRight size={22} />
            </button>
          </>
        )}
      </div>

      {/* informações do planeta */}
      <motion.div key={p.id} className="hm-info" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }}>
        <h2>{p.nome}</h2>
        <div className="hm-niveis" role="progressbar" aria-valuenow={nivel} aria-valuemax={total}>
          <i style={{ width: `${(Math.min(nivel, total) / total) * 100}%` }} />
          <span>
            {Math.min(nivel, total)} / {total} níveis
          </span>
        </div>
        <Botao t="g" icFim={<ArrowRight />} onClick={() => (p.id === 'planeta-alfabetizacao' ? ir('alfabetizacao') : ir('planetas', 'planeta', { id: p.id, galaxia: gal.id }))}>
          {nivel >= 6 ? 'Rever' : nivel > 0 ? 'Continuar' : 'Explorar'}
        </Botao>
      </motion.div>

      <div className="hm-dots" role="tablist" aria-label="Planetas">
        {gal.planetas.map((q, k) => (
          <button
            key={q.id}
            type="button"
            role="tab"
            aria-selected={k === i}
            aria-label={q.nome}
            className={cx(k === i && 'is-on')}
            onClick={() => {
              setDir(k > i ? 1 : -1)
              setI(k)
            }}
          />
        ))}
      </div>
    </section>
  )
}

/* =========================================================== atividades */
const pendente = (a: Atividade) => a.status !== 'concluida' && a.status !== 'expirada'

function CartaoAtividades() {
  const { c, ir } = useSquad()
  const pend = c.atividades.filter(pendente).sort((a, b) => a.dias - b.dias)
  const vis = pend.slice(0, 3)
  return (
    <section className="sq-card hm-ativ" aria-label="Atividades e avaliações">
      <header className="hm-card__cab">
        <h2 className="sq-h3">Atividades e avaliações</h2>
        {pend.length > 0 && <span className="hm-badge">{pend.length}</span>}
      </header>
      {vis.length === 0 ? (
        <div className="hm-ativ__vazio">
          <img src={arte('home/vazio-atividades')} alt="" />
          <b>Tudo em dia por aqui!</b>
          <p>Quando chegarem novas atividades e avaliações, elas vão aparecer aqui.</p>
        </div>
      ) : (
        <>
          <ul className="hm-ativ__lista">
            {vis.map((a, k) => {
              const t = TIPOS_ATIVIDADE[a.tipo]
              return (
                <motion.li key={a.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.05 }}>
                  <button type="button" className="hm-ativ__item" onClick={() => ir(t.mod, undefined, { id: a.id })}>
                    <span className="hm-ativ__mini">
                      <img src={arte(t.arte)} alt="" />
                    </span>
                    <span className="hm-ativ__txt">
                      <span className="hm-ativ__tags">
                        <b style={{ color: t.avaliacao ? '#3892f3' : '#e46f00' }}>{t.rot}</b>
                        <i />
                        <span className="sq-trunc">{a.disciplina}</span>
                      </span>
                      <span className="hm-ativ__tit sq-trunc">{a.titulo}</span>
                    </span>
                    <ChevronRight className="hm-ativ__seta" size={22} />
                  </button>
                </motion.li>
              )
            })}
          </ul>
          <Botao v="contorno" cheio className="hm-ativ__bt" icFim={<ArrowRight />} onClick={() => ir('escolas', undefined, { aba: 'andamento' })}>
            Ir para Escolas
          </Botao>
        </>
      )}
    </section>
  )
}

/* =========================================================== galáxia dos campeões */
function CartaoGalaxia() {
  const { c, ir } = useSquad()
  const e = eloAtual(c)
  const fim = jornadaConcluida(c)
  const bau = !fim && bauPendente(c)
  const ultimo = e.indice === ELOS.length - 1
  const cor = e.elo.cor
  const escuro = !!e.elo.textoEscuro
  return (
    <div
      role="button"
      tabIndex={0}
      className={cx('hm-gc', escuro && 'hm-gc--escuro')}
      style={{ '--elo': cor } as CSSProperties}
      onClick={() => ir('galaxia')}
      onKeyDown={(k) => (k.key === 'Enter' || k.key === ' ') && ir('galaxia')}
      aria-label="Galáxia dos Campeões"
    >
      <span className="hm-gc__reflexo" />
      <h2>Galáxia dos Campeões</h2>
      {fim ? (
        <div className="hm-gc__corpo">
          <img className="hm-gc__emblema" src={arte(ELOS[ELOS.length - 1].emblema)} alt="" />
          <div>
            <small>Jornada concluída!</small>
            <strong className="hm-gc__grande">Você alcançou o elo máximo!</strong>
          </div>
        </div>
      ) : bau ? (
        <>
          <div className="hm-gc__corpo">
            <motion.img className="hm-gc__emblema" src={arte('galaxia-dos-campeoes/bau-fechado')} alt="" animate={{ rotate: [0, -6, 6, -3, 0] }} transition={{ repeat: Infinity, duration: 1.6, repeatDelay: 1.2 }} />
            <strong className="hm-gc__grande">{ultimo ? 'Recompensa final liberada!' : 'Recompensa liberada!'}</strong>
          </div>
          <Botao
            cheio
            icFim={<ArrowRight />}
            onClick={(ev) => {
              ev.stopPropagation()
              ir('galaxia', 'bau')
            }}
          >
            {ultimo ? 'Abrir baú final' : 'Abrir baú'}
          </Botao>
        </>
      ) : (
        <>
          <div className="hm-gc__corpo">
            <img className="hm-gc__emblema" src={arte(e.elo.emblema)} alt="" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <small>Seu elo atual</small>
              <strong>{e.elo.nome}</strong>
              <div className="hm-gc__barra">
                <i style={{ width: `${e.progresso * 100}%` }} />
                <span>
                  {num(Math.max(0, c.elo.pts - e.min))} / {num(e.max - e.min)} pts
                </span>
              </div>
            </div>
          </div>
          <p className="hm-gc__rodape">
            <img src={arte('galaxia-dos-campeoes/bau-fechado')} alt="" />
            {e.proximo ? (
              <>
                Próximo elo: <b>{e.proximo.nome}</b>
              </>
            ) : (
              <>
                Recompensa final: <b>Bloqueada</b>
              </>
            )}
          </p>
        </>
      )}
    </div>
  )
}

/* =========================================================== liga / treino surpresa */
function Anel({ p }: { p: number }) {
  const r = 26
  const L = 2 * Math.PI * r
  return (
    <svg className="hm-anel" viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="32" r={r} fill="#fff" stroke="#efefef" strokeWidth="8" />
      <motion.circle
        cx="32"
        cy="32"
        r={r}
        fill="none"
        stroke="#893de7"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={L}
        initial={{ strokeDashoffset: L }}
        animate={{ strokeDashoffset: L * (1 - p) }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        transform="rotate(-90 32 32)"
      />
    </svg>
  )
}

function CartaoLiga() {
  const { c, ir } = useSquad()
  const est = estadoLiga(c)
  if (est === 'inativa')
    return (
      <section className="sq-card hm-liga hm-treino" aria-label="Treino surpresa">
        <h2 className="sq-h3">Treino surpresa</h2>
        <div className="hm-liga__corpo">
          <span className="hm-treino__mini">
            <motion.img src={arte('home/treino-surpresa-dados')} alt="" whileHover={{ rotate: 20, scale: 1.1 }} />
          </span>
          <b className="hm-treino__txt">Sorteie um assunto pra treinar</b>
        </div>
        <Botao v="amarelo" cheio ic={<Shuffle />} onClick={() => ir('treinos', 'roleta')}>
          Sortear
        </Botao>
      </section>
    )
  const abrir = () => ir('liga')
  if (est === 'pronto')
    return (
      <div role="button" tabIndex={0} className="sq-card hm-liga hm-liga--pronto" onClick={abrir} onKeyDown={(k) => k.key === 'Enter' && abrir()} aria-label="Liga das Estrelas: recompensa desbloqueada">
        <h2 className="sq-h3">Liga das Estrelas</h2>
        <div className="hm-liga__corpo">
          <motion.img className="hm-liga__bau" src={arte('galaxia-dos-campeoes/bau-fechado')} alt="" animate={{ scale: [1, 1.08, 1], rotate: [0, -4, 4, 0] }} transition={{ repeat: Infinity, duration: 1.8 }} />
          <b className="hm-liga__pronto">Recompensa desbloqueada!</b>
        </div>
        <Botao
          cheio
          icFim={<ArrowRight />}
          onClick={(ev) => {
            ev.stopPropagation()
            ir('liga', 'bau')
          }}
        >
          Abrir baú
        </Botao>
      </div>
    )
  if (est === 'coletado')
    return (
      <div role="button" tabIndex={0} className="sq-card hm-liga" onClick={abrir} onKeyDown={(k) => k.key === 'Enter' && abrir()} aria-label="Liga das Estrelas: recompensa coletada">
        <h2 className="sq-h3">Liga das Estrelas</h2>
        <div className="hm-liga__corpo">
          <img className="hm-liga__bau" src={arte('galaxia-dos-campeoes/bau-aberto-vazio')} alt="" />
          <div>
            <small className="sq-rotulo">Recompensa coletada!</small>
            <b className="hm-liga__fim">Missões semanais finalizadas</b>
          </div>
        </div>
        <p className="hm-liga__tempo">
          <Arte n="liga-das-estrelas/icone-cronometro" /> Reinicia em {c.liga.terminaEm}
        </p>
      </div>
    )
  return (
    <div role="button" tabIndex={0} className="sq-card hm-liga" onClick={abrir} onKeyDown={(k) => k.key === 'Enter' && abrir()} aria-label="Liga das Estrelas">
      <h2 className="sq-h3">Liga das Estrelas</h2>
      <div className="hm-liga__corpo">
        <span className="hm-liga__anel">
          <Anel p={c.liga.estrelas / c.liga.meta} />
          <img src={arte('galaxia-dos-campeoes/bau-fechado')} alt="" />
        </span>
        <div>
          <span className="hm-liga__num">
            <b>{c.liga.estrelas}</b> / {c.liga.meta}
          </span>
          <span className="hm-liga__sub">estrelas coletadas</span>
        </div>
      </div>
      <p className="hm-liga__tempo">
        <Arte n="liga-das-estrelas/icone-cronometro" /> Termina em {c.liga.terminaEm}
      </p>
    </div>
  )
}

/* =========================================================== pós-onboarding */
const NOME_NACAO = { natuur: 'Natuur', yugen: 'Yugen', astra: 'Astra' } as const

function BoasVindasBase() {
  const { c, rota, ir } = useSquad()
  const quer = !!rota.p?.boasVindasBase || rota.tela === 'boas-vindas-base'
  const [aberto, setAberto] = useState(false)
  useEffect(() => {
    if (!quer) return
    const t = window.setTimeout(() => setAberto(true), 800)
    return () => window.clearTimeout(t)
  }, [quer])
  const n = c.usuario.nacao
  return (
    <Modal aberto={aberto} onFechar={() => setAberto(false)} centro rotulo="Conhecer a base">
      <h2 className="sq-h2">Quer conhecer a base {NOME_NACAO[n]}?</h2>
      <p className="sq-sub">Descubra histórias, habilidades e personagens que fazem parte da sua nação.</p>
      <img src={arte(`onboarding/base-${n}`)} alt="" style={{ width: '100%', borderRadius: 16, aspectRatio: '436 / 260', objectFit: 'cover' }} />
      <Botao
        cheio
        onClick={() => {
          setAberto(false)
          ir('base', undefined, { nacao: n })
        }}
      >
        Conhecer a base
      </Botao>
      <Botao v="fantasma" onClick={() => setAberto(false)}>
        Agora não
      </Botao>
    </Modal>
  )
}
