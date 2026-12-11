// Telas do Desafio Adaptativo: Home da atividade (4 estados), modal de entrada do nível, missão com stepper,
// quiz da rodada (com contador de recursos), resultado do ciclo e Missão concluída.
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Info, PartyPopper, SquareArrowOutUpRight, Trophy, ZoomIn } from 'lucide-react'
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Alterna, Botao, Confete, Modal, arte, cx, useConfete } from '../../nucleo/ui'
import { Quiz } from '../../quiz'
import { sortear } from '../../quiz/banco'
import type { Questao, TipoQuestao } from '../../quiz/tipos'
import { FolhaBaixo, Hexagono } from '../treinos/comum'
import { ATIVIDADE, NIVEIS, RESULTADOS, RODADAS, TOPICOS, type Nivel } from './dados'
import { alunoVoce, pctResultado, porRodada, posicao, registrarRodada, type EstadoDesafio } from './estado'

type Set = (f: (v: EstadoDesafio) => void) => void

/* ------------------------------------------------------------------ moldura com rodapé fixo */
export function Pagina({ children, pe, className }: { children: ReactNode; pe?: ReactNode; className?: string }) {
  return (
    <div className={cx('da-pg', className)}>
      <div className="da-pg__corpo">{children}</div>
      {pe && <footer className="da-pe">{pe}</footer>}
    </div>
  )
}

const Voltar = ({ onClick }: { onClick: () => void }) => (
  <Botao v="contorno" ic={<ArrowLeft />} onClick={onClick}>
    Voltar
  </Botao>
)

