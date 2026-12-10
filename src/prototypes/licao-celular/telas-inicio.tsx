// Etapas 0 (Criar), 1 (Configurações iniciais) e 2 (Disciplinas).
import { CalendarDays, Check, ChevronDown, ChevronsUpDown, Clock, Ellipsis } from 'lucide-react'
import { useState } from 'react'
import { ANOS_EF, ANOS_EM, ATIVIDADES, DISCIPLINAS, ESCOLA, LIMITE_DISCIPLINAS, turmasDoAno } from './data'
import { configOk, plural } from './logica'
import { Caixa, Painel, Rodape, arte, useL } from './ui'

// ---------------- 0 · Criar ----------------
export function TelaCriar() {
  const { ir, toast } = useL()
  return (
    <div className="lm-pg" style={{ gap: 12 }}>
      <div>
        <h2 className="lm-tit2">O que você gostaria de criar?</h2>
        <p className="lm-mini" style={{ marginTop: 4 }}>
          Selecione um tipo de atividade para continuar.
        </p>
      </div>
      <div className="lm-ativs">
        {ATIVIDADES.map((a) => (
          <button
            key={a.id}
            type="button"
            aria-label={a.id === 'licao' ? 'Lição' : a.id}
            onClick={() => (a.id === 'licao' ? ir(1) : toast('aviso', 'Só a Lição está neste protótipo', 'Toque no card Lição para criar uma lição.'))}
          >
            <img src={arte(a.arte)} alt="" />
          </button>
        ))}
      </div>
    </div>
  )
}

