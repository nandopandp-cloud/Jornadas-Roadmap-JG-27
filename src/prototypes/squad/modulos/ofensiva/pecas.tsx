// Peças da ofensiva: semana, modais (dia, novo desafio, bloqueio usado, recomeçou), popover do fogo e vigia.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronRight, Flame, Snowflake } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Botao, Modal, arte, cx } from '../../nucleo/ui'
import { LETRAS, OFENSIVA_INICIAL, ehMeta, marcaDe, metaDe, nuncaTeve, perdida, semanaAtual, textoDesafio, type EstadoOfensiva, type Ofensiva } from './regras'

const raizSq = () => (document.querySelector('.sq') as HTMLElement | null) ?? document.body

/* ------------------------------------------------------------------ semana D S T Q Q S S */
export function Semana({ of, m, p, acender }: { of: Ofensiva; m: EstadoOfensiva; p?: boolean; acender?: boolean }) {
  return (
    <div className={cx('of-semana', p && 'of-semana--p')}>
      {semanaAtual().map(({ off }, i) => {
        const mk = marcaDe(off, of, m)
        const hoje = off === 0
        return (
          <div key={i} className={cx('of-semana__dia', hoje && 'of-semana__dia--hoje')}>
            <span className="of-semana__l">{LETRAS[i]}</span>
            <span className={cx('of-bola', mk === 'fogo' && 'of-bola--fogo', mk === 'gelo' && 'of-bola--gelo', hoje && 'of-bola--hoje', off < 0 && 'of-bola--futuro')}>
              {mk === 'fogo' &&
                (hoje && acender ? (
                  <motion.img src={arte('ofensiva/fogo')} alt="" initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.5, 1], opacity: 1 }} transition={{ delay: 0.7, duration: 0.5 }} />
                ) : (
                  <img src={arte('ofensiva/fogo')} alt="" />
                ))}
              {mk === 'gelo' && <Snowflake />}
            </span>
          </div>
        )
      })}
    </div>
  )
}

/** fogo grande que "acende" (apagado → aceso com brilho) */
function FogoAcendendo() {
  return (
    <div className="of-fogo-g">
      <motion.img className="of-fogo-g__apagado" src={arte('ofensiva/fogo-apagado')} alt="" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 0.35, duration: 0.3 }} />
      <motion.span className="of-fogo-g__brilho" initial={{ scale: 0.2, opacity: 0 }} animate={{ scale: [0.2, 1.4, 1], opacity: [0, 0.9, 0.5] }} transition={{ delay: 0.35, duration: 0.8 }} />
      <motion.img
        className="of-fogo-g__aceso"
        src={arte('ofensiva/fogo')}
        alt=""
        initial={{ scale: 0.3, opacity: 0, y: 20 }}
        animate={{ scale: [0.3, 1.15, 1], opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.6, ease: 'easeOut' }}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ modais */
export type ModalOf = { tipo: 'dia' | 'desafio' | 'bloqueio' | 'recomecou'; n?: number; ganhou?: boolean } | null

