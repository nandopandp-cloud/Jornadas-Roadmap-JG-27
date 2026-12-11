// Minha Ofensiva: dias seguidos, recorde, bloqueios, calendário e como funciona.
// Exporta também o popover do fogo (barra superior) e o vigia que abre o modal do dia — a casca monta os dois.
import { motion } from 'framer-motion'
import { ArrowLeft, ChevronLeft, ChevronRight, Flame, Snowflake } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useModulo, useSquad } from '../../nucleo/estado'
import { arte, cx } from '../../nucleo/ui'
import { BarraOf, ModalOfensiva, PopoverOfensiva, type ModalOf } from './pecas'
import { LETRAS, MESES, OFENSIVA_INICIAL, PRESETS, diasAtras, hoje0, marcaDe, metaDe } from './regras'
import './ofensiva.css'

export { PopoverOfensiva, VigiaOfensiva } from './pecas'

type Estado = { rot: string; preset?: string; pop?: boolean; modal?: ModalOf }
const ESTADOS: Record<string, Estado> = {
  principal: { rot: 'Minha Ofensiva (conta atual)' },
  'sem-ofensiva': { rot: 'Página · sem ofensiva', preset: 'sem-ofensiva' },
  '3dias': { rot: 'Página · 3 dias', preset: '3dias' },
  '7dias': { rot: 'Página · 7 dias', preset: '7dias' },
  '15dias': { rot: 'Página · 15 dias', preset: '15dias' },
  perdida: { rot: 'Página · ofensiva perdida', preset: 'perdida' },
  'popover-sem': { rot: 'Popover · sem ofensiva', preset: 'sem-ofensiva', pop: true },
  'popover-3dias': { rot: 'Popover · 3 dias', preset: '3dias', pop: true },
  'popover-7dias': { rot: 'Popover · 7 dias', preset: '7dias', pop: true },
  'popover-15dias': { rot: 'Popover · 15 dias', preset: '15dias', pop: true },
  'popover-perdida': { rot: 'Popover · ofensiva perdida', preset: 'perdida', pop: true },
  'popover-pendente': { rot: 'Popover · atividade de hoje pendente', preset: 'pendente', pop: true },
  ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`dia-${i + 1}`, { rot: `Modal · dia ${i + 1}`, preset: `dia-${i + 1}`, modal: { tipo: i + 1 === 7 ? 'desafio' : 'dia', n: i + 1 } } as Estado])),
  ...Object.fromEntries(
    [
      [15, 7],
      [30, 15],
      [60, 30],
      [90, 60],
      [120, 90],
    ].map(([meta, n]) => [`desafio-${meta}`, { rot: `Modal · novo desafio ${n} → ${meta}`, preset: `desafio-${meta}`, modal: { tipo: 'desafio', n } } as Estado]),
  ),
  'bloqueio-1': { rot: 'Modal · bloqueio usado (1 de 2)', preset: 'bloqueio-1', modal: { tipo: 'bloqueio' } },
  'bloqueio-ultimo': { rot: 'Modal · último bloqueio usado', preset: 'bloqueio-ultimo', modal: { tipo: 'bloqueio' } },
  recomecou: { rot: 'Modal · vamos começar de novo?', preset: 'recomecou', modal: { tipo: 'recomecou' } },
}
export const TELAS: { id: string; rot: string }[] = Object.entries(ESTADOS).map(([id, e]) => ({ id, rot: e.rot }))

