// Abas 2 e 3 · Minhas medalhas e Meus cenários (por galáxia e planeta, ou por eventos).
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { arte, cx } from '../../nucleo/ui'
import { ModalBloqueado, ModalItem, SeletorGalaxia, Suspenso, TileBloqueado, Visualizador } from './comp'
import { useSquad } from '../../nucleo/estado'
import { recompensasBau } from '../perfil/dados'
import { CENARIO_BAU, EVENTOS, GALAXIA, deOutraNacao, planetaCompleto, type ItemColecao } from './dados'

type Aberto = { img: string; nome: string; texto: string; especial?: boolean }

export type CfgColecao = {
  galaxia?: string
  galaxiaAberta?: boolean
  tipo?: 'planetas' | 'eventos'
  tipoAberto?: boolean
  /** id do item com o modal aberto ("planeta-mitologia" para a Medalha do Planeta) */
  modal?: string
  visualizar?: boolean
}

function Tile({ item, cen, especial, onClick }: { item: ItemColecao; cen?: boolean; especial?: boolean; onClick: () => void }) {
  return (
    <motion.button type="button" whileTap={{ scale: 0.94 }} className={cx('cq-tile', cen && 'cq-tile--cen', especial && 'cq-tile--esp')} onClick={onClick} aria-label={item.nome}>
      <span className="cq-tile__img">
        <img src={arte(item.arte ?? '')} alt="" loading="lazy" draggable={false} />
      </span>
      <span className="cq-tile__nome">{item.nome}</span>
    </motion.button>
  )
}

function useAbertos(cfg: CfgColecao, achar: (id: string) => Aberto | undefined) {
  const [aberto, setAberto] = useState<Aberto | null>(null)
  const [vis, setVis] = useState<Aberto | null>(null)
  const [bloq, setBloq] = useState(false)
  // estado pedido pelo atalho: abre depois de montar (o portal precisa da raiz .sq já na tela)
  useEffect(() => {
    if (!cfg.modal) return
    const t = window.setTimeout(() => (cfg.visualizar ? setVis : setAberto)(achar(cfg.modal!) ?? null), 120)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return { aberto, setAberto, vis, setVis, bloq, setBloq }
}

/* ===================================================================== Medalhas */
export function AbaMedalhas({ galaxia, setGalaxia, cfg }: { galaxia: string; setGalaxia: (g: string) => void; cfg: CfgColecao }) {
  const g = GALAXIA[galaxia]
  const achar = (id: string): Aberto | undefined => {
    for (const p of g.planetas) {
      if (id === `planeta-${p.id}`) return { img: 'conquistas/medalha-do-planeta', nome: `Medalha do ${p.nome}`, texto: 'Você completou este planeta! Agora você pode usar esta medalha especial no seu perfil.', especial: true }
      const it = p.medalhas.find((x) => x.id === id)
      if (it) return { img: it.arte!, nome: it.nome, texto: `Você terminou o nível no ${p.nome}.` }
    }
  }
  const { aberto, setAberto, vis, setVis, bloq, setBloq } = useAbertos(cfg, achar)
  return (
    <>
      <div className="cq-cab">
        <h2 className="cq-cab__tit">Minhas medalhas</h2>
        <SeletorGalaxia valor={galaxia} onChange={setGalaxia} abertoInicial={cfg.galaxiaAberta} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={galaxia} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }}>
          {g.planetas.map((p) => (
            <section key={p.id} className="cq-planeta">
              <h3 className="cq-planeta__tit">
                {p.nome} <span>{p.medalhas.length} / {p.total}</span>
              </h3>
              <div className="cq-tiles">
                {p.medalhas.map((it) => (
                  <Tile key={it.id} item={it} onClick={() => setAberto(achar(it.id)!)} />
                ))}
                {Array.from({ length: p.total - p.medalhas.length }, (_, i) => (
                  <TileBloqueado key={i} tipo="medalha" onClick={() => setBloq(true)} />
                ))}
                {planetaCompleto(p) && <Tile especial item={{ id: `planeta-${p.id}`, nome: 'Medalha do Planeta', arte: 'conquistas/medalha-do-planeta' }} onClick={() => setAberto(achar(`planeta-${p.id}`)!)} />}
              </div>
            </section>
          ))}
        </motion.div>
      </AnimatePresence>
      <ModalItem
        aberto={!!aberto}
        onFechar={() => setAberto(null)}
        img={aberto?.img}
        titulo={aberto?.nome ?? ''}
        texto={aberto?.texto}
        onZoom={() => {
          setVis(aberto)
          setAberto(null)
        }}
      />
      <AnimatePresence>{vis && <Visualizador key="v" src={vis.img} nome={vis.nome} onFechar={() => setVis(null)} />}</AnimatePresence>
      <ModalBloqueado aberto={bloq} onFechar={() => setBloq(false)} />
    </>
  )
}

