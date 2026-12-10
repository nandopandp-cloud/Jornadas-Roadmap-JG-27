// Etapa 3 · Tópicos (abas por disciplina, busca, filtros, acordeões, gaveta e sobreposições).
import { ChevronDown, ChevronRight, Eye, FileText, Files, ListChecks, NotebookPen, Plus, Search, Star, Target, Trash2, X, BookOpenText } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ANOS_EF, CATALOGO, DISCIPLINAS, EXEMPLOS, LIMITE_DISCIPLINAS, disc, type Disc, type Topico, type Unidade } from './data'
import { TIPOS_QUESTAO, achatar, anoNum, buscaCasa, contaTopicos, passaTipo, plural, topico, totalTopicos, type TipoQuestao } from './logica'
import { Botao, Caixa, Cheia, ComDica, Dialogo, Painel, Rodape, arte, useIni, useL } from './ui'

const chaveU = (d: Disc, u: Unidade) => `${d}|${u.nome}|${u.ano}`
/** a primeira unidade de cada disciplina já vem aberta e carregada */
const PRIMEIRAS = (Object.keys(CATALOGO) as Disc[]).map((d) => chaveU(d, CATALOGO[d][0]))

/** mantém os tópicos que passam no filtro de tipo (ou que têm subtópicos que passam) */
function filtrar(ts: Topico[], tipo: TipoQuestao): Topico[] {
  if (tipo === 'todos') return ts
  const out: Topico[] = []
  for (const tp of ts) {
    const subs = tp.subs ? filtrar(tp.subs, tipo) : undefined
    if ((!tp.grupo && passaTipo(tp, tipo)) || (subs && subs.length)) out.push({ ...tp, subs })
  }
  return out
}

function textoAnos(anos: number[]) {
  if (anos.length === 1) return `no ${anos[0]}º ano`
  if (anos.length >= 9) return 'em todos os anos'
  return 'nos anos selecionados'
}

/** destaca o termo buscado no nome */
function Marca({ txt, q }: { txt: string; q: string }) {
  const n = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  const i = q.trim() ? n(txt).indexOf(n(q.trim())) : -1
  if (i < 0) return <>{txt}</>
  const f = i + q.trim().length
  return (
    <>
      {txt.slice(0, i)}
      <mark className="lm-mk">{txt.slice(i, f)}</mark>
      {txt.slice(f)}
    </>
  )
}

