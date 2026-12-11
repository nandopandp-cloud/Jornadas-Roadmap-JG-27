// Corpo de cada tipo de questão (área de resposta). Recebem o valor e mostram as cores do resultado quando corrigidas.
import { Reorder, useDragControls } from 'framer-motion'
import { Check, GripVertical, Mic, Play, RotateCcw, Send, Square, Volume2, X, ZoomIn } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { arte, cx, useTeclasAlternativas } from '../nucleo/ui'
import { LETRAS, embaralhar, type Correcao, type Valor } from './correcao'
import type { Questao } from './tipos'
import { useFala } from './voz'
import { MSG_ERRO, useFala as useDitado, useGravador } from '../nucleo/captura'

type Q<T extends Questao['tipo']> = Extract<Questao, { tipo: T }>
export type PropsCorpo<T extends Questao['tipo']> = {
  q: Q<T>
  v: Valor
  setV: (v: Valor) => void
  res?: Correcao
  travado: boolean
  zoom: (src: string) => void
  /** avisa o quiz que o microfone falhou (toast vermelho); sem argumentos = “Sem acesso ao microfone” */
  micNegado?: (titulo?: string, texto?: string) => void
  /** envia a resposta (o mesmo que RESPONDER) */
  enviar?: () => void
}

/* ------------------------------------------------------------------ mídia */
export function Midia({ img, fonte, zoom, className }: { img: string; fonte?: string; zoom: (s: string) => void; className?: string }) {
  return (
    <figure className={cx('qz-midia', className)}>
      <div className="qz-midia__quadro">
        <img src={arte(img)} alt="" draggable={false} />
        <button type="button" className="qz-zoom" aria-label="Ampliar imagem" title="Ampliar imagem" onClick={() => zoom(img)}>
          <ZoomIn />
        </button>
      </div>
      {fonte && <figcaption>Fonte da imagem: {fonte}</figcaption>}
    </figure>
  )
}

