// Módulo Campeonato · Squad (Figma P9CvZVoR2bzVQWPvOXJSAy): atividade do professor em Escolas.
// Página do campeonato → "Quero batalhar" → oponente → Preparando (disciplina fixa) → quiz → resultado → ranking próprio.
// Reaproveita as peças da Batalha Vs. (../batalhas). Atalhos: #/p/squad?screen=campeonato.<id> (ver TELAS).
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CircleAlert, ExternalLink, Info, List, Trophy, ZoomIn } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Botao, Confete, Modal, Vazio, arte, cx, useConfete } from '../../nucleo/ui'
import { BannerNacao, Folha, Hex, LinhaAndamento, Rodape, Topo, VidroPosicao, useEu } from '../batalhas/comum'
import { COLEGA, DISC, colega, faltam, personagem, type Andamento } from '../batalhas/dados'
import { partidaDe, partidaDemo, useArena, useResolverPendentes, type Partida, type Res } from '../batalhas/estado'
import { EscolherOponente } from '../batalhas/oponente'
import { Preparando, QuizBatalha, Resultado, RevisarQuestao } from '../batalhas/partida'
import { Incentivo, NotaRanking, Podio, RankingVazio, RegrasPontuacao, SuaPosicao, Tabela, type Linha } from '../batalhas/ranking'
import { TelaAndamento, TelaHistorico } from '../batalhas/telas'
import { ARENA_CAMP, CAMPEONATOS, MINHAS_VITORIAS_CAMP, RANKING_CAMP, discDeNome, type Campeonato, type StatusCamp } from './dados'
import './campeonato.css'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'pagina', rot: 'Campeonato · com batalhas em andamento' },
  { id: 'vazio', rot: 'Campeonato · sem batalhas (empty state)' },
  { id: 'topicos', rot: 'Campeonato · Tópicos avaliados' },
  { id: 'agendado', rot: 'Campeonato · ainda não começou (proposta)' },
  { id: 'andamento', rot: 'Batalhas em andamento' },
  { id: 'historico', rot: 'Histórico de batalhas do campeonato' },
  { id: 'oponente', rot: 'Escolher oponente (cards)' },
  { id: 'oponente-selecionado', rot: 'Escolher oponente · selecionado' },
  { id: 'oponente-lista', rot: 'Escolher oponente (lista)' },
  { id: 'oponente-vazio', rot: 'Escolher oponente · busca vazia' },
  { id: 'oponente-nacao', rot: 'Escolher oponente · De qual nação?' },
  { id: 'oponente-filtro', rot: 'Escolher oponente · filtro por nação' },
  { id: 'preparando', rot: 'Preparando batalha (estádio)' },
  { id: 'pronta', rot: 'Preparando · disciplina do campeonato revelada' },
  { id: 'quiz', rot: 'Quiz da batalha' },
  { id: 'quiz-sair', rot: 'Quiz · Sair da batalha?' },
  { id: 'venceu', rot: 'Resultado · Venceu' },
  { id: 'perdeu', rot: 'Resultado · Perdeu' },
  { id: 'empate', rot: 'Resultado · Empate' },
  { id: 'aguardando', rot: 'Resultado · Aguardando oponente (resolve sozinho)' },
  { id: 'regras', rot: 'Resultado · Como funciona a Batalha VS' },
  { id: 'revanche', rot: 'Resultado · Pronto para tentar de novo?' },
  { id: 'revisar', rot: 'Resultado · Revise suas questões' },
  { id: 'ranking', rot: 'Ranking do Campeonato' },
  { id: 'ranking-1o', rot: 'Ranking · Você em 1º' },
  { id: 'ranking-2o', rot: 'Ranking · Você em 2º' },
  { id: 'ranking-vazio', rot: 'Ranking · vazio' },
  { id: 'concluido-1o', rot: 'Concluído · 1º lugar (com confete)' },
  { id: 'concluido-top10', rot: 'Concluído · Top 10' },
  { id: 'concluido-fora', rot: 'Concluído · fora do Top 10' },
  { id: 'encerrado', rot: 'Encerrado · não participou' },
  { id: 'detalhes', rot: 'Encerrado · Detalhes da atividade' },
  { id: 'detalhes-topicos', rot: 'Detalhes · Tópicos avaliados' },
]

