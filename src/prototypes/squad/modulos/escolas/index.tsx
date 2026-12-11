// Escolas · "Minhas atividades e avaliações": hub de tudo que a escola enviou (fonte: c.atividades).
// Abas Todas / Em andamento / Finalizadas, busca, ordenação, filtros, paginação e modais de nota liberada.
// Clique no card abre o módulo do tipo (Tarefas, Raio-X, Prova Genial, Redação, Projetos, Campeonato, Desafio, Lição).
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight, Clock, ListFilter, Search, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { TIPOS_ATIVIDADE, type Atividade } from '../../nucleo/dados'
import { useModulo, useSquad } from '../../nucleo/estado'
import { arte, cx } from '../../nucleo/ui'
import { ModalArte, Pilula, primeiraVez, usePreparo } from './comum'
import {
  ESCOLAS_INICIAL,
  TURMA_PADRAO,
  UI_PADRAO,
  chaveOrdem,
  corDoTipo,
  destino,
  extra,
  finalizada,
  rotuloTipo,
  simples,
  situacao,
  type Aba,
  type EstadoEscolas,
  type Ui,
} from './dados'
import './escolas.css'

type Menu = null | 'tooltip' | 'ordem' | 'disc' | 'tipo' | 'status'
type Atalho = { rot: string; ui?: Partial<Ui>; abrir?: Menu; modal?: 'nota' | 'notas'; vazio?: boolean }

const ATALHOS: Record<string, Atalho> = {
  lista: { rot: 'Em andamento (padrão)' },
  tooltip: { rot: 'Tooltip "Bem-vindo à Escolas"', abrir: 'tooltip' },
  todas: { rot: 'Aba Todas', ui: { aba: 'todas' } },
  finalizadas: { rot: 'Aba Finalizadas', ui: { aba: 'finalizadas' } },
  'pagina-2': { rot: 'Em andamento · página 2', ui: { pagina: 2 } },
  vazio: { rot: 'Estado vazio inicial', vazio: true },
  busca: { rot: 'Busca com resultado', ui: { busca: 'Ecossistemas e biodiversidade' } },
  'busca-finalizadas': { rot: 'Finalizadas · busca "brasileiro"', ui: { aba: 'finalizadas', busca: 'brasileiro' } },
  'sem-resultado': { rot: 'Busca + filtro sem resultado', ui: { busca: 'arquitetura', disc: ['Matemática'], filtros: true } },
  ordenacao: { rot: 'Ordenação aberta', abrir: 'ordem' },
  filtros: { rot: 'Filtros · Disciplina aberto', ui: { filtros: true }, abrir: 'disc' },
  'filtro-disciplina': { rot: 'Filtro de disciplina aplicado', ui: { filtros: true, disc: ['Ciências da Natureza'] } },
  'filtro-tipo': { rot: 'Filtros · Tipo de atividade aberto', ui: { filtros: true, tipos: ['Prova Genial'] }, abrir: 'tipo' },
  'finalizadas-status': { rot: 'Finalizadas · filtro Status aberto', ui: { aba: 'finalizadas', filtros: true, status: ['Nota liberada', 'Aguardando liberação da nota'] }, abrir: 'status' },
  'modal-nota': { rot: 'Modal "Nota liberada" (1 prova)', modal: 'nota' },
  'modal-notas': { rot: 'Modal "Notas liberadas" (2+ provas)', modal: 'notas' },
}

export const TELAS: { id: string; rot: string }[] = Object.entries(ATALHOS).map(([id, a]) => ({ id, rot: a.rot }))

const POR_PAGINA = 5

/** números da paginação (até 7 posições; primeira e última sempre visíveis) */
export function paginas(total: number, atual: number): (number | '…')[] {
  const faixa = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
  if (total <= 7) return faixa(1, total)
  if (atual <= 4) return [...faixa(1, 5), '…', total]
  if (atual >= total - 3) return [1, '…', ...faixa(total - 4, total)]
  return [1, '…', atual - 1, atual, atual + 1, '…', total]
}

export default function Escolas() {
  const pronto = usePreparo()
  if (!pronto) return null
  return <Lista />
}