/* ------------------------------------------------------------------ múltipla escolha */
export function CorpoMultipla({ q, v, setV, res, travado }: PropsCorpo<'multipla'>) {
  const comImg = q.alternativas.some((a) => a.img)
  // teclas A–D marcam a alternativa (Enter responde, pelo motor do quiz)
  useTeclasAlternativas(q.alternativas.length, (k) => setV(q.alternativas[k].id), !travado)
  return (
    <div className={cx('qz-alts', comImg && 'qz-alts--img')} role="radiogroup" aria-label="Alternativas">
      {q.alternativas.map((a, k) => {
        const sel = v === a.id
        const est = !res ? (sel ? 'sel' : '') : a.id === q.correta ? 'ok' : sel ? 'erro' : 'apagada'
        return (
          <button
            key={a.id}
            type="button"
            role="radio"
            aria-checked={sel}
            className={cx('qz-alt', est && `qz-alt--${est}`)}
            disabled={travado}
            onClick={() => setV(a.id)}
          >
            <span className="qz-letra">{LETRAS[k]}</span>
            {a.img && (
              <span className="qz-alt__img">
                <img src={arte(a.img)} alt={a.texto || `Alternativa ${LETRAS[k]}`} draggable={false} />
              </span>
            )}
            {a.texto && <span className="qz-alt__txt">{a.texto}</span>}
          </button>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ verdadeiro ou falso */
export function CorpoVF({ q, v, setV, res, travado }: PropsCorpo<'verdadeiro-falso'>) {
  const marcar = (id: string, b: boolean) => setV({ ...(v ?? {}), [id]: b })
  if (q.afirmacoes.length === 1) {
    const a = q.afirmacoes[0]
    return (
      <div className="qz-alts" role="radiogroup" aria-label="Verdadeiro ou falso">
        {[true, false].map((b) => {
          const sel = v?.[a.id] === b
          const est = !res ? (sel ? 'sel' : '') : a.verdadeira === b ? 'ok' : sel ? 'erro' : 'apagada'
          return (
            <button key={String(b)} type="button" role="radio" aria-checked={sel} className={cx('qz-alt', est && `qz-alt--${est}`)} disabled={travado} onClick={() => marcar(a.id, b)}>
              <span className="qz-letra">{b ? <Check /> : <X />}</span>
              <span className="qz-alt__txt">{b ? 'Verdadeiro' : 'Falso'}</span>
            </button>
          )
        })}
      </div>
    )
  }
  return (
    <div className="qz-vf">
      {q.afirmacoes.map((a, k) => {
        const m = v?.[a.id]
        const est = res ? (m === a.verdadeira ? 'ok' : 'erro') : ''
        return (
          <div key={a.id} className={cx('qz-vf__linha', est && `qz-vf__linha--${est}`)}>
            <span className="qz-letra">{k + 1}</span>
            <p>
              {a.texto}
              {res && m !== a.verdadeira && <small>Resposta certa: {a.verdadeira ? 'Verdadeiro' : 'Falso'}</small>}
            </p>
            <div className="qz-vf__bts" role="radiogroup" aria-label={`Afirmação ${k + 1}`}>
              {[true, false].map((b) => (
                <button key={String(b)} type="button" role="radio" aria-checked={m === b} className={cx('qz-vf__bt', m === b && 'qz-vf__bt--on')} disabled={travado} onClick={() => marcar(a.id, b)}>
                  {b ? 'V' : 'F'}
                </button>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ relacione (correlacione por coluna) */
const CORES_PAR = ['#3892f3', '#8a3ffc', '#e46f00', '#c82269', '#0265dc', '#b88d12']

export function CorpoRelacione({ q, v, setV, res, travado }: PropsCorpo<'relacione'>) {
  const pares = (v ?? []) as [string, string][]
  const [pend, setPend] = useState<{ lado: 'e' | 'd'; id: string } | null>(null)
  const direita = useMemo(() => {
    let r = embaralhar(q.pares, q.id + 'd')
    if (r.every((p, i) => p.id === q.pares[i].id) && r.length > 1) r = [...r.slice(1), r[0]]
    return r
  }, [q])
  const nPar = (lado: 'e' | 'd', id: string) => pares.findIndex((p) => (lado === 'e' ? p[0] : p[1]) === id)
  const clicar = (lado: 'e' | 'd', id: string) => {
    if (travado) return
    const k = nPar(lado, id)
    if (k >= 0) {
      // desfaz o par
      setV(pares.filter((_, i) => i !== k))
      setPend(null)
      return
    }
    if (!pend || pend.lado === lado) {
      setPend(pend?.id === id ? null : { lado, id })
      return
    }
    const novo: [string, string] = lado === 'd' ? [pend.id, id] : [id, pend.id]
    setV([...pares, novo])
    setPend(null)
  }
  const card = (lado: 'e' | 'd', p: Q<'relacione'>['pares'][number]) => {
    const k = nPar(lado, p.id)
    const ehPend = pend?.lado === lado && pend.id === p.id
    const num = k >= 0 ? k + 1 : ehPend ? pares.length + 1 : 0
    const cor = CORES_PAR[((num || 1) - 1) % CORES_PAR.length]
    let est = k >= 0 || ehPend ? 'par' : ''
    if (res && k >= 0) est = pares[k][0] === pares[k][1] ? 'ok' : 'erro'
    const img = lado === 'e' ? p.imgEsquerda : p.imgDireita
    const txt = lado === 'e' ? p.esquerda : p.direita
    return (
      <button
        key={lado + p.id}
        type="button"
        className={cx('qz-rel', est && `qz-rel--${est}`, img && 'qz-rel--img')}
        style={{ '--par': cor } as CSSProperties}
        aria-pressed={k >= 0 || ehPend}
        disabled={travado}
        onClick={() => clicar(lado, p.id)}
      >
        <span className="qz-letra">{num || ''}</span>
        {img && (
          <span className="qz-rel__img">
            <img src={arte(img)} alt={txt} draggable={false} />
          </span>
        )}
        {(!img || lado === 'd') && <span className="qz-rel__txt">{txt}</span>}
      </button>
    )
  }
  return (
    <div className="qz-relacione">
      {q.pares.map((p, i) => (
        <div key={p.id} className="qz-relacione__linha">
          {card('e', p)}
          {card('d', direita[i])}
        </div>
      ))}
      {!res && !travado && <p className="qz-dica">{pend ? 'Agora toque no card que combina com ele.' : 'Toque num card de cada coluna para formar um par. Toque de novo para desfazer.'}</p>}
    </div>
  )
}

/* ------------------------------------------------------------------ ordenar: lista arrastável */
function LinhaOrdenar({
  item,
  pos,
  total,
  mover,
  est,
  travado,
}: {
  item: Q<'ordenar'>['itens'][number]
  pos: number
  total: number
  mover: (de: number, para: number) => void
  est: string
  travado: boolean
}) {
  const ctrl = useDragControls()
  const tecla = (e: KeyboardEvent) => {
    if (e.key === 'ArrowUp' && pos > 0) {
      e.preventDefault()
      mover(pos, pos - 1)
    }
    if (e.key === 'ArrowDown' && pos < total - 1) {
      e.preventDefault()
      mover(pos, pos + 1)
    }
  }
  return (
    <Reorder.Item
      value={item.id}
      dragListener={false}
      dragControls={ctrl}
      className={cx('qz-ord', est && `qz-ord--${est}`)}
      whileDrag={{ scale: 1.02, boxShadow: '0 12px 28px rgba(0,161,154,.25)', zIndex: 5 }}
    >
      <button
        type="button"
        className="qz-ord__alca"
        aria-label={`Mover ${item.texto}. Posição ${pos + 1} de ${total}. Use as setas para cima e para baixo.`}
        disabled={travado}
        onPointerDown={(e) => !travado && ctrl.start(e)}
        onKeyDown={tecla}
      >
        <GripVertical />
      </button>
      {item.img && (
        <span className="qz-ord__img">
          <img src={arte(item.img)} alt="" draggable={false} />
        </span>
      )}
      <span className="qz-ord__txt">{item.texto}</span>
      <span className="qz-ord__pos" aria-hidden>
        {pos + 1}º
      </span>
    </Reorder.Item>
  )
}

export function CorpoOrdenar(p: PropsCorpo<'ordenar'>) {
  if (p.q.modo === 'frase') return <CorpoFrase {...p} />
  const { q, v, setV, res, travado } = p
  const ordem = v as string[]
  const mover = (de: number, para: number) => {
    const r = [...ordem]
    const [x] = r.splice(de, 1)
    r.splice(para, 0, x)
    setV(r)
    // mantém o foco na alça depois de mover pelo teclado
    requestAnimationFrame(() => (document.querySelectorAll('.qz-ord__alca')[para] as HTMLElement | undefined)?.focus())
  }
  return (
    <div>
      <Reorder.Group axis="y" values={ordem} onReorder={(r) => !travado && setV(r)} className="qz-ordlista">
        {ordem.map((id, i) => {
          const item = q.itens.find((x) => x.id === id)!
          const est = res ? (q.ordem[i] === id ? 'ok' : 'erro') : ''
          return <LinhaOrdenar key={id} item={item} pos={i} total={ordem.length} mover={mover} est={est} travado={travado} />
        })}
      </Reorder.Group>
      {!res && !travado && <p className="qz-dica">Arraste pela alça ⋮⋮ ou use as setas do teclado para trocar a ordem.</p>}
    </div>
  )
}

/* ------------------------------------------------------------------ ordenar: montar frase */
function CorpoFrase({ q, v, setV, res, travado }: PropsCorpo<'ordenar'>) {
  const linha = (v ?? []) as string[]
  const banco = useMemo(() => embaralhar(q.itens, q.id + 'b'), [q])
  const [arrastando, setArrastando] = useState<string | null>(null)
  const por = (id: string) => q.itens.find((i) => i.id === id)!
  const colocar = (id: string, antesDe?: string) => {
    if (travado) return
    const r = linha.filter((x) => x !== id)
    const k = antesDe ? r.indexOf(antesDe) : -1
    if (k >= 0) r.splice(k, 0, id)
    else r.push(id)
    setV(r)
  }
  const tirar = (id: string) => !travado && setV(linha.filter((x) => x !== id))
  const teclaLinha = (e: KeyboardEvent, i: number) => {
    const para = e.key === 'ArrowLeft' ? i - 1 : e.key === 'ArrowRight' ? i + 1 : -1
    if (para < 0 || para >= linha.length) return
    e.preventDefault()
    const r = [...linha]
    ;[r[i], r[para]] = [r[para], r[i]]
    setV(r)
    requestAnimationFrame(() => (document.querySelectorAll('.qz-frase__linha .qz-palavra')[para] as HTMLElement | undefined)?.focus())
  }
  const errada = res && !res.certa
  return (
    <div className="qz-frase">
      <div
        className={cx('qz-frase__linha', arrastando && 'qz-frase__linha--alvo')}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const id = e.dataTransfer.getData('text/plain')
          if (id) colocar(id)
          setArrastando(null)
        }}
        aria-label="Sua frase"
      >
        {linha.length === 0 && !travado && <span className="qz-frase__vazia">Toque ou arraste as palavras para cá</span>}
        {linha.map((id, i) => {
          const est = res ? (q.ordem[i] === id ? 'ok' : 'erro') : ''
          return (
            <button
              key={id}
              type="button"
              className={cx('qz-palavra', est && `qz-palavra--${est}`)}
              draggable={!travado}
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', id)
                setArrastando(id)
              }}
              onDragEnd={() => setArrastando(null)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                e.stopPropagation()
                const de = e.dataTransfer.getData('text/plain')
                if (de && de !== id) colocar(de, id)
                setArrastando(null)
              }}
              onClick={() => tirar(id)}
              onKeyDown={(e) => teclaLinha(e, i)}
              disabled={travado}
              aria-label={`${por(id).texto} — posição ${i + 1}. Enter devolve; setas trocam a posição.`}
            >
              {por(id).texto}
            </button>
          )
        })}
      </div>
      {errada && (
        <p className="qz-frase__certa">
          <b>Ordem correta:</b> {q.ordem.map((id) => por(id).texto).join(' ')}
        </p>
      )}
      <div
        className="qz-frase__banco"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const id = e.dataTransfer.getData('text/plain')
          if (id) tirar(id)
          setArrastando(null)
        }}
      >
        {banco.map((it) =>
          linha.includes(it.id) ? (
            <span key={it.id} className="qz-palavra qz-palavra--vaga" aria-hidden>
              {it.texto}
            </span>
          ) : (
            <button
              key={it.id}
              type="button"
              className="qz-palavra"
              draggable={!travado}
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', it.id)
                setArrastando(it.id)
              }}
              onDragEnd={() => setArrastando(null)}
              onClick={() => colocar(it.id)}
              disabled={travado}
            >
              {it.texto}
            </button>
          ),
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ classificar (correlacione por linha) */
export function CorpoClassificar({ q, v, setV, res, travado }: PropsCorpo<'classificar'>) {
  const itens = useMemo(() => embaralhar(q.itens, q.id), [q])
  return (
    <div className="qz-classe">
      {itens.map((it) => {
        const m = v?.[it.id]
        const est = res ? (m === it.grupo ? 'ok' : 'erro') : m ? 'sel' : ''
        return (
          <div key={it.id} className={cx('qz-classe__linha', est && `qz-classe__linha--${est}`)}>
            {it.img && (
              <span className="qz-classe__img">
                <img src={arte(it.img)} alt="" draggable={false} />
              </span>
            )}
            <p>
              {it.texto}
              {res && m !== it.grupo && <small>Certo: {q.grupos.find((g) => g.id === it.grupo)?.nome}</small>}
            </p>
            <div className="qz-classe__grupos" role="radiogroup" aria-label={`Classificar ${it.texto}`}>
              {q.grupos.map((g) => (
                <button key={g.id} type="button" role="radio" aria-checked={m === g.id} className={cx('qz-vf__bt', m === g.id && 'qz-vf__bt--on')} disabled={travado} onClick={() => setV({ ...(v ?? {}), [it.id]: g.id })}>
                  {g.nome}
                </button>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ discursiva */
/** junta um trecho falado ao texto que já estava no campo */
const anexar = (base: string, trecho: string) => (base.trim() ? `${base.replace(/\s*$/, '')} ${trecho}` : trecho).slice(0, 1000)

export function CorpoDiscursiva({ q, v, setV, res, travado, micNegado }: PropsCorpo<'discursiva'>) {
  const texto = (v ?? '') as string
  const vRef = useRef(texto)
  vRef.current = texto
  // ditado real: cada trecho final entra no campo exatamente como foi reconhecido
  const ditado = useDitado((trecho) => {
    const novo = anexar(vRef.current, trecho)
    vRef.current = novo
    setV(novo)
  })
  const ouvindo = ditado.ouvindo
  useEffect(() => {
    if (!ditado.erro) return
    const [t, x] = MSG_ERRO[ditado.erro]
    micNegado?.(t, x)
    ditado.limparErro()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ditado.erro])
  const gravar = () => {
    if (ouvindo) return ditado.parar()
    ditado.iniciar()
  }
  const mostrado = ouvindo && ditado.parcial ? anexar(texto, ditado.parcial) : texto
  return (
    <div className={cx('qz-disc', travado && 'qz-disc--travado', ouvindo && 'qz-disc--gravando')} data-questao={q.id}>
      <textarea
        value={mostrado}
        onChange={(e) => setV(e.target.value.slice(0, 1000))}
        placeholder={ouvindo ? 'Pode falar, estamos ouvindo…' : 'Escreva sua resposta aqui...'}
        readOnly={travado || ouvindo}
        aria-label="Sua resposta"
        rows={6}
      />
      <div className="qz-disc__pe">
        <span className="qz-disc__cont">
          {ouvindo ? (
            <span className="qz-gravando">
              <i /> Ouvindo… fale sua resposta
            </span>
          ) : (
            `${texto.length} / 1000`
          )}
        </span>
        <button
          type="button"
          className={cx('qz-mic', ouvindo && 'qz-mic--parar')}
          onClick={gravar}
          disabled={travado}
          aria-label={ouvindo ? 'Parar de ouvir' : 'Responder por voz'}
          title={ouvindo ? 'Parar de ouvir' : 'Responder por voz'}
        >
          {ouvindo ? <Square /> : <Mic />}
        </button>
      </div>
      {res?.retorno && travado && <span className="qz-sr">{res.retorno}</span>}
    </div>
  )
}

/* ------------------------------------------------------------------ fluência leitora */
/** ondas: com `nivel` (0–1) as barras seguem o volume real do microfone */
function Onda({ ativa, cor, nivel }: { ativa: boolean; cor?: string; nivel?: number }) {
  const barras = useMemo(() => Array.from({ length: 48 }, (_, i) => 0.25 + Math.abs(Math.sin(i * 1.7)) * 0.75 * (i % 12 < 9 ? 1 : 0.3)), [])
  const vivo = typeof nivel === 'number'
  const ganho = vivo ? Math.min(1, 0.12 + nivel! * 3.2) : 1
  return (
    <div className={cx('qz-onda', ativa && !vivo && 'qz-onda--ativa', vivo && 'qz-onda--viva')} style={cor ? ({ '--onda': cor } as CSSProperties) : undefined} aria-hidden>
      {barras.map((h, i) => (
        <i key={i} style={{ height: `${Math.max(8, Math.round(h * 100 * ganho))}%`, animationDelay: `${(i % 8) * 0.08}s` }} />
      ))}
    </div>
  )
}

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s) % 60).padStart(2, '0')}`

export function CorpoFluencia({ q, v, setV, res, travado, zoom, micNegado, enviar }: PropsCorpo<'fluencia'>) {
  const g = useGravador()
  // transcrição em paralelo (só mostra o que o navegador reconheceu de fato; erros dela não interrompem a gravação)
  const ditado = useDitado()
  const estado = (v?.estado ?? 'pronto') as 'pronto' | 'gravando' | 'enviar'
  const modelo = q.modelo ?? 'frase'
  const vRef = useRef(v)
  vRef.current = v
  const transcricao = [ditado.texto, ditado.parcial].filter(Boolean).join(' ').trim()

  // erro real do microfone → toast do quiz
  useEffect(() => {
    if (!g.erro) return
    const [t, x] = MSG_ERRO[g.erro]
    micNegado?.(t, x)
    g.limparErro()
    setV({ estado: 'pronto' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.erro])

  // terminou de gravar: guarda a gravação real (url + duração) e a transcrição real, se houver
  useEffect(() => {
    if (!g.url || g.gravando || vRef.current?.estado !== 'gravando') return
    setV({ estado: 'enviar', url: g.url, segundos: g.segundos, transcricao: ditado.texto || undefined })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.url, g.gravando])

  // a transcrição final pode chegar um pouco depois do fim da gravação
  useEffect(() => {
    if (vRef.current?.estado === 'enviar' && ditado.texto && vRef.current.transcricao !== ditado.texto && !res) setV({ ...vRef.current, transcricao: ditado.texto })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ditado.texto])

  const tocar = async () => {
    if (q.micNegado) return micNegado?.()
    g.descartar()
    const ok = await g.iniciar()
    if (!ok) return
    setV({ estado: 'gravando' })
    if (ditado.suportado) ditado.iniciar()
  }
  const parar = () => {
    g.parar()
    ditado.parar()
  }
  const deNovo = () => {
    g.descartar()
    setV({ estado: 'pronto' })
  }

  let conteudo: ReactNode = null
  if (modelo === 'palavra') conteudo = q.img ? <Midia img={q.img} fonte={q.fonte} zoom={zoom} className="qz-midia--larga" /> : <div className="qz-bloco qz-bloco--g">{q.texto}</div>
  else if (modelo === 'duas-palavras')
    conteudo = (
      <div className="qz-flu__duas">
        {(q.imagens ?? []).map((im) => (
          <div key={im.rotulo} className="qz-flu__card">
            <img src={arte(im.img)} alt="" draggable={false} />
            <b>{im.rotulo}</b>
          </div>
        ))}
      </div>
    )
  else if (modelo === 'dialogo' && q.img) conteudo = <Midia img={q.img} fonte={q.fonte} zoom={zoom} className="qz-midia--larga" />
  else
    conteudo = (
      <div className={cx('qz-flu__par', !q.img && 'qz-flu__par--so')}>
        <div className={cx('qz-bloco', modelo === 'entonacao' && 'qz-bloco--g')}>
          {q.texto.split('\n').map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </div>
        {q.img && <Midia img={q.img} zoom={zoom} />}
      </div>
    )

  const url = (v?.url as string | undefined) ?? res?.gravacao?.url
  const lido = (v?.transcricao as string | undefined) ?? res?.transcricao
  const temGravacao = estado === 'enviar' && !!url

  return (
    <div className="qz-flu">
      {conteudo}
      <hr className="qz-sep" />
      {temGravacao ? (
        <div className="qz-ouvir-grav">
          <p className="qz-ouvir-grav__tit">Ouça sua gravação{v?.segundos ? ` (${mmss(v.segundos)})` : ''}</p>
          <audio className="qz-ouvir-grav__player" controls src={url} preload="metadata" aria-label="Sua gravação" />
          {lido ? (
            <p className="qz-ouvir-grav__trans">
              <small>O que entendemos da sua leitura:</small> “{lido}”
            </p>
          ) : (
            <p className="qz-ouvir-grav__trans qz-ouvir-grav__trans--sem">
              <small>{ditado.suportado ? 'Não conseguimos transcrever esta gravação.' : 'Transcrição indisponível neste navegador.'}</small>
            </p>
          )}
          {!res && !travado && (
            <div className="qz-ouvir-grav__bts">
              <button type="button" className="qz-falar qz-falar--sec" onClick={deNovo}>
                <RotateCcw /> Gravar de novo
              </button>
              <button type="button" className="qz-falar qz-falar--pri" onClick={enviar}>
                <Send /> Enviar
              </button>
            </div>
          )}
        </div>
      ) : estado === 'gravando' && g.gravando ? (
        <div className="qz-grav-bloco">
          <div className="qz-grav">
            <div className="qz-grav__onda">
              <Onda ativa nivel={g.nivel} />
            </div>
            <span className="qz-grav__tempo" aria-live="off">
              {mmss(g.segundos)}
            </span>
            <button type="button" className="qz-grav__bt" aria-label="Parar gravação" title="Parar gravação" onClick={parar}>
              <Square />
            </button>
          </div>
          {transcricao && (
            <p className="qz-ouvir-grav__trans qz-ouvir-grav__trans--vivo" aria-live="polite">
              <small>Ouvindo:</small> {transcricao}
            </p>
          )}
        </div>
      ) : (
        <button type="button" className="qz-falar" onClick={tocar} disabled={travado}>
          <Mic /> Toque para falar
        </button>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ ditado */
export function BotaoOuvir({ texto, devagar = true }: { texto: string; devagar?: boolean }) {
  const { tocando, tocar, parar } = useFala()
  return (
    <button type="button" className={cx('qz-ouvir', tocando && 'qz-ouvir--on')} onClick={() => (tocando ? parar() : tocar(texto, devagar))} aria-label={tocando ? 'Parar áudio' : 'Ouvir o ditado'} title={tocando ? 'Parar' : 'Ouvir'}>
      {tocando ? <Volume2 /> : <Play />}
    </button>
  )
}

export function CorpoDitado({ q, v, setV, res, travado }: PropsCorpo<'ditado'>) {
  const semVoz = typeof window !== 'undefined' && !('speechSynthesis' in window)
  const caixas = useRef<(HTMLInputElement | null)[]>([])
  const imagem = (
    <div className="qz-dit__img">
      {q.img ? <img src={arte(q.img)} alt="" draggable={false} /> : <Volume2 className="qz-dit__som" />}
      <BotaoOuvir texto={q.resposta} />
      {semVoz && <small className="qz-dit__semvoz">Áudio indisponível neste navegador: “{q.resposta}”</small>}
    </div>
  )
  if (q.nivel === 'letra') {
    const est = res ? (res.certa ? 'ok' : 'erro') : v ? 'sel' : ''
    return (
      <div className="qz-dit qz-dit--letra">
        {imagem}
        <input
          className={cx('qz-caixa qz-caixa--g', est && `qz-caixa--${est}`)}
          value={(v ?? '') as string}
          maxLength={1}
          readOnly={travado}
          aria-label="Primeira letra"
          onChange={(e) => setV(e.target.value.slice(-1).toLocaleUpperCase('pt-BR'))}
        />
      </div>
    )
  }
  if (q.nivel === 'palavra') {
    const letras = (v ?? []) as string[]
    const certas = [...q.resposta.toLocaleUpperCase('pt-BR')]
    const mudar = (i: number, s: string) => {
      const c = s.slice(-1).toLocaleUpperCase('pt-BR')
      const r = [...letras]
      r[i] = c
      setV(r)
      if (c && i < letras.length - 1) caixas.current[i + 1]?.focus()
    }
    return (
      <div className="qz-dit">
        {imagem}
        <hr className="qz-sep" />
        <div className="qz-caixas">
          {letras.map((l, i) => {
            const est = res ? (l === certas[i] ? 'ok' : 'erro') : l ? 'sel' : ''
            return (
              <input
                key={i}
                ref={(el) => {
                  caixas.current[i] = el
                }}
                className={cx('qz-caixa', est && `qz-caixa--${est}`)}
                value={l}
                maxLength={2}
                readOnly={travado}
                aria-label={`Letra ${i + 1} de ${letras.length}`}
                onChange={(e) => mudar(i, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Backspace' && !l && i > 0) caixas.current[i - 1]?.focus()
                  if (e.key === 'ArrowLeft' && i > 0) caixas.current[i - 1]?.focus()
                  if (e.key === 'ArrowRight' && i < letras.length - 1) caixas.current[i + 1]?.focus()
                }}
              />
            )
          })}
        </div>
        {res && !res.certa && <p className="qz-frase__certa">Palavra certa: <b>{q.resposta.toLocaleUpperCase('pt-BR')}</b></p>}
      </div>
    )
  }
  const est = res ? (res.certa ? 'ok' : 'erro') : ''
  return (
    <div className="qz-dit">
      {imagem}
      <hr className="qz-sep" />
      <input
        className={cx('qz-linha-txt', est && `qz-linha-txt--${est}`)}
        value={(v ?? '') as string}
        readOnly={travado}
        placeholder="Escreva sua resposta aqui..."
        aria-label="O que você escutou"
        onChange={(e) => setV(e.target.value)}
      />
      {res && !res.certa && (
        <p className="qz-frase__certa">
          Frase certa: <b>{q.resposta}</b>
        </p>
      )}
    </div>
  )
}
