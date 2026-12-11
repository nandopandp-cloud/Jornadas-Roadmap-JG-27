// O17–O22 · Fim do evento: momentos finais, pódio das nações (ganhou / não ganhou / leitura), recompensa e resgate.
import { motion, useMotionValue } from 'framer-motion'
import { ArrowRight, GripVertical, Home, Trophy, User } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Botao, Confete, Contador, Modal, arte, cx, useConfete } from '../../nucleo/ui'
import { Estandarte } from './classificacao'
import { BotaoRegras, BotaoVoltar, Cena, Pena, placar, useAbrirDepois, useOlimp } from './comum'
import { NACOES } from './dados'
import { TrajeGirando } from './onboarding'

/* =================================================================== O17 Momentos finais */
export function MomentosFinais() {
  const { podeVoltar, voltar, aviso } = useSquad()
  return (
    <div className="ol-pagina">
      <div className="ol-palco ol-palco--centro">
        <Cena img="olimpiadas/fundo-galeria-recompensa" proporcao={1492 / 1054} foco={50} filtro="blur(7px) brightness(.62) saturate(1.1)" />
        <BotaoVoltar
          className="ol-voltar--palco"
          onClick={() => (podeVoltar ? voltar() : aviso('info', 'A apuração está acontecendo', 'Os desafios já terminaram. Confira a classificação enquanto descobrimos a nação vencedora!'))}
        />
        <div className="ol-finais">
          <motion.div className="ol-finais__arte" animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
            <span className="ol-finais__aura" />
            <img src={arte('olimpiadas/ilustra-podio-trofeu')} alt="" />
          </motion.div>
          <h1>
            Momentos finais<span className="ol-reticencias" aria-hidden>
              <i>.</i>
              <i>.</i>
              <i>.</i>
            </span>
          </h1>
          <p>Aguarde para descobrir sua pontuação final e resgatar sua recompensa.</p>
          <div className="ol-apurando" role="progressbar" aria-label="Apurando os pontos das nações">
            <i />
          </div>
          <small className="ol-finais__mini">Apurando os pontos das nações…</small>
        </div>
        <BotaoRegras />
      </div>
    </div>
  )
}

/* =================================================================== O18/O19 Pódio das nações */
/** posição (em % da arte fundo-podio-estandartes) do centro de cada estandarte pintado */
const PINTADOS = [
  { n: 'yugen', pos: 1, x: 33.2, y: 35, w: 7.5 },
  { n: 'natuur', pos: 0, x: 50.5, y: 30, w: 9 },
  { n: 'astra', pos: 2, x: 67.6, y: 35, w: 7.5 },
] as const
export function FimPodio({ resultado, leitura }: { resultado: 'venceu' | 'perdeu'; leitura?: boolean }) {
  const { c, ir, setOlimpiadas } = useSquad()
  const [m] = useOlimp()
  const ordem = placar(m.nacoes, resultado, c.usuario.nacao)
  const pintado = ordem.map((o) => o.id).join() === 'natuur,yugen,astra'
  const ganhou = resultado === 'venceu'
  const [confete, soltar] = useConfete(3600)
  useEffect(() => {
    if (ganhou && !leitura) {
      const t = window.setTimeout(soltar, 900)
      return () => window.clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="ol-pagina">
      <div className={cx('ol-palco ol-palco--podio', !pintado && 'ol-palco--galeria')}>
        {pintado ? (
          <Cena img="olimpiadas/fundo-podio-estandartes" proporcao={1492 / 1054} foco={50} className="ol-revela">
            <span className="ol-raio" style={{ left: '50.5%', top: '30%' }} />
            {/* emblemas e coroas sobre os estandartes pintados (2º roxo · 1º verde · 3º laranja) */}
            {PINTADOS.map((e) => (
              <motion.div key={e.n} className="ol-pintado" style={{ left: `${e.x}%`, top: `${e.y}%`, width: `${e.w}%` }} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9 + e.pos * 0.25, type: 'spring', stiffness: 260, damping: 13 }}>
                <img className="ol-pintado__coroa" src={arte(e.pos === 0 ? 'olimpiadas/coroa-1' : e.pos === 1 ? 'olimpiadas/coroa-2' : 'olimpiadas/coroa-3')} alt={`${e.pos + 1}º lugar`} />
                <img src={arte(NACOES[e.n].emblema)} alt={`Nação ${NACOES[e.n].nome}`} />
              </motion.div>
            ))}
            <i className="ol-brilho ol-brilho--g" style={{ left: '50%', top: '29%', animationDelay: '1.6s' }} />
            <i className="ol-brilho" style={{ left: '35%', top: '34%', animationDelay: '.6s' }} />
            <i className="ol-brilho" style={{ left: '69%', top: '34%', animationDelay: '1.1s' }} />
          </Cena>
        ) : (
          <>
            <Cena img="olimpiadas/fundo-galeria-recompensa" proporcao={1492 / 1054} foco={50} filtro="blur(5px) brightness(.6)" />
            <div className="ol-podio-css">
              {[ordem[1], ordem[0], ordem[2]].map((n) => {
                const pos = ordem.indexOf(n)
                return <Estandarte key={n.id} nacao={n.id} pos={pos} atraso={pos === 0 ? 0.15 : pos === 1 ? 0.45 : 0.7} />
              })}
            </div>
          </>
        )}
        <div className="ol-sombra-base" />
        {leitura && <BotaoVoltar className="ol-voltar--palco" rot="Ver ranking final" onClick={() => ir('olimpiadas', 'ranking-final')} />}

        <motion.div className="ol-fim" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h1>{leitura ? `A Nação ${NACOES[ordem[0].id].nome} venceu as Olimpíadas!` : 'Muito obrigado por ter participado da Arena!'}</h1>
          <div className="ol-vidro ol-fim__pts">
            <Pena tam={28} />
            <span>
              Sua pontuação final: <b>{<Contador valor={m.pontos} duracao={1400} />} pts</b>
            </span>
          </div>
          {leitura ? (
            <>
              <p>Resultado final: 1º {NACOES[ordem[0].id].nome} · 2º {NACOES[ordem[1].id].nome} · 3º {NACOES[ordem[2].id].nome}.</p>
              <div className="ol-fim__acoes">
                <Botao t="g" ic={<Trophy />} onClick={() => ir('olimpiadas', 'ranking-final')}>
                  Ver ranking final
                </Botao>
                <Botao t="g" v="branco" ic={<Home />} onClick={() => ir('home')}>
                  Ir para a home
                </Botao>
              </div>
            </>
          ) : ganhou ? (
            <>
              <p>Em reconhecimento à sua participação, temos uma recompensa especial esperando por você.</p>
              <Botao t="g" className="ol-fim__cta" onClick={() => ir('olimpiadas', 'recompensa')}>
                Ver recompensa
              </Botao>
            </>
          ) : (
            <>
              <p>O evento acabou! Fique de olho no próximo para ter outra chance de ganhar.</p>
              <Botao t="g" className="ol-fim__cta" onClick={() => setOlimpiadas(false, { encerrou: true, destino: { mod: 'home' } })}>
                Voltar para Squad
              </Botao>
            </>
          )}
        </motion.div>
        {!leitura && <BotaoRegras />}
      </div>
      <Confete ativo={confete} n={90} />
    </div>
  )
}

