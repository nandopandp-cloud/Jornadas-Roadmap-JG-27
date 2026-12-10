// Gavetas da etapa Conteúdos: resumo (criar, acervo, plataforma), vídeo, áudio e pré-visualizações.
import { ArrowDown, ArrowUp, Check, ChevronLeft, ChevronRight, ExternalLink, Eye, GripVertical, Info, Music, Pause, Play, Plus, Search, Trash2, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ACERVO_AUDIOS, ACERVO_RESUMOS, RESUMOS_PLATAFORMA, VIDEO_EXEMPLO, type ResumoBase, type Secao } from './data'
import { TIPO_NOME, checarVideo, novoId, plural, textoPuro, topico, type Item } from './logica'
import { Botao, Campo, Cheia, ComDica, Editor, Passo, ProgGaveta, arte, useL } from './ui'

export type SobK =
  | 'resumo-origem'
  | 'resumo-plat'
  | 'resumo-criar'
  | 'resumo-acervo'
  | 'video'
  | 'audio-origem'
  | 'audio-novo'
  | 'audio-acervo'
  | 'previa'
  | 'previa-licao'
export type Sob = { k: SobK; item?: Item; base?: ResumoBase; volta?: Sob }
export type SobProps = { top: string; sob: Sob; abrir: (s: Sob | null) => void }

/** acrescenta itens no fim da sequência (antes do quiz de avaliação) e avisa */
function useAdiciona(top: string) {
  const { set, toast } = useL()
  const nome = topico(top).nome
  return (itens: Item[], tipo: 'resumo' | 'video' | 'audio') => {
    set((x) => void (x.conteudos[top] = [...(x.conteudos[top] ?? []), ...itens]))
    const um = { resumo: 'Resumo adicionado', video: 'Vídeo adicionado', audio: 'Áudio adicionado' }[tipo]
    const varios = { resumo: 'resumos adicionados', video: 'vídeos adicionados', audio: 'áudios adicionados' }[tipo]
    if (itens.length === 1) toast('ok', um, `Já está na sequência de “${nome}”.`)
    else toast('ok', `${itens.length} ${varios}`, `Entraram na sequência de “${nome}”, um abaixo do outro, na ordem em que você selecionou.`)
  }
}
function useSalva(top: string) {
  const { set, toast } = useL()
  const nome = topico(top).nome
  return (it: Item) => {
    set((x) => void (x.conteudos[top] = (x.conteudos[top] ?? []).map((i) => (i.id === it.id ? it : i))))
    toast('ok', `${TIPO_NOME[it.tipo]} salvo`, `As mudanças já valem na sequência de “${nome}”.`)
  }
}

const doResumo = (r: ResumoBase, origem: Item['origem']): Item => ({ id: novoId('i'), tipo: 'resumo', origem, titulo: r.titulo, minutos: r.minutos, secoes: r.secoes })

// ---------------- origem (etapa 1 de 2) ----------------
export function Origem({ top, sob, abrir }: SobProps) {
  const audio = sob.k === 'audio-origem'
  const temPlat = (RESUMOS_PLATAFORMA[top] ?? []).length > 0
  const [esc, setEsc] = useState<SobK | null>(null)
  const ops: { k: SobK; img: string; t: string; d: string; off?: boolean }[] = audio
    ? [
        { k: 'audio-novo', img: 'orig-audio-novo', t: 'Enviar um áudio novo', d: 'Envie um arquivo MP3 ou MPEG do seu computador.' },
        { k: 'audio-acervo', img: 'orig-audio-acervo', t: 'Usar um áudio que já enviei', d: 'Reaproveite um áudio do seu acervo.' },
      ]
    : [
        { k: 'resumo-criar', img: 'orig-criar', t: 'Criar meu resumo', d: 'Escreva ou cole textos e imagens, organizados em seções.' },
        { k: 'resumo-acervo', img: 'orig-acervo', t: 'Usar um resumo que já criei', d: 'Reaproveite um resumo do seu acervo.' },
        { k: 'resumo-plat', img: 'orig-plataforma', t: 'Usar resumo da plataforma', d: temPlat ? 'Use um resumo pronto da plataforma ligado a este tópico.' : 'Este tópico ainda não tem resumo pronto.', off: !temPlat },
      ]
  return (
    <Cheia
      titulo={audio ? 'Como você quer adicionar o áudio?' : 'Como você quer adicionar o resumo?'}
      sub={audio ? 'Envie um áudio novo ou reaproveite um do seu acervo.' : 'Crie um resumo, reaproveite um do seu acervo ou use um pronto da plataforma.'}
      onFechar={() => abrir(null)}
      rodape={
        <>
          <ProgGaveta n={1} />
          <div className="lm-rod2">
            <Botao v="texto" onClick={() => abrir(null)}>
              Cancelar
            </Botao>
            <Botao desab={!esc} onClick={() => esc && abrir({ k: esc, volta: sob })}>
              Próximo
            </Botao>
          </div>
        </>
      }
    >
      <div className="lm-origens" role="radiogroup">
        {ops.map((o) => (
          <button key={o.k} type="button" role="radio" aria-checked={esc === o.k} disabled={o.off} className={`lm-origem ${esc === o.k ? 'is-on' : ''}`} onClick={() => setEsc(o.k)}>
            <img src={arte(o.img)} alt="" />
            <span>
              <b>{o.t}</b>
              <small>{o.d}</small>
            </span>
          </button>
        ))}
      </div>
    </Cheia>
  )
}

