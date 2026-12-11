// Planeta Alfa · peças comuns: casca imersiva (barra superior própria), reportar erro, toast e modais de conclusão.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Flag, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useModulo, useTelaCheia } from '../../nucleo/estado'
import { arte, cx } from '../../nucleo/ui'
import { ESTADO_INICIAL, REPORTAR_OPCOES, type EstadoAlfa } from './dados'
import { calar, desligarMusica, ligarMusica } from './som'

export const useAlfa = () => useModulo<EstadoAlfa>('alfabetizacao', ESTADO_INICIAL)

/** botão grande teal só com a seta (pensado para quem ainda não lê) */
export function Seguir({ onClick, rotulo = 'Continuar', className, disabled }: { onClick: () => void; rotulo?: string; className?: string; disabled?: boolean }) {
  return (
    <button type="button" className={cx('alf-seguir', className)} onClick={onClick} aria-label={rotulo} title={rotulo} disabled={disabled}>
      <ArrowRight />
    </button>
  )
}

/** tela cheia do planeta: barra superior (VOLTAR · centro · música · reportar) + palco */
export function Imersiva({
  aoVoltar,
  centro,
  children,
  reportarAberto = false,
  camadas,
}: {
  aoVoltar: () => void
  centro: ReactNode
  children: ReactNode
  reportarAberto?: boolean
  camadas?: ReactNode
}) {
  useTelaCheia()
  const [m, setM] = useAlfa()
  const [rep, setRep] = useState(reportarAberto)
  const [toast, setToast] = useState(false)
  const [dica, setDica] = useState(false)
  const tDica = useRef(0)
  const tToast = useRef(0)

  const alternarMusica = () => {
    const on = !m.musica
    setM((v) => {
      v.musica = on
    })
    if (on) ligarMusica()
    else desligarMusica()
    setDica(true)
    window.clearTimeout(tDica.current)
    tDica.current = window.setTimeout(() => setDica(false), 1400)
  }
  useEffect(
    () => () => {
      window.clearTimeout(tDica.current)
      window.clearTimeout(tToast.current)
    },
    [],
  )

  const enviar = () => {
    setRep(false)
    setToast(true)
    window.clearTimeout(tToast.current)
    tToast.current = window.setTimeout(() => setToast(false), 5000)
  }

  return (
    <div className="alf-im">
      <header className="alf-topo">
        <button type="button" className="alf-voltar" onClick={aoVoltar} aria-label="Voltar">
          <ArrowLeft />
          <span>VOLTAR</span>
        </button>
        <div className="alf-topo__centro">{centro}</div>
        <button type="button" className={cx('alf-icq', !m.musica && 'alf-icq--off')} onClick={alternarMusica} aria-label="Música de fundo" aria-pressed={m.musica}>
          {m.musica ? <Volume2 /> : <VolumeX />}
          <span className={cx('alf-tip', dica && 'alf-tip--on')}>{m.musica ? 'Música Ativada' : 'Música Desativada'}</span>
        </button>
        <button
          type="button"
          className="alf-icq"
          onClick={() => {
            calar()
            setRep(true)
          }}
          aria-label="Reportar erro"
        >
          <Flag />
          <span className="alf-tip alf-tip--hover">Reportar erro</span>
        </button>
      </header>
      <div className="alf-palco-area">{children}</div>
      {camadas}
      <Reportar aberto={rep} onFechar={() => setRep(false)} onEnviar={enviar} />
      <AnimatePresence>
        {toast && (
          <motion.div className="alf-toast" role="status" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <div>
              <b>Recebemos seu relato!</b>
              <span>Obrigado por avisar a gente. Já vamos dar uma olhada!</span>
            </div>
            <button type="button" onClick={() => setToast(false)}>
              FECHAR
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Reportar({ aberto, onFechar, onEnviar }: { aberto: boolean; onFechar: () => void; onEnviar: () => void }) {
  const [opcao, setOpcao] = useState<number | null>(null)
  const [texto, setTexto] = useState('')
  useEffect(() => {
    if (!aberto) {
      setOpcao(null)
      setTexto('')
      return
    }
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberto, onFechar])
  return (
    <AnimatePresence>
      {aberto && (
        <motion.div className="alf-veu alf-veu--rep" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
          <motion.div
            className="alf-rep"
            role="dialog"
            aria-modal="true"
            aria-label="Reportar problema"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
          >
            <h3>
              Quer nos contar mais sobre
              <br />o problema?
            </h3>
            <p className="alf-rep__dica">Escolha a opção que melhor descreve o problema.</p>
            <div className="alf-rep__opcoes">
              {REPORTAR_OPCOES.map((o, i) => (
                <label key={o} className="alf-rep__op">
                  <input type="checkbox" checked={opcao === i} onChange={(e) => setOpcao(e.target.checked ? i : null)} />
                  {o}
                </label>
              ))}
            </div>
            <textarea value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Descreva em algumas palavras o seu erro..." aria-label="Descrição do erro" />
            <button type="button" className="alf-rep__enviar" disabled={opcao === null} onClick={onEnviar}>
              ENVIAR
            </button>
            <button type="button" className="alf-rep__fechar" onClick={onFechar}>
              FECHAR
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** confetes da arte (caem e balançam) */
export function Confetes({ ativo }: { ativo: boolean }) {
  return <AnimatePresence>{ativo && <motion.img key="c" className="alf-confetes" src={arte('alfabetizacao/confetes')} alt="" initial={{ opacity: 0, y: -90 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} />}</AnimatePresence>
}

/** modal "Parabéns! Nível concluído!" (Luno comemorando) ou "Você completou todas as missões!" (planeta + Luno acenando) */
export function ModalConclusao({ tipo, proximo, onSeguir }: { tipo: 'nivel' | 'planeta' | null; proximo: number; onSeguir: () => void }) {
  const [confete, setConfete] = useState(false)
  const [aceno, setAceno] = useState(false)
  useEffect(() => {
    setConfete(false)
    setAceno(false)
    if (!tipo) return
    const t1 = window.setTimeout(() => setAceno(true), 700)
    const t2 = window.setTimeout(() => setConfete(true), tipo === 'nivel' ? 850 : 1400)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [tipo])
  return (
    <AnimatePresence>
      {tipo && (
        <motion.div key="veu" className="alf-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
          <Confetes ativo={confete} />
          <div className="alf-mcaixa">
            {tipo === 'planeta' && (
              <div className={cx('alf-aceno', aceno && 'alf-aceno--on')} aria-hidden>
                <div className="alf-aceno__luno">
                  <img className="alf-aceno__braco" src={arte('alfabetizacao/luno-acenando-braco')} alt="" />
                  <img className="alf-aceno__corpo" src={arte('alfabetizacao/luno-acenando-corpo')} alt="" />
                </div>
              </div>
            )}
            <motion.div
              className="alf-modal"
              role="dialog"
              aria-modal="true"
              aria-label={tipo === 'nivel' ? 'Nível concluído' : 'Planeta concluído'}
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.12, type: 'spring', damping: 18, stiffness: 260 }}
            >
              <div className="alf-slot">
                <div className="alf-raios" />
                <span className="alf-brilho" style={{ left: '16%', top: 30 }}>
                  ✦
                </span>
                <span className="alf-brilho" style={{ left: '20%', top: 76, fontSize: 14 }}>
                  ✦
                </span>
                <span className="alf-brilho" style={{ right: '12%', top: 26, fontSize: 36 }}>
                  ✦
                </span>
                <span className="alf-brilho" style={{ right: '19%', top: 72, fontSize: 14 }}>
                  ✦
                </span>
                {tipo === 'planeta' && <img className="alf-slot__planeta" src={arte('alfabetizacao/planeta-alfa')} alt="" />}
              </div>
              {tipo === 'nivel' && (
                <div className="alf-lunow" aria-hidden>
                  <img src={arte('alfabetizacao/luno-comemorando')} alt="" />
                </div>
              )}
              <div className="alf-mtx">
                {tipo === 'nivel' ? (
                  <>
                    <h2>
                      Parabéns!
                      <br />
                      Nível concluído!
                    </h2>
                    <p>Agora, continue para o Nível {proximo}!</p>
                  </>
                ) : (
                  <>
                    <h2>Você completou todas as missões!</h2>
                    <p>Que tal explorar outros planetas?</p>
                  </>
                )}
              </div>
              <Seguir onClick={onSeguir} rotulo={tipo === 'nivel' ? `Continuar para o Nível ${proximo}` : 'Explorar outros planetas'} />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
