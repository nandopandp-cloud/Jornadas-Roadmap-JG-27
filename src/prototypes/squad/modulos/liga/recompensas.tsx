// Fluxo de recompensas compartilhado pela Liga das Estrelas e pela Galáxia dos Campeões:
// abertura do baú → "Parabéns!" (itens) → visualizador de item / Pacote Galáctico → carta → panorama.
// Tudo em tela cheia (useTelaCheia) e com animações (raios, auras, flash, carta virando, confete).
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Download, Maximize2, Minus, MoveHorizontal, Plus, RotateCcw, RotateCw, Search, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as PE } from 'react'
import { useTelaCheia } from '../../nucleo/estado'
import { Botao, Confete, IcBotao, arte, cx, useConfete } from '../../nucleo/ui'
import { CARTA, ITENS, NACOES, type Item } from './dados'
import './liga.css'

const G = (n: string) => `galaxia-dos-campeoes/${n}`
const L = (n: string) => `liga-das-estrelas/${n}`

export type FaseBau = 'abrindo' | 'itens' | 'visualizador' | 'pacote' | 'carta' | 'revelada' | 'panorama'
type EtapaPacote = 'pacote' | 'rasgando' | 'carta' | 'virando' | 'revelada' | 'panorama'

/* ================================================================== fluxo completo */
export function FluxoBau({
  fundo,
  fundoItens,
  inicio = 'abrindo',
  voltarRot,
  aoColetar,
  aoSair,
  aoRevelarCarta,
}: {
  /** fundo da abertura do baú */
  fundo: string
  /** fundo da tela de itens (padrão: o mesmo) */
  fundoItens?: string
  inicio?: FaseBau
  /** rótulo do botão que fecha a carta (ex.: "Voltar para a Liga") */
  voltarRot: string
  aoColetar: () => void
  aoSair: () => void
  aoRevelarCarta?: () => void
}) {
  useTelaCheia()
  const [base, setBase] = useState<'abrindo' | 'itens'>(inicio === 'abrindo' ? 'abrindo' : 'itens')
  const [item, setItem] = useState<Item | null>(inicio === 'visualizador' ? ITENS[0] : null)
  const [pacote, setPacote] = useState<EtapaPacote | null>(
    inicio === 'pacote' ? 'pacote' : inicio === 'carta' ? 'carta' : inicio === 'revelada' ? 'revelada' : inicio === 'panorama' ? 'panorama' : null,
  )
  const [cartaVista, setCartaVista] = useState(inicio === 'revelada' || inicio === 'panorama')
  const [coletando, setColetando] = useState(false)

  // Esc fecha na ordem: panorama → pacote → visualizador → tela do baú
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (pacote === 'panorama') setPacote('revelada')
      else if (pacote) setPacote(null)
      else if (item) setItem(null)
      else aoSair()
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [pacote, item, aoSair])

  const coletar = () => {
    setColetando(true)
    window.setTimeout(aoColetar, 650)
  }

  return (
    <LayoutGroup>
      {base === 'abrindo' ? (
        <AberturaBau fundo={fundo} aoFim={() => setBase('itens')} />
      ) : (
        <TelaRecompensas
          fundo={fundoItens ?? fundo}
          cartaVista={cartaVista}
          coletando={coletando}
          aoVerItem={setItem}
          aoAbrirPacote={() => setPacote(cartaVista ? 'revelada' : 'pacote')}
          aoColetar={coletar}
          aoSair={aoSair}
        />
      )}
      <AnimatePresence>{item && <Visualizador key="vis" item={item} aoFechar={() => setItem(null)} />}</AnimatePresence>
      <AnimatePresence>
        {pacote && (
          <FluxoPacote
            key="pac"
            etapa={pacote}
            setEtapa={setPacote}
            voltarRot={voltarRot}
            aoRevelar={() => {
              setCartaVista(true)
              aoRevelarCarta?.()
            }}
            aoFechar={() => setPacote(null)}
          />
        )}
      </AnimatePresence>
    </LayoutGroup>
  )
}

/* ================================================================== abertura do baú */
const BRILHOS = Array.from({ length: 14 }, (_, i) => {
  const ang = (i / 14) * Math.PI * 2 + (i % 2 ? 0.2 : -0.1)
  const raio = 150 + ((i * 37) % 90)
  return { x: Math.cos(ang) * raio, y: Math.sin(ang) * raio * 0.8, d: (i * 0.17) % 1.4, t: 10 + ((i * 7) % 12) }
})