export default function MinhaOfensiva() {
  const { c, set, rota, voltar, podeVoltar, ir } = useSquad()
  const [m, setM] = useModulo('ofensiva', OFENSIVA_INICIAL)
  const est = ESTADOS[rota.tela ?? 'principal'] ?? ESTADOS.principal
  const [pop, setPop] = useState(false)
  const [modal, setModal] = useState<ModalOf>(null)
  const [mes, setMes] = useState(0)

  // atalho: aplica o estado de exemplo na conta (a barra superior acompanha)
  useEffect(() => {
    const p = est.preset ? PRESETS[est.preset] : undefined
    if (p) {
      set((x) => {
        x.ofensiva = { ...p.of }
      })
      setM((v) => {
        v.gelos = [...p.mod.gelos]
        v.passado = p.mod.passado.map((t) => ({ ...t }))
      })
    }
    setPop(!!est.pop)
    const t = est.modal ? window.setTimeout(() => setModal(est.modal!), 250) : 0
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rota.tela])

  const of = c.ofensiva
  const meta = metaDe(of.dias)
  const b = of.protetores
  const prox = of.dias % 7

  /* calendário */
  const h = hoje0()
  const ref = new Date(h.getFullYear(), h.getMonth() + mes, 1)
  const total = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate()
  const celulas: (Date | null)[] = [...Array.from({ length: ref.getDay() }, () => null), ...Array.from({ length: total }, (_, i) => new Date(ref.getFullYear(), ref.getMonth(), i + 1))]

  return (
    <div className="sq-pagina of">
      <button type="button" className="of-voltar" onClick={() => (podeVoltar ? voltar() : ir('home'))}>
        <ArrowLeft /> Voltar
      </button>
      <div className="of-grade">
        <section className="of-sec">
          <h2 className="of-tit">Minha Ofensiva</h2>
          <motion.div className="of-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="of-atual">
              <motion.img
                key={of.dias > 0 ? 'aceso' : 'apagado'}
                className="of-atual__fogo"
                src={arte(of.dias > 0 ? 'ofensiva/fogo' : 'ofensiva/fogo-apagado')}
                alt=""
                initial={{ scale: 0.6 }}
                animate={of.dias > 0 ? { scale: [0.6, 1.1, 1], rotate: [0, -3, 3, 0] } : { scale: 1 }}
                transition={{ duration: 0.6 }}
              />
              <div className="of-atual__num">
                <b className={cx(of.dias === 0 && 'of-atual__zero')}>{of.dias}</b>
                <span>{of.dias === 1 ? 'dia seguido' : 'dias seguidos'}</span>
              </div>
              <span className="of-chip of-chip--claro of-atual__rec">
                <Flame /> Recorde: {of.recorde} {of.recorde === 1 ? 'dia' : 'dias'}
              </span>
            </div>
            <div className="of-card__div" />
            <p className="of-card__rot">{meta === 7 ? 'Primeiro desafio: chegar até 7 dias' : `Desafio: chegar até ${meta} dias`}</p>
            <div className="of-prog">
              <BarraOf valor={of.dias} max={meta} />
              <span>
                {of.dias} / {meta} dias
              </span>
            </div>
          </motion.div>
        </section>

        <section className="of-sec">
          <h2 className="of-tit">Bloqueio de Ofensivas</h2>
          <motion.div className="of-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <div className="of-bloqs">
              <div className="of-bloqs__artes">
                {[0, 1].map((i) => (
                  <motion.img key={i + String(i < b)} src={arte(i < b ? 'ofensiva/bloqueio' : 'ofensiva/bloqueio-vazio')} alt={i < b ? 'Bloqueio disponível' : 'Bloqueio vazio'} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 10, delay: i * 0.08 }} />
                ))}
              </div>
              <span className={cx('of-chip', b > 0 ? 'of-chip--azul' : 'of-chip--cinza')}>{b} / 2 disponíveis</span>
            </div>
            <div className="of-card__div" />
            {b >= 2 ? (
              <>
                <p className="of-card__rot">Proteção completa!</p>
                <p className="of-card__txt">Você já tem 2 bloqueios para proteger sua ofensiva.</p>
              </>
            ) : (
              <>
                <p className="of-card__rot">Próximo bloqueio:</p>
                <div className="of-prog">
                  <BarraOf valor={prox} max={7} />
                  <span>{prox} / 7 dias</span>
                </div>
              </>
            )}
          </motion.div>
        </section>

        <section className="of-sec">
          <h2 className="of-tit">Histórico</h2>
          <motion.div className="of-card of-cal" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="of-cal__cab">
              <button type="button" className="of-cal__nav" aria-label="Mês anterior" onClick={() => setMes(mes - 1)} disabled={mes <= -12}>
                <ChevronLeft />
              </button>
              <b>
                {MESES[ref.getMonth()]} de {ref.getFullYear()}
              </b>
              <button type="button" className="of-cal__nav" aria-label="Próximo mês" onClick={() => setMes(mes + 1)} disabled={mes >= 0}>
                <ChevronRight />
              </button>
            </div>
            <div className="of-cal__grade" role="grid" aria-label="Calendário da ofensiva">
              {LETRAS.map((l, i) => (
                <span key={'l' + i} className="of-cal__l">
                  {l}
                </span>
              ))}
              {celulas.map((d, i) => {
                if (!d) return <span key={i} />
                const off = diasAtras(d)
                const mk = marcaDe(off, of, m)
                const hoje = off === 0
                return (
                  <span
                    key={i}
                    className={cx('of-cal__d', mk === 'fogo' && 'of-cal__d--fogo', mk === 'gelo' && 'of-cal__d--gelo', hoje && (of.hojeFeito ? 'of-cal__d--hoje' : 'of-cal__d--hoje-pend'), off < 0 && 'of-cal__d--futuro')}
                    aria-label={`${d.getDate()}${mk === 'fogo' ? ', dia de ofensiva' : mk === 'gelo' ? ', bloqueio usado' : ''}${hoje ? ', hoje' : ''}`}
                  >
                    {mk === 'gelo' ? <Snowflake /> : d.getDate()}
                  </span>
                )
              })}
            </div>
            <div className="of-cal__leg">
              <span className="of-chip of-chip--claro">
                <Flame /> Dia de ofensiva
              </span>
              <span className="of-chip of-chip--azul">
                <Snowflake /> Bloqueio usado
              </span>
              <span className="of-chip of-chip--forte">Hoje</span>
            </div>
          </motion.div>
        </section>

        <section className="of-sec">
          <h2 className="of-tit">Como funciona</h2>
          <motion.div className="of-card of-como" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            {[
              ['Faça 1 atividade por dia', 'Termine um treino, uma tarefa ou uma atividade com perguntas.'],
              ['Mantenha a ofensiva', 'Só a primeira atividade do dia conta. Esse dia fica marcado em laranja no seu calendário.'],
              ['Proteja sua ofensiva com bloqueios', 'A cada 7 dias seguidos você ganha 1 bloqueio (guarda até 2). Se faltar um dia, ele protege sua ofensiva e o dia fica azul no calendário.'],
            ].map(([t, d], i) => (
              <div key={i} className="of-passo">
                <span className="of-passo__n">{i + 1}</span>
                <div>
                  <b>{t}</b>
                  <p>{d}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </section>
      </div>

      {pop && <PopoverOfensiva onFechar={() => setPop(false)} />}
      <ModalOfensiva modal={modal} onFechar={() => setModal(null)} />
    </div>
  )
}