export function ModalOfensiva({ modal, onFechar }: { modal: ModalOf; onFechar: () => void }) {
  const { c, ir } = useSquad()
  const [m] = useModulo('ofensiva', OFENSIVA_INICIAL)
  const of = c.ofensiva
  const n = modal?.n ?? of.dias
  return (
    <Modal aberto={!!modal} onFechar={onFechar} centro rotulo="Ofensiva">
      {modal?.tipo === 'dia' && (
        <div className="of-modal">
          <FogoAcendendo />
          <Semana of={of} m={m} p acender />
          <span className="of-modal__desafio">
            Desafio: {n} / {metaDe(n)} dias
          </span>
          <h2 className="sq-h2">{n === 1 ? 'Sua ofensiva começou!' : `${n} dias seguidos!`}</h2>
          <p className="of-modal__txt">{n === 1 ? 'Bom começo! Faça uma atividade amanhã pra manter sua ofensiva.' : 'Sua ofensiva está crescendo! Volte amanhã pra continuar.'}</p>
          <Botao cheio onClick={onFechar}>
            Continuar
          </Botao>
        </div>
      )}
      {modal?.tipo === 'desafio' && (
        <div className="of-modal">
          <FogoAcendendo />
          <motion.div className="of-modal__metas" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
            <span className="of-chip of-chip--claro">
              <Flame /> {n} dias
            </span>
            <ChevronRight />
            <motion.span className="of-chip of-chip--forte" initial={{ scale: 0.6 }} animate={{ scale: [0.6, 1.2, 1] }} transition={{ delay: 1.1 }}>
              {metaDe(n)} dias
            </motion.span>
          </motion.div>
          <h2 className="sq-h2">Novo desafio: {metaDe(n)} dias!</h2>
          <p className="of-modal__txt">{textoDesafio(n, modal.ganhou ?? n % 7 === 0)}</p>
          <Botao cheio onClick={onFechar}>
            Eu vou conseguir!
          </Botao>
        </div>
      )}
      {modal?.tipo === 'bloqueio' && (
        <div className="of-modal">
          <motion.img className="of-modal__bloq" src={arte('ofensiva/bloqueio')} alt="" initial={{ scale: 0.5, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 9 }} />
          <Semana of={of} m={m} p />
          <span className={cx('of-chip', of.protetores > 0 ? 'of-chip--azul' : 'of-chip--cinza')}>{of.protetores} / 2 disponíveis</span>
          <h2 className="sq-h2">Sua ofensiva foi protegida!</h2>
          <p className="of-modal__txt">
            Ontem você não fez nenhuma atividade, então usamos 1 bloqueio pra manter sua ofensiva.
            <br />
            Faça uma atividade hoje pra continuar!
          </p>
          <Botao cheio onClick={onFechar}>
            Vamos lá!
          </Botao>
        </div>
      )}
      {modal?.tipo === 'recomecou' && (
        <div className="of-modal">
          <motion.img className="of-modal__apagado" src={arte('ofensiva/fogo-apagado')} alt="" initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} />
          <span className="of-chip of-chip--claro">
            <Flame /> Recorde: {of.recorde} dias
          </span>
          <h2 className="sq-h2">Vamos começar de novo?</h2>
          <p className="of-modal__txt">Sua ofensiva acabou, mas tudo bem! Faça uma atividade hoje pra começar uma nova.</p>
          <Botao
            cheio
            onClick={() => {
              onFechar()
              ir('treinos')
            }}
          >
            Começar agora
          </Botao>
          <Botao v="fantasma" cheio onClick={onFechar}>
            Agora não
          </Botao>
        </div>
      )}
    </Modal>
  )
}

/* ------------------------------------------------------------------ popover do fogo */
export function PopoverOfensiva({ onFechar }: { onFechar: () => void }) {
  const { c, ir } = useSquad()
  const [m] = useModulo('ofensiva', OFENSIVA_INICIAL)
  const of = c.ofensiva
  const [pos, setPos] = useState<CSSProperties>({ top: 'calc(var(--topo) - 4px)', right: 12 })

  useLayoutEffect(() => {
    const medir = () => {
      const raiz = raizSq().getBoundingClientRect()
      const bt = document.querySelector('.sq-topo button[aria-label^="Ofensiva"]')?.getBoundingClientRect()
      const w = Math.min(400, raiz.width - 24)
      if (!bt || bt.width === 0) return setPos({ top: 'calc(var(--topo) - 4px)', right: 12, width: w })
      const centro = bt.left + bt.width / 2 - raiz.left
      setPos({ top: bt.bottom - raiz.top + 8, left: Math.max(12, Math.min(raiz.width - w - 12, centro - w / 2)), width: w })
    }
    medir()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [])
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onFechar])

  const nunca = nuncaTeve(of)
  const perd = perdida(of)
  const cinza = nunca || perd
  const meta = metaDe(of.dias)
  const rotulo = nunca ? 'Nenhuma ofensiva ativa' : perd ? 'Ofensiva perdida' : 'Sua ofensiva'
  const titulo = nunca ? 'Comece sua ofensiva!' : perd ? 'Comece sua ofensiva de novo' : `${of.dias} ${of.dias === 1 ? 'dia seguido' : 'dias seguidos'}`
  const texto = nunca
    ? 'Faça uma atividade hoje e comece sua sequência de dias!'
    : perd
      ? 'Sua ofensiva acabou. Faça uma atividade hoje pra começar uma nova!'
      : !of.hojeFeito
        ? 'Você ainda não fez a atividade de hoje. Faça uma pra não perder sua ofensiva!'
        : of.dias === 7
          ? 'Semana completa! Você ganhou 1 bloqueio e um novo desafio: 15 dias.'
          : ehMeta(of.dias)
            ? `Você completou ${of.dias} dias! Seu novo desafio é chegar a ${meta}.`
            : 'Você mandou bem! Faça uma atividade amanhã para continuar sua sequência.'
  const b = of.protetores
  const bTit = b === 2 ? 'Você tem 2 bloqueios' : b === 1 ? 'Você tem 1 bloqueio' : cinza ? (nunca ? 'Você não tem bloqueios de ofensiva' : 'Você não tem bloqueios') : 'Você ainda não tem bloqueios'
  const bTxt = b > 0 ? 'Se você ficar um dia sem atividade, um bloqueio protege sua ofensiva automaticamente.' : cinza ? 'Faça 7 dias seguidos com uma atividade concluída pra ganhar um bloqueio.' : `Faça mais ${7 - (of.dias % 7)} ${7 - (of.dias % 7) === 1 ? 'dia seguido' : 'dias seguidos'} pra ganhar seu primeiro bloqueio.`

  return createPortal(
    <>
      <div className="of-pop-veu" onMouseDown={onFechar} />
      <motion.div className="of-pop" role="dialog" aria-label="Sua ofensiva" style={pos} initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.16 }}>
        <div className={cx('of-pop__cab', cinza && 'of-pop__cab--cinza')}>
          <span className="of-pop__rot">{rotulo}</span>
          <b className="of-pop__tit">{titulo}</b>
          <p className="of-pop__txt">{texto}</p>
          <div className="of-pop__semana">
            <Semana of={of} m={m} />
            {!cinza && (
              <div className="of-pop__desafio">
                <b>Desafio</b>
                <span className="of-barra">
                  <i style={{ width: `${(of.dias / meta) * 100}%` }} />
                </span>
                <span>
                  {of.dias} / {meta} dias
                </span>
              </div>
            )}
          </div>
        </div>
        <div className="of-pop__corpo">
          <div className="of-pop__bloq">
            <img src={arte(b > 0 ? 'ofensiva/bloqueio' : 'ofensiva/bloqueio-vazio')} alt="" />
            <div>
              <span className="of-pop__brot">{b} de 2 bloqueios</span>
              <b>{bTit}</b>
              <p>{bTxt}</p>
            </div>
          </div>
          <Botao
            cheio
            disabled={nunca}
            icFim={<ArrowRight />}
            onClick={() => {
              onFechar()
              ir('ofensiva')
            }}
          >
            Ver minha ofensiva
          </Botao>
        </div>
      </motion.div>
    </>,
    raizSq(),
  )
}

