// Peças compartilhadas das Olimpíadas: estado do módulo, placar, faixa "TERMINA EM", cena com foco, regras.
import { AnimatePresence, motion } from 'framer-motion'
import { CircleHelp } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Botao, Modal, arte, cx, num } from '../../nucleo/ui'
import { NACOES, PLACAR_INICIAL, PONTOS_INICIAIS, TERMINA_EM_MIN, TEXTO_REGRAS, type NacaoId } from './dados'

/* ------------------------------------------------------------------ estado do módulo */
export type Rodada = { disciplina: string; topico: string; acertos: number; total: number; pontos: number }
export type EstadoOlimp = {
  /** pontos do explorador na Arena (separados dos pontos globais) */
  pontos: number
  /** placar das nações */
  nacoes: Record<NacaoId, number>
  rodadas: Rodada[]
  /** a Home anima o balão a partir deste valor (depois de um quiz) */
  animarDe: number | null
  /** recompensa (Traje dourado / Armadura Olímpica) resgatada */
  trajeResgatado: boolean
}
export const ESTADO_INICIAL: EstadoOlimp = { pontos: PONTOS_INICIAIS, nacoes: { ...PLACAR_INICIAL }, rodadas: [], animarDe: null, trajeResgatado: false }
export const useOlimp = () => useModulo<EstadoOlimp>('olimpiadas', ESTADO_INICIAL)

/** classificação das nações (no fim com derrota, a Yugen passa a Natuur) */
export function placar(nacoes: Record<NacaoId, number>, fase: string, minha: NacaoId) {
  const p = { ...nacoes }
  if (fase === 'perdeu') {
    const outra: NacaoId = minha === 'yugen' ? 'natuur' : 'yugen'
    const topo = Math.max(...Object.values(p))
    p[outra] = topo + 96_180
  } else if (fase === 'venceu') {
    const topo = Math.max(...(Object.keys(p) as NacaoId[]).filter((k) => k !== minha).map((k) => p[k]))
    if (p[minha] <= topo) p[minha] = topo + 87_220
  }
  return (Object.keys(p) as NacaoId[]).map((id) => ({ id, pontos: p[id] })).sort((x, y) => y.pontos - x.pontos)
}

/* ------------------------------------------------------------------ medidas */
export function useTamanho<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [t, setT] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setT({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    setT({ w: el.clientWidth, h: el.clientHeight })
    return () => ro.disconnect()
  }, [])
  return [ref, t] as const
}

/**
 * Arte que cobre o container (como object-fit: cover) mantendo um ponto de foco visível,
 * com camadas posicionadas em % da própria arte (ex.: o traje dentro da redoma).
 */
export function Cena({ img, proporcao, foco = 50, filtro, children, className }: { img: string; proporcao: number; foco?: number; filtro?: string; children?: ReactNode; className?: string }) {
  const [ref, { w, h }] = useTamanho<HTMLDivElement>()
  const W = Math.max(w, h * proporcao)
  const H = W / proporcao
  const left = Math.min(0, Math.max(w - W, w / 2 - (foco / 100) * W))
  const top = (h - H) / 2
  return (
    <div ref={ref} className={cx('ol-cena', className)} aria-hidden>
      {w > 0 && (
        <div className="ol-cena__arte" style={{ width: W, height: H, left, top }}>
          <img src={arte(img)} alt="" draggable={false} style={filtro ? { filter: filtro } : undefined} />
          {children}
        </div>
      )}
    </div>
  )
}

/** raiz .sq para portais (resolvida depois da montagem: na 1ª renderização ela ainda não está no DOM) */
export function useRaiz() {
  const [r, setR] = useState<HTMLElement | null>(null)
  useEffect(() => setR((document.querySelector('.sq') as HTMLElement | null) ?? document.body), [])
  return r
}
/** abre algo logo depois da montagem (modais do núcleo precisam da raiz .sq no DOM) */
export function useAbrirDepois(inicial: boolean): [boolean, (v: boolean) => void] {
  const [v, setV] = useState(false)
  useEffect(() => {
    if (inicial) setV(true)
  }, [inicial])
  return [v, setV]
}

/* ------------------------------------------------------------------ contagem */
const T0 = Date.now()
/** "5 dias 22 horas 05 minutos", atualizado a cada minuto */
export function useTerminaEm() {
  const [agora, setAgora] = useState(Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setAgora(Date.now()), 15_000)
    return () => window.clearInterval(t)
  }, [])
  const resta = Math.max(0, TERMINA_EM_MIN - Math.floor((agora - T0) / 60_000))
  const d = Math.floor(resta / 1440)
  const hh = Math.floor((resta % 1440) / 60)
  const mm = resta % 60
  return { d, hh, mm, texto: `${d} ${d === 1 ? 'dia' : 'dias'} ${hh} ${hh === 1 ? 'hora' : 'horas'} ${String(mm).padStart(2, '0')} minutos` }
}