// ---------------- resumos da plataforma ----------------
export function ResumoPlataforma({ top, sob, abrir }: SobProps) {
  const { e } = useL()
  const adiciona = useAdiciona(top)
  const lista = RESUMOS_PLATAFORMA[top] ?? []
  const naLicao = new Set((e.conteudos[top] ?? []).filter((i) => i.tipo === 'resumo').map((i) => i.titulo))
  const [marc, setMarc] = useState<string[]>([])
  const [ver, setVer] = useState<ResumoBase | null>(null)
  const troca = (id: string) => setMarc((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]))
  return (
    <>
      <Cheia
        titulo="Escolha os resumos da plataforma"
        sub={topico(top).nome}
        onFechar={() => abrir(null)}
        rodape={
          <>
            <ProgGaveta n={2} />
            <div className="lm-rod2">
              <Botao v="texto" onClick={() => abrir(sob.volta ?? { k: 'resumo-origem' })}>
                Voltar
              </Botao>
              <Botao
                desab={!marc.length}
                onClick={() => {
                  adiciona(
                    marc.map((id) => doResumo(lista.find((r) => r.id === id)!, 'plataforma')),
                    'resumo',
                  )
                  abrir(null)
                }}
              >
                {marc.length ? `Adicionar (${marc.length})` : 'Adicionar'}
              </Botao>
            </div>
          </>
        }
      >
        <p className="lm-mini">Aqui aparecem só os resumos ligados a este tópico.</p>
        {lista.map((r) => {
          const ja = naLicao.has(r.titulo)
          const on = marc.includes(r.id)
          return (
            <div key={r.id} className={`lm-escolha ${on ? 'is-on' : ''} ${ja ? 'is-ja' : ''}`}>
              <strong>{r.titulo}</strong>
              <div className="lm-item__meta" style={{ marginTop: -6 }}>
                <span>{r.minutos} min de leitura</span>
                <span>{plural(r.secoes.length, 'seção', 'seções')}</span>
              </div>
              <div className="lm-escolha__bts">
                <ComDica className="lm-acao lm-acao--p" texto="Pré-visualizar" acao={() => setVer(r)}>
                  <Eye size={18} />
                </ComDica>
                <span style={{ flex: 1 }} />
                {ja ? (
                  <span className="lm-ja">
                    <Check size={14} /> JÁ ESTÁ NA LIÇÃO
                  </span>
                ) : (
                  <Botao pequeno v={on ? 'contorno' : 'secundario'} onClick={() => troca(r.id)}>
                    {on ? 'Remover' : 'Selecionar'}
                  </Botao>
                )}
              </div>
            </div>
          )
        })}
      </Cheia>
      {ver && (
        <PreviaResumo
          r={ver}
          onFechar={() => setVer(null)}
          acao={
            naLicao.has(ver.titulo) ? undefined : (
              <Botao
                bloco
                v={marc.includes(ver.id) ? 'contorno' : 'primario'}
                onClick={() => {
                  troca(ver.id)
                  setVer(null)
                }}
              >
                {marc.includes(ver.id) ? 'Tirar da seleção' : 'Selecionar este resumo'}
              </Botao>
            )
          }
        />
      )}
    </>
  )
}

