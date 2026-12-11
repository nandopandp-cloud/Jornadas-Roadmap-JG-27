// Liga das Estrelas · página principal: cabeçalho, abas Missões | Ranking, modal "Como funciona" e modo demonstração.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, ChartNoAxesColumn, Clock, Gamepad2, Info, RefreshCw, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState, type CSSProperties } from 'react'
import { useSquad } from '../../nucleo/estado'
import type { Conta } from '../../nucleo/dados'
import { Alterna, Botao, Contador, Modal, Segmento, Vazio, arte, cx, num } from '../../nucleo/ui'
import { NACOES, RECORTES, classificar, ord, placarNacoes, tituloRecorte, type Aluno, type Recorte } from './dados'
import { LIGA_INICIAL, MISSOES, estadoLiga, ligaDe, situacaoMissao, type EstadoLiga, type Missao, type MissaoId, type Nacao } from './regras'

const L = (n: string) => `liga-das-estrelas/${n}`
const G = (n: string) => `galaxia-dos-campeoes/${n}`

/* ------------------------------------------------------------------ estado da semana (presets e demo) */
export type Semana = 'inicial' | 'progresso' | 'pronto' | 'coletado'

/** muda o estado do módulo dentro de um set() da conta */
export function mudarLiga(x: Conta, f: (m: EstadoLiga) => void) {
  const m: EstadoLiga = JSON.parse(JSON.stringify(ligaDe(x)))
  f(m)
  x.mods.liga = m
}

/** coloca a semana num estado de exemplo coerente (missões, estrelas e baú) */
export function aplicarSemana(x: Conta, s: Semana) {
  const feitos: Record<Semana, [number, number, number, number]> = {
    inicial: [0, 0, 0, 0],
    progresso: [1, 1, 1, 0],
    pronto: [1, 2, 1, 1],
    coletado: [1, 2, 1, 1],
  }
  const coletadas: Record<Semana, [boolean, boolean, boolean, boolean]> = {
    inicial: [false, false, false, false],
    progresso: [true, false, false, false],
    pronto: [true, true, true, true],
    coletado: [true, true, true, true],
  }
  mudarLiga(x, (m) => {
    m.onboarding = true
    m.fase = 'corrida'
    m.pendente = null
    MISSOES.forEach((ms, i) => (m.missoes[ms.id] = { feito: feitos[s][i], coletada: coletadas[s][i] }))
  })
  x.liga.ativa = true
  x.liga.estrelas = coletadas[s].filter(Boolean).length * 100
  x.liga.resgatada = s === 'coletado'
}

/* ------------------------------------------------------------------ pequenos blocos */
export function Estrelas({ n, claro }: { n: number | string; claro?: boolean }) {
  return (
    <span className={cx('lg-pilula', claro && 'lg-pilula--clara')}>
      <img src={arte(L('icone-estrelas'))} alt="" />
      {typeof n === 'number' ? num(n) : n}
    </span>
  )
}

export function Avatar({ a, tam = 40, selo }: { a: Pick<Aluno, 'nacao' | 'voce'>; tam?: number; selo?: string }) {
  const { c } = useSquad()
  const n = NACOES[a.nacao]
  const img = a.voce ? c.usuario.avatar : n.explorador
  return (
    <span className="lg-av" style={{ width: tam, height: tam, ['--c' as string]: n.cor } as CSSProperties}>
      <span className="lg-av__img" style={{ backgroundImage: `url(${arte(img)})` }} />
      {selo && <img className="lg-av__selo" src={arte(selo)} alt="" />}
    </span>
  )
}

