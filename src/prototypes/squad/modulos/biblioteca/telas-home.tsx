// Biblioteca · Home (disciplinas, banner com contador, Continue estudando), busca global e modal de ano escolar.
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight, CircleX, Info, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useSquad } from '../../nucleo/estado'
import { Arte, Barra, Contador, cx } from '../../nucleo/ui'
import { anoDe, CardAssunto, CardTopico, Hexagono, progDisciplina, SemResultados, useBib, useNav } from './comum'
import { acharTopico, ANOS, DISC, DISCIPLINAS, feitosDoTopico, norm, TODOS_ASSUNTOS, unidadesDe, type DiscId, type EstadoBib } from './dados'

/** tópicos em andamento, mais recentes primeiro */
export function emAndamento(m: EstadoBib, filtro?: (disc: DiscId, ano: number) => boolean) {
  return Object.entries(m.topicos)
    .map(([id, p]) => ({ id, p, l: acharTopico(id) }))
    .filter((x) => x.l && feitosDoTopico(x.p) > 0 && feitosDoTopico(x.p) < (x.l.topico.secoes?.length ?? 6) + 1 && (!filtro || filtro(x.l.disc.id, x.l.ano)))
    .sort((a, b) => b.p.quando - a.p.quando)
    .map((x) => x.l!)
}

export function totalExplorados(m: EstadoBib) {
  return Object.values(m.topicos).reduce((s, p) => s + feitosDoTopico(p), 0)
}