const iniciais = (n: string) =>
  n
    .split(' ')
    .filter((p) => p.length > 2)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()

/** campeonato pedido (id vindo de Escolas), com os dados da atividade do núcleo quando houver */
function useCampeonato(id: unknown, forcar?: { status?: StatusCamp; posFinal?: number }): Campeonato {
  const { c } = useSquad()
  return useMemo(() => {
    const atv = c.atividades.find((a) => a.id === id && a.tipo === 'campeonato')
    // atalho sem id: escolhe um campeonato coerente com o estado pedido
    const padrao = forcar?.status === 'concluido' ? 'f9' : forcar?.status === 'encerrado' ? 'sistema-solar' : 'a5'
    let base = CAMPEONATOS.find((x) => x.id === (id ?? padrao))
    if (!base && atv) {
      // campeonato de Escolas sem dados próprios: monta a partir da atividade
      const disc = discDeNome(atv.disciplina) ?? 'historia'
      const fim = atv.status === 'concluida' || atv.status === 'expirada'
      base = { ...CAMPEONATOS[fim ? 1 : 0], id: atv.id, disc, questoes: disc === 'historia' ? CAMPEONATOS[0].questoes : undefined, topicos: [atv.titulo], status: atv.status === 'expirada' ? 'encerrado' : fim ? 'concluido' : 'andamento', posFinal: fim ? 4 : undefined }
    }
    base = base ?? CAMPEONATOS[0]
    const daAtividade = atv ? { titulo: atv.titulo, professor: atv.professor ?? base.professor } : {}
    return { ...base, ...daAtividade, ...forcar }
  }, [c.atividades, id, forcar])
}

