// Peças compartilhadas dos Treinos: hexágono da disciplina, folha inferior (bottom drawer), card de tópico e busca.
import { AnimatePresence, motion } from 'framer-motion'
import { Search, X, XCircle } from 'lucide-react'
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Botao, arte, cx } from '../../nucleo/ui'

/** hexágono colorido com o símbolo da matéria (ou um texto, como "6º") */
export function Hexagono({ cor, img, tam = 80, children, className }: { cor: string; img?: string; tam?: number; children?: ReactNode; className?: string }) {
  return (
    <span className={cx('tr-hex', className)} style={{ '--cor': cor, '--tam': `${tam}px` } as CSSProperties} aria-hidden>
      <i className="tr-hex__base" />
      <i className="tr-hex__face" />
      {img && <img src={arte(img)} alt="" draggable={false} />}
      {children && <b>{children}</b>}
    </span>
  )
}

/** folha que sobe de baixo (bottom drawer) com FECHAR no canto */
export function FolhaBaixo({ aberta, onFechar, children, rotulo, alta, rodape }: { aberta: boolean; onFechar: () => void; children: ReactNode; rotulo: string; alta?: boolean; rodape?: ReactNode }) {
  useEffect(() => {
    if (!aberta) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberta, onFechar])
  // a raiz .sq só existe no DOM depois da primeira montagem (telas que já abrem com a folha aberta)
  const [raiz, setRaiz] = useState<HTMLElement | null>(null)
  useEffect(() => setRaiz((document.querySelector('.sq') as HTMLElement | null) ?? document.body), [])
  if (!raiz) return null
  return createPortal(
    <AnimatePresence>
      {aberta && (
        <div className="tr-folha-raiz">
          <motion.div key="v" className="tr-folha__veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onFechar} />
          <motion.section
            key="f"
            className={cx('tr-folha', alta && 'tr-folha--alta')}
            role="dialog"
            aria-modal="true"
            aria-label={rotulo}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 280 }}
          >
            <button type="button" className="tr-fechar" onClick={onFechar}>
              Fechar <X />
            </button>
            <div className="tr-folha__corpo">{children}</div>
            {rodape && <div className="tr-folha__pe">{rodape}</div>}
          </motion.section>
        </div>
      )}
    </AnimatePresence>,
    raiz,
  )
}

/** campo de busca com lupa e ⓧ para limpar */
export function Busca({ valor, onChange, placeholder, rotulo }: { valor: string; onChange: (v: string) => void; placeholder: string; rotulo: string }) {
  return (
    <label className={cx('tr-busca', valor && 'tr-busca--cheia')}>
      <Search />
      <input value={valor} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={rotulo} />
      {valor && (
        <button type="button" aria-label="Limpar busca" title="Limpar busca" onClick={() => onChange('')}>
          <XCircle />
        </button>
      )}
    </label>
  )
}

/** card de tópico: chip da disciplina + nome + TREINAR (folha) ou VER MAIS (tem subtópicos) */
export function CardTopico({ disciplina, cor, nome, temFilhos, aoTreinar, aoVerMais }: { disciplina: string; cor: string; nome: string; temFilhos?: boolean; aoTreinar: () => void; aoVerMais: () => void }) {
  return (
    <motion.div className="tr-topico" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
      <span className="tr-chip" style={{ background: cor }}>
        {disciplina}
      </span>
      <b className="tr-topico__nome">{nome}</b>
      {temFilhos ? (
        <Botao v="contorno" t="p" cheio onClick={aoVerMais}>
          Ver mais
        </Botao>
      ) : (
        <Botao t="p" cheio onClick={aoTreinar}>
          Treinar
        </Botao>
      )}
    </motion.div>
  )
}

/** estado vazio das buscas */
export function BuscaVazia({ texto }: { texto: string }) {
  return (
    <div className="tr-vazio">
      <img src={arte('treinos/lupa-busca-vazia')} alt="" />
      <b>Não achamos nada por aqui!</b>
      <p>{texto}</p>
    </div>
  )
}
