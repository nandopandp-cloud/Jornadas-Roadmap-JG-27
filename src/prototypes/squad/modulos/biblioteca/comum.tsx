// Biblioteca · peças compartilhadas: hexágono da disciplina, cards de assunto/tópico, header colorido,
// estado vazio da busca, navegação e cálculo de progresso.
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, ChevronRight, FileText, Layers, RotateCcw } from 'lucide-react'
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Arte, Barra, Botao, cx } from '../../nucleo/ui'
import {
  conteudosDoTopico,
  DISC,
  ESTADO_INICIAL,
  feitosDoTopico,
  unidadesDe,
  type Assunto,
  type DiscId,
  type Disciplina,
  type EstadoBib,
  type Topico,
  type Unidade,
} from './dados'

export const useBib = () => useModulo<EstadoBib>('biblioteca', ESTADO_INICIAL)

/* ------------------------------------------------------------------ progresso */
export function progTopico(m: EstadoBib, t: Topico) {
  const total = conteudosDoTopico(t)
  const feitos = Math.min(total, feitosDoTopico(m.topicos[t.id]))
  return { feitos, total, completo: feitos >= total, iniciado: feitos > 0 }
}
export function progAssunto(m: EstadoBib, a: Assunto) {
  let feitos = 0
  let total = 0
  let topicosFeitos = 0
  for (const t of a.topicos) {
    const p = progTopico(m, t)
    feitos += p.feitos
    total += p.total
    if (p.completo) topicosFeitos++
  }
  const nTopicos = a.topicos.length || a.previstos || 0
  return { feitos, total, topicosFeitos, nTopicos, completo: total > 0 && feitos >= total, iniciado: feitos > 0, emBreve: a.topicos.length === 0 }
}
export function progUnidade(m: EstadoBib, u: Unidade) {
  let feitos = 0
  let total = 0
  for (const a of u.assuntos) {
    const p = progAssunto(m, a)
    feitos += p.feitos
    total += p.total
  }
  return { feitos, total }
}
export function progDisciplina(m: EstadoBib, d: DiscId) {
  let feitos = 0
  let total = 0
  for (const ano of [6, 7, 8, 9]) for (const u of unidadesDe(d, ano)) {
    const p = progUnidade(m, u)
    feitos += p.feitos
    total += p.total
  }
  return { feitos, total }
}

/* ------------------------------------------------------------------ navegação */
export function useNav() {
  const { tela } = useSquad()
  return {
    inicio: (p?: Record<string, unknown>) => tela('inicio', p),
    disciplina: (disc: DiscId, ano: number, p?: Record<string, unknown>) => tela('disciplina', { disc, ano, ...p }),
    assunto: (disc: DiscId, ano: number, assunto: string) => tela('assunto', { disc, ano, assunto }),
    topico: (topico: string, p?: Record<string, unknown>) => tela('topico', { topico, ...p }),
    resumo: (topico: string, secao?: number) => tela('resumo', { topico, secao }),
    treino: (topico: string) => tela('treino', { topico }),
    resultado: (topico: string) => tela('resultado', { topico }),
  }
}

