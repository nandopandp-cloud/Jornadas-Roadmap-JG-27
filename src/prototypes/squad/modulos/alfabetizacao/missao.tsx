// Planeta Alfa · missão jogável: tocar (letra, figura, sílaba, palavra) e formar (arrastar letras, sílabas ou palavras).
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Ear, Lightbulb, RotateCcw, Volume2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type PointerEvent as PE } from 'react'
import { createPortal } from 'react-dom'
import { useSquad } from '../../nucleo/estado'
import { arte, cx } from '../../nucleo/ui'
import { Imersiva, Seguir, useAlfa } from './comum'
import { MISSOES, NIVEIS, TOTAL_MISSOES, type Missao as M, type Opcao, type Palavra } from './dados'
import { calar, falar, useFalaSimples } from './som'

function Figura({ pal, grande }: { pal: Palavra; grande?: boolean }) {
  return (
    <span className={cx('alf-fig', grande && 'alf-fig--g')}>
      {pal.img ? <img src={arte(pal.img)} alt="" draggable={false} /> : <span className="alf-fig__emoji">{pal.emoji}</span>}
    </span>
  )
}

const ELOGIOS = ['Muito bem!', 'Isso mesmo!', 'Que demais!', 'Você conseguiu!', 'Arrasou!']

export function Missao() {
  const { tela, premiar } = useSquad()
  const [m, setM] = useAlfa()
  const nivel = m.nivel
  const idx = m.feitas[nivel]
  const missao = MISSOES[nivel][Math.min(idx, TOTAL_MISSOES - 1)]
  const nv = NIVEIS[nivel]
  const [acertou, setAcertou] = useState(false)
  const [erros, setErros] = useState(0)
  const [verDica, setVerDica] = useState(false)
  const voz = useFalaSimples()

  useEffect(() => {
    if (idx >= TOTAL_MISSOES) tela('trilha')
  }, [idx, tela])
  useEffect(() => () => calar(), [])

  const aoAcertar = () => {
    setAcertou(true)
    falar(ELOGIOS[idx % ELOGIOS.length])
  }
  const aoErrar = () => {
    const e = erros + 1
    setErros(e)
    if (e >= 2) {
      setVerDica(true)
      falar(`Quase! ${missao.dica}`)
    } else falar('Quase! Tente de novo.')
  }
  const concluir = () => {
    calar()
    setM((v) => {
      v.feitas[v.nivel] = Math.min(TOTAL_MISSOES, v.feitas[v.nivel] + 1)
    })
    premiar({ pontos: 5, motivo: 'Missão do Planeta Alfa', silencioso: true })
    tela('trilha', { avancou: idx })
  }

  if (idx >= TOTAL_MISSOES) return null

  return (
    <Imersiva
      aoVoltar={() => tela('trilha')}
      centro={
        <div className="alf-mtopo">
          <span className="alf-chip">NÍVEL {nivel + 1}</span>
          <b>
            Missão {idx + 1} <small>de {TOTAL_MISSOES}</small>
          </b>
        </div>
      }
    >
      <div className="alf-palco alf-mis" style={{ backgroundImage: `url(${arte(nv.fundo)})` }}>
        <motion.div key={`${nivel}-${idx}`} className="alf-mcard" initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.35 }}>
          <div className="alf-mcard__cab">
            <button
              type="button"
              className={cx('alf-som alf-som--teal', voz.tocando && 'alf-som--on', !voz.tocando && !acertou && 'alf-som--chama')}
              onClick={() => voz.alternar(missao.fala)}
              aria-label={voz.tocando ? 'Parar' : 'Ouvir a instrução'}
            >
              <Volume2 />
            </button>
            <div className="alf-mcard__perg">
              <small>{missao.rot}</small>
              <h2>{missao.pergunta}</h2>
            </div>
            <button
              type="button"
              className={cx('alf-icq alf-icq--dica', verDica && 'alf-icq--ativo')}
              onClick={() => {
                setVerDica(true)
                voz.tocar(missao.dica)
              }}
              aria-label="Dica"
              title="Dica"
            >
              <Lightbulb />
            </button>
          </div>
          <AnimatePresence>
            {verDica && !acertou && (
              <motion.p className="alf-dica" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                <Lightbulb /> {missao.dica}
              </motion.p>
            )}
          </AnimatePresence>

          {missao.tipo === 'tocar' ? (
            <Tocar key={`${nivel}-${idx}`} missao={missao} travado={acertou} aoAcertar={aoAcertar} aoErrar={aoErrar} ouvir={() => voz.tocar(missao.fala)} />
          ) : (
            <Formar key={`${nivel}-${idx}`} missao={missao} travado={acertou} aoAcertar={aoAcertar} aoErrar={aoErrar} />
          )}

          <div className={cx('alf-retorno', acertou && 'alf-retorno--ok')} aria-live="polite">
            {acertou ? (
              <>
                <span className="alf-retorno__ic">
                  <Check strokeWidth={3} />
                </span>
                <b>{ELOGIOS[idx % ELOGIOS.length]}</b>
                <Seguir onClick={concluir} rotulo="Voltar para a trilha" className="alf-retorno__ir" />
              </>
            ) : erros > 0 ? (
              <span className="alf-retorno__erro">
                <X /> Quase! Tente de novo.
              </span>
            ) : null}
          </div>
        </motion.div>
      </div>
    </Imersiva>
  )
}

