// Editor de avatar (versão mais nova do Figma, página Handoff): pré-visualização em camadas, 4 abas-ícone (sem Aparência), filtros de raridade, itens bloqueados, salvar e sair sem salvar.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Ban, Check, Image as IcImagem, Lock, PawPrint, Save, ShoppingBag, Sparkles, User } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Botao, Modal, arte, cx } from '../../nucleo/ui'
import { CenaAvatar, Toast, type ToastPerfil } from './cena'
import { ABAS_AVATAR, PERFIL_INICIAL, PLATAFORMA, RARIDADES, avatarDe, nacaoDe, camadas, catalogo, itensNovos, liberado, resgatadosLoja, selecaoDaConta, type AbaAvatar, type ItemAvatar, type Raridade, type Selecao } from './dados'
import { limparVindoDoPerfil, veioDoPerfil } from './navegacao'

const IC_ABA: Record<AbaAvatar, ReactNode> = {
  personagem: <User />,
  pets: <PawPrint />,
  efeitos: <Sparkles />,
  fundo: <IcImagem />,
}

export type CfgEditor = {
  aba?: AbaAvatar
  raridade?: 'todos' | Raridade
  /** começa com estas mudanças (não salvas) */
  rascunho?: Partial<Selecao>
  /** abre com o modal de item bloqueado deste item */
  bloqueado?: string
  sair?: boolean
  /** salva o rascunho logo ao abrir (estado "Mudanças salvas!" + toast) */
  salvar?: boolean
  /** a próxima tentativa de salvar falha (toast de erro) */
  falhar?: boolean
}

