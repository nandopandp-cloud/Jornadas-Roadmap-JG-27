// Aba 1 · Minhas conquistas: cards por níveis, filtro de ano e modais de novo nível / nível máximo.
import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Botao, Modal, Vazio, arte, cx, num } from '../../nucleo/ui'
import { Suspenso } from './comp'
import { ANOS, ANOS_FIXOS, ANO_ATUAL, COLECAO_INICIAL, CONQUISTAS, conquistasAtuais, estadoConquista, type EstadoConquista } from './dados'

export type CfgConquistas = { fixture?: Record<string, number>; ano?: string; anoAberto?: boolean; modal?: { id: string; max: boolean } }

export function CardConquista({ e, flash, compacto }: { e: EstadoConquista; flash?: boolean; compacto?: boolean }) {
  const zerada = e.valor <= 0 && !e.max
  const fmt = (v: number) => num(v)
  return (
    <div className={cx('cq-conq', e.max && 'cq-conq--max', zerada && 'cq-conq--zero', flash && 'cq-conq--flash', compacto && 'cq-conq--compacto')} id={`cq-conq-${e.def.id}`}>
      <div className="cq-conq__ic">
        <img src={arte(e.def.arte)} alt="" draggable={false} />
        <span className="cq-conq__nivel">{e.max ? 'Nível máx' : `Nível ${e.nivel}`}</span>
      </div>
      <div className="cq-conq__txt">
        <b className="cq-conq__nome">{e.def.nome}</b>
        <span className="cq-conq__desc">{e.desc}</span>
        {e.max ? (
          <span className="cq-conq__ok">Conquista alcançada!</span>
        ) : (
          <div className="cq-conq__prog">
            <div className="cq-conq__barra" role="progressbar" aria-valuenow={e.valor} aria-valuemin={0} aria-valuemax={e.meta}>
              <i style={{ width: `${Math.min(100, (e.valor / e.meta) * 100)}%` }} />
            </div>
            <span className="cq-conq__cont">
              {fmt(Math.min(e.valor, e.meta))} / {fmt(e.meta)}
              {e.def.pts ? ' pts' : ''}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

export function AbaConquistas({ cfg }: { cfg: CfgConquistas }) {
  const { c } = useSquad()
  const [m, setM] = useModulo('conquistas', COLECAO_INICIAL)
  const [ano, setAno] = useState(cfg.ano ?? ANO_ATUAL)
  const [modal, setModal] = useState<{ id: string; max: boolean; nivel: number } | null>(null)
  const [flash, setFlash] = useState<string | null>(null)

  const lista = useMemo(() => {
    if (ano !== ANO_ATUAL) {
      const f = ANOS_FIXOS[ano]
      return f ? CONQUISTAS.map((d) => estadoConquista(d, f[d.id] ?? 0)) : null
    }
    if (cfg.fixture) return CONQUISTAS.map((d) => estadoConquista(d, cfg.fixture![d.id] ?? 0))
    return conquistasAtuais(c)
  }, [ano, cfg.fixture, c])

  // modal pedido pelo atalho (Figma)
  useEffect(() => {
    if (!cfg.modal || !lista) return
    const e = lista.find((x) => x.def.id === cfg.modal!.id)
    if (!e) return
    const t = window.setTimeout(() => abrir(e.def.id, e.max, e.nivel), 350)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ao vivo: se alguma conquista subiu de nível desde a última visita, mostra o modal
  const iniciou = useRef(false)
  useEffect(() => {
    if (cfg.fixture || cfg.modal || ano !== ANO_ATUAL || iniciou.current) return
    iniciou.current = true
    const atuais = conquistasAtuais(c)
    const subiu = atuais.find((e) => m.vistos[e.def.id] !== undefined && e.nivel > m.vistos[e.def.id])
    const faltam = atuais.some((e) => m.vistos[e.def.id] === undefined)
    if (faltam)
      setM((v) => {
        for (const e of atuais) if (v.vistos[e.def.id] === undefined) v.vistos[e.def.id] = e.nivel
      })
    if (subiu) {
      const t = window.setTimeout(() => abrir(subiu.def.id, subiu.max, subiu.nivel), 400)
      return () => window.clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function abrir(id: string, max: boolean, nivel: number) {
    document.getElementById(`cq-conq-${id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    setFlash(id)
    window.setTimeout(() => setModal({ id, max, nivel }), 350)
  }
  function fechar() {
    if (modal && !cfg.fixture)
      setM((v) => {
        v.vistos[modal.id] = modal.nivel
      })
    setModal(null)
    setFlash(null)
  }

  const def = modal ? CONQUISTAS.find((d) => d.id === modal.id) : undefined

  return (
    <>
      <div className="cq-cab">
        <h2 className="cq-cab__tit">Minhas conquistas</h2>
        <Suspenso rotulo="Ano" valor={ano} onChange={setAno} abertoInicial={cfg.anoAberto} opcoes={ANOS.map((a) => ({ id: a, rot: a }))} className="cq-susp--ano" />
      </div>
      {lista ? (
        <div className="cq-lista">
          {lista.map((e, i) => (
            <motion.div key={`${ano}-${e.def.id}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <CardConquista e={e} flash={flash === e.def.id} />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="cq-vazio">
          <Vazio arte="liga-das-estrelas/planeta-vazio" titulo={`Nenhuma conquista em ${ano}`} texto="Você ainda não usava a plataforma neste ano. Suas conquistas aparecem aqui a partir do seu primeiro ano letivo.">
            <Botao v="contorno" onClick={() => setAno(ANO_ATUAL)}>
              Ver {ANO_ATUAL}
            </Botao>
          </Vazio>
        </div>
      )}
      <Modal aberto={!!modal} onFechar={fechar} centro rotulo={modal?.max ? 'Nível máximo alcançado' : 'Subiu de nível'}>
        {modal && def && (
          <div className="cq-mitem">
            <div className="cq-mitem__topo">
              <motion.img src={arte(def.arte)} alt="" initial={{ scale: 0.4, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', damping: 11, stiffness: 200, delay: 0.1 }} />
            </div>
            <h2 className="sq-h2">{modal.max ? 'Nível máximo alcançado!' : `Subiu para o Nível ${modal.nivel}!`}</h2>
            <p className="cq-mitem__txt">
              {modal.max ? (
                'Você chegou ao último nível desta conquista. Mandou muito bem!'
              ) : (
                <>
                  Você desbloqueou um novo nível desta conquista.
                  <br />
                  Continue assim para alcançar o próximo!
                </>
              )}
            </p>
            <Botao cheio onClick={fechar}>
              Fechar
            </Botao>
          </div>
        )}
      </Modal>
    </>
  )
}