const ComoFunciona = ({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) => (
  <Modal aberto={aberto} onFechar={onFechar} centro rotulo="Como funciona a Liga das Estrelas">
    <h2 className="sq-h2">Como funciona a Liga das Estrelas</h2>
    <p className="sq-sub">
      A Liga é uma corrida que dura uma temporada. Toda semana você recebe 4 missões e cada missão concluída vale 100 estrelas. Junte 400 estrelas para abrir o baú
      de recompensas!
    </p>
    <p className="sq-sub">
      Suas estrelas também contam no ranking: você sobe na classificação da sua turma, da sua escola e do seu ano, e ajuda a sua nação a chegar ao topo. No fim
      da temporada, a nação com mais estrelas vence a corrida!
    </p>
    <Botao cheio onClick={onFechar}>
      Fechar
    </Botao>
  </Modal>
)
export { ComoFunciona }

/* ================================================================== página */
export function Principal({ abaInicial, recorteInicial, comoInicial }: { abaInicial: 'missoes' | 'ranking'; recorteInicial: Recorte; comoInicial?: boolean }) {
  const { c, ir } = useSquad()
  const [aba, setAba] = useState(abaInicial)
  const [recorte, setRecorte] = useState<Recorte>(recorteInicial)
  const [como, setComo] = useState(!!comoInicial)
  const [demo, setDemo] = useState(false)

  if (!c.liga.ativa)
    return (
      <div className="sq-pagina lg-pagina">
        <Titulo aoInfo={() => setComo(true)} />
        <div className="sq-card">
          <Vazio arte={L('planeta-vazio')} titulo="Nenhuma corrida acontecendo agora" texto="A próxima temporada da Liga das Estrelas começa em breve. Fique de olho nas notificações!">
            <Botao onClick={() => ir('home')}>Voltar para o início</Botao>
          </Vazio>
        </div>
        <ComoFunciona aberto={como} onFechar={() => setComo(false)} />
        <BotaoDemo aoAbrir={() => setDemo(true)} />
        <Demo aberto={demo} onFechar={() => setDemo(false)} />
      </div>
    )

  return (
    <div className="sq-pagina lg-pagina">
      <Titulo aoInfo={() => setComo(true)} />
      <div className="lg-abas" role="tablist">
        <button type="button" role="tab" aria-selected={aba === 'missoes'} onClick={() => setAba('missoes')}>
          <Gamepad2 /> Missões
        </button>
        <button type="button" role="tab" aria-selected={aba === 'ranking'} onClick={() => setAba('ranking')}>
          <ChartNoAxesColumn /> Ranking
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={aba} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
          {aba === 'missoes' ? (
            <AbaMissoes
              aoVerRanking={() => {
                setRecorte('ano')
                setAba('ranking')
              }}
            />
          ) : (
            <AbaRanking recorte={recorte} setRecorte={setRecorte} aoVerMissoes={() => setAba('missoes')} />
          )}
        </motion.div>
      </AnimatePresence>

      <ComoFunciona aberto={como} onFechar={() => setComo(false)} />
      <BotaoDemo aoAbrir={() => setDemo(true)} />
      <Demo aberto={demo} onFechar={() => setDemo(false)} />
    </div>
  )
}

function Titulo({ aoInfo }: { aoInfo: () => void }) {
  return (
    <div className="lg-titulo">
      <h1>Liga das Estrelas</h1>
      <button type="button" className="lg-info" aria-label="Como funciona a Liga das Estrelas" onClick={aoInfo}>
        <Info />
      </button>
    </div>
  )
}

/* ================================================================== aba Missões */
function AbaMissoes({ aoVerRanking }: { aoVerRanking: () => void }) {
  const { c } = useSquad()
  const m = ligaDe(c)
  const coletadas = MISSOES.filter((x) => m.missoes[x.id].coletada).length
  const ordem: Record<string, number> = { coletar: 0, continuar: 1, comecar: 2, coletada: 3 }
  const lista = [...MISSOES].sort((a, b) => ordem[situacaoMissao(a, m.missoes[a.id])] - ordem[situacaoMissao(b, m.missoes[b.id])])
  return (
    <>
      <Banner />
      <div className="lg-grade">
        <section className="lg-col">
          <h2 className="lg-h2">
            Missões semanais <small>{String(coletadas).padStart(2, '0')} / {String(MISSOES.length).padStart(2, '0')}</small>
          </h2>
          <motion.ul className="lg-missoes" layout>
            {lista.map((ms) => (
              <CartaoMissao key={ms.id} ms={ms} />
            ))}
          </motion.ul>
        </section>
        <section className="lg-col">
          <h2 className="lg-h2">Sua posição</h2>
          <SuaPosicao aoVerRanking={aoVerRanking} />
        </section>
      </div>
    </>
  )
}

function Banner() {
  const { c, tela } = useSquad()
  const est = estadoLiga(c)
  const nac = NACOES[c.usuario.nacao]
  const faltam = Math.max(0, c.liga.meta - c.liga.estrelas)
  return (
    <div className="lg-banner">
      <div className="lg-banner__arte" style={{ backgroundImage: `url(${arte(L('fundo-pista-estelar'))})` }}>
        <motion.img
          key={nac.id}
          className="lg-banner__corredor"
          src={arte(nac.corredor)}
          alt={`Corredor da nação ${nac.nome}`}
          initial={{ x: -120, opacity: 0 }}
          animate={{ x: 0, opacity: 1, y: [0, -6, 0] }}
          transition={{ x: { type: 'spring', stiffness: 120, damping: 16 }, opacity: { duration: 0.3 }, y: { repeat: Infinity, duration: 2.6, ease: 'easeInOut' } }}
        />
        <AnimatePresence mode="wait">
          <motion.div key={est} className="lg-banner__caixa" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
            {est === 'pronto' ? (
              <>
                <b className="lg-banner__tit">Recompensa desbloqueada!</b>
                <motion.img
                  className="lg-banner__bau-g"
                  src={arte(G('bau-fechado'))}
                  alt=""
                  animate={{ rotate: [0, -6, 6, -4, 4, 0], scale: [1, 1.06, 1] }}
                  transition={{ repeat: Infinity, duration: 1.6, repeatDelay: 0.8 }}
                />
                <Botao cheio onClick={() => tela('bau')} icFim={<ArrowRight />}>
                  Abrir baú de recompensas
                </Botao>
              </>
            ) : est === 'coletado' ? (
              <>
                <b className="lg-banner__tit">Missões semanais finalizadas!</b>
                <span className="lg-banner__sub">Suas recompensas já foram coletadas!</span>
                <img className="lg-banner__bau-g" src={arte(G('bau-aberto-vazio'))} alt="" />
              </>
            ) : (
              <>
                <b className="lg-banner__tit">Seu progresso semanal</b>
                <div className="lg-banner__prog">
                  <span className="lg-banner__bau">
                    <img src={arte(G('bau-fechado'))} alt="" />
                  </span>
                  <span>
                    <span className="lg-banner__num">
                      <b>{String(c.liga.estrelas).padStart(3, '0')}</b> / {c.liga.meta}
                    </span>
                    <span className="lg-banner__rot">estrelas coletadas</span>
                  </span>
                </div>
                <span className="lg-banner__falta">
                  Faltam <b>{faltam} estrelas</b> para abrir o baú!
                </span>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="lg-banner__faixa">
        <img src={arte(L('icone-cronometro'))} alt="" />
        <small>TERMINA EM</small>
        <b>{c.liga.terminaEm}</b>
      </div>
    </div>
  )
}

function CartaoMissao({ ms }: { ms: Missao }) {
  const { c, set, ir, premiar } = useSquad()
  const m = ligaDe(c)
  const s = m.missoes[ms.id]
  const sit = situacaoMissao(ms, s)
  const [estouro, setEstouro] = useState(0)

  const comecar = () => {
    set((x) => mudarLiga(x, (mm) => (mm.pendente = ms.id)))
    ir(ms.destino.mod, ms.destino.tela, ms.destino.p)
  }
  const coletar = () => {
    setEstouro((v) => v + 1)
    window.setTimeout(() => {
      set((x) => mudarLiga(x, (mm) => (mm.missoes[ms.id].coletada = true)))
      premiar({ estrelas: ms.estrelas, motivo: `Missão da Liga: ${ms.titulo}`, liga: true })
    }, 550)
  }

  return (
    <motion.li layout className={cx('lg-missao', `lg-missao--${sit}`)} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
      <span className="lg-missao__ic">
        <img src={arte(sit === 'coletada' ? ms.iconeCinza : ms.icone)} alt="" />
        {(sit === 'coletada' || sit === 'coletar') && (
          <span className="lg-missao__selo lg-missao__selo--ok">
            <Check />
          </span>
        )}
        {sit === 'continuar' && (
          <span className="lg-missao__selo lg-missao__selo--rel">
            <Clock />
          </span>
        )}
      </span>
      <span className="lg-missao__txt">
        <small>{ms.categoria}</small>
        <b>{ms.titulo}</b>
        <span>{ms.descricao}</span>
        <span className="lg-missao__prog">
          <span className="lg-missao__barra">
            <motion.i initial={false} animate={{ width: `${(Math.min(s.feito, ms.meta) / ms.meta) * 100}%` }} transition={{ duration: 0.6 }} />
          </span>
          <em>
            {Math.min(s.feito, ms.meta)}/{ms.meta}
          </em>
        </span>
      </span>
      <span className="lg-missao__acao">
        <span className="lg-missao__estrelas">
          <img src={arte(L('icone-estrelas'))} alt="" />
          {ms.estrelas}
        </span>
        {sit === 'comecar' && <Botao onClick={comecar}>Começar</Botao>}
        {sit === 'continuar' && (
          <Botao v="contorno" onClick={comecar}>
            Continuar
          </Botao>
        )}
        {sit === 'coletar' && (
          <Botao v="amarelo" onClick={coletar} disabled={estouro > 0}>
            Coletar
          </Botao>
        )}
        {sit === 'coletada' && (
          <Botao disabled className="lg-bt-coletado">
            Coletado
          </Botao>
        )}
        <AnimatePresence>
          {estouro > 0 &&
            [0, 1, 2, 3, 4].map((i) => (
              <motion.img
                key={`${estouro}-${i}`}
                className="lg-missao__voo"
                src={arte(L('icone-estrelas'))}
                alt=""
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.6 }}
                animate={{ opacity: 0, x: (i - 2) * 34, y: -110 - (i % 2) * 30, scale: 1.1, rotate: (i - 2) * 25 }}
                transition={{ duration: 0.9, delay: i * 0.05 }}
              />
            ))}
          {estouro > 0 && (
            <motion.b key={`mais-${estouro}`} className="lg-missao__mais" initial={{ opacity: 0, y: 0 }} animate={{ opacity: [0, 1, 1, 0], y: -60 }} transition={{ duration: 1.1 }}>
              +{ms.estrelas}
            </motion.b>
          )}
        </AnimatePresence>
      </span>
    </motion.li>
  )
}

function SuaPosicao({ aoVerRanking }: { aoVerRanking: () => void }) {
  const { c } = useSquad()
  const m = ligaDe(c)
  const cls = useMemo(() => classificar(c, 'ano', { vazio: m.rankingVazio, lider: m.lider }), [c, m.rankingVazio, m.lider])
  if (cls.minha == null)
    return (
      <div className="sq-card lg-posicao lg-posicao--vazia">
        <Vazio arte={L('planeta-vazio')} titulo="Entre na corrida!" texto="Conclua as missões para conquistar estrelas e entrar no ranking da liga!" />
      </div>
    )
  const i = cls.minha - 1
  const ini = Math.max(0, Math.min(i - 1, cls.lista.length - 3))
  const viz = cls.lista.slice(ini, ini + 3)
  return (
    <div className="sq-card lg-posicao">
      <div className="lg-posicao__cab">
        <span>
          <img src={arte(L('icone-trofeu'))} alt="" /> RANKING GERAL • {c.usuario.ano.toUpperCase()}
        </span>
        <span className="lg-posicao__voce">Você está em</span>
        <b>
          <Contador valor={cls.minha} />º lugar
        </b>
      </div>
      <ul>
        {viz.map((a) => (
          <li key={a.id} className={cx(a.voce && 'lg-posicao__eu')}>
            <b>{ord(a.pos)}</b>
            <Avatar a={a} tam={40} />
            <span>{a.voce ? a.nome : a.nome.split(' ')[0]}</span>
            <Estrelas n={a.estrelas} claro />
          </li>
        ))}
      </ul>
      <button type="button" className="lg-posicao__ver" onClick={aoVerRanking}>
        VER RANKING
      </button>
    </div>
  )
}

/* ================================================================== aba Ranking */
function AbaRanking({ recorte, setRecorte, aoVerMissoes }: { recorte: Recorte; setRecorte: (r: Recorte) => void; aoVerMissoes: () => void }) {
  const { c } = useSquad()
  const t = tituloRecorte(c, recorte)
  return (
    <>
      <div className="lg-rk-titulo">
        <img src={arte(L('icone-trofeu'))} alt="" />
        <h2>
          Classificação da Liga das Estrelas {t.pre} <em>{t.destaque}</em>
        </h2>
      </div>
      <div className="lg-chips" role="tablist" aria-label="Recorte do ranking">
        {RECORTES.map((r) => (
          <button key={r.id} type="button" role="tab" aria-selected={recorte === r.id} className={cx('lg-chip', recorte === r.id && 'lg-chip--ativo')} onClick={() => setRecorte(r.id)}>
            {r.rot}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={recorte} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {recorte === 'nacoes' ? <RankingNacoes /> : <RankingAlunos recorte={recorte} aoVerMissoes={aoVerMissoes} />}
        </motion.div>
      </AnimatePresence>
      <p className="lg-rk-nota">
        <Info /> O ranking da Liga das Estrelas é atualizado a cada 5 minutos.
      </p>
    </>
  )
}

function PodioVazio() {
  return (
    <div className="lg-palco lg-palco--vazio" style={{ backgroundImage: `url(${arte(L('fundo-pista-estelar'))})` }}>
      <motion.img src={arte(L('podio-ranking-vazio'))} alt="" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring' }} />
      <b>O ranking de alunos ainda está começando!</b>
      <span>Conclua missões para iniciar o ranking.</span>
    </div>
  )
}

function RankingNacoes() {
  const { c } = useSquad()
  const m = ligaDe(c)
  const placar = placarNacoes(c, { vazio: m.rankingVazio, lider: m.lider })
  if (placar.every((p) => p.estrelas === 0)) return <PodioVazio />
  // pódio: 2º à esquerda, 1º no centro, 3º à direita
  const lugares = [
    { ...placar[1], pos: 2 },
    { ...placar[0], pos: 1 },
    { ...placar[2], pos: 3 },
  ]
  const minha = placar.findIndex((p) => p.nacao === c.usuario.nacao) + 1
  return (
    <>
      <div className="lg-palco lg-nacoes" style={{ backgroundImage: `url(${arte(L('fundo-pista-estelar'))})` }}>
        {lugares.map((p, i) => {
          const n = NACOES[p.nacao]
          return (
            <div key={p.nacao} className={cx('lg-nacao', p.pos === 1 && 'lg-nacao--1')}>
              <motion.div className="lg-nacao__bandeira" initial={{ y: -260 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 14, delay: 0.1 + i * 0.12 }}>
                <img className="lg-nacao__pano" src={arte(n.bandeira)} alt="" style={{ filter: n.filtroBandeira }} />
                <img className="lg-nacao__coroa" src={arte(L(`coroa-${p.pos}`))} alt={`${p.pos}º lugar`} />
                <img className="lg-nacao__emblema" src={arte(n.emblema)} alt={`Nação ${n.nome}`} />
                <span className="lg-nacao__pts">
                  <Estrelas n={`${num(p.estrelas)} estrelas`} claro />
                </span>
              </motion.div>
              <motion.img
                className={cx('lg-nacao__heroi', p.pos === 1 && n.personagemLider && 'lg-nacao__heroi--lider')}
                src={arte(p.pos === 1 ? (n.personagemLider ?? n.personagem) : n.personagem)}
                alt=""
                initial={{ y: 200 }}
                animate={{ y: p.pos === 1 ? [0, -10, 0] : 0 }}
                transition={p.pos === 1 ? { y: { repeat: Infinity, duration: 1.6, delay: 0.8 } } : { type: 'spring', delay: 0.5 + i * 0.1 }}
              />
            </div>
          )
        })}
      </div>
      <div className="lg-minha-nacao" style={{ ['--c' as string]: NACOES[c.usuario.nacao].cor } as CSSProperties}>
        <img src={arte(NACOES[c.usuario.nacao].emblema)} alt="" />
        <span>
          Sua nação, <b>{NACOES[c.usuario.nacao].nome}</b>, está em <b>{minha}º lugar</b>.{' '}
          {c.liga.estrelas > 0 ? (
            <>
              Você já ajudou com <b>{num(c.liga.estrelas)} estrelas</b>!
            </>
          ) : (
            'Conclua missões para ajudar sua nação!'
          )}
        </span>
      </div>
    </>
  )
}

function RankingAlunos({ recorte, aoVerMissoes }: { recorte: Exclude<Recorte, 'nacoes'>; aoVerMissoes: () => void }) {
  const { c } = useSquad()
  const m = ligaDe(c)
  const cls = useMemo(() => classificar(c, recorte, { vazio: m.rankingVazio, lider: m.lider }), [c, recorte, m.rankingVazio, m.lider])
  const [qtd, setQtd] = useState(10)
  const [carregando, setCarregando] = useState(false)
  const destaque = RECORTES.find((r) => r.id === recorte)!.destaque

  if (cls.lista.length === 0)
    return (
      <>
        <PodioVazio />
        <h3 className="lg-h2">Classificação geral</h3>
        <div className="sq-card lg-vazio-lista">
          <Vazio arte={L('planeta-vazio')} titulo="Ainda não há alunos no ranking" texto="Conclua uma missão e seja o primeiro a aparecer por aqui!">
            <Botao onClick={aoVerMissoes}>Ver missões</Botao>
          </Vazio>
        </div>
      </>
    )

  const top = cls.lista.slice(0, 3)
  const linhas = cls.lista.slice(0, qtd)
  const temMais = qtd < cls.lista.length
  const carregar = (alvo?: number) => {
    setCarregando(true)
    window.setTimeout(() => {
      setQtd((q) => Math.min(cls.lista.length, alvo ?? q + 10))
      setCarregando(false)
      if (alvo) window.setTimeout(() => document.querySelector('.lg-tabela__eu')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80)
    }, 550)
  }

  return (
    <>
      <div className="lg-podio">
        {top.map((a, i) => (
          <motion.div
            key={a.id}
            className={cx('lg-podio__card', i === 0 && 'lg-podio__card--1', a.voce && 'lg-podio__card--eu')}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            style={i === 0 ? { backgroundImage: `url(${arte(L('fundo-arena-portal'))})` } : undefined}
          >
            {i === 0 && <motion.img className="lg-podio__coroa" src={arte(L('coroa-1'))} alt="1º lugar" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 2 }} />}
            <Avatar a={a} tam={i === 0 ? 64 : 60} selo={i === 1 ? L('medalha-2') : i === 2 ? L('medalha-3') : undefined} />
            {a.voce && <span className="lg-podio__voce">Você</span>}
            <b className="lg-podio__nome">{a.voce ? c.usuario.nomeCompleto : a.nome}</b>
            <span className="lg-podio__esc">
              {a.escola} - {a.turma}
            </span>
            <Estrelas n={`${num(a.estrelas)} estrelas`} claro />
            {i === 0 && (
              <span className="lg-podio__faixa">
                ⭐ {destaque}
              </span>
            )}
          </motion.div>
        ))}
        {Array.from({ length: 3 - top.length }, (_, i) => (
          <div key={'v' + i} className="lg-podio__card lg-podio__card--livre">
            <span className="lg-podio__livre">?</span>
            <b className="lg-podio__nome">Vaga livre</b>
            <span className="lg-podio__esc">Conclua missões para subir aqui!</span>
          </div>
        ))}
      </div>

      {(cls.minha == null || cls.minha > 3) && (
        <>
          <h3 className="lg-h2">Sua posição</h3>
          {cls.minha == null ? (
            <div className="lg-minha lg-minha--fora">
              <Avatar a={cls.eu} tam={44} />
              <span className="lg-minha__txt">
                <b>Você ainda não está no ranking</b>
                <span>Colete a primeira missão para entrar na corrida.</span>
              </span>
              <Botao t="p" onClick={aoVerMissoes}>
                Ver missões
              </Botao>
            </div>
          ) : (
            <div className="lg-minha">
              <b className="lg-minha__pos">{ord(cls.minha)}</b>
              <Avatar a={cls.eu} tam={44} />
              <span className="lg-minha__txt">
                <b>{c.usuario.nomeCompleto}</b>
                <span>
                  {c.usuario.escola} - {c.usuario.turma}
                </span>
              </span>
              <Estrelas n={`${num(cls.eu.estrelas)} estrelas`} claro />
              {cls.minha > qtd && (
                <button type="button" className="lg-minha__ir" onClick={() => carregar(Math.ceil(cls.minha! / 10) * 10)}>
                  Ver na lista
                </button>
              )}
            </div>
          )}
        </>
      )}

      <h3 className="lg-h2">Classificação geral</h3>
      <div className="lg-tabela" role="table" aria-label="Classificação geral">
        <div className="lg-tabela__cab" role="row">
          <span>Posição</span>
          <span>Nome</span>
          <span>Estrelas</span>
        </div>
        {linhas.map((a, i) => (
          <motion.div
            key={a.id}
            role="row"
            className={cx('lg-tabela__linha', a.voce && 'lg-tabela__eu', temMais && i >= linhas.length - 2 && `lg-tabela__linha--some${i - linhas.length + 3}`)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: (i % 10) * 0.03 }}
          >
            <span className="lg-tabela__pos">
              <span className="lg-tabela__marca">{a.pos === 1 ? <img src={arte(L('coroa-1'))} alt="" /> : a.pos === 2 ? <img src={arte(L('medalha-2'))} alt="" /> : a.pos === 3 ? <img src={arte(L('medalha-3'))} alt="" /> : null}</span>
              {ord(a.pos)}
            </span>
            <span className="lg-tabela__nome">
              <Avatar a={a} tam={36} />
              <span>
                <b>{a.voce ? `${c.usuario.nomeCompleto} (você)` : a.nome}</b>
                <small>
                  {a.escola} - {a.turma}
                </small>
              </span>
            </span>
            <Estrelas n={`${num(a.estrelas)} estrelas`} claro />
          </motion.div>
        ))}
      </div>
      <div className="lg-mais">
        {temMais ? (
          <Botao v="contorno" onClick={() => carregar()} carregando={carregando} ic={<RefreshCw />}>
            Carregar mais
          </Botao>
        ) : (
          <span className="sq-mini">Você chegou ao fim da lista · {num(cls.lista.length)} alunos</span>
        )}
      </div>
    </>
  )
}

/* ================================================================== modo demonstração (protótipo) */
function BotaoDemo({ aoAbrir }: { aoAbrir: () => void }) {
  return (
    <div className="lg-demo-bt">
      <button type="button" onClick={aoAbrir}>
        <SlidersHorizontal /> Simular estados (protótipo)
      </button>
    </div>
  )
}

function Demo({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  const { c, set, tela, aviso } = useSquad()
  const m = ligaDe(c)
  const avancar = () => {
    const prox = MISSOES.find((x) => m.missoes[x.id].feito < x.meta)
    if (!prox) return aviso('info', 'Todas as missões já foram concluídas')
    set((x) => mudarLiga(x, (mm) => (mm.missoes[prox.id].feito += 1)))
    aviso('ok', 'Missão avançou!', `${prox.titulo}: ${m.missoes[prox.id].feito + 1}/${prox.meta}`)
  }
  const semana = (s: 'inicial' | 'progresso' | 'pronto' | 'coletado') => {
    set((x) => aplicarSemana(x, s))
    onFechar()
  }
  return (
    <Modal aberto={aberto} onFechar={onFechar} rotulo="Simular estados da Liga" tam="l">
      <h2 className="sq-h2">Simular estados da Liga</h2>
      <p className="sq-sub">Controles do protótipo para testar a jornada sem precisar jogar as outras atividades.</p>
      <div className="lg-demo">
        <b className="sq-rotulo">Missões da semana</b>
        <div className="lg-demo__linha">
          <Botao t="p" onClick={avancar}>
            Avançar uma missão
          </Botao>
          <Botao t="p" v="neutro" onClick={() => semana('inicial')}>
            Semana zerada
          </Botao>
          <Botao t="p" v="neutro" onClick={() => semana('progresso')}>
            Em progresso
          </Botao>
          <Botao t="p" v="neutro" onClick={() => semana('pronto')}>
            Baú liberado
          </Botao>
          <Botao t="p" v="neutro" onClick={() => semana('coletado')}>
            Baú coletado
          </Botao>
        </div>
        <b className="sq-rotulo">Temporada</b>
        <div className="lg-demo__linha">
          <Botao
            t="p"
            v="roxo"
            onClick={() => {
              set((x) => {
                if (x.liga.estrelas === 0) aplicarSemana(x, 'progresso')
                mudarLiga(x, (mm) => {
                  mm.fase = 'apuracao'
                  mm.finalColetada = false
                })
              })
              onFechar()
              tela('fim')
            }}
          >
            Encerrar temporada
          </Botao>
          <Botao
            t="p"
            v="neutro"
            onClick={() => {
              onFechar()
              tela('onboarding-1')
            }}
          >
            Ver onboarding
          </Botao>
          <label className="lg-demo__alt">
            <Alterna on={m.temporada === 'halloween'} onChange={(v) => set((x) => mudarLiga(x, (mm) => (mm.temporada = v ? 'halloween' : 'padrao')))} rotulo="Temporada de Halloween" />
            Temporada de Halloween
          </label>
        </div>
        <b className="sq-rotulo">Nação do explorador</b>
        <Segmento<Nacao>
          itens={(Object.keys(NACOES) as Nacao[]).map((n) => ({ id: n, rot: NACOES[n].nome }))}
          valor={c.usuario.nacao}
          onChange={(n) => set((x) => (x.usuario.nacao = n))}
        />
        <b className="sq-rotulo">Ranking</b>
        <div className="lg-demo__linha">
          <label className="lg-demo__alt">
            <Alterna on={m.rankingVazio} onChange={(v) => set((x) => mudarLiga(x, (mm) => (mm.rankingVazio = v)))} rotulo="Início de temporada" />
            Início de temporada (ninguém pontuou)
          </label>
          <label className="lg-demo__alt">
            <Alterna on={m.lider} onChange={(v) => set((x) => mudarLiga(x, (mm) => (mm.lider = v)))} rotulo="Cenário de liderança" />
            Cenário em que você pode liderar
          </label>
        </div>
        <Botao
          t="p"
          v="fantasma"
          ic={<RotateCcw />}
          onClick={() => {
            set((x) => {
              x.mods.liga = JSON.parse(JSON.stringify(LIGA_INICIAL))
              x.liga.estrelas = 0
              x.liga.resgatada = false
              x.liga.ativa = true
            })
            onFechar()
            tela('onboarding-1')
          }}
        >
          Recomeçar a Liga do zero
        </Botao>
      </div>
    </Modal>
  )
}

export type { MissaoId }
