// Telas de navegação das Batalhas: escolha do tipo, Home Vs., em andamento, históricos, ranking e Home Solo.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BarChart3, CheckCircle2, Gamepad2, Swords, Trophy } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Botao, Vazio, arte, cx } from '../../nucleo/ui'
import { AvatarColega, BannerNacao, Busca, Contadores, Dica, Folha, LinhaAndamento, LinhaHistorico, Paginacao, Seletor, Topo, VidroPosicao, useEu } from './comum'
import { COLEGAS, DISC, MINHAS_VITORIAS_RANKING, MINHA_TURMA, NACAO, RANKING_ALUNOS, RANKING_TURMAS, colega, faltam, personagem, type Andamento, type Registro } from './dados'
import type { Arena } from './estado'
import { Incentivo, NotaRanking, Podio, RankingVazio, RegrasPontuacao, SuaPosicao, Tabela, type Linha } from './ranking'

type Nav = { tela: (t: string, p?: Record<string, unknown>) => void }

/* ------------------------------------------------------------------ desafio pendente (notificação) */
export function useDesafio(a: Arena) {
  return a.andamento.find((i) => i.desafio && i.status === 'sua-vez') ?? null
}

/* ------------------------------------------------------------------ B01 · escolha do tipo */
export function TelaEscolha({ a, aceitar }: { a: Arena; aceitar: (i: Andamento) => void }) {
  const { tela } = useSquad()
  const eu = useEu()
  const desafio = useDesafio(a)
  return (
    <div className="sq-pagina sq-pagina--larga bt-pag-escolha">
      <section className="bt-escolha" style={{ backgroundImage: `url(${arte('batalhas/fundo-sala-batalhas')})` }}>
        <AnimatePresence>
          {desafio && (
            <motion.div className="bt-desafio" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} transition={{ delay: 0.4, type: 'spring', damping: 16 }}>
              <AvatarColega id={desafio.op} t={40} />
              <p>
                <b>{colega(desafio.op).nome}</b> chamou você para uma batalha de <b>{DISC[desafio.disc].nome}</b>
                <small>Termina em {faltam(desafio.termina)}</small>
              </p>
              <Botao t="p" v="branco" icFim={<ArrowRight />} onClick={() => aceitar(desafio)}>
                Aceitar
              </Botao>
            </motion.div>
          )}
        </AnimatePresence>
        <header className="bt-escolha__cab">
          <h1>
            Batalhas <Dica claro texto="Teste o que aprendeu em batalhas de perguntas, sozinho ou contra outros alunos. Bora nessa explorador?" />
          </h1>
          <p>Desafie colegas da sua turma ou batalhe contra o Mistério para conquistar vitórias e mostrar tudo o que aprendeu.</p>
        </header>
        <div className="bt-escolha__cols">
          <motion.div className="bt-escolha__card" initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
            <img src={arte('batalhas/icone-misterio')} alt="" />
            <b>Batalha Solo</b>
            <p>Enfrente o Mistério e prove o quanto você sabe!</p>
            <Botao onClick={() => tela('solo')}>Batalhar sozinho</Botao>
          </motion.div>
          <motion.img className="bt-escolha__pers" src={arte(personagem(eu.nacao))} alt="" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', damping: 14 }} />
          <motion.div className="bt-escolha__card" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
            <img src={arte('batalhas/icone-espadas-vs')} alt="" />
            <b>Batalhas Vs.</b>
            <p>Desafie um colega e descubra quem sabe mais!</p>
            <Botao onClick={() => tela('vs')}>Desafiar alunos</Botao>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

/* ------------------------------------------------------------------ topo da Batalha Vs. (Batalhas | Ranking) */
function TopoVs({ aba, voltar }: { aba: 'batalhas' | 'ranking'; voltar: () => void }) {
  const { tela } = useSquad()
  return (
    <>
      <Topo titulo="Batalhas Vs." dica="Enfrente outro explorador respondendo perguntas em formato de quiz. Quem acertar mais, vence!" voltar={voltar} />
      <div className="bt-seg" role="tablist">
        <button type="button" role="tab" aria-selected={aba === 'batalhas'} onClick={() => aba !== 'batalhas' && tela('vs')}>
          <Gamepad2 /> Batalhas
        </button>
        <button type="button" role="tab" aria-selected={aba === 'ranking'} onClick={() => aba !== 'ranking' && tela('ranking')}>
          <BarChart3 /> Ranking
        </button>
      </div>
    </>
  )
}

/** posição do explorador no ranking geral */
export function minhaPosicao(a: Arena) {
  const v = MINHAS_VITORIAS_RANKING + a.novasVitorias
  return { pos: RANKING_ALUNOS.filter((l) => l.vitorias > v).length + 1, vitorias: v }
}

/* ------------------------------------------------------------------ folha "Como você quer batalhar?" */
export function FolhaTipo({ aberta, onFechar, aoRapida, aoEscolher }: { aberta: boolean; onFechar: () => void; aoRapida: () => void; aoEscolher: () => void }) {
  return (
    <Folha aberta={aberta} onFechar={onFechar} titulo="Como você quer batalhar?" sub="Você decide como a batalha começa." larga>
      <div className="bt-tipos">
        <div className="bt-tipo sq-card">
          <img src={arte('batalhas/ilustra-batalha-rapida')} alt="" />
          <div>
            <b>Batalha rápida</b>
            <p>O sistema escolhe seu oponente. É só batalhar!</p>
            <Botao t="p" cheio onClick={aoRapida}>
              Batalhar agora
            </Botao>
          </div>
        </div>
        <div className="bt-tipo sq-card">
          <img src={arte('batalhas/ilustra-escolher-oponente')} alt="" />
          <div>
            <b>Escolher oponente</b>
            <p>Desafie exploradores da sua ou de outras turmas.</p>
            <Botao t="p" cheio onClick={aoEscolher}>
              Escolher oponente
            </Botao>
          </div>
        </div>
      </div>
    </Folha>
  )
}

/** sorteia um oponente para a Batalha rápida */
export function sortearOponente(excluir: string[] = []) {
  const l = COLEGAS.filter((x) => x.turma === MINHA_TURMA && !excluir.includes(x.id))
  return l[Math.floor(Math.random() * l.length)]
}

/* ------------------------------------------------------------------ B02 · Home da Batalha Vs. */
export function TelaHomeVs({ a, vazia, tipoAberto, aceitar }: { a: Arena; vazia?: boolean; tipoAberto?: boolean; aceitar: (i: Andamento) => void }) {
  const { tela, aviso } = useSquad()
  const eu = useEu()
  const [tipo, setTipo] = useState(!!tipoAberto)
  const andamento = vazia ? [] : a.andamento
  const historico = vazia ? [] : a.historico
  const destaque = andamento.find((i) => i.desafio && i.status === 'sua-vez') ?? andamento.find((i) => i.status === 'sua-vez')
  const resto = andamento.filter((i) => i !== destaque)
  const cont = (r: Registro['res']) => historico.filter((h) => h.res === r).length
  const { pos } = minhaPosicao(a)
  return (
    <div className="sq-pagina bt-pg">
      <TopoVs aba="batalhas" voltar={() => tela('escolha')} />
      <BannerNacao nacao={eu.nacao}>
        <VidroPosicao rotulo={`Ranking geral • ${eu.ano}`} texto="Sua posição é" pos={vazia ? '#0000' : `#${String(pos).padStart(4, '0')}`} />
        <Botao cheio icFim={<ArrowRight />} onClick={() => setTipo(true)}>
          Nova batalha
        </Botao>
      </BannerNacao>

      <div className="bt-cols">
        <div className="bt-col">
          {destaque && (
            <section>
              <h2 className="bt-h2">Sua vez de batalhar</h2>
              <LinhaAndamento item={destaque} destaque escola={eu.escola} aoBatalhar={() => aceitar(destaque)} aoAbrir={() => aceitar(destaque)} />
            </section>
          )}
          <section>
            <h2 className="bt-h2">Em andamento</h2>
            <div className="bt-lista sq-card">
              {resto.length === 0 ? (
                <Vazio arte="batalhas/vazio-planeta" titulo="Nenhuma batalha em andamento" texto="Comece uma batalha e acompanhe aqui a sua vez e a do seu oponente!" />
              ) : (
                <>
                  {resto.slice(0, 3).map((i) => (
                    <LinhaAndamento
                      key={i.id}
                      item={i}
                      escola={eu.escola}
                      aoBatalhar={() => aceitar(i)}
                      aoAbrir={() => (i.status === 'sua-vez' ? aceitar(i) : aviso('info', `Aguardando ${colega(i.op).nome}`, `O resultado sai quando ${colega(i.op).nome.split(' ')[0]} terminar. Termina em ${faltam(i.termina)}.`))}
                    />
                  ))}
                  <button type="button" className="bt-lista__mais" onClick={() => tela('andamento')}>
                    Ver todas as batalhas ({andamento.length})
                  </button>
                </>
              )}
            </div>
          </section>
        </div>
        <section className="bt-col">
          <h2 className="bt-h2">Histórico</h2>
          <div className="bt-lista sq-card bt-hist">
            {historico.length === 0 ? (
              <Vazio arte="batalhas/vazio-planeta" titulo="Sua jornada começa agora!" texto="Suas vitórias, derrotas e empates vão aparecer aqui depois da primeira batalha." />
            ) : (
              <>
                <Contadores v={cont('venceu')} d={cont('perdeu')} e={cont('empate')} />
                {historico.slice(0, 3).map((h) => (
                  <LinhaHistorico key={h.id} reg={h} aoAbrir={() => tela('resultado', { reg: h.id, modo: 'vs' })} />
                ))}
                <button type="button" className="bt-lista__mais" onClick={() => tela('historico')}>
                  Ver histórico
                </button>
              </>
            )}
          </div>
        </section>
      </div>

      <FolhaTipo
        aberta={tipo}
        onFechar={() => setTipo(false)}
        aoRapida={() => {
          const x = sortearOponente()
          setTipo(false)
          aviso('info', `Oponente sorteado: ${x.nome}`, 'Agora escolha a disciplina da batalha.')
          tela('disciplina', { op: x.id, rapida: true })
        }}
        aoEscolher={() => {
          setTipo(false)
          tela('oponente')
        }}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ B04 · batalhas em andamento */
export function TelaAndamento({ a, aceitar, voltar, rotVoltar = 'Voltar para Batalha Vs.', vazioCampeonato }: { a: Arena; aceitar: (i: Andamento) => void; voltar: () => void; rotVoltar?: string; vazioCampeonato?: boolean }) {
  const { aviso } = useSquad()
  const eu = useEu()
  const [filtro, setFiltro] = useState<'todos' | 'sua-vez' | 'aguardando'>('todos')
  const [busca, setBusca] = useState('')
  const [ordem, setOrdem] = useState<'recentes' | 'termina'>('recentes')
  const [n, setN] = useState(8)
  const desafio = a.andamento.find((i) => i.desafio && i.status === 'sua-vez') ?? a.andamento.find((i) => i.status === 'sua-vez')
  const lista = useMemo(() => {
    const b = busca.trim().toLowerCase()
    const l = a.andamento.filter((i) => (filtro === 'todos' || i.status === filtro) && (!b || colega(i.op).nome.toLowerCase().includes(b)))
    return ordem === 'termina' ? [...l].sort((x, y) => x.termina - y.termina) : l
  }, [a.andamento, filtro, busca, ordem])
  const vis = lista.slice(0, n)
  const qtd = (s: Andamento['status']) => a.andamento.filter((i) => i.status === s).length
  return (
    <div className="sq-pagina bt-pg">
      <Topo titulo="Batalhas em andamento" voltar={voltar} rotVoltar={rotVoltar} />
      {desafio && (
        <BannerNacao nacao={colega(desafio.op).nacao} personagemArte={personagem(colega(desafio.op).nacao)}>
          <div className="bt-vidro bt-vidro--desafio">
            <span className="bt-vidro__rot">
              <Swords /> Você foi desafiado por
            </span>
            <b className="bt-vidro__nome">{colega(desafio.op).nome}</b>
            <small>
              {eu.escola} · {colega(desafio.op).turma} · {DISC[desafio.disc].nome}
            </small>
          </div>
          <Botao cheio ic={<CheckCircle2 />} onClick={() => aceitar(desafio)}>
            Aceitar batalha
          </Botao>
          <div className="bt-banner__prazo">
            <img src={arte('batalhas/icone-cronometro')} alt="" />
            <small>Termina em</small>
            <b>{faltam(desafio.termina)}</b>
          </div>
        </BannerNacao>
      )}
      <div className="sq-chips bt-chips">
        {(
          [
            ['todos', `Todos (${a.andamento.length})`],
            ['sua-vez', `Sua vez (${qtd('sua-vez')})`],
            ['aguardando', `Aguardando oponente (${qtd('aguardando')})`],
          ] as const
        ).map(([k, rot]) => (
          <button key={k} type="button" className={cx('bt-chip', filtro === k && 'bt-chip--ativo')} aria-pressed={filtro === k} onClick={() => setFiltro(k)}>
            {rot}
          </button>
        ))}
      </div>
      <div className="bt-barra-busca">
        <Busca valor={busca} onChange={setBusca} />
        <Seletor
          rotulo="Ordenar"
          valor={ordem}
          onChange={setOrdem}
          opcoes={[
            { id: 'recentes', rot: 'Mais recentes' },
            { id: 'termina', rot: 'Terminam primeiro' },
          ]}
        />
      </div>
      <div className="bt-lista sq-card">
        {vis.length === 0 ? (
          <Vazio arte="batalhas/vazio-planeta" titulo={busca ? 'Hmm, ninguém apareceu por aqui' : 'Nenhuma batalha em andamento'} texto={busca ? 'Tente buscar outro nome.' : vazioCampeonato ? 'Seja o primeiro a batalhar no campeonato!' : 'Comece uma batalha e acompanhe aqui a sua vez e a do seu oponente!'} />
        ) : (
          vis.map((i, k) => (
            <div key={i.id} className={cx(n < lista.length && k >= vis.length - 2 && `bt-esmaece bt-esmaece--${k - vis.length + 3}`)}>
              <LinhaAndamento
                item={i}
                escola={eu.escola}
                aoBatalhar={() => aceitar(i)}
                aoAbrir={() => (i.status === 'sua-vez' ? aceitar(i) : aviso('info', `Aguardando ${colega(i.op).nome}`, `Termina em ${faltam(i.termina)}.`))}
              />
            </div>
          ))
        )}
      </div>
      {n < lista.length && (
        <div className="bt-centro">
          <Botao v="contorno" t="p" onClick={() => setN((x) => x + 8)}>
            Carregar mais
          </Botao>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ B05/B21 · histórico */
export function TelaHistorico({ lista, solo, voltar, rotVoltar, aoAbrir, titulo }: { lista: Registro[]; solo?: boolean; voltar: () => void; rotVoltar: string; aoAbrir: (r: Registro) => void; titulo: string }) {
  const [filtro, setFiltro] = useState<'todas' | Registro['res']>('todas')
  const [busca, setBusca] = useState('')
  const [ordem, setOrdem] = useState<'recentes' | 'antigos'>('recentes')
  const [pagina, setPagina] = useState(1)
  const filtrada = useMemo(() => {
    const b = busca.trim().toLowerCase()
    const l = lista.filter((r) => (filtro === 'todas' || r.res === filtro) && (!b || colega(r.op).nome.toLowerCase().includes(b) || DISC[r.disc].nome.toLowerCase().includes(b)))
    return [...l].sort((x, y) => (ordem === 'recentes' ? y.quando - x.quando : x.quando - y.quando))
  }, [lista, filtro, busca, ordem])
  const porPag = 10
  const total = Math.max(1, Math.ceil(filtrada.length / porPag))
  const pag = Math.min(pagina, total)
  const cont = (r: Registro['res']) => lista.filter((h) => h.res === r).length
  const chips: [typeof filtro, string][] = [
    ['todas', `Todas (${lista.length})`],
    ['venceu', `Vitórias (${cont('venceu')})`],
    ['perdeu', `Derrotas (${cont('perdeu')})`],
    ...(solo ? [] : ([['empate', `Empates (${cont('empate')})`]] as [typeof filtro, string][])),
  ]
  return (
    <div className="sq-pagina bt-pg">
      <Topo titulo={titulo} voltar={voltar} rotVoltar={rotVoltar} />
      <Contadores grande v={cont('venceu')} d={cont('perdeu')} e={solo ? undefined : cont('empate')} />
      <div className="sq-chips bt-chips">
        {chips.map(([k, rot]) => (
          <button
            key={k}
            type="button"
            className={cx('bt-chip', filtro === k && 'bt-chip--ativo')}
            aria-pressed={filtro === k}
            onClick={() => {
              setFiltro(k)
              setPagina(1)
            }}
          >
            {rot}
          </button>
        ))}
      </div>
      <div className="bt-barra-busca">
        <Busca
          valor={busca}
          onChange={(v) => {
            setBusca(v)
            setPagina(1)
          }}
          ph={solo ? 'Buscar disciplina' : 'Buscar nome'}
        />
        <Seletor
          rotulo="Ordenar"
          valor={ordem}
          onChange={setOrdem}
          opcoes={[
            { id: 'recentes', rot: 'Mais recentes' },
            { id: 'antigos', rot: 'Mais antigos' },
          ]}
        />
      </div>
      <div className="bt-lista sq-card">
        {filtrada.length === 0 ? (
          <Vazio arte="batalhas/vazio-planeta" titulo={lista.length ? 'Nada por aqui com esse filtro' : 'Sua jornada começa agora!'} texto={lista.length ? 'Tente outro filtro ou outra busca.' : 'Suas vitórias e derrotas vão aparecer aqui depois da primeira batalha.'} />
        ) : (
          filtrada.slice((pag - 1) * porPag, pag * porPag).map((r) => <LinhaHistorico key={r.id} reg={r} aoAbrir={() => aoAbrir(r)} />)
        )}
        <Paginacao pagina={pag} total={total} onChange={setPagina} />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ B13/B14 · ranking */
export function TelaRanking({ a, aba: abaIni = 'alunos', filtro: filtroIni = 'todas', vazio, eu1 }: { a: Arena; aba?: 'alunos' | 'turmas'; filtro?: 'todas' | 'minha'; vazio?: boolean; eu1?: boolean }) {
  const { tela } = useSquad()
  const eu = useEu()
  const [aba, setAba] = useState(abaIni)
  const [filtro, setFiltro] = useState(filtroIni)
  const minhas = eu1 ? 3001 : minhaPosicao(a).vitorias
  const linhas: Linha[] = useMemo(() => {
    const base =
      filtro === 'minha'
        ? COLEGAS.filter((x) => x.turma === MINHA_TURMA && x.vitorias > 0).map((x) => ({ id: x.id, nome: x.nome, nacao: x.nacao, sub: `${eu.escola} · ${x.turma}`, vitorias: x.vitorias }))
        : RANKING_ALUNOS.map((x) => ({ id: x.id, nome: x.nome, nacao: x.nacao, sub: `${eu.escola} · ${x.turma}`, vitorias: x.vitorias }))
    return [...base, { id: 'eu', nome: eu.nome, nacao: eu.nacao, sub: `${eu.escola} · ${eu.turma}`, vitorias: minhas, eu: true }].sort((x, y) => y.vitorias - x.vitorias)
  }, [filtro, eu, minhas])
  const pos = linhas.findIndex((l) => l.eu) + 1
  const turmas: Linha[] = RANKING_TURMAS.map((t) => ({ id: t.turma, nome: `${eu.escola} · ${t.turma}`, nacao: eu.nacao, sub: '', vitorias: t.vitorias, eu: t.turma === MINHA_TURMA }))
  const lider = RANKING_TURMAS[0]
  const destaqueLider = COLEGAS.find((x) => x.nome === lider.destaque)
  const minhaTurma = turmas.findIndex((t) => t.eu) + 1
  const batalhar = () => tela('vs', { tipo: true })

  const subtitulo = (
    <div className="bt-rk-topo sq-card">
      <Trophy className="bt-rk-topo__ic" />
      <b>
        Classificação {aba === 'alunos' ? 'dos alunos' : 'das turmas'} do <span>{eu.ano}</span>
      </b>
      <Seletor
        className="bt-rk-topo__sel"
        rotulo="Filtrar turmas"
        valor={filtro}
        onChange={(v) => {
          setFiltro(v)
          if (v === 'minha') setAba('alunos')
        }}
        opcoes={[
          { id: 'todas', rot: 'Todas as turmas' },
          { id: 'minha', rot: 'Minha turma' },
        ]}
      />
    </div>
  )
  const abas = (
    <div className="sq-chips bt-chips">
      <button type="button" className={cx('bt-chip', aba === 'alunos' && 'bt-chip--ativo')} aria-pressed={aba === 'alunos'} onClick={() => setAba('alunos')}>
        Alunos
      </button>
      <span className="bt-chip-dica" title={filtro === 'minha' ? 'Indisponível com Minha turma selecionado' : undefined}>
        <button type="button" className={cx('bt-chip', aba === 'turmas' && 'bt-chip--ativo')} aria-pressed={aba === 'turmas'} disabled={filtro === 'minha'} onClick={() => setAba('turmas')}>
          Turmas
        </button>
      </span>
    </div>
  )
  let corpo: ReactNode
  if (vazio) {
    corpo = (
      <>
        <p className="bt-rk-comeco">O ranking {aba === 'alunos' ? 'de alunos' : 'de turmas'} ainda está começando! Seja o primeiro a batalhar.</p>
        <RankingVazio aoBatalhar={batalhar} />
      </>
    )
  } else if (aba === 'alunos') {
    corpo = (
      <>
        {filtro === 'minha' && <NotaRanking>Mostrando só os alunos ativos da sua turma (com pelo menos uma batalha concluída).</NotaRanking>}
        <Podio linhas={linhas.slice(0, 3)} />
        <RegrasPontuacao>O ranking é definido exclusivamente pelo número de vitórias completas da sua turma contra outras turmas. Vitórias por W.O. (quando o oponente não responde ou não participa) não são contabilizadas para pontuação.</RegrasPontuacao>
        <h2 className="bt-h2">Sua posição</h2>
        <SuaPosicao pos={pos} nome={eu.nome} sub={`${eu.escola} · ${eu.turma}`} vitorias={minhas} nacao={eu.nacao} />
        <h2 className="bt-h2">Classificação geral</h2>
        <Tabela linhas={linhas} />
        {pos === 1 ? (
          <Incentivo titulo="Você está em primeiro!" texto="Continue vencendo batalhas para se manter no topo do ranking. Todo mundo está de olho no seu lugar!" aoBatalhar={batalhar} />
        ) : (
          <Incentivo titulo="Continue subindo no ranking!" texto="Vença batalhas, acumule vitórias e conquiste as melhores posições. Os exploradores mais dedicados chegam ao topo, e você pode ser um deles!" aoBatalhar={batalhar} />
        )}
        <NotaRanking>O ranking de alunos é atualizado a cada 30 minutos.</NotaRanking>
      </>
    )
  } else {
    corpo = (
      <>
        <div className="bt-turma-lider" style={{ backgroundImage: `url(${arte('batalhas/fundo-espaco-ranking')})` }}>
          <div className="bt-turma-lider__topo">
            <span className="bt-turma-lider__esc">
              <img src={arte('batalhas/coroa-1')} alt="" className="bt-turma-lider__coroa" />
              <img src={arte('batalhas/escudo-turma')} alt="" />
            </span>
            <div>
              <b>
                {eu.escola} · {lider.turma}
              </b>
              <span className="bt-vit">
                <img src={arte('batalhas/icone-vitoria')} alt="" />
                {lider.vitorias.toLocaleString('pt-BR')} vitórias
              </span>
            </div>
          </div>
          <div className="bt-podio__faixa">
            Destaque da Turma {destaqueLider && <AvatarColega id={destaqueLider.id} t={26} />} <b>{lider.destaque}</b>
            <span className="bt-vit bt-vit--roxo">
              <img src={arte('batalhas/icone-vitoria')} alt="" />
              {lider.destaqueVit.toLocaleString('pt-BR')} vitórias
            </span>
          </div>
        </div>
        <RegrasPontuacao>O ranking é definido exclusivamente pelo número de vitórias completas da sua turma contra outras turmas. Vitórias por W.O. (quando o oponente não responde ou não participa) não são contabilizadas para pontuação.</RegrasPontuacao>
        <h2 className="bt-h2">Posição da sua turma</h2>
        <SuaPosicao escudo pos={minhaTurma} nome={`${eu.escola} · ${MINHA_TURMA}`} sub="" vitorias={RANKING_TURMAS[minhaTurma - 1].vitorias} />
        <h2 className="bt-h2">Classificação geral</h2>
        <Tabela linhas={turmas} escudo />
        <Incentivo titulo="Continue subindo no ranking!" texto="Vença batalhas, acumule vitórias e conquiste as melhores posições. Os exploradores mais dedicados chegam ao topo, e você pode ser um deles!" aoBatalhar={batalhar} />
        <NotaRanking>O ranking de turmas é atualizado a cada 30 minutos.</NotaRanking>
      </>
    )
  }
  return (
    <div className="sq-pagina bt-pg">
      <TopoVs aba="ranking" voltar={() => tela('escolha')} />
      {subtitulo}
      {abas}
      <motion.div key={aba + filtro + String(vazio)} className="bt-rk-corpo" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        {corpo}
      </motion.div>
    </div>
  )
}

/* ------------------------------------------------------------------ B15 · Home da Batalha Solo */
export function TelaSoloHome({ a, vazia }: { a: Arena; vazia?: boolean } & Partial<Nav>) {
  const { tela } = useSquad()
  const hist = vazia ? [] : a.solo
  const v = hist.filter((h) => h.res === 'venceu').length
  const d = hist.filter((h) => h.res === 'perdeu').length
  return (
    <div className="sq-pagina bt-pg">
      <Topo titulo="Batalha Solo" dica="Na Batalha Solo você enfrenta o Mistério. Escolha uma disciplina, responda 5 questões e veja se consegue vencê-lo!" voltar={() => tela('escolha')} />
      <section className="bt-banner bt-banner--misterio" style={{ backgroundImage: `url(${arte('batalhas/fundo-arena-misterio')})` }}>
        <motion.img className="bt-banner__pers bt-banner__pers--misterio" src={arte('batalhas/misterio-provocando')} alt="" initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', damping: 14 }} />
        <div className="bt-banner__lado">
          <motion.div className="bt-fala" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3, type: 'spring' }}>
            Só os mais curiosos conseguem me vencer...
          </motion.div>
          <Botao cheio icFim={<ArrowRight />} onClick={() => tela('solo-disciplina')}>
            Desafiar Mistério
          </Botao>
        </div>
      </section>
      <h2 className="bt-h2">Histórico</h2>
      <div className="bt-lista sq-card bt-hist">
        {hist.length === 0 ? (
          <Vazio arte="batalhas/vazio-planeta" titulo="Sua jornada começa agora!" texto="Suas vitórias e derrotas contra o Mistério vão aparecer aqui depois da primeira batalha." />
        ) : (
          <>
            <Contadores v={v} d={d} />
            {hist.slice(0, 3).map((h) => (
              <LinhaHistorico key={h.id} reg={h} aoAbrir={() => tela('resultado', { reg: h.id, modo: 'solo' })} />
            ))}
            <button type="button" className="bt-lista__mais" onClick={() => tela('solo-historico')}>
              Ver histórico ({hist.length})
            </button>
          </>
        )}
      </div>
    </div>
  )
}

/** artes usadas por várias telas (pré-carregamento das cenas pesadas) */
export const CENAS = [NACAO.natuur.fundo, NACAO.yugen.fundo, NACAO.astra.fundo, 'batalhas/moldura-janela-nave']
