// Etapa 4 · Conteúdos (abas por disciplina, carrossel de tópicos, sequência com arrastar e quiz de avaliação fixo).
import { Eye, Files, GripVertical, Lock, Pencil, Plus, Trash2, TriangleAlert, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { disc, type Disc } from './data'
import { TIPO_NOME, novoId, plural, removidoTxt, topico, type Item } from './logica'
import { Acervo, AudioNovo, CriarResumo, Origem, Previa, ResumoPlataforma, Video, type Sob } from './sob-conteudos'
import { Botao, Cheia, ComDica, IconeAcao, IconeTipo, Rodape, arte, useIni, useL } from './ui'

const QUIZ_AV_DICA = 'Todo tópico termina com este quiz. É o único conteúdo obrigatório: é ele que conclui o tópico e registra o progresso do estudante, por isso fica sempre por último.'

function meta(it: Item): string[] {
  if (it.tipo === 'resumo')
    return [it.origem === 'plataforma' ? 'Da plataforma' : it.origem === 'acervo' ? 'Do seu acervo' : 'Criado por você', `${it.minutos ?? 1} min de leitura`, plural(it.secoes?.length ?? 1, 'seção', 'seções')]
  if (it.tipo === 'video') return ['YouTube']
  if (it.tipo === 'audio') return [`Arquivo ${/\.mpeg$/i.test(it.arquivo ?? '') ? 'MPEG' : 'MP3'}`, it.duracao ?? '']
  return ['Opcional']
}

function Bolas({ itens }: { itens: Item[] }) {
  const tipos = [...itens.map((i) => i.tipo), 'quiz' as const]
  const vis = tipos.length > 4 ? tipos.slice(0, 3) : tipos
  const resto = tipos.length - vis.length
  return (
    <span className="lm-bolas">
      {vis.map((t, i) => (
        <span key={i} className={`lm-bola lm-bola--${t}`}>
          <IconeTipo t={t} s={11} />
        </span>
      ))}
      {resto > 0 && <span className="lm-bola lm-bola--mais">+{resto}</span>}
    </span>
  )
}

export function TelaConteudos() {
  const { e, set, ir, toast } = useL()
  const ini = useIni()
  const [aba, setAba] = useState<Disc>(() => (ini === 'historia' || ini === 'audio-novo' || ini === 'audio-acervo' || ini === 'audio' ? 'historia' : e.disciplinas[0]))
  const abaOk = e.disciplinas.includes(aba) ? aba : e.disciplinas[0]
  const tops = e.topicos[abaOk] ?? []
  const [selPor, setSelPor] = useState<Record<string, string>>({})
  const top = selPor[abaOk] && tops.includes(selPor[abaOk]) ? selPor[abaOk] : tops[0]
  const [sob, setSob] = useState<Sob | null>(() => {
    const m: Record<string, Sob> = {
      resumo: { k: 'resumo-origem' },
      plataforma: { k: 'resumo-plat', volta: { k: 'resumo-origem' } },
      criar: { k: 'resumo-criar', volta: { k: 'resumo-origem' } },
      acervo: { k: 'resumo-acervo', volta: { k: 'resumo-origem' } },
      video: { k: 'video' },
      audio: { k: 'audio-origem' },
      'audio-novo': { k: 'audio-novo', volta: { k: 'audio-origem' } },
      'audio-acervo': { k: 'audio-acervo', volta: { k: 'audio-origem' } },
      'previa-licao': { k: 'previa-licao' },
    }
    if (ini === 'previa') return { k: 'previa', item: e.conteudos['m-piramides']?.[0] }
    return ini ? (m[ini] ?? null) : null
  })
  const itens = top ? (e.conteudos[top] ?? []) : []
  const info = top ? topico(top) : null
  const carro = useRef<HTMLDivElement>(null)

  // centraliza o card do tópico escolhido
  useEffect(() => {
    const el = carro.current?.querySelector('.is-on') as HTMLElement | null
    if (el && carro.current) carro.current.scrollTo({ left: el.offsetLeft - 12, behavior: 'smooth' })
  }, [top, abaOk])

  const remover = (it: Item) => {
    set((x) => void (x.conteudos[top] = (x.conteudos[top] ?? []).filter((i) => i.id !== it.id)))
    toast('ok', removidoTxt(it.tipo), `Saiu da sequência de “${info!.nome}”.`)
  }
  const addQuiz = () => {
    const pos = itens.length + 1
    set((x) => void (x.conteudos[top] = [...(x.conteudos[top] ?? []), { id: novoId('i'), tipo: 'quiz', titulo: 'Questões sorteadas para cada estudante', texto: '' }]))
    toast('ok', 'Quiz adicionado', `Entrou na posição ${pos} da sequência. Arraste para mudar a ordem.`)
  }
  const editar = (it: Item) => {
    if (it.tipo === 'resumo') setSob({ k: 'resumo-criar', item: it })
    else if (it.tipo === 'video') setSob({ k: 'video', item: it })
    else if (it.tipo === 'audio') setSob({ k: 'audio-novo', item: it })
  }
  const editavel = (it: Item) => it.tipo !== 'quiz' && !(it.tipo === 'resumo' && it.origem === 'plataforma')

  // ----- arrastar para reordenar -----
  const refs = useRef<Record<string, HTMLDivElement | null>>({})
  const [arr, setArr] = useState<{ id: string; dy: number } | null>(null)
  const ini0 = useRef(0)
  const lista = useRef<Item[]>(itens)
  if (!arr) lista.current = itens
  const arrId = useRef<string | null>(null)
  const comecar = (ev: React.PointerEvent, id: string) => {
    ev.preventDefault()
    ini0.current = ev.clientY
    arrId.current = id
    setArr({ id, dy: 0 })
  }
  // durante o arrasto, ouve o ponteiro na janela (funciona com dedo e mouse)
  const arrastando = !!arr
  useEffect(() => {
    if (!arrastando) return
    const mover = (ev: PointerEvent) => {
      const id = arrId.current
      if (!id) return
      ev.preventDefault()
      let dy = ev.clientY - ini0.current
      const l = lista.current
      const i = l.findIndex((x) => x.id === id)
      const viz = dy > 0 ? l[i + 1] : l[i - 1]
      const h = viz ? (refs.current[viz.id]?.offsetHeight ?? 80) + 8 : 0
      if (viz && Math.abs(dy) > h / 2) {
        const j = dy > 0 ? i + 1 : i - 1
        const n = [...l]
        ;[n[i], n[j]] = [n[j], n[i]]
        lista.current = n
        set((x) => void (x.conteudos[top] = n))
        ini0.current += dy > 0 ? h : -h
        dy = ev.clientY - ini0.current
      }
      setArr({ id, dy })
    }
    const soltar = () => {
      arrId.current = null
      setArr(null)
    }
    window.addEventListener('pointermove', mover, { passive: false })
    window.addEventListener('pointerup', soltar)
    window.addEventListener('pointercancel', soltar)
    return () => {
      window.removeEventListener('pointermove', mover)
      window.removeEventListener('pointerup', soltar)
      window.removeEventListener('pointercancel', soltar)
    }
  }, [arrastando, set, top])

  const total = itens.length + 1

  return (
    <>
      <div className="lm-abas" role="tablist">
        <div className="lm-abas__rol">
          {e.disciplinas.map((id) => {
            const dd = disc(id)
            const on = id === abaOk
            return (
              <button key={id} type="button" role="tab" aria-selected={on} className={`lm-aba ${on ? 'is-on' : ''}`} onClick={() => setAba(id)}>
                <img src={arte(dd.emblema)} alt="" />
                {dd.nome} <span className="lm-cont">{e.topicos[id]?.length ?? 0}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="lm-corpo">
        <div className="lm-pg">
          <div>
            <h2 className="lm-tit">Conteúdos da lição</h2>
            <p className="lm-sub" style={{ marginTop: 8 }}>
              Escolha um tópico e monte os conteúdos que vão aparecer para o estudante na lição.
            </p>
          </div>

          <div className="lm-cartao" style={{ padding: 12 }}>
            <strong style={{ fontSize: 16, fontWeight: 600 }}>Tópicos de {disc(abaOk).nome}</strong>
            <p className="lm-mini" style={{ margin: '4px 0 12px', fontSize: 13, lineHeight: '18px' }}>
              Escolha um tópico para montar a sequência de conteúdos.
            </p>
            <div className="lm-carro" ref={carro}>
              {tops.map((id) => {
                const its = e.conteudos[id] ?? []
                return (
                  <button
                    key={id}
                    type="button"
                    className={`lm-ctop ${id === top ? 'is-on' : ''}`}
                    aria-pressed={id === top}
                    onClick={() => setSelPor({ ...selPor, [abaOk]: id })}
                    style={tops.length === 1 ? { width: '100%' } : undefined}
                  >
                    <strong>{topico(id).nome}</strong>
                    <span className="lm-ctop__pe">
                      <Bolas itens={its} />
                      {plural(its.length + 1, 'conteúdo', 'conteúdos')}
                    </span>
                  </button>
                )
              })}
            </div>
            {tops.length > 1 && (
              <div className="lm-pontos">
                {tops.map((id) => (
                  <i key={id} className={id === top ? 'is-on' : ''} />
                ))}
              </div>
            )}
          </div>

          {!info && (
            <div className="lm-vazio">
              <span className="lm-vazio__ic">
                <Files size={26} />
              </span>
              <strong>Nenhum tópico de {disc(abaOk).nome} ainda</strong>
              <p>Cada disciplina da lição precisa de pelo menos um tópico para você avançar.</p>
              <Botao pequeno onClick={() => ir(3)}>
                Escolher tópicos
              </Botao>
            </div>
          )}
          {info && (
            <div className="lm-cartao" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="lm-trilha">
                <img src={arte(disc(abaOk).emblema)} alt="" />
                {disc(abaOk).nome} <ChevronRight size={12} /> {info.unidade}
                <span className="lm-selo">{info.bncc}</span>
                <span className="lm-selo">{info.ano}º ano</span>
              </div>
              <h3 style={{ fontSize: 18, lineHeight: '26px', fontWeight: 600 }}>{info.nome}</h3>
              <p className="lm-sub" style={{ fontSize: 13, lineHeight: '18px' }}>
                Monte a sequência que o estudante vai seguir neste tópico. Arraste os conteúdos para mudar a ordem. O quiz de avaliação é obrigatório e fica sempre no fim.
              </p>

              <div className="lm-seq">
                {itens.map((it, i) => (
                  <div
                    key={it.id}
                    ref={(el) => void (refs.current[it.id] = el)}
                    className={`lm-item ${arr?.id === it.id ? 'is-arrasto' : ''}`}
                    style={arr?.id === it.id ? { transform: `translateY(${arr.dy}px) scale(1.01)`, transition: 'none' } : undefined}
                  >
                    <span className="lm-item__alca" aria-label={`Arrastar ${it.titulo}`} onPointerDown={(ev) => comecar(ev, it.id)}>
                      <GripVertical size={16} />
                    </span>
                    <div className="lm-item__corpo">
                      <div className="lm-item__cab">
                        <span className="lm-item__n">{i + 1}</span>
                        <span className="lm-item__tipo">{it.tipo === 'quiz' ? 'Quiz' : TIPO_NOME[it.tipo]}</span>
                        <span className="lm-item__acoes">
                          <IconeAcao texto="Pré-visualizar" onClick={() => setSob({ k: 'previa', item: it })}>
                            <Eye size={16} />
                          </IconeAcao>
                          {editavel(it) && (
                            <IconeAcao texto={`Editar ${TIPO_NOME[it.tipo].toLowerCase()}`} onClick={() => editar(it)}>
                              <Pencil size={16} />
                            </IconeAcao>
                          )}
                          <IconeAcao texto={`Remover ${TIPO_NOME[it.tipo].toLowerCase()}`} perigo onClick={() => remover(it)}>
                            <Trash2 size={16} />
                          </IconeAcao>
                        </span>
                      </div>
                      <h4>{it.titulo}</h4>
                      <div className="lm-item__meta">
                        {meta(it)
                          .filter(Boolean)
                          .map((m) => (
                            <span key={m}>{m}</span>
                          ))}
                      </div>
                      {it.tipo === 'quiz' && <p className="lm-mini" style={{ marginTop: 2 }}>Cada estudante recebe uma combinação diferente de questões.</p>}
                    </div>
                  </div>
                ))}
                {/* quiz de avaliação: fixo e obrigatório */}
                <div className="lm-item is-quiz">
                  <ComDica className="lm-item__alca" texto="O quiz de avaliação fica sempre no final do tópico">
                    <Lock size={14} />
                  </ComDica>
                  <div className="lm-item__corpo">
                    <div className="lm-item__cab">
                      <span className="lm-item__n">{total}</span>
                      <span className="lm-item__tipo">Quiz de avaliação</span>
                      <span className="lm-item__acoes">
                        <IconeAcao texto="Pré-visualizar" onClick={() => setSob({ k: 'previa', item: { id: 'av', tipo: 'quiz', titulo: 'Questões sorteadas para cada estudante', texto: '' } })}>
                          <Eye size={16} />
                        </IconeAcao>
                      </span>
                    </div>
                    <ComDica className="lm-obrig" texto={QUIZ_AV_DICA}>
                      <TriangleAlert size={12} /> Obrigatório
                    </ComDica>
                    <h4>Questões sorteadas para cada estudante</h4>
                    <p className="lm-mini" style={{ marginTop: 2 }}>
                      Cada estudante recebe uma combinação diferente de questões.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lm-add">
                <strong>Adicionar conteúdo</strong>
                <p className="lm-mini">Combine os formatos que fizerem sentido. Nenhum é obrigatório; o quiz de avaliação continua fechando o tópico.</p>
                <div className="lm-add__grade">
                  {[
                    { t: 'Resumo', d: 'Da plataforma ou criado por você', f: () => setSob({ k: 'resumo-origem' }) },
                    { t: 'Vídeo', d: 'Link do YouTube', f: () => setSob({ k: 'video' }) },
                    { t: 'Áudio', d: 'Arquivo MP3 ou MPEG', f: () => setSob({ k: 'audio-origem' }) },
                    { t: 'Quiz', d: 'Questões sorteadas do banco', f: addQuiz },
                  ].map((b) => (
                    <button key={b.t} type="button" onClick={b.f}>
                      <Plus size={16} />
                      <span>
                        <b>{b.t}</b>
                        <small>{b.d}</small>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <Rodape
        ok
        onVoltar={() => ir(3)}
        onProximo={() => ir(5)}
        topo={
          <button type="button" className="lm-previa-bt" onClick={() => setSob({ k: 'previa-licao' })}>
            <Eye size={16} /> PRÉ-VISUALIZAR LIÇÃO
          </button>
        }
      />

      {sob && top && (sob.k === 'resumo-origem' || sob.k === 'audio-origem') && <Origem key={sob.k} top={top} sob={sob} abrir={setSob} />}
      {sob && top && sob.k === 'resumo-plat' && <ResumoPlataforma top={top} sob={sob} abrir={setSob} />}
      {sob && top && (sob.k === 'resumo-acervo' || sob.k === 'audio-acervo') && <Acervo key={sob.k} top={top} sob={sob} abrir={setSob} />}
      {sob && top && sob.k === 'resumo-criar' && <CriarResumo key={sob.item?.id ?? 'novo'} top={top} sob={sob} abrir={setSob} />}
      {sob && top && sob.k === 'video' && <Video key={sob.item?.id ?? 'novo'} top={top} sob={sob} abrir={setSob} />}
      {sob && top && sob.k === 'audio-novo' && <AudioNovo key={sob.item?.id ?? 'novo'} top={top} sob={sob} abrir={setSob} />}
      {sob?.k === 'previa' && sob.item && (
        <Previa it={sob.item} onFechar={() => setSob(null)} editar={sob.item.id !== 'av' && editavel(sob.item) ? () => editar(sob.item!) : undefined} />
      )}
      {sob?.k === 'previa-licao' && <PreviaLicao onFechar={() => setSob(null)} abrir={(it) => setSob({ k: 'previa', item: it })} />}
    </>
  )
}

function PreviaLicao({ onFechar, abrir }: { onFechar: () => void; abrir: (it: Item) => void }) {
  const { e } = useL()
  return (
    <Cheia titulo={e.config.nome || 'Pré-visualização da lição'} sub="É assim que os estudantes vão ver a lição: um tópico por vez, com os conteúdos na ordem que você montou." onFechar={onFechar} rodape={<Botao bloco v="contorno" onClick={onFechar}>Fechar</Botao>}>
      {e.disciplinas.map((d) => (
        <div key={d} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="lm-obj__cab">
            <img src={arte(disc(d).emblema)} alt="" style={{ width: 24, height: 24, borderRadius: '50%' }} />
            <strong style={{ fontSize: 15, color: 'var(--fg)' }}>{disc(d).nome}</strong>
          </div>
          {(e.topicos[d] ?? []).map((t) => {
            const its = e.conteudos[t] ?? []
            return (
              <div key={t} className="lm-pv" style={{ gap: 8, padding: 12 }}>
                <strong style={{ fontSize: 14 }}>{topico(t).nome}</strong>
                {[...its, { id: 'av', tipo: 'quiz', titulo: 'Quiz de avaliação' } as Item].map((it, i) => (
                  <button
                    key={it.id}
                    type="button"
                    className="lm-opcao"
                    style={{ minHeight: 36, borderTop: '1px solid var(--sec)' }}
                    onClick={() => abrir(it.id === 'av' ? { ...it, titulo: 'Questões sorteadas para cada estudante' } : it)}
                  >
                    <span className={`lm-bola lm-bola--${it.tipo}`} style={{ marginLeft: 0 }}>
                      <IconeTipo t={it.tipo} s={11} />
                    </span>
                    <span style={{ flex: 1, fontSize: 13 }}>
                      {i + 1}. {it.titulo}
                    </span>
                    <Eye size={14} color="var(--p1)" />
                  </button>
                ))}
              </div>
            )
          })}
        </div>
      ))}
    </Cheia>
  )
}
