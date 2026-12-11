// Casca da Squad: sidebar, menu expandido, barra superior (pontos, ofensiva, Edu, sino, usuário),
// navegação inferior no celular, painéis (notificações, usuário, Edu) e a chave de protótipo das Olimpíadas.
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, CheckCheck, ChevronDown, CircleHelp, LogOut, Menu, Settings, Trophy, User, X, Flame, Sparkles, LayoutGrid } from 'lucide-react'
import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { useSquad } from '../nucleo/estado'
import { Alterna, Arte, IcBotao, Modal, Botao, arte, cx, num, Contador } from '../nucleo/ui'
import { MODULO, MODULOS } from '../modulos'
import { FASES_OLIMPIADAS } from '../nucleo/dados'

const PopoverOfensiva = lazy(() => import('../modulos/ofensiva').then((m) => ({ default: m.PopoverOfensiva })))
const VigiaOfensiva = lazy(() => import('../modulos/ofensiva').then((m) => ({ default: m.VigiaOfensiva })))
const PainelEdu = lazy(() => import('../modulos/edu').then((m) => ({ default: (m as unknown as { PainelEdu: React.ComponentType }).PainelEdu ?? m.default })))

/** itens da barra lateral curta (ordem do Figma da Home) */
const LATERAL: (string | '-')[] = ['home', '-', 'escolas', 'biblioteca', 'liga', 'lojinha', '-', 'treinos', 'batalhas', 'narrativas', 'planetas']
/** posição do 2º separador: o item pós-evento das Olimpíadas entra no fim de Destaques */
const FIM_DESTAQUES = LATERAL.indexOf('-', 1)
const IC_LATERAL: Record<string, string> = {
  home: 'comum/sidebar/home.svg',
  escolas: 'comum/sidebar/escolas.svg',
  biblioteca: 'comum/sidebar/biblioteca.svg',
  liga: 'comum/sidebar/liga.svg',
  treinos: 'comum/sidebar/treino.svg',
  batalhas: 'comum/sidebar/batalhas.svg',
  narrativas: 'comum/sidebar/narrativas.svg',
  planetas: 'comum/sidebar/planetas.svg',
  lojinha: './loja/lojinha.webp',
}
/** ícone de um módulo: o da sidebar quando houver, senão o do registro */
export const icModulo = (id: string) => IC_LATERAL[id] ?? MODULO[id]?.icone ?? '3d/sparkles'

const NAV_CEL = ['home', 'escolas', 'planetas', 'batalhas']
/** ícone da Classificação/Olimpíadas (coroa de louros dourada) */
const IC_OLIMP = 'olimpiadas/icone-trofeu'

/** rótulos da sidebar expandida (Figma "Sidebar" Open=true) */
const ROT_LATERAL: Record<string, string> = {
  home: 'Página inicial',
  escolas: 'Escola',
  biblioteca: 'Biblioteca',
  liga: 'Liga das Estrelas',
  treinos: 'Treinos',
  batalhas: 'Batalhas',
  narrativas: 'Narrativas',
  planetas: 'Planetas',
  lojinha: 'Lojinha',
}
/** legendas dos grupos, na ordem dos separadores de LATERAL */
const CAP_LATERAL = ['Destaques', 'Sua trilha']

