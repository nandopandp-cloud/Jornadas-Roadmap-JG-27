// Perfil principal: banner do avatar, nação + vitrine de medalhas, estatísticas, conquistas, Explore e Conta.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check, ChevronRight, CircleHelp, KeyRound, Lock, LogOut, Pencil, Play, Plus, RotateCcw, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Botao, Campo, Modal, arte, cx } from '../../nucleo/ui'
import { CardConquista } from '../conquistas/aba-conquistas'
import { conquistasAtuais, medalhasDoPerfil, type Medalha } from '../conquistas/dados'
import { eloAtual } from '../galaxia/regras'
import { CenaAvatar, Toast, raizSq, type ToastPerfil } from './cena'
import { PERFIL_INICIAL, camadas, catalogo, itensNovos, selecaoDaConta } from './dados'
import { marcarVindoDoPerfil } from './navegacao'

const NACOES = { natuur: 'Natuur', yugen: 'Yugen', astra: 'Astra' } as const

export type CfgPerfil = {
  banner?: boolean
  novos?: boolean
  vitrine?: { rascunho?: string[]; detalhe?: string; aviso?: boolean; semMedalhas?: boolean }
  /** já entra com estas medalhas salvas e o toast de sucesso */
  sucesso?: string[]
  senha?: boolean
  sair?: boolean
  video?: boolean
}