export function AberturaBau({ fundo, aoFim }: { fundo: string; aoFim: () => void }) {
  const reduz = useReducedMotion()
  const [etapa, setEtapa] = useState<'chegando' | 'tremendo' | 'flash' | 'aberto'>('chegando')
  const [conf, soltar] = useConfete(2600)
  const timers = useRef<number[]>([])
  const fim = useRef(aoFim)
  fim.current = aoFim

  const agendar = useCallback(
    (T: [number, number, number, number]) => {
      timers.current.forEach(clearTimeout)
      timers.current = [
        window.setTimeout(() => setEtapa((e) => (e === 'chegando' ? 'tremendo' : e)), T[0]),
        window.setTimeout(() => setEtapa('flash'), T[1]),
        window.setTimeout(() => {
          setEtapa('aberto')
          soltar()
        }, T[2]),
        window.setTimeout(() => fim.current(), T[3]),
      ]
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    // 4,4 s no total, como no Figma; reduzido quando o sistema pede menos movimento
    agendar(reduz ? [80, 250, 450, 1300] : [500, 2700, 3000, 4400])
    return () => timers.current.forEach(clearTimeout)
  }, [agendar, reduz])

  /** clique acelera a abertura */
  const pular = () => {
    if (etapa === 'chegando' || etapa === 'tremendo') agendar([0, 0, 260, 1500])
    else if (etapa === 'aberto') {
      timers.current.forEach(clearTimeout)
      fim.current()
    }
  }

  const aberto = etapa === 'aberto'
  return (
    <div className="lg-cheia lg-bau" onClick={pular} role="button" tabIndex={0} aria-label="Abrindo o baú de recompensas" onKeyDown={(e) => e.key === 'Enter' && pular()}>
      <div className="lg-fundo lg-fundo--escuro" style={{ backgroundImage: `url(${arte(fundo)})` }} />
      <div className="lg-bau__palco">
        <motion.img
          className="lg-bau__raios"
          src={arte(G('bau-raios.svg'))}
          alt=""
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: aberto ? 1 : 0.75, scale: aberto ? 1.35 : 1, rotate: 360 }}
          transition={{ rotate: { repeat: Infinity, duration: aberto ? 9 : 18, ease: 'linear' }, opacity: { duration: 0.6 }, scale: { duration: 0.6 } }}
        />
        <motion.div
          className="lg-bau__aura lg-bau__aura--violeta"
          animate={{ scale: aberto ? 1.9 : etapa === 'tremendo' ? [1, 1.25, 1.1, 1.4] : 1, opacity: aberto ? 0.55 : 0.4 }}
          transition={{ duration: etapa === 'tremendo' ? 2.2 : 0.6 }}
        />
        <motion.div
          className="lg-bau__aura lg-bau__aura--dourada"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={aberto ? { scale: 1.7, opacity: 0.85 } : etapa === 'tremendo' ? { scale: [0.6, 1, 0.8, 1.25], opacity: [0, 0.5, 0.35, 0.8] } : { scale: 0.5, opacity: 0 }}
          transition={{ duration: aberto ? 0.5 : 2.2 }}
        />
        {etapa === 'tremendo' &&
          [0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="lg-bau__pulso"
              initial={{ scale: 0.2, opacity: 0.9 }}
              animate={{ scale: 2.6, opacity: 0 }}
              transition={{ duration: 1.1, delay: 0.9 + i * 0.4, repeat: Infinity, repeatDelay: 0.1 }}
            />
          ))}
        {BRILHOS.map((b, i) => (
          <motion.span
            key={i}
            className="lg-bau__brilho"
            style={{ fontSize: b.t }}
            initial={{ opacity: 0, x: b.x * 0.6, y: b.y * 0.6, scale: 0.3 }}
            animate={
              aberto
                ? { opacity: [1, 0], x: b.x * 1.9, y: b.y * 1.9, scale: 1.4 }
                : { opacity: [0, 1, 0], x: b.x, y: b.y, scale: [0.4, 1, 0.4] }
            }
            transition={aberto ? { duration: 1.2, ease: 'easeOut' } : { duration: 1.6, delay: b.d, repeat: Infinity }}
          >
            ✦
          </motion.span>
        ))}
        {aberto ? (
          <motion.img
            layoutId="lg-bau"
            key="aberto"
            className="lg-bau__bau"
            src={arte(G('bau-aberto-brilho'))}
            alt="Baú aberto"
            initial={{ scale: 1.4 }}
            animate={{ scale: [1.4, 0.95, 1.05, 1] }}
            transition={{ duration: 0.7 }}
          />
        ) : (
          <motion.img
            key="fechado"
            className="lg-bau__bau"
            src={arte(G('bau-fechado'))}
            alt="Baú fechado"
            initial={{ scale: 0.4, opacity: 0, y: 40 }}
            animate={
              etapa === 'chegando'
                ? { scale: 1, opacity: 1, y: 0 }
                : { opacity: 1, scale: [1, 1.03, 1.06, 1.08, 1.12], rotate: [0, -3, 3, -5, 5, -7, 7, -9, 9, -4, 0], y: [0, -4, 0, -6, 0] }
            }
            transition={etapa === 'chegando' ? { type: 'spring', stiffness: 220, damping: 16 } : { duration: 2.2, ease: 'easeInOut' }}
          />
        )}
      </div>
      <AnimatePresence>
        {etapa === 'flash' && (
          <motion.div className="lg-bau__flash" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} />
        )}
      </AnimatePresence>
      <Confete ativo={conf} n={90} />
    </div>
  )
}