export default function Modulo() {
  const { rota, tela, ir, voltar, podeVoltar } = useSquad()
  const arena = useArena('campeonato', ARENA_CAMP)
  const { a } = arena
  const p = useMemo(() => rota.p ?? {}, [rota.p])
  const t = rota.tela ?? 'pagina'
  const forcar = useMemo<{ status?: StatusCamp; posFinal?: number } | undefined>(() => {
    if (t === 'concluido-1o') return { status: 'concluido', posFinal: 1 }
    if (t === 'concluido-top10') return { status: 'concluido', posFinal: 10 }
    if (t === 'concluido-fora') return { status: 'concluido', posFinal: 11 }
    if (t === 'encerrado' || t.startsWith('detalhes')) return { status: 'encerrado' }
    if (t === 'agendado') return { status: 'agendado' }
    return undefined
  }, [t])
  const camp = useCampeonato(p.id, forcar)
  const cid = { id: camp.id }
  useResolverPendentes(arena, !['resultado', 'quiz', 'aguardando'].includes(t))

  const aceitar = useCallback(
    (i: Andamento) => {
      if (i.partida && a.partidas[i.partida] && a.partidas[i.partida].respostas.length < 5) return tela('quiz', { ...cid, pid: i.partida })
      tela('preparando', { ...cid, op: i.op, andamento: i.id, conhecido: i.opAcertos })
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [a.partidas, tela, camp.id],
  )
  const sairDoCampeonato = () => (podeVoltar && t === 'pagina' ? voltar() : ir('escolas'))
  const paginaCamp = () => tela('pagina', cid)

  switch (t) {
    case 'andamento':
      return <TelaAndamento a={a} aceitar={aceitar} voltar={paginaCamp} rotVoltar="Voltar para Campeonato" vazioCampeonato />
    case 'historico':
      return <TelaHistorico lista={a.historico} titulo="Histórico de Batalhas Vs." voltar={paginaCamp} rotVoltar="Voltar para Campeonato" aoAbrir={(r) => tela('resultado', { ...cid, reg: r.id })} />
    case 'oponente':
    case 'oponente-selecionado':
    case 'oponente-lista':
    case 'oponente-vazio':
    case 'oponente-nacao':
    case 'oponente-filtro':
      return (
        <div className="sq-pagina bt-pg">
          <EscolherOponente
            key={t}
            rotGrade="Cards"
            cabecalho={
              <div className="cp-op-cab">
                <h1>Escolha seu oponente</h1>
                <p>Selecione um oponente para batalhar e somar pontos no campeonato.</p>
              </div>
            }
            inicial={{
              vista: t === 'oponente-lista' ? 'lista' : 'grade',
              sel: t === 'oponente-selecionado' ? 'ana-oliveira' : undefined,
              busca: t === 'oponente-vazio' ? 'Zé Ninguém' : undefined,
              folhaNacao: t === 'oponente-nacao',
              nacao: t === 'oponente-filtro' ? 'astra' : undefined,
            }}
            aoVoltar={paginaCamp}
            aoContinuar={(op) => tela('preparando', { ...cid, op })}
          />
        </div>
      )
    case 'preparando':
    case 'pronta':
      return (
        <div className="sq-pagina bt-pg">
          <Preparando
            key={t + JSON.stringify(p)}
            cenario="estadio"
            op={(p.op as string) ?? 'bruno-tamburro'}
            disc={camp.disc}
            pronta={t === 'pronta'}
            aoVoltar={() => (p.andamento ? paginaCamp() : tela('oponente', cid))}
            aoIniciar={(op, disc) => {
              const nova = arena.criar({ modo: 'campeonato', op, disc, andamento: p.andamento as string | undefined, delesConhecido: typeof p.conhecido === 'number' ? p.conhecido : undefined, proprias: camp.questoes })
              tela('quiz', { ...cid, pid: nova.id })
            }}
          />
        </div>
      )
    case 'quiz':
    case 'quiz-sair':
      return <QuizCamp key={t + String(p.pid)} t={t} p={p} camp={camp} arena={arena} />
    case 'resultado':
    case 'venceu':
    case 'perdeu':
    case 'empate':
    case 'aguardando':
    case 'regras':
    case 'revanche':
    case 'revisar': {
      const resAtalho: Record<string, Res> = { venceu: 'venceu', perdeu: 'perdeu', empate: 'empate', aguardando: 'aguardando', regras: 'venceu', revanche: 'perdeu', revisar: 'venceu' }
      const pp = t === 'resultado' ? p : { res: resAtalho[t], modo: 'campeonato', disc: camp.disc, op: t === 'aguardando' ? 'lucas-rufino' : 'bruno-tamburro' }
      const partida = partidaDe(a, pp, 'campeonato', { questoes: camp.questoes, disc: camp.disc })
      return (
        <Resultado
          key={t + partida.id}
          partida={partida}
          cenario="estadio"
          rotVoltar="Voltar para campeonato"
          modalInicial={t === 'regras' ? 'regras' : t === 'revanche' ? 'revanche' : t === 'revisar' ? 'revisar' : undefined}
          aoVoltar={paginaCamp}
          aoRevanche={() => tela('preparando', { ...cid, op: partida.op })}
          aoRevisar={(i) => tela('revisar-questao', { ...pp, ...cid, pid: partida.id, i })}
          aoResolver={arena.resolver}
        />
      )
    }
    case 'revisar-questao': {
      const partida = partidaDe(a, p, 'campeonato', { questoes: camp.questoes, disc: camp.disc })
      return <RevisarQuestao partida={partida} i={typeof p.i === 'number' ? p.i : 0} aoVoltar={voltar} />
    }
    case 'ranking':
    case 'ranking-1o':
    case 'ranking-2o':
    case 'ranking-vazio':
      return <TelaRankingCamp key={t} camp={camp} vitorias={t === 'ranking-1o' ? 12 : t === 'ranking-2o' ? 9 : camp.status === 'concluido' ? undefined : MINHAS_VITORIAS_CAMP + (a.vitoriasCamp ?? 0)} vazio={t === 'ranking-vazio'} voltar={paginaCamp} batalhar={() => tela('oponente', cid)} />
    default:
      return <TelaPagina key={t + camp.id} t={t} camp={camp} arena={arena} aceitar={aceitar} sair={sairDoCampeonato} />
  }
}

/* ------------------------------------------------------------------ quiz */
function QuizCamp({ t, p, camp, arena }: { t: string; p: Record<string, unknown>; camp: Campeonato; arena: ReturnType<typeof useArena> }) {
  const { tela, aviso } = useSquad()
  const partida = useMemo<Partida>(() => {
    if (typeof p.pid === 'string' && arena.a.partidas[p.pid]) return arena.a.partidas[p.pid]
    const base = partidaDemo({ modo: 'campeonato', res: 'aguardando', op: 'bruno-tamburro', disc: camp.disc, questoes: camp.questoes, id: 'demo-camp-quiz' })
    return { ...base, respostas: [], meus: 0, tempo: 0, premiado: false, resolveEm: undefined, id: `camp-${Date.now().toString(36)}` }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <QuizBatalha
      partida={partida}
      modoOp={partida.delesConhecido !== undefined ? 'jogou' : 'depois'}
      sairAberto={t === 'quiz-sair'}
      sairTexto="Suas respostas ficam salvas. Só o progresso desta questão será perdido se você sair agora."
      aoSair={(respostas, tempo) => {
        if (respostas.length > 0) {
          arena.pausar(partida, respostas, tempo)
          aviso('info', 'Batalha salva', 'Continue quando quiser em "Em andamento".')
        }
        tela('pagina', { id: camp.id })
      }}
      aoTerminar={(respostas, tempo) => {
        const fim = arena.concluir(partida, respostas, tempo)
        tela('resultado', { id: camp.id, pid: fim.id, modo: 'campeonato' })
      }}
    />
  )
}

/* ------------------------------------------------------------------ peças da página */
function CabCampeonato({ camp, sub, detalhes }: { camp: Campeonato; sub?: ReactNode; detalhes?: () => void }) {
  return (
    <header className="cp-cab" style={{ backgroundImage: `url(${arte('campeonato/fundo-cabecalho-campeonato')})` }}>
      <motion.img className="cp-cab__trofeu" src={arte('campeonato/trofeu-campeonato')} alt="" initial={{ y: -20, scale: 0.7, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 12 }} />
      <span className="cp-tag">Campeonato</span>
      <h1 className="cp-cab__tit">{camp.titulo}</h1>
      {sub && <p className="cp-cab__sub">{sub}</p>}
      {detalhes && (
        <button type="button" className="cp-chip-det" onClick={detalhes}>
          Detalhes da atividade <Info />
        </button>
      )}
    </header>
  )
}

function CartaoProfessor({ camp, aoTopicos, semBorda }: { camp: Campeonato; aoTopicos: () => void; semBorda?: boolean }) {
  const [zoom, setZoom] = useState(false)
  return (
    <section className={cx('cp-prof', !semBorda && 'sq-card')}>
      <div className="cp-prof__topo">
        <div className="cp-prof__msg">
          <p className="cp-prof__quem">
            <span className="cp-prof__ini">{iniciais(camp.professor)}</span>
            <b>Professor(a): {camp.professor}</b>
          </p>
          {camp.mensagem.map((m, i) => (
            <p key={i}>{m}</p>
          ))}
        </div>
        {camp.imagem && (
          <div className="cp-prof__img">
            <img src={arte(camp.imagem)} alt="Imagem enviada pelo professor" />
            <button type="button" aria-label="Ampliar imagem" onClick={() => setZoom(true)}>
              <ZoomIn />
            </button>
          </div>
        )}
      </div>
      <div className="cp-prof__info">
        <span className="cp-prof__disc">
          Disciplina(s): <Hex disc={camp.disc} t={36} /> <b>{DISC[camp.disc].nome}</b>
        </span>
        <span className="cp-prof__datas">
          Começa: {camp.comeca}
          <br />
          Termina: {camp.termina}
        </span>
      </div>
      <button type="button" className="cp-link" onClick={aoTopicos}>
        <ExternalLink /> Mostrar tópicos avaliados
      </button>
      <Modal aberto={zoom} onFechar={() => setZoom(false)} tam="xl" rotulo="Imagem ampliada">
        {camp.imagem && <img src={arte(camp.imagem)} alt="" style={{ width: '100%', borderRadius: 12 }} />}
      </Modal>
    </section>
  )
}

function ListaTopicos({ camp }: { camp: Campeonato }) {
  return (
    <div className="cp-topicos">
      <p className="cp-topicos__disc">
        <Hex disc={camp.disc} t={24} /> <b>{DISC[camp.disc].nome}</b>
      </p>
      <ul>
        {camp.topicos.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ C02 / C10 / C11 · página do campeonato */
function TelaPagina({ t, camp, arena, aceitar, sair }: { t: string; camp: Campeonato; arena: ReturnType<typeof useArena>; aceitar: (i: Andamento) => void; sair: () => void }) {
  const { tela, aviso } = useSquad()
  const eu = useEu()
  const { a } = arena
  const cid = { id: camp.id }
  const [topicos, setTopicos] = useState(t === 'topicos')
  const [detalhes, setDetalhes] = useState<'det' | 'top' | null>(t === 'detalhes' ? 'det' : t === 'detalhes-topicos' ? 'top' : null)
  const [confete, soltar] = useConfete(4000)
  const vazio = t === 'vazio' || camp.status === 'agendado'
  const andamento = vazio ? [] : a.andamento
  const temBatalhas = !vazio && (a.historico.length > 0 || andamento.length > 0)
  const minhas = MINHAS_VITORIAS_CAMP + (a.vitoriasCamp ?? 0)
  const pos = RANKING_CAMP.filter((x) => x.vitorias > minhas).length + 1
  const fim = camp.status === 'concluido' || camp.status === 'encerrado'
  const comemora = camp.status === 'concluido' && (camp.posFinal ?? 99) <= 10

  useEffect(() => {
    if (camp.status === 'concluido' && camp.posFinal === 1) {
      const x = window.setTimeout(soltar, 500)
      return () => window.clearTimeout(x)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camp.status, camp.posFinal])

  const rodape = (
    <Rodape
      esquerda={
        <Botao v="neutro" ic={<List />} disabled={!temBatalhas && !fim} onClick={() => (camp.status === 'encerrado' ? aviso('info', 'Você não batalhou neste campeonato', 'Não há batalhas para mostrar no histórico.') : tela('historico', cid))}>
          Ver histórico
        </Botao>
      }
    >
      <Botao v="neutro" ic={<ArrowLeft />} onClick={sair}>
        Voltar
      </Botao>
      {fim ? (
        <Botao icFim={<Trophy />} onClick={() => tela('ranking', cid)}>
          Ver ranking
        </Botao>
      ) : (
        <Botao icFim={<ArrowRight />} disabled={camp.status === 'agendado'} onClick={() => tela('oponente', cid)}>
          Quero batalhar
        </Botao>
      )}
    </Rodape>
  )

  return (
    <div className="sq-pagina bt-pg cp-pagina">
      <CabCampeonato
        camp={camp}
        sub={camp.status === 'concluido' ? `Finalizada em ${camp.fim}.` : camp.status === 'encerrado' ? `Essa tarefa expirou em ${camp.fim}.` : undefined}
        detalhes={fim ? () => setDetalhes('det') : undefined}
      />
      <div className="cp-miolo">
        {!fim && <CartaoProfessor camp={camp} aoTopicos={() => setTopicos(true)} />}

        {camp.status === 'encerrado' ? (
          <motion.p className="cp-alerta" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <CircleAlert /> Você não respondeu a esta atividade antes do prazo final.
          </motion.p>
        ) : camp.status === 'agendado' ? (
          <div className="cp-estadio cp-estadio--vazio" style={{ backgroundImage: `url(${arte('campeonato/fundo-estadio')})` }}>
            <div className="cp-sem">
              <div>
                <b>Começa em breve!</b>
                <small>O campeonato abre em {camp.comeca}. Prepare-se revisando os tópicos avaliados.</small>
              </div>
              <img src={arte('campeonato/trofeu-campeonato')} alt="" />
            </div>
          </div>
        ) : camp.status === 'concluido' ? (
          <BannerNacao nacao={eu.nacao} fundo="campeonato/fundo-estadio" personagemArte={personagem(eu.nacao, (camp.posFinal ?? 99) === 1 ? 'vitoria' : (camp.posFinal ?? 99) <= 10 ? 'base' : 'derrota')}>
            <VidroPosicao rotulo="Ranking do campeonato" texto="Você ficou na posição" pos={`#${camp.posFinal}`} />
          </BannerNacao>
        ) : temBatalhas ? (
          <BannerNacao nacao={eu.nacao} fundo="campeonato/fundo-estadio">
            <VidroPosicao rotulo="Ranking do campeonato" texto="Sua posição é" pos={`#${String(pos).padStart(4, '0')}`} />
            <Botao cheio icFim={<ArrowRight />} onClick={() => tela('ranking', cid)}>
              Ver ranking
            </Botao>
          </BannerNacao>
        ) : (
          <div className="cp-estadio cp-estadio--vazio" style={{ backgroundImage: `url(${arte('campeonato/fundo-estadio')})` }}>
            <img className="cp-estadio__pers" src={arte(personagem(eu.nacao))} alt="" />
            <div className="cp-sem">
              <div>
                <b>Sem batalhas!</b>
                <small>Seja o primeiro a batalhar e acumule pontos para ganhar o campeonato.</small>
              </div>
              <img src={arte('campeonato/trofeu-campeonato')} alt="" />
            </div>
          </div>
        )}

        {comemora && (
          <motion.button type="button" className="cp-comemorar" onClick={soltar} whileTap={{ scale: 0.92 }} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, type: 'spring' }}>
            🎉 Comemorar
          </motion.button>
        )}

        {!fim && (
          <section>
            <h2 className="bt-h2">Em andamento</h2>
            <div className="bt-lista sq-card">
              {andamento.length === 0 ? (
                <Vazio arte="batalhas/vazio-planeta" titulo="Nenhuma batalha em andamento" texto="Comece uma batalha e acompanhe aqui a sua vez e a do seu oponente!" />
              ) : (
                <>
                  {andamento.slice(0, 3).map((i) => (
                    <LinhaAndamento
                      key={i.id}
                      item={i}
                      escola={eu.escola}
                      aoBatalhar={() => aceitar(i)}
                      aoAbrir={() => (i.status === 'sua-vez' ? aceitar(i) : aviso('info', `Aguardando ${colega(i.op).nome}`, `Termina em ${faltam(i.termina)}.`))}
                    />
                  ))}
                  <button type="button" className="bt-lista__mais" onClick={() => tela('andamento', cid)}>
                    Ver todas as batalhas ({andamento.length})
                  </button>
                </>
              )}
            </div>
          </section>
        )}
      </div>
      {rodape}

      <Folha aberta={topicos} onFechar={() => setTopicos(false)} titulo="Tópicos avaliados" sub="Estes são os tópicos que serão avaliados">
        <ListaTopicos camp={camp} />
      </Folha>
      <Folha
        aberta={detalhes !== null}
        onFechar={() => setDetalhes(null)}
        larga
        titulo={detalhes === 'top' ? 'Tópicos avaliados' : 'Detalhes da atividade'}
        sub={detalhes === 'top' ? 'Estes são os tópicos que foram avaliados' : camp.status === 'concluido' ? `Finalizada em ${camp.fim}.` : `Essa tarefa expirou em ${camp.fim}.`}
        rodape={
          detalhes === 'top' ? (
            <div className="cp-folha-rod">
              <Botao v="neutro" onClick={() => setDetalhes('det')}>
                Voltar para detalhes
              </Botao>
            </div>
          ) : undefined
        }
      >
        <AnimatePresence mode="wait">
          <motion.div key={detalhes ?? ''} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            {detalhes === 'top' ? <ListaTopicos camp={camp} /> : <CartaoProfessor camp={camp} aoTopicos={() => setDetalhes('top')} />}
          </motion.div>
        </AnimatePresence>
      </Folha>
      <Confete ativo={confete} n={110} />
    </div>
  )
}

/* ------------------------------------------------------------------ C09 · ranking do campeonato */
function TelaRankingCamp({ camp, vitorias, vazio, voltar, batalhar }: { camp: Campeonato; vitorias?: number; vazio?: boolean; voltar: () => void; batalhar: () => void }) {
  const eu = useEu()
  const fim = camp.status === 'concluido' || camp.status === 'encerrado'
  const linhas: Linha[] = useMemo(() => {
    const base: Linha[] = RANKING_CAMP.map((r) => {
      const x = COLEGA[r.id]
      return { id: x.id, nome: x.nome, nacao: x.nacao, sub: `${eu.escola} · ${x.turma}`, vitorias: r.vitorias }
    })
    // concluído: a posição final define as vitórias do explorador
    let v = vitorias
    if (v === undefined) {
      const alvo = camp.posFinal ?? 4
      v = alvo === 1 ? 12 : alvo > base.length ? 0 : base[alvo - 1].vitorias
    }
    const eu1: Linha = { id: 'eu', nome: eu.nome, nacao: eu.nacao, sub: `${eu.escola} · ${eu.turma}`, vitorias: v, eu: true }
    // em empate, o explorador fica à frente (desempate por acertos)
    return [...base, eu1].sort((x, y) => y.vitorias - x.vitorias || (y.eu ? 1 : 0) - (x.eu ? 1 : 0))
  }, [vitorias, camp.posFinal, eu])
  const pos = linhas.findIndex((l) => l.eu) + 1
  return (
    <div className="sq-pagina bt-pg">
      <Topo titulo="Ranking do Campeonato" dica="Cada vitória completa no campeonato conta um ponto. Quem tiver mais vitórias no fim do prazo vence!" voltar={voltar} rotVoltar="Voltar para Campeonato" />
      <p className="cp-rk-sub">
        Classificação do Campeonato: <b>{camp.titulo}</b>
      </p>
      {vazio ? (
        <RankingVazio aoBatalhar={batalhar} texto="Ainda não houve batalhas neste campeonato. Seja o primeiro a aparecer aqui!" />
      ) : (
        <div className="bt-rk-corpo">
          <Podio linhas={linhas.slice(0, 3)} />
          <RegrasPontuacao>O ranking é definido exclusivamente pelo número de vitórias completas da sua turma. Vitórias por W.O. (quando o oponente não responde ou não participa) não são contabilizadas para pontuação.</RegrasPontuacao>
          <h2 className="bt-h2">Sua posição</h2>
          <SuaPosicao pos={pos} nome={eu.nome} sub={`${eu.escola} · ${eu.turma}`} vitorias={linhas[pos - 1].vitorias} nacao={eu.nacao} />
          <h2 className="bt-h2">Classificação geral</h2>
          <Tabela linhas={linhas} />
          {!fim &&
            (pos === 1 ? (
              <Incentivo titulo="Você está em primeiro!" texto="Continue vencendo batalhas para garantir o campeonato até o fim do prazo." aoBatalhar={batalhar} />
            ) : (
              <Incentivo titulo="Continue subindo no ranking!" texto="Quanto mais batalhas você vence, mais pontos conquista e mais alto você vai chegar." aoBatalhar={batalhar} />
            ))}
          <NotaRanking>O ranking do Campeonato é atualizado em até 5 minutos.</NotaRanking>
        </div>
      )}
    </div>
  )
}

