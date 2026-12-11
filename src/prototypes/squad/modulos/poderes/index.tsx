// Poderes: página dos poderes (o que fazem, quantos você tem, como ganhar, histórico),
// área de treino com uma questão de exemplo (todos os estados do Figma) e resultado com "Poderes utilizados".
import { motion } from 'framer-motion'
import { ArrowRight, Gem, Info, Sparkles, Swords, Trophy, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Arte, Botao, Cabecalho, Selo, Vazio, cx } from '../../nucleo/ui'
import { PODER, PODERES, QTD_INICIAL, USOS_EXEMPLO, qtdPoderes, type PoderId, type UsoPoder } from './dados'
import { Resultado } from './resultado'
import { AreaTreino } from './treino'
import './poderes.css'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'inicio', rot: 'Seus poderes (visão geral)' },
  { id: 'vazio', rot: 'Seus poderes: sem nenhum poder' },
  { id: 'treino', rot: 'Área de treino: questão (default)' },
  { id: 'escolher', rot: 'Escolha um poder (nenhum selecionado)' },
  { id: 'selecionado-luz', rot: 'Poder selecionado: Luz Cósmica' },
  { id: 'selecionado-missao', rot: 'Poder selecionado: Missão Arriscada' },
  { id: 'selecionado-cartas', rot: 'Poder selecionado: Cartas da Verdade' },
  { id: 'ativado-luz', rot: 'Modal: Luz Cósmica ativada!' },
  { id: 'ativado-missao', rot: 'Modal: Missão Arriscada ativada!' },
  { id: 'ativado-cartas', rot: 'Modal: Cartas da Verdade ativada!' },
  { id: 'ativo-luz', rot: 'Questão com Luz Cósmica ativa' },
  { id: 'ativo-missao', rot: 'Questão com Missão Arriscada ativa' },
  { id: 'ativo-cartas', rot: 'Questão com Cartas da Verdade ativa (2 eliminadas)' },
  { id: 'salvo-luz', rot: 'Modal: Você foi salvo pela Luz Cósmica!' },
  { id: 'ultimo', rot: 'Aviso: resta apenas 1 poder' },
  { id: 'sem-poderes', rot: 'Sem poderes (botão cinza)' },
  { id: 'esgotados', rot: 'Modal: Seus poderes acabaram!' },
  { id: 'lista', rot: 'Progresso da avaliação (lista com poder usado)' },
  { id: 'resultado', rot: 'Resultado: poderes utilizados' },
]

const TELAS_TREINO = new Set(TELAS.map((t) => t.id).filter((t) => !['inicio', 'vazio', 'resultado'].includes(t)))

export default function Poderes() {
  const { c, set, rota } = useSquad()
  const t = rota.tela ?? 'inicio'
  const feito = useRef(false)
  // a conta começa sem poderes registrados: inicializa 2 de cada uma vez (ou zera no atalho "vazio")
  useEffect(() => {
    if (feito.current) return
    feito.current = true
    if (t === 'vazio') set((x) => PODERES.forEach((p) => (x.poderes[p.id] = 0)))
    else if (!c.poderes || Object.keys(c.poderes).length === 0) set((x) => PODERES.forEach((p) => (x.poderes[p.id] = QTD_INICIAL)))
  }, [c.poderes, set, t])

  if (TELAS_TREINO.has(t)) return <AreaTreino key={String(rota.p?.k ?? '')} demo={t} />
  if (t === 'resultado') return <Resultado />
  return <PaginaPoderes />
}

