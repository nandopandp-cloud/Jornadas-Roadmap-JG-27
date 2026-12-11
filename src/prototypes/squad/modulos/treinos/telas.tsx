// Telas dos Treinos: início (com roleta), disciplinas (com gaveta de ano), explorar e tópico interno.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, Info, Shuffle } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Botao, arte, cx } from '../../nucleo/ui'
import { Busca, BuscaVazia, CardTopico, FolhaBaixo, Hexagono } from './comum'
import { ANOS, ARVORE, DISC, DISCIPLINAS, ROLETA, acharTopico, simples, todosTopicos, type Disciplina, type ParRoleta, type Topico } from './dados'
import { Roleta } from './roleta'

export type EstadoTreinos = { feitos: Record<string, number> }
export const ESTADO_INICIAL: EstadoTreinos = { feitos: {} }

/** abre o quiz de um tópico */
export function useTreinar() {
  const { tela } = useSquad()
  return (disciplina: string, topico: string, ano = '6º') => tela('quiz', { disc: disciplina, topico, ano })
}

/* =====================================================================
   Início (+ roleta do Treino surpresa)
   ===================================================================== */
export function Inicio({ roleta, fixo }: { roleta?: boolean; fixo?: number }) {
  const { tela } = useSquad()
  const treinar = useTreinar()
  const [aberta, setAberta] = useState(!!roleta)
  const [dica, setDica] = useState(false)
  return (
    <div className="sq-pagina sq-pagina--larga tr-pagina">
      <section className="tr-inicio" style={{ backgroundImage: `url(${arte('treinos/fundo-academia-espacial')})` }}>
        <header className="tr-inicio__cab">
          <h1>
            Treinos
            <span className="tr-dica" onMouseEnter={() => setDica(true)} onMouseLeave={() => setDica(false)}>
              <button type="button" aria-label="O que são os Treinos?" aria-expanded={dica} onClick={() => setDica(!dica)} onBlur={() => setDica(false)}>
                <Info />
              </button>
              <AnimatePresence>
                {dica && (
                  <motion.span className="tr-dica__balao" role="tooltip" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    Treinos são quizzes rápidos pra você praticar as matérias e ficar cada vez melhor!
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </h1>
          <p>Como você quer treinar hoje? Escolha por onde começar!</p>
        </header>
        <div className="tr-inicio__palco">
          <motion.div className="tr-vidro" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <img src={arte('home/treino-surpresa-dados')} alt="" />
            <b>Treino surpresa</b>
            <p>A gente sorteia um assunto e você manda ver no treino!</p>
            <Botao v="amarelo" ic={<Shuffle />} cheio onClick={() => setAberta(true)}>
              Sortear
            </Botao>
          </motion.div>
          <motion.img
            className="tr-inicio__heroi"
            src={arte('treinos/personagem-explorador-capuz-verde')}
            alt=""
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: [0, -6, 0] }}
            transition={{ opacity: { duration: 0.3 }, y: { repeat: Infinity, duration: 4, ease: 'easeInOut' } }}
          />
          <motion.div className="tr-vidro" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}>
            <img src={arte('treinos/icone-treino-por-assunto')} alt="" />
            <b>Treino por assunto</b>
            <p>Escolha a matéria e o tema que você quer treinar!</p>
            <Botao cheio onClick={() => tela('disciplinas')}>
              Treinar
            </Botao>
          </motion.div>
        </div>
      </section>
      <Roleta
        aberta={aberta}
        onFechar={() => setAberta(false)}
        pares={ROLETA}
        fixo={fixo}
        aoComecar={(p: ParRoleta) => {
          setAberta(false)
          treinar(p.disciplina, p.topico)
        }}
      />
    </div>
  )
}

/* =====================================================================
   Disciplinas (+ gaveta de ano)
   ===================================================================== */
