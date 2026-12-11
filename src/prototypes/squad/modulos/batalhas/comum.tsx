// Peças compartilhadas das Batalhas (também usadas pelo Campeonato): avatares, hexágono de disciplina,
// folha inferior, rodapé fixo, passos, linhas de "em andamento"/histórico, contadores, paginação e dicas ⓘ.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight, Info, Search, Trophy, X } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useSquad } from '../../nucleo/estado'
import { Arte, Botao, arte, cx } from '../../nucleo/ui'
import { DISC, NACAO, colega, faltam, haQuanto, personagem, type Andamento, type DiscId, type Nacao, type Registro } from './dados'
import './batalhas.css'

/* ------------------------------------------------------------------ explorador logado */
export function useEu() {
  const { c } = useSquad()
  const partes = c.usuario.nomeCompleto.split(' ')
  return {
    id: 'eu',
    nome: partes.length > 1 ? `${partes[0]} ${partes[partes.length - 1]}` : partes[0],
    nacao: c.usuario.nacao as Nacao,
    escola: c.usuario.escola,
    turma: c.usuario.turma,
    ano: c.usuario.ano,
  }
}

/* ------------------------------------------------------------------ avatares */
export function Avatar({ nacao, t = 44, misterio, className, anel }: { nacao: Nacao; t?: number; misterio?: boolean; className?: string; anel?: boolean }) {
  return (
    <span className={cx('bt-av', `bt-av--${misterio ? 'misterio' : nacao}`, anel && 'bt-av--anel', className)} style={{ width: t, height: t }} aria-hidden>
      {misterio ? <img src={arte('batalhas/icone-misterio')} alt="" className="bt-av__mis" /> : <img src={arte(personagem(nacao))} alt="" />}
    </span>
  )
}
export function AvatarColega({ id, t = 44, anel }: { id: string; t?: number; anel?: boolean }) {
  const x = colega(id)
  return <Avatar nacao={x.nacao} t={t} misterio={id === 'misterio'} anel={anel} />
}

/* ------------------------------------------------------------------ hexágono da disciplina */
export function Hex({ disc, t = 64, className }: { disc: DiscId; t?: number; className?: string }) {
  const d = DISC[disc]
  return (
    <span className={cx('bt-hex', className)} style={{ '--c': d.cor, width: t, height: t * 1.08 } as CSSProperties} aria-hidden>
      <i />
      <img src={arte(d.arte)} alt="" />
    </span>
  )
}

export function PilulaVitorias({ n, rot }: { n: number; rot?: string }) {
  return (
    <span className="bt-vit">
      <img src={arte('batalhas/icone-vitoria')} alt="" />
      {n.toLocaleString('pt-BR')} {rot ?? (n === 1 ? 'vitória' : 'vitórias')}
    </span>
  )
}