export function PaginaPerfil({ cfg }: { cfg: CfgPerfil }) {
  const { c, set, ir, tela, voltar, podeVoltar, abrirPainel, aviso } = useSquad()
  const [m, setM] = useModulo('perfil', PERFIL_INICIAL)
  const cat = useMemo(() => catalogo(c), [c])
  const cam = camadas(selecaoDaConta(c, m.avatar, cat), cat)
  const { elo } = eloAtual(c)
  const medalhas = useMemo(() => medalhasDoPerfil(c), [c])
  const conquistas = useMemo(
    () =>
      conquistasAtuais(c)
        .filter((e) => !e.max)
        .sort((a, b) => b.valor / b.meta - a.valor / a.meta)
        .slice(0, 3),
    [c],
  )
  const novos = itensNovos(c).filter((x) => !m.anunciados.includes(x.id))

  const [modalNovos, setModalNovos] = useState(false)
  const [vitrine, setVitrine] = useState(false)
  const [toast, setToast] = useState<ToastPerfil>(null)
  const [senha, setSenha] = useState(false)
  const [sair, setSair] = useState(false)
  const [video, setVideo] = useState(false)
  // camadas abertas pelo atalho (ou itens novos) abrem depois de montar: o portal precisa da raiz .sq já na tela
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (cfg.novos || novos.length > 0) setModalNovos(true)
      if (cfg.vitrine) setVitrine(true)
      if (cfg.senha) setSenha(true)
      if (cfg.sair) setSair(true)
      if (cfg.video) setVideo(true)
    }, 120)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [banner, setBanner] = useState(!!cfg.banner)

  const toastSucesso = () => setToast({ tipo: 'ok', titulo: 'Seu perfil ganhou destaque!', texto: 'Sua vitrine está atualizada.', acao: 'Fechar' })

  // atalho: perfil já com medalhas salvas
  useEffect(() => {
    if (!cfg.sucesso) return
    setM((v) => {
      v.medalhas = cfg.sucesso!
    })
    toastSucesso()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fecharNovos = () => {
    setModalNovos(false)
    setM((v) => {
      v.anunciados = [...new Set([...v.anunciados, ...novos.map((x) => x.id)])]
    })
  }
  const editar = () => {
    marcarVindoDoPerfil()
    tela('avatar')
  }

  const naVitrine = m.medalhas.map((id) => medalhas.find((x) => x.id === id && !x.bloqueada)).filter(Boolean) as Medalha[]
  const nacao = NACOES[c.usuario.nacao] ?? 'Natuur'
  const dias = c.ofensiva.dias

  return (
    <div className="sq-pagina pe">
      <button type="button" className="pe-voltar" onClick={() => (podeVoltar ? voltar() : ir('home'))}>
        <ArrowLeft /> Voltar
      </button>

      <motion.div className="pe-banner" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <CenaAvatar modo="banner" avatar={cam.avatar} pet={cam.pet} efeito={cam.efeito} fundo={cam.fundo}>
          <button type="button" className="pe-banner__editar" onClick={editar} aria-label="Editar avatar" title="Editar avatar">
            <Pencil />
          </button>
        </CenaAvatar>
      </motion.div>

      <div className="pe-ident">
        <div className="pe-ident__linha">
          <span className="pe-dica" tabIndex={0}>
            <img className="pe-nacao" src={arte(`comum/emblema-${c.usuario.nacao}`)} alt={`Nação ${nacao}`} />
            <span className="pe-dica__balao">Você é da {nacao}</span>
          </span>
          {[0, 1].map((i) => {
            const md = naVitrine[i]
            return (
              <span key={i} className="pe-dica">
                <button type="button" className={cx('pe-slot', md && 'pe-slot--cheio')} onClick={() => setVitrine(true)} aria-label={md ? `Medalha ${md.nome}. Trocar medalhas` : 'Adicionar medalha ao perfil'}>
                  {md ? <img src={arte(md.arte)} alt="" /> : <Plus />}
                </button>
                <span className="pe-dica__balao">
                  {md ? (
                    <>
                      <b>{md.nome}</b>
                      {md.nivel ? `Nível ${md.nivel}` : 'Medalha especial'}
                    </>
                  ) : (
                    'Adicionar medalha'
                  )}
                </span>
              </span>
            )
          })}
        </div>
        <h1 className="pe-nome">{c.usuario.nomeCompleto}</h1>
        <p className="pe-escola">
          <span>{c.usuario.turma}</span>
          <i />
          <span>{c.usuario.escola}</span>
        </p>
      </div>

      <AnimatePresence>
        {banner && (
          <motion.div className="pe-liga" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <div className="pe-liga__in">
              <img className="pe-liga__arte" src={arte('perfil/banner-liga-esq')} alt="" />
              <div className="pe-liga__txt">
                <b>A Liga das Estrelas mandou um recado especial. Bora assistir?</b>
                <Botao t="p" ic={<Play />} onClick={() => setVideo(true)}>
                  Ver vídeo
                </Botao>
              </div>
              <button
                type="button"
                className="pe-liga__fechar"
                aria-label="Fechar recado"
                onClick={() => {
                  setBanner(false)
                  setM((v) => {
                    v.bannerFechado = true
                  })
                }}
              >
                <X />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pe-colunas">
        <div className="pe-col">
          <h2 className="pe-tit">Estatísticas</h2>
          <div className="pe-stats">
            <button type="button" className={cx('pe-stat', dias >= 7 && 'pe-stat--quente')} onClick={() => ir('ofensiva')}>
              <img src={arte('perfil/estatistica-fogo')} alt="" />
              <span>
                <b>
                  {dias} {dias === 1 ? 'dia' : 'dias'}
                </b>
                <small>seguidos</small>
              </span>
            </button>
            <button type="button" className={cx('pe-stat pe-stat--elo', elo.textoEscuro && 'pe-stat--escuro')} style={{ background: elo.cor, boxShadow: `inset 0 -4px 0 color-mix(in srgb, ${elo.cor} 70%, #000)` }} onClick={() => ir('galaxia')}>
              <img src={arte(elo.emblema)} alt="" />
              <span>
                <b>{elo.nome}</b>
                <small>Elo atual</small>
              </span>
            </button>
          </div>

          <div className="pe-tit pe-tit--acao">
            <h2>Conquistas</h2>
            <button type="button" className="pe-link" onClick={() => ir('conquistas', 'conquistas')}>
              Ver todas
            </button>
          </div>
          <div className="pe-conqs">
            {conquistas.map((e) => (
              <button key={e.def.id} type="button" className="pe-conq" onClick={() => ir('conquistas', 'conquistas')} aria-label={`${e.def.nome}: ver em Minha coleção`}>
                <CardConquista e={e} />
              </button>
            ))}
          </div>
        </div>

        <div className="pe-col">
          <h2 className="pe-tit">Explore</h2>
          <div className="pe-lista">
            {[
              { ic: 'perfil/atalho-minha-colecao', rot: 'Minha coleção', acao: () => ir('conquistas') },
              { ic: 'perfil/atalho-base-da-nacao', rot: 'Base da Nação', acao: () => ir('base') },
              { ic: 'perfil/atalho-clube-jovens-genios', rot: 'Clube Jovens Gênios', acao: () => ir('lojinha') },
              { ic: 'perfil/atalho-ebooks', rot: 'E-books', acao: () => ir('biblioteca') },
            ].map((x) => (
              <button key={x.rot} type="button" className="pe-linha" onClick={x.acao}>
                <img src={arte(x.ic)} alt="" />
                <span>{x.rot}</span>
                <ChevronRight />
              </button>
            ))}
          </div>
          <h2 className="pe-tit">Conta</h2>
          <div className="pe-lista">
            <button type="button" className="pe-linha pe-linha--ic" onClick={() => abrirPainel('ajuda')}>
              <CircleHelp className="pe-linha__ic" />
              <span>Me ajuda</span>
              <ChevronRight />
            </button>
            <button type="button" className="pe-linha pe-linha--ic" onClick={() => setSenha(true)}>
              <KeyRound className="pe-linha__ic" />
              <span>Alterar senha</span>
              <ChevronRight />
            </button>
            <button type="button" className="pe-linha pe-linha--ic pe-linha--sair" onClick={() => setSair(true)}>
              <LogOut className="pe-linha__ic" />
              <span>Sair da plataforma</span>
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>

      {/* modal: novos itens para o avatar */}
      <Modal aberto={modalNovos} onFechar={fecharNovos} centro rotulo="Novos itens para o avatar">
        <motion.img className="pe-mnovos__img" src={arte('perfil/modal-novos-itens')} alt="" initial={{ scale: 0.7, rotate: -4 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 10 }} />
        <h2 className="sq-h2">
          Você tem itens
          <br />
          para o seu avatar!
        </h2>
        <p className="sq-sub">Experimente e monte um visual do seu jeito.</p>
        {novos.length > 0 && (
          <div className="pe-mnovos__itens">
            {novos.slice(0, 4).map((x) => (
              <span key={x.id} className="pe-mnovos__item">
                <img src={arte(x.arte ?? '')} style={{ filter: x.filtro }} alt="" />
                {x.nome}
              </span>
            ))}
          </div>
        )}
        <Botao
          cheio
          onClick={() => {
            fecharNovos()
            editar()
          }}
        >
          Editar avatar
        </Botao>
        <Botao v="fantasma" cheio onClick={fecharNovos}>
          Agora não
        </Botao>
      </Modal>

      <Vitrine
        aberta={vitrine}
        onFechar={() => setVitrine(false)}
        salvas={naVitrine.map((x) => x.id)}
        lista={cfg.vitrine?.semMedalhas ? medalhas.filter((x) => x.nivel !== null).map((x) => ({ ...x, bloqueada: true })) : medalhas}
        inicial={cfg.vitrine}
        onUsar={(ids) => {
          setM((v) => {
            v.medalhas = ids
          })
          setVitrine(false)
          toastSucesso()
        }}
      />

      <AlterarSenha aberto={senha} onFechar={() => setSenha(false)} atual={c.usuario.senha} onSalvar={(n) => {
        set((x) => {
          x.usuario.senha = n
        })
        setSenha(false)
        aviso('ok', 'Senha alterada!', 'Use a nova senha no seu próximo acesso.')
      }} />

      <Modal aberto={sair} onFechar={() => setSair(false)} centro rotulo="Sair da plataforma">
        <img className="sq-modal__arte" src={arte('comum/explorador-natuur')} alt="" />
        <h2 className="sq-h2">Já vai embora?</h2>
        <p className="sq-sub">Seu progresso fica salvo. Volte logo para continuar explorando!</p>
        <div className="sq-modal__acoes">
          <Botao v="neutro" onClick={() => setSair(false)}>
            Ficar
          </Botao>
          <Botao
            v="perigo"
            ic={<LogOut />}
            onClick={() => {
              setSair(false)
              ir('login', undefined, { saiu: true })
            }}
          >
            Sair
          </Botao>
        </div>
      </Modal>

      <VideoLiga aberto={video} onFechar={() => setVideo(false)} onLiga={() => ir('liga')} />
      <Toast toast={toast} onFechar={() => setToast(null)} />
    </div>
  )
}

/* ===================================================================== Vitrine de medalhas (drawer) */
function Vitrine({
  aberta,
  onFechar,
  salvas,
  lista,
  inicial,
  onUsar,
}: {
  aberta: boolean
  onFechar: () => void
  salvas: string[]
  lista: Medalha[]
  inicial?: CfgPerfil['vitrine']
  onUsar: (ids: string[]) => void
}) {
  const [rasc, setRasc] = useState<string[]>(inicial?.rascunho ?? salvas)
  const [det, setDet] = useState<string | null>(inicial?.detalhe ?? null)
  const [cheio, setCheio] = useState(!!inicial?.aviso)
  const [balanca, setBalanca] = useState(0)
  const [ini, setIni] = useState(true)

  // ao abrir, o rascunho parte do que está salvo (fechar sem usar descarta)
  useEffect(() => {
    if (!aberta) return
    if (ini && inicial) {
      setIni(false)
      return
    }
    setRasc(salvas)
    setDet(null)
    setCheio(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberta])
  useEffect(() => {
    if (!aberta) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [aberta, onFechar])

  const conquistadas = lista.filter((x) => !x.bloqueada)
  const bloqueadas = lista.filter((x) => x.bloqueada)
  const detalhe = lista.find((x) => x.id === det)
  const mudou = rasc.join() !== salvas.join()

  const tocar = (md: Medalha) => {
    setDet(md.id)
    if (md.bloqueada) return
    if (rasc.includes(md.id)) {
      setRasc(rasc.filter((x) => x !== md.id))
      setCheio(false)
    } else if (rasc.length >= 2) {
      setCheio(true)
      setBalanca((n) => n + 1)
    } else setRasc([...rasc, md.id])
  }
  const tirar = (id: string) => {
    setRasc(rasc.filter((x) => x !== id))
    setCheio(false)
  }

  return createPortal(
    <AnimatePresence>
      {aberta && (
        <>
          <motion.div key="v" className="pe-gav-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onFechar} />
          <motion.aside key="g" className={cx('pe-gav', detalhe && 'pe-gav--det')} role="dialog" aria-modal="true" aria-label="Sua vitrine" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}>
            <header className="pe-gav__cab">
              <h2>Sua vitrine</h2>
              <button type="button" className="pe-gav__x" aria-label="Fechar" onClick={onFechar}>
                <X />
              </button>
            </header>
            <div className="pe-gav__corpo">
              <AnimatePresence mode="wait">
                {detalhe && (
                  <motion.div key={detalhe.id} className="pe-gav__det" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                    <span className={cx('pe-med pe-med--g', detalhe.bloqueada && 'pe-med--bloq')}>
                      <img src={arte(detalhe.arte)} alt="" />
                      {detalhe.bloqueada && (
                        <i className="pe-med__cad">
                          <Lock />
                        </i>
                      )}
                    </span>
                    <b className="pe-gav__nome">{detalhe.nome}</b>
                    <span className="pe-pilula">{detalhe.bloqueada ? 'Bloqueada' : detalhe.nivel ? `Nível ${detalhe.nivel}` : 'Especial'}</span>
                    <p>{detalhe.texto}</p>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="pe-gav__dir">
                <motion.div className={cx('pe-noperfil', cheio && 'pe-noperfil--cheio')} key={balanca} animate={balanca ? { x: [0, -8, 8, -6, 6, 0] } : undefined} transition={{ duration: 0.4 }}>
                  <div className="pe-noperfil__cab">
                    <b>No seu perfil</b>
                    <span className="pe-noperfil__badge">{rasc.length} de 2</span>
                  </div>
                  <div className="pe-noperfil__slots">
                    {[0, 1].map((i) => {
                      const md = lista.find((x) => x.id === rasc[i])
                      return md ? (
                        <span key={i} className="pe-nslot pe-nslot--cheio">
                          <i className="pe-nslot__n">{i + 1}</i>
                          <img src={arte(md.arte)} alt={md.nome} />
                          <button type="button" className="pe-nslot__x" aria-label={`Tirar ${md.nome}`} onClick={() => tirar(md.id)}>
                            <X />
                          </button>
                        </span>
                      ) : (
                        <span key={i} className={cx('pe-nslot', i === rasc.length && 'pe-nslot--prox')}>
                          <Plus />
                        </span>
                      )
                    })}
                  </div>
                  <p className="pe-noperfil__dica">{cheio ? 'Seu perfil está cheio! Tire uma medalha para colocar outra.' : 'Toque em uma medalha para colocar no seu perfil. Toque de novo para tirar.'}</p>
                </motion.div>

                <h3 className="pe-gav__sec">
                  <span>Conquistadas ({conquistadas.length})</span>
                </h3>
                {conquistadas.length === 0 ? (
                  <div className="pe-gav__vazio">
                    <b>Você ainda não conquistou medalhas</b>
                    <p>Complete conquistas para ganhar medalhas e mostrá-las no seu perfil.</p>
                  </div>
                ) : (
                  <div className="pe-meds">
                    {conquistadas.map((md) => (
                      <motion.button key={md.id} type="button" whileTap={{ scale: 0.92 }} className={cx('pe-med', rasc.includes(md.id) && 'pe-med--sel', det === md.id && 'pe-med--foco')} onClick={() => tocar(md)} aria-pressed={rasc.includes(md.id)} aria-label={md.nome} title={md.nome}>
                        <img src={arte(md.arte)} alt="" />
                        {rasc.includes(md.id) && (
                          <i className="pe-med__ok">
                            <Check />
                          </i>
                        )}
                      </motion.button>
                    ))}
                  </div>
                )}
                {bloqueadas.length > 0 && (
                  <>
                    <h3 className="pe-gav__sec">
                      <span>Bloqueadas ({bloqueadas.length})</span>
                    </h3>
                    <div className="pe-meds">
                      {bloqueadas.map((md) => (
                        <button key={md.id} type="button" className={cx('pe-med pe-med--bloq', det === md.id && 'pe-med--foco')} onClick={() => tocar(md)} aria-label={`${md.nome} (bloqueada)`} title={md.nome}>
                          <img src={arte(md.arte)} alt="" />
                          <i className="pe-med__cad">
                            <Lock />
                          </i>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
            <footer className="pe-gav__rod">
              <Botao cheio t="g" disabled={!mudou} onClick={() => onUsar(rasc)}>
                Usar no perfil
              </Botao>
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>,
    raizSq(),
  )
}

/* ===================================================================== Alterar senha */
function AlterarSenha({ aberto, onFechar, atual, onSalvar }: { aberto: boolean; onFechar: () => void; atual: string; onSalvar: (s: string) => void }) {
  const [v, setV] = useState({ atual: '', nova: '', conf: '' })
  const [tentou, setTentou] = useState(false)
  const [salvando, setSalvando] = useState(false)
  useEffect(() => {
    if (aberto) {
      setV({ atual: '', nova: '', conf: '' })
      setTentou(false)
    }
  }, [aberto])
  const erros = {
    atual: !v.atual ? 'Digite sua senha atual.' : v.atual !== atual ? 'A senha atual não está certa.' : '',
    nova: v.nova.length < 8 ? 'Use pelo menos 8 caracteres.' : !/\d/.test(v.nova) ? 'Inclua pelo menos um número.' : v.nova === atual ? 'A nova senha precisa ser diferente da atual.' : '',
    conf: v.conf !== v.nova || !v.conf ? 'As senhas não são iguais.' : '',
  }
  const ok = !erros.atual && !erros.nova && !erros.conf
  return (
    <Modal aberto={aberto} onFechar={onFechar} rotulo="Alterar senha">
      <h2 className="sq-h2">Alterar senha</h2>
      <p className="sq-sub" style={{ fontSize: 14 }}>
        Crie uma senha que só você saiba, com pelo menos 8 caracteres e um número.
      </p>
      <form
        className="pe-senha"
        onSubmit={(e) => {
          e.preventDefault()
          setTentou(true)
          if (!ok) return
          setSalvando(true)
          window.setTimeout(() => {
            setSalvando(false)
            onSalvar(v.nova)
          }, 700)
        }}
      >
        <Campo rotulo="Senha atual" type="password" autoComplete="current-password" value={v.atual} onChange={(e) => setV({ ...v, atual: e.target.value })} erro={tentou && erros.atual} />
        <Campo rotulo="Nova senha" type="password" autoComplete="new-password" value={v.nova} onChange={(e) => setV({ ...v, nova: e.target.value })} erro={tentou && erros.nova} />
        <Campo rotulo="Confirmar nova senha" type="password" autoComplete="new-password" value={v.conf} onChange={(e) => setV({ ...v, conf: e.target.value })} erro={tentou && erros.conf} />
        <div className="sq-modal__acoes">
          <Botao v="neutro" onClick={onFechar}>
            Cancelar
          </Botao>
          <Botao type="submit" carregando={salvando}>
            Salvar senha
          </Botao>
        </div>
      </form>
    </Modal>
  )
}

/* ===================================================================== Vídeo da Liga (banner opção A) */
function VideoLiga({ aberto, onFechar, onLiga }: { aberto: boolean; onFechar: () => void; onLiga: () => void }) {
  const [tocando, setTocando] = useState(false)
  const [fim, setFim] = useState(false)
  useEffect(() => {
    if (!aberto) {
      setTocando(false)
      setFim(false)
    }
  }, [aberto])
  useEffect(() => {
    if (!tocando) return
    const t = window.setTimeout(() => {
      setTocando(false)
      setFim(true)
    }, 5000)
    return () => window.clearTimeout(t)
  }, [tocando])
  return (
    <Modal aberto={aberto} onFechar={onFechar} tam="l" rotulo="Recado da Liga das Estrelas">
      <h2 className="sq-h2">Recado da Liga das Estrelas</h2>
      <div className="pe-video">
        <img src={arte('perfil/banner-liga-esq')} alt="" />
        {tocando ? (
          <>
            <span className="pe-video__legenda">“Exploradores, a nova temporada começou! Colete estrelas e leve sua nação ao topo.”</span>
            <span className="pe-video__barra">
              <i />
            </span>
          </>
        ) : (
          <button type="button" className="pe-video__play" onClick={() => { setFim(false); setTocando(true) }} aria-label={fim ? 'Assistir de novo' : 'Assistir'}>
            {fim ? <RotateCcw /> : <Play />}
          </button>
        )}
      </div>
      <div className="sq-modal__acoes">
        <Botao v="neutro" onClick={onFechar}>
          Fechar
        </Botao>
        <Botao
          onClick={() => {
            onFechar()
            onLiga()
          }}
        >
          Ir para a Liga
        </Botao>
      </div>
    </Modal>
  )
}