export function Disciplinas({ buscaInicial = '', anoDe }: { buscaInicial?: string; anoDe?: string }) {
  const { tela, ir } = useSquad()
  const treinar = useTreinar()
  const [q, setQ] = useState(buscaInicial)
  const [disc, setDisc] = useState<Disciplina | null>(anoDe ? DISC[anoDe] : null)
  const termo = simples(q)

  const resultados = useMemo(() => {
    if (!termo) return null
    const discs = DISCIPLINAS.filter((d) => simples(d.nome).includes(termo))
    const topicos: { d: Disciplina; t: Topico }[] = []
    const visto = new Set<string>()
    // disciplina encontrada → mostra os tópicos de primeiro nível dela
    discs.forEach((d) =>
      (ARVORE[d.id] ?? []).forEach((u) =>
        u.topicos.forEach((t) => {
          if (visto.has(d.id + t.id)) return
          visto.add(d.id + t.id)
          topicos.push({ d, t })
        }),
      ),
    )
    // tópicos (em qualquer nível) cujo nome bate com a busca
    DISCIPLINAS.forEach((d) =>
      todosTopicos(d.id).forEach(({ topico: t }) => {
        if (!simples(t.nome).includes(termo) || visto.has(d.id + t.id)) return
        visto.add(d.id + t.id)
        topicos.push({ d, t })
      }),
    )
    return { discs, topicos }
  }, [termo])
  const total = resultados ? resultados.discs.length + resultados.topicos.length : 0

  return (
    <div className="sq-pagina tr-pagina">
      <div className="tr-cab">
        <nav className="tr-migalha" aria-label="Você está em">
          <button type="button" onClick={() => ir('home')}>
            Início
          </button>
          <ChevronRight />
          <button type="button" onClick={() => tela('inicio')}>
            Treinos
          </button>
          <ChevronRight />
          <span>Treino por assunto</span>
        </nav>
        <h1>Treino por assunto</h1>
        <p>Escolha uma matéria pra começar seu treino!</p>
      </div>
      <Busca valor={q} onChange={setQ} placeholder="Buscar matéria ou assunto..." rotulo="Buscar matéria ou assunto" />
      {resultados && <p className="tr-contagem">{total} {total === 1 ? 'resultado encontrado' : 'resultados encontrados'}</p>}
      {resultados && total === 0 ? (
        <BuscaVazia texto="Tente escrever de outro jeito ou buscar outra matéria." />
      ) : (
        <div className="tr-grade">
          {(resultados ? resultados.discs : DISCIPLINAS).map((d, i) => (
            <motion.button
              key={d.id}
              type="button"
              className="tr-disc"
              style={{ '--cor': d.cor } as React.CSSProperties}
              onClick={() => setDisc(d)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.025 }}
            >
              <Hexagono cor={d.cor} img={d.arte} tam={84} />
              <b>{d.nome}</b>
            </motion.button>
          ))}
          {resultados?.topicos.map(({ d, t }) => (
            <CardTopico
              key={d.id + t.id}
              disciplina={d.nome}
              cor={d.cor}
              nome={t.nome}
              temFilhos={!!t.filhos}
              aoTreinar={() => treinar(d.nome, t.nome)}
              aoVerMais={() => tela('topico', { disc: d.id, ano: '6º', topico: t.id })}
            />
          ))}
        </div>
      )}

      <FolhaBaixo aberta={!!disc} onFechar={() => setDisc(null)} rotulo="Escolha um ano escolar">
        {disc && (
          <div className="tr-anos">
            <h2>Escolha um ano escolar</h2>
            <p>Veja os tópicos disponíveis pra treinar em cada ano.</p>
            <div className="tr-anos__lista">
              {ANOS.map((a) => (
                <button
                  key={a}
                  type="button"
                  className="tr-ano"
                  style={{ '--cor': disc.cor } as React.CSSProperties}
                  aria-label={`${a} ano`}
                  onClick={() => {
                    setDisc(null)
                    tela('explorar', { disc: disc.id, ano: a })
                  }}
                >
                  <Hexagono cor={disc.cor} tam={64}>
                    {a}
                  </Hexagono>
                </button>
              ))}
            </div>
          </div>
        )}
      </FolhaBaixo>
    </div>
  )
}

/* =====================================================================
   Banner da disciplina (Explorar e Tópico interno)
   ===================================================================== */
