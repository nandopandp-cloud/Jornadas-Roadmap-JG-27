// Projeto: Tarefa 1 (instruções), 2 (envio de arquivos), 3 (autoavaliação) e 4 (quiz por tópico).
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, Check, CheckCircle2, ChevronDown, Clock, CloudUpload, Delete, Loader2, Mic, RefreshCw, Send, Square, Trash2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type ReactNode } from 'react'
import { MSG_ERRO, useFala } from '../../nucleo/captura'
import { useSquad } from '../../nucleo/estado'
import { Arte, Botao, IcBotao, cx } from '../../nucleo/ui'
import { Quiz, type Questao, type ResultadoQuiz } from '../../quiz'
import {
  Banner,
  BotaoVer,
  BotaoVoltar,
  CabTarefa,
  Hex,
  Miniatura,
  ModalArte,
  Rodape,
  TituloLinhas,
  Visualizar,
  extDe,
  hoje,
  hojeCurto,
  kb,
  useMarcarAtividade,
  useProjeto,
  type ArqProj,
} from './comum'
import { EMOCOES, PASSOS, PERGUNTAS, PONTOS_POR_TOPICO, PROJETO, QUESTOES, TOPICOS } from './dados'

/** volta para a visão geral (pela pilha quando houver) */
function useSair() {
  const { voltar, podeVoltar, tela } = useSquad()
  return () => (podeVoltar ? voltar() : tela('visao'))
}

