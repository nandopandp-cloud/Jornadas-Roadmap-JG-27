// Escolher oponente (grade/lista, turma, nação, busca) e escolher disciplina — Batalha Vs., Solo e Campeonato.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowRightLeft, Check, ChevronDown, LayoutGrid, List, Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Vazio, arte, cx } from '../../nucleo/ui'
import { BtContinuar, BtVoltar, Busca, Folha, Hex, Paginacao, PilulaVitorias, Rodape, useEu } from './comum'
import { COLEGAS, DISCIPLINAS, ELOS, MINHA_TURMA, NACAO, NACOES, TURMAS, personagem, type Colega, type DiscId, type Nacao } from './dados'

type FiltroNacao = Nacao | 'todas'
const SEM_EXCLUIR: string[] = []

/* ------------------------------------------------------------------ cartão do oponente */
function CartaoOponente({ x, sel, onClick, lista }: { x: Colega | 'surpresa'; sel: boolean; onClick: () => void; lista?: boolean }) {
  const surpresa = x === 'surpresa'
  return (
    <motion.button
      type="button"
      layout
      className={cx('bt-op', lista && 'bt-op--lista', sel && 'bt-op--sel', surpresa && 'bt-op--surpresa')}
      aria-pressed={sel}
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
    >
      {sel && (
        <motion.span className="bt-op__ok" initial={{ scale: 0 }} animate={{ scale: 1 }}>
          <Check />
        </motion.span>
      )}
      {surpresa ? (
        <>
          <img className="bt-op__surpresa" src={arte('batalhas/oponente-surpresa')} alt="" />
          <span className="bt-op__txt">
            <b>Oponente Surpresa</b>
            <small className="bt-op__hover">O sistema escolhe pra você</small>
          </span>
        </>
      ) : (
        <>
          <span className="bt-op__av">
            <span className={cx('bt-av', `bt-av--${x.nacao}`)} style={{ width: lista ? 52 : 64, height: lista ? 52 : 64 }}>
              <img src={arte(personagem(x.nacao))} alt="" />
            </span>
            <img className="bt-op__elo" src={arte(ELOS[x.elo].emblema)} alt={`Elo ${x.elo}`} />
          </span>
          <span className="bt-op__txt">
            <b>{x.nome}</b>
            <small>
              <span className="bt-op__elo-txt">{x.elo}</span>
              <span className="bt-op__hover">{ELOS[x.elo].titulo}</span>
            </small>
          </span>
          <PilulaVitorias n={x.vitorias} />
        </>
      )}
    </motion.button>
  )
}

/* ------------------------------------------------------------------ folha "De qual nação?" */
export function FolhaNacao({ aberta, valor, onFechar, onEscolher }: { aberta: boolean; valor: FiltroNacao; onFechar: () => void; onEscolher: (n: FiltroNacao) => void }) {
  const ops: { id: FiltroNacao; nome: string; emb: string }[] = [{ id: 'todas', nome: 'Todas as nações', emb: 'batalhas/nacao-todas' }, ...NACOES.map((n) => ({ id: n.id as FiltroNacao, nome: n.nome, emb: n.emblema }))]
  return (
    <Folha aberta={aberta} onFechar={onFechar} titulo="De qual nação?" sub="Escolha uma nação para ver só os exploradores dela.">
      <div className="bt-nacoes">
        {ops.map((o) => (
          <button
            key={o.id}
            type="button"
            className={cx('bt-nacao', valor === o.id && 'bt-nacao--sel')}
            aria-pressed={valor === o.id}
            onClick={() => {
              onEscolher(o.id)
              onFechar()
            }}
          >
            <img src={arte(o.emb)} alt="" />
            <span>{o.nome}</span>
            {valor === o.id && <Check />}
          </button>
        ))}
      </div>
    </Folha>
  )
}

/* ------------------------------------------------------------------ escolher oponente */
export type EscolhaInicial = { vista?: 'grade' | 'lista'; busca?: string; nacao?: FiltroNacao; sel?: string; turma?: string; folhaNacao?: boolean; menuTurma?: boolean }