export function Home({ p }: { p: Record<string, unknown> }) {
  const { c } = useSquad()
  const [m] = useBib()
  const nav = useNav()
  const [q, setQ] = useState(typeof p.q === 'string' ? p.q : '')
  const [anoDisc, setAnoDisc] = useState<DiscId | null>((p.anoDe as DiscId) ?? null)
  const [dica, setDica] = useState(false)
  const busca = norm(q)
  const explorados = totalExplorados(m)
  const andamento = emAndamento(m)

  const resultados = useMemo(() => {
    if (!busca) return []
    return TODOS_ASSUNTOS.filter(
      (l) => norm(l.assunto.titulo).includes(busca) || norm(l.disc.nome).includes(busca) || norm(l.unidade.nome).includes(busca) || l.assunto.topicos.some((t) => norm(t.titulo).includes(busca)),
    ).sort((a, b) => b.assunto.topicos.length - a.assunto.topicos.length || a.ano - b.ano)
  }, [busca])

  const anoUsuario = anoDe(parseInt(c.usuario.ano, 10))

  return (
    <div className="sq-pagina bib">
      <div className="bib-titulo">
        <h1>Biblioteca</h1>
        <span className="bib-info">
          <button type="button" aria-label="Sobre a Biblioteca" onClick={() => setDica((v) => !v)} onBlur={() => setDica(false)}>
            <Info />
          </button>
          <AnimatePresence>
            {dica && (
              <motion.span className="bib-info__balao" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="tooltip">
                Um lugar pra explorar os assuntos que você quiser aprender, no seu ritmo!
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </div>

      <label className={cx('bib-busca', busca && 'bib-busca--ativa')}>
        <Search />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar matéria ou assunto..." aria-label="Buscar matéria ou assunto" />
        {q && (
          <button type="button" aria-label="Limpar busca" className="bib-busca__limpar" onClick={() => setQ('')}>
            <CircleX />
          </button>
        )}
      </label>

      {busca ? (
        <section>
          <p className="bib-contagem">
            <b>{resultados.length}</b> {resultados.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}
          </p>
          {resultados.length === 0 ? (
            <SemResultados titulo="Não achamos nada por aqui!" />
          ) : (
            <div className="bib-grade4">
              {resultados.map((l, i) => (
                <CardAssunto key={`${l.disc.id}-${l.ano}-${l.assunto.id}`} i={i} d={l.disc} a={l.assunto} sub={`${l.ano}º ano · ${l.unidade.nome}`} onClick={() => nav.assunto(l.disc.id, l.ano, l.assunto.id)} />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <Banner explorados={explorados} />

          {andamento.length > 0 && (
            <section className="bib-secao">
              <h2 className="bib-h2">Continue estudando</h2>
              <div className="bib-faixa-rola">
                {andamento.map((l, i) => (
                  <CardTopico key={l.topico!.id} i={i} d={l.disc} t={l.topico!} onClick={() => nav.topico(l.topico!.id)} />
                ))}
              </div>
            </section>
          )}

          <section className="bib-secao">
            <h2 className="bib-h2">Disciplinas</h2>
            <div className="bib-discs">
              {DISCIPLINAS.map((d, i) => {
                const pr = progDisciplina(m, d.id)
                return (
                  <motion.button
                    type="button"
                    key={d.id}
                    className="bib-disc"
                    onClick={() => setAnoDisc(d.id)}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <span className="bib-disc__ic">
                      <Arte n={`biblioteca/hex-${d.id}`} />
                    </span>
                    <span className="bib-disc__txt">
                      <b>{d.nome}</b>
                      <Barra valor={pr.feitos} max={Math.max(1, pr.total)} cor={d.cor} />
                    </span>
                    <ChevronRight className="bib-disc__seta" />
                  </motion.button>
                )
              })}
            </div>
          </section>
        </>
      )}

      <FolhaAno disc={anoDisc} anoUsuario={anoUsuario} onFechar={() => setAnoDisc(null)} onEscolher={(ano) => anoDisc && nav.disciplina(anoDisc, ano)} />
    </div>
  )
}

function Banner({ explorados }: { explorados: number }) {
  return (
    <motion.section className="bib-banner" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
      <Arte n="biblioteca/banner-fundo-espaco" className="bib-banner__fundo" />
      <Arte n="biblioteca/estante-livros" className="bib-banner__estante" />
      <div className="bib-banner__painel">
        <span className="bib-banner__rot">
          <Arte n="biblioteca/icone-trofeu" /> Sua jornada de conhecimento
        </span>
        <hr />
        {explorados > 0 ? (
          <p className="bib-banner__num">
            Você já explorou
            <b>
              <Contador valor={explorados} />
            </b>
            {explorados === 1 ? 'conteúdo!' : 'conteúdos!'}
          </p>
        ) : (
          <p className="bib-banner__frase">Comece a explorar e descubra coisas incríveis!</p>
        )}
      </div>
    </motion.section>
  )
}

/** bottom sheet "Escolha um ano escolar" */
export function FolhaAno({ disc, anoUsuario, onFechar, onEscolher }: { disc: DiscId | null; anoUsuario: number; onFechar: () => void; onEscolher: (ano: number) => void }) {
  // o destino do portal só existe depois da montagem (atalho que abre a folha direto)
  const [raiz, setRaiz] = useState<HTMLElement | null>(null)
  useEffect(() => setRaiz((document.querySelector('.sq') as HTMLElement | null) ?? document.body), [])
  const d = disc ? DISC[disc] : null
  const primeiro = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!disc) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    const t = window.setTimeout(() => primeiro.current?.focus(), 250)
    return () => {
      window.removeEventListener('keydown', k)
      window.clearTimeout(t)
    }
  }, [disc, onFechar])
  if (!raiz) return null
  return createPortal(
    <AnimatePresence>
      {d && (
        <motion.div className="bib-folha-veu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
          <motion.div
            className="bib-folha"
            role="dialog"
            aria-modal="true"
            aria-label="Escolha um ano escolar"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <button type="button" className="bib-folha__fechar" onClick={onFechar}>
              Fechar <X />
            </button>
            <h2>Escolha um ano escolar</h2>
            <p>Veja os tópicos disponíveis pra treinar em cada ano.</p>
            <div className="bib-anos">
              {ANOS.map((ano, i) => {
                const n = unidadesDe(d.id, ano).reduce((s, u) => s + u.assuntos.length, 0)
                const prontos = unidadesDe(d.id, ano).reduce((s, u) => s + u.assuntos.filter((a) => a.topicos.length).length, 0)
                return (
                  <motion.button
                    ref={ano === anoUsuario ? primeiro : undefined}
                    type="button"
                    key={ano}
                    className={cx('bib-ano', ano === anoUsuario && 'bib-ano--seu')}
                    style={{ '--cor': d.cor } as CSSProperties}
                    onClick={() => onEscolher(ano)}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 + i * 0.05 }}
                  >
                    {ano === anoUsuario && <span className="bib-ano__seu">Seu ano</span>}
                    <Hexagono cor={d.cor} tam={92}>
                      <span className="bib-ano__num">{ano}º</span>
                    </Hexagono>
                    <span className="bib-ano__leg">{n === 0 ? 'Em breve' : prontos > 0 ? `${n} assuntos · ${prontos} pronto${prontos > 1 ? 's' : ''}` : `${n} assuntos · em breve`}</span>
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    raiz,
  )
}