/* ================================================================== "Parabéns!" */
function TelaRecompensas({
  fundo,
  cartaVista,
  coletando,
  aoVerItem,
  aoAbrirPacote,
  aoColetar,
  aoSair,
}: {
  fundo: string
  cartaVista: boolean
  coletando: boolean
  aoVerItem: (i: Item) => void
  aoAbrirPacote: () => void
  aoColetar: () => void
  aoSair: () => void
}) {
  return (
    <div className="lg-cheia lg-rc">
      <div className="lg-fundo lg-fundo--desfocado" style={{ backgroundImage: `url(${arte(fundo)})` }} />
      <IcBotao rotulo="Fechar sem coletar" className="lg-rc__sair" onClick={aoSair}>
        <X />
      </IcBotao>
      <div className="lg-rc__conteudo">
        <motion.h1 className="lg-rc__titulo" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          Parabéns!
        </motion.h1>
        <motion.p className="lg-rc__sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          Você ganhou estas recompensas!
        </motion.p>
        <div className="lg-rc__bau-caixa">
          <motion.div className="lg-rc__bau-luz" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 24, ease: 'linear' }} />
          <motion.img layoutId="lg-bau" className="lg-rc__bau" src={arte(G('bau-aberto-brilho'))} alt="Baú aberto" transition={{ duration: 0.85, ease: [0.4, 0, 0.2, 1] }} />
        </div>
        <div className="lg-rc__itens">
          {ITENS.map((it, i) => (
            <motion.div
              key={it.id}
              className={cx('lg-item', it.tipo === 'pacote' && 'lg-item--pacote')}
              initial={{ opacity: 0, y: 40, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.55 + i * 0.14, type: 'spring', stiffness: 260, damping: 20 }}
            >
              <div className={cx('lg-item__arte', `lg-item__arte--${it.tipo}`)}>
                {it.tipo === 'fundo' ? (
                  <img src={arte(it.arte)} alt="" />
                ) : (
                  <>
                    <span className="lg-item__faisca" style={{ left: '12%', top: '18%' }}>✦</span>
                    <span className="lg-item__faisca" style={{ right: '12%', top: '12%' }}>✦</span>
                    <span className="lg-item__faisca" style={{ right: '20%', bottom: '14%' }}>✦</span>
                    <motion.img src={arte(it.arte)} alt="" animate={it.tipo === 'pacote' ? { rotate: [-4, 4, -4], y: [0, -4, 0] } : undefined} transition={{ repeat: Infinity, duration: 3 }} />
                  </>
                )}
              </div>
              <b>{it.nome}</b>
              <Botao t="p" cheio onClick={() => (it.tipo === 'pacote' ? aoAbrirPacote() : aoVerItem(it))}>
                {it.tipo === 'pacote' ? (cartaVista ? 'Ver carta' : 'Abrir pacote') : 'Ver item'}
              </Botao>
            </motion.div>
          ))}
        </div>
        <motion.p className="lg-rc__nota" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
          Lembre-se: Os itens ficam disponíveis na sua área de perfil.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}>
          <Botao t="g" onClick={aoColetar} carregando={coletando} className="lg-rc__coletar">
            Coletar recompensas
          </Botao>
        </motion.div>
      </div>
    </div>
  )
}

/* ================================================================== visualizador de item */
const ZMIN = 0.5
const ZMAX = 3
const limZ = (z: number) => Math.round(Math.min(ZMAX, Math.max(ZMIN, z)) * 100) / 100