/* ------------------------------------------------------------------ hexágono */
/** hexágono da disciplina (SVG da lib), colorido pela disciplina, com número ou ícone por cima */
export function Hexagono({ cor, tam = 56, children, className }: { cor: string; tam?: number; children?: ReactNode; className?: string }) {
  return (
    <span className={cx('bib-hex', className)} style={{ '--cor': cor, width: tam, height: tam * (120 / 109) } as CSSProperties}>
      <svg viewBox="0 0 109 120" aria-hidden>
        <path d="M54.5 120C51.29 120 48.13 119.15 45.36 117.55L9.14 96.68C3.5 93.43 0 87.37 0 80.87V39.13C0 32.62 3.5 26.57 9.14 23.32L45.36 2.45C48.13.84 51.29 0 54.5 0s6.37.85 9.14 2.45l36.21 20.87C105.5 26.57 109 32.63 109 39.13v41.74c0 6.5-3.5 12.56-9.14 15.81l-36.21 20.87c-2.78 1.6-5.94 2.45-9.15 2.45Z" fill="#474747" />
        <g transform="translate(1.641 1.416)" style={{ color: 'var(--cor)' }}>
          <path d="M0 36.88v43.41c0 5.42 2.9 10.43 7.6 13.14l37.66 21.7c4.7 2.71 10.5 2.71 15.2 0l37.66-21.7c4.7-2.71 7.6-7.72 7.6-13.14V36.88c0-5.42-2.9-10.43-7.6-13.14L60.46 2.03c-4.7-2.71-10.5-2.71-15.2 0L7.6 23.74C2.9 26.45 0 31.46 0 36.88Z" fill="currentColor" />
          <path opacity=".3" d="M0 36.88v43.41c0 5.42 2.9 10.43 7.6 13.14l37.66 21.7c4.7 2.71 10.5 2.71 15.2 0l37.66-21.7c4.7-2.71 7.6-7.72 7.6-13.14V36.88c0-5.42-2.9-10.43-7.6-13.14L60.46 2.03c-4.7-2.71-10.5-2.71-15.2 0L7.6 23.74C2.9 26.45 0 31.46 0 36.88Z" fill="#fff" fillOpacity=".5" />
          <path transform="translate(10.31 11.43)" d="M0 29.69v34.94c0 4.36 2.33 8.4 6.12 10.58l30.31 17.47c3.79 2.18 8.45 2.18 12.24 0l30.31-17.47c3.79-2.18 6.12-6.22 6.12-10.58V29.69c0-4.37-2.33-8.4-6.12-10.58L48.67 1.64c-3.79-2.19-8.45-2.19-12.24 0L6.12 19.11C2.33 21.29 0 25.32 0 29.69Z" fill="currentColor" />
          <path d="M0 44.32c12.78 14.85 31.71 24.26 52.86 24.26s40.08-9.41 52.86-24.26v-7.44c0-5.42-2.9-10.43-7.6-13.14L60.46 2.03c-4.7-2.71-10.5-2.71-15.2 0L7.6 23.74C2.9 26.45 0 31.46 0 36.88v7.44Z" fill="#fff" fillOpacity=".4" />
        </g>
      </svg>
      {children && <span className="bib-hex__in">{children}</span>}
    </span>
  )
}

/** hexágono pequeno com o ícone da disciplina (acordeões) */
export function HexIcone({ d, tam = 32 }: { d: Disciplina; tam?: number }) {
  return (
    <Hexagono cor={d.cor} tam={tam}>
      <Arte n={`biblioteca/icone-${d.id}`} className="bib-hex__ic" />
    </Hexagono>
  )
}

/* ------------------------------------------------------------------ peças */
export function ChipDisc({ d }: { d: Disciplina }) {
  return (
    <span className="bib-chip" style={{ background: d.cor }}>
      {d.curto}
    </span>
  )
}

export function VoltarBt({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" className="bib-voltar" onClick={onClick}>
      <ArrowLeft /> {children}
    </button>
  )
}

