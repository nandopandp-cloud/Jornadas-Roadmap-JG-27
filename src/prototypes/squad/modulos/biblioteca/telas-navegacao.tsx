// Biblioteca · Disciplina (acordeões por unidade temática + busca), Assunto (cards de tópico),
// Detalhe do Tópico (missões Resumo + Treino), Treino (motor de quiz) e Resultado do treino.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, BellRing, Check, ChevronDown, CircleX, FileText, RotateCcw, Rocket, Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Quiz, type Questao } from '../../quiz'
import { sortear } from '../../quiz/banco'
import { useSquad } from '../../nucleo/estado'
import { Arte, Barra, Botao, Modal, Segmento, cx, useConfete, Confete } from '../../nucleo/ui'
import { anoDe, useAbertoInicial, CardAssunto, CardTopico, discDe, Faixa, HexIcone, progAssunto, progTopico, progUnidade, SemResultados, useBib, useNav, VoltarBt } from './comum'
import { acharAssunto, acharTopico, ANOS, norm, SECOES, unidadesDe, type Topico } from './dados'
import { emAndamento } from './telas-home'

/* ================================================================== Disciplina */
export function Disciplina({ p }: { p: Record<string, unknown> }) {
  const [m] = useBib()
  const nav = useNav()
  const d = discDe(p.disc)
  const ano = anoDe(p.ano)
  const unidades = unidadesDe(d.id, ano)
  const [q, setQ] = useState(typeof p.q === 'string' ? p.q : '')
  const [abertas, setAbertas] = useState<string[]>(() => (p.abertas === 'todas' ? unidades.map((u) => u.id) : Array.isArray(p.abertas) ? (p.abertas as string[]) : []))
  const busca = norm(q)
  const andamento = emAndamento(m, (dd, aa) => dd === d.id && aa === ano)

  const resultados = useMemo(() => {
    if (!busca) return []
    const r: ({ tipo: 'assunto'; a: (typeof unidades)[0]['assuntos'][0]; u: string } | { tipo: 'topico'; t: Topico; u: string })[] = []
    for (const u of unidades)
      for (const a of u.assuntos) {
        if (norm(a.titulo).includes(busca) || norm(u.nome).includes(busca)) r.push({ tipo: 'assunto', a, u: u.nome })
        for (const t of a.topicos) if (norm(t.titulo).includes(busca)) r.push({ tipo: 'topico', t, u: `${u.nome} · ${a.titulo}` })
      }
    return r
  }, [busca, unidades])

  const alterna = (id: string) => setAbertas((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))

  return (
    <div className="sq-pagina bib">
      <VoltarBt onClick={() => nav.inicio()}>Voltar para Biblioteca</VoltarBt>
      <Faixa
        d={d}
        titulo={`${d.nome} ${ano}º ano`}
        acoes={
          <div className="bib-faixa__anos" aria-label="Trocar ano escolar">
            <Segmento itens={ANOS.map((a) => ({ id: String(a), rot: `${a}º` }))} valor={String(ano)} onChange={(v) => nav.disciplina(d.id, Number(v))} />
          </div>
        }
      />

      {unidades.length === 0 ? (
        <EmBreve
          titulo={`${d.nome} do ${ano}º ano está chegando!`}
          texto="Nossa equipe está preparando resumos e treinos para este ano. Enquanto isso, que tal explorar o 6º ano?"
          acoes={
            <>
              <Botao onClick={() => nav.disciplina(d.id, 6)}>Ver 6º ano</Botao>
              <Botao v="neutro" onClick={() => nav.inicio()}>
                Outras disciplinas
              </Botao>
            </>
          }
        />
      ) : (
        <>
          {andamento.length > 0 && !busca && (
            <section className="bib-secao">
              <h2 className="bib-h2">Continue estudando</h2>
              <div className="bib-faixa-rola">
                {andamento.map((l, i) => (
                  <CardTopico key={l.topico!.id} i={i} d={l.disc} t={l.topico!} sub={l.assunto.titulo} onClick={() => nav.topico(l.topico!.id)} />
                ))}
              </div>
            </section>
          )}

          <section className="bib-secao">
            <h2 className="bib-h2">Escolha um assunto para estudar</h2>
            <label className={cx('bib-busca', 'bib-busca--p', busca && 'bib-busca--ativa')}>
              <Search />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar tema ou assunto" aria-label="Buscar tema ou assunto" />
              {q && (
                <button type="button" aria-label="Limpar busca" className="bib-busca__limpar" onClick={() => setQ('')}>
                  <CircleX />
                </button>
              )}
            </label>

            {busca ? (
              <>
                <p className="bib-contagem">
                  Mostrando <b>{resultados.length} {resultados.length === 1 ? 'resultado' : 'resultados'}</b>
                </p>
                {resultados.length === 0 ? (
                  <SemResultados titulo="Não encontramos o que você procurou." />
                ) : (
                  <div className="bib-grade4">
                    {resultados.map((r, i) =>
                      r.tipo === 'assunto' ? (
                        <CardAssunto key={'a' + r.a.id} i={i} d={d} a={r.a} sub={r.u} onClick={() => nav.assunto(d.id, ano, r.a.id)} />
                      ) : (
                        <CardTopico key={'t' + r.t.id} i={i} d={d} t={r.t} sub={r.u} onClick={() => nav.topico(r.t.id)} />
                      ),
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="bib-acordeoes">
                {unidades.map((u) => {
                  const aberta = abertas.includes(u.id)
                  const pr = progUnidade(m, u)
                  return (
                    <div key={u.id} className={cx('bib-acordeao', aberta && 'bib-acordeao--aberto')}>
                      <button type="button" className="bib-acordeao__cab" aria-expanded={aberta} onClick={() => alterna(u.id)}>
                        <HexIcone d={d} tam={30} />
                        <b>{u.nome}</b>
                        <span className="bib-acordeao__barra">
                          <Barra valor={pr.feitos} max={Math.max(1, pr.total)} cor={d.cor} />
                        </span>
                        <ChevronDown className="bib-acordeao__seta" />
                      </button>
                      <AnimatePresence initial={false}>
                        {aberta && (
                          <motion.div key="c" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} style={{ overflow: 'hidden' }}>
                            <Carrossel>
                              {u.assuntos.map((a, i) => (
                                <CardAssunto key={a.id} i={i} largura d={d} a={a} onClick={() => nav.assunto(d.id, ano, a.id)} />
                              ))}
                            </Carrossel>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

function Carrossel({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ ini: true, fim: false })
  const medir = () => {
    const el = ref.current
    if (!el) return
    setPos({ ini: el.scrollLeft < 8, fim: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
  }
  useEffect(() => {
    medir()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [])
  const rolar = (dir: number) => ref.current?.scrollBy({ left: dir * (ref.current.clientWidth - 80), behavior: 'smooth' })
  return (
    <div className="bib-carrossel">
      <div className="bib-carrossel__trilho" ref={ref} onScroll={medir}>
        {children}
      </div>
      {!pos.ini && (
        <button type="button" className="bib-carrossel__seta bib-carrossel__seta--esq" aria-label="Anteriores" onClick={() => rolar(-1)}>
          <ArrowLeft />
        </button>
      )}
      {!pos.fim && (
        <button type="button" className="bib-carrossel__seta" aria-label="Próximos" onClick={() => rolar(1)}>
          <ArrowRight />
        </button>
      )}
    </div>
  )
}

function EmBreve({ titulo, texto, acoes }: { titulo: string; texto: string; acoes?: ReactNode }) {
  return (
    <motion.div className="bib-breve-box" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <motion.div className="bib-breve-box__arte" animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}>
        <Arte n="biblioteca/estante-livros" />
      </motion.div>
      <span className="bib-breve">Em breve</span>
      <h2>{titulo}</h2>
      <p>{texto}</p>
      <div className="bib-breve-box__acoes">{acoes}</div>
    </motion.div>
  )
}

/* ================================================================== Assunto */
export function AssuntoTela({ p }: { p: Record<string, unknown> }) {
  const { aviso } = useSquad()
  const [m] = useBib()
  const nav = useNav()
  const d = discDe(p.disc)
  const ano = anoDe(p.ano)
  const l = acharAssunto(d.id, ano, String(p.assunto ?? 'sistemas-numeracao-decimal')) ?? acharAssunto('matematica', 6, 'sistemas-numeracao-decimal')!
  const a = l.assunto
  const pa = progAssunto(m, a)
  return (
    <div className="sq-pagina bib">
      <VoltarBt onClick={() => nav.disciplina(l.disc.id, l.ano, { abertas: [l.unidade.id] })}>Voltar para {l.disc.curto}</VoltarBt>
      <Faixa
        d={l.disc}
        titulo={a.titulo}
        trilha={[{ rot: `${l.disc.nome} ${l.ano}º ano`, ir: () => nav.disciplina(l.disc.id, l.ano) }, { rot: l.unidade.nome, ir: () => nav.disciplina(l.disc.id, l.ano, { abertas: [l.unidade.id] }) }, { rot: a.titulo }]}
      />
      {pa.emBreve ? (
        <EmBreve
          titulo="Este assunto chega em breve!"
          texto={`Estamos preparando ${a.previstos ?? 'novos'} tópicos de “${a.titulo}”, com resumos e treinos. Quer que a gente avise quando estiver pronto?`}
          acoes={
            <>
              <Botao ic={<BellRing />} onClick={() => aviso('ok', 'Combinado!', `Vamos avisar quando “${a.titulo}” chegar na Biblioteca.`)}>
                Me avise
              </Botao>
              <Botao v="neutro" onClick={() => nav.disciplina(l.disc.id, l.ano, { abertas: [l.unidade.id] })}>
                Ver outros assuntos
              </Botao>
            </>
          }
        />
      ) : (
        <section className="bib-secao">
          <h2 className="bib-h2">Escolha um tópico para estudar</h2>
          <p className="bib-contagem">
            Mostrando <b>{a.topicos.length} resultados</b>
          </p>
          <div className="bib-grade4">
            {a.topicos.map((t, i) => (
              <CardTopico key={t.id} i={i} d={l.disc} t={t} onClick={() => nav.topico(t.id)} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

/* ================================================================== Tópico */
export function TopicoTela({ p }: { p: Record<string, unknown> }) {
  const [m] = useBib()
  const nav = useNav()
  const l = acharTopico(String(p.topico ?? 'comparacao-decimais')) ?? acharTopico('comparacao-decimais')!
  const t = l.topico
  const pr = m.topicos[t.id]
  const pt = progTopico(m, t)
  const nSec = t.secoes?.length ?? SECOES
  const lidas = pr?.vistas.length ?? 0
  const resumoFeito = lidas >= nSec
  const treinoFeito = !!pr?.treino
  const [fim, setFim] = useAbertoInicial(!!p.fim && pt.completo)
  const { aviso } = useSquad()
  useEffect(() => {
    if (p.fim && !pt.completo) aviso('info', 'Falta pouco!', resumoFeito ? 'Faça o treino para completar o tópico.' : 'Termine o resumo para completar o tópico.')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [confete, soltar] = useConfete()
  const [expandir, setExpandir] = useState(false)
  useEffect(() => {
    if (!fim) return
    const k = window.setTimeout(soltar, 150)
    return () => window.clearTimeout(k)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fim])

  return (
    <div className="sq-pagina bib">
      <VoltarBt onClick={() => nav.assunto(l.disc.id, l.ano, l.assunto.id)}>Voltar</VoltarBt>
      <Faixa
        d={l.disc}
        titulo={t.titulo}
        trilha={[
          { rot: `${l.disc.nome} ${l.ano}º ano`, ir: () => nav.disciplina(l.disc.id, l.ano) },
          ...(expandir ? [{ rot: l.unidade.nome, ir: () => nav.disciplina(l.disc.id, l.ano, { abertas: [l.unidade.id] }) }, { rot: l.assunto.titulo, ir: () => nav.assunto(l.disc.id, l.ano, l.assunto.id) }] : [{ rot: '•••', ir: () => setExpandir(true) }]),
          { rot: t.titulo },
        ]}
      />

      <motion.section className="bib-prog" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="bib-h2">Seu progresso no tópico</h2>
        <Barra valor={pt.feitos} max={pt.total} cor={l.disc.cor} grande />
        <span className="bib-mini">
          {pt.feitos} de {pt.total} conteúdos concluídos
        </span>
      </motion.section>

      <hr className="bib-sep" />
      <h2 className="bib-h2">Missões</h2>
      <div className="bib-missoes">
        <Missao
          ic={<FileText />}
          feito={resumoFeito}
          destaque={pt.feitos === 0}
          titulo="Resumo"
          meta={
            <>
              <span>
                {lidas} de {nSec} seções
              </span>
              <span className="bib-missao__barra">
                <Barra valor={lidas} max={nSec} cor={l.disc.cor} />
              </span>
            </>
          }
          acoes={
            resumoFeito ? (
              <Botao v="contorno" t="p" icFim={<RotateCcw />} onClick={() => nav.resumo(t.id, 0)}>
                Revisar
              </Botao>
            ) : (
              <Botao t="p" onClick={() => nav.resumo(t.id)}>
                {lidas > 0 ? 'Continuar' : 'Começar'}
              </Botao>
            )
          }
        />
        <Missao
          ic={<Rocket />}
          feito={treinoFeito}
          titulo="Treino"
          meta={treinoFeito ? <span>{pr!.treino!.acertos} de {pr!.treino!.total} acertos</span> : <span>5 questões</span>}
          acoes={
            treinoFeito ? (
              <>
                <Botao v="contorno" t="p" icFim={<RotateCcw />} onClick={() => nav.treino(t.id)}>
                  Refazer
                </Botao>
                <Botao v="contorno" t="p" onClick={() => nav.resultado(t.id)}>
                  Resultado
                </Botao>
              </>
            ) : (
              <Botao t="p" onClick={() => nav.treino(t.id)}>
                Começar
              </Botao>
            )
          }
        />
      </div>

      <Modal aberto={fim} onFechar={() => setFim(false)} centro rotulo="Tópico concluído">
        <div className="bib-livros">
          <Arte n="comum/sidebar/biblioteca.svg" />
          <span>
            <Check />
          </span>
        </div>
        <h2 className="sq-h2">Você terminou todos os conteúdos deste tópico!</h2>
        <p className="sq-sub">Sempre que quiser, volte para revisitar os resumos.</p>
        <Botao cheio onClick={() => setFim(false)}>
          Entendi
        </Botao>
      </Modal>
      <Confete ativo={confete} />
    </div>
  )
}

function Missao({ ic, feito, destaque, titulo, meta, acoes }: { ic: ReactNode; feito: boolean; destaque?: boolean; titulo: string; meta?: ReactNode; acoes: ReactNode }) {
  return (
    <motion.div className={cx('bib-missao', destaque && 'bib-missao--destaque')} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>
      <span className={cx('bib-missao__ic', feito && 'bib-missao__ic--feito')}>{feito ? <Check /> : ic}</span>
      <b className="bib-missao__tit">{titulo}</b>
      <span className="bib-missao__meta">{meta}</span>
      <span className="bib-missao__acoes">
        {destaque && (
          <motion.span className="bib-balao" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: [0, -3, 0] }} transition={{ y: { repeat: Infinity, duration: 2 } }}>
            Comece agora!
          </motion.span>
        )}
        {acoes}
      </span>
    </motion.div>
  )
}

/* ================================================================== Treino */
export function TreinoTela({ p }: { p: Record<string, unknown> }) {
  const [, setM] = useBib()
  const nav = useNav()
  const l = acharTopico(String(p.topico ?? 'comparacao-decimais')) ?? acharTopico('comparacao-decimais')!
  const t = l.topico
  const questoes = useMemo<Questao[]>(() => {
    const proprias = t.treino ?? []
    const falta = Math.max(0, 5 - proprias.length)
    return [...proprias.slice(0, 5), ...(falta ? sortear(l.disc.nome, falta) : [])]
  }, [t, l.disc.nome])
  return (
    <Quiz
      questoes={questoes}
      titulo={`Treino · ${t.titulo}`}
      etiqueta={l.disc.nome}
      topico={t.titulo}
      rotuloFinal="Voltar ao tópico"
      demo
      aoSair={() => nav.topico(t.id)}
      aoTerminar={(r) => {
        setM((x) => {
          const pr = (x.topicos[t.id] ??= { vistas: [], atual: 0, quando: Date.now() })
          pr.treino = { acertos: r.acertos, total: r.total, pontos: r.pontos }
          pr.quando = Date.now()
        })
        nav.topico(t.id, { fim: 1 })
      }}
    />
  )
}

/* ================================================================== Resultado */
export function ResultadoTela({ p }: { p: Record<string, unknown> }) {
  const [m] = useBib()
  const nav = useNav()
  const l = acharTopico(String(p.topico ?? 'comparacao-decimais')) ?? acharTopico('comparacao-decimais')!
  const t = l.topico
  const r = m.topicos[t.id]?.treino
  const pct = r ? Math.round((r.acertos / Math.max(1, r.total)) * 100) : 0
  const msg = !r ? '' : pct === 100 ? 'Gabaritou! Você domina este tópico.' : pct >= 60 ? 'Mandou bem! Revise o resumo para acertar tudo na próxima.' : 'Bora revisar o resumo e tentar de novo?'
  return (
    <div className="sq-pagina bib">
      <VoltarBt onClick={() => nav.topico(t.id)}>Voltar para o tópico</VoltarBt>
      <Faixa d={l.disc} titulo="Resultado do treino" trilha={[{ rot: `${l.disc.nome} ${l.ano}º ano`, ir: () => nav.disciplina(l.disc.id, l.ano) }, { rot: t.titulo, ir: () => nav.topico(t.id) }, { rot: 'Resultado' }]} />
      {!r ? (
        <EmBreve
          titulo="Você ainda não fez este treino"
          texto="Responda as questões do treino para ver seu resultado aqui."
          acoes={<Botao onClick={() => nav.treino(t.id)}>Fazer treino</Botao>}
        />
      ) : (
        <motion.section className="bib-res" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="bib-res__anel" style={{ '--p': `${pct}%`, '--cor': l.disc.cor } as CSSProperties}>
            <span>
              <b>{r.acertos}</b>/{r.total}
            </span>
          </div>
          <div className="bib-res__txt">
            <span className="bib-mini">{t.titulo}</span>
            <h2 className="sq-h2">{msg}</h2>
            <div className="bib-res__nums">
              <span>
                <b>{pct}%</b> de acerto
              </span>
              <span>
                <b>+{r.pontos}</b> pontos
              </span>
              <span>
                <b>{r.total - r.acertos}</b> para revisar
              </span>
            </div>
            <div className="bib-res__acoes">
              <Botao icFim={<RotateCcw />} onClick={() => nav.treino(t.id)}>
                Refazer treino
              </Botao>
              <Botao v="contorno" onClick={() => nav.resumo(t.id, 0)}>
                Revisar resumo
              </Botao>
              <Botao v="neutro" onClick={() => nav.topico(t.id)}>
                Voltar ao tópico
              </Botao>
            </div>
          </div>
        </motion.section>
      )}
    </div>
  )
}