/* ------------------------------------------------------------------ tocar */
type Extra<T> = { missao: T; travado: boolean; aoAcertar: () => void; aoErrar: () => void }

function Tocar({ missao, travado, aoAcertar, aoErrar, ouvir }: Extra<Extract<M, { tipo: 'tocar' }>> & { ouvir: () => void }) {
  const [errada, setErrada] = useState<string | null>(null)
  const [certa, setCerta] = useState(false)
  const [tentadas, setTentadas] = useState<string[]>([])
  const tocar = (o: Opcao) => {
    if (travado || certa) return
    if (o.id === missao.certa) {
      setCerta(true)
      aoAcertar()
    } else {
      setErrada(o.id)
      setTentadas((t) => [...t, o.id])
      aoErrar()
      window.setTimeout(() => setErrada(null), 700)
    }
  }
  const fig = missao.opcoes.some((o) => o.pal)
  const letra = missao.opcoes.every((o) => o.letra)
  return (
    <div className="alf-jogo">
      {missao.soSom ? (
        <button type="button" className="alf-ouvir" onClick={ouvir} aria-label="Ouvir de novo">
          <Ear />
          <span>Ouvir</span>
        </button>
      ) : missao.alvo ? (
        <div className="alf-alvo">
          <Figura pal={missao.alvo} grande />
          {missao.lacuna && (
            <p className="alf-lacuna">
              {(certa ? missao.lacuna.replace(/_+/, missao.certa) : missao.lacuna).split('').map((ch, i) => (
                <span key={i} className={cx(ch === '_' && 'alf-lacuna__buraco', ch === ' ' && 'alf-lacuna__esp')}>
                  {ch === '_' ? '' : ch}
                </span>
              ))}
            </p>
          )}
        </div>
      ) : null}
      <div className={cx('alf-opcoes', fig && 'alf-opcoes--fig', letra && 'alf-opcoes--letra')}>
        {missao.opcoes.map((o) => {
          const ok = certa && o.id === missao.certa
          return (
            <motion.button
              key={o.id}
              type="button"
              className={cx('alf-op', ok && 'alf-op--ok', errada === o.id && 'alf-op--erro', tentadas.includes(o.id) && !ok && 'alf-op--tentada', certa && !ok && 'alf-op--apaga')}
              onClick={() => tocar(o)}
              animate={errada === o.id ? { x: [0, -10, 10, -8, 8, 0] } : ok ? { scale: [1, 1.12, 1] } : {}}
              transition={{ duration: 0.45 }}
              whileTap={{ scale: 0.95 }}
              aria-label={o.texto ?? o.pal?.p}
              disabled={travado && !ok}
            >
              {o.pal ? <Figura pal={o.pal} /> : <span className="alf-op__txt">{o.texto}</span>}
              {ok && (
                <span className="alf-op__selo">
                  <Check strokeWidth={3} />
                </span>
              )}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ formar (arrastar ou tocar) */
type Peca = { id: number; txt: string }

function Formar({ missao, travado, aoAcertar, aoErrar }: Extra<Extract<M, { tipo: 'formar' }>>) {
  const pecas = useMemo<Peca[]>(() => missao.pecas.map((txt, id) => ({ id, txt })), [missao])
  const [slots, setSlots] = useState<(number | null)[]>(() => missao.resposta.map(() => null))
  const [estado, setEstado] = useState<'jogando' | 'erro' | 'ok'>('jogando')
  const [arraste, setArraste] = useState<{ id: number; x: number; y: number; dx: number; dy: number; moveu: boolean } | null>(null)
  const inicio = useRef({ x: 0, y: 0 })
  const caixa = useRef<HTMLDivElement>(null)

  const usadas = new Set(slots.filter((s): s is number => s !== null))
  const bloqueado = travado || estado !== 'jogando'

  const conferir = (novo: (number | null)[]) => {
    if (novo.some((s) => s === null)) return
    const palavra = novo.map((s) => pecas[s as number].txt)
    if (palavra.every((t, i) => t === missao.resposta[i])) {
      setEstado('ok')
      aoAcertar()
    } else {
      setEstado('erro')
      aoErrar()
      window.setTimeout(() => {
        setSlots(missao.resposta.map(() => null))
        setEstado('jogando')
      }, 1000)
    }
  }
  const colocar = (id: number, alvo?: number) => {
    if (bloqueado) return
    const n = slots.map((v) => (v === id ? null : v))
    const i = alvo !== undefined ? alvo : n.findIndex((v) => v === null)
    if (i < 0) return
    n[i] = id
    setSlots(n)
    conferir(n)
  }
  const tirar = (i: number) => {
    if (bloqueado) return
    setSlots((s) => s.map((v, j) => (j === i ? null : v)))
  }

  const down = (e: PE<HTMLButtonElement>, id: number) => {
    if (bloqueado) return
    const r = e.currentTarget.getBoundingClientRect()
    inicio.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
    setArraste({ id, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, moveu: false })
  }
  const move = (e: PE<HTMLButtonElement>) => {
    if (!arraste) return
    const moveu = arraste.moveu || Math.hypot(e.clientX - inicio.current.x, e.clientY - inicio.current.y) > 6
    setArraste({ ...arraste, x: e.clientX, y: e.clientY, moveu })
  }
  const up = (e: PE<HTMLButtonElement>) => {
    if (!arraste) return
    const a = arraste
    setArraste(null)
    if (!a.moveu) {
      colocar(a.id)
      return
    }
    const el = document.elementsFromPoint(e.clientX, e.clientY).find((x) => (x as HTMLElement).dataset?.slot !== undefined) as HTMLElement | undefined
    if (el) colocar(a.id, Number(el.dataset.slot))
  }

  const frase = missao.modo === 'frase'
  const pecaArrastada = arraste?.moveu ? pecas[arraste.id] : null

  return (
    <div className="alf-jogo" ref={caixa}>
      {missao.alvo && (
        <div className="alf-alvo alf-alvo--p">
          <Figura pal={missao.alvo} grande />
        </div>
      )}
      <motion.div
        className={cx('alf-slots', frase && 'alf-slots--frase', estado === 'erro' && 'alf-slots--erro', estado === 'ok' && 'alf-slots--ok')}
        animate={estado === 'erro' ? { x: [0, -12, 12, -8, 8, 0] } : estado === 'ok' ? { scale: [1, 1.06, 1] } : {}}
        transition={{ duration: 0.45 }}
      >
        {slots.map((s, i) => (
          <button
            key={i}
            type="button"
            data-slot={i}
            className={cx('alf-slot-l', s !== null && 'alf-slot-l--cheio', missao.modo !== 'letras' && 'alf-slot-l--largo')}
            onClick={() => s !== null && tirar(i)}
            aria-label={s !== null ? `Tirar ${pecas[s].txt}` : `Espaço ${i + 1} vazio`}
          >
            {s !== null ? pecas[s].txt : ''}
          </button>
        ))}
      </motion.div>
      <div className="alf-banco">
        {pecas.map((p) => {
          const usada = usadas.has(p.id)
          return (
            <button
              key={p.id}
              type="button"
              className={cx('alf-peca', missao.modo !== 'letras' && 'alf-peca--larga', usada && 'alf-peca--usada', arraste?.id === p.id && arraste.moveu && 'alf-peca--fantasma')}
              disabled={usada || bloqueado}
              onPointerDown={(e) => down(e, p.id)}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={() => setArraste(null)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), colocar(p.id))}
              aria-label={`Colocar ${p.txt}`}
            >
              {p.txt}
            </button>
          )
        })}
        <button type="button" className="alf-icq alf-limpar" onClick={() => !bloqueado && setSlots(missao.resposta.map(() => null))} aria-label="Limpar" title="Limpar" disabled={bloqueado || slots.every((s) => s === null)}>
          <RotateCcw />
        </button>
      </div>
      {pecaArrastada &&
        arraste &&
        createPortal(
        <div className={cx('alf-peca alf-peca--voando', missao.modo !== 'letras' && 'alf-peca--larga')} style={{ left: arraste.x - arraste.dx, top: arraste.y - arraste.dy }} aria-hidden>
          {pecaArrastada.txt}
        </div>,
          document.querySelector('.sq') ?? document.body,
        )}
    </div>
  )
}