/** faixa colorida da disciplina (Disciplina, Assunto, Tópico) */
export function Faixa({ d, titulo, trilha, acoes }: { d: Disciplina; titulo: ReactNode; trilha?: { rot: string; ir?: () => void }[]; acoes?: ReactNode }) {
  return (
    <motion.header className="bib-faixa" style={{ '--cor': d.cor, '--escuro': d.escuro } as CSSProperties} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Arte n={`biblioteca/hex-${d.id}`} className="bib-faixa__hex" />
      <div className="bib-faixa__txt">
        {trilha && (
          <nav className="bib-faixa__trilha" aria-label="Você está em">
            {trilha.map((t, i) => (
              <span key={i}>
                {i > 0 && <ChevronRight />}
                {t.ir ? (
                  <button type="button" onClick={t.ir} className={cx(i === trilha.length - 1 && 'bib-forte')}>
                    {t.rot}
                  </button>
                ) : (
                  <b className={cx(i === trilha.length - 1 && 'bib-forte')}>{t.rot}</b>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1>{titulo}</h1>
      </div>
      {acoes}
    </motion.header>
  )
}

export function SemResultados({ titulo, texto, children }: { titulo: string; texto?: string; children?: ReactNode }) {
  return (
    <motion.div className="bib-vazio" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Arte n="biblioteca/lupa-sem-resultados" className="bib-vazio__lupa" />
      <b>{titulo}</b>
      <p>{texto ?? 'Tente pesquisar usando outras palavras ou um nome diferente.'}</p>
      {children}
    </motion.div>
  )
}

/** botão de estado (COMEÇAR / CONTINUAR / REVISAR / EXPLORAR) */
export function BotaoEstado({ estado, onClick, rotIni = 'Começar' }: { estado: 'novo' | 'explorar' | 'andamento' | 'completo'; onClick: () => void; rotIni?: string }) {
  if (estado === 'completo')
    return (
      <Botao v="contorno" t="p" cheio onClick={onClick} icFim={<RotateCcw />}>
        Revisar
      </Botao>
    )
  if (estado === 'andamento')
    return (
      <Botao t="p" cheio onClick={onClick} icFim={<ArrowRight />}>
        Continuar
      </Botao>
    )
  if (estado === 'explorar')
    return (
      <Botao v="contorno" t="p" cheio onClick={onClick}>
        Explorar
      </Botao>
    )
  return (
    <Botao t="p" cheio onClick={onClick}>
      {rotIni}
    </Botao>
  )
}

/** card de tópico (Assunto, Continue estudando, busca) */
export function CardTopico({ d, t, onClick, sub, i = 0 }: { d: Disciplina; t: Topico; onClick: () => void; sub?: string; i?: number }) {
  const [m] = useBib()
  const p = progTopico(m, t)
  const estado = p.completo ? 'completo' : p.iniciado ? 'andamento' : 'novo'
  return (
    <motion.article
      className={cx('bib-card', p.completo && 'bib-card--feito')}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(i, 8) * 0.04 }}
      onClick={onClick}
    >
      {p.completo && (
        <span className="bib-card__selo" aria-label="Concluído">
          <Check />
        </span>
      )}
      <ChipDisc d={d} />
      <h3 className="bib-card__tit">{t.titulo}</h3>
      {sub && <span className="bib-card__sub">{sub}</span>}
      <span className="bib-card__meta">
        <i>
          <FileText />
        </i>
        {p.feitos} / {p.total} Conteúdos
      </span>
      <Barra valor={p.feitos} max={p.total} cor={d.cor} />
      <div onClick={(e) => e.stopPropagation()}>
        <BotaoEstado estado={estado} onClick={onClick} />
      </div>
    </motion.article>
  )
}

/** card de assunto (Disciplina, busca global) */
export function CardAssunto({ d, a, onClick, sub, i = 0, largura }: { d: Disciplina; a: Assunto; onClick: () => void; sub?: string; i?: number; largura?: boolean }) {
  const [m] = useBib()
  const p = progAssunto(m, a)
  const estado = p.completo ? 'completo' : p.iniciado ? 'andamento' : 'explorar'
  return (
    <motion.article
      className={cx('bib-card', 'bib-card--assunto', largura && 'bib-card--fixo', p.completo && 'bib-card--feito')}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(i, 8) * 0.04 }}
      onClick={onClick}
    >
      {p.completo && (
        <span className="bib-card__selo" aria-label="Concluído">
          <Check />
        </span>
      )}
      <span className="bib-card__chips">
        <ChipDisc d={d} />
        {p.emBreve && <span className="bib-breve">Em breve</span>}
      </span>
      <h3 className="bib-card__tit">{a.titulo}</h3>
      {sub && <span className="bib-card__sub">{sub}</span>}
      <span className="bib-card__meta">
        <i>
          <Layers />
        </i>
        {p.topicosFeitos}/{p.nTopicos} Tópicos
      </span>
      <Barra valor={p.feitos} max={Math.max(1, p.total)} cor={d.cor} />
      <div onClick={(e) => e.stopPropagation()}>
        <BotaoEstado estado={estado} onClick={onClick} />
      </div>
    </motion.article>
  )
}

export const discDe = (id: unknown): Disciplina => DISC[(id as DiscId) ?? 'matematica'] ?? DISC.matematica
export const anoDe = (v: unknown, padrao = 6) => {
  const n = Number(v)
  return [6, 7, 8, 9].includes(n) ? n : padrao
}

/**
 * estado de um modal que pode abrir já na entrada da tela (atalhos): começa fechado e abre depois da
 * montagem, para o portal do kit encontrar a raiz .sq (senão ele cai no body, sem os tokens).
 */
export function useAbertoInicial(inicial: boolean): [boolean, (v: boolean | ((x: boolean) => boolean)) => void] {
  const [v, setV] = useState(false)
  useEffect(() => {
    if (inicial) setV(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return [v, setV]
}