/* ------------------------------------------------------------ página dos poderes */
function PaginaPoderes() {
  const { c, ir, tela, aviso } = useSquad()
  const [m] = useModulo<{ usos: UsoPoder[] }>('poderes', { usos: USOS_EXEMPLO })
  const qtd = qtdPoderes(c)
  const total = PODERES.reduce((s, p) => s + qtd[p.id], 0)
  const [filtro, setFiltro] = useState<PoderId | 'todos'>('todos')
  const usos = m.usos.filter((u) => filtro === 'todos' || u.poder === filtro)

  return (
    <div className="sq-pagina pd">
      <Cabecalho titulo="Poderes" sub="Habilidades especiais para usar durante as questões. Use com sabedoria!" trilha={[{ rot: 'Início', ir: () => ir('home') }, { rot: 'Poderes' }]} />

      {/* resumo */}
      <motion.section className={cx('pd-hero', total === 0 && 'pd-hero--vazio')} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Arte n={total === 0 ? 'poderes/raio-esgotado' : 'poderes/raio-escolha-poder'} className="pd-hero__arte" />
        <div className="pd-hero__txt">
          {total === 0 ? (
            <>
              <h2>Seus poderes acabaram!</h2>
              <p>Você já usou todos os poderes disponíveis. Troque pontos na Lojinha ou vença batalhas para conseguir mais.</p>
            </>
          ) : (
            <>
              <h2>
                Você tem <b>{total}</b> {total === 1 ? 'poder' : 'poderes'}
              </h2>
              <p>Ative um poder durante a questão, antes de responder. É um poder por questão!</p>
            </>
          )}
          <div className="pd-hero__acoes">
            <Botao ic={<Zap />} onClick={() => tela('treino')}>
              Treinar com poderes
            </Botao>
            {total === 0 && (
              <Botao v="contorno" ic={<Gem />} onClick={() => ir('lojinha')}>
                Ir para a Lojinha
              </Botao>
            )}
          </div>
        </div>
      </motion.section>

      {/* os três poderes */}
      <h2 className="pd-titulo">Os poderes</h2>
      <div className="pd-cartoes">
        {PODERES.map((p, i) => (
          <motion.article
            key={p.id}
            className="pd-poder"
            style={{ ['--pc' as string]: p.cor, ['--pf' as string]: p.corFundo }}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i }}
          >
            <div className="pd-poder__topo">
              <Arte n={p.arte} className="pd-poder__arte" />
              <span className={cx('pd-poder__qtd', qtd[p.id] === 0 && 'pd-poder__qtd--zero')} aria-label={`Você tem ${qtd[p.id]}`}>
                ×{qtd[p.id]}
              </span>
            </div>
            <h3>{p.nome}</h3>
            <p className="pd-poder__desc">{p.descricao}</p>
            <ol className="pd-poder__regras">
              {p.regras.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ol>
            <p className="pd-poder__dica">
              <Info size={16} /> {p.dica}
            </p>
          </motion.article>
        ))}
      </div>

      {/* onde usar + como ganhar */}
      <div className="pd-duas">
        <section className="sq-card pd-bloco">
          <h2 className="pd-titulo">Onde usar</h2>
          <ul className="pd-lista">
            <li>
              <span className="pd-lista__ic" style={{ background: 'var(--azul-claro)', color: 'var(--azul)' }}>
                <Sparkles size={20} />
              </span>
              <span>
                <b>Prova Genial</b>
                <small>Quando o professor libera os poderes na avaliação. Aparece o botão “Usar poder” na questão.</small>
              </span>
              <Botao v="fantasma" t="p" onClick={() => ir('escolas')} icFim={<ArrowRight />}>
                Ver provas
              </Botao>
            </li>
            <li>
              <span className="pd-lista__ic" style={{ background: 'var(--vermelho-claro)', color: 'var(--vermelho)' }}>
                <Swords size={20} />
              </span>
              <span>
                <b>Batalhas</b>
                <small>Nas batalhas VS e Solo, um poder pode virar o jogo na rodada decisiva.</small>
              </span>
              <Botao v="fantasma" t="p" onClick={() => ir('batalhas')} icFim={<ArrowRight />}>
                Batalhar
              </Botao>
            </li>
          </ul>
        </section>
        <section className="sq-card pd-bloco">
          <h2 className="pd-titulo">Como ganhar mais</h2>
          <ul className="pd-lista">
            <li>
              <span className="pd-lista__ic" style={{ background: 'var(--teal-claro)', color: 'var(--teal-2)' }}>
                <Gem size={20} />
              </span>
              <span>
                <b>Lojinha</b>
                <small>Troque seus pontos por pacotes de poderes.</small>
              </span>
              <Botao v="fantasma" t="p" onClick={() => ir('lojinha')} icFim={<ArrowRight />}>
                Abrir
              </Botao>
            </li>
            <li>
              <span className="pd-lista__ic" style={{ background: 'var(--laranja-claro)', color: 'var(--laranja)' }}>
                <Swords size={20} />
              </span>
              <span>
                <b>Vencer batalhas</b>
                <small>Cada vitória pode render um poder surpresa.</small>
              </span>
              <Botao v="fantasma" t="p" onClick={() => ir('batalhas')} icFim={<ArrowRight />}>
                Batalhas
              </Botao>
            </li>
            <li>
              <span className="pd-lista__ic" style={{ background: 'var(--amarelo-claro)', color: 'var(--amarelo-2)' }}>
                <Trophy size={20} />
              </span>
              <span>
                <b>Baús da Galáxia</b>
                <small>Ao subir de elo, o baú pode trazer poderes.</small>
              </span>
              <Botao v="fantasma" t="p" onClick={() => ir('galaxia')} icFim={<ArrowRight />}>
                Ver
              </Botao>
            </li>
          </ul>
        </section>
      </div>

      {/* histórico */}
      <section className="sq-card pd-bloco">
        <div className="pd-hist__cab">
          <h2 className="pd-titulo">Histórico de uso</h2>
          <div className="pd-filtros" role="group" aria-label="Filtrar por poder">
            <button type="button" aria-pressed={filtro === 'todos'} onClick={() => setFiltro('todos')}>
              Todos
            </button>
            {PODERES.map((p) => (
              <button key={p.id} type="button" aria-pressed={filtro === p.id} onClick={() => setFiltro(p.id)}>
                <Arte n={p.mini} /> {p.nome}
              </button>
            ))}
          </div>
        </div>
        {usos.length === 0 ? (
          <Vazio arte="poderes/raio-escolha-poder" titulo="Nenhum uso por aqui ainda" texto="Quando você usar este poder numa questão, ele aparece aqui.">
            <Botao v="contorno" t="p" onClick={() => tela('treino')}>
              Testar na área de treino
            </Botao>
          </Vazio>
        ) : (
          <ul className="pd-hist">
            {usos.map((u) => (
              <li key={u.id}>
                <span className="pd-hist__ic" style={{ background: PODER[u.poder].corClara }}>
                  <Arte n={PODER[u.poder].mini} />
                </span>
                <span className="pd-hist__txt">
                  <b>{PODER[u.poder].nome}</b>
                  <small>
                    {u.onde} · {u.questao}
                  </small>
                </span>
                <span className="pd-hist__fim">
                  {u.resultado === 'acertou' && <Selo cor="verde">Acertou{u.pontos ? ` · +${u.pontos} pts` : ''}</Selo>}
                  {u.resultado === 'errou' && <Selo cor="vermelho">Errou{u.pontos ? ` · ${u.pontos} pts` : ''}</Selo>}
                  {u.resultado === 'salvo' && <Selo cor="amarelo">Salvo pela luz</Selo>}
                  <small>{u.quando}</small>
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="pd-nota">
          <button type="button" className="sq-link" onClick={() => ir('poderes', 'resultado')}>
            Ver um resultado de Prova Genial com poderes utilizados
          </button>
          <span> · </span>
          <button type="button" className="sq-link" onClick={() => aviso('info', 'Um poder por questão', 'Depois de ativado, o poder vale só para aquela questão. Escolha bem o momento!')}>
            Regras gerais
          </button>
        </p>
      </section>
    </div>
  )
}