/* ===================================================================== Cenários */
const TEXTO_CENARIO = (
  <>
    Você ganhou este cenário como recompensa.
    <br />
    Agora você pode usá-lo no seu perfil.
  </>
)

export function AbaCenarios({ galaxia, setGalaxia, cfg }: { galaxia: string; setGalaxia: (g: string) => void; cfg: CfgColecao }) {
  const [tipo, setTipo] = useState<'planetas' | 'eventos'>(cfg.tipo ?? 'planetas')
  const g = GALAXIA[galaxia]
  // cenários de outra nação (Espaço, Base, Olimpíadas 2024) não aparecem para o explorador
  const { c } = useSquad()
  const nacao = c.usuario.nacao ?? 'natuur'
  // o cenário do Pacote Galáctico aparece conquistado depois de coletar o baú (Liga ou Galáxia)
  const temBau = recompensasBau(c).has(CENARIO_BAU.recompensa)
  const eventos = [
    { ...CENARIO_BAU.grupo, total: 1, todos: [CENARIO_BAU.item], itens: temBau ? [CENARIO_BAU.item] : [] },
    ...EVENTOS.map((e) => {
      const todos = e.todos.filter((x) => !deOutraNacao(x.id, nacao))
      return { ...e, total: todos.length, itens: e.itens.filter((x) => !deOutraNacao(x.id, nacao)) }
    }),
  ]
  const achar = (id: string): Aberto | undefined => {
    for (const p of g.planetas) {
      const it = p.cenarios.find((x) => x.id === id)
      if (it) return { img: it.arte!, nome: it.nome, texto: '' }
    }
    for (const e of eventos) {
      const it = e.itens.find((x) => x.id === id)
      if (it) return { img: it.arte!, nome: it.nome, texto: '' }
    }
  }
  const { aberto, setAberto, vis, setVis, bloq, setBloq } = useAbertos(cfg, achar)
  const grupos =
    tipo === 'planetas'
      ? g.planetas.map((p) => ({ id: p.id, nome: p.nome, total: p.totalCenarios ?? p.total, itens: p.cenarios }))
      : eventos
  return (
    <>
      <div className="cq-cab">
        <h2 className="cq-cab__tit">Meus cenários</h2>
        <div className="cq-cab__ctl">
          <Suspenso
            rotulo="Tipo de cenário"
            valor={tipo}
            onChange={setTipo}
            abertoInicial={cfg.tipoAberto}
            className="cq-susp--tipo"
            opcoes={[
              { id: 'planetas', rot: 'Planetas' },
              { id: 'eventos', rot: 'Eventos' },
            ]}
          />
          <SeletorGalaxia valor={galaxia} onChange={setGalaxia} desabilitado={tipo === 'eventos'} abertoInicial={cfg.galaxiaAberta} />
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tipo + galaxia} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }}>
          {grupos.map((p) => (
            <section key={p.id} className="cq-planeta">
              <h3 className="cq-planeta__tit">
                {p.nome} <span>{p.itens.length} / {p.total}</span>
              </h3>
              <div className="cq-tiles cq-tiles--cen">
                {p.itens.map((it) => (
                  <Tile key={it.id} cen item={it} onClick={() => setAberto(achar(it.id)!)} />
                ))}
                {Array.from({ length: p.total - p.itens.length }, (_, i) => (
                  <TileBloqueado key={i} tipo="cenario" onClick={() => setBloq(true)} />
                ))}
              </div>
            </section>
          ))}
        </motion.div>
      </AnimatePresence>
      <ModalItem
        largo
        aberto={!!aberto}
        onFechar={() => setAberto(null)}
        img={aberto?.img}
        titulo={aberto?.nome ?? ''}
        texto={TEXTO_CENARIO}
        onZoom={() => {
          setVis(aberto)
          setAberto(null)
        }}
      />
      <AnimatePresence>{vis && <Visualizador key="v" src={vis.img} nome={vis.nome} onFechar={() => setVis(null)} />}</AnimatePresence>
      <ModalBloqueado aberto={bloq} onFechar={() => setBloq(false)} />
    </>
  )
}
