// Liga das Estrelas · telas de temporada: onboarding (3 passos + Halloween), "Momentos finais..." e resultado final.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CircleHelp, Home, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSquad, useTelaCheia } from '../../nucleo/estado'
import { Botao, Confete, arte, cx, num, useConfete } from '../../nucleo/ui'
import { NACOES, classificar, ord, placarNacoes } from './dados'
import { ligaDe, type Nacao } from './regras'
import { ComoFunciona, mudarLiga } from './telas-principal'

const L = (n: string) => `liga-das-estrelas/${n}`

/* ================================================================== onboarding */
const PASSOS = [
  {
    rot: 'Vamos acelerar!',
    tit: 'Começou a Liga das Estrelas!',
    txt: 'Complete missões, ganhe Estrelas e avance nessa corrida cheia de desafios!',
    arte: L('onboarding-boas-vindas'),
  },
  {
    rot: 'Cada estrela conta!',
    tit: 'Ganhe Estrelas e suba no ranking!',
    txt: 'Complete missões para ganhar Estrelas. Quanto mais você juntar, mais alto poderá chegar no ranking!',
    arte: L('onboarding-estrelas-ranking'),
  },
  {
    rot: 'Prepare-se para a corrida!',
    tit: 'Sua próxima conquista já está na pista!',
    txt: 'Cada missão é uma nova chance de ganhar Estrelas e avançar no ranking. Prepare-se para chegar mais longe!',
    arte: L('onboarding-inicio-corrida'),
  },
  {
    rot: 'A temporada de Halloween começou!',
    tit: 'Uma corrida de arrepiar!',
    txt: 'Entre no clima de Halloween, complete missões e conquiste Estrelas. Elas ajudam você a subir no ranking e chegar às próximas recompensas!',
    arte: L('onboarding-halloween'),
  },
]

/** passo: 0, 1, 2 (3 = variação de Halloween do último passo) */
export function Onboarding({ passo: inicial }: { passo: number }) {
  useTelaCheia()
  const { c, set, tela } = useSquad()
  const m = ligaDe(c)
  const halloween = inicial === 3 || m.temporada === 'halloween'
  const [p, setP] = useState(Math.min(inicial, 2))
  const d = p === 2 && halloween ? PASSOS[3] : PASSOS[p]

  const concluir = () => {
    set((x) =>
      mudarLiga(x, (mm) => {
        mm.onboarding = true
        if (inicial === 3) mm.temporada = 'halloween'
      }),
    )
    tela('missoes')
  }

  return (
    <div className="lg-cheia lg-onb">
      <div className="lg-onb__lado">
        <AnimatePresence>
          <motion.div key={d.arte} className="lg-fundo lg-fundo--onb" style={{ backgroundImage: `url(${arte(d.arte)})` }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} />
        </AnimatePresence>
        <button type="button" className="lg-onb__pular" onClick={concluir}>
          Pular
        </button>
        <div className="lg-onb__txt">
          <div className="lg-onb__passos" role="tablist" aria-label="Passos">
            {[0, 1, 2].map((i) => (
              <button key={i} type="button" role="tab" aria-selected={i === p} aria-label={`Passo ${i + 1}`} className={cx(i === p && 'ativo')} onClick={() => setP(i)} />
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={d.tit} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.28 }} className="lg-onb__bloco">
              <small>{d.rot}</small>
              <h1>{d.tit}</h1>
              <p>{d.txt}</p>
            </motion.div>
          </AnimatePresence>
          <Botao t="g" cheio onClick={() => (p < 2 ? setP(p + 1) : concluir())} icFim={<ArrowRight />}>
            {p < 2 ? 'Próximo' : 'Começar'}
          </Botao>
        </div>
      </div>
      <div className="lg-onb__arte">
        <AnimatePresence>
          <motion.img
            key={d.arte}
            src={arte(d.arte)}
            alt=""
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          />
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ================================================================== "Momentos finais..." */
export function Fim() {
  useTelaCheia()
  const { set, tela, ir } = useSquad()
  const [como, setComo] = useState(false)
  const [pronto, setPronto] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setPronto(true), 4200)
    return () => window.clearTimeout(t)
  }, [])
  return (
    <div className="lg-cheia lg-fim">
      <div className="lg-fundo lg-fundo--fim" style={{ backgroundImage: `url(${arte(L('fundo-grande-final'))})` }} />
      <Botao v="branco" t="p" className="lg-fim__sair" ic={<Home />} onClick={() => ir('home')}>
        Início
      </Botao>
      <div className="lg-fim__centro">
        <motion.img
          src={arte(L('podio-ranking-vazio'))}
          alt=""
          className="lg-fim__podio"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, y: [0, -8, 0] }}
          transition={{ scale: { type: 'spring' }, opacity: { duration: 0.4 }, y: { repeat: Infinity, duration: 2.6, ease: 'easeInOut' } }}
        />
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          Momentos finais...
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          Aguarde para descobrir sua classificação final!
        </motion.p>
        <AnimatePresence mode="wait">
          {pronto ? (
            <motion.div key="ok" className="lg-fim__ok" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
              <b>O resultado saiu!</b>
              <Botao
                t="g"
                icFim={<ArrowRight />}
                onClick={() => {
                  set((x) => mudarLiga(x, (mm) => (mm.fase = 'resultado')))
                  tela('resultado')
                }}
              >
                Ver resultado
              </Botao>
            </motion.div>
          ) : (
            <motion.div key="apurando" className="lg-fim__apurando" exit={{ opacity: 0 }}>
              <span>Contando as estrelas das nações</span>
              <i />
              <i />
              <i />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <button type="button" className="lg-ajuda" aria-label="Como funciona a Liga das Estrelas" onClick={() => setComo(true)}>
        <CircleHelp />
      </button>
      <ComoFunciona aberto={como} onFechar={() => setComo(false)} />
    </div>
  )
}