export function FaixaTermina() {
  const { d, hh, mm } = useTerminaEm()
  return (
    <div className="ol-faixa" role="timer" aria-label={`Termina em ${d} dias ${hh} horas ${mm} minutos`}>
      <img src={arte('olimpiadas/icone-cronometro')} alt="" />
      <small>Termina em</small>
      <b>
        {d} dias {hh} horas {String(mm).padStart(2, '0')} minutos
      </b>
    </div>
  )
}

/* ------------------------------------------------------------------ pontos */
export function Pena({ tam = 18 }: { tam?: number }) {
  return <img className="ol-pena" src={arte('olimpiadas/icone-pontos-arena')} alt="" style={{ width: tam, height: tam }} draggable={false} />
}
/** 1.284.560 → "1,28 mi" (pílulas estreitas no celular) */
const curto = (n: number) => (n >= 1e6 ? `${(n / 1e6).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} mi` : n >= 1e4 ? `${Math.round(n / 1e3)} mil` : num(n))
export function PilulaPontos({ pontos, sufixo = 'pontos', className }: { pontos: number; sufixo?: string; className?: string }) {
  return (
    <span className={cx('ol-pts', className)}>
      <Pena tam={14} />
      <span className="ol-pts__num">{num(pontos)}</span>
      <span className="ol-pts__curto">{curto(pontos)}</span>
      <span className="ol-pts__suf"> {sufixo}</span>
    </span>
  )
}

/* ------------------------------------------------------------------ dica (tooltip) */
export function Dica({ texto, children, lado = 'baixo', aberta: forcada, className }: { texto: string; children: ReactNode; lado?: 'baixo' | 'cima' | 'esquerda'; aberta?: boolean; className?: string }) {
  const [aberta, setAberta] = useState(false)
  const mostra = forcada || aberta
  return (
    <span className={cx('ol-dica', className)} onMouseEnter={() => setAberta(true)} onMouseLeave={() => setAberta(false)} onFocus={() => setAberta(true)} onBlur={() => setAberta(false)}>
      {children}
      <AnimatePresence>
        {mostra && (
          <motion.span role="tooltip" className={cx('ol-dica__balao', `ol-dica__balao--${lado}`)} initial={{ opacity: 0, y: lado === 'cima' ? 6 : -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {texto}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}

/* ------------------------------------------------------------------ regras */
export function ModalRegras({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  return (
    <Modal aberto={aberto} onFechar={onFechar} centro rotulo="Como funciona a Arena">
      <img className="ol-regras__arte" src={arte('olimpiadas/icone-trofeu')} alt="" />
      <h2 className="sq-h2">Como funciona a Arena</h2>
      {TEXTO_REGRAS.map((p, i) => (
        <p key={i} className="ol-regras__p">
          {p}
        </p>
      ))}
      <Botao cheio onClick={onFechar} style={{ marginTop: 18 }}>
        Fechar
      </Botao>
    </Modal>
  )
}

/** botão "?" do canto do painel, com dica e modal de regras */
export function BotaoRegras({ abertoInicial = false, dicaInicial = false }: { abertoInicial?: boolean; dicaInicial?: boolean }) {
  const [aberto, setAberto] = useAbrirDepois(abertoInicial)
  return (
    <>
      <Dica texto="Conheça as regras da Arena" lado="esquerda" aberta={dicaInicial} className="ol-regras-bt">
        <button type="button" className="ol-quadrado" aria-label="Conheça as regras da Arena" onClick={() => setAberto(true)}>
          <CircleHelp size={20} />
        </button>
      </Dica>
      <ModalRegras aberto={aberto} onFechar={() => setAberto(false)} />
    </>
  )
}

/** botão branco "← Voltar para Olimpíadas" */
export function BotaoVoltar({ onClick, rot = 'Voltar para Olimpíadas', className }: { onClick: () => void; rot?: string; className?: string }) {
  return (
    <button type="button" className={cx('ol-voltar', className)} onClick={onClick}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M19 12H5M12 19l-7-7 7-7" />
      </svg>
      {rot}
    </button>
  )
}

/** avatar redondo do explorador (cabeça do personagem da nação) */
export function Rosto({ nacao, tam = 40, style }: { nacao: NacaoId; tam?: number; style?: CSSProperties }) {
  return (
    <span className={cx('ol-rosto', `ol-rosto--${nacao}`)} style={{ width: tam, height: tam, ...style }}>
      <img src={arte(NACOES[nacao].explorador)} alt="" draggable={false} />
    </span>
  )
}

/** atalho: a fase atual quando o evento está ligado */
export function useFase() {
  const { c } = useSquad()
  return c.olimpiadas.fase
}