/* ------------------------------------------------------------------ vigia (montado uma vez pela casca) */
/**
 * Observa a conta: quando a primeira atividade do dia é concluída (o núcleo marca hojeFeito no premiar),
 * dá o bloqueio a cada 7 dias (até 2) e abre o modal do dia — ou o de Novo desafio ao bater uma meta.
 * Atividades seguintes no mesmo dia mostram só um aviso.
 */
export function VigiaOfensiva() {
  const { c, set, aviso, cheia } = useSquad()
  const antes = useRef(c.ofensiva.hojeFeito)
  const hist = useRef(c.historico.length)
  const avisou = useRef(false)
  const [modal, setModal] = useState<ModalOf>(null)
  const [pendente, setPendente] = useState<ModalOf>(null)

  useEffect(() => {
    const eraFeito = antes.current
    const h = hist.current
    antes.current = c.ofensiva.hojeFeito
    hist.current = c.historico.length
    if (!eraFeito && c.ofensiva.hojeFeito) {
      const n = c.ofensiva.dias
      const ganhou = n % 7 === 0 && c.ofensiva.protetores < 2
      if (ganhou)
        set((x) => {
          x.ofensiva.protetores = Math.min(2, x.ofensiva.protetores + 1)
        })
      setPendente({ tipo: ehMeta(n) ? 'desafio' : 'dia', n, ganhou })
    } else if (eraFeito && c.ofensiva.hojeFeito && c.historico.length > h && !avisou.current) {
      avisou.current = true
      aviso('info', 'Sua ofensiva de hoje já está garantida!', 'Só a primeira atividade do dia conta.', 'comum/sidebar/flame.svg')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.ofensiva.hojeFeito, c.historico.length])

  // abre sobre a tela de resultado (um pouco depois do aviso de recompensa)
  useEffect(() => {
    // espera a atividade em tela cheia terminar (quiz, prova, treino) para não cobrir o resultado
    if (!pendente || cheia) return
    const t = window.setTimeout(() => {
      setModal(pendente)
      setPendente(null)
    }, 1200)
    return () => window.clearTimeout(t)
  }, [pendente, cheia])

  return <ModalOfensiva modal={modal} onFechar={() => setModal(null)} />
}

/* ------------------------------------------------------------------ barra simples */
export function BarraOf({ valor, max }: { valor: number; max: number }) {
  return (
    <span className="of-barra" role="progressbar" aria-valuenow={valor} aria-valuemin={0} aria-valuemax={max}>
      <AnimatePresence>
        <motion.i initial={{ width: 0 }} animate={{ width: `${Math.min(100, (valor / max) * 100)}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} />
      </AnimatePresence>
    </span>
  )
}
