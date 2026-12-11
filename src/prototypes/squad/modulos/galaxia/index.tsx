// Galáxia dos Campeões (sistema de elos): elo atual, próximo elo com barra da faixa, baú ao concluir,
// recompensas → coletar → sobe de elo; modal "Sua jornada pelos Elos" e tooltip.
// Atalhos: #/p/squad?screen=galaxia.<tela> (ver TELAS). Regras e helpers em regras.ts.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Info, Lock, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useModulo, useSquad } from '../../nucleo/estado'
import type { Conta } from '../../nucleo/dados'
import { Botao, Confete, Modal, arte, cx, num, useConfete } from '../../nucleo/ui'
import { FluxoBau, type FaseBau } from '../liga/recompensas'
import { ELOS, GALAXIA_INICIAL, PONTOS_EXEMPLO, bauPendente, eloAtual, jornadaConcluida, type EloId, type EloInfo, type EstadoGalaxia } from './regras'
import './galaxia.css'

const G = (n: string) => `galaxia-dos-campeoes/${n}`
const ESTADOS = [
  { id: 'inicial', rot: 'inicial', k: 'inicial' },
  { id: '50', rot: 'em progresso (50%)', k: 'meio' },
  { id: 'concluido', rot: 'concluído (baú liberado)', k: 'concluido' },
] as const