/* ================================================================== resultado final */
/** posição (em %) da coroa e do emblema sobre cada bandeira das artes da arena (2º, 1º, 3º) */
const MARCAS = [
  { x: 31.1, coroa: 31, emb: 39.4, tam: 7, tc: 2.4 },
  { x: 50.9, coroa: 24.3, emb: 35.2, tam: 9.4, tc: 2.8 },
  { x: 69.9, coroa: 31, emb: 39.5, tam: 7, tc: 2.4 },
]

export function Resultado({ ordem }: { ordem?: Nacao[] }) {
  useTelaCheia()
  const { c, tela, ir } = useSquad()
  const m = ligaDe(c)
  const [como, setComo] = useState(false)
  const [conf, soltar] = useConfete(3600)
  const placar = useMemo(() => placarNacoes(c, { vazio: m.rankingVazio, lider: m.lider }), [c, m.rankingVazio, m.lider])
  const o = ordem ?? placar.map((p) => p.nacao)
  const composta = o[0] === 'astra'
  const nome = `arena-1${o[0]}-2${o[1]}-3${o[2]}${composta ? '-composta' : ''}`
  const minha = classificar(c, 'ano', { vazio: m.rankingVazio, lider: m.lider }).minha
  const posNacao = o.indexOf(c.usuario.nacao) + 1
  const nac = NACOES[c.usuario.nacao]

  useEffect(() => {
    if (posNacao === 1) {
      const t = window.setTimeout(soltar, 700)
      return () => window.clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posNacao])

  return (
    <div className="lg-cheia lg-res">
      <Botao v="branco" t="p" className="lg-fechar" icFim={<X />} onClick={() => ir('home')}>
        Fechar
      </Botao>
      <div className="lg-res__palco">
        <div className="lg-res__cena">
        <motion.img className="lg-res__arena" src={arte(L(nome))} alt={`Pódio: 1º ${NACOES[o[0]].nome}, 2º ${NACOES[o[1]].nome}, 3º ${NACOES[o[2]].nome}`} initial={{ scale: 1.06, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8 }} />
        {!composta &&
          [o[1], o[0], o[2]].map((n, i) => {
            const k = MARCAS[i]
            const pos = i === 1 ? 1 : i === 0 ? 2 : 3
            return (
              <div key={n}>
                <motion.img
                  className="lg-res__marca"
                  src={arte(L(`coroa-${pos}`))}
                  alt={`${pos}º lugar`}
                  style={{ left: `${k.x}%`, top: `${k.coroa}%`, width: `${k.tc}%` }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.9 + i * 0.15, type: 'spring' }}
                />
                <motion.img
                  className="lg-res__marca"
                  src={arte(NACOES[n].emblema)}
                  alt={`Nação ${NACOES[n].nome}`}
                  style={{ left: `${k.x}%`, top: `${k.emb}%`, width: `${k.tam}%` }}
                  initial={{ opacity: 0, scale: 0.3 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 + i * 0.15, type: 'spring', stiffness: 200 }}
                />
              </div>
            )
          })}
        </div>
        <motion.div className="lg-res__info" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          <h1>Muito obrigado por ter participado da Liga das Estrelas!</h1>
          <div className="lg-res__caixa">
            <span>
              Sua classificação foi: <b>{minha ? `${ord(minha)} lugar` : 'sem estrelas nesta temporada'}</b>
            </span>
            <hr />
            <span className="lg-res__estrelas">
              <img src={arte(L('icone-estrelas'))} alt="" /> <b>{num(c.liga.estrelas)} estrelas</b>
            </span>
          </div>
          <span className="lg-res__nacao" style={{ ['--c' as string]: nac.cor }}>
            <img src={arte(nac.emblema)} alt="" /> Sua nação, {nac.nome}, terminou em {posNacao}º lugar{posNacao === 1 ? '. Campeã da temporada!' : '!'}
          </span>
        </motion.div>
      </div>
      <motion.div className="lg-res__acao" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}>
        {m.finalColetada ? (
          <>
            <span>Recompensa da temporada coletada! A próxima corrida começa em breve.</span>
            <Botao ic={<Home />} onClick={() => ir('home')}>
              Voltar para o início
            </Botao>
          </>
        ) : (
          <>
            <span>Em reconhecimento à sua participação, temos uma recompensa especial esperando por você.</span>
            <Botao t="g" icFim={<ArrowRight />} onClick={() => tela('bau-final')}>
              Abrir recompensa
            </Botao>
          </>
        )}
      </motion.div>
      <button type="button" className="lg-ajuda" aria-label="Como funciona a Liga das Estrelas" onClick={() => setComo(true)}>
        <CircleHelp />
      </button>
      <ComoFunciona aberto={como} onFechar={() => setComo(false)} />
      <Confete ativo={conf} n={90} />
    </div>
  )
}