function Visualizador({ item, aoFechar }: { item: Item; aoFechar: () => void }) {
  const [zoom, setZoom] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [giro, setGiro] = useState(0)
  const arr = useRef<{ x: number; y: number; px: number; py: number } | null>(null)
  const caixa = useRef<HTMLDivElement>(null)

  const ajustar = useCallback(() => {
    setZoom(1)
    setPos({ x: 0, y: 0 })
    setGiro(0)
  }, [])

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') setGiro((g) => g + 90)
      else if (e.key === '0') ajustar()
      else if (e.key === '+' || e.key === '=') setZoom((z) => limZ(z + 0.25))
      else if (e.key === '-') setZoom((z) => limZ(z - 0.25))
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [ajustar])

  const baixar = () => {
    const a = document.createElement('a')
    a.href = arte(item.arte)
    a.download = `${item.id}.webp`
    a.click()
  }
  const telaCheia = () => {
    const el = caixa.current
    if (!el) return
    if (document.fullscreenElement) void document.exitFullscreen?.()
    else void el.requestFullscreen?.().catch(() => undefined)
  }

  return (
    <motion.div className="lg-vis" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}>
      <motion.div
        ref={caixa}
        className={cx('lg-vis__caixa', item.tipo === 'fundo' && 'lg-vis__caixa--larga')}
        role="dialog"
        aria-modal="true"
        aria-label={item.nome}
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
      >
        <div className="lg-vis__barra">
          <b className="lg-vis__nome">{item.nome}</b>
          <div className="lg-vis__zoom">
            <IcBotao rotulo="Diminuir zoom" onClick={() => setZoom((z) => limZ(z - 0.25))} disabled={zoom <= ZMIN}>
              <Minus />
            </IcBotao>
            <span>{Math.round(zoom * 100)}%</span>
            <IcBotao rotulo="Aumentar zoom" onClick={() => setZoom((z) => limZ(z + 0.25))} disabled={zoom >= ZMAX}>
              <Plus />
            </IcBotao>
          </div>
          <div className="lg-vis__acoes">
            <IcBotao rotulo="Girar (R)" onClick={() => setGiro((g) => g + 90)}>
              <RotateCw />
            </IcBotao>
            <IcBotao rotulo="Ajustar (0)" onClick={ajustar}>
              <RotateCcw />
            </IcBotao>
            <IcBotao rotulo="Tela cheia" onClick={telaCheia}>
              <Maximize2 />
            </IcBotao>
            <IcBotao rotulo="Baixar imagem" onClick={baixar}>
              <Download />
            </IcBotao>
            <IcBotao rotulo="Fechar (Esc)" onClick={aoFechar}>
              <X />
            </IcBotao>
          </div>
        </div>
        <div
          className="lg-vis__area"
          onWheel={(e) => setZoom((z) => limZ(z + (e.deltaY < 0 ? 0.1 : -0.1)))}
          onPointerDown={(e: PE<HTMLDivElement>) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            arr.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y }
          }}
          onPointerMove={(e) => {
            const a = arr.current
            if (a) setPos({ x: a.px + e.clientX - a.x, y: a.py + e.clientY - a.y })
          }}
          onPointerUp={() => (arr.current = null)}
          onPointerCancel={() => (arr.current = null)}
        >
          <img
            src={arte(item.arte)}
            alt={item.nome}
            draggable={false}
            style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${zoom}) rotate(${giro}deg)` }}
          />
        </div>
        <p className="lg-vis__dica">Rolar: Zoom • Arrastar: Mover • R: Girar • 0: Ajustar • Esc: Fechar</p>
      </motion.div>
    </motion.div>
  )
}

/* ================================================================== pacote → carta → panorama */
function FluxoPacote({
  etapa,
  setEtapa,
  voltarRot,
  aoRevelar,
  aoFechar,
}: {
  etapa: EtapaPacote
  setEtapa: (e: EtapaPacote) => void
  voltarRot: string
  aoRevelar: () => void
  aoFechar: () => void
}) {
  const [conf, soltar] = useConfete(2600)
  const [instrucoes, setInstrucoes] = useState(true)
  const nac = NACOES[CARTA.nacao]

  const abrirPacote = () => {
    if (etapa !== 'pacote') return
    setEtapa('rasgando')
    window.setTimeout(() => setEtapa('carta'), 1250)
  }
  const virar = () => {
    if (etapa !== 'carta') return
    setEtapa('virando')
    window.setTimeout(() => {
      setEtapa('revelada')
      soltar()
      aoRevelar()
    }, 900)
  }

  const virada = etapa === 'virando' || etapa === 'revelada'

  return (
    <motion.div className="lg-cheia lg-pc" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ zIndex: 40 }}>
      <div className="lg-fundo lg-fundo--desfocado" style={{ backgroundImage: `url(${arte(L('fundo-bau-liga'))})` }} />
      {etapa !== 'panorama' && (
        <Botao v="branco" className="lg-fechar" onClick={aoFechar} icFim={<X />}>
          Fechar
        </Botao>
      )}

      <div className="lg-pc__palco">
        <AnimatePresence mode="wait">
          {(etapa === 'pacote' || etapa === 'rasgando') && (
            <motion.div key="pacote" className="lg-pc__pacote-caixa" exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.25 }}>
              <motion.div className="lg-pc__luz" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 16, ease: 'linear' }} />
              <motion.button
                type="button"
                className="lg-pc__pacote"
                aria-label="Abrir o Pacote Galáctico"
                onClick={abrirPacote}
                initial={{ y: 60, opacity: 0, rotate: -6 }}
                animate={etapa === 'rasgando' ? { rotate: [0, -6, 6, -8, 8, 0], scale: [1, 1.05, 1.08, 1.1, 1.12, 1.15] } : { y: [0, -10, 0], opacity: 1, rotate: 0 }}
                transition={etapa === 'rasgando' ? { duration: 0.7 } : { y: { repeat: Infinity, duration: 2.4, ease: 'easeInOut' }, opacity: { duration: 0.4 }, rotate: { duration: 0.4 } }}
                whileHover={etapa === 'pacote' ? { scale: 1.04 } : undefined}
                whileTap={etapa === 'pacote' ? { scale: 0.97 } : undefined}
              >
                <motion.span
                  className="lg-pc__tampa"
                  animate={etapa === 'rasgando' ? { y: -160, x: 60, rotate: 28, opacity: 0 } : { y: 0, x: 0, rotate: 0, opacity: 1 }}
                  transition={{ delay: etapa === 'rasgando' ? 0.7 : 0, duration: 0.5, ease: 'easeOut' }}
                >
                  <img src={arte(L('pacote-galactico-base'))} alt="" />
                </motion.span>
                <motion.span
                  className="lg-pc__corpo"
                  animate={etapa === 'rasgando' ? { y: 240, opacity: 0 } : { y: 0, opacity: 1 }}
                  transition={{ delay: etapa === 'rasgando' ? 0.8 : 0, duration: 0.45, ease: 'easeIn' }}
                >
                  <img src={arte(L('pacote-galactico-base'))} alt="" />
                  <span className="lg-pc__rotulo">
                    <b>
                      PACOTE
                      <br />
                      GALÁCTICO
                    </b>
                    <img src={arte(L('pacote-galactico-insignia.svg'))} alt="" />
                    <small>LIGA • DAS ESTRELAS</small>
                  </span>
                </motion.span>
              </motion.button>
              {etapa === 'rasgando' && <motion.div className="lg-pc__clarao" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: [0, 1, 0], scale: 2 }} transition={{ delay: 0.65, duration: 0.6 }} />}
              <p className="lg-pc__dica">Clique no pacote para abrir!</p>
            </motion.div>
          )}

          {(etapa === 'carta' || etapa === 'virando' || etapa === 'revelada') && (
            <motion.div key="carta" className="lg-pc__carta-caixa" initial={{ y: 120, opacity: 0, scale: 0.6 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 18 }}>
              {etapa === 'revelada' && <motion.div className="lg-pc__aura" style={{ background: `radial-gradient(circle, ${nac.cor}AA 0%, transparent 65%)` }} animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.7, 1, 0.7] }} transition={{ repeat: Infinity, duration: 2.6 }} />}
              <div className="lg-carta-3d">
                <motion.div
                  className="lg-carta-3d__giro"
                  role={etapa === 'carta' ? 'button' : undefined}
                  tabIndex={etapa === 'carta' ? 0 : undefined}
                  aria-label={etapa === 'carta' ? 'Revelar a carta' : undefined}
                  onClick={virar}
                  onKeyDown={(e) => e.key === 'Enter' && virar()}
                  animate={{ rotateY: virada ? 180 : 0, scale: etapa === 'virando' ? [1, 1.12, 1] : 1 }}
                  whileHover={etapa === 'carta' ? { rotateY: -8, scale: 1.03 } : undefined}
                  transition={{ duration: 0.85, ease: [0.4, 0, 0.2, 1] }}
                >
                  <div className="lg-carta lg-carta--verso">
                    <div className="lg-carta__verso" style={{ backgroundImage: `url(${arte(L('carta-verso-padrao'))})` }}>
                      <img src={arte(L('pacote-galactico-insignia.svg'))} alt="" />
                      <span>
                        <small>LIGA • DAS</small>
                        <b>ESTRELAS</b>
                      </span>
                    </div>
                  </div>
                  <div className="lg-carta lg-carta--frente" style={{ ['--nac' as string]: nac.cor }}>
                    <div className="lg-carta__frente">
                      <img className="lg-carta__img" src={arte(CARTA.arte)} alt="" />
                      <IcBotao rotulo="Ver o cenário" className="lg-carta__lupa" onClick={(e) => { e.stopPropagation(); setInstrucoes(true); setEtapa('panorama') }}>
                        <Search />
                      </IcBotao>
                      <div className="lg-carta__info">
                        <img className="lg-carta__emblema" src={arte(nac.emblema)} alt={`Nação ${nac.nome}`} />
                        <b>{CARTA.nome.toUpperCase()}</b>
                        <hr />
                        <p>{CARTA.descricao}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
              {etapa === 'carta' && <p className="lg-pc__dica">Clique para revelar sua carta!</p>}
              {etapa === 'revelada' && (
                <motion.div className="lg-pc__acoes" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  <span className="lg-pc__nova">Nova carta para a sua coleção!</span>
                  <Botao onClick={aoFechar}>{voltarRot}</Botao>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>{etapa === 'panorama' && <Panorama key="pan" instrucoes={instrucoes} aoOk={() => setInstrucoes(false)} aoFechar={() => setEtapa('revelada')} />}</AnimatePresence>
      <Confete ativo={conf} n={80} />
    </motion.div>
  )
}

/* ------------------------------------------------------------------ panorama arrastável */
function Panorama({ instrucoes, aoOk, aoFechar }: { instrucoes: boolean; aoOk: () => void; aoFechar: () => void }) {
  const caixa = useRef<HTMLDivElement>(null)
  const [x, setX] = useState(0)
  const [lim, setLim] = useState(0)
  const arr = useRef<{ x0: number; px: number } | null>(null)

  useEffect(() => {
    const medir = () => {
      const el = caixa.current
      if (!el) return
      const larg = el.clientHeight * (1600 / 615)
      const l = Math.max(0, larg - el.clientWidth)
      setLim(l)
      setX(-l / 2)
    }
    medir()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [])
  const prender = (v: number) => Math.max(-lim, Math.min(0, v))
  const passo = useMemo(() => Math.max(120, lim / 5), [lim])

  return (
    <motion.div className="lg-pan" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div
        ref={caixa}
        className="lg-pan__area"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          arr.current = { x0: e.clientX, px: x }
        }}
        onPointerMove={(e) => {
          const a = arr.current
          if (a) setX(prender(a.px + e.clientX - a.x0))
        }}
        onPointerUp={() => (arr.current = null)}
        onPointerCancel={() => (arr.current = null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setX((v) => prender(v + passo))
          if (e.key === 'ArrowRight') setX((v) => prender(v - passo))
        }}
        tabIndex={0}
        aria-label="Panorama de Sylvaris Prime. Arraste para os lados."
      >
        <img src={arte(CARTA.panorama)} alt="Cenário de Sylvaris Prime" draggable={false} style={{ transform: `translateX(${x}px)` }} />
      </div>
      <Botao v="branco" className="lg-fechar" onClick={aoFechar} icFim={<X />}>
        Fechar
      </Botao>
      {!instrucoes && (
        <motion.div className="lg-pan__dica" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 3.2 }}>
          <MoveHorizontal /> Arraste para os lados
        </motion.div>
      )}
      <AnimatePresence>
        {instrucoes && (
          <motion.div className="lg-pan__veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="lg-pan__instr" role="dialog" aria-modal="true" initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}>
              <motion.span className="lg-pan__mao" animate={{ x: [-30, 30, -30] }} transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}>
                <MoveHorizontal />
              </motion.span>
              <h2 className="sq-h2">Clique e arraste para ver o cenário!</h2>
              <p className="sq-sub">É possível ver um panorama do cenário clicando e movendo o mouse para os lados.</p>
              <Botao cheio onClick={aoOk} icFim={<ArrowRight />}>
                Fechar
              </Botao>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