/** desktop (> 1100 px): a sidebar expande no lugar; abaixo disso o ☰ abre a gaveta */
function useDesktop() {
  const q = '(min-width: 1101px)'
  const [d, setD] = useState(() => typeof window === 'undefined' || window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const f = () => setD(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return d
}

function IconeLateral({ id, ativo, onClick, children, rotulo, borda, ponto, aberta, semRotulo }: { id?: string; ativo?: boolean; onClick: () => void; children?: ReactNode; rotulo: string; borda?: boolean; ponto?: boolean; aberta?: boolean; semRotulo?: boolean }) {
  const [dica, setDica] = useState<{ x: number; y: number } | null>(null)
  const comRotulo = aberta && !semRotulo
  return (
    <>
      <button
        type="button"
        aria-label={rotulo}
        aria-current={ativo ? 'page' : undefined}
        className={cx('sq-ic', ativo && 'sq-ic--ativo', borda && 'sq-ic--borda', comRotulo && 'sq-ic--rotulo')}
        onClick={onClick}
        onMouseEnter={(e) => {
          if (comRotulo) return
          const r = e.currentTarget.getBoundingClientRect()
          setDica({ x: r.right + 10, y: r.top + r.height / 2 })
        }}
        onMouseLeave={() => setDica(null)}
      >
        <span className="sq-ic__arte">{children ?? <Arte n={icModulo(id!)} />}</span>
        {comRotulo && <span className="sq-ic__rot">{rotulo}</span>}
        {ponto && <span className="sq-ic__ponto" />}
      </button>
      {dica && !comRotulo && (
        <span className="sq-dica-lat" style={{ left: dica.x, top: dica.y }}>
          {rotulo}
        </span>
      )}
    </>
  )
}

export function Casca({ children }: { children: ReactNode }) {
  const { c, rota, ir, painel, abrirPainel, cheia, ganho } = useSquad()
  // o menu expandido é um painel do núcleo: módulos podem abri-lo com abrirPainel('menu')
  const menu = painel === 'menu'
  const setMenu = (v: boolean) => abrirPainel(v ? 'menu' : null)
  const [sair, setSair] = useState(false)
  const desktop = useDesktop()
  // desktop: ☰ expande/recolhe a própria sidebar (84 ↔ 260 px), empurrando o conteúdo
  const [expandida, setExpandida] = useState(false)
  const aberta = desktop && expandida
  useEffect(() => {
    // pedidos de abrirPainel('menu') no desktop expandem a sidebar em vez de abrir a gaveta
    if (desktop && painel === 'menu') {
      setExpandida(true)
      abrirPainel(null)
    }
  }, [desktop, painel, abrirPainel])
  const alternarMenu = () => (desktop ? setExpandida((v) => !v) : setMenu(true))
  const olimp = c.olimpiadas.ativa
  const naoLidas = c.notificacoes.filter((n) => !n.lida).length
  // telas de atividade abertas a partir de Escolas mantêm Escolas marcada na navegação
  const PAI: Record<string, string> = { tarefas: 'escolas', 'raio-x': 'escolas', 'prova-genial': 'escolas', redacao: 'escolas', projetos: 'escolas' }
  const ativo = (id: string) => rota.mod === id || PAI[rota.mod] === id

  const fecharTudo = () => abrirPainel(null)

  return (
    <div className={cx('sq-casca', cheia && 'sq-casca--cheia', olimp && 'sq-casca--olimp', aberta && 'sq-casca--aberta')}>
      {/* ---------------- sidebar ---------------- */}
      <nav className="sq-lateral" aria-label="Navegação principal">
        <div className="sq-lateral__topo">
          {aberta && <img className="sq-lateral__logo" src={arte('comum/logo-jovens-genios')} alt="Jovens Gênios" />}
          <IconeLateral rotulo={aberta ? 'Recolher menu' : 'Expandir menu'} borda semRotulo aberta={aberta} onClick={alternarMenu}>
            <Menu size={22} />
          </IconeLateral>
        </div>
        {olimp ? (
          <>
            <IconeLateral id="home" rotulo="Página inicial" aberta={aberta} ativo={rota.mod === 'olimpiadas' && rota.tela !== 'classificacao'} onClick={() => ir('olimpiadas')} />
            <div className="sq-lateral__sep" />
            <IconeLateral rotulo="Classificação" aberta={aberta} ativo={rota.mod === 'olimpiadas' && rota.tela === 'classificacao'} onClick={() => ir('olimpiadas', 'classificacao')}>
              <Arte n={IC_OLIMP} />
            </IconeLateral>
          </>
        ) : (
          (() => {
            let sep = 0
            return LATERAL.flatMap((id, i) => (c.olimpiadas.encerrou && i === FIM_DESTAQUES ? ['olimpiadas', id] : [id])).map((id, i) =>
              id === '-' ? (
                aberta ? (
                  <div key={i} className="sq-lateral__cap">
                    {CAP_LATERAL[sep++]}
                  </div>
                ) : (
                  <div key={i} className="sq-lateral__sep" />
                )
              ) : (
                <IconeLateral
                  key={id}
                  id={id}
                  aberta={aberta}
                  rotulo={id === 'olimpiadas' ? (aberta ? 'Olimpíadas' : 'Olimpíadas · Ranking final') : (ROT_LATERAL[id] ?? MODULO[id]?.nome ?? id)}
                  ativo={ativo(id)}
                  ponto={id === 'olimpiadas' && c.olimpiadas.novo}
                  onClick={() => (id === 'olimpiadas' ? ir('olimpiadas', 'ranking-final') : ir(id))}
                >
                  {id === 'olimpiadas' ? <Arte n={IC_OLIMP} /> : undefined}
                </IconeLateral>
              ),
            )
          })()
        )}
        <div className="sq-lateral__fim">
          <IconeLateral rotulo={aberta ? 'Me ajuda' : 'Ajuda'} borda aberta={aberta} onClick={() => abrirPainel('ajuda')}>
            <CircleHelp size={22} />
          </IconeLateral>
          <IconeLateral rotulo="Sair" borda aberta={aberta} onClick={() => setSair(true)}>
            <LogOut size={22} />
          </IconeLateral>
        </div>
      </nav>

      {/* ---------------- barra superior ---------------- */}
      <header className="sq-topo">
        <img className="sq-topo__logo" src={arte('comum/logo-jovens-genios')} alt="Jovens Gênios" />
        {!olimp && (
        <>
        <div style={{ position: 'relative' }}>
          <button type="button" className={cx('sq-pilula', ganho && 'sq-pilula--pulso')} key={ganho?.id} onClick={() => !olimp && ir('lojinha')} aria-label="Seus pontos">
            <Arte n="comum/sidebar/gem.svg" />
            <span>
              <Contador valor={c.pontos} /> <span className="sq-pilula__rot">pts</span>
            </span>
          </button>
          <AnimatePresence>
            {ganho && ganho.pontos > 0 && (
              <motion.span key={ganho.id} className="sq-ganho" style={{ left: 16 }} initial={{ opacity: 0, y: -6 }} animate={{ opacity: [0, 1, 1, 0], y: [-6, 0, 0, 10] }} transition={{ duration: 2.2 }}>
                +{num(ganho.pontos)}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <button type="button" className={cx('sq-pilula', (ativo('ofensiva') || painel === 'ofensiva') && 'sq-pilula--ativa')} onClick={() => !olimp && abrirPainel(painel === 'ofensiva' ? null : 'ofensiva')} aria-label={`Ofensiva de ${c.ofensiva.dias} dias`}>
          <Arte n="comum/sidebar/flame.svg" />
          {c.ofensiva.dias}
        </button>
        <span className="sq-topo__div" />
          <button type="button" className={cx('sq-pilula sq-pilula--quadrada', painel === 'edu' && 'sq-pilula--ativa')} onClick={() => abrirPainel(painel === 'edu' ? null : 'edu')} aria-label="Falar com o Edu">
            <Arte n="comum/sidebar/bot.svg" />
          </button>
        <div style={{ position: 'relative' }}>
          <button type="button" className={cx('sq-pilula sq-pilula--quadrada', painel === 'notificacoes' && 'sq-pilula--ativa')} onClick={() => abrirPainel(painel === 'notificacoes' ? null : 'notificacoes')} aria-label={`Notificações${naoLidas ? `, ${naoLidas} novas` : ''}`}>
            <Bell size={20} />
            {naoLidas > 0 && <span className="sq-ic__ponto" style={{ top: 6, right: 6 }} />}
          </button>
        </div>
        <span className="sq-topo__div" />
        </>
        )}
        <button type="button" className="sq-usuario" onClick={() => abrirPainel(painel === 'usuario' ? null : 'usuario')} aria-label="Menu do usuário" aria-expanded={painel === 'usuario'}>
          <span className="sq-usuario__nome">{c.usuario.nome}</span>
          <span className="sq-avatar">
            <img src={arte(c.usuario.avatar)} alt="" />
          </span>
          <ChevronDown size={20} />
        </button>
      </header>

      {/* ---------------- conteúdo ---------------- */}
      <main className="sq-conteudo">{children}</main>

      {/* ---------------- navegação do celular ---------------- */}
      <nav className="sq-navbaixo" aria-label="Navegação">
        {olimp ? (
          <>
            <button type="button" aria-current={rota.tela !== 'classificacao' ? 'page' : undefined} onClick={() => ir('olimpiadas')}>
              <Arte n={icModulo('home')} />
              Arena
            </button>
            <button type="button" aria-current={rota.tela === 'classificacao' ? 'page' : undefined} onClick={() => ir('olimpiadas', 'classificacao')}>
              <Arte n={IC_OLIMP} />
              Classificação
            </button>
          </>
        ) : (
          NAV_CEL.map((id) => (
            <button key={id} type="button" aria-current={ativo(id) ? 'page' : undefined} onClick={() => ir(id)}>
              <Arte n={icModulo(id)} />
              {MODULO[id]?.nome}
            </button>
          ))
        )}
        <button type="button" onClick={() => setMenu(true)}>
          <LayoutGrid size={26} style={{ margin: 1 }} />
          Mais
        </button>
      </nav>

      {/* ---------------- painéis ---------------- */}
      <AnimatePresence>{menu && !desktop && <MenuExpandido key="menu" onFechar={() => setMenu(false)} onSair={() => setSair(true)} />}</AnimatePresence>
      <AnimatePresence>
        {painel === 'notificacoes' && <PopNotificacoes key="n" />}
        {painel === 'usuario' && <PopUsuario key="u" onSair={() => setSair(true)} />}
        {painel === 'ajuda' && <PopAjuda key="a" />}
      </AnimatePresence>
      {(painel === 'notificacoes' || painel === 'usuario' || painel === 'ajuda') && <div style={{ position: 'absolute', inset: 0, zIndex: 65 }} onClick={fecharTudo} />}
      {painel === 'edu' && (
        <Suspense fallback={null}>
          <PainelEdu />
        </Suspense>
      )}

      <Modal aberto={sair} onFechar={() => setSair(false)} centro rotulo="Sair da plataforma">
        <img className="sq-modal__arte" src={arte('comum/explorador-natuur')} alt="" />
        <h2 className="sq-h2">Já vai embora?</h2>
        <p className="sq-sub">Seu progresso fica salvo. Volte logo para continuar explorando!</p>
        <div className="sq-modal__acoes">
          <Botao v="neutro" onClick={() => setSair(false)}>
            Ficar
          </Botao>
          <Botao
            onClick={() => {
              setSair(false)
              ir('login', undefined, { saiu: true })
            }}
            ic={<LogOut />}
          >
            Sair
          </Botao>
        </div>
      </Modal>
      {painel === 'ofensiva' && (
        <Suspense fallback={null}>
          <PopoverOfensiva onFechar={() => abrirPainel(null)} />
        </Suspense>
      )}
      {!olimp && (
        <Suspense fallback={null}>
          <VigiaOfensiva />
        </Suspense>
      )}
      <ChavePrototipo />
    </div>
  )
}

/* ------------------------------------------------------------ menu ☰ */
function MenuExpandido({ onFechar, onSair }: { onFechar: () => void; onSair: () => void }) {
  const { c, rota, ir } = useSquad()
  const olimp = c.olimpiadas.ativa
  const grupos = ['Início', 'Escola', 'Aprender', 'Jogar e competir', 'Recompensas', 'Você'] as const
  const lista = MODULOS.filter((m) => m.grupo !== 'Acesso' && (m.id !== 'olimpiadas' || c.olimpiadas.encerrou))
  return (
    <>
      <motion.div className="sq-gaveta-veu" style={{ zIndex: 59 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onFechar} />
      <motion.aside className="sq-menu" initial={{ x: -320 }} animate={{ x: 0 }} exit={{ x: -320 }} transition={{ type: 'spring', damping: 30, stiffness: 320 }} aria-label="Menu">
        <div className="sq-menu__topo">
          <img src={arte('comum/logo-jovens-genios')} alt="Jovens Gênios" />
          <IcBotao rotulo="Fechar menu" onClick={onFechar}>
            <X />
          </IcBotao>
        </div>
        <div className="sq-menu__lista">
          {olimp && (
            <p className="sq-mini" style={{ padding: '4px 10px 8px' }}>
              Durante as Olimpíadas, só a arena fica disponível. As outras áreas voltam quando o evento terminar.
            </p>
          )}
          {olimp && (
            <>
              <button type="button" className={cx('sq-menu__item', rota.tela !== 'classificacao' && 'sq-menu__item--ativo')} onClick={() => { onFechar(); ir('olimpiadas') }}>
                <Arte n={icModulo('home')} />
                <span>Página inicial</span>
              </button>
              <div className="sq-menu__grupo">Destaques</div>
              <button type="button" className={cx('sq-menu__item', rota.tela === 'classificacao' && 'sq-menu__item--ativo')} onClick={() => { onFechar(); ir('olimpiadas', 'classificacao') }}>
                <Arte n={IC_OLIMP} />
                <span>Classificação</span>
              </button>
            </>
          )}
          {(olimp ? [] : grupos).map((g) => {
            const itens = lista.filter((m) => m.grupo === g)
            if (!itens.length) return null
            return (
              <div key={g}>
                <div className="sq-menu__grupo">{g}</div>
                {itens.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={cx('sq-menu__item', rota.mod === m.id && 'sq-menu__item--ativo')}
                    onClick={() => {
                      onFechar()
                      if (m.id === 'olimpiadas') ir('olimpiadas', 'ranking-final')
                      else ir(m.id)
                    }}
                  >
                    <Arte n={m.id === 'olimpiadas' ? IC_OLIMP : icModulo(m.id)} />
                    <span>{m.nome}</span>
                    {m.id === 'olimpiadas' && c.olimpiadas.novo && <small>Novo!</small>}
                  </button>
                ))}
              </div>
            )
          })}
          <div className="sq-menu__grupo">Conta</div>
          <button
            type="button"
            className="sq-menu__item"
            onClick={() => {
              onFechar()
              onSair()
            }}
          >
            <LogOut size={24} style={{ margin: 3 }} />
            <span>Sair</span>
          </button>
        </div>
      </motion.aside>
    </>
  )
}

/* ------------------------------------------------------------ pop-overs */
function Pop({ children, largura = 380, direita = 24 }: { children: ReactNode; largura?: number; direita?: number }) {
  return (
    <motion.div
      className="sq-pop"
      style={{ top: 'calc(var(--topo) - 4px)', right: direita, width: `min(${largura}px, calc(100% - 24px))` }}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.16 }}
    >
      {children}
    </motion.div>
  )
}

function PopNotificacoes() {
  const { c, set, ir, abrirPainel } = useSquad()
  const [filtro, setFiltro] = useState<'todas' | 'novas'>('todas')
  const lista = c.notificacoes.filter((n) => filtro === 'todas' || !n.lida)
  return (
    <Pop largura={400} direita={12}>
      <div className="sq-pop__cab">
        Notificações
        <button
          type="button"
          className="sq-link"
          style={{ fontSize: 13 }}
          onClick={() =>
            set((x) => {
              x.notificacoes.forEach((n) => (n.lida = true))
            })
          }
        >
          <CheckCheck size={16} /> Marcar todas como lidas
        </button>
      </div>
      <div className="sq-seg" style={{ margin: '0 16px 8px' }}>
        <button type="button" aria-pressed={filtro === 'todas'} onClick={() => setFiltro('todas')}>
          Todas
        </button>
        <button type="button" aria-pressed={filtro === 'novas'} onClick={() => setFiltro('novas')}>
          Novas ({c.notificacoes.filter((n) => !n.lida).length})
        </button>
      </div>
      <div style={{ maxHeight: 420, overflowY: 'auto', padding: '0 8px 10px' }}>
        {lista.length === 0 && (
          <div className="sq-vazio" style={{ padding: 24 }}>
            <b>Nada novo por aqui</b>
            <p>Quando algo acontecer, você fica sabendo primeiro.</p>
          </div>
        )}
        {lista.map((n) => (
          <button
            key={n.id}
            type="button"
            className="sq-item"
            style={{ alignItems: 'flex-start', background: n.lida ? undefined : 'var(--teal-claro)', marginBottom: 4 }}
            onClick={() => {
              set((x) => {
                const a = x.notificacoes.find((k) => k.id === n.id)
                if (a) a.lida = true
              })
              abrirPainel(null)
              if (n.destino) ir(n.destino.mod, n.destino.tela, n.destino.p)
            }}
          >
            <span className="sq-item__ic" style={{ width: 44, height: 44, background: '#fff', border: '1px solid var(--linha)' }}>
              <Arte n={n.icone} style={{ width: 30, height: 30 }} />
            </span>
            <span className="sq-item__txt">
              <b style={{ fontSize: 15, color: 'var(--tinta)' }}>{n.titulo}</b>
              <span className="sq-mini" style={{ color: 'var(--texto)' }}>
                {n.texto}
              </span>
              <span className="sq-mini">{n.quando}</span>
            </span>
            {!n.lida && <span style={{ width: 10, height: 10, borderRadius: 9, background: 'var(--teal)', marginTop: 6, flexShrink: 0 }} />}
          </button>
        ))}
      </div>
    </Pop>
  )
}

function PopUsuario({ onSair }: { onSair: () => void }) {
  const { c, ir, abrirPainel } = useSquad()
  const olimp = c.olimpiadas.ativa
  const itens: { ic: ReactNode; rot: string; acao: () => void }[] = olimp
    ? []
    : [
        { ic: <User size={20} />, rot: 'Meu perfil', acao: () => ir('perfil') },
        { ic: <Trophy size={20} />, rot: 'Conquistas', acao: () => ir('conquistas') },
        { ic: <Flame size={20} />, rot: 'Ofensiva', acao: () => ir('ofensiva') },
        { ic: <Sparkles size={20} />, rot: 'Poderes', acao: () => ir('poderes') },
        { ic: <Settings size={20} />, rot: 'Editar avatar', acao: () => ir('perfil', 'avatar') },
      ]
  return (
    <Pop largura={300} direita={12}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 16, borderBottom: '1px solid var(--linha-2)' }}>
        <span className="sq-avatar" style={{ width: 56, height: 56 }}>
          <img src={arte(c.usuario.avatar)} alt="" />
        </span>
        <div style={{ minWidth: 0 }}>
          <b className="sq-trunc" style={{ display: 'block', color: 'var(--tinta)' }}>
            {c.usuario.nomeCompleto}
          </b>
          <span className="sq-mini">
            {c.usuario.turma} · {c.usuario.escola}
          </span>
        </div>
      </div>
      <div style={{ padding: 8, display: 'grid', gap: 2 }}>
        {itens.map((i) => (
          <button
            key={i.rot}
            type="button"
            className="sq-item"
            style={{ padding: '10px 12px', fontWeight: 700 }}
            onClick={() => {
              abrirPainel(null)
              i.acao()
            }}
          >
            {i.ic} {i.rot}
          </button>
        ))}
        <button
          type="button"
          className="sq-item"
          style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--vermelho)' }}
          onClick={() => {
            abrirPainel(null)
            onSair()
          }}
        >
          <LogOut size={20} /> Sair
        </button>
      </div>
    </Pop>
  )
}