export function TelaTopicos() {
  const { e, set, ir, toast } = useL()
  const ini = useIni()
  const anoLicao = anoNum(e.config.ano)
  const [aba, setAba] = useState<Disc>(() => (ini === 'remover' ? 'historia' : e.disciplinas[0]))
  const [busca, setBusca] = useState(ini === 'busca' ? 'frações' : '')
  const [tipo, setTipo] = useState<TipoQuestao>('todos')
  const [anos, setAnos] = useState<number[]>([anoLicao])
  const [abertos, setAbertos] = useState<Set<string>>(() => new Set(ini === 'algebra' ? [...PRIMEIRAS, 'matematica|Álgebra|6'] : PRIMEIRAS))
  const [carregados, setCarregados] = useState<Set<string>>(() => new Set(PRIMEIRAS))
  const [expand, setExpand] = useState<Set<string>>(() => new Set(ini === 'arvore' ? ['m-conj', 'm-milhoes'] : []))
  const [chip, setChip] = useState<string | null>(null)
  const [sob, setSob] = useState<{ k: 'tipo' | 'anos' | 'gaveta' | 'add' | 'rem' | 'exemplos'; p?: string } | null>(() => {
    if (ini === 'filtro-tipo') return { k: 'tipo' }
    if (ini === 'filtro-anos') return { k: 'anos' }
    if (ini === 'gaveta') return { k: 'gaveta' }
    if (ini === 'adicionar') return { k: 'add' }
    if (ini === 'remover') return { k: 'rem', p: 'historia' }
    if (ini === 'exemplos') return { k: 'exemplos', p: 'm-piramides' }
    return null
  })
  const corpo = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  // aba sempre válida
  const abaOk = e.disciplinas.includes(aba) ? aba : e.disciplinas[0]
  const d = disc(abaOk)
  const sel = e.topicos[abaOk] ?? []
  const total = totalTopicos(e)
  const faltam = e.disciplinas.filter((x) => !(e.topicos[x]?.length))

  // carregamento simulado ao abrir uma unidade pela primeira vez
  useEffect(() => {
    for (const k of abertos)
      if (!carregados.has(k)) {
        const t = window.setTimeout(() => setCarregados((s) => new Set(s).add(k)), 1500)
        timers.current.push(t)
      }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abertos])
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])
  useEffect(() => {
    if (ini === 'erro') proximo()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const unidades = useMemo(
    () =>
      (CATALOGO[abaOk] ?? [])
        .filter((u) => anos.includes(u.ano))
        .map((u) => ({ ...u, objetos: u.objetos.map((o) => ({ ...o, topicos: filtrar(o.topicos, tipo) })).filter((o) => o.topicos.length) }))
        .filter((u) => u.objetos.length),
    [abaOk, anos, tipo],
  )

  const toggle = (id: string) =>
    set((x) => {
      const l = x.topicos[abaOk] ?? []
      if (l.includes(id)) {
        x.topicos[abaOk] = l.filter((i) => i !== id)
        delete x.conteudos[id]
      } else x.topicos[abaOk] = [...l, id]
    })

  const proximo = () => {
    if (!faltam.length) return ir(4)
    toast('erro', 'Ainda não dá para avançar', 'Cada disciplina precisa de pelo menos um tópico. Escolha os tópicos que faltam ou remova a disciplina pelo X da aba.')
  }

  const abrirUnidade = (k: string, rolar = false) => {
    setAbertos((s) => {
      const n = new Set(s)
      if (n.has(k) && !rolar) n.delete(k)
      else n.add(k)
      return n
    })
    if (rolar)
      window.setTimeout(() => {
        const el = corpo.current?.querySelector(`[data-u="${CSS.escape(k)}"]`)
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 30)
  }

  // ----- busca -----
  const resultados = useMemo(() => {
    if (!busca.trim()) return null
    const acha = (us: Unidade[]) =>
      us.flatMap((u) =>
        u.objetos.flatMap((o) => achatar(filtrar(o.topicos, tipo)).filter((tp) => buscaCasa(tp, busca)).map((tp) => ({ tp, u, o: o.nome }))),
      )
    const aqui = acha((CATALOGO[abaOk] ?? []).filter((u) => anos.includes(u.ano)))
    const fora = acha((CATALOGO[abaOk] ?? []).filter((u) => !anos.includes(u.ano)))
    return { aqui, fora }
  }, [busca, abaOk, anos, tipo])

  const Linha = ({ tp, nivel = 0, caminho }: { tp: Topico; nivel?: number; caminho?: string }) => {
    const aberto = expand.has(tp.id)
    const temSub = !!tp.subs?.length
    const on = sel.includes(tp.id)
    const seta = temSub ? (
      <button
        type="button"
        className="lm-top__seta"
        aria-label={aberto ? 'Recolher subtópicos' : 'Ver subtópicos'}
        aria-expanded={aberto}
        onClick={() =>
          setExpand((s) => {
            const n = new Set(s)
            if (n.has(tp.id)) n.delete(tp.id)
            else n.add(tp.id)
            return n
          })
        }
      >
        {aberto ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>
    ) : (
      <span />
    )
    return (
      <div>
        <div className={`lm-top ${nivel ? 'is-sub' : ''}`} style={nivel ? { paddingLeft: 6 + nivel * 14 } : undefined}>
          {seta}
          {tp.grupo ? <span /> : <Caixa on={on} rotulo={tp.nome} onClick={() => toggle(tp.id)} />}
          <div style={{ minWidth: 0 }}>
            {tp.grupo ? (
              <>
                <div className="lm-grupo">{tp.nome}</div>
                <div className="lm-top__meta">
                  <span className="lm-selo">{plural(tp.subs?.length ?? 0, 'tópico', 'tópicos')}</span>
                </div>
                <span className="lm-grupo__av">Sem questões: só agrupa tópicos</span>
              </>
            ) : (
              <>
                <div className="lm-top__nome" onClick={() => toggle(tp.id)}>
                  <Marca txt={tp.nome} q={busca} />
                </div>
                {caminho && <div className="lm-cam">{caminho}</div>}
                <div className="lm-top__meta">
                  {temSub && <span className="lm-selo">{plural(tp.subs!.length, 'subtópico', 'subtópicos')}</span>}
                  <Bncc cod={tp.bncc} q={busca} />
                  <ComDica className="lm-ind" texto={`${tp.q} questões neste tópico`}>
                    <ListChecks size={14} /> {tp.q}
                  </ComDica>
                  <span style={{ display: 'inline-flex', gap: 4 }}>
                    <ComDica className={`lm-tipo lm-tipo--obj ${tp.obj ? '' : 'is-zero'}`} texto={tp.obj ? `Este tópico tem ${tp.obj} questões objetivas: o estudante escolhe entre alternativas.` : 'Este tópico não tem questões objetivas.'}>
                      <Target size={12} />
                    </ComDica>
                    <ComDica className={`lm-tipo lm-tipo--dis ${tp.dis ? '' : 'is-zero'}`} texto={tp.dis ? `Este tópico tem ${tp.dis} questões discursivas: o estudante escreve a resposta.` : 'Este tópico não tem questões discursivas.'}>
                      <NotebookPen size={12} />
                    </ComDica>
                    <ComDica className={`lm-tipo lm-tipo--flu ${tp.flu ? '' : 'is-zero'}`} texto={tp.flu ? `Este tópico tem ${tp.flu} questões de fluência leitora.` : 'Este tópico não tem questões de fluência leitora.'}>
                      <BookOpenText size={12} />
                    </ComDica>
                  </span>
                  <ComDica className="lm-ind" texto={tp.resumos ? plural(tp.resumos, 'resumo neste tópico', 'resumos neste tópico') : 'Este tópico ainda não tem resumo pronto.'}>
                    <FileText size={14} /> {tp.resumos}
                  </ComDica>
                </div>
              </>
            )}
          </div>
          {tp.grupo ? (
            <span />
          ) : (
            <OlhoExemplos onClick={() => setSob({ k: 'exemplos', p: tp.id })} />
          )}
        </div>
        {temSub && aberto && tp.subs!.map((s) => <Linha key={s.id} tp={s} nivel={nivel + 1} />)}
      </div>
    )
  }

  const nTipo = TIPOS_QUESTAO.find((t) => t.id === tipo)!.nome

  return (
    <>
      {/* abas das disciplinas */}
      <div className="lm-abas" role="tablist">
        <div className="lm-abas__rol">
          {e.disciplinas.map((id) => {
            const dd = disc(id)
            const on = id === abaOk
            return (
              <div key={id} className={`lm-aba ${on ? 'is-on' : 'is-mini'}`} role="tab" aria-selected={on}>
                <button type="button" style={{ display: 'flex', alignItems: 'center', gap: 6 }} onClick={() => setAba(id)} aria-label={dd.nome}>
                  <img src={arte(dd.emblema)} alt="" />
                  {on && (
                    <>
                      {dd.nome} <span className="lm-cont">{e.topicos[id]?.length ?? 0}</span>
                    </>
                  )}
                </button>
                {on && e.disciplinas.length > 1 && (
                  <ComDica className="lm-aba__x" texto="Remover disciplina" acao={() => setSob({ k: 'rem', p: id })}>
                    <X size={16} />
                  </ComDica>
                )}
              </div>
            )
          })}
        </div>
        <ComDica
          className="lm-abas__mais"
          texto="Adicionar disciplina"
          acao={() => (e.disciplinas.length >= LIMITE_DISCIPLINAS ? toast('aviso', 'A lição já tem 5 disciplinas', 'Remova uma para adicionar outra.') : setSob({ k: 'add' }))}
        >
          <Plus size={18} />
        </ComDica>
        <button type="button" className="lm-abas__gav" aria-label="Tópicos selecionados para a lição" onClick={() => setSob({ k: 'gaveta' })}>
          <FileText size={16} />
          <b>{total}</b>
        </button>
      </div>

      <div className="lm-corpo" ref={corpo}>
        <div className="lm-pg">
          <div>
            <h2 className="lm-tit">Tópicos de {d.nome}</h2>
            <p className="lm-sub" style={{ marginTop: 8 }}>
              Marque os tópicos que vão entrar na lição. Cada tópico ganha conteúdos e um quiz.
            </p>
          </div>

          <div className="lm-cartao lm-filtros">
            <label className="lm-busca">
              <Search size={16} />
              <input value={busca} placeholder="Buscar tópico ou código BNCC" aria-label="Buscar tópico ou código BNCC" onChange={(ev) => setBusca(ev.target.value)} />
              {busca && (
                <button type="button" aria-label="Limpar busca" onClick={() => setBusca('')} style={{ display: 'grid', color: 'var(--n600)' }}>
                  <X size={16} />
                </button>
              )}
            </label>
            <div className="lm-filtros__lin">
              <button type="button" className={`lm-filtro ${tipo !== 'todos' ? 'is-on' : ''}`} onClick={() => setSob({ k: 'tipo' })}>
                <span>{tipo === 'todos' ? 'Filtrar por questões' : nTipo}</span>
                <ChevronDown size={16} />
              </button>
              <button type="button" className="lm-filtro is-on" onClick={() => setSob({ k: 'anos' })}>
                <span>Anos selecionados</span>
                <span className="lm-filtro__n">
                  {anos.length}
                  <span
                    role="button"
                    aria-label="Voltar ao ano da lição"
                    onClick={(ev) => {
                      ev.stopPropagation()
                      setAnos([anoLicao])
                    }}
                    style={{ display: 'grid' }}
                  >
                    <X size={12} />
                  </span>
                </span>
                <ChevronDown size={16} />
              </button>
            </div>
          </div>

          {resultados ? (
            <Resultados
              r={resultados}
              busca={busca}
              anos={anos}
              nome={d.nome}
              limpar={() => setBusca('')}
              todosAnos={() => setAnos(ANOS_EF.map((a) => parseInt(a, 10)))}
              linha={(tp, cam) => <Linha key={tp.id} tp={tp} caminho={cam} />}
            />
          ) : unidades.length === 0 ? (
            <div className="lm-vazio">
              <span className="lm-vazio__ic">
                <Files size={26} />
              </span>
              <strong>{tipo !== 'todos' ? 'Nenhum tópico com esse tipo de questão' : 'Nenhum tópico nesses anos'}</strong>
              <p>
                {tipo !== 'todos'
                  ? `Nenhum tópico de ${d.nome} nesses anos tem questões ${tipo === 'flu' ? 'de fluência leitora' : tipo === 'obj' ? 'objetivas' : 'discursivas'}. Escolha outro tipo no filtro.`
                  : `Não há tópicos de ${d.nome} ${textoAnos(anos)}. Escolha outros anos no filtro.`}
              </p>
              <Botao v="contorno" pequeno onClick={() => (tipo !== 'todos' ? setTipo('todos') : setAnos([anoLicao]))}>
                Limpar filtro
              </Botao>
            </div>
          ) : (
            <>
              <div className="lm-chips">
                {unidades.map((u, i) => {
                  const k = chaveU(abaOk, u)
                  const on = chip ? chip === k : i === 0
                  return (
                    <button
                      key={k}
                      type="button"
                      className={`lm-chip ${on ? 'is-on' : ''}`}
                      onClick={() => {
                        setChip(k)
                        abrirUnidade(k, true)
                      }}
                    >
                      {u.nome}
                      {anos.length > 1 && <small>{u.ano}º</small>}
                      <small>{u.objetos.reduce((s, o) => s + contaTopicos(o.topicos), 0)}</small>
                    </button>
                  )
                })}
              </div>
              {unidades.map((u) => {
                const k = chaveU(abaOk, u)
                const aberto = abertos.has(k)
                const n = u.objetos.reduce((s, o) => s + contaTopicos(o.topicos), 0)
                return (
                  <section key={k} className="lm-acord" data-u={k}>
                    <button type="button" className="lm-acord__cab" aria-expanded={aberto} onClick={() => abrirUnidade(k)}>
                      <strong>{u.nome}</strong>
                      <span className="lm-selo lm-selo--ano">{u.ano}º ano</span>
                      <span className="lm-selo">{plural(n, 'tópico', 'tópicos')}</span>
                      <span>{aberto ? <ChevronDown size={18} style={{ transform: 'rotate(180deg)' }} /> : <ChevronDown size={18} />}</span>
                    </button>
                    {aberto && (
                      <div className="lm-acord__corpo">
                        {!carregados.has(k) ? (
                          <div className="lm-carreg" aria-label="Carregando tópicos">
                            <i />
                            <i />
                            <i />
                          </div>
                        ) : (
                          u.objetos.map((o) => {
                            const ids = achatar(o.topicos).map((t) => t.id)
                            const marc = ids.filter((i) => sel.includes(i)).length
                            return (
                              <div key={o.nome}>
                                <div className="lm-obj__cab">
                                  <strong>{o.nome}</strong>
                                  <span className="lm-selo">{plural(ids.length, 'tópico', 'tópicos')}</span>
                                </div>
                                <label className="lm-todos">
                                  <Caixa
                                    on={marc === ids.length}
                                    meio={marc > 0 && marc < ids.length}
                                    rotulo={`Selecionar todos de ${o.nome}`}
                                    onClick={() =>
                                      set((x) => {
                                        const l = x.topicos[abaOk] ?? []
                                        if (marc === ids.length) {
                                          x.topicos[abaOk] = l.filter((i) => !ids.includes(i))
                                          ids.forEach((i) => delete x.conteudos[i])
                                        } else x.topicos[abaOk] = [...l, ...ids.filter((i) => !l.includes(i))]
                                      })
                                    }
                                  />
                                  Selecionar todos
                                </label>
                                <div className="lm-lista">
                                  {o.topicos.map((tp) => (
                                    <Linha key={tp.id} tp={tp} />
                                  ))}
                                </div>
                              </div>
                            )
                          })
                        )}
                      </div>
                    )}
                  </section>
                )
              })}
            </>
          )}
        </div>
      </div>

      <Rodape
        ok={!faltam.length}
        onVoltar={() => ir(2)}
        onProximo={proximo}
        topo={
          <>
            <span className="lm-rodape__info">{total ? `${plural(total, 'tópico', 'tópicos')} na lição` : 'Nenhum tópico na lição'}</span>
            <div className="lm-ind-sel">
              {e.disciplinas.map((id) => {
                const n = e.topicos[id]?.length ?? 0
                return (
                  <span key={id} className={n ? 'is-ok' : ''}>
                    <img src={arte(disc(id).emblema)} alt="" />
                    {disc(id).nome} <b>{n}</b>
                  </span>
                )
              })}
            </div>
          </>
        }
      />

      {sob?.k === 'tipo' && (
        <Painel titulo="Filtrar por tipo de questão" onFechar={() => setSob(null)}>
          <div className="lm-opcoes" role="radiogroup">
            {TIPOS_QUESTAO.map((t) => (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={tipo === t.id}
                className={`lm-opcao ${tipo === t.id ? 'is-on' : ''}`}
                onClick={() => {
                  setTipo(t.id)
                  setSob(null)
                }}
              >
                <span className={`lm-radio ${tipo === t.id ? 'is-on' : ''}`} />
                {t.nome}
              </button>
            ))}
          </div>
        </Painel>
      )}
      {sob?.k === 'anos' && <PainelAnos anos={anos} setAnos={setAnos} fechar={() => setSob(null)} />}
      {sob?.k === 'gaveta' && (
        <Gaveta
          fechar={() => setSob(null)}
          escolher={(id) => {
            setAba(id)
            setSob(null)
          }}
        />
      )}
      {sob?.k === 'add' && (
        <AddDisciplina
          fechar={() => setSob(null)}
          aoAdicionar={(ids) => {
            setAba(ids[0])
            setSob(null)
          }}
        />
      )}
      {sob?.k === 'rem' && sob.p && (
        <RemoverDisciplina
          id={sob.p as Disc}
          fechar={() => setSob(null)}
          aoRemover={() => {
            setSob(null)
            setAba(e.disciplinas.find((x) => x !== sob.p)!)
          }}
        />
      )}
      {sob?.k === 'exemplos' && sob.p && <Exemplos id={sob.p} fechar={() => setSob(null)} />}
    </>
  )
}

function OlhoExemplos({ onClick }: { onClick: () => void }) {
  return (
    <ComDica className="lm-acao lm-acao--p" texto="Ver exemplos de questões" acao={onClick}>
      <Eye size={18} />
    </ComDica>
  )
}

function Bncc({ cod, q }: { cod: string; q: string }) {
  const { dica } = useL()
  return (
    <ComDica
      className="lm-bncc"
      texto={`Código BNCC ${cod}. Toque para copiar.`}
      acao={(el) => {
        navigator.clipboard?.writeText(cod).catch(() => {})
        dica(el, 'Código copiado')
      }}
    >
      <Marca txt={cod} q={q} />
    </ComDica>
  )
}

function Resultados({
  r,
  busca,
  anos,
  nome,
  limpar,
  todosAnos,
  linha,
}: {
  r: { aqui: { tp: Topico; u: Unidade; o: string }[]; fora: { tp: Topico; u: Unidade; o: string }[] }
  busca: string
  anos: number[]
  nome: string
  limpar: () => void
  todosAnos: () => void
  linha: (tp: Topico, caminho: string) => React.ReactNode
}) {
  if (!r.aqui.length)
    return (
      <div className="lm-vazio">
        <span className="lm-vazio__ic">
          <Search size={24} />
        </span>
        <strong>{r.fora.length ? 'Nenhum tópico encontrado nesses anos' : 'Nenhum tópico encontrado'}</strong>
        <p>
          {r.fora.length
            ? `Não encontramos tópicos de ${nome} para “${busca.trim()}” ${textoAnos(anos)}, mas há ${plural(r.fora.length, 'tópico', 'tópicos')} em outros anos.`
            : `Não encontramos tópicos de ${nome} para “${busca.trim()}” ${textoAnos(anos)}. Tente outra palavra-chave ou o código BNCC.`}
        </p>
        {r.fora.length ? (
          <Botao v="contorno" pequeno onClick={todosAnos}>
            Buscar em todos os anos
          </Botao>
        ) : (
          <Botao v="texto" pequeno onClick={limpar}>
            Limpar busca
          </Botao>
        )}
      </div>
    )
  const porAno = new Map<number, typeof r.aqui>()
  for (const x of r.aqui) porAno.set(x.u.ano, [...(porAno.get(x.u.ano) ?? []), x])
  return (
    <>
      <div className="lm-busca-res">
        <span>
          {plural(r.aqui.length, 'tópico encontrado', 'tópicos encontrados')} para “{busca.trim()}” {textoAnos(anos)} de {nome}.
        </span>
        <Botao v="texto" pequeno onClick={limpar}>
          Limpar busca
        </Botao>
      </div>
      {[...porAno.entries()].map(([ano, l]) => (
        <div key={ano}>
          <div className="lm-obj__cab">
            <strong style={{ letterSpacing: 1, fontSize: 12 }}>{ano}º ANO</strong>
            <span className="lm-selo">{plural(l.length, 'tópico', 'tópicos')}</span>
          </div>
          <div className="lm-lista">{l.map((x) => linha(x.tp, `${x.u.nome} › ${x.o}`))}</div>
        </div>
      ))}
    </>
  )
}

function PainelAnos({ anos, setAnos, fechar }: { anos: number[]; setAnos: (a: number[]) => void; fechar: () => void }) {
  const todos = ANOS_EF.map((a) => parseInt(a, 10))
  const tudo = todos.every((a) => anos.includes(a))
  const troca = (a: number) => {
    const n = anos.includes(a) ? anos.filter((x) => x !== a) : [...anos, a].sort((x, y) => x - y)
    if (n.length) setAnos(n)
  }
  const grupo = (titulo: string, lista: number[]) => (
    <>
      <div className="lm-opcao__grupo">{titulo}</div>
      {lista.map((a) => (
        <label key={a} className="lm-opcao">
          <Caixa on={anos.includes(a)} rotulo={`${a}º ano`} onClick={() => troca(a)} />
          {a}º ano
        </label>
      ))}
    </>
  )
  return (
    <Painel titulo="Filtrar por ano" onFechar={fechar} rodape={<Botao bloco onClick={fechar}>Ver tópicos</Botao>}>
      <div className="lm-opcoes">
        <label className="lm-opcao">
          <Caixa on={tudo} meio={!tudo && anos.length > 1} rotulo="Todos os anos" onClick={() => setAnos(tudo ? [anos[0]] : todos)} />
          Todos os anos
        </label>
        {grupo('Fundamental I (1º ao 5º ano)', [1, 2, 3, 4, 5])}
        {grupo('Fundamental II (6º ao 9º ano)', [6, 7, 8, 9])}
      </div>
    </Painel>
  )
}

function Gaveta({ fechar, escolher }: { fechar: () => void; escolher: (d: Disc) => void }) {
  const { e, set } = useL()
  return (
    <Cheia titulo="Tópicos selecionados para a lição" sub="Cada tópico vira uma parte da lição, com seus conteúdos e um quiz no final." onFechar={fechar}>
      {e.disciplinas.map((id) => {
        const dd = disc(id)
        const ts = e.topicos[id] ?? []
        return (
          <div key={id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="lm-obj__cab">
              <img src={arte(dd.emblema)} alt="" style={{ width: 24, height: 24, borderRadius: '50%' }} />
              <strong style={{ fontSize: 15, color: 'var(--fg)' }}>{dd.nome}</strong>
              <span className="lm-selo">{ts.length ? plural(ts.length, 'tópico', 'tópicos') : 'Nenhum tópico'}</span>
            </div>
            {ts.length ? (
              <div className="lm-lista" style={{ marginTop: 0 }}>
                {ts.map((tid) => {
                  const t = topico(tid)
                  return (
                    <div key={tid} className="lm-top" style={{ gridTemplateColumns: '1fr 32px', paddingLeft: 16 }}>
                      <div>
                        <div className="lm-top__nome">{t.nome}</div>
                        <div className="lm-item__meta" style={{ fontSize: 12 }}>
                          <span>{t.ano}º ano</span>
                          <span>{t.unidade}</span>
                        </div>
                      </div>
                      <ComDica
                        className="lm-acao"
                        texto="Tirar da lição"
                        acao={() =>
                          set((x) => {
                            x.topicos[id] = (x.topicos[id] ?? []).filter((i) => i !== tid)
                            delete x.conteudos[tid]
                          })
                        }
                      >
                        <Trash2 size={18} />
                      </ComDica>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="lm-vazio">
                <span className="lm-vazio__ic">
                  <Files size={26} />
                </span>
                <strong>Nenhum tópico de {dd.nome} ainda</strong>
                <p>Cada disciplina da lição precisa de pelo menos um tópico para você avançar.</p>
                <Botao pequeno onClick={() => escolher(id)}>
                  Escolher tópicos
                </Botao>
              </div>
            )}
          </div>
        )
      })}
    </Cheia>
  )
}

function AddDisciplina({ fechar, aoAdicionar }: { fechar: () => void; aoAdicionar: (ids: Disc[]) => void }) {
  const { e, set, toast } = useL()
  const [marc, setMarc] = useState<Disc[]>([])
  const livres = DISCIPLINAS.filter((d) => !e.disciplinas.includes(d.id))
  const resta = LIMITE_DISCIPLINAS - e.disciplinas.length
  return (
    <Painel
      titulo="Adicionar disciplina"
      sub={`Você pode adicionar mais ${plural(resta, 'disciplina', 'disciplinas')} à lição.`}
      onFechar={fechar}
      rodape={
        <div className="lm-rod2">
          <Botao v="texto" onClick={fechar}>
            Voltar
          </Botao>
          <Botao
            pareceDesab={!marc.length}
            onClick={() => {
              if (!marc.length) return toast('aviso', 'Escolha uma disciplina', 'Toque em um card para marcar a disciplina.')
              set((x) => void x.disciplinas.push(...marc))
              toast('ok', marc.length === 1 ? 'Disciplina adicionada' : 'Disciplinas adicionadas', `Escolha pelo menos um tópico de ${marc.map((m) => disc(m).nome).join(' e ')} para avançar.`)
              aoAdicionar(marc)
            }}
          >
            {marc.length ? `Adicionar (${marc.length})` : 'Adicionar'}
          </Botao>
        </div>
      }
    >
      <div className="lm-discs">
        {livres.map((d) => {
          const on = marc.includes(d.id)
          return (
            <button
              key={d.id}
              type="button"
              className={`lm-disc ${on ? 'is-on' : ''}`}
              aria-pressed={on}
              style={on ? { background: d.cor } : undefined}
              onClick={() => {
                if (!on && marc.length >= resta) return toast('aviso', `A lição já pode ter só mais ${plural(resta, 'disciplina', 'disciplinas')}`, 'Desmarque uma para escolher outra.')
                setMarc(on ? marc.filter((m) => m !== d.id) : [...marc, d.id])
              }}
            >
              <img src={arte(d.arte)} alt="" />
              <strong style={{ color: d.cor }}>{d.rotulo}</strong>
            </button>
          )
        })}
      </div>
    </Painel>
  )
}

function RemoverDisciplina({ id, fechar, aoRemover }: { id: Disc; fechar: () => void; aoRemover: () => void }) {
  const { e, set, toast } = useL()
  const nome = disc(id).nome
  const n = e.topicos[id]?.length ?? 0
  const texto = n
    ? n === 1
      ? 'O tópico marcado e os conteúdos que você adicionou a ele também saem da lição.'
      : `Os ${n} tópicos marcados e os conteúdos que você adicionou a eles também saem da lição.`
    : 'A disciplina sai da lição. Você pode adicioná-la de novo pelo +.'
  return (
    <Dialogo titulo={`Remover ${nome} da lição?`} texto={texto} onFechar={fechar}>
      <Botao v="texto" onClick={fechar}>
        Cancelar
      </Botao>
      <Botao
        v="perigo"
        onClick={() => {
          set((x) => {
            x.disciplinas = x.disciplinas.filter((d) => d !== id)
            for (const t of x.topicos[id] ?? []) delete x.conteudos[t]
            delete x.topicos[id]
          })
          toast('ok', 'Disciplina removida', n ? `${nome} saiu da lição com ${n === 1 ? 'o tópico marcado' : `os ${n} tópicos marcados`}.` : `${nome} saiu da lição.`)
          aoRemover()
        }}
      >
        Remover
      </Botao>
    </Dialogo>
  )
}

function Exemplos({ id, fechar }: { id: string; fechar: () => void }) {
  const t = topico(id)
  const qs = EXEMPLOS[id] ?? []
  const [notas, setNotas] = useState<Record<number, number>>({})
  return (
    <Cheia titulo={t.nome} sub="Estas são questões de exemplo deste tópico, só para você conhecer." onFechar={fechar} rodape={<Botao bloco v="contorno" onClick={fechar}>Fechar</Botao>}>
      <span className="lm-bncc" style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center' }}>
        {t.bncc}
      </span>
      {qs.length === 0 && (
        <div className="lm-vazio">
          <span className="lm-vazio__ic">
            <ListChecks size={24} />
          </span>
          <strong>Exemplos ainda não disponíveis neste protótipo</strong>
          <p>Veja os exemplos de “Pirâmides: geometria espacial e suas aplicações” ou de “As pirâmides do Egito”.</p>
        </div>
      )}
      {qs.map((q, i) => (
        <div key={i} className="lm-q">
          <div className="lm-q__cab">
            <b>Questão {i + 1}</b>
          </div>
          <p style={{ fontSize: 14 }}>{q.enunciado}</p>
          <div className="lm-estrelas">
            <span style={{ marginRight: 6 }}>Avalie a questão:</span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" aria-label={`${n} estrelas`} className={(notas[i] ?? 0) >= n ? 'is-on' : ''} onClick={() => setNotas({ ...notas, [i]: n })}>
                <Star size={16} fill={(notas[i] ?? 0) >= n ? 'currentColor' : 'none'} />
              </button>
            ))}
          </div>
          {q.alternativas.map((a, j) => (
            <div key={j} className={`lm-q__alt ${j === q.correta ? 'is-ok' : ''}`}>
              <i>{'ABCD'[j]}</i>
              {a}
            </div>
          ))}
          <div className="lm-q__resp">
            Resposta correta: Alternativa {'ABCD'[q.correta]} - {q.alternativas[q.correta]}
          </div>
        </div>
      ))}
    </Cheia>
  )
}