export function EscolherOponente({
  passos,
  cabecalho,
  comTurma,
  rotGrade = 'Grade',
  inicial = {},
  excluir = SEM_EXCLUIR,
  aoVoltar,
  aoContinuar,
}: {
  passos?: ReactNode
  cabecalho?: ReactNode
  comTurma?: boolean
  rotGrade?: string
  inicial?: EscolhaInicial
  excluir?: string[]
  aoVoltar: () => void
  aoContinuar: (op: string) => void
}) {
  const { aviso } = useSquad()
  const eu = useEu()
  const [vista, setVista] = useState<'grade' | 'lista'>(inicial.vista ?? 'grade')
  const [busca, setBusca] = useState(inicial.busca ?? '')
  const [nacao, setNacao] = useState<FiltroNacao>(inicial.nacao ?? 'todas')
  const [sel, setSel] = useState<string | null>(inicial.sel ?? null)
  const [turma, setTurma] = useState(inicial.turma ?? MINHA_TURMA)
  const [folha, setFolha] = useState(!!inicial.folhaNacao)
  const [menuTurma, setMenuTurma] = useState(!!inicial.menuTurma)
  const [buscaTurma, setBuscaTurma] = useState('')
  const [pagina, setPagina] = useState(1)
  const [vis, setVis] = useState<[number, number]>([1, 4])
  const trilho = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const lista = useMemo(() => {
    const b = busca
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
    return COLEGAS.filter((x) => x.turma === turma && !excluir.includes(x.id))
      .filter((x) => nacao === 'todas' || x.nacao === nacao)
      .filter(
        (x) =>
          !b ||
          x.nome
            .toLowerCase()
            .normalize('NFD')
            .replace(/[̀-ͯ]/g, '')
            .includes(b),
      )
  }, [busca, nacao, turma, excluir])
  const mostraSurpresa = !busca.trim() && nacao === 'todas'
  const porPag = 10
  const totalPag = Math.max(1, Math.ceil(lista.length / porPag))
  const pag = Math.min(pagina, totalPag)
  const daPagina = lista.slice((pag - 1) * porPag, pag * porPag)

  useEffect(() => setPagina(1), [busca, nacao, turma])
  useEffect(() => {
    if (!menuTurma) return
    const f = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenuTurma(false)
    document.addEventListener('mousedown', f)
    return () => document.removeEventListener('mousedown', f)
  }, [menuTurma])

  // faixa "Mostrando 1-4 de N" da grade acompanha a rolagem do carrossel
  const medir = () => {
    const el = trilho.current
    if (!el) return
    const card = el.querySelector('.bt-op') as HTMLElement | null
    const w = card ? card.offsetWidth + 12 : 200
    const ini = Math.round(el.scrollLeft / w)
    const cabem = Math.max(1, Math.floor((el.clientWidth + 12) / w))
    const total = lista.length + (mostraSurpresa ? 1 : 0)
    const a = Math.max(0, ini - (mostraSurpresa ? 1 : 0))
    setVis([Math.min(lista.length, a + 1), Math.min(lista.length, ini + cabem - (mostraSurpresa ? 1 : 0))])
    setPodeIr([el.scrollLeft > 4, el.scrollLeft + el.clientWidth < el.scrollWidth - 4 && total > cabem])
  }
  const [podeIr, setPodeIr] = useState<[boolean, boolean]>([false, true])
  useEffect(() => {
    medir()
    const f = () => medir()
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lista, vista, mostraSurpresa])
  const rolar = (dir: number) => trilho.current?.scrollBy({ left: dir * (trilho.current.clientWidth - 40), behavior: 'smooth' })

  const escolher = (id: string) => setSel((s) => (s === id ? null : id))
  const turmasFiltradas = TURMAS.filter((t) => `${eu.escola} ${t}`.toLowerCase().includes(buscaTurma.toLowerCase()))
  const nomeNacao = nacao === 'todas' ? 'Todas as nações' : NACAO[nacao].nome

  return (
    <div className="bt-fluxo">
      {passos}
      {comTurma && (
        <div className="bt-turma sq-card">
          <img src={arte('batalhas/escudo-turma')} alt="" className="bt-turma__esc" />
          <p>
            {turma === MINHA_TURMA ? 'Você está na' : 'Vendo a turma'}{' '}
            <b>
              {eu.escola} · {turma}
            </b>
          </p>
          <div className="bt-turma__menu" ref={menuRef}>
            <button type="button" className="bt-bt-claro" aria-expanded={menuTurma} onClick={() => setMenuTurma((v) => !v)}>
              Trocar turma <ArrowRightLeft />
            </button>
            <AnimatePresence>
              {menuTurma && (
                <motion.div className="bt-turma__lista" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                  <label className="bt-busca bt-busca--p">
                    <Search />
                    <input value={buscaTurma} onChange={(e) => setBuscaTurma(e.target.value)} placeholder="Buscar turma..." aria-label="Buscar turma" autoFocus />
                  </label>
                  {turmasFiltradas.length === 0 && <p className="bt-turma__vazio">Nenhuma turma encontrada.</p>}
                  {turmasFiltradas.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={cx(t === turma && 'bt-turma__sel')}
                      onClick={() => {
                        setTurma(t)
                        setMenuTurma(false)
                        setSel(null)
                        if (t !== turma) aviso('info', `Mostrando alunos da turma ${t}`)
                      }}
                    >
                      <span>
                        {t === MINHA_TURMA && <small>Minha turma: </small>}
                        {eu.escola} · {t}
                      </span>
                      {t === turma && <Check />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      <section className="bt-painel sq-card">
        {cabecalho ?? <h2 className="bt-painel__tit">Escolha seu oponente</h2>}
        <div className="bt-filtros">
          <button type="button" className="bt-sel__bt bt-filtros__nacao" onClick={() => setFolha(true)} aria-haspopup="dialog">
            {nacao !== 'todas' && <img src={arte(NACAO[nacao].emblema)} alt="" />}
            <span>{nomeNacao}</span>
            <ChevronDown />
          </button>
          <Busca valor={busca} onChange={setBusca} />
          <div className="bt-vista" role="group" aria-label="Modo de exibição">
            <button type="button" aria-pressed={vista === 'grade'} onClick={() => setVista('grade')}>
              <LayoutGrid /> {rotGrade}
            </button>
            <button type="button" aria-pressed={vista === 'lista'} onClick={() => setVista('lista')}>
              <List /> Lista
            </button>
          </div>
        </div>

        <p className="bt-mostrando">
          {lista.length === 0 ? (
            <>Mostrando 0 alunos</>
          ) : vista === 'grade' ? (
            <>
              Mostrando{' '}
              <b>
                {vis[0]}-{Math.max(vis[0], vis[1])}
              </b>{' '}
              de <b>{lista.length}</b> {lista.length === 1 ? 'aluno' : 'alunos'}
            </>
          ) : (
            <>
              Mostrando{' '}
              <b>
                {(pag - 1) * porPag + 1}-{(pag - 1) * porPag + daPagina.length}
              </b>{' '}
              de <b>{lista.length}</b> {lista.length === 1 ? 'aluno' : 'alunos'}
            </>
          )}
        </p>

        {lista.length === 0 && !mostraSurpresa ? (
          <Vazio arte="batalhas/vazio-planeta" titulo="Hmm, ninguém apareceu por aqui" texto={comTurma ? 'Que tal trocar a turma, mudar a nação ou buscar outro nome?' : 'Que tal trocar a nação ou buscar outro nome?'} />
        ) : vista === 'grade' ? (
          <div className="bt-carrossel">
            {podeIr[0] && (
              <button type="button" className="bt-carrossel__seta bt-carrossel__seta--esq" aria-label="Anteriores" onClick={() => rolar(-1)}>
                <ArrowLeft />
              </button>
            )}
            <div className="bt-trilho" ref={trilho} onScroll={medir}>
              {mostraSurpresa && <CartaoOponente x="surpresa" sel={sel === 'surpresa'} onClick={() => escolher('surpresa')} />}
              {lista.map((x) => (
                <CartaoOponente key={x.id} x={x} sel={sel === x.id} onClick={() => escolher(x.id)} />
              ))}
            </div>
            {podeIr[1] && (
              <button type="button" className="bt-carrossel__seta" aria-label="Próximos" onClick={() => rolar(1)}>
                <ArrowRight />
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="bt-oplista">
              {mostraSurpresa && pag === 1 && <CartaoOponente lista x="surpresa" sel={sel === 'surpresa'} onClick={() => escolher('surpresa')} />}
              {daPagina.map((x) => (
                <CartaoOponente lista key={x.id} x={x} sel={sel === x.id} onClick={() => escolher(x.id)} />
              ))}
            </div>
            <Paginacao pagina={pag} total={totalPag} onChange={setPagina} />
          </>
        )}
      </section>

      <Rodape>
        <BtVoltar onClick={aoVoltar} />
        <BtContinuar disabled={!sel} onClick={() => sel && aoContinuar(sel)} />
      </Rodape>
      <FolhaNacao aberta={folha} valor={nacao} onFechar={() => setFolha(false)} onEscolher={setNacao} />
    </div>
  )
}

/* ------------------------------------------------------------------ escolher disciplina */
export function EscolherDisciplina({ passos, titulo, inicial, aoVoltar, aoContinuar }: { passos?: ReactNode; titulo: string; inicial?: DiscId; aoVoltar: () => void; aoContinuar: (d: DiscId) => void }) {
  const [sel, setSel] = useState<DiscId | null>(inicial ?? null)
  return (
    <div className="bt-fluxo">
      {passos}
      <section className="bt-painel sq-card">
        <h2 className="bt-painel__tit">{titulo}</h2>
        <div className="bt-discs" role="radiogroup" aria-label="Disciplinas">
          {DISCIPLINAS.map((d, i) => (
            <motion.button
              key={d.id}
              type="button"
              role="radio"
              aria-checked={sel === d.id}
              className={cx('bt-disc', sel === d.id && 'bt-disc--sel')}
              style={{ '--c': d.cor } as CSSProperties}
              onClick={() => setSel(d.id)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Hex disc={d.id} t={72} />
              <span>{d.nome}</span>
            </motion.button>
          ))}
        </div>
      </section>
      <Rodape>
        <BtVoltar onClick={aoVoltar} />
        <BtContinuar disabled={!sel} onClick={() => sel && aoContinuar(sel)} />
      </Rodape>
    </div>
  )
}