/* ================================================================== TAREFA 1 */
export function T1({ variante }: { variante?: 'passo1' | 'todos' }) {
  const { premiar } = useSquad()
  const { p, mudar, expirado } = useProjeto()
  const sair = useSair()
  const marcar = useMarcarAtividade()
  const leitura = p.t1.feita || expirado
  const [passos, setPassos] = useState<boolean[]>(() => (variante === 'todos' ? [true, true, true, true] : variante === 'passo1' ? [true, false, false, false] : p.t1.feita ? [true, true, true, true] : p.t1.passos))
  const [abertos, setAbertos] = useState<number[]>(leitura ? [] : variante === 'todos' ? [] : [0])
  const todos = passos.every(Boolean)

  const marcarPasso = (i: number) => {
    if (leitura) return
    const n = passos.map((v, k) => (k === i ? !v : v))
    setPassos(n)
    mudar((v) => void (v.t1.passos = n))
    if (n[i] && i < PASSOS.length - 1 && !n[i + 1]) setAbertos((l) => [...l.filter((x) => x !== i), i + 1])
  }
  const finalizar = () => {
    mudar((v) => {
      v.t1.passos = [true, true, true, true]
      v.t1.feita = true
    })
    marcar('andamento')
    premiar({ pontos: 50, estrelas: 2, motivo: 'Tarefa 1 concluída · +25% no projeto' })
    sair()
  }
  return (
    <div className="sq-pagina pj-pag">
      <Banner n="projetos/banner-tarefa1-instrucoes" />
      <div className="pj-col pj-col--larga">
        <CabTarefa tag="Tarefa 1" titulo="Instruções do projeto">
          <p className="pj-suave pj-centro">{PROJETO.instrucoes}</p>
        </CabTarefa>
        <TituloLinhas>Passo a passo</TituloLinhas>
        {leitura && (
          <p className="pj-mini pj-suave pj-centro">
            <CheckCircle2 className="pj-ic-inline" /> Tarefa finalizada. As instruções ficam aqui para consulta.
          </p>
        )}
        <div className="pj-acord">
          {PASSOS.map((ps, i) => {
            const ab = abertos.includes(i)
            const feito = passos[i]
            return (
              <div key={ps.titulo} className={cx('pj-acord__item', ab && 'pj-acord__item--aberto')}>
                <button type="button" className="pj-acord__cab" aria-expanded={ab} onClick={() => setAbertos((l) => (ab ? l.filter((x) => x !== i) : [...l, i]))}>
                  {feito ? (
                    <span className="pj-ind pj-ind--feita pj-ind--p">
                      <Check />
                    </span>
                  ) : (
                    <span className="pj-ind pj-ind--p">{i + 1}</span>
                  )}
                  <b className={cx(feito && 'pj-feito')}>
                    Passo {i + 1} · {ps.titulo}
                  </b>
                  <ChevronDown className="pj-chev" />
                </button>
                <AnimatePresence initial={false}>
                  {ab && (
                    <motion.div className="pj-acord__corpo" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                      <div className="pj-acord__dentro">
                        <p className={cx('pj-suave', feito && 'pj-riscado')}>{ps.texto}</p>
                        <label className={cx('pj-check', leitura && 'pj-check--off')}>
                          <input type="checkbox" checked={feito} disabled={leitura} onChange={() => marcarPasso(i)} />
                          <span>Marcar como feito</span>
                        </label>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
        {!leitura && (
          <p className="pj-mini pj-suave pj-centro">
            {passos.filter(Boolean).length} de {PASSOS.length} passos feitos
          </p>
        )}
      </div>
      <Rodape>
        <BotaoVoltar onClick={sair} />
        {!leitura && (
          <Botao disabled={!todos} onClick={finalizar}>
            Finalizar
          </Botao>
        )}
      </Rodape>
    </div>
  )
}

/* ================================================================== TAREFA 2 */
type Item = ArqProj & { estado: 'carregando' | 'erro' | 'ok'; progresso: number; motivo?: string; podeTentar?: boolean; falhar?: boolean }
export type VarT2 = 'carregando' | 'erro' | 'carregado' | 'dois' | 'entregue' | 'excluir' | 'confirmar'

const ACEITOS = ['jpg', 'jpeg', 'png', 'pdf', 'docx']
const MAX_MB = 10
let seq = 0
const novoId = () => `a${Date.now()}-${++seq}`
/** arquivo de verdade do estudante: nome, tamanho real e o próprio conteúdo (prévia) */
const deArquivo = (f: File) => ({ nome: f.name, bytes: f.size, url: URL.createObjectURL(f), real: true })
const EX_DOCX = (): Item => ({ id: novoId(), nome: 'horta_plano_do_grupo.docx', bytes: 120 * 1024, ext: 'docx', estado: 'ok', progresso: 100 })
const EX_PNG = (): Item => ({ id: novoId(), nome: 'horta_mapa_canteiros.png', bytes: 120 * 1024, ext: 'png', estado: 'ok', progresso: 100 })
const EXEMPLOS_T2 = [
  { nome: 'horta_plano_do_grupo.docx', bytes: 120 * 1024, rot: 'envia certinho' },
  { nome: 'horta_mapa_canteiros.png', bytes: 340 * 1024, rot: 'envia certinho' },
  { nome: 'horta_fotos_conexao.pdf', bytes: 220 * 1024, rot: 'falha no 1º envio', falhar: true },
  { nome: 'horta_video.mp4', bytes: 8 * 1024 * 1024, rot: 'formato não aceito' },
  { nome: 'horta_apresentacao.pdf', bytes: 14 * 1024 * 1024, rot: 'maior que 10 MB' },
]

export function T2({ variante }: { variante?: VarT2 }) {
  const { aviso, premiar } = useSquad()
  const { p, mudar, expirado } = useProjeto()
  const sair = useSair()
  const marcar = useMarcarAtividade()
  const entregue = variante === 'entregue' || p.t2.enviada
  const [itens, setItens] = useState<Item[]>(() => {
    if (variante === 'carregando') return [{ id: novoId(), nome: 'horta_plano_do_grupo.docx', bytes: 120 * 1024, ext: 'docx', estado: 'carregando', progresso: 50 }]
    if (variante === 'erro') return [{ id: novoId(), nome: 'horta_plano_do_grupo.docx', bytes: 120 * 1024, ext: 'docx', estado: 'erro', progresso: 100, motivo: 'Falha ao carregar!', podeTentar: true }]
    if (variante === 'carregado' || variante === 'confirmar') return [EX_DOCX()]
    if (variante === 'dois' || variante === 'excluir' || variante === 'entregue') return [EX_DOCX(), EX_PNG()]
    return p.t2.arquivos.map((a) => ({ ...a, estado: 'ok' as const, progresso: 100 }))
  })
  const [sobre, setSobre] = useState(false)
  const [modal, setModal] = useState<{ tipo: 'excluir'; id: string } | { tipo: 'enviar' } | null>(
    variante === 'excluir' ? { tipo: 'excluir', id: '' } : variante === 'confirmar' ? { tipo: 'enviar' } : null,
  )
  const [ver, setVer] = useState<Item | null>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (variante === 'erro') aviso('erro', 'Falha ao carregar o arquivo', 'Envie outra imagem ou documento legível e tente novamente.')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // guarda os arquivos carregados (antes do envio)
  useEffect(() => {
    if (entregue || variante) return
    mudar((v) => void (v.t2.arquivos = itens.filter((i) => i.estado === 'ok').map(({ id, nome, bytes, ext, url, real }) => ({ id, nome, bytes, ext, url, real }))))
  }, [itens, entregue, variante, mudar])

  // progresso simulado: +8–18% a cada 220 ms
  const carregando = itens.some((i) => i.estado === 'carregando')
  useEffect(() => {
    if (!carregando) return
    const t = window.setInterval(() => {
      setItens((l) =>
        l.map((i) => {
          if (i.estado !== 'carregando') return i
          const pr = Math.min(100, i.progresso + 8 + Math.random() * 10)
          if (pr < 100) return { ...i, progresso: pr }
          if (i.falhar) {
            aviso('erro', 'Falha ao carregar o arquivo', 'Envie outra imagem ou documento legível e tente novamente.')
            return { ...i, progresso: 100, estado: 'erro', motivo: 'Falha ao carregar!', podeTentar: true, falhar: false }
          }
          return { ...i, progresso: 100, estado: 'ok' }
        }),
      )
    }, 220)
    return () => window.clearInterval(t)
  }, [carregando, aviso])

  const adicionar = (lista: { nome: string; bytes: number; url?: string; falhar?: boolean; real?: boolean }[]) => {
    const novos: Item[] = lista.map((f) => {
      const ext = extDe(f.nome)
      const base = { id: novoId(), nome: f.nome, bytes: f.bytes, ext, url: f.url, real: f.real, progresso: 0 }
      if (!ACEITOS.includes(ext)) return { ...base, estado: 'erro', progresso: 100, motivo: 'Formato não aceito!' }
      if (f.bytes > MAX_MB * 1024 * 1024) return { ...base, estado: 'erro', progresso: 100, motivo: `Arquivo maior que ${MAX_MB} MB!` }
      return { ...base, estado: 'carregando', falhar: f.falhar }
    })
    if (novos.some((n) => n.motivo === 'Formato não aceito!')) aviso('erro', 'Formato não aceito!', 'Envie arquivos em JPG, PNG, PDF ou DOCX.')
    if (novos.some((n) => n.motivo?.startsWith('Arquivo maior'))) aviso('erro', 'Arquivo muito grande!', `Cada arquivo pode ter até ${MAX_MB} MB.`)
    setItens((l) => [...l, ...novos])
  }
  const doInput = (ev: ChangeEvent<HTMLInputElement>) => {
    const fs = Array.from(ev.target.files ?? [])
    ev.target.value = ''
    adicionar(fs.map(deArquivo))
  }
  const soltar = (ev: DragEvent) => {
    ev.preventDefault()
    setSobre(false)
    if (entregue) return
    const fs = Array.from(ev.dataTransfer.files ?? [])
    adicionar(fs.map(deArquivo))
  }
  const remover = (id: string) => setItens((l) => l.filter((i) => i.id !== id))
  const tentar = (id: string) => setItens((l) => l.map((i) => (i.id === id ? { ...i, estado: 'carregando', progresso: 0, motivo: undefined } : i)))
  const prontos = itens.filter((i) => i.estado === 'ok')

  const enviar = () => {
    const quando = hojeCurto()
    mudar((v) => {
      v.t2.arquivos = prontos.map(({ id, nome, bytes, ext, url, real }) => ({ id, nome, bytes, ext, url, real, quando }))
      v.t2.enviada = true
      v.t2.quando = quando
    })
    marcar('andamento')
    setModal(null)
    premiar({ pontos: 100, estrelas: 3, motivo: 'Projeto enviado · Tarefa 2 concluída' })
    sair()
  }

  const lista = entregue ? (variante === 'entregue' ? itens.map((i) => ({ ...i, quando: '05/12/26' })) : p.t2.arquivos.map((a) => ({ ...a, estado: 'ok' as const, progresso: 100 }))) : itens

  return (
    <div className="sq-pagina pj-pag">
      <Banner n="projetos/banner-tarefa2-envio" />
      <div className="pj-col pj-col--larga">
        <CabTarefa tag="Tarefa 2" titulo="Envie o seu projeto">
          <p className="pj-suave pj-centro">Aqui você pode enviar arquivos para mostrar o seu trabalho: imagem ou documento. Escolha o que representa melhor o que você fez e envie.</p>
        </CabTarefa>
        <TituloLinhas>Conteúdos enviados</TituloLinhas>
        {!entregue && !expirado && (
          <>
            <div
              role="button"
              tabIndex={0}
              className={cx('pj-upload', sobre && 'pj-upload--sobre')}
              onClick={() => input.current?.click()}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault()
                setSobre(true)
              }}
              onDragLeave={() => setSobre(false)}
              onDrop={soltar}
            >
              <CloudUpload />
              <b>{sobre ? 'Solte os arquivos aqui' : 'Arraste e solte aqui'}</b>
              <span>ou clique para selecionar do seu dispositivo.</span>
              <small>Formatos: JPG, PNG, PDF, DOCX • até {MAX_MB} MB</small>
            </div>
            <input ref={input} type="file" hidden multiple accept=".jpg,.jpeg,.png,.pdf,.docx" onChange={doInput} />
            {itens.length === 0 && (
              <div className="pj-proto">
                <span>Protótipo · usar arquivo de exemplo:</span>
                {EXEMPLOS_T2.map((x) => (
                  <button key={x.nome} type="button" onClick={() => adicionar([x])}>
                    {x.nome} <small>({x.rot})</small>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        <div className="pj-arqs">
          <AnimatePresence initial={false}>
            {lista.map((i) => (
              <motion.div key={i.id} layout className={cx('pj-arq', i.estado === 'erro' && 'pj-arq--erro')} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }}>
                <div className="pj-arq__linha">
                  <Miniatura arq={i} />
                  <div className="pj-arq__txt">
                    <b className="sq-trunc">{i.nome}</b>
                    {i.estado === 'carregando' && (
                      <small>
                        {kb((i.bytes * i.progresso) / 100)} de {kb(i.bytes)} • <Loader2 className="pj-gira" /> Carregando...
                      </small>
                    )}
                    {i.estado === 'erro' && (
                      <small className="pj-erro">
                        <AlertCircle /> {i.motivo}
                      </small>
                    )}
                    {i.estado === 'ok' && (
                      <small>
                        {kb(i.bytes)} de {kb(i.bytes)} •{' '}
                        {entregue ? (
                          `Entregue em ${i.quando ?? p.t2.quando ?? '05/12/26'}`
                        ) : (
                          <>
                            <CheckCircle2 className="pj-ok" /> Concluído
                          </>
                        )}
                      </small>
                    )}
                  </div>
                  {i.estado === 'carregando' && (
                    <IcBotao rotulo="Cancelar envio" borda onClick={() => remover(i.id)}>
                      <X />
                    </IcBotao>
                  )}
                  {i.estado === 'erro' && i.podeTentar && (
                    <IcBotao rotulo="Tentar de novo" borda onClick={() => tentar(i.id)}>
                      <RefreshCw />
                    </IcBotao>
                  )}
                  {i.estado === 'erro' && !i.podeTentar && (
                    <IcBotao rotulo="Remover" borda onClick={() => remover(i.id)}>
                      <X />
                    </IcBotao>
                  )}
                  {i.estado === 'ok' && <BotaoVer onClick={() => setVer(i)} />}
                  {i.estado === 'ok' && !entregue && (
                    <IcBotao rotulo="Excluir arquivo" className="pj-lixo" onClick={() => setModal({ tipo: 'excluir', id: i.id })}>
                      <Trash2 />
                    </IcBotao>
                  )}
                </div>
                {!entregue && (
                  <div className={cx('pj-prog', i.estado === 'erro' && 'pj-prog--erro', i.estado === 'ok' && 'pj-prog--ok')}>
                    <i style={{ width: `${i.progresso}%` }} />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        {entregue && (
          <motion.div className="pj-callout" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
            <Arte n="projetos/arquivos-enviados" />
            <div>
              <b>Arquivos já enviados!</b>
              <p>Seus arquivos já foram enviados. Não é possível adicionar novos arquivos ou remover os que já estão aqui.</p>
            </div>
          </motion.div>
        )}
      </div>
      <Rodape>
        <BotaoVoltar onClick={sair} />
        {!entregue && !expirado && (
          <Botao disabled={!prontos.length || carregando} onClick={() => setModal({ tipo: 'enviar' })}>
            Enviar projeto
          </Botao>
        )}
      </Rodape>

      <ModalArte
        aberto={modal?.tipo === 'excluir'}
        onFechar={() => setModal(null)}
        arte="projetos/lixeira-excluir"
        titulo="Excluir este arquivo?"
        texto="Ao excluir este arquivo, você precisará enviar outro para continuar."
        principal="Sim, excluir"
        perigo
        aoPrincipal={() => {
          if (modal?.tipo === 'excluir') remover(modal.id || itens[itens.length - 1]?.id)
          setModal(null)
          aviso('info', 'Arquivo excluído')
        }}
      />
      <ModalArte
        aberto={modal?.tipo === 'enviar'}
        onFechar={() => setModal(null)}
        icone={<Send />}
        titulo="Quer mesmo enviar este projeto?"
        texto="Depois de enviar, você não poderá adicionar novos arquivos nem excluir os que já enviou."
        principal="Enviar projeto"
        aoPrincipal={enviar}
        link="Voltar"
      />
      <Visualizar arq={ver} onFechar={() => setVer(null)} />
    </div>
  )
}

/* ================================================================== TAREFA 3 */
export type VarT3 = 'emocao' | 'ruim' | 'pergunta' | 'gravando' | 'preenchida' | 'apagar' | 'pergunta-2'

export function T3({ variante }: { variante?: VarT3 }) {
  const { premiar, aviso } = useSquad()
  const { p, mudar } = useProjeto()
  const sair = useSair()
  const marcar = useMarcarAtividade()
  const passoIni = !variante || variante === 'emocao' || variante === 'ruim' ? 1 : variante === 'pergunta-2' ? 3 : 2
  const [passo, setPasso] = useState(passoIni)
  const [emocao, setEmocao] = useState<number | null>(variante === 'emocao' ? 0 : variante === 'ruim' ? 4 : variante ? 0 : p.t3.emocao)
  const [resp, setResp] = useState<string[]>(() =>
    variante === 'preenchida' || variante === 'apagar' ? [PERGUNTAS[0].exemplo, ''] : variante === 'pergunta-2' ? [PERGUNTAS[0].exemplo, PERGUNTAS[1].exemplo] : variante ? ['', ''] : [...p.t3.respostas],
  )
  // atalho "gravando" = só o estado visual; o ditado de verdade usa o microfone (Web Speech API)
  const [demo, setDemo] = useState(variante === 'gravando')
  const [apagar, setApagar] = useState(variante === 'apagar')

  useEffect(() => {
    if (variante) return
    mudar((v) => {
      v.t3.emocao = emocao
      v.t3.respostas = resp
    })
  }, [emocao, resp, variante, mudar])

  const q = passo - 2
  // ditado real: cada trecho falado entra no fim da resposta, exatamente como foi dito
  const qRef = useRef(q)
  qRef.current = q
  const fala = useFala((trecho) => {
    const k = qRef.current
    if (k < 0) return
    setResp((r) => r.map((x, i) => (i === k ? (x && !/\s$/.test(x) ? `${x} ${trecho}` : x + trecho).slice(0, 1000) : x)))
  })
  const gravando = demo || fala.ouvindo
  useEffect(() => {
    if (!fala.erro) return
    aviso('erro', ...MSG_ERRO[fala.erro])
    fala.limparErro()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fala.erro])
  const setGravando = (v: boolean) => {
    if (!v) {
      setDemo(false)
      fala.parar()
      return
    }
    if (!fala.suportado) {
      aviso('erro', ...MSG_ERRO['sem-suporte'])
      return
    }
    fala.iniciar()
  }

  const finalizar = () => {
    mudar((v) => {
      v.t3 = { emocao, respostas: resp, feita: true }
    })
    marcar('andamento')
    premiar({ pontos: 50, estrelas: 2, motivo: 'Autoavaliação concluída · +25% no projeto' })
    sair()
  }
  const voltarPasso = () => {
    setGravando(false)
    if (passo === 1) sair()
    else setPasso(passo - 1)
  }

  const cor = emocao !== null ? EMOCOES[emocao] : null
  let corpo: ReactNode
  if (passo === 1) {
    corpo = (
      <>
        <p className="pj-suave pj-centro">Conte para nós: como você se sentiu ao fazer este projeto? Clique na carinha que melhor representa seu sentimento ou arraste o marcador para escolher.</p>
        <div className="pj-emocoes" role="radiogroup" aria-label="Como você se sentiu">
          {EMOCOES.map((e, i) => (
            <button
              key={e.rot}
              type="button"
              role="radio"
              aria-checked={emocao === i}
              className={cx('pj-emocao', emocao === i && 'pj-emocao--sel')}
              style={{ ['--c' as string]: e.cor, ['--t' as string]: e.tinta }}
              onClick={() => setEmocao(i)}
            >
              <motion.span animate={emocao === i ? { scale: [1, 1.25, 1] } : { scale: 1 }}>
                <Arte n={e.arte} />
              </motion.span>
              <b>{e.rot}</b>
            </button>
          ))}
        </div>
        <div className={cx('pj-slider', emocao === null && 'pj-slider--vazio')} style={{ ['--c' as string]: cor?.cor ?? '#c9c9c9', ['--pos' as string]: `${emocao === null ? 50 : 10 + emocao * 20}%` }}>
          <div className="pj-slider__trilho">
            {EMOCOES.map((_, i) => (
              <i key={i} style={{ left: `${10 + i * 20}%` }} />
            ))}
          </div>
          <span className="pj-slider__marca" aria-hidden>
            ‹›
          </span>
          <input
            type="range"
            min={0}
            max={4}
            step={1}
            value={emocao ?? 2}
            aria-label="Escolha como você se sentiu"
            aria-valuetext={emocao === null ? 'Nada escolhido' : EMOCOES[emocao].rot}
            onChange={(e) => setEmocao(+e.target.value)}
            onClick={(e) => setEmocao(+(e.target as HTMLInputElement).value)}
          />
        </div>
      </>
    )
  } else {
    const pg = PERGUNTAS[q]
    corpo = (
      <>
        <p className="pj-suave pj-centro">{pg.texto}</p>
        <div className="pj-resposta">
          <textarea
            value={resp[q]}
            onChange={(e) => setResp((r) => r.map((x, k) => (k === q ? e.target.value : x)))}
            placeholder="Escreva sua resposta aqui..."
            aria-label={pg.texto}
            readOnly={gravando}
            maxLength={1000}
          />
          <button type="button" className={cx('pj-mic', gravando && 'pj-mic--rec')} aria-label={gravando ? 'Parar gravação' : 'Responder falando'} onClick={() => setGravando(!gravando)}>
            {gravando ? <Square /> : <Mic />}
          </button>
          {gravando && <span className="pj-ouvindo">{fala.parcial ? `“${fala.parcial}”` : 'Estou ouvindo…'}</span>}
        </div>
        <p className="pj-mini pj-suave pj-dir">{resp[q].length}/1000</p>
      </>
    )
  }

  const podeAvancar = passo === 1 ? emocao !== null : resp[q].trim().length > 0 && !gravando
  return (
    <div className="sq-pagina pj-pag">
      <Banner n="projetos/banner-tarefa3-autoavaliacao" />
      <div className="pj-col pj-col--larga">
        <CabTarefa tag="Tarefa 3" titulo="Autoavaliação">
          <div className="pj-stepper" aria-label={`Passo ${passo} de 3`}>
            {[1, 2, 3].map((n) => (
              <span key={n} className="pj-stepper__item">
                {n > 1 && <i className={cx(n <= passo && 'pj-stepper__linha--feita')} />}
                <span className={cx('pj-ind pj-ind--p', n < passo && 'pj-ind--feita', n === passo && 'pj-ind--atual')}>{n < passo ? <Check /> : n}</span>
              </span>
            ))}
          </div>
        </CabTarefa>
        <AnimatePresence mode="wait">
          <motion.div key={passo} className="pj-pilha" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            {corpo}
          </motion.div>
        </AnimatePresence>
      </div>
      <Rodape
        esquerda={
          passo > 1 ? (
            <Botao v="contorno" icFim={<Delete />} disabled={!resp[q]?.trim() || gravando} onClick={() => setApagar(true)}>
              Apagar texto
            </Botao>
          ) : undefined
        }
      >
        <BotaoVoltar onClick={voltarPasso} />
        <Botao disabled={!podeAvancar} onClick={() => (passo < 3 ? setPasso(passo + 1) : finalizar())}>
          {passo < 3 ? 'Próximo' : 'Finalizar'}
        </Botao>
      </Rodape>
      <ModalArte
        aberto={apagar}
        onFechar={() => setApagar(false)}
        arte="quiz/borracha-apagar"
        titulo="Quer apagar tudo que você escreveu?"
        texto="Você vai perder seu texto e vai precisar escrever de novo."
        principal="Apagar texto"
        aoPrincipal={() => {
          setResp((r) => r.map((x, k) => (k === q ? '' : x)))
          setApagar(false)
        }}
      />
    </div>
  )
}

/* ================================================================== TAREFA 4 */
export function T4() {
  const { tela, premiar } = useSquad()
  const { p, mudar, expirado } = useProjeto()
  const sair = useSair()
  const marcar = useMarcarAtividade()
  const completos = TOPICOS.every((t) => (p.t4.pontos[t.id] ?? 0) >= PONTOS_POR_TOPICO)
  const finalizar = () => {
    mudar((v) => {
      v.t4.feita = true
      v.concluido = true
      v.concluidoEm = hoje()
      v.celebrar = true
    })
    marcar('concluida')
    premiar({ pontos: 200, estrelas: 10, motivo: 'Projeto concluído!' })
    sair()
  }
  return (
    <div className="sq-pagina pj-pag">
      <Banner n="projetos/banner-tarefa4-quiz" />
      <div className="pj-col pj-col--larga">
        <CabTarefa tag="Tarefa 4" titulo="Quiz final">
          <p className="pj-suave pj-centro">Faça um quiz rápido para ver o quanto você aprendeu sobre o assunto do seu projeto.</p>
        </CabTarefa>
        <TituloLinhas>Selecione o tópico que deseja concluir</TituloLinhas>
        <div className="pj-tops">
          {TOPICOS.map((t, i) => {
            const pts = Math.min(PONTOS_POR_TOPICO, p.t4.pontos[t.id] ?? 0)
            const st = pts >= PONTOS_POR_TOPICO ? 'completo' : pts > 0 ? 'andamento' : 'nao'
            const off = st === 'completo' || p.t4.feita || expirado
            return (
              <motion.button
                key={t.id}
                type="button"
                className={cx('pj-top', off && 'pj-top--off')}
                disabled={off}
                onClick={() => tela('t4-quiz', { topico: t.id })}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                title={st === 'completo' ? 'Tópico completo: não é possível refazer.' : undefined}
              >
                <span className="pj-top__img">
                  <Hex t="g" />
                  {st === 'andamento' && (
                    <span className="pj-top__selo pj-top__selo--laranja">
                      <Clock />
                    </span>
                  )}
                  {st === 'completo' && (
                    <span className="pj-top__selo">
                      <Check />
                    </span>
                  )}
                </span>
                <span className="pj-top__txt">
                  <span className="pj-rot">{PROJETO.disciplina}</span>
                  <b>{t.titulo}</b>
                  <span className="pj-barra pj-barra--p">
                    <i style={{ width: `${pts}%` }} />
                  </span>
                  <span className="pj-top__info">
                    <span className={cx('pj-status', `pj-status--${st}`)}>{st === 'completo' ? 'Tópico completo' : st === 'andamento' ? 'Em andamento' : 'Não Iniciado'}</span>
                    <span className="pj-suave pj-mini">
                      Progresso: {pts} / {PONTOS_POR_TOPICO} pontos
                    </span>
                  </span>
                </span>
              </motion.button>
            )
          })}
        </div>
        {!completos && !p.t4.feita && <p className="pj-mini pj-suave pj-centro">Faça quantos quizzes precisar: cada tópico fica completo com {PONTOS_POR_TOPICO} pontos.</p>}
      </div>
      <Rodape>
        <BotaoVoltar onClick={sair} />
        {!p.t4.feita && !expirado && (
          <Botao disabled={!completos} onClick={finalizar}>
            Finalizar
          </Botao>
        )}
      </Rodape>
    </div>
  )
}

/** quiz de um tópico (motor compartilhado); soma pontos no card do tópico */
export function QuizTopico() {
  const { rota, aviso, voltar, podeVoltar, tela } = useSquad()
  const { mudar, p } = useProjeto()
  const id = typeof rota.p?.topico === 'string' && QUESTOES[rota.p.topico as string] ? (rota.p.topico as string) : TOPICOS[0].id
  const topico = TOPICOS.find((t) => t.id === id)!
  const questoes = useMemo<Questao[]>(() => [...QUESTOES[id]].sort(() => Math.random() - 0.5).slice(0, 5), [id])
  const sair = () => (podeVoltar ? voltar() : tela('t4'))
  const terminar = (r: ResultadoQuiz) => {
    // os pontos do quiz (20 por acerto) viram progresso do tópico; mínimo de 10 pela tentativa
    const ganho = Math.max(10, r.pontos)
    const antes = p.t4.pontos[id] ?? 0
    const depois = Math.min(PONTOS_POR_TOPICO, antes + ganho)
    mudar((v) => void (v.t4.pontos[id] = depois))
    if (depois >= PONTOS_POR_TOPICO) aviso('ok', 'Tópico completo!', `${topico.titulo}: ${PONTOS_POR_TOPICO} pontos.`)
    else aviso('ok', `Quiz realizado · +${depois - antes} pontos`, `Faltam ${PONTOS_POR_TOPICO - depois} pontos para completar o tópico.`)
    sair()
  }
  return <Quiz questoes={questoes} titulo={`Quiz · ${topico.titulo}`} etiqueta={PROJETO.disciplina} topico={topico.titulo} aoSair={sair} aoTerminar={terminar} rotuloFinal="Voltar ao projeto" />
}