// ---------------- acervo (resumos e áudios) ----------------
export function Acervo({ top, sob, abrir }: SobProps) {
  const audio = sob.k === 'audio-acervo'
  const adiciona = useAdiciona(top)
  const [q, setQ] = useState('')
  const [marc, setMarc] = useState<string[]>([])
  const [ver, setVer] = useState<ResumoBase | null>(null)
  const n = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  const base = audio ? ACERVO_AUDIOS : ACERVO_RESUMOS
  const lista = base.filter((r) => !q.trim() || n(r.titulo).includes(n(q.trim())) || n(r.topicoNome ?? '').includes(n(q.trim())))
  const nome = audio ? ['áudio', 'áudios'] : ['resumo', 'resumos']
  const troca = (id: string) => setMarc((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]))
  return (
    <>
      <Cheia
        titulo={audio ? 'Escolha os áudios que você já enviou' : 'Escolha os resumos que você já criou'}
        sub={topico(top).nome}
        onFechar={() => abrir(null)}
        rodape={
          <>
            <ProgGaveta n={2} />
            <div className="lm-rod2">
              <Botao v="texto" onClick={() => abrir(sob.volta ?? { k: audio ? 'audio-origem' : 'resumo-origem' })}>
                Voltar
              </Botao>
              <Botao
                desab={!marc.length}
                onClick={() => {
                  if (audio)
                    adiciona(
                      marc.map((id) => {
                        const a = ACERVO_AUDIOS.find((x) => x.id === id)!
                        return { id: novoId('i'), tipo: 'audio', titulo: a.titulo, arquivo: a.arquivo, tamanho: a.tamanho, duracao: a.duracao, texto: '' }
                      }),
                      'audio',
                    )
                  else
                    adiciona(
                      marc.map((id) => doResumo(ACERVO_RESUMOS.find((x) => x.id === id)!, 'acervo')),
                      'resumo',
                    )
                  abrir(null)
                }}
              >
                {marc.length ? `Adicionar (${marc.length})` : 'Adicionar'}
              </Botao>
            </div>
          </>
        }
      >
        <label className="lm-busca">
          <Search size={16} />
          <input value={q} placeholder="Buscar pelo título ou tópico" aria-label="Buscar pelo título ou tópico" onChange={(ev) => setQ(ev.target.value)} />
        </label>
        <p className="lm-mini">
          {q.trim()
            ? lista.length
              ? `${plural(lista.length, `${nome[0]} encontrado`, `${nome[1]} encontrados`)} para “${q.trim()}” no seu acervo`
              : `Nenhum ${nome[0]} encontrado. Tente outra palavra.`
            : `${plural(base.length, nome[0], nome[1])} no seu acervo`}
        </p>
        {lista.map((r) => {
          const on = marc.includes(r.id)
          const a = audio ? ACERVO_AUDIOS.find((x) => x.id === r.id) : undefined
          const rs = !audio ? ACERVO_RESUMOS.find((x) => x.id === r.id) : undefined
          return (
            <div key={r.id} className={`lm-escolha ${on ? 'is-on' : ''}`}>
              <div>
                <strong>{r.titulo}</strong>
                <p className="lm-mini" style={{ marginTop: 2 }}>
                  {r.topicoNome}
                </p>
              </div>
              <div className="lm-item__meta" style={{ marginTop: -4 }}>
                {a ? (
                  <>
                    <span>{a.duracao}</span>
                    <span>{a.tamanho}</span>
                  </>
                ) : (
                  <>
                    <span>{rs!.minutos} min de leitura</span>
                    <span>{plural(rs!.secoes.length, 'seção', 'seções')}</span>
                  </>
                )}
              </div>
              {a && <Player duracao={a.duracao} />}
              <div className="lm-escolha__bts">
                {rs && (
                  <ComDica className="lm-acao lm-acao--p" texto="Pré-visualizar" acao={() => setVer(rs)}>
                    <Eye size={18} />
                  </ComDica>
                )}
                <span style={{ flex: 1 }} />
                <Botao pequeno v={on ? 'contorno' : 'secundario'} onClick={() => troca(r.id)}>
                  {on ? 'Remover' : 'Selecionar'}
                </Botao>
              </div>
            </div>
          )
        })}
      </Cheia>
      {ver && (
        <PreviaResumo
          r={ver}
          onFechar={() => setVer(null)}
          acao={
            <Botao
              bloco
              v={marc.includes(ver.id) ? 'contorno' : 'primario'}
              onClick={() => {
                troca(ver.id)
                setVer(null)
              }}
            >
              {marc.includes(ver.id) ? 'Tirar da seleção' : 'Selecionar este resumo'}
            </Botao>
          }
        />
      )}
    </>
  )
}