function PopAjuda() {
  const { abrirPainel, aviso } = useSquad()
  const itens = [
    { t: 'Como ganho pontos?', r: 'Cada atividade concluída vale pontos: lições, treinos, batalhas, provas e projetos. Os pontos sobem seu elo na Galáxia dos Campeões.' },
    { t: 'O que é a ofensiva?', r: 'São os dias seguidos em que você estuda. Faça pelo menos uma atividade por dia para não perder a chama!' },
    { t: 'Onde estão as tarefas do professor?', r: 'Em Escolas, na aba Minhas atividades. Elas também aparecem no cartão "Atividades e avaliações" da Início.' },
    { t: 'Esqueci minha senha', r: 'Na tela de entrada, toque em "Esqueci minha senha" e siga a conversa para recuperar o acesso.' },
  ]
  const [aberto, setAberto] = useState<number | null>(0)
  return (
    <motion.div
      className="sq-pop"
      style={{ bottom: 16, left: 'calc(var(--lateral) + 8px)', width: 'min(380px, calc(100% - 24px))' }}
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -8 }}
    >
      <div className="sq-pop__cab">
        Precisa de ajuda?
        <IcBotao rotulo="Fechar" onClick={() => abrirPainel(null)}>
          <X />
        </IcBotao>
      </div>
      <div style={{ padding: '0 12px 12px', display: 'grid', gap: 6 }}>
        {itens.map((i, k) => (
          <div key={k} className="sq-card" style={{ padding: '10px 12px 12px' }}>
            <button type="button" style={{ width: '100%', display: 'flex', justifyContent: 'space-between', fontWeight: 800 }} onClick={() => setAberto(aberto === k ? null : k)} aria-expanded={aberto === k}>
              {i.t} <ChevronDown size={18} style={{ transform: aberto === k ? 'rotate(180deg)' : undefined, transition: 'transform .2s' }} />
            </button>
            {aberto === k && (
              <p className="sq-mini" style={{ marginTop: 6, color: 'var(--texto)' }}>
                {i.r}
              </p>
            )}
          </div>
        ))}
        <Botao
          v="contorno"
          cheio
          onClick={() => {
            abrirPainel('edu')
            aviso('info', 'O Edu está aqui para ajudar', 'Pergunte o que quiser sobre a plataforma.')
          }}
        >
          Perguntar ao Edu
        </Botao>
      </div>
    </motion.div>
  )
}