export function EditorAvatar({ cfg }: { cfg: CfgEditor }) {
  const { c, set, ir, voltar, podeVoltar, rota } = useSquad()
  const [m, setM] = useModulo('perfil', PERFIL_INICIAL)
  // vindo da Olimpíada (ir('perfil','avatar',{novoItem:'armadura-olimpica'})): abre já nos Especiais
  if (rota.p?.novoItem === 'armadura-olimpica' && !cfg.raridade) cfg = { ...cfg, aba: 'personagem', raridade: 'especial' }
  const cat = useMemo(() => catalogo(c), [c])
  const loja = useMemo(() => resgatadosLoja(c), [c])
  const salva = selecaoDaConta(c, m.avatar, cat)

  const [aba, setAba] = useState<AbaAvatar>(cfg.aba ?? 'personagem')
  const [rar, setRar] = useState<'todos' | Raridade>(cfg.raridade ?? 'todos')
  const [rasc, setRasc] = useState<Selecao>({ ...salva, ...cfg.rascunho })
  const [status, setStatus] = useState<'nada' | 'salvo'>('nada')
  const [salvando, setSalvando] = useState(false)
  const [falhar, setFalhar] = useState(!!cfg.falhar)
  const [bloq, setBloq] = useState<ItemAvatar | null>(null)
  const [sair, setSair] = useState<null | (() => void)>(null)
  const [toast, setToast] = useState<ToastPerfil>(null)
  const [dicaAba, setDicaAba] = useState<AbaAvatar | null>(null)

  const novos = useMemo(() => new Set(itensNovos(c).filter((x) => !m.experimentados.includes(x.id)).map((x) => x.id)), [c, m.experimentados])
  const sujo = JSON.stringify(rasc) !== JSON.stringify(salva)

  const voltarPerfil = () => {
    if (veioDoPerfil() && podeVoltar) voltar()
    else ir('perfil')
    limparVindoDoPerfil()
  }
  const sairPara = (f: () => void) => (sujo ? setSair(() => f) : f())

  function salvar() {
    setSalvando(true)
    window.setTimeout(() => {
      setSalvando(false)
      if (falhar) {
        setFalhar(false)
        setToast({ tipo: 'erro', titulo: 'Não foi possível salvar', texto: 'Verifique sua conexão e tente de novo.', acao: 'Tentar', onAcao: salvar })
        return
      }
      gravar(rasc)
      setStatus('salvo')
      setToast({ tipo: 'ok', titulo: 'Avatar salvo!', texto: 'Seu novo visual está pronto para a aventura!', acao: 'Fechar' })
    }, 800)
  }
  function gravar(s: Selecao) {
    const ap = camadas(s, cat).avatar
    setM((v) => {
      v.avatar = s
    })
    set((x) => {
      const v = avatarDe(ap)
      if (v) x.usuario.avatar = v
    })
  }

  // atalhos: "mudanças salvas" já ao abrir
  useEffect(() => {
    if (!cfg.salvar) return
    gravar(rasc)
    setStatus('salvo')
    setToast({ tipo: 'ok', titulo: 'Avatar salvo!', texto: 'Seu novo visual está pronto para a aventura!', acao: 'Fechar' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (cfg.bloqueado) setBloq(cat.find((x) => x.id === cfg.bloqueado) ?? null)
    if (cfg.sair) setSair(() => voltarPerfil)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const itensAba = cat.filter((x) => x.aba === aba)
  const lista = rar === 'todos' ? itensAba : itensAba.filter((x) => x.raridade === rar)
  const disponiveis = itensAba.filter((x) => liberado(x, c, loja)).length
  const temEspecial = itensAba.some((x) => x.raridade === 'especial')
  const titulo = ABAS_AVATAR.find((a) => a.id === aba)!.titulo

  const selecionado = (it: ItemAvatar) => rasc[aba] === it.id

  function escolher(it: ItemAvatar) {
    if (!liberado(it, c, loja)) {
      setBloq(it)
      return
    }
    setStatus('nada')
    if (novos.has(it.id))
      setM((v) => {
        v.experimentados = [...v.experimentados, it.id]
      })
    setRasc((r) => (r[aba] === it.id ? r : { ...r, [aba]: it.id }))
  }

  const cam = camadas(rasc, cat)

  return (
    <div className="sq-pagina pe pe-ed">
      <div className="pe-ed__cab">
        <button type="button" className="pe-voltar pe-voltar--ed" onClick={() => sairPara(voltarPerfil)}>
          <ArrowLeft /> Voltar para perfil
        </button>
        <div className="pe-ed__acoes">
          <AnimatePresence mode="wait">
            {sujo ? (
              <motion.span key="s" className="pe-ed__status" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                Você tem mudanças não salvas
              </motion.span>
            ) : status === 'salvo' ? (
              <motion.span key="ok" className="pe-ed__status pe-ed__status--ok" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                <Check /> Mudanças salvas!
              </motion.span>
            ) : null}
          </AnimatePresence>
          <Botao className="pe-ed__salvar" disabled={!sujo} carregando={salvando} icFim={<Save />} onClick={salvar}>
            Salvar
          </Botao>
        </div>
      </div>

      <div className="pe-ed__grade">
        <div className="pe-ed__prev">
          <CenaAvatar modo="preview" plataforma={PLATAFORMA[nacaoDe(c)]} avatar={cam.avatar} pet={cam.pet} efeito={cam.efeito} fundo={cam.fundo} />
        </div>

        <div className="pe-ed__abas" role="tablist" aria-label="Partes do avatar">
          {ABAS_AVATAR.map((a) => (
            <span key={a.id} className="pe-ed__aba-w">
              <button
                type="button"
                role="tab"
                aria-selected={aba === a.id}
                aria-label={a.rot}
                className={cx('pe-ed__aba', aba === a.id && 'pe-ed__aba--ativa')}
                onClick={() => {
                  setAba(a.id)
                  setRar('todos')
                }}
                onMouseEnter={() => setDicaAba(a.id)}
                onMouseLeave={() => setDicaAba(null)}
                onFocus={() => setDicaAba(a.id)}
                onBlur={() => setDicaAba(null)}
              >
                {IC_ABA[a.id]}
              </button>
              <AnimatePresence>
                {dicaAba === a.id && (
                  <motion.span className="pe-ed__dica" initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                    {a.rot}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          ))}
        </div>

        <section className="pe-ed__painel">
          <div className="pe-ed__ptit">
            <h2>{titulo}</h2>
            <span>
              {rar === 'todos'
                ? `${disponiveis} ${disponiveis === 1 ? 'item disponível' : 'itens disponíveis'}`
                : `${lista.length} ${lista.length === 1 ? 'item' : 'itens'}`}
            </span>
          </div>
          <div className="pe-ed__chips" role="group" aria-label="Raridade">
            {RARIDADES.map((r) => (
              <button
                key={r.id}
                type="button"
                className={cx('pe-chip', `pe-chip--${r.id}`, rar === r.id && 'pe-chip--ativo')}
                aria-pressed={rar === r.id}
                disabled={r.id === 'especial' && !temEspecial}
                onClick={() => setRar(r.id)}
              >
                {r.rot}
              </button>
            ))}
          </div>
          <div className="pe-ed__itens">
            {lista.length === 0 ? (
              <div className="pe-ed__vazio">
                <img src={arte('liga-das-estrelas/planeta-vazio')} alt="" />
                <b>Nenhum item desta raridade por enquanto.</b>
                <p>Continue aprendendo e ganhando recompensas para conquistar novos itens.</p>
              </div>
            ) : (
              <div className="pe-ed__grid">
                {lista.map((it, i) => {
                  const livre = liberado(it, c, loja)
                  const sel = selecionado(it)
                  return (
                    <motion.button
                      key={`${aba}-${it.id}`}
                      type="button"
                      className={cx('pe-item', sel && 'pe-item--sel', !livre && 'pe-item--bloq')}
                      onClick={() => escolher(it)}
                      aria-pressed={sel}
                      aria-label={`${it.nome}${livre ? '' : ' (bloqueado)'}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i, 10) * 0.025 }}
                      whileTap={livre ? { scale: 0.95 } : undefined}
                    >
                      <span className={cx('pe-item__img', it.paisagem && 'pe-item__img--paisagem', aba === 'efeitos' && 'pe-item__img--efeito')}>
                        {it.arte ? <img src={arte(it.arte)} style={{ filter: it.filtro }} alt="" loading="lazy" draggable={false} /> : <Ban className="pe-item__nenhum" />}
                      </span>
                      {livre ? (
                        <span className="pe-item__nome">{it.nome}</span>
                      ) : (
                        <span className="pe-item__nome pe-item__nome--bloq">
                          <span className="pe-item__rot-bloq">Bloqueado</span>
                          <span className="pe-item__rot-hover">{it.nome}</span>
                        </span>
                      )}
                      {it.raridade !== 'comum' && <span className={cx('pe-gema', `pe-gema--${it.raridade}`)} title={RARIDADES.find((r) => r.id === it.raridade)?.rot} />}
                      {sel && (
                        <span className="pe-item__ok">
                          <Check />
                        </span>
                      )}
                      {!livre && (
                        <span className="pe-item__cad">
                          <Lock />
                        </span>
                      )}
                      {livre && novos.has(it.id) && <span className="pe-item__novo">Novo!</span>}
                    </motion.button>
                  )
                })}
              </div>
            )}
          </div>
          <p className="pe-ed__rodape">Escolha os itens para deixar seu avatar do seu jeito. Quando terminar, clique em Salvar!</p>
        </section>
      </div>

      {/* item bloqueado */}
      <Modal aberto={!!bloq} onFechar={() => setBloq(null)} centro rotulo="Item bloqueado">
        <motion.img className="pe-mbloq__img" src={arte('perfil/modal-item-bloqueado')} alt="" initial={{ rotate: -8, scale: 0.8 }} animate={{ rotate: [0, -6, 6, -3, 0], scale: 1 }} transition={{ duration: 0.6 }} />
        <h2 className="sq-h2">Item bloqueado</h2>
        <p className="sq-sub">
          {bloq?.loja
            ? `${bloq.nome} está na Lojinha. Troque seus pontos por ele para usar no seu avatar!`
            : bloq?.evento === 'olimpiadas'
              ? 'A Armadura Olímpica é o prêmio das Olimpíadas. Participe do próximo evento e ajude sua nação para ganhar!'
              : 'Continue aprendendo e ganhando recompensas para desbloquear novos itens para seu avatar!'}
        </p>
        <div className="pe-mbloq__acoes">
          {bloq?.loja && (
            <Botao
              v="contorno"
              cheio
              ic={<ShoppingBag />}
              onClick={() => {
                setBloq(null)
                sairPara(() => ir('lojinha', 'avatares'))
              }}
            >
              Ver na Lojinha
            </Botao>
          )}
          <Botao cheio onClick={() => setBloq(null)}>
            Entendi
          </Botao>
        </div>
      </Modal>

      {/* sair sem salvar */}
      <Modal aberto={!!sair} onFechar={() => setSair(null)} centro rotulo="Quer sair sem salvar?">
        <img className="pe-msair__img" src={arte('perfil/modal-sair-sem-salvar')} alt="" />
        <h2 className="sq-h2">Quer sair sem salvar?</h2>
        <p className="sq-sub">As mudanças no seu avatar não serão salvas.</p>
        <Botao cheio onClick={() => setSair(null)}>
          Continuar editando
        </Botao>
        <Botao
          v="fantasma"
          cheio
          className="pe-msair__sair"
          onClick={() => {
            const f = sair
            setSair(null)
            f?.()
          }}
        >
          Sair sem salvar
        </Botao>
      </Modal>

      <Toast toast={toast} onFechar={() => setToast(null)} />
    </div>
  )
}