// ---------------- criar / editar resumo ----------------
export function CriarResumo({ top, sob, abrir }: SobProps) {
  const { toast } = useL()
  const adiciona = useAdiciona(top)
  const salva = useSalva(top)
  const ed = sob.item
  const [titulo, setTitulo] = useState(ed?.titulo ?? '')
  const [secoes, setSecoes] = useState<(Secao & { k: string })[]>(() => (ed?.secoes ?? [{ titulo: '', html: '' }]).map((s) => ({ ...s, k: novoId('s') })))
  const [min, setMin] = useState(ed?.minutos ?? 1)
  const [tentou, setTentou] = useState(false)
  const vazias = secoes.map((s, i) => (textoPuro(s.html) || /<img/i.test(s.html) ? -1 : i)).filter((i) => i >= 0)
  const ok = !!titulo.trim() && !vazias.length
  const move = (i: number, d: number) =>
    setSecoes((l) => {
      const n = [...l]
      ;[n[i], n[i + d]] = [n[i + d], n[i]]
      return n
    })
  const conclui = () => {
    setTentou(true)
    if (!ok) {
      const falta = [!titulo.trim() && 'Dê um título ao resumo.', ...vazias.map((i) => `Escreva o texto da seção ${i + 1}.`)].filter(Boolean).join(' ')
      return toast('erro', ed ? 'Ainda não dá para salvar' : 'Ainda não dá para adicionar', falta)
    }
    const it: Item = { id: ed?.id ?? novoId('i'), tipo: 'resumo', origem: ed?.origem ?? 'educador', titulo: titulo.trim(), minutos: min, secoes: secoes.map(({ titulo: t, html }) => ({ titulo: t, html })) }
    if (ed) salva(it)
    else adiciona([it], 'resumo')
    abrir(null)
  }
  return (
    <Cheia
      titulo={ed ? 'Editar resumo' : 'Crie seu resumo'}
      sub={topico(top).nome}
      onFechar={() => abrir(null)}
      rodape={
        <>
          {!ed && <ProgGaveta n={2} />}
          <div className="lm-rod2">
            <Botao v="texto" onClick={() => (ed ? abrir(null) : abrir(sob.volta ?? { k: 'resumo-origem' }))}>
              {ed ? 'Cancelar' : 'Voltar'}
            </Botao>
            <Botao pareceDesab={!ok} onClick={conclui}>
              {ed ? 'Salvar' : 'Adicionar'}
            </Botao>
          </div>
        </>
      }
    >
      <Campo
        rotulo="Título do resumo"
        valor={titulo}
        onChange={setTitulo}
        placeholder="Ex.: A origem das pirâmides"
        max={120}
        erro={tentou && !titulo.trim() ? 'Dê um título ao resumo.' : null}
        ajuda="O estudante vê este título na lista de conteúdos."
      />
      {secoes.map((s, i) => (
        <div key={s.k} className="lm-secao">
          <div className="lm-secao__cab">
            {secoes.length > 1 && <GripVertical size={14} style={{ color: 'var(--n300)' }} />}
            <span>
              Seção {i + 1} de {secoes.length}
            </span>
            {secoes.length > 1 && (
              <>
                <button type="button" className="lm-acao" disabled={i === 0} aria-label="Subir seção" onClick={() => move(i, -1)}>
                  <ArrowUp size={16} />
                </button>
                <button type="button" className="lm-acao" disabled={i === secoes.length - 1} aria-label="Descer seção" onClick={() => move(i, 1)}>
                  <ArrowDown size={16} />
                </button>
                <button type="button" className="lm-acao" aria-label="Excluir seção" onClick={() => setSecoes((l) => l.filter((x) => x.k !== s.k))}>
                  <Trash2 size={16} />
                </button>
              </>
            )}
          </div>
          <Editor
            html={s.html}
            placeholder="Escreva ou cole o texto desta seção"
            erro={tentou && vazias.includes(i)}
            minAltura={110}
            onChange={(h) => setSecoes((l) => l.map((x) => (x.k === s.k ? { ...x, html: h } : x)))}
          />
          {tentou && vazias.includes(i) && <span className="lm-campo__erro">Escreva o texto da seção {i + 1}.</span>}
        </div>
      ))}
      <div>
        <button type="button" className="lm-addsec" onClick={() => setSecoes((l) => [...l, { titulo: '', html: '', k: novoId('s') }])}>
          <Plus size={16} /> ADICIONAR SEÇÃO
        </button>
        <p className="lm-mini" style={{ marginTop: 6 }}>
          Cada seção vira uma página do resumo para o estudante.
        </p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span className="lm-campo__rot">Tempo de leitura</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Passo valor={min} onChange={setMin} />
          <ComDica className="lm-acao" texto="Quanto tempo o estudante leva para ler o resumo. Aparece na lista de conteúdos.">
            <Info size={16} />
          </ComDica>
        </span>
        <p className="lm-mini">Digite os minutos ou use – e +. Segure para mudar mais rápido.</p>
      </div>
    </Cheia>
  )
}