/* ------------------------------------------------------------ chave do protótipo */
/** controle do protótipo (fora do produto): liga/desliga o evento sazonal das Olimpíadas e escolhe a fase */
export function ChavePrototipo() {
  const { c, set, setOlimpiadas } = useSquad()
  const o = c.olimpiadas
  const [aberta, setAberta] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!aberta) return
    const f = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setAberta(false)
    window.addEventListener('mousedown', f)
    return () => window.removeEventListener('mousedown', f)
  }, [aberta])
  return (
    <div ref={ref} className={cx('sq-proto', o.ativa && 'sq-proto--on')}>
      {aberta && (
        <div className="sq-proto__caixa" role="dialog" aria-label="Controles do protótipo">
          <b>Controles do protótipo</b>
          <label className="sq-proto__linha">
            <span>
              <strong>Olimpíadas</strong>
              <small>Evento sazonal: ligado, a plataforma fica só com a Arena das Olimpíadas.</small>
            </span>
            <Alterna on={o.ativa} onChange={(v) => setOlimpiadas(v, v ? { fase: 'abertura' } : undefined)} rotulo="Olimpíadas ligadas" />
          </label>
          {o.ativa && (
            <div className="sq-proto__fases" role="radiogroup" aria-label="Fase do evento">
              {FASES_OLIMPIADAS.map((f) => (
                <button key={f.id} type="button" role="radio" aria-checked={o.fase === f.id} onClick={() => setOlimpiadas(true, { fase: f.id })}>
                  {f.rot}
                </button>
              ))}
            </div>
          )}
          {!o.ativa && (
            <label className="sq-proto__linha">
              <span>
                <strong>Liga das Estrelas</strong>
                <small>Desligada, a Home mostra o Treino surpresa no lugar do cartão da Liga.</small>
              </span>
              <Alterna on={c.liga.ativa} onChange={(v) => set((x) => { x.liga.ativa = v })} rotulo="Liga das Estrelas ativa" />
            </label>
          )}
          {!o.ativa && (
            <label className="sq-proto__linha">
              <span>
                <strong>Depois do evento</strong>
                <small>Mostra "Olimpíadas · Novo!" na plataforma, com o ranking final.</small>
              </span>
              <Alterna on={o.encerrou} onChange={(v) => setOlimpiadas(false, { encerrou: v })} rotulo="Olimpíadas encerradas" />
            </label>
          )}
        </div>
      )}
      <button type="button" className="sq-proto__bt" onClick={() => setAberta((v) => !v)} aria-expanded={aberta}>
        <Settings size={15} /> Protótipo{o.ativa ? ` · Olimpíadas: ${FASES_OLIMPIADAS.find((f) => f.id === o.fase)?.rot}` : ''}
      </button>
    </div>
  )
}