function Lista() {
  const { c, rota, ir, aviso } = useSquad()
  const [m, setM] = useModulo<EstadoEscolas>('escolas', ESCOLAS_INICIAL)
  const at = rota.p ? null : ATALHOS[rota.tela ?? ''] ?? null
  const p = (rota.p ?? {}) as { aba?: Aba; destaque?: string }
  const [menu, setMenu] = useState<Menu>(at?.abrir ?? null)
  const [destaque, setDestaque] = useState<string | null>(null)
  const [modal, setModal] = useState<null | { ids: string[] }>(null)
  const abasRef = useRef<HTMLDivElement>(null)
  const buscaRef = useRef<HTMLInputElement>(null)
  const ui = m.ui ?? UI_PADRAO
  const muda = (f: (u: Ui) => void) => setM((v) => f((v.ui ??= { ...UI_PADRAO })))

  /* parâmetros da rota: aplicados uma vez por navegação */
  useLayoutEffect(() => {
    if (!primeiraVez(rota)) return
    const alvo = p.destaque ? c.atividades.find((a) => a.id === p.destaque) : undefined
    setM((v) => {
      v.ui = { ...UI_PADRAO, ...(at?.ui ?? {}) }
      if (p.aba) v.ui.aba = p.aba
      if (alvo) v.ui.aba = finalizada(alvo) ? 'finalizadas' : 'andamento'
    })
    if (alvo) setDestaque(alvo.id)
    // notas de Prova Genial liberadas desde a última visita
    const comNota = c.atividades.filter((a) => a.tipo === 'prova-genial' && a.status === 'concluida' && a.nota !== undefined)
    if (at?.modal === 'nota') setModal({ ids: [comNota[0]?.id ?? 'f8'] })
    else if (at?.modal === 'notas') setModal({ ids: comNota.slice(0, 2).map((a) => a.id) })
    else if (!at && !alvo) {
      const novas = comNota.filter((a) => !m.notasVistas.includes(a.id)).map((a) => a.id)
      if (novas.length) setModal({ ids: novas })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rota])

  /* fecha menus ao clicar fora */
  useEffect(() => {
    if (!menu) return
    const f = (e: MouseEvent) => !(e.target as HTMLElement).closest('.es-ancora') && setMenu(null)
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(null)
    document.addEventListener('mousedown', f)
    window.addEventListener('keydown', k)
    return () => {
      document.removeEventListener('mousedown', f)
      window.removeEventListener('keydown', k)
    }
  }, [menu])

  /* destaque some depois de alguns segundos */
  useEffect(() => {
    if (!destaque) return
    const t = window.setTimeout(() => setDestaque(null), 3200)
    return () => window.clearTimeout(t)
  }, [destaque])

  const todas = useMemo(() => (at?.vazio ? [] : c.atividades), [at, c.atividades])
  const andamento = todas.filter((a) => !finalizada(a))
  const fin = todas.filter(finalizada)
  const concluidas = todas.filter((a) => a.status === 'concluida').length
  const daAba = ui.aba === 'todas' ? todas : ui.aba === 'andamento' ? andamento : fin

  const opcoes = useMemo(
    () => ({
      disc: [...new Set(todas.map((a) => a.disciplina))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
      tipo: [...new Set(todas.map((a) => rotuloTipo(a.tipo)))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
      status: [...new Set(fin.flatMap((a) => situacao(a).status))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    }),
    [todas, fin],
  )
  const usaStatus = ui.aba !== 'andamento'
  const filtrada = useMemo(() => {
    const q = simples(ui.busca)
    return daAba
      .filter((a) => !q || simples(a.titulo).includes(q))
      .filter((a) => !ui.disc.length || ui.disc.includes(a.disciplina))
      .filter((a) => !ui.tipos.length || ui.tipos.includes(rotuloTipo(a.tipo)))
      .filter((a) => !usaStatus || !ui.status.length || situacao(a).status.some((s) => ui.status.includes(s)))
      .sort((a, b) => (ui.ordem === 'proxima' ? chaveOrdem(a) - chaveOrdem(b) : chaveOrdem(b) - chaveOrdem(a)))
  }, [daAba, ui, usaStatus])

  const totalPag = Math.max(1, Math.ceil(filtrada.length / POR_PAGINA))
  const pagina = Math.min(ui.pagina, totalPag)
  const visiveis = filtrada.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)
  const nFiltros = ui.disc.length + ui.tipos.length + (usaStatus ? ui.status.length : 0)
  const ativo = !!ui.busca.trim() || nFiltros > 0

  /* página do card destacado */
  useEffect(() => {
    if (!destaque) return
    const k = filtrada.findIndex((a) => a.id === destaque)
    if (k >= 0 && Math.floor(k / POR_PAGINA) + 1 !== ui.pagina) muda((u) => (u.pagina = Math.floor(k / POR_PAGINA) + 1))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destaque])

  const irPagina = (n: number) => {
    muda((u) => (u.pagina = n))
    requestAnimationFrame(() => abasRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  const trocarAba = (a: Aba) => {
    setMenu(null)
    muda((u) => {
      u.aba = a
      u.pagina = 1
      if (a === 'andamento') u.status = []
    })
  }
  const limpar = () =>
    muda((u) => {
      u.busca = ''
      u.disc = []
      u.tipos = []
      u.status = []
      u.pagina = 1
    })

  const abrir = (a: Atividade) => {
    const s = situacao(a)
    if (s.bloqueada) return aviso('aviso', 'Atividade bloqueada pelo professor', 'Ela vai abrir assim que seu professor liberar.')
    const d = destino(a)
    ir(d.mod, d.tela, d.p)
  }

  const fecharModal = () => {
    if (modal) setM((v) => (v.notasVistas = [...new Set([...v.notasVistas, ...modal.ids])]))
    setModal(null)
  }

  return (
    <div className="sq-pagina es">
      {/* ---------------- banner ---------------- */}
      <section className="es-banner" style={{ backgroundImage: `url(${arte('escolas/banner-fundo-laboratorio')})` }}>
        <motion.img className="es-banner__prof" src={arte('escolas/professores-banner')} alt="Professores da Jovens Gênios" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} />
        <motion.div className="es-vidro" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h1 className="es-vidro__tit">
            Bem-vindo à Escolas
            <span className="es-ancora es-dica">
              <button
                type="button"
                className="es-dica__bt"
                aria-label="Sobre a Escolas"
                aria-expanded={menu === 'tooltip'}
                onClick={() => setMenu('tooltip')}
                onMouseEnter={() => setMenu('tooltip')}
                onMouseLeave={() => setMenu((x) => (x === 'tooltip' && !at?.abrir ? null : x))}
                onFocus={() => setMenu('tooltip')}
                onBlur={() => setMenu((x) => (x === 'tooltip' ? null : x))}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v5M12 16.5h.01" />
                </svg>
              </button>
              <AnimatePresence>
                {menu === 'tooltip' && (
                  <motion.span className="es-dica__balao" role="tooltip" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
                    Tudo o que você precisa para aprender está aqui. Explore atividades, avaliações e outros conteúdos da sua escola.
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </h1>
          <hr />
          <p>Aqui você encontra tudo o que seus professores prepararam para você.</p>
        </motion.div>
      </section>

      {/* ---------------- contador ---------------- */}
      <section className="es-contador" aria-live="polite">
        <img src={arte('treinos/trofeu-estrela')} alt="" />
        {concluidas > 0 ? (
          <>
            <b>Você finalizou</b>
            <span className="es-placas" aria-label={`${concluidas}`}>
              {String(concluidas)
                .padStart(2, '0')
                .split('')
                .map((d, i) => (
                  <motion.i key={`${i}-${d}`} initial={{ rotateX: -90 }} animate={{ rotateX: 0 }} transition={{ delay: i * 0.08 }}>
                    {d}
                  </motion.i>
                ))}
            </span>
            <b>atividades e avaliações!</b>
          </>
        ) : (
          <b>Você ainda não finalizou atividades e avaliações!</b>
        )}
      </section>

      {/* ---------------- lista ---------------- */}
      <h2 className="es-tit">Minhas atividades e avaliações</h2>
      <div className="es-abas" role="tablist" ref={abasRef}>
        {(
          [
            ['todas', 'Todas', todas.length],
            ['andamento', 'Em andamento', andamento.length],
            ['finalizadas', 'Finalizadas', fin.length],
          ] as [Aba, string, number][]
        ).map(([id, rot, n]) => (
          <button key={id} type="button" role="tab" aria-selected={ui.aba === id} className={cx('es-aba', ui.aba === id && 'es-aba--on')} onClick={() => trocarAba(id)}>
            {rot}
            {n > 0 && ` (${n})`}
          </button>
        ))}
      </div>

      <div className="es-ferr">
        <label className={cx('es-busca', ui.busca && 'es-busca--on')}>
          <Search />
          <input
            ref={buscaRef}
            value={ui.busca}
            onChange={(e) =>
              muda((u) => {
                u.busca = e.target.value
                u.pagina = 1
              })
            }
            placeholder="Buscar nome"
            aria-label="Buscar atividade pelo nome"
          />
          {ui.busca && (
            <button
              type="button"
              className="es-busca__limpa"
              aria-label="Limpar busca"
              onClick={() => {
                muda((u) => (u.busca = ''))
                buscaRef.current?.focus()
              }}
            >
              <X />
            </button>
          )}
        </label>
        <div className="es-ancora es-ordem">
          <button type="button" className={cx('es-select', menu === 'ordem' && 'es-select--on')} aria-haspopup="listbox" aria-expanded={menu === 'ordem'} onClick={() => setMenu(menu === 'ordem' ? null : 'ordem')}>
            <span>{ui.ordem === 'proxima' ? 'Entrega mais próxima' : 'Entrega mais distante'}</span>
            <ChevronDown />
          </button>
          <Painel aberto={menu === 'ordem'} largo>
            {(
              [
                ['proxima', 'Entrega mais próxima'],
                ['distante', 'Entrega mais distante'],
              ] as const
            ).map(([id, rot]) => (
              <button
                key={id}
                type="button"
                role="option"
                aria-selected={ui.ordem === id}
                className="es-opcao"
                onClick={() => {
                  muda((u) => {
                    u.ordem = id
                    u.pagina = 1
                  })
                  setMenu(null)
                }}
              >
                {rot}
                {ui.ordem === id && (
                  <i className="es-opcao__ok">
                    <Check />
                  </i>
                )}
              </button>
            ))}
          </Painel>
        </div>
        <button type="button" className={cx('es-select es-filtros-bt', ui.filtros && 'es-select--on')} aria-expanded={ui.filtros} onClick={() => muda((u) => (u.filtros = !u.filtros))}>
          <span>Filtros{nFiltros > 0 && ` (${nFiltros})`}</span>
          <ListFilter />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {ui.filtros && (
          <motion.div className="es-filtros" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <div className="es-filtros__linha">
              {usaStatus && (
                <Filtro
                  rot="Status"
                  id="status"
                  menu={menu}
                  setMenu={setMenu}
                  opcoes={opcoes.status}
                  sel={ui.status}
                  onSel={(v) =>
                    muda((u) => {
                      u.status = v
                      u.pagina = 1
                    })
                  }
                />
              )}
              <Filtro
                rot="Disciplina"
                id="disc"
                busca="Buscar disciplina"
                menu={menu}
                setMenu={setMenu}
                opcoes={opcoes.disc}
                sel={ui.disc}
                onSel={(v) =>
                  muda((u) => {
                    u.disc = v
                    u.pagina = 1
                  })
                }
              />
              <Filtro
                rot="Tipo de atividade"
                id="tipo"
                busca="Buscar tipo de atividade"
                menu={menu}
                setMenu={setMenu}
                opcoes={opcoes.tipo}
                sel={ui.tipos}
                onSel={(v) =>
                  muda((u) => {
                    u.tipos = v
                    u.pagina = 1
                  })
                }
              />
              {ativo && (
                <button type="button" className="es-limpar" onClick={limpar}>
                  Limpar filtros <X />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {ativo && (
        <p className="es-mostrando">
          Mostrando <b>{filtrada.length}</b> {filtrada.length === 1 ? 'resultado' : 'resultados'}
        </p>
      )}

      {todas.length === 0 ? (
        <div className="es-vazio">
          <img src={arte('home/vazio-atividades')} alt="" />
          <b>Você ainda não tem atividades ou avaliações.</b>
          <p>Quando seus professores enviarem novidades, elas aparecerão aqui.</p>
        </div>
      ) : filtrada.length === 0 ? (
        <div className="es-vazio">
          <img src={arte(ativo ? 'treinos/lupa-busca-vazia' : 'home/vazio-atividades')} alt="" />
          <b>{ativo ? 'Nenhuma atividade encontrada' : ui.aba === 'finalizadas' ? 'Nenhuma atividade finalizada ainda' : 'Tudo em dia por aqui!'}</b>
          <p>{ativo ? 'Tente outro nome ou limpe os filtros para ver mais resultados.' : 'Quando seus professores enviarem novidades, elas aparecerão aqui.'}</p>
        </div>
      ) : (
        <ul className="es-lista">
          {visiveis.map((a, k) => (
            <motion.li key={a.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * 0.03 }}>
              <CardAtividade a={a} destaque={destaque === a.id} onClick={() => abrir(a)} />
            </motion.li>
          ))}
        </ul>
      )}

      {totalPag > 1 && (
        <nav className="es-pag" aria-label="Paginação">
          <button type="button" className="es-pag__seta" disabled={pagina === 1} onClick={() => irPagina(pagina - 1)} aria-label="Página anterior">
            <ArrowLeft /> <span>Anterior</span>
          </button>
          {paginas(totalPag, pagina).map((n, i) =>
            n === '…' ? (
              <span key={`r${i}`} className="es-pag__n es-pag__n--ret" aria-hidden>
                …
              </span>
            ) : (
              <button key={n} type="button" className={cx('es-pag__n', n === pagina && 'es-pag__n--on', n > 99 && 'es-pag__n--largo')} aria-current={n === pagina ? 'page' : undefined} onClick={() => irPagina(n)}>
                {n}
              </button>
            ),
          )}
          <button type="button" className="es-pag__seta" disabled={pagina === totalPag} onClick={() => irPagina(pagina + 1)} aria-label="Próxima página">
            <span>Próximo</span> <ArrowRight />
          </button>
        </nav>
      )}

      {/* ---------------- modais de nota liberada ---------------- */}
      <ModalArte
        aberto={!!modal}
        onFechar={fecharModal}
        artes={(modal?.ids.length ?? 0) > 1 ? ['prova-genial/lampada-planeta-grande', 'prova-genial/lampada-planeta-grande'] : ['prova-genial/lampada-planeta-grande']}
        selo
        titulo={
          (modal?.ids.length ?? 0) > 1 ? (
            <>
              Suas notas da Prova Genial
              <br />
              estão liberadas!
            </>
          ) : (
            <>
              A nota da sua Prova Genial
              <br />
              está liberada!
            </>
          )
        }
        texto={(modal?.ids.length ?? 0) > 1 ? 'Seus resultados já estão prontos para consulta.' : 'Seu resultado já está pronto para ser consultado.'}
        primario={(modal?.ids.length ?? 0) > 1 ? 'Ver resultados' : 'Ver resultado'}
        aoPrimario={() => {
          const ids = modal?.ids ?? []
          fecharModal()
          if (ids.length === 1) ir('prova-genial', undefined, { id: ids[0] })
          else {
            muda((u) => {
              Object.assign(u, UI_PADRAO, { aba: 'finalizadas', filtros: true, status: ['Nota liberada'] })
            })
            aviso('info', 'Mostrando as provas com nota liberada')
          }
        }}
        link="Fechar"
        aoLink={fecharModal}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ painel suspenso */
function Painel({ aberto, children, largo }: { aberto: boolean; children: ReactNode; largo?: boolean }) {
  return (
    <AnimatePresence>
      {aberto && (
        <motion.div className={cx('es-painel', largo && 'es-painel--largo')} role="listbox" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ------------------------------------------------------------------ filtro (dropdown com checkboxes) */
function Filtro({
  rot,
  id,
  busca,
  menu,
  setMenu,
  opcoes,
  sel,
  onSel,
}: {
  rot: string
  id: Exclude<Menu, null | 'tooltip' | 'ordem'>
  busca?: string
  menu: Menu
  setMenu: (m: Menu) => void
  opcoes: string[]
  sel: string[]
  onSel: (v: string[]) => void
}) {
  const [q, setQ] = useState('')
  const aberto = menu === id
  const lista = opcoes.filter((o) => simples(o).includes(simples(q)))
  return (
    <div className="es-ancora es-filtro">
      <button type="button" className={cx('es-filtro__bt', aberto && 'es-filtro__bt--on', sel.length > 0 && 'es-filtro__bt--sel')} aria-expanded={aberto} onClick={() => setMenu(aberto ? null : id)}>
        <span>
          {rot}
          {sel.length > 0 && ` (${sel.length})`}
        </span>
        <ChevronDown />
      </button>
      <Painel aberto={aberto}>
        {busca && (
          <label className="es-painel__busca">
            <Search />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={busca} aria-label={busca} autoFocus />
          </label>
        )}
        <div className="es-painel__lista">
          {lista.length === 0 && <p className="es-painel__nada">Nada encontrado</p>}
          {lista.map((o) => {
            const on = sel.includes(o)
            return (
              <button key={o} type="button" role="option" aria-selected={on} className="es-opcao" onClick={() => onSel(on ? sel.filter((x) => x !== o) : [...sel, o])}>
                {o}
                <i className={cx('es-check', on && 'es-check--on')}>{on && <Check />}</i>
              </button>
            )
          })}
        </div>
      </Painel>
    </div>
  )
}

/* ------------------------------------------------------------------ card de atividade */
function CardAtividade({ a, onClick, destaque }: { a: Atividade; onClick: () => void; destaque?: boolean }) {
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (destaque) window.setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 250)
  }, [destaque])
  const s = situacao(a)
  const e = extra(a)
  const fim = s.grupo === 'finalizadas'
  return (
    <button ref={ref} type="button" className={cx('es-card', fim && 'es-card--fim', s.bloqueada && 'es-card--bloq', destaque && 'es-card--destaque')} onClick={onClick} aria-label={`${rotuloTipo(a.tipo)}: ${a.titulo}`}>
      <i className="es-card__barra" style={{ background: corDoTipo(a.tipo) }} />
      <span className="es-card__mini">
        <img src={arte(TIPOS_ATIVIDADE[a.tipo].arte)} alt="" />
        {s.selo === 'relogio' && (
          <span className="es-card__selo es-card__selo--relogio" data-dica="Você ainda não terminou">
            <Clock />
          </span>
        )}
        {s.selo === 'ok' && (
          <span className="es-card__selo es-card__selo--ok">
            <Check />
          </span>
        )}
      </span>
      <span className="es-card__info">
        <span className="es-card__tags">
          <b style={{ color: corDoTipo(a.tipo) }}>{TIPOS_ATIVIDADE[a.tipo].rot}</b>
          <i />
          <span>
            {a.disciplina}
            {e.mais ? ` +${e.mais}` : ''}
          </span>
        </span>
        <span className="es-card__tit">{a.titulo}</span>
        <span className="es-card__quem">
          <span>Professor(a): {a.professor}</span>
          <i />
          <span>Turma: {e.turma ?? TURMA_PADRAO}</span>
        </span>
        <span className="es-card__pils">
          {s.pilulas.map((p) => (
            <Pilula key={p.txt} cor={p.cor}>
              {p.txt}
            </Pilula>
          ))}
          {a.nota !== undefined && a.status === 'concluida' && a.tipo !== 'prova-genial' && <Pilula cor="azul">Nota {a.nota.toLocaleString('pt-BR')}</Pilula>}
        </span>
      </span>
      <ChevronRight className="es-card__seta" />
    </button>
  )
}