// ---------------- vídeo ----------------
export function Video({ top, sob, abrir }: SobProps) {
  const adiciona = useAdiciona(top)
  const salva = useSalva(top)
  const { toast } = useL()
  const ed = sob.item
  const [titulo, setTitulo] = useState(ed?.titulo ?? '')
  const [link, setLink] = useState(ed?.link ?? '')
  const [texto, setTexto] = useState(ed?.texto ?? '')
  const [tentou, setTentou] = useState(false)
  const chk = checarVideo(link)
  const ok = !!titulo.trim() && chk.estado === 'ok'
  const conclui = () => {
    setTentou(true)
    if (!ok || chk.estado !== 'ok')
      return toast('erro', 'Ainda não dá para adicionar', [!titulo.trim() && 'Dê um título ao vídeo.', chk.estado !== 'ok' && 'Cole um link válido do YouTube.'].filter(Boolean).join(' '))
    const it: Item = { id: ed?.id ?? novoId('i'), tipo: 'video', titulo: titulo.trim(), link: link.trim(), videoId: chk.id, texto }
    if (ed) salva(it)
    else adiciona([it], 'video')
    abrir(null)
  }
  return (
    <Cheia
      titulo={ed ? 'Editar vídeo' : 'Adicionar vídeo'}
      sub={topico(top).nome}
      onFechar={() => abrir(null)}
      rodape={
        <div className="lm-rod2">
          <Botao v="texto" onClick={() => abrir(null)}>
            Cancelar
          </Botao>
          <Botao pareceDesab={!ok} onClick={conclui}>
            {ed ? 'Salvar' : 'Adicionar'}
          </Botao>
        </div>
      }
    >
      <Campo
        rotulo="Título do vídeo"
        valor={titulo}
        onChange={setTitulo}
        placeholder="Ex.: Como as pirâmides foram construídas?"
        max={120}
        erro={tentou && !titulo.trim() ? 'Dê um título ao vídeo.' : null}
        ajuda="O estudante vê este título na lista de conteúdos."
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Campo
          rotulo="Link do vídeo"
          valor={link}
          onChange={setLink}
          placeholder="Cole o link do YouTube"
          erro={chk.estado === 'erro' ? chk.msg : tentou && chk.estado === 'vazio' ? 'Cole o link do vídeo.' : null}
          ajuda="O estudante assiste ao vídeo sem sair da lição."
        />
        {chk.estado === 'vazio' && (
          <Botao v="texto" pequeno className="lm-auto-esq" onClick={() => setLink(VIDEO_EXEMPLO.link)}>
            Usar link de exemplo
          </Botao>
        )}
        {chk.estado === 'ok' && (
          <div className="lm-yt">
            <div className="lm-yt__img">
              <img src={chk.exemplo ? './licm/yt-player.png' : chk.thumb} alt="" />
              <span className="lm-yt__play">
                <Play size={18} fill="#fff" />
              </span>
            </div>
            <div className="lm-yt__txt">
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <strong style={{ flex: 1 }}>{chk.titulo}</strong>
                <ComDica className="lm-acao" texto="Tirar o vídeo" acao={() => setLink('')}>
                  <Trash2 size={16} />
                </ComDica>
              </div>
              <p>{chk.descricao}</p>
              <a href={link} target="_blank" rel="noreferrer">
                www.youtube.com <ExternalLink size={11} />
              </a>
            </div>
          </div>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span className="lm-campo__rot">Texto abaixo do vídeo (opcional)</span>
        <Editor html={texto} onChange={setTexto} placeholder="Escreva uma explicação ou uma pergunta sobre o vídeo" minAltura={100} />
        <p className="lm-mini">Aparece abaixo do vídeo para o estudante. Se ficar vazio, não aparece nada.</p>
      </div>
    </Cheia>
  )
}

// ---------------- áudio novo / editar ----------------
const ACEITOS = /\.(mp3|mpeg|mpga)$/i
const mb = (b: number) => `${(b / 1048576).toFixed(1).replace('.', ',')} MB`
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`

export function AudioNovo({ top, sob, abrir }: SobProps) {
  const adiciona = useAdiciona(top)
  const salva = useSalva(top)
  const { toast } = useL()
  const ed = sob.item
  const [titulo, setTitulo] = useState(ed?.titulo ?? '')
  const [arq, setArq] = useState<{ nome: string; tamanho: string; duracao: string; url?: string } | null>(
    ed?.arquivo ? { nome: ed.arquivo, tamanho: ed.tamanho ?? '', duracao: ed.duracao ?? '', url: ed.url } : null,
  )
  const [erroArq, setErroArq] = useState<string | null>(null)
  const [texto, setTexto] = useState(ed?.texto ?? '')
  const [tentou, setTentou] = useState(false)
  const inp = useRef<HTMLInputElement>(null)
  const ok = !!titulo.trim() && !!arq
  const escolhe = (f: File) => {
    if (!ACEITOS.test(f.name) && !/audio\/(mpeg|mp3)/.test(f.type)) {
      setErroArq(`“${f.name}” não é aceito. Envie um arquivo MP3 ou MPEG.`)
      return
    }
    setErroArq(null)
    const url = URL.createObjectURL(f)
    const a = new Audio()
    a.preload = 'metadata'
    a.src = url
    const fim = (d: number) => setArq({ nome: f.name, tamanho: mb(f.size), duracao: Number.isFinite(d) && d > 0 ? mmss(d) : '0:00', url })
    a.onloadedmetadata = () => fim(a.duration)
    a.onerror = () => fim(0)
    if (!titulo.trim()) setTitulo(f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '))
  }
  const conclui = () => {
    setTentou(true)
    if (!ok || !arq) return toast('erro', 'Ainda não dá para adicionar', [!titulo.trim() && 'Dê um título ao áudio.', !arq && 'Envie um arquivo MP3 ou MPEG.'].filter(Boolean).join(' '))
    const it: Item = { id: ed?.id ?? novoId('i'), tipo: 'audio', titulo: titulo.trim(), arquivo: arq.nome, tamanho: arq.tamanho, duracao: arq.duracao, url: arq.url, texto }
    if (ed) salva(it)
    else adiciona([it], 'audio')
    abrir(null)
  }
  return (
    <Cheia
      titulo={ed ? 'Editar áudio' : 'Adicionar áudio'}
      sub={topico(top).nome}
      onFechar={() => abrir(null)}
      rodape={
        <>
          {!ed && <ProgGaveta n={2} />}
          <div className="lm-rod2">
            <Botao v="texto" onClick={() => (ed ? abrir(null) : abrir(sob.volta ?? { k: 'audio-origem' }))}>
              {ed ? 'Cancelar' : 'Voltar'}
            </Botao>
            <Botao pareceDesab={!ok} onClick={conclui}>
              {ed ? 'Salvar' : 'Adicionar'}
            </Botao>
          </div>
        </>
      }
    >
      <Campo
        rotulo="Título do áudio"
        valor={titulo}
        onChange={setTitulo}
        placeholder="Ex.: Pirâmides do Egito: os segredos de uma civilização"
        max={120}
        erro={tentou && !titulo.trim() ? 'Dê um título ao áudio.' : null}
        ajuda="O estudante vê este título na lista de conteúdos."
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="lm-campo__rot">Arquivo de áudio</span>
        <input
          ref={inp}
          type="file"
          accept=".mp3,.mpeg,audio/mpeg"
          className="lm-sr"
          aria-label="Escolher áudio"
          onChange={(ev) => {
            const f = ev.target.files?.[0]
            if (f) escolhe(f)
            ev.target.value = ''
          }}
        />
        {arq ? (
          <div className="lm-audio">
            <div className="lm-audio__arq">
              <span className="lm-audio__ic">
                <Music size={18} />
              </span>
              <div>
                <b>{arq.nome}</b>
                <small>
                  {arq.tamanho} · {arq.duracao}
                </small>
              </div>
            </div>
            <Player duracao={arq.duracao} url={arq.url} />
            <Botao v="texto" pequeno className="lm-auto-esq" icone={<Upload size={14} />} onClick={() => inp.current?.click()}>
              Trocar áudio
            </Botao>
          </div>
        ) : (
          <div className={`lm-envio ${erroArq ? 'is-erro' : ''}`}>
            <Upload size={22} color="var(--p1)" />
            <p>Envie um arquivo de áudio do seu celular</p>
            <Botao pequeno onClick={() => inp.current?.click()}>
              Escolher áudio
            </Botao>
            <small>Formatos aceitos: MP3 e MPEG</small>
            {erroArq && <span className="lm-campo__erro">{erroArq}</span>}
            <Botao
              v="texto"
              pequeno
              onClick={() => {
                setErroArq(null)
                setArq({ nome: 'piramides-do-egito.mp3', tamanho: '4,2 MB', duracao: '4:12' })
                if (!titulo.trim()) setTitulo('Pirâmides do Egito: os segredos de uma civilização milenar')
              }}
            >
              Usar arquivo de exemplo
            </Botao>
          </div>
        )}
        {tentou && !arq && !erroArq && <span className="lm-campo__erro">Envie um arquivo MP3 ou MPEG.</span>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span className="lm-campo__rot">Texto abaixo do áudio (opcional)</span>
        <Editor html={texto} onChange={setTexto} placeholder="Escreva uma explicação ou uma pergunta sobre o áudio" minAltura={100} />
        <p className="lm-mini">Aparece abaixo do áudio para o estudante. Se ficar vazio, não aparece nada.</p>
      </div>
    </Cheia>
  )
}

// ---------------- player de áudio ----------------
const seg = (d: string) => {
  const [m, s] = d.split(':').map(Number)
  return (m || 0) * 60 + (s || 0)
}
export function Player({ duracao, url }: { duracao: string; url?: string }) {
  const [tocando, setTocando] = useState(false)
  const [t, setT] = useState(0)
  const total = seg(duracao) || 1
  const el = useRef<HTMLAudioElement | null>(null)
  useEffect(() => {
    if (!tocando) return
    if (url) {
      const a = el.current ?? new Audio(url)
      el.current = a
      a.play().catch(() => setTocando(false))
      const at = () => setT(a.currentTime)
      const fim = () => setTocando(false)
      a.addEventListener('timeupdate', at)
      a.addEventListener('ended', fim)
      return () => {
        a.pause()
        a.removeEventListener('timeupdate', at)
        a.removeEventListener('ended', fim)
      }
    }
    const i = window.setInterval(() => setT((x) => (x + 1 >= total ? (setTocando(false), 0) : x + 1)), 1000)
    return () => window.clearInterval(i)
  }, [tocando, url, total])
  return (
    <div className="lm-player">
      <button type="button" aria-label={tocando ? 'Pausar' : 'Tocar'} onClick={() => setTocando((v) => !v)}>
        {tocando ? <Pause size={14} fill="#fff" /> : <Play size={14} fill="#fff" />}
      </button>
      <span>{mmss(t)}</span>
      <span className="lm-player__barra">
        <i style={{ width: `${Math.min(100, (t / total) * 100)}%` }} />
      </span>
      <span>{duracao}</span>
    </div>
  )
}

// ---------------- pré-visualizações ----------------
export function PreviaResumo({ r, onFechar, acao }: { r: { titulo: string; secoes?: Secao[] }; onFechar: () => void; acao?: React.ReactNode }) {
  const [p, setP] = useState(0)
  const secs = r.secoes ?? []
  const s = secs[p]
  return (
    <Cheia titulo="Pré-visualização do resumo" sub="É assim que os estudantes vão ver o resumo, uma seção por página." onFechar={onFechar} rodape={acao ?? <Botao bloco v="contorno" onClick={onFechar}>Fechar</Botao>}>
      <div className="lm-pv">
        <strong style={{ fontSize: 16 }}>{r.titulo}</strong>
        <span className="lm-pv__pag">
          {p + 1} de {plural(secs.length, 'seção', 'seções')}
        </span>
        {s?.titulo && <h3>{s.titulo}</h3>}
        {s && <div className="lm-rich" dangerouslySetInnerHTML={{ __html: s.html }} />}
        <div className="lm-pv__nav">
          <button type="button" className="lm-acao" disabled={p === 0} aria-label="Seção anterior" onClick={() => setP(p - 1)}>
            <ChevronLeft size={18} />
          </button>
          <div className="lm-pontos">
            {secs.map((_, i) => (
              <i key={i} className={i === p ? 'is-on' : ''} />
            ))}
          </div>
          <button type="button" className="lm-acao" disabled={p >= secs.length - 1} aria-label="Próxima seção" onClick={() => setP(p + 1)}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </Cheia>
  )
}

export function VideoPlayer({ id, exemplo }: { id: string; exemplo?: boolean }) {
  const [tocar, setTocar] = useState(false)
  return (
    <div className="lm-yt">
      <div className="lm-yt__img">
        {tocar ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} title="Vídeo" allow="autoplay; encrypted-media" allowFullScreen />
        ) : (
          <>
            <img src={exemplo ? './licm/yt-player.png' : `https://img.youtube.com/vi/${id}/hqdefault.jpg`} alt="" />
            <button type="button" className="lm-yt__play" aria-label="Assistir" onClick={() => setTocar(true)}>
              <Play size={18} fill="#fff" />
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export function Previa({ it, onFechar, editar }: { it: Item; onFechar: () => void; editar?: () => void }) {
  const rod = editar ? (
    <div className="lm-rod2">
      <Botao v="texto" onClick={onFechar}>
        Fechar
      </Botao>
      <Botao onClick={editar}>Editar</Botao>
    </div>
  ) : undefined
  if (it.tipo === 'resumo') return <PreviaResumo r={it} onFechar={onFechar} acao={rod} />
  const titulo = it.tipo === 'video' ? 'Pré-visualização do vídeo' : it.tipo === 'audio' ? 'Pré-visualização do áudio' : 'Pré-visualização do quiz'
  const sub =
    it.tipo === 'video'
      ? 'É assim que os estudantes vão ver o vídeo, sem sair da lição.'
      : it.tipo === 'audio'
        ? 'É assim que os estudantes vão ouvir o áudio, sem sair da lição.'
        : 'Cada estudante recebe uma combinação diferente de questões do banco.'
  return (
    <Cheia titulo={titulo} sub={sub} onFechar={onFechar} rodape={rod ?? <Botao bloco v="contorno" onClick={onFechar}>Fechar</Botao>}>
      <div className="lm-pv">
        <strong style={{ fontSize: 16 }}>{it.titulo}</strong>
        {it.tipo === 'video' && it.videoId && <VideoPlayer id={it.videoId} exemplo={it.videoId === VIDEO_EXEMPLO.id} />}
        {it.tipo === 'audio' && (
          <div className="lm-audio">
            <div className="lm-audio__arq">
              <span className="lm-audio__ic">
                <Music size={18} />
              </span>
              <div>
                <b>{it.arquivo}</b>
                <small>
                  {it.tamanho} · {it.duracao}
                </small>
              </div>
            </div>
            <Player duracao={it.duracao ?? '0:00'} url={it.url} />
          </div>
        )}
        {it.tipo === 'quiz' && <p className="lm-sub">As questões são sorteadas do banco deste tópico na hora em que o estudante abre o quiz.</p>}
        {it.texto && textoPuro(it.texto) && <div className="lm-rich" dangerouslySetInnerHTML={{ __html: it.texto }} />}
      </div>
    </Cheia>
  )
}