/* =================================================================== O20–O22 Recompensa */
export function Recompensa({ confeteInicial, resgatando }: { confeteInicial?: boolean; resgatando?: boolean }) {
  const { set, aviso, setOlimpiadas } = useSquad()
  const [, setM] = useOlimp()
  const [confete, soltar] = useConfete(3400)
  const [modal, setModal] = useAbrirDepois(!!resgatando)
  const palco = useRef<HTMLDivElement>(null)
  const arrastou = useRef(false)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  useEffect(() => {
    if (resgatando) return
    const t = window.setTimeout(soltar, confeteInicial ? 200 : 700)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const resgatar = () => {
    setM((v) => void (v.trajeResgatado = true))
    setModal(true)
  }
  const sair = (destino: 'perfil' | 'home') => {
    set((x) => {
      if (!x.conquistas.includes('armadura-olimpica')) x.conquistas.push('armadura-olimpica')
    })
    aviso('premio', 'Armadura Olímpica resgatada!', 'O Traje dourado já está no seu guarda-roupa do avatar.', 'olimpiadas/traje-dourado')
    setOlimpiadas(false, { encerrou: true, destino: destino === 'perfil' ? { mod: 'perfil', tela: 'avatar', p: { novoItem: 'armadura-olimpica' } } : { mod: 'home' } })
  }

  return (
    <div className="ol-pagina">
      <div ref={palco} className="ol-palco ol-palco--recompensa">
        <Cena img="olimpiadas/fundo-pedestal-vazio" proporcao={1.6} foco={66}>
          <TrajeGirando style={{ left: '66%', top: '21%', height: '44%' }} />
        </Cena>
        <div className="ol-sombra-base" />
        <motion.div className="ol-fim" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h1>Você ganhou uma recompensa!</h1>
          <p>Resgate seu item e leve essa conquista com você.</p>
          <Botao t="g" className="ol-fim__cta" onClick={resgatar}>
            Resgatar item
          </Botao>
        </motion.div>

        {/* botão flutuante arrastável "Comemorar" */}
        <motion.button
          type="button"
          className="ol-comemorar"
          drag
          dragConstraints={palco}
          dragMomentum={false}
          dragElastic={0.1}
          style={{ x, y }}
          onDragStart={() => (arrastou.current = true)}
          onClick={() => {
            if (arrastou.current) {
              arrastou.current = false
              return
            }
            soltar()
          }}
          whileTap={{ scale: 0.94 }}
          aria-label="Comemorar (arraste para mover)"
        >
          <GripVertical size={16} className="ol-comemorar__alca" />
          <img src={arte('olimpiadas/icone-confete')} alt="" />
          Comemorar
        </motion.button>
        <BotaoRegras />
      </div>
      <Confete ativo={confete} n={110} />

      <Modal aberto={modal} onFechar={() => setModal(false)} centro rotulo="Resgatando sua recompensa">
        <motion.div className="ol-presente" initial={{ scale: 0.4, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
          <span className="ol-presente__caixa">🎁</span>
          <motion.span className="ol-presente__estrela" animate={{ rotate: [0, 18, -10, 0], scale: [1, 1.15, 1] }} transition={{ duration: 1.6, repeat: Infinity }}>
            ⭐
          </motion.span>
        </motion.div>
        <h2 className="sq-h2">Estamos resgatando sua recompensa!</h2>
        <p className="sq-sub">Agora você vai sair das Olimpíadas e voltar para o Squad. Para onde quer ir?</p>
        <div className="ol-resgate__acoes">
          <Botao cheio ic={<User />} onClick={() => sair('perfil')}>
            Ver meu perfil
          </Botao>
          <button type="button" className="ol-link" onClick={() => sair('home')}>
            Ir para a home <ArrowRight size={16} />
          </button>
        </div>
      </Modal>
    </div>
  )
}