function Banner({ d, ano, titulo, trilha, feitos }: { d: Disciplina; ano: string; titulo?: string; trilha?: { rot: string; ir?: () => void }[]; feitos: number }) {
  return (
    <section className="tr-banner" style={{ '--cor': d.cor } as React.CSSProperties}>
      <Hexagono cor={d.cor} img={d.arte} tam={76} className="tr-hex--banner" />
      <div className="tr-banner__txt">
        {trilha && (
          <nav className="tr-banner__trilha" aria-label="Caminho do tópico">
            {trilha.map((t, i) => (
              <span key={i}>
                {i > 0 && <ChevronRight />}
                {t.ir ? (
                  <button type="button" onClick={t.ir}>
                    {t.rot}
                  </button>
                ) : (
                  <b>{t.rot}</b>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1>{titulo ?? `${d.nome} ${ano} ano`}</h1>
      </div>
      <div className="tr-banner__selo">
        <img src={arte('treinos/trofeu-estrela')} alt="" />
        <span>{feitos > 0 ? `Você já fez ${feitos} ${feitos === 1 ? 'treino' : 'treinos'}!` : 'Você ainda não possui treinos.'}</span>
      </div>
    </section>
  )
}

/** faixa horizontal rolável com seta → */
function Faixa({ children, rotulo }: { children: React.ReactNode; rotulo: string }) {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div className="tr-faixa">
      <div className="tr-faixa__trilho" ref={ref} role="list" aria-label={rotulo}>
        {children}
      </div>
      <button type="button" className="tr-faixa__seta" aria-label="Ver mais" onClick={() => ref.current?.scrollBy({ left: 280, behavior: 'smooth' })}>
        <ArrowRight />
      </button>
    </div>
  )
}

/* =====================================================================
   Explorar tópicos da disciplina/ano
   ===================================================================== */
export function Explorar({ discId, ano, buscaInicial = '', abertoInicial, feitosForcado }: { discId: string; ano: string; buscaInicial?: string; abertoInicial?: string; feitosForcado?: number }) {
  const { tela } = useSquad()
  const treinar = useTreinar()
  const [m] = useModulo<EstadoTreinos>('treinos', ESTADO_INICIAL)
  const d = DISC[discId] ?? DISC.matematica
  const unidades = ARVORE[d.id] ?? []
  const [q, setQ] = useState(buscaInicial)
  const [aberto, setAberto] = useState<string | null>(abertoInicial ?? null)
  const [sorteio, setSorteio] = useState(false)
  const feitos = feitosForcado ?? m.feitos[`${d.id}-${ano}`] ?? 0
  const termo = simples(q)
  const achados = termo ? todosTopicos(d.id).filter((x) => simples(x.topico.nome).includes(termo)) : null
  const folhas = useMemo(() => todosTopicos(d.id).filter((x) => !x.topico.filhos && x.caminho.length === 0), [d.id])
  const recomendados = folhas.slice(0, 6)
  const card = (t: Topico) => (
    <CardTopico key={t.id} disciplina={d.nome} cor={d.cor} nome={t.nome} temFilhos={!!t.filhos} aoTreinar={() => treinar(d.nome, t.nome, ano)} aoVerMais={() => tela('topico', { disc: d.id, ano, topico: t.id })} />
  )
  return (
    <div className="sq-pagina tr-pagina">
      <button type="button" className="tr-voltar" onClick={() => tela('disciplinas')}>
        <ArrowLeft /> Voltar para Seleção da Disciplina
      </button>
      <Banner d={d} ano={ano} feitos={feitos} />

      <h2 className="tr-h2">Recomendado pra você</h2>
      <Faixa rotulo="Tópicos recomendados">
        <div className="tr-topico tr-topico--sorte" role="listitem">
          <img src={arte('home/treino-surpresa-dados')} alt="" />
          <b className="tr-topico__nome">Escolha aleatória</b>
          <Botao v="amarelo" t="p" cheio ic={<Shuffle />} onClick={() => setSorteio(true)}>
            Sortear
          </Botao>
        </div>
        {recomendados.map((x) => (
          <div key={x.topico.id} role="listitem" className="tr-faixa__item">
            {card(x.topico)}
          </div>
        ))}
      </Faixa>

      <hr className="tr-sep" />
      <h2 className="tr-h2">O que vamos treinar?</h2>
      <Busca valor={q} onChange={setQ} placeholder="Buscar tema ou assunto" rotulo="Buscar tema ou assunto" />
      {achados ? (
        achados.length === 0 ? (
          <BuscaVazia texto="Tente escrever de outro jeito ou veja matérias disponíveis." />
        ) : (
          <>
            <p className="tr-contagem">Mostrando {achados.length} {achados.length === 1 ? 'resultado' : 'resultados'}</p>
            <div className="tr-grade">{achados.map((x) => card(x.topico))}</div>
          </>
        )
      ) : (
        <div className="tr-acordeoes">
          {unidades.map((u) => {
            const on = aberto === u.id
            return (
              <div key={u.id} className={cx('tr-acord', on && 'tr-acord--on')}>
                <button type="button" className="tr-acord__cab" aria-expanded={on} onClick={() => setAberto(on ? null : u.id)}>
                  <Hexagono cor={d.cor} img={d.arte} tam={30} />
                  <b>{u.nome}</b>
                  <small>{u.topicos.length} tópicos</small>
                  <ChevronDown />
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div className="tr-acord__corpo" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                      <Faixa rotulo={`Tópicos de ${u.nome}`}>
                        {u.topicos.map((t) => (
                          <div key={t.id} role="listitem" className="tr-faixa__item">
                            {card(t)}
                          </div>
                        ))}
                      </Faixa>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      )}
      <Roleta
        aberta={sorteio}
        onFechar={() => setSorteio(false)}
        pares={folhas.map((x) => ({ disciplina: d.nome, topico: x.topico.nome, cor: d.cor }))}
        aoComecar={(p) => {
          setSorteio(false)
          treinar(p.disciplina, p.topico, ano)
        }}
      />
    </div>
  )
}

/* =====================================================================
   Tópico interno (tópico-pai)
   ===================================================================== */
export function TopicoInterno({ discId, ano, topicoId }: { discId: string; ano: string; topicoId: string }) {
  const { tela } = useSquad()
  const treinar = useTreinar()
  const [m] = useModulo<EstadoTreinos>('treinos', ESTADO_INICIAL)
  const d = DISC[discId] ?? DISC.matematica
  const achado = acharTopico(d.id, topicoId) ?? acharTopico('matematica', 'porcentagem')!
  const { topico, caminho, unidade } = achado
  const filhos = topico.filhos ?? []
  const trilha = [
    { rot: `${d.nome} ${ano} ano`, ir: () => tela('explorar', { disc: d.id, ano }) },
    { rot: unidade.nome, ir: () => tela('explorar', { disc: d.id, ano, aberto: unidade.id }) },
    ...caminho.map((c) => ({ rot: c.nome, ir: () => tela('topico', { disc: d.id, ano, topico: c.id }) })),
    { rot: topico.nome },
  ]
  return (
    <div className="sq-pagina tr-pagina">
      <button type="button" className="tr-voltar" onClick={() => tela('disciplinas')}>
        <ArrowLeft /> Voltar para Seleção da Disciplina
      </button>
      <Banner d={d} ano={ano} titulo={topico.nome} trilha={trilha} feitos={m.feitos[`${d.id}-${ano}`] ?? 0} />
      <h2 className="tr-h2">Tópicos de {topico.nome}</h2>
      <p className="tr-contagem">Mostrando {filhos.length} resultados</p>
      <div className="tr-grade">
        {filhos.map((t) => (
          <CardTopico key={t.id} disciplina={d.nome} cor={d.cor} nome={t.nome} temFilhos={!!t.filhos} aoTreinar={() => treinar(d.nome, t.nome, ano)} aoVerMais={() => tela('topico', { disc: d.id, ano, topico: t.id })} />
        ))}
      </div>
    </div>
  )
}
