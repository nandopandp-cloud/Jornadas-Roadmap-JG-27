// Roleta do Treino surpresa: carrossel girando para a esquerda; para sozinha em 2,6 s ou em PARAR ROLETA.
import { motion } from 'framer-motion'
import { ArrowRight, Check, PauseCircle } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Botao, arte, cx } from '../../nucleo/ui'
import { FolhaBaixo } from './comum'
import type { ParRoleta } from './dados'

const REPETE = 6

export function Roleta({
  aberta,
  onFechar,
  pares,
  fixo,
  aoComecar,
}: {
  aberta: boolean
  onFechar: () => void
  pares: ParRoleta[]
  /** abre já parada neste índice (estado “escolhido”) */
  fixo?: number
  aoComecar: (p: ParRoleta) => void
}) {
  return (
    <FolhaBaixo
      aberta={aberta}
      onFechar={onFechar}
      rotulo="Treino surpresa"
      alta
    >
      {aberta && <Carrossel key={`${pares.length}-${fixo ?? 'g'}`} pares={pares} fixo={fixo} aoComecar={aoComecar} />}
    </FolhaBaixo>
  )
}

function Carrossel({ pares, fixo, aoComecar }: { pares: ParRoleta[]; fixo?: number; aoComecar: (p: ParRoleta) => void }) {
  const K = pares.length
  const janela = useRef<HTMLDivElement>(null)
  const trilho = useRef<HTMLDivElement>(null)
  const x = useRef(0)
  const [fase, setFase] = useState<'girando' | 'parando' | 'escolhido'>(fixo !== undefined ? 'escolhido' : 'girando')
  const [alvo, setAlvo] = useState(fixo !== undefined ? K * 2 + fixo : -1)
  const faseRef = useRef(fase)
  faseRef.current = fase

  const medidas = () => {
    const W = janela.current?.clientWidth ?? 800
    const card = W < 520 ? 190 : 260
    return { W, card, passo: card + 16 }
  }
  const aplicar = () => {
    if (trilho.current) trilho.current.style.transform = `translate3d(${x.current}px,0,0)`
  }
  const centro = (i: number) => {
    const { W, card, passo } = medidas()
    return W / 2 - card / 2 - i * passo
  }

  // posição inicial
  useLayoutEffect(() => {
    x.current = centro(fixo !== undefined ? K * 2 + fixo : K * 2)
    aplicar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // giro contínuo
  useEffect(() => {
    if (fase !== 'girando') return
    let raf = 0
    let t0 = performance.now()
    const passo = (t: number) => {
      const dt = Math.min(48, t - t0)
      t0 = t
      const { passo: p } = medidas()
      x.current -= dt * 1.1
      if (x.current < centro(K * 4)) x.current += K * p
      aplicar()
      raf = requestAnimationFrame(passo)
    }
    raf = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase])

  const parar = useCallback(() => {
    if (faseRef.current !== 'girando') return
    const { W, card, passo } = medidas()
    const f = (W / 2 - card / 2 - x.current) / passo
    const i = Math.ceil(f) + 2 + Math.floor(Math.random() * 3)
    const de = x.current
    const para = centro(i)
    setFase('parando')
    const t0 = performance.now()
    const dur = 1200
    const anda = (t: number) => {
      const k = Math.min(1, (t - t0) / dur)
      const e = 1 - Math.pow(1 - k, 3)
      x.current = de + (para - de) * e
      aplicar()
      if (k < 1) requestAnimationFrame(anda)
      else {
        setAlvo(i)
        setFase('escolhido')
      }
    }
    requestAnimationFrame(anda)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // para sozinha depois de 2,6 s
  useEffect(() => {
    if (fixo !== undefined) return
    const t = window.setTimeout(parar, 2600)
    return () => window.clearTimeout(t)
  }, [fixo, parar])

  // recentra ao redimensionar
  useEffect(() => {
    const r = () => {
      if (faseRef.current === 'escolhido') {
        x.current = centro(alvo)
        aplicar()
      }
    }
    window.addEventListener('resize', r)
    return () => window.removeEventListener('resize', r)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alvo])

  const escolhido = fase === 'escolhido' && alvo >= 0 ? pares[alvo % K] : null
  return (
    <div className="tr-roleta">
      <motion.img className="tr-roleta__dados" src={arte('home/treino-surpresa-dados')} alt="" animate={fase === 'escolhido' ? { rotate: 0, scale: 1 } : { rotate: [0, -8, 8, 0] }} transition={fase === 'escolhido' ? {} : { repeat: Infinity, duration: 0.6 }} />
      <h2 className="tr-roleta__tit">Treino surpresa</h2>
      <p className="tr-roleta__sub">Escolhendo seu próximo treino...</p>
      <div className="tr-roleta__janela" ref={janela} aria-live="polite">
        <img className={cx('tr-roleta__pino', fase === 'escolhido' && 'tr-roleta__pino--pulo')} src={arte('treinos/marcador-roleta')} alt="" />
        <div className="tr-roleta__trilho" ref={trilho}>
          {Array.from({ length: K * REPETE }, (_, i) => {
            const p = pares[i % K]
            const sel = fase === 'escolhido' && i === alvo
            return (
              <div key={i} className={cx('tr-roleta__card', sel && 'tr-roleta__card--sel')} aria-hidden={!sel}>
                <span className="tr-chip" style={{ background: p.cor }}>
                  {p.disciplina}
                </span>
                <b>{p.topico}</b>
                {sel && (
                  <span className="tr-roleta__ok">
                    <Check />
                  </span>
                )}
              </div>
            )
          })}
        </div>
        {escolhido && <span className="sq-sr">Sorteado: {escolhido.topico}, de {escolhido.disciplina}</span>}
      </div>
      <div className="tr-roleta__pe">
        {escolhido ? (
          <Botao t="g" icFim={<ArrowRight />} onClick={() => aoComecar(escolhido)}>
            Começar treino
          </Botao>
        ) : (
          <Botao v="amarelo" t="g" ic={<PauseCircle />} onClick={parar} disabled={fase === 'parando'}>
            Parar roleta
          </Botao>
        )}
      </div>
    </div>
  )
}