export const TELAS: { id: string; rot: string }[] = [
  ...ELOS.flatMap((e) => ESTADOS.map((s) => ({ id: `${e.id}-${s.id}`, rot: `${e.nome} · ${s.rot}` }))),
  { id: 'prisma-concluida', rot: 'Jornada concluída (Prisma Estelar coletado)' },
  { id: 'elos', rot: 'Modal Sua jornada pelos Elos' },
  { id: 'elos-ouro', rot: 'Modal dos Elos (Ouro atual)' },
  { id: 'tooltip', rot: 'Tooltip do título' },
  { id: 'bau', rot: 'Abertura do baú' },
  { id: 'recompensas', rot: 'Recompensas do baú' },
  { id: 'visualizador', rot: 'Visualizador de item' },
  { id: 'pacote', rot: 'Pacote Galáctico' },
  { id: 'carta', rot: 'Carta a revelar' },
  { id: 'carta-revelada', rot: 'Carta revelada' },
  { id: 'panorama', rot: 'Panorama do cenário' },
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

/** coloca a conta num elo/estado de exemplo (pontos e baús coerentes) */
export function irParaElo(x: Conta, id: EloId, k: 'inicial' | 'meio' | 'concluido') {
  const i = ELOS.findIndex((e) => e.id === id)
  x.elo.pts = PONTOS_EXEMPLO[id][k]
  const g: EstadoGalaxia = { ...GALAXIA_INICIAL, ...((x.mods.galaxia as EstadoGalaxia | undefined) ?? {}) }
  g.baus = i
  x.mods.galaxia = g
}
function jornadaToda(x: Conta) {
  x.elo.pts = PONTOS_EXEMPLO.prisma.concluido
  x.mods.galaxia = { ...GALAXIA_INICIAL, ...((x.mods.galaxia as EstadoGalaxia | undefined) ?? {}), baus: ELOS.length }
}

function preset(t: string, c: Conta): ((x: Conta) => void) | null {
  const m = t.match(/^(madeira|bronze|prata|ouro|diamante|prisma)-(inicial|50|concluido)$/)
  if (m) {
    const k = ESTADOS.find((s) => s.id === m[2])!.k
    return (x) => irParaElo(x, m[1] as EloId, k)
  }
  if (t === 'prisma-concluida') return jornadaToda
  if (t === 'elos-ouro') return (x) => irParaElo(x, 'ouro', 'meio')
  if (FLUXO[t]) return bauPendente(c) ? null : (x) => irParaElo(x, 'madeira', 'concluido')
  return null
}

export default function Modulo() {
  const { c, set, rota, tela, ir, aviso, voltar, podeVoltar } = useSquad()
  const [, setG] = useModulo<EstadoGalaxia>('galaxia', GALAXIA_INICIAL)
  const t = rota.tela ?? ''
  const aplicados = useRef(new WeakSet<object>())
  const fn = aplicados.current.has(rota) ? null : preset(t, c)

  useLayoutEffect(() => {
    if (aplicados.current.has(rota)) return
    aplicados.current.add(rota)
    if (fn) set(fn)
  })

  if (fn) return null
  const e = eloAtual(c)

  if (FLUXO[t])
    return (
      <FluxoBau
        key={t}
        fundo={e.elo.fundo}
        inicio={FLUXO[t]}
        voltarRot="Voltar para a Galáxia"
        aoColetar={() => {
          const ultimo = e.indice === ELOS.length - 1
          setG((g) => {
            g.baus = Math.min(ELOS.length, (g.baus ?? 0) + 1)
            g.recompensas = Array.from(new Set([...(g.recompensas ?? []), 'traje-halloween', 'fundo-halloween', 'carta-sylvaris-prime']))
          })
          aviso('ok', 'Recompensas coletadas!', 'Você pode ver as recompensas no seu perfil.')
          ir('galaxia', undefined, { subiu: ultimo ? 'jornada' : ELOS[e.indice + 1].id })
        }}
        aoSair={() => (podeVoltar ? voltar() : tela(''))}
      />
    )

  return <PaginaElo key={t} modalInicial={t === 'elos' || t === 'elos-ouro'} dicaInicial={t === 'tooltip'} subiu={rota.p?.subiu as string | undefined} />
}

/* ================================================================== página do elo */
function PaginaElo({ modalInicial, dicaInicial, subiu }: { modalInicial: boolean; dicaInicial: boolean; subiu?: string }) {
  const { c, ir, tela } = useSquad()
  const e = eloAtual(c)
  const jornada = jornadaConcluida(c)
  const pend = bauPendente(c)
  const [modal, setModal] = useState(modalInicial)
  const [demo, setDemo] = useState(false)
  const [conf, soltar] = useConfete(3400)

  useEffect(() => {
    if (!subiu) return
    const t = window.setTimeout(soltar, 450)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="sq-pagina sq-pagina--larga gx-pagina">
      <div className="gx-painel" style={{ ['--cor' as string]: e.elo.cor } as CSSProperties}>
        <AnimatePresence initial={false}>
          <motion.div
            key={e.elo.id}
            className="gx-painel__fundo"
            style={{ backgroundImage: `url(${arte(e.elo.fundo)})` }}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          />
        </AnimatePresence>
        <div className="gx-painel__veu" />

        <div className="gx-topo">
          <button type="button" className="gx-vidro" onClick={() => ir('home')}>
            <ArrowLeft /> Voltar
          </button>
          <button type="button" className="gx-vidro" onClick={() => setModal(true)}>
            Conheça os Elos <Info />
          </button>
        </div>

        <header className="gx-cab">
          <h1>
            Galáxia dos Campeões <Dica inicial={dicaInicial} />
          </h1>
          <p>Sua jornada começa aqui: aprenda, ganhe pontos e descubra até onde você pode chegar!</p>
        </header>

        <div className="gx-cards">
          <CartaoElo e={e} subiu={!!subiu} />
          <CartaoProximo e={e} pts={c.elo.pts} jornada={jornada} pendente={pend} aoAbrir={() => tela('bau')} />
        </div>

        <button type="button" className="gx-demo-bt" onClick={() => setDemo(true)}>
          <SlidersHorizontal /> Simular progresso (protótipo)
        </button>
      </div>

      <FolhaElos aberta={modal} onFechar={() => setModal(false)} atual={e.indice} />
      <DemoGalaxia aberto={demo} onFechar={() => setDemo(false)} />
      <Confete ativo={conf} n={90} />
    </div>
  )
}

/* ------------------------------------------------------------------ tooltip do título */
function Dica({ inicial }: { inicial: boolean }) {
  const [aberta, setAberta] = useState(inicial)
  return (
    <span className="gx-dica" onMouseEnter={() => setAberta(true)} onMouseLeave={() => setAberta(false)}>
      <button type="button" aria-label="O que é a Galáxia dos Campeões?" aria-expanded={aberta} onClick={() => setAberta((v) => !v)} onFocus={() => setAberta(true)} onBlur={() => setAberta(false)}>
        <Info />
      </button>
      <AnimatePresence>
        {aberta && (
          <motion.span className="gx-dica__balao" role="tooltip" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.15 }}>
            Quanto mais pontos você conquista, mais alto é seu Elo! Avance até o nível máximo e desbloqueie recompensas.
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}

/* ------------------------------------------------------------------ cartão do elo atual */
function CartaoElo({ e, subiu }: { e: EloInfo; subiu: boolean }) {
  const { elo } = e
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={elo.id}
        className={cx('gx-elo', elo.textoEscuro && 'gx-elo--escuro')}
        style={{ ['--cor' as string]: elo.cor } as CSSProperties}
        initial={subiu ? { rotateY: 90, opacity: 0, scale: 0.9 } : { opacity: 0, y: 16 }}
        animate={{ rotateY: 0, opacity: 1, scale: 1, y: 0 }}
        exit={{ rotateY: -90, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 160, damping: 18 }}
      >
        <span className="gx-elo__reflexo" />
        <div className="gx-elo__emblema">
          <motion.span className="gx-elo__brilho" animate={{ opacity: [0.35, 0.7, 0.35], scale: [0.95, 1.08, 0.95] }} transition={{ repeat: Infinity, duration: 3.2 }} />
          <motion.img
            src={arte(elo.emblema)}
            alt={`Emblema do elo ${elo.nome}`}
            style={{ width: `min(${elo.tam}px, 82%)` }}
            initial={subiu ? { scale: 0.3, rotate: -25 } : false}
            animate={{ scale: 1, rotate: 0, y: [0, -8, 0] }}
            transition={{ scale: { type: 'spring', stiffness: 180, damping: 12, delay: 0.25 }, rotate: { type: 'spring', delay: 0.25 }, y: { repeat: Infinity, duration: 3.6, ease: 'easeInOut' } }}
          />
        </div>
        <small>SEU ELO ATUAL</small>
        <hr />
        <b className="gx-elo__nome">{elo.nome.toUpperCase()}</b>
        <span className="gx-elo__titulo">{elo.titulo}</span>
      </motion.div>
    </AnimatePresence>
  )
}

/* ------------------------------------------------------------------ cartão "Próximo elo" */
function CartaoProximo({ e, pts, jornada, pendente, aoAbrir }: { e: EloInfo; pts: number; jornada: boolean; pendente: boolean; aoAbrir: () => void }) {
  const ultimo = !e.proximo
  const rotulo = ultimo ? 'VOCÊ CHEGOU AO TOPO' : 'PRÓXIMO ELO'
  const nome = jornada ? 'JORNADA CONCLUÍDA!' : ultimo ? 'RECOMPENSA FINAL' : e.proximo!.nome.toUpperCase()
  const texto = jornada ? 'Parabéns! Você alcançou o elo máximo!' : ultimo ? 'Continue pontuando para desbloquear o último baú!' : 'Alcance o próximo elo e desbloqueie o baú de recompensas!'
  const legenda = jornada
    ? 'Meta concluída! Baú de recompensas coletado.'
    : e.concluido
      ? ultimo
        ? 'Meta concluída! Baú de recompensas disponível.'
        : '0 pontos restantes. Baú de recompensas liberado.'
      : ultimo
        ? `Faltam ${num(e.faltam)} pontos para liberar a recompensa!`
        : `Faltam ${num(e.faltam)} pontos para chegar ao próximo elo.`
  const cheia = e.progresso >= 1

  return (
    <motion.div className="gx-prox" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
      <small className="gx-prox__rot">{rotulo}</small>
      <hr />
      <AnimatePresence mode="wait">
        <motion.b key={nome} className="gx-prox__nome" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
          {nome}
        </motion.b>
      </AnimatePresence>
      <p className="gx-prox__txt">{texto}</p>

      <div className={cx('gx-prox__bau', pendente && 'gx-prox__bau--pronto')}>
        {pendente && <motion.span className="gx-prox__aura" animate={{ scale: [0.9, 1.15, 0.9], opacity: [0.5, 0.95, 0.5] }} transition={{ repeat: Infinity, duration: 1.8 }} />}
        <motion.img
          key={jornada ? 'vazio' : 'fechado'}
          src={arte(G(jornada ? 'bau-aberto-vazio' : 'bau-fechado'))}
          alt={jornada ? 'Baú aberto e vazio' : 'Baú de recompensas'}
          animate={pendente ? { rotate: [0, -7, 7, -5, 5, 0], y: [0, -6, 0], scale: [1, 1.08, 1] } : jornada ? { y: 0 } : { y: [0, -6, 0] }}
          transition={pendente ? { repeat: Infinity, duration: 1.4, repeatDelay: 0.6 } : { repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        />
      </div>

      <div className={cx('gx-barra', cheia && 'gx-barra--cheia')} role="progressbar" aria-valuemin={e.min} aria-valuemax={e.max} aria-valuenow={Math.min(pts, e.max)} aria-label="Progresso no elo">
        <motion.i initial={{ width: 0 }} animate={{ width: `${e.progresso * 100}%` }} transition={{ duration: 1.05, ease: [0.2, 0.8, 0.2, 1] }} />
        <span>
          {num(pts)} / {num(e.max)} pts
        </span>
        <span className="gx-barra__claro" aria-hidden style={{ clipPath: `inset(0 ${100 - e.progresso * 100}% 0 0)` }}>
          {num(pts)} / {num(e.max)} pts
        </span>
      </div>
      <p className="gx-prox__legenda">{legenda}</p>

      {pendente ? (
        <Botao t="g" cheio className="gx-prox__bt" onClick={aoAbrir} icFim={<ArrowRight />}>
          Abrir baú
        </Botao>
      ) : jornada ? (
        <Botao t="g" cheio disabled className="gx-prox__bt gx-bt-apagado" ic={<img src={arte(G('icone-check-final.svg'))} alt="" className="gx-bt-ic" />}>
          Recompensas conquistadas
        </Botao>
      ) : (
        <Botao t="g" cheio disabled className="gx-prox__bt gx-bt-apagado" ic={<Lock />}>
          Recompensa bloqueada
        </Botao>
      )}
    </motion.div>
  )
}

/* ------------------------------------------------------------------ folha "Sua jornada pelos Elos" */
function FolhaElos({ aberta, onFechar, atual }: { aberta: boolean; onFechar: () => void; atual: number }) {
  useEffect(() => {
    if (!aberta) return
    const k = (ev: KeyboardEvent) => ev.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberta, onFechar])
  const raiz = (document.querySelector('.sq') as HTMLElement | null) ?? document.body
  return createPortal(
    <AnimatePresence>
      {aberta && (
        <motion.div key="veu" className="gx-folha-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(ev) => ev.target === ev.currentTarget && onFechar()}>
          <motion.div
            className="gx-folha"
            role="dialog"
            aria-modal="true"
            aria-label="Sua jornada pelos Elos"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.44, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <button type="button" className="gx-folha__fechar" onClick={onFechar}>
              FECHAR <X />
            </button>
            <h2>Sua jornada pelos Elos</h2>
            <p>Conquiste a quantidade de pontos necessária para subir de elo.</p>
            <ol className="gx-folha__lista">
              {ELOS.map((el, i) => {
                const st = i < atual ? 'passado' : i === atual ? 'atual' : 'futuro'
                return (
                  <motion.li
                    key={el.id}
                    className={cx('gx-mini', `gx-mini--${st}`, el.textoEscuro && 'gx-mini--escuro')}
                    style={{ ['--cor' as string]: el.cor } as CSSProperties}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: st === 'passado' ? 0.45 : 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.06 }}
                  >
                    {st === 'atual' && <span className="gx-mini__aqui">Você está aqui!</span>}
                    {st === 'passado' && (
                      <span className="gx-mini__ok" aria-label="Conquistado">
                        <Check />
                      </span>
                    )}
                    {st === 'atual' && <span className="gx-elo__reflexo" />}
                    <small>{el.titulo}</small>
                    <img src={arte(el.emblema)} alt="" style={{ width: el.tamModal }} />
                    <b>{el.nome}</b>
                    <span>{st === 'futuro' ? `${num(el.min)} pts` : 'Conquistado!'}</span>
                  </motion.li>
                )
              })}
            </ol>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    raiz,
  )
}

/* ------------------------------------------------------------------ modo demonstração (protótipo) */
function DemoGalaxia({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  const { c, set, premiar } = useSquad()
  const e = eloAtual(c)
  const ir = (f: (x: Conta) => void) => {
    set(f)
    onFechar()
  }
  return (
    <Modal aberto={aberto} onFechar={onFechar} tam="l" rotulo="Simular progresso na Galáxia">
      <h2 className="sq-h2">Simular progresso na Galáxia</h2>
      <p className="sq-sub">
        Controles do protótipo. Hoje: <b>{e.elo.nome}</b> com {num(c.elo.pts)} pts.
      </p>
      <div className="gx-demo">
        {ELOS.map((el) => (
          <div key={el.id} className="gx-demo__linha">
            <span className="gx-demo__elo">
              <img src={arte(el.emblema)} alt="" />
              {el.nome}
            </span>
            {ESTADOS.map((s) => (
              <Botao key={s.id} t="p" v="neutro" onClick={() => ir((x) => irParaElo(x, el.id, s.k))}>
                {s.id === 'inicial' ? 'Inicial' : s.id === '50' ? '50%' : 'Concluído'}
              </Botao>
            ))}
          </div>
        ))}
        <div className="gx-demo__linha">
          <Botao t="p" v="roxo" onClick={() => ir(jornadaToda)}>
            Jornada concluída
          </Botao>
          <Botao
            t="p"
            onClick={() => {
              premiar({ pontos: 10_000, motivo: 'Simulação de atividade' })
              onFechar()
            }}
          >
            Ganhar +10.000 pts
          </Botao>
          <Botao
            t="p"
            onClick={() => {
              premiar({ pontos: Math.max(1, e.faltam), motivo: 'Simulação: meta do elo' })
              onFechar()
            }}
            disabled={e.concluido}
          >
            Completar a meta
          </Botao>
        </div>
      </div>
    </Modal>
  )
}