/* ------------------------------------------------------------------ card do professor */
function CardProfessor({ aoTopicos, semTopicos }: { aoTopicos?: () => void; semTopicos?: boolean }) {
  const [zoom, setZoom] = useState(false)
  return (
    <section className="da-prof" aria-label="Mensagem do professor">
      <div className="da-prof__topo">
        <div className="da-prof__msg">
          <p className="da-prof__quem">
            <span className="da-prof__av" aria-hidden>
              {ATIVIDADE.iniciais}
            </span>
            <b>Professor(a): {ATIVIDADE.professor}</b>
          </p>
          {ATIVIDADE.mensagem.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
        <div className="da-prof__img">
          <img src={arte(ATIVIDADE.imagem)} alt="Pirâmides de Gizé no deserto" />
          <button type="button" className="da-prof__zoom" aria-label="Ampliar imagem" onClick={() => setZoom(true)}>
            <ZoomIn />
          </button>
        </div>
      </div>
      <div className="da-prof__rodape">
        <div className="da-prof__disc">
          <small>Disciplina(s):</small>
          <span className="da-prof__hexs">
            {TOPICOS.slice(0, 3).map((t) => (
              <span key={t.disciplina} title={t.disciplina}>
                <Hexagono cor={t.cor} img={t.arte} tam={30} />
              </span>
            ))}
            <span className="da-prof__mais" title={TOPICOS.slice(3).map((t) => t.disciplina).join(', ')}>
              +{TOPICOS.length - 3}
            </span>
          </span>
        </div>
        <div className="da-prof__datas">
          <small>Começa: {ATIVIDADE.comeca}</small>
          <small>Termina: {ATIVIDADE.termina}</small>
        </div>
      </div>
      {!semTopicos && (
        <button type="button" className="da-link" onClick={aoTopicos}>
          <SquareArrowOutUpRight /> Mostrar tópicos avaliados
        </button>
      )}
      <Modal aberto={zoom} onFechar={() => setZoom(false)} tam="l" rotulo="Imagem ampliada">
        <img className="da-zoom" src={arte(ATIVIDADE.imagem)} alt="Pirâmides de Gizé no deserto" />
      </Modal>
    </section>
  )
}

/* ------------------------------------------------------------------ drawers */
export function FolhaTopicos({ aberta, onFechar }: { aberta: boolean; onFechar: () => void }) {
  return (
    <FolhaBaixo aberta={aberta} onFechar={onFechar} rotulo="Tópicos avaliados">
      <div className="da-folha">
        <h2>Tópicos avaliados</h2>
        <p>Estes são os tópicos que serão avaliados</p>
        <ul className="da-topicos">
          {TOPICOS.map((t) => (
            <li key={t.disciplina}>
              <Hexagono cor={t.cor} img={t.arte} tam={44} />
              <span>
                <b>{t.disciplina}</b>
                <small>{t.topico}</small>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </FolhaBaixo>
  )
}

export function FolhaDetalhes({ aberta, onFechar }: { aberta: boolean; onFechar: () => void }) {
  const [topicos, setTopicos] = useState(false)
  return (
    <>
      <FolhaBaixo aberta={aberta && !topicos} onFechar={onFechar} rotulo="Detalhes da atividade">
        <div className="da-folha">
          <h2>Detalhes da atividade</h2>
          <p>Finalizado em {ATIVIDADE.finalizada}.</p>
          <CardProfessor aoTopicos={() => setTopicos(true)} />
        </div>
      </FolhaBaixo>
      <FolhaTopicos aberta={aberta && topicos} onFechar={() => setTopicos(false)} />
    </>
  )
}

/* ------------------------------------------------------------------ Home da atividade */
export function Home({ e, set, folha: folhaInicial }: { e: EstadoDesafio; set: Set; folha?: 'topicos' | 'detalhes' }) {
  const { c, tela, voltar, podeVoltar, ir } = useSquad()
  const [folha, setFolha] = useState<'topicos' | 'detalhes' | null>(null)
  // abre depois da montagem (o portal precisa da raiz .sq)
  useEffect(() => {
    if (folhaInicial) setFolha(folhaInicial)
  }, [folhaInicial])
  const voce = alunoVoce(e, c.usuario.nomeCompleto, c.usuario.avatar)
  const pos = posicao(voce)
  const [confete, soltar] = useConfete(3600)
  const top1 = e.status === 'concluido' && pos === 1
  useEffect(() => {
    if (top1) soltar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [top1])
  const sair = () => (podeVoltar ? voltar() : ir('escolas'))
  const comecar = () => {
    set((v) => {
      v.status = 'andamento'
      v.nivel = 'I'
      v.rodadas = []
      v.respondidas = 0
      v.inicio = Date.now()
      v.resultado = undefined
      v.voce = undefined
    })
    tela('intro')
  }
  const concluido = e.status === 'concluido'

  let pe: ReactNode = <Voltar onClick={sair} />
  if (e.status === 'nao-iniciado')
    pe = (
      <>
        <Voltar onClick={sair} />
        <Botao icFim={<ArrowRight />} onClick={comecar}>
          Começar
        </Botao>
      </>
    )
  else if (e.status === 'andamento')
    pe = (
      <>
        <Voltar onClick={sair} />
        <Botao icFim={<ArrowRight />} onClick={() => tela('missao')}>
          Continuar desafio
        </Botao>
      </>
    )
  else if (concluido)
    pe = (
      <>
        <Voltar onClick={sair} />
        <Botao icFim={<Trophy />} onClick={() => tela('ranking')}>
          Ver ranking
        </Botao>
      </>
    )

  return (
    <Pagina pe={pe}>
      <header className="da-faixa">
        <i className="da-faixa__bolha da-faixa__bolha--a" aria-hidden />
        <i className="da-faixa__bolha da-faixa__bolha--b" aria-hidden />
        <motion.img src={arte('home/atividade-desafio')} alt="" className="da-faixa__arte" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} />
        <span className="da-tag">Desafio adaptativo</span>
        <h1 className="da-faixa__tit">{ATIVIDADE.titulo}</h1>
        {concluido && <p className="da-faixa__sub">Finalizada em {ATIVIDADE.finalizada}.</p>}
        {e.status === 'encerrado' && <p className="da-faixa__sub">Esse desafio expirou em {ATIVIDADE.finalizada}.</p>}
        {concluido && (
          <button type="button" className="da-chip" onClick={() => setFolha('detalhes')}>
            Detalhes da atividade <Info />
          </button>
        )}
      </header>

      <div className="da-home">
        {!concluido && <CardProfessor aoTopicos={() => setFolha('topicos')} />}

        {e.status === 'encerrado' ? (
          <p className="da-alerta" role="status">
            <Info /> Você não respondeu a esta atividade antes do prazo final.
          </p>
        ) : (
          <section className="da-banner" style={{ backgroundImage: `url(${arte('batalhas/fundo-espaco-ranking')})` }}>
            <img className="da-banner__heroi" src={arte('batalhas/personagem-natuur')} alt="" />
            <div className="da-banner__lado">
              {e.status === 'nao-iniciado' ? (
                <div className="da-banner__caixa">
                  <strong className="da-banner__grande">Novo desafio disponível!</strong>
                  <small>Comece agora e saia na frente</small>
                </div>
              ) : (
                <div className="da-banner__caixa">
                  <small className="da-banner__rot">
                    <Trophy /> Ranking do desafio
                  </small>
                  <span className="da-banner__linha">{concluido ? 'Você ficou na posição' : 'Sua posição é'}</span>
                  <strong className="da-banner__pos">#{pos}</strong>
                </div>
              )}
              {e.status === 'andamento' && (
                <Botao cheio icFim={<ArrowRight />} onClick={() => tela('ranking')}>
                  Ver ranking
                </Botao>
              )}
            </div>
          </section>
        )}
        {top1 && (
          <button type="button" className="da-comemorar" onClick={soltar}>
            <PartyPopper /> Comemorar
          </button>
        )}
      </div>
      <Confete ativo={confete} n={90} />
      <FolhaTopicos aberta={folha === 'topicos'} onFechar={() => setFolha(null)} />
      <FolhaDetalhes aberta={folha === 'detalhes'} onFechar={() => setFolha(null)} />
    </Pagina>
  )
}

/* ------------------------------------------------------------------ modal de entrada do nível */
export function Intro({ nivel }: { nivel: Nivel }) {
  const { tela } = useSquad()
  const n = NIVEIS[nivel]
  const [aberto, setAberto] = useState(false)
  useEffect(() => setAberto(true), [])
  return (
    <div className="da-cena" style={{ '--fundo-cena': `url(${arte(n.fundo)})` } as CSSProperties}>
      <Modal aberto={aberto} semFechar centro rotulo={n.intro.titulo}>
        <div className="da-modal">
          <motion.img src={arte(n.nave)} alt="" className="da-modal__nave" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.15, type: 'spring' }} />
          <h2>{n.intro.titulo}</h2>
          <p>{n.intro.texto}</p>
          <p className="da-modal__meta">
            {n.metaTexto[0]}
            <b>{n.meta}%</b>
            {n.metaTexto[1]}
          </p>
          <Botao cheio autoFocus onClick={() => tela('missao')}>
            Continuar
          </Botao>
        </div>
      </Modal>
    </div>
  )
}

/* ------------------------------------------------------------------ missão (stepper de rodadas) */
export function Missao({ e, set }: { e: EstadoDesafio; set: Set }) {
  const { tela, aviso } = useSquad()
  const n = NIVEIS[e.nivel]
  const atual = Math.min(e.rodadas.length + 1, RODADAS)
  const q = porRodada(e)
  const simular = (tipo: 'certo' | 'metade' | 'errado') => {
    const acertos = tipo === 'certo' ? q : tipo === 'errado' ? 0 : Math.ceil(q / 2)
    // o setState do núcleo é assíncrono: decide pelo estado atual se esta é a 5ª rodada
    const fim = e.rodadas.length + 1 >= RODADAS
    set((v) => {
      registrarRodada(v, acertos, q)
    })
    if (fim) tela('resultado')
    else aviso('info', `Rodada ${atual} simulada`, `${acertos} de ${q} acertos`)
  }
  return (
    <Pagina
      pe={
        <>
          <Voltar onClick={() => tela('home')} />
          <Botao icFim={<ArrowRight />} onClick={() => tela('quiz')}>
            {atual > 1 ? 'Próxima rodada' : 'Continuar'}
          </Botao>
        </>
      }
    >
      <div className="da-topo" style={{ backgroundImage: `url(${arte(n.fundo)})` }} role="img" aria-label={n.cenario} />
      <div className="da-missao">
        <span className="da-tag">Sua missão</span>
        <h1>Complete 5 rodadas de desafios</h1>
        <p className="da-missao__linha">{n.missao}</p>

        <ol className="da-passos" aria-label={`Rodada ${atual} de ${RODADAS}`}>
          {Array.from({ length: RODADAS }, (_, i) => {
            const feito = i < e.rodadas.length
            const ativo = i === atual - 1 && !feito
            return (
              <li key={i} className={cx('da-passo', feito && 'is-feito', ativo && 'is-atual')} aria-current={ativo ? 'step' : undefined}>
                {ativo && <span className="da-passo__dica">Rodada {i + 1}</span>}
                <span className="da-passo__bola">{feito ? <Check /> : i + 1}</span>
              </li>
            )
          })}
        </ol>

        <h2 className="da-sep">
          <span>Como funciona?</span>
        </h2>
        <div className="da-como">
          <div className="da-como__card">
            <img src={arte('batalhas/icone-questoes')} alt="" />
            <b>{q} questões</b>
            <small>Responda todas para concluir a rodada.</small>
          </div>
          <div className="da-como__card da-como__card--nivel" style={{ background: n.cor, borderColor: n.corBorda, boxShadow: `0 4px 0 ${n.corBorda}` }}>
            <img src={arte(n.item)} alt="" />
            <b>{n.comoTitulo}</b>
            <small>{n.comoTexto}</small>
          </div>
        </div>

        <details className="da-proto">
          <summary>Atalhos de protótipo</summary>
          <div className="da-proto__corpo">
            <Alterna
              on={e.curto}
              onChange={(on) =>
                set((v) => {
                  v.curto = on
                })
              }
              rotulo="Ciclo encurtado (rodadas de 3 questões)"
            />
            <span className="da-proto__rot">Simular a rodada {atual} sem jogar:</span>
            <span className="da-proto__bts">
              <Botao t="p" v="contorno" onClick={() => simular('certo')}>
                Tudo certo
              </Botao>
              <Botao t="p" v="contorno" onClick={() => simular('metade')}>
                Metade
              </Botao>
              <Botao t="p" v="contorno" onClick={() => simular('errado')}>
                Tudo errado
              </Botao>
            </span>
            <small>Nível atual: {n.interno} ({n.nome}) · meta {n.meta}%</small>
          </div>
        </details>
      </div>
    </Pagina>
  )
}

/* ------------------------------------------------------------------ quiz da rodada */
const TIPOS_DESAFIO: TipoQuestao[] = ['multipla', 'verdadeiro-falso', 'relacione', 'ordenar', 'classificar']

function questoesRodada(n: number): Questao[] {
  // um pouco de cada disciplina da atividade, intercaladas (Matemática, História, Ciências, Geografia, Português…)
  const listas = TOPICOS.map((t) => sortear(t.banco, Math.ceil(n / TOPICOS.length) + 1, TIPOS_DESAFIO))
  const vistos = new Set<string>()
  const r: Questao[] = []
  for (let i = 0; r.length < n && i < 20; i++)
    for (const l of listas) {
      const q = l[i]
      if (q && r.length < n && !vistos.has(q.id)) {
        vistos.add(q.id)
        r.push(q)
      }
    }
  return r
}

export function QuizRodada({ e, set, previa }: { e: EstadoDesafio; set: Set; previa?: ('certa' | 'errada' | 'parcial')[] }) {
  const { tela } = useSquad()
  const n = NIVEIS[e.nivel]
  const q = porRodada(e)
  const [questoes] = useState(() => questoesRodada(q))
  const rodada = Math.min(e.rodadas.length + 1, RODADAS)
  const ultima = rodada === RODADAS
  return (
    <Quiz
      questoes={questoes}
      titulo={`Desafio · ${ATIVIDADE.titulo}`}
      etiqueta={n.cenario}
      topico={ATIVIDADE.topicoQuiz}
      rotuloFinal={ultima ? 'Ver resultado' : 'Continuar desafio'}
      demo
      previa={previa}
      subcabecalho={(st) => (
        <div className="da-sub">
          <span className="da-sub__cen">
            <b>{n.cenario}</b>
            <small>
              Rodada {rodada} de {RODADAS}
            </small>
          </span>
          <span className="da-sub__rec" title={`${n.recurso} coletad${n.recurso === 'Cristais' ? 'os' : 'as'}`} tabIndex={0}>
            <motion.img key={st.acertos} src={arte(n.item)} alt="" initial={{ scale: 0.6 }} animate={{ scale: [1.35, 1] }} transition={{ duration: 0.35 }} />
            <b aria-live="polite">
              {st.acertos} {n.recurso}
            </b>
            <span className="da-sub__dica" role="tooltip">
              {n.recurso} {n.recurso === 'Cristais' ? 'coletados' : 'coletadas'}
            </span>
          </span>
        </div>
      )}
      aoSair={() => tela('missao')}
      aoTerminar={(r) => {
        if (previa) return tela('missao')
        const fim = e.rodadas.length + 1 >= RODADAS
        set((v) => {
          registrarRodada(v, Math.round(r.acertos), r.total)
        })
        tela(fim ? 'resultado' : 'missao')
      }}
    />
  )
}

/* ------------------------------------------------------------------ resultado do ciclo */
export function Resultado({ e }: { e: EstadoDesafio }) {
  const { tela } = useSquad()
  const r = e.resultado
  if (!r) return <Missao e={e} set={() => {}} />
  const n = NIVEIS[r.nivel]
  const info = RESULTADOS[`${r.nivel}-${r.desfecho}`]
  const total = RODADAS * r.porRodada
  const soma = r.rodadas.reduce((a, b) => a + b, 0)
  const pct = pctResultado(r)
  const cor = r.desfecho === 'sobe' || r.desfecho === 'completo' ? 'verde' : r.desfecho === 'desce' || pct < 25 ? 'vermelho' : 'amarelo'
  const seguir = () => {
    if (r.desfecho === 'completo') tela('concluida')
    else if (r.destino !== r.nivel) tela('intro')
    else tela('missao')
  }
  return (
    <Pagina
      pe={
        <>
          <Voltar onClick={() => tela('home')} />
          <Botao icFim={<ArrowRight />} onClick={seguir}>
            {info.botao}
          </Botao>
        </>
      }
    >
      <div className="da-topo da-topo--res" style={{ backgroundImage: `url(${arte(info.fundo)})` }} role="img" aria-label="Próximo cenário" />
      <div className="da-res">
        <motion.img className="da-res__nave" src={arte(info.nave)} alt="" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', damping: 14 }} />
        <h1>{info.titulo}</h1>
        <p>{info.texto}</p>
        <h2 className="da-sep">
          <span>
            {soma} de {total} {n.recursoColetado}
          </span>
        </h2>
        <div className={cx('da-barra', `da-barra--${cor}`)} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${pct}% · meta ${n.meta}%`}>
          <motion.i initial={{ width: 0 }} animate={{ width: `${Math.max(pct, 6)}%` }} transition={{ duration: 0.9, ease: 'easeOut' }}>
            <b>{pct}%</b>
          </motion.i>
          <span className="da-barra__meta" style={{ left: `${n.meta}%` }} title={`Meta: ${n.meta}%`} />
        </div>
        <ul className="da-rodadas">
          {r.rodadas.map((a, i) => (
            <li key={i}>
              <b>Rodada {i + 1}</b>
              <span className="da-rodadas__ics" aria-label={`${a} ${n.recurso.toLowerCase()}`}>
                {Array.from({ length: a }, (_, k) => (
                  <motion.img key={k} src={arte(n.item)} alt="" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + i * 0.08 + k * 0.03 }} />
                ))}
              </span>
              <small>
                {a}/{r.porRodada}
              </small>
            </li>
          ))}
        </ul>
      </div>
    </Pagina>
  )
}

/* ------------------------------------------------------------------ missão concluída */
export function Concluida() {
  const { tela } = useSquad()
  const [aberto, setAberto] = useState(false)
  useEffect(() => setAberto(true), [])
  return (
    <div className="da-cena" style={{ '--fundo-cena': `url(${arte('desafio-adaptativo/fundo-buraco-negro')})` } as CSSProperties}>
      <Modal aberto={aberto} semFechar centro rotulo="Missão concluída">
        <div className="da-modal">
          <motion.img src={arte('desafio-adaptativo/nave-em-voo')} alt="" className="da-modal__nave" animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2.4 }} />
          <h2>Missão concluída!</h2>
          <p>Sua jornada foi um sucesso e a nave já está a caminho de casa.</p>
          <Botao cheio autoFocus onClick={() => tela('home')}>
            Finalizar
          </Botao>
        </div>
      </Modal>
    </div>
  )
}
