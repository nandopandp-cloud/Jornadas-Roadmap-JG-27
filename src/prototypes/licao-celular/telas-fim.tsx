// Etapas 5 (Recado) e 6 (Resumo).
import { Lightbulb } from 'lucide-react'
import { useState } from 'react'
import { DICAS, ESCOLA, disc } from './data'
import { TIPO_NOME, VAZIO, clonar, configOk, dataBR, diaMes, disciplinasSemTopico, inicioNoFuturo, plural, resumoContagem, topico, turmasSelecionadas, type Tipo } from './logica'
import { Botao, Editor, IconeTipo, Rodape, arte, useL } from './ui'

// ---------------- 5 · Recado ----------------
export function TelaRecado() {
  const { e, set, ir } = useL()
  return (
    <>
      <div className="lm-corpo">
        <div className="lm-pg">
          <h2 className="lm-tit2">Recado</h2>
          <Editor completo html={e.recado} onChange={(h) => set((x) => void (x.recado = h))} placeholder="Escreva aqui o seu recado para a turma" minAltura={220} />
          <h2 className="lm-tit2" style={{ marginTop: 8 }}>
            Como funciona
          </h2>
          <p className="lm-sub">
            O recado é uma mensagem sua para a turma. É a primeira coisa que os estudantes leem ao abrir a lição, antes de escolher um tópico. Ele é opcional: se preferir, deixe em branco.
          </p>
          <div className="lm-dicas">
            {DICAS.map((d) => (
              <div key={d.titulo} className="lm-dica-it">
                <span>
                  <Lightbulb size={18} />
                </span>
                <div>
                  <strong>{d.titulo}</strong>
                  <p>{d.ex}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Rodape ok onVoltar={() => ir(4)} onProximo={() => ir(6)} />
    </>
  )
}

// ---------------- 6 · Resumo ----------------
const ORDEM: Tipo[] = ['resumo', 'video', 'audio', 'quiz']

export function TelaResumo() {
  const { e, set, ir, toast } = useL()
  const [verTurmas, setVerTurmas] = useState(false)
  const c = e.config
  const turmas = turmasSelecionadas(c)
  const agendar = inicioNoFuturo(c)
  const faltaDisc = disciplinasSemTopico(e)

  const concluir = () => {
    if (!configOk(c)) {
      toast('erro', 'Ainda não dá para finalizar', 'Confira o nome, o ano e as turmas nas configurações iniciais.')
      return ir(1)
    }
    if (!e.disciplinas.length || faltaDisc.length) {
      toast('erro', 'Ainda não dá para finalizar', 'Cada disciplina precisa de pelo menos um tópico.')
      return ir(3)
    }
    const n = turmas.length
    set((x) => void Object.assign(x, clonar(VAZIO)))
    ir(0)
    if (agendar) toast('ok', 'Lição agendada', `Os estudantes recebem em ${dataBR(c.inicioData)} às ${c.inicioHora}.`)
    else toast('ok', 'Lição enviada', `Já está com ${plural(n, 'turma', 'turmas')} na plataforma.`)
  }

  return (
    <>
      <div className="lm-corpo">
        <div className="lm-pg">
          <h2 className="lm-tit2">Resumo</h2>
          <div className="lm-cartao">
            <div className="lm-res__cab">
              <strong>Escola e séries</strong>
              <Botao v="texto" pequeno onClick={() => ir(1)}>
                Editar
              </Botao>
            </div>
            <div className="lm-res__esc">
              <strong style={{ fontWeight: 600 }}>{ESCOLA}</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0 6px', alignItems: 'baseline', color: 'var(--n600)' }}>
                <span>
                  {c.ano ? c.ano.replace('ano', 'Ano') : 'Sem ano'} ({plural(turmas.length, 'turma', 'turmas')})
                </span>
                {turmas.length > 0 && (
                  <button type="button" className="lm-link" style={{ fontSize: 13, marginLeft: 'auto' }} onClick={() => setVerTurmas((v) => !v)} aria-expanded={verTurmas}>
                    {verTurmas ? 'Ocultar turmas' : 'Ver turmas selecionadas'}
                  </button>
                )}
              </div>
              {verTurmas && (
                <ul>
                  {turmas.map((t) => (
                    <li key={t.id}>
                      {t.nome} · {t.estudantes} estudantes
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 6, color: 'var(--n600)' }}>
              <strong style={{ color: 'var(--fg)', fontWeight: 600 }}>Data e hora</strong>
              <span>
                Início: Dia {diaMes(c.inicioData)} às {c.inicioHora}
              </span>
              <span>
                Término: Dia {diaMes(c.terminoData)} às {c.terminoHora}
              </span>
            </div>
          </div>

          <h2 className="lm-tit2">Disciplinas, tópicos e conteúdos</h2>
          <div className="lm-cartao">
            <div className="lm-res__cab">
              <span style={{ color: 'var(--n600)' }}>{resumoContagem(e)}</span>
              <Botao v="texto" pequeno onClick={() => ir(3)}>
                Editar
              </Botao>
            </div>
            {e.disciplinas.map((d) => (
              <div key={d} className="lm-res__disc">
                <div>
                  <img src={arte(disc(d).emblema)} alt="" />
                  {disc(d).nome}
                </div>
                {(e.topicos[d] ?? []).length === 0 && <span className="lm-campo__erro">Nenhum tópico escolhido.</span>}
                {(e.topicos[d] ?? []).map((t) => {
                  const its = e.conteudos[t] ?? []
                  const cont = ORDEM.map((tp) => ({ tp, n: its.filter((i) => i.tipo === tp).length + (tp === 'quiz' ? 1 : 0) })).filter((x) => x.n)
                  return (
                    <div key={t} className="lm-res__top">
                      <span>{topico(t).nome}</span>
                      <div className="lm-tags">
                        {cont.map(({ tp, n }) => (
                          <span key={tp} className={`lm-tag lm-tag--${tp}`}>
                            <IconeTipo t={tp} s={11} /> {TIPO_NOME[tp]}
                            {n > 1 ? ` (${n})` : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      <Rodape ok onVoltar={() => ir(5)} onProximo={concluir} rotulo={agendar ? 'Agendar' : 'Finalizar'} />
    </>
  )
}
