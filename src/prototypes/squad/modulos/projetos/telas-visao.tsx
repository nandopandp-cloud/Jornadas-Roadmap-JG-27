// Projeto: visão geral (0–100%, expirado), gavetas de tópicos/detalhes, modal de conclusão e Ambiente do grupo.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, CheckCircle2, ChevronDown, CircleHelp, ExternalLink, Lock, Send, Trash2, Users } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Arte, Botao, IcBotao, Segmento, arte, cx, useConfete, Confete } from '../../nucleo/ui'
import {
  Avatar,
  Banner,
  BotaoVer,
  BotaoVoltar,
  CabTarefa,
  GavetaBaixo,
  Hex,
  ModalArte,
  Rodape,
  Miniatura,
  TituloLinhas,
  Visualizar,
  kb,
  useProjeto,
} from './comum'
import { MEMBROS, PROJETO, RESPOSTAS_MURAL, TAREFAS, TOPICOS, type Msg } from './dados'

const TELA_TAREFA = ['t1', 't2', 't3', 't4']

/* ------------------------------------------------------------------ card do professor */
function CardProfessor({ aoTopicos, mensagem }: { aoTopicos: () => void; mensagem?: boolean }) {
  return (
    <div className="pj-prof">
      <div className="pj-prof__cab">
        <Avatar ini={PROJETO.professor.iniciais} />
        <b>Professor(a): {PROJETO.professor.nome}</b>
      </div>
      {mensagem && <p className="pj-prof__msg">{PROJETO.mensagem}</p>}
      <div className="pj-prof__info">
        <span className="pj-prof__disc">
          Disciplina(s): <Hex /> <b>{PROJETO.disciplina}</b>
        </span>
        <span className="pj-prof__datas">
          <span>Começa: {PROJETO.comeca}</span>
          <span>Termina: {PROJETO.termina}</span>
        </span>
      </div>
      <button type="button" className="pj-link" onClick={aoTopicos}>
        <ExternalLink /> Mostrar tópicos avaliados
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ visão geral */
export function VisaoGeral({ gaveta }: { gaveta?: 'topicos' | 'detalhes' }) {
  const { ir, tela } = useSquad()
  const { p, mudar, expirado, feitas, progresso } = useProjeto()
  const [gav, setGav] = useState<'topicos' | 'detalhes' | null>(gaveta ?? null)
  const [deDetalhes, setDeDetalhes] = useState(false)
  const [confete, soltar] = useConfete()
  const atual = feitas.findIndex((f) => !f)
  const semResposta = expirado && progresso === 0
  const encerrado = p.concluido || expirado

  useEffect(() => {
    if (p.celebrar) soltar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.celebrar])

  const parcial = [p.t1.passos.some(Boolean), p.t2.arquivos.length > 0, p.t3.emocao !== null, Object.values(p.t4.pontos).some((v) => v > 0)]

  return (
    <div className="sq-pagina pj-pag">
      <div className="pj-hero" style={{ backgroundImage: `url(${arte('poderes/resultado-fundo-topo')})` }}>
        <motion.div initial={{ scale: 0.6, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', damping: 12 }}>
          <Arte n="projetos/planeta-roxo-projeto" className="pj-hero__arte" />
        </motion.div>
        <span className="pj-tag">Projeto</span>
        <h1 className="pj-hero__titulo">{PROJETO.titulo}</h1>
        {encerrado && (
          <>
            <p className="pj-suave">{p.concluido ? `Finalizado em ${p.concluidoEm ?? '10/12/2026'}.` : `Essa tarefa expirou em ${PROJETO.expirouEm}.`}</p>
            <button type="button" className="pj-chip" onClick={() => setGav('detalhes')}>
              Detalhes da atividade <CircleHelp />
            </button>
          </>
        )}
      </div>

      <div className="pj-col">
        {!encerrado && <CardProfessor aoTopicos={() => setGav('topicos')} />}

        {semResposta ? (
          <div className="pj-faixa">Você não respondeu a esta atividade antes do prazo final.</div>
        ) : (
          <>
            <h2 className="pj-h2 pj-centro">Tarefas do projeto</h2>
            <div className="pj-barra" role="progressbar" aria-valuenow={progresso} aria-valuemin={0} aria-valuemax={100}>
              <i style={{ width: `${progresso}%` }} />
              <span className={cx(progresso >= 50 && 'pj-barra__claro')}>{progresso}%</span>
            </div>
            {expirado && !p.concluido && <p className="pj-centro pj-suave pj-mini">O prazo acabou: só contam as tarefas finalizadas antes do fim.</p>}
            <ol className="pj-passos">
              {TAREFAS.map((t, i) => {
                const feita = feitas[i]
                const eAtual = !encerrado && i === atual
                const ind = feita ? (
                  <span className="pj-ind pj-ind--feita">
                    <Check />
                  </span>
                ) : (
                  <span className={cx('pj-ind', eAtual && 'pj-ind--atual')}>{i + 1}</span>
                )
                let bt
                if (feita && i === 2)
                  bt = (
                    <span title="Não é possível acessar a Autoavaliação concluída">
                      <Botao v="contorno" t="p" ic={<CheckCircle2 />} disabled className="pj-bt-tarefa">
                        Concluído
                      </Botao>
                    </span>
                  )
                else if (feita)
                  bt = (
                    <Botao v="contorno" t="p" ic={<CheckCircle2 />} className="pj-bt-tarefa" onClick={() => tela(TELA_TAREFA[i])}>
                      Concluído
                    </Botao>
                  )
                else if (eAtual)
                  bt = (
                    <Botao t="p" className="pj-bt-tarefa" onClick={() => tela(TELA_TAREFA[i])}>
                      {parcial[i] ? 'Continuar' : 'Começar'}
                    </Botao>
                  )
                else
                  bt = (
                    <Botao t="p" disabled className="pj-bt-tarefa pj-bt-bloq" icFim={<Lock />}>
                      Bloqueado
                    </Botao>
                  )
                return (
                  <motion.li key={t.titulo} className="pj-passo" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
                    {ind}
                    <div className="pj-passo__txt">
                      <span className="pj-rot">Tarefa {i + 1}</span>
                      <b>{t.titulo}</b>
                      <span className="pj-suave pj-mini">{t.desc}</span>
                    </div>
                    {bt}
                  </motion.li>
                )
              })}
            </ol>
          </>
        )}
      </div>

      <Rodape
        esquerda={
          <Botao v="neutro" ic={<Users />} onClick={() => tela('grupo')}>
            Ambiente do grupo
          </Botao>
        }
      >
        <BotaoVoltar onClick={() => ir('escolas')} />
        {!encerrado && (
          <Botao icFim={<ArrowRight />} onClick={() => tela(TELA_TAREFA[Math.max(0, atual)])}>
            {progresso === 0 && !parcial[0] ? 'Começar projeto' : 'Continuar'}
          </Botao>
        )}
      </Rodape>

      {/* gavetas */}
      <GavetaBaixo
        aberta={gav === 'topicos'}
        onFechar={() => {
          setGav(null)
          setDeDetalhes(false)
        }}
        rotulo="Tópicos avaliados"
        rodape={
          deDetalhes ? (
            <Botao
              v="neutro"
              onClick={() => {
                setGav('detalhes')
                setDeDetalhes(false)
              }}
            >
              Voltar para detalhes
            </Botao>
          ) : undefined
        }
      >
        <div className="pj-gtxt">
          <h2>Tópicos avaliados</h2>
          <p>Estes são os tópicos que serão avaliados</p>
          <div className="pj-topicos">
            <div className="pj-topicos__cab">
              <Hex t="g" />
              <b>{PROJETO.disciplina}</b>
            </div>
            <ul>
              {TOPICOS.map((t) => (
                <li key={t.id}>{t.titulo}</li>
              ))}
            </ul>
          </div>
        </div>
      </GavetaBaixo>
      <GavetaBaixo aberta={gav === 'detalhes'} onFechar={() => setGav(null)} rotulo="Detalhes da atividade">
        <div className="pj-gtxt">
          <h2>Detalhes da atividade</h2>
          {p.concluido && <p>Finalizado em {p.concluidoEm ?? '10/12/2026'}.</p>}
          {expirado && !p.concluido && <p>Essa tarefa expirou em {PROJETO.expirouEm}.</p>}
          <div className="pj-gtxt__card">
            <CardProfessor
              mensagem
              aoTopicos={() => {
                setDeDetalhes(true)
                setGav('topicos')
              }}
            />
          </div>
        </div>
      </GavetaBaixo>

      <ModalArte
        aberto={!!p.celebrar}
        onFechar={() => mudar((v) => void (v.celebrar = false))}
        arte="projetos/planeta-roxo-projeto"
        titulo="Você concluiu o projeto!"
        texto="Você completou esta missão com sucesso. Continue sua jornada de aprendizagem."
        principal="Continuar"
        aoPrincipal={() => mudar((v) => void (v.celebrar = false))}
        link={null}
      />
      <Confete ativo={confete} />
    </div>
  )
}

/* ------------------------------------------------------------------ ambiente do grupo */
type Aba = 'conteudos' | 'mural' | 'tarefas'

export function Grupo({ aba: abaIni = 'conteudos', aberto: abertoIni }: { aba?: Aba; aberto?: string }) {
  const { c, voltar, podeVoltar, tela } = useSquad()
  const { p, mudar } = useProjeto()
  const [aba, setAba] = useState<Aba>(abaIni)
  const [abertos, setAbertos] = useState<string[]>(abertoIni ? [abertoIni] : [])
  const [ver, setVer] = useState<{ nome: string; bytes: number; url?: string; real?: boolean } | null>(null)
  const sair = () => (podeVoltar ? voltar() : tela('visao'))

  const pessoas = [
    { id: 'voce', nome: `${c.usuario.nome} (você)`, avatar: c.usuario.avatar, arquivos: p.t2.arquivos.map((a) => ({ nome: a.nome, bytes: a.bytes, url: a.url, real: a.real, quando: p.t2.enviada ? p.t2.quando : undefined })) },
    ...MEMBROS.map((m) => ({ ...m, arquivos: m.arquivos.map((a) => ({ ...a, url: undefined as string | undefined, real: false as boolean | undefined, quando: '04/12/26' as string | undefined })) })),
  ]
  const nomeDe = (id: string) => (id === 'voce' ? c.usuario.nome : MEMBROS.find((m) => m.id === id)?.nome ?? id)
  const avatarDe = (id: string) => (id === 'voce' ? c.usuario.avatar : MEMBROS.find((m) => m.id === id)?.avatar ?? c.usuario.avatar)

  return (
    <div className="sq-pagina pj-pag">
      <Banner n="projetos/banner-ambiente-grupo" />
      <div className="pj-col">
        <CabTarefa titulo="Ambiente do grupo">
          <p className="pj-suave">Esse é o espaço em que você e seus amigos podem ver seus conteúdos, conversar e combinar as tarefas.</p>
        </CabTarefa>
        <div className="pj-centro">
          <Segmento
            valor={aba}
            onChange={setAba}
            itens={[
              { id: 'conteudos', rot: 'Conteúdos enviados' },
              { id: 'mural', rot: `Mural (${p.mural.length})` },
              { id: 'tarefas', rot: `Tarefas (${p.tarefas.filter((t) => !t.feita).length})` },
            ]}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={aba} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {aba === 'conteudos' && (
              <>
                <TituloLinhas>Conteúdos enviados</TituloLinhas>
                <div className="pj-acord">
                  {pessoas.map((m) => {
                    const ab = abertos.includes(m.id)
                    return (
                      <div key={m.id} className={cx('pj-acord__item', ab && 'pj-acord__item--aberto')}>
                        <button type="button" className="pj-acord__cab" aria-expanded={ab} onClick={() => setAbertos((l) => (ab ? l.filter((x) => x !== m.id) : [...l, m.id]))}>
                          <img className="pj-membro" src={arte(m.avatar)} alt="" />
                          <b>{m.nome}</b>
                          <span className="pj-mini pj-suave">{m.arquivos.length ? `${m.arquivos.length} ${m.arquivos.length === 1 ? 'arquivo' : 'arquivos'}` : ''}</span>
                          <ChevronDown className="pj-chev" />
                        </button>
                        <AnimatePresence initial={false}>
                          {ab && (
                            <motion.div className="pj-acord__corpo" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                              <div className="pj-acord__dentro">
                                {m.arquivos.length === 0 && <p className="pj-suave">Nenhum arquivo enviado.</p>}
                                {m.arquivos.map((a) => (
                                  <div key={a.nome} className="pj-arq">
                                    <div className="pj-arq__linha">
                                      <Miniatura arq={a} />
                                      <div className="pj-arq__txt">
                                        <b className="sq-trunc">{a.nome}</b>
                                        <small>
                                          {kb(a.bytes)} de {kb(a.bytes)} • {a.quando ? `Entregue em ${a.quando}` : 'Ainda não entregue'}
                                        </small>
                                      </div>
                                      <BotaoVer onClick={() => setVer(a)} />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
            {aba === 'mural' && <Mural mural={p.mural} nomeDe={nomeDe} avatarDe={avatarDe} aoEnviar={(m) => mudar((v) => void v.mural.push(m))} />}
            {aba === 'tarefas' && (
              <TarefasGrupo
                tarefas={p.tarefas}
                nomeDe={nomeDe}
                mudar={(f) =>
                  mudar((v) => {
                    f(v.tarefas)
                  })
                }
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <Rodape>
        <BotaoVoltar onClick={sair} />
      </Rodape>
      <Visualizar arq={ver} onFechar={() => setVer(null)} />
    </div>
  )
}

function Mural({ mural, nomeDe, avatarDe, aoEnviar }: { mural: Msg[]; nomeDe: (id: string) => string; avatarDe: (id: string) => string; aoEnviar: (m: Msg) => void }) {
  const [txt, setTxt] = useState('')
  const [digitando, setDigitando] = useState<string | null>(null)
  const fim = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])
  useEffect(() => {
    fim.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [mural.length, digitando])
  const hora = () => `hoje, ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`
  const enviar = (ev: FormEvent) => {
    ev.preventDefault()
    const t = txt.trim()
    if (!t) return
    aoEnviar({ id: `m${Date.now()}`, autor: 'voce', texto: t, quando: hora() })
    setTxt('')
    const r = RESPOSTAS_MURAL[mural.length % RESPOSTAS_MURAL.length]
    timers.current.push(window.setTimeout(() => setDigitando(r.autor), 900))
    timers.current.push(
      window.setTimeout(() => {
        setDigitando(null)
        aoEnviar({ id: `m${Date.now()}`, autor: r.autor, texto: r.texto, quando: hora() })
      }, 2800),
    )
  }
  return (
    <div className="pj-mural">
      <div className="pj-mural__lista">
        {mural.map((m) => (
          <motion.div key={m.id} className={cx('pj-msg', m.autor === 'voce' && 'pj-msg--eu')} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <img className="pj-membro" src={arte(avatarDe(m.autor))} alt="" />
            <div className="pj-msg__balao">
              <span className="pj-msg__cab">
                <b>{m.autor === 'voce' ? 'Você' : nomeDe(m.autor)}</b> · {m.quando}
              </span>
              <p>{m.texto}</p>
            </div>
          </motion.div>
        ))}
        {digitando && (
          <div className="pj-msg">
            <img className="pj-membro" src={arte(avatarDe(digitando))} alt="" />
            <div className="pj-msg__balao pj-msg__digitando">
              <span className="pj-msg__cab">
                <b>{nomeDe(digitando)}</b> está digitando
              </span>
              <span className="pj-pontos">
                <i />
                <i />
                <i />
              </span>
            </div>
          </div>
        )}
        <div ref={fim} />
      </div>
      <form className="pj-mural__form" onSubmit={enviar}>
        <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Escreva uma mensagem para o grupo…" aria-label="Mensagem para o grupo" maxLength={280} />
        <Botao type="submit" t="p" ic={<Send />} disabled={!txt.trim()}>
          Enviar
        </Botao>
      </form>
      <p className="pj-mini pj-suave pj-centro">O mural é visto só pelo seu grupo e pela professora.</p>
    </div>
  )
}

function TarefasGrupo({
  tarefas,
  nomeDe,
  mudar,
}: {
  tarefas: { id: string; texto: string; resp: string; feita: boolean }[]
  nomeDe: (id: string) => string
  mudar: (f: (l: { id: string; texto: string; resp: string; feita: boolean }[]) => void) => void
}) {
  const { aviso } = useSquad()
  const [txt, setTxt] = useState('')
  const [resp, setResp] = useState('voce')
  const feitas = tarefas.filter((t) => t.feita).length
  const add = (ev: FormEvent) => {
    ev.preventDefault()
    const t = txt.trim()
    if (!t) return
    mudar((l) => void l.push({ id: `g${Date.now()}`, texto: t, resp, feita: false }))
    setTxt('')
    aviso('ok', 'Tarefa adicionada', `${nomeDe(resp)} ficou responsável.`)
  }
  return (
    <div className="pj-tgrupo">
      <div className="pj-tgrupo__prog">
        <span>
          {feitas} de {tarefas.length} tarefas feitas
        </span>
        <div className="pj-barra pj-barra--p">
          <i style={{ width: `${tarefas.length ? (feitas / tarefas.length) * 100 : 0}%` }} />
        </div>
      </div>
      <ul className="pj-tlista">
        <AnimatePresence initial={false}>
          {tarefas.map((t) => (
            <motion.li key={t.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className={cx('pj-titem', t.feita && 'pj-titem--feita')}>
              <label>
                <input type="checkbox" checked={t.feita} onChange={() => mudar((l) => void (l.find((x) => x.id === t.id)!.feita = !t.feita))} />
                <span>{t.texto}</span>
              </label>
              <span className="pj-resp">{nomeDe(t.resp)}</span>
              <IcBotao rotulo="Remover tarefa" onClick={() => mudar((l) => void l.splice(l.findIndex((x) => x.id === t.id), 1))}>
                <Trash2 />
              </IcBotao>
            </motion.li>
          ))}
        </AnimatePresence>
        {tarefas.length === 0 && <li className="pj-suave pj-centro">Nenhuma tarefa ainda. Que tal combinar a primeira?</li>}
      </ul>
      <form className="pj-tform" onSubmit={add}>
        <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Nova tarefa do grupo…" aria-label="Nova tarefa" maxLength={80} />
        <select value={resp} onChange={(e) => setResp(e.target.value)} aria-label="Responsável">
          <option value="voce">Eu</option>
          {MEMBROS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nome.split(' ')[0]}
            </option>
          ))}
        </select>
        <Botao type="submit" t="p" disabled={!txt.trim()}>
          Adicionar
        </Botao>
      </form>
    </div>
  )
}