// ---------------- 1 · Configurações iniciais ----------------
export function TelaConfig() {
  const { e, set, ir, toast } = useL()
  const c = e.config
  const [escolaAberta, setEscolaAberta] = useState(true)
  const [escolas, setEscolas] = useState(false)
  const [tocou, setTocou] = useState(false)
  const anos = c.segmento === 'EF' ? ANOS_EF : ANOS_EM
  const turmas = c.ano ? turmasDoAno(c.ano) : []
  const todas = turmas.length > 0 && turmas.every((t) => c.turmas.includes(t.id))
  const fimAntes = `${c.terminoData}T${c.terminoHora}` <= `${c.inicioData}T${c.inicioHora}`
  const ok = configOk(c) && !fimAntes

  const proximo = () => {
    setTocou(true)
    if (ok) return ir(2)
    const falta = [!c.nome.trim() && 'o nome da lição', !c.ano && 'o ano', c.ano && !c.turmas.length && 'pelo menos uma turma'].filter(Boolean) as string[]
    if (falta.length) toast('erro', 'Ainda não dá para avançar', `Falta escolher ${falta.join(', ').replace(/, ([^,]*)$/, ' e $1')}.`)
    else toast('erro', 'Confira a data de término', 'O término precisa ser depois do início.')
  }

  return (
    <>
      <div className="lm-corpo">
        <div className="lm-pg">
          <h2 className="lm-tit2">Nome</h2>
          <div className="lm-cartao">
            <label className={`lm-campo ${tocou && !c.nome.trim() ? 'is-erro' : c.nome.trim() ? 'is-ok' : ''}`}>
              <span className="lm-campo__in">
                <input
                  value={c.nome}
                  maxLength={255}
                  placeholder="Nome da lição"
                  aria-label="Nome da lição"
                  onChange={(ev) => set((x) => void (x.config.nome = ev.target.value))}
                />
                {c.nome && <span className="lm-campo__cont">{c.nome.length}/255</span>}
              </span>
              {tocou && !c.nome.trim() ? <span className="lm-campo__erro">Dê um nome à lição.</span> : <span className="lm-campo__ajuda">Ex: Lição sobre frações</span>}
            </label>
          </div>

          <h2 className="lm-tit2">Escola, ano e turma</h2>
          <div className="lm-cartao" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="lm-seg" role="tablist">
              {(['EF', 'EM'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  role="tab"
                  aria-selected={c.segmento === s}
                  className={c.segmento === s ? 'is-on' : ''}
                  onClick={() =>
                    set((x) => {
                      if (x.config.segmento === s) return
                      x.config.segmento = s
                      x.config.ano = null
                      x.config.turmas = []
                    })
                  }
                >
                  {s === 'EF' ? 'Ensino Fundamental' : 'Ensino Médio'}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <span>Em qual ano gostaria de aplicar?</span>
              <div className="lm-anos">
                {anos.map((a) => (
                  <button
                    key={a}
                    type="button"
                    className={c.ano === a ? 'is-on' : ''}
                    aria-pressed={c.ano === a}
                    onClick={() =>
                      set((x) => {
                        if (x.config.ano === a) return
                        x.config.ano = a
                        x.config.turmas = []
                      })
                    }
                  >
                    {a}
                    {c.ano === a && c.turmas.length > 0 && <b>{c.turmas.length}</b>}
                  </button>
                ))}
              </div>
              {tocou && !c.ano && <span className="lm-campo__erro">Escolha o ano.</span>}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span>Filtrar escola</span>
              <button type="button" className="lm-select" onClick={() => setEscolas(true)}>
                <span>{ESCOLA}</span>
                <ChevronsUpDown size={14} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span>Em qual turma gostaria de aplicar?</span>
              {c.turmas.length > 0 && (
                <span className="lm-selo lm-selo--cinza" style={{ alignSelf: 'flex-start' }}>
                  {plural(c.turmas.length, 'turma selecionada', 'turmas selecionadas')}
                </span>
              )}
              <label className="lm-check" style={{ opacity: c.ano ? 1 : 0.6 }}>
                <Caixa
                  on={todas}
                  meio={!todas && c.turmas.length > 0}
                  rotulo="Selecionar Todas"
                  onClick={() => c.ano && set((x) => void (x.config.turmas = todas ? [] : turmas.map((t) => t.id)))}
                />
                Selecionar Todas
              </label>
              <div className="lm-turmas">
                <button type="button" className="lm-turmas__cab" aria-expanded={escolaAberta} onClick={() => setEscolaAberta((v) => !v)}>
                  <ChevronDown size={16} style={{ transform: escolaAberta ? 'none' : 'rotate(-90deg)', transition: 'transform .15s' }} />
                  {ESCOLA}
                </button>
                {escolaAberta &&
                  (c.ano ? (
                    turmas.map((t) => {
                      const on = c.turmas.includes(t.id)
                      return (
                        <div className="lm-turma" key={t.id}>
                          <label>
                            <Caixa
                              on={on}
                              rotulo={t.nome}
                              onClick={() => set((x) => void (x.config.turmas = on ? x.config.turmas.filter((i) => i !== t.id) : [...x.config.turmas, t.id]))}
                            />
                            {t.nome}
                          </label>
                          <small>
                            Todos estudantes selecionados · {t.estudantes} <Ellipsis size={14} />
                          </small>
                        </div>
                      )
                    })
                  ) : (
                    <p className="lm-mini" style={{ padding: '0 12px 12px' }}>
                      Escolha o ano para ver as turmas.
                    </p>
                  ))}
              </div>
              {tocou && c.ano && !c.turmas.length && <span className="lm-campo__erro">Escolha pelo menos uma turma.</span>}
            </div>
          </div>

          <h2 className="lm-tit2">Data e hora</h2>
          <div className="lm-cartao">
            <div className="lm-datas">
              <span>Início</span>
              <label className="lm-data">
                <CalendarDays size={14} />
                <input type="date" aria-label="Data de início" value={c.inicioData} onChange={(ev) => ev.target.value && set((x) => void (x.config.inicioData = ev.target.value))} />
              </label>
              <label className="lm-data">
                <Clock size={14} />
                <input type="time" aria-label="Hora de início" value={c.inicioHora} onChange={(ev) => ev.target.value && set((x) => void (x.config.inicioHora = ev.target.value))} />
              </label>
              <span>Término</span>
              <label className="lm-data" style={fimAntes ? { borderColor: 'var(--destr)' } : undefined}>
                <CalendarDays size={14} />
                <input type="date" aria-label="Data de término" value={c.terminoData} onChange={(ev) => ev.target.value && set((x) => void (x.config.terminoData = ev.target.value))} />
              </label>
              <label className="lm-data" style={fimAntes ? { borderColor: 'var(--destr)' } : undefined}>
                <Clock size={14} />
                <input type="time" aria-label="Hora de término" value={c.terminoHora} onChange={(ev) => ev.target.value && set((x) => void (x.config.terminoHora = ev.target.value))} />
              </label>
              {fimAntes && (
                <span className="lm-campo__erro" style={{ gridColumn: '1 / -1' }}>
                  O término precisa ser depois do início.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      <Rodape ok={ok} onVoltar={() => ir(0)} onProximo={proximo} />
      {escolas && (
        <Painel titulo="Escolas" onFechar={() => setEscolas(false)}>
          <div className="lm-opcoes">
            <button type="button" className="lm-opcao is-on" onClick={() => setEscolas(false)}>
              <span style={{ flex: 1 }}>{ESCOLA}</span>
              <Check size={16} />
            </button>
          </div>
        </Painel>
      )}
    </>
  )
}

// ---------------- 2 · Disciplinas ----------------
export function TelaDisciplinas() {
  const { e, set, ir, toast } = useL()
  const ok = e.disciplinas.length > 0
  return (
    <>
      <div className="lm-corpo">
        <div className="lm-pg">
          <div>
            <h2 className="lm-tit2">De quais disciplinas será a lição?</h2>
            <p className="lm-mini" style={{ marginTop: 6, fontSize: 13, lineHeight: '18px' }}>
              Selecione até 5 disciplinas. Cada uma terá os próprios tópicos e conteúdos.
            </p>
          </div>
          <div className="lm-discs">
            {DISCIPLINAS.map((d) => {
              const on = e.disciplinas.includes(d.id)
              return (
                <button
                  key={d.id}
                  type="button"
                  className={`lm-disc ${on ? 'is-on' : ''}`}
                  aria-pressed={on}
                  style={on ? { background: d.cor } : undefined}
                  onClick={() => {
                    if (!on && e.disciplinas.length >= LIMITE_DISCIPLINAS) return toast('aviso', 'Você já escolheu 5 disciplinas', 'Desmarque uma para escolher outra.')
                    set((x) => {
                      if (on) {
                        x.disciplinas = x.disciplinas.filter((i) => i !== d.id)
                        delete x.topicos[d.id]
                      } else x.disciplinas.push(d.id)
                    })
                  }}
                >
                  <img src={arte(d.arte)} alt="" />
                  <strong style={{ color: d.cor }}>{d.rotulo}</strong>
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <Rodape
        ok={ok}
        onVoltar={() => ir(1)}
        onProximo={() => (ok ? ir(3) : toast('erro', 'Escolha pelo menos uma disciplina', 'Toque nos cards para marcar as disciplinas da lição.'))}
      />
    </>
  )
}