/* ------------------------------------------------------------------ dica ⓘ */
export function Dica({ texto, lado = 'baixo', claro }: { texto: ReactNode; lado?: 'baixo' | 'cima'; claro?: boolean }) {
  const [on, setOn] = useState(false)
  return (
    <span className="bt-dica" onMouseEnter={() => setOn(true)} onMouseLeave={() => setOn(false)}>
      <button type="button" className={cx('bt-dica__bt', claro && 'bt-dica__bt--claro')} aria-label="Saiba mais" aria-expanded={on} onClick={() => setOn((v) => !v)}>
        <Info />
      </button>
      <AnimatePresence>
        {on && (
          <motion.span className={cx('bt-dica__balao', lado === 'cima' && 'bt-dica__balao--cima')} role="tooltip" initial={{ opacity: 0, y: lado === 'cima' ? 6 : -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {texto}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}

/* ------------------------------------------------------------------ topo das telas (← Voltar · título ⓘ) */
export function Topo({ titulo, dica, voltar, rotVoltar = 'Voltar', children }: { titulo: ReactNode; dica?: string; voltar?: () => void; rotVoltar?: string; children?: ReactNode }) {
  return (
    <div className="bt-topo">
      {voltar && (
        <button type="button" className="bt-voltar" onClick={voltar}>
          <ArrowLeft /> {rotVoltar}
        </button>
      )}
      <h1 className="bt-topo__tit">
        {titulo}
        {dica && <Dica texto={dica} />}
      </h1>
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ folha inferior (bottom sheet do Figma) */
const raiz = () => (document.querySelector('.sq') as HTMLElement | null) ?? document.body
/** abre só depois de montar: no 1º render a raiz .sq ainda não está no documento (atalhos que abrem já com a camada aberta) */
export function useDepoisDeMontar<T>(valor: T, vazio: T): T {
  const [ok, setOk] = useState(false)
  useEffect(() => setOk(true), [])
  return ok ? valor : vazio
}

export function Folha({ aberta: abertaPedida, onFechar, children, titulo, sub, rodape, larga }: { aberta: boolean; onFechar: () => void; children: ReactNode; titulo?: ReactNode; sub?: ReactNode; rodape?: ReactNode; larga?: boolean }) {
  const aberta = useDepoisDeMontar(abertaPedida, false)
  useEffect(() => {
    if (!aberta) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberta, onFechar])
  return createPortal(
    <AnimatePresence>
      {aberta && (
        <motion.div key="veu" className="bt-folha-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
          <motion.div
            className={cx('bt-folha', larga && 'bt-folha--larga')}
            role="dialog"
            aria-modal="true"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <button type="button" className="bt-folha__fechar" onClick={onFechar}>
              Fechar <X />
            </button>
            <div className="bt-folha__corpo">
              {titulo && <h2 className="bt-folha__tit">{titulo}</h2>}
              {sub && <p className="bt-folha__sub">{sub}</p>}
              {children}
            </div>
            {rodape && <div className="bt-folha__rodape">{rodape}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    raiz(),
  )
}

/* ------------------------------------------------------------------ rodapé fixo */
export function Rodape({ esquerda, children, solto }: { esquerda?: ReactNode; children?: ReactNode; solto?: boolean }) {
  return (
    <div className={cx('bt-rodape', solto && 'bt-rodape--solto')}>
      <div className="bt-rodape__esq">{esquerda}</div>
      <div className="bt-rodape__dir">{children}</div>
    </div>
  )
}
export const BtVoltar = ({ onClick, rot = 'Voltar' }: { onClick: () => void; rot?: string }) => (
  <Botao v="neutro" ic={<ArrowLeft />} onClick={onClick}>
    {rot}
  </Botao>
)
export const BtContinuar = ({ onClick, disabled, rot = 'Continuar', carregando }: { onClick: () => void; disabled?: boolean; rot?: string; carregando?: boolean }) => (
  <Botao icFim={<ArrowRight />} onClick={onClick} disabled={disabled} carregando={carregando}>
    {rot}
  </Botao>
)

/* ------------------------------------------------------------------ passos */
export function Passos({ passos, atual }: { passos: string[]; atual: number }) {
  return (
    <ol className="bt-passos" aria-label="Etapas">
      {passos.map((p, i) => (
        <li key={p} className={cx(i === atual && 'bt-passos--ativo', i < atual && 'bt-passos--feito')} aria-current={i === atual ? 'step' : undefined}>
          <span className="bt-passos__n">{i < atual ? <Check /> : i + 1}</span>
          <span className="bt-passos__rot">{p}</span>
        </li>
      ))}
    </ol>
  )
}

/* ------------------------------------------------------------------ linhas */
export function LinhaAndamento({ item, aoBatalhar, aoAbrir, destaque, escola }: { item: Andamento; aoBatalhar: () => void; aoAbrir: () => void; destaque?: boolean; escola: string }) {
  const x = colega(item.op)
  const suaVez = item.status === 'sua-vez'
  return (
    <div className={cx('bt-linha', destaque && 'bt-linha--destaque')} role="button" tabIndex={0} onClick={aoAbrir} onKeyDown={(e) => e.key === 'Enter' && aoAbrir()}>
      <AvatarColega id={item.op} t={destaque ? 52 : 44} />
      <div className="bt-linha__txt">
        <b>{x.nome}</b>
        <span>
          {escola} · {x.turma} · {DISC[item.disc].nome}
        </span>
        <small>
          Termina em <strong>{faltam(item.termina)}</strong>
        </small>
      </div>
      {destaque ? (
        <Botao
          t="p"
          onClick={(e) => {
            e.stopPropagation()
            aoBatalhar()
          }}
        >
          {item.partida ? 'Continuar' : 'Batalhar'}
        </Botao>
      ) : (
        <>
          <span className={cx('bt-tag', suaVez ? 'bt-tag--vez' : 'bt-tag--aguarda')}>{suaVez ? 'Sua vez' : 'Aguardando oponente'}</span>
          <ChevronRight className="bt-linha__seta" />
        </>
      )}
    </div>
  )
}

const RES_TXT = { venceu: ['Ganhou de', 'icone-vitoria'], perdeu: ['Perdeu para', 'icone-derrota'], empate: ['Empatou com', 'icone-empate'] } as const
export function LinhaHistorico({ reg, aoAbrir }: { reg: Registro; aoAbrir: () => void }) {
  const [txt, ic] = RES_TXT[reg.res]
  const mis = reg.op === 'misterio'
  const pre = mis ? (reg.res === 'venceu' ? 'Ganhou do' : 'Perdeu para o') : txt
  return (
    <button type="button" className="bt-linha bt-linha--hist" onClick={aoAbrir}>
      <span className={cx('bt-res-ic', `bt-res-ic--${reg.res}`)}>
        <img src={arte(`batalhas/${ic}`)} alt="" />
      </span>
      <div className="bt-linha__txt">
        <b>
          <span className="bt-normal">{pre}</span> {colega(reg.op).nome}
        </b>
        <small>
          {haQuanto(reg.quando)} · {DISC[reg.disc].nome} · {reg.meus} × {reg.deles}
        </small>
      </div>
      <ChevronRight className="bt-linha__seta" />
    </button>
  )
}

export function Contadores({ v, d, e, grande }: { v: number; d: number; e?: number; grande?: boolean }) {
  const itens: [string, number, string, string][] = [
    ['venceu', v, 'Vitórias', 'icone-vitoria'],
    ['perdeu', d, 'Derrotas', 'icone-derrota'],
    ...(e !== undefined ? ([['empate', e, 'Empates', 'icone-empate']] as [string, number, string, string][]) : []),
  ]
  return (
    <div className={cx('bt-conts', grande && 'bt-conts--g')} style={{ '--n': itens.length } as CSSProperties}>
      {itens.map(([k, n, rot, ic]) => (
        <div key={k} className={`bt-cont bt-cont--${k}`}>
          <img src={arte(`batalhas/${ic}`)} alt="" />
          <b>{String(n).padStart(5, '0')}</b>
          <span>{rot}</span>
        </div>
      ))}
    </div>
  )
}

export function Paginacao({ pagina, total, onChange }: { pagina: number; total: number; onChange: (p: number) => void }) {
  if (total <= 1) return null
  const nums: (number | '…')[] = total <= 5 ? Array.from({ length: total }, (_, i) => i + 1) : pagina <= 3 ? [1, 2, 3, '…', total] : pagina >= total - 2 ? [1, '…', total - 2, total - 1, total] : [1, '…', pagina, '…', total]
  return (
    <nav className="bt-pag" aria-label="Paginação">
      <button type="button" className="bt-pag__seta" disabled={pagina <= 1} onClick={() => onChange(pagina - 1)}>
        <ArrowLeft /> <span>Anterior</span>
      </button>
      {nums.map((n, i) =>
        n === '…' ? (
          <span key={`r${i}`} className="bt-pag__n bt-pag__n--r">
            …
          </span>
        ) : (
          <button key={n} type="button" className={cx('bt-pag__n', n === pagina && 'bt-pag__n--ativo')} aria-current={n === pagina ? 'page' : undefined} onClick={() => onChange(n)}>
            {n}
          </button>
        ),
      )}
      <button type="button" className="bt-pag__seta" disabled={pagina >= total} onClick={() => onChange(pagina + 1)}>
        <span>Próximo</span> <ArrowRight />
      </button>
    </nav>
  )
}

/** select simples com lista suspensa (ordenar, turma…) */
export function Seletor<T extends string>({ valor, opcoes, onChange, rotulo, className }: { valor: T; opcoes: { id: T; rot: string; ic?: ReactNode }[]; onChange: (v: T) => void; rotulo: string; className?: string }) {
  const [aberto, setAberto] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!aberto) return
    const f = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setAberto(false)
    document.addEventListener('mousedown', f)
    return () => document.removeEventListener('mousedown', f)
  }, [aberto])
  const atual = opcoes.find((o) => o.id === valor) ?? opcoes[0]
  return (
    <div className={cx('bt-sel', aberto && 'bt-sel--aberto', className)} ref={ref}>
      <button type="button" className="bt-sel__bt" aria-haspopup="listbox" aria-expanded={aberto} aria-label={rotulo} onClick={() => setAberto((v) => !v)}>
        {atual.ic}
        <span>{atual.rot}</span>
        <ChevronDown />
      </button>
      <AnimatePresence>
        {aberto && (
          <motion.ul className="bt-sel__lista" role="listbox" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
            {opcoes.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={o.id === valor}
                  onClick={() => {
                    onChange(o.id)
                    setAberto(false)
                  }}
                >
                  {o.ic}
                  {o.rot}
                  {o.id === valor && <Check className="bt-sel__ok" />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Busca({ valor, onChange, ph = 'Buscar nome' }: { valor: string; onChange: (v: string) => void; ph?: string }) {
  return (
    <label className="bt-busca">
      <Search />
      <input value={valor} onChange={(e) => onChange(e.target.value)} placeholder={ph} aria-label={ph} />
      {valor && (
        <button type="button" aria-label="Limpar busca" onClick={() => onChange('')}>
          <X />
        </button>
      )}
    </label>
  )
}

/* ------------------------------------------------------------------ banner da nação (personagem + vidro) */
export function BannerNacao({ nacao, fundo, children, personagemArte }: { nacao: Nacao; fundo?: string; children: ReactNode; personagemArte?: string }) {
  return (
    <section className="bt-banner" style={{ backgroundImage: `url(${arte(fundo ?? NACAO[nacao].fundo)})` }}>
      <motion.img className="bt-banner__pers" src={arte(personagemArte ?? personagem(nacao))} alt="" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', damping: 16 }} />
      <div className="bt-banner__lado">{children}</div>
    </section>
  )
}
export function VidroPosicao({ rotulo, texto, pos }: { rotulo: string; texto: string; pos: ReactNode }) {
  return (
    <div className="bt-vidro">
      <span className="bt-vidro__rot">
        <Trophy /> {rotulo}
      </span>
      <span className="bt-vidro__txt">{texto}</span>
      <b className="bt-vidro__pos">{pos}</b>
    </div>
  )
}

/** imagem de fundo como camada (cobre o pai) */
export const Fundo = ({ n, className }: { n: string; className?: string }) => <Arte n={n} className={cx('bt-fundo', className)} />
