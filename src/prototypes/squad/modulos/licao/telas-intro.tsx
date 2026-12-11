// Lição · tela inicial (hero, mensagem do professor, tópicos) e resultado (finalizada / expirada) com a avaliação.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, CircleHelp, Clock, ExternalLink, Star, X, ZoomIn } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSquad } from '../../nucleo/estado'
import { AreaTexto, Barra, Botao, Confete, arte, cx, useConfete } from '../../nucleo/ui'
import { Folha, ModalIlustrado, Visualizador } from '../narrativas/comum'
import { DISCIPLINA, ROTULO_STATUS, expirou, statusTopico, type Topico } from './dados'
import { useLicao } from './estado'

/* ------------------------------------------------------------------ peças */
/** hexágono da disciplina com o glifo */
export function Hex({ t, tam = 40 }: { t: Topico['id']; tam?: number }) {
  const d = DISCIPLINA[t]
  return (
    <span className="lc-hex" style={{ width: tam, height: tam }} aria-hidden>
      <svg viewBox="0 0 40 40">
        <path d="M20 2.5l15 8.6v17.8L20 37.5 5 28.9V11.1z" fill={d.escuro} />
        <path d="M20 2.5l15 8.6v15.6L20 35.3 5 26.7V11.1z" fill={d.cor} />
        <path d="M20 4.5l12.6 7.2" stroke="#fff" strokeOpacity=".35" strokeWidth="1.6" />
      </svg>
      <img src={arte(d.glifo)} alt="" />
    </span>
  )
}

function Hero({ sub, children }: { sub?: string; children?: React.ReactNode }) {
  const { l } = useLicao()
  return (
    <header className="lc-hero">
      <img className="lc-hero__fundo" src={arte('licao/hero-fundo')} alt="" />
      <motion.img className="lc-hero__livro" src={arte('licao/livro-licao')} alt="" initial={{ y: 10, rotate: -6, opacity: 0 }} animate={{ y: [0, -6, 0], rotate: 0, opacity: 1 }} transition={{ y: { duration: 4, repeat: Infinity, ease: 'easeInOut' }, default: { duration: 0.5 } }} />
      <span className="lc-pilula-licao">Lição</span>
      <h1 className="lc-hero__titulo">{l.titulo}</h1>
      {sub && <p className="lc-hero__sub">{sub}</p>}
      {children}
    </header>
  )
}

/** card com a mensagem do professor, foto, disciplinas, datas e link dos tópicos avaliados */
function CardProfessor({ completo, onTopicos, onImagem }: { completo?: boolean; onTopicos: () => void; onImagem: () => void }) {
  const { l } = useLicao()
  const [aberto, setAberto] = useState(!!completo)
  return (
    <section className="lc-prof">
      <div className="lc-prof__topo">
        <div className="lc-prof__msg">
          <p className="lc-prof__nome">
            <span className="lc-prof__av">{l.iniciais}</span>
            Professor(a): {l.professor}
          </p>
          <div className={cx('lc-prof__txt', !aberto && 'lc-prof__txt--curto')}>
            {l.mensagem.split('\n\n').map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {!completo && (
            <button type="button" className="lc-link lc-prof__mais" onClick={() => setAberto((v) => !v)} aria-expanded={aberto}>
              {aberto ? 'Ver menos' : 'Ver mensagem completa'}
            </button>
          )}
        </div>
        <button type="button" className="lc-prof__foto" onClick={onImagem} aria-label="Ver imagem enviada pelo professor">
          <img src={arte(l.foto)} alt="Pirâmides de Gizé" />
          <span className="lc-lupa">
            <ZoomIn />
          </span>
        </button>
      </div>
      <div className="lc-prof__rodape">
        <div className="lc-prof__disc">
          Disciplina(s):
          <span className="lc-prof__hexes">
            {l.topicos.map((t) => (
              <span key={t.id} title={t.disciplina}>
                <Hex t={t.id} tam={30} />
              </span>
            ))}
          </span>
        </div>
        <div className="lc-prof__datas">
          <span>Começa: {l.comeca}</span>
          <span>Termina: {l.termina}</span>
        </div>
      </div>
      <button type="button" className="lc-link lc-prof__topicos" onClick={onTopicos}>
        <ExternalLink /> Mostrar tópicos avaliados
      </button>
    </section>
  )
}

export function FolhaTopicos({ aberta, onFechar }: { aberta: boolean; onFechar: () => void }) {
  const { l } = useLicao()
  return (
    <Folha aberta={aberta} onFechar={onFechar} rotulo="Tópicos avaliados">
      <div className="lc-folha">
        <h2 className="lc-folha__titulo">Tópicos avaliados</h2>
        <p className="lc-folha__sub">Estes são os tópicos que serão avaliados</p>
        {l.topicos.map((t) => (
          <div key={t.id} className="lc-tav">
            <b>
              <Hex t={t.id} tam={24} /> {t.disciplina}
            </b>
            <ul>
              <li>{t.titulo}</li>
            </ul>
          </div>
        ))}
      </div>
    </Folha>
  )
}

/* ================================================================== intro */
export function Intro() {
  const { l, e, ui, irVisao, mudar, sair } = useLicao()
  const [topicos, setTopicos] = useState(!!ui.topicos)
  const [imagem, setImagem] = useState(!!ui.imagem)
  const [modalTopico, setModalTopico] = useState(ui.modal === 'topico')
  const algum = l.topicos.some((t) => statusTopico(e.topicos[t.id]) !== 'no')

  const entrar = (t: Topico) => {
    const est = e.topicos[t.id]
    const item = est.ultimo ?? t.conteudos.find((c) => !est.feitos.includes(c.id))?.id ?? t.conteudos[0].id
    mudar((x) => (x.topicos[t.id].iniciado = true))
    irVisao({ tela: 'conteudo', topico: t.id, item })
  }
  const proximo = l.topicos.find((t) => !e.topicos[t.id].concluido) ?? l.topicos[0]

  return (
    <div className="lc-intro">
      <Hero />
      <CardProfessor onTopicos={() => setTopicos(true)} onImagem={() => setImagem(true)} />
      <h2 className="lc-divtitulo">
        <span>Selecione o tópico que deseja concluir</span>
      </h2>
      <div className="lc-topicos">
        {l.topicos.map((t, i) => {
          const est = e.topicos[t.id]
          const st = statusTopico(est)
          const n = est.concluido ? t.conteudos.length : est.feitos.length
          return (
            <motion.button
              key={t.id}
              type="button"
              className={cx('lc-tcard', `lc-tcard--${st}`)}
              onClick={() => entrar(t)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
            >
              <span className="lc-tcard__ic">
                <Hex t={t.id} tam={44} />
                {st !== 'no' && <span className={cx('lc-tcard__selo', st === 'ok' && 'lc-tcard__selo--ok')}>{st === 'ok' ? <Check strokeWidth={3} /> : <Clock />}</span>}
              </span>
              <span className="lc-tcard__txt">
                <small>{t.disciplina}</small>
                <b>{t.titulo}</b>
                <Barra valor={n} max={t.conteudos.length} />
                <span className="lc-tcard__meta">
                  <span className={cx('lc-status', `lc-status--${st}`)}>{ROTULO_STATUS[st]}</span>
                  <i aria-hidden />
                  Progresso: {n} / {t.conteudos.length} conteúdos
                </span>
              </span>
            </motion.button>
          )
        })}
      </div>
      <footer className="lc-rodape">
        <Botao v="neutro" ic={<ArrowLeft />} onClick={sair}>
          Voltar
        </Botao>
        <Botao icFim={<ArrowRight />} onClick={() => entrar(proximo)}>
          {algum ? 'Continuar' : 'Começar'}
        </Botao>
      </footer>
      <FolhaTopicos aberta={topicos} onFechar={() => setTopicos(false)} />
      <Visualizador src={arte(l.foto)} alt="Pirâmides de Gizé" aberto={imagem} onFechar={() => setImagem(false)} />
      <ModalIlustrado
        aberto={modalTopico}
        onFechar={() => setModalTopico(false)}
        arte="licao/modal-topico-completo"
        titulo="Você completou este tópico!"
        texto="Este tópico foi finalizado, mas ainda existem tópicos em aberto nesta lição!"
        principal="Fechar"
        onPrincipal={() => setModalTopico(false)}
      />
    </div>
  )
}

/* ================================================================== resultado */
export function Resultado() {
  const { l, e, ui, sair } = useLicao()
  const [detalhes, setDetalhes] = useState(!!ui.detalhes)
  const [topicos, setTopicos] = useState(false)
  const [imagem, setImagem] = useState(false)
  const [parabens, setParabens] = useState(ui.modal === 'parabens')
  const [confete, soltar] = useConfete()
  useEffect(() => {
    if (ui.modal === 'parabens') soltar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const finalizada = !!e.finalizadaEm
  const expirada = !finalizada && expirou(l)
  const nada = expirada && l.topicos.every((t) => statusTopico(e.topicos[t.id]) === 'no')
  const fim = l.termina.slice(0, 10)
  const sub = finalizada ? `Finalizado em ${e.finalizadaEm}.` : `Essa lição expirou em ${fim}.`

  return (
    <div className="lc-res">
      <Confete ativo={confete} />
      <Hero sub={sub}>
        <button type="button" className="lc-detbt" onClick={() => setDetalhes(true)}>
          Detalhes da atividade <CircleHelp />
        </button>
      </Hero>
      {nada ? (
        <motion.p className="lc-nada" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          Você não respondeu a esta atividade antes do prazo final.
        </motion.p>
      ) : (
        <div className="lc-linhas">
          {l.topicos.map((t, i) => {
            const est = e.topicos[t.id]
            const n = est.concluido ? t.conteudos.length : est.feitos.length
            const ok = est.concluido
            return (
              <motion.div key={t.id} className="lc-linha" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.08 }}>
                <Hex t={t.id} tam={32} />
                <span className="lc-linha__t" title={t.titulo}>
                  {t.titulo}
                </span>
                <Barra valor={n} max={t.conteudos.length} />
                <span className={cx('lc-linha__ic', ok ? 'lc-ok' : 'lc-erro')} aria-label={ok ? 'Tópico completo' : 'Tópico não concluído'}>
                  {ok ? <Check strokeWidth={3.5} /> : <X strokeWidth={3.5} />}
                </span>
                <span className="lc-linha__n">
                  ({n}/{t.conteudos.length}
                  <br />{' '}
                  conteúdos)
                </span>
              </motion.div>
            )
          })}
        </div>
      )}
      {finalizada && <Avaliacao inicial={ui.estrelas} />}
      <footer className="lc-rodape">
        <span />
        <Botao v="neutro" ic={<ArrowLeft />} onClick={sair}>
          Voltar
        </Botao>
      </footer>

      <Folha aberta={detalhes} onFechar={() => setDetalhes(false)} rotulo="Detalhes da atividade">
        <div className="lc-folha">
          <h2 className="lc-folha__titulo">Detalhes da atividade</h2>
          <p className="lc-folha__sub">{sub}</p>
          <CardProfessor completo onTopicos={() => setTopicos(true)} onImagem={() => setImagem(true)} />
        </div>
      </Folha>
      <FolhaTopicos aberta={topicos} onFechar={() => setTopicos(false)} />
      <Visualizador src={arte(l.foto)} alt="Pirâmides de Gizé" aberto={imagem} onFechar={() => setImagem(false)} />
      <ModalIlustrado
        aberto={parabens}
        onFechar={() => setParabens(false)}
        arte="licao/livro-licao"
        titulo="Parabéns, você concluiu a lição!"
        texto="Agora é só seguir para a próxima atividade."
        principal="Entendi!"
        onPrincipal={() => setParabens(false)}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ avaliação da experiência (CSAT) */
const ROTULO_NOTA = ['', 'Não gostei', 'Poderia ser melhor', 'Foi legal', 'Gostei muito', 'Amei!']
function Avaliacao({ inicial }: { inicial?: number }) {
  const { e, mudar } = useLicao()
  const { aviso } = useSquad()
  const [nota, setNota] = useState(e.avaliacao ?? inicial ?? 0)
  const [sobre, setSobre] = useState(0)
  const [txt, setTxt] = useState('')
  const [enviando, setEnviando] = useState(false)
  const enviada = e.avaliacao != null
  return (
    <motion.section className="lc-csat" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
      <AnimatePresence mode="wait" initial={false}>
        {enviada ? (
          <motion.div key="ok" className="lc-csat__ok" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <span className="lc-ok">
              <Check strokeWidth={3} />
            </span>
            <div>
              <b>Obrigado pela sua avaliação!</b>
              <p>Você deu {e.avaliacao} {e.avaliacao === 1 ? 'estrela' : 'estrelas'} para esta lição.</p>
            </div>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <h2 className="lc-csat__titulo">Como foi sua experiência nesta lição?</h2>
            <div className="lc-estrelas" role="radiogroup" aria-label="Sua nota" onMouseLeave={() => setSobre(0)}>
              {[1, 2, 3, 4, 5].map((n) => (
                <motion.button key={n} type="button" role="radio" aria-checked={nota === n} aria-label={`${n} ${n === 1 ? 'estrela' : 'estrelas'}`} className={cx((sobre || nota) >= n && 'lc-on')} onMouseEnter={() => setSobre(n)} onClick={() => setNota(n)} whileTap={{ scale: 0.8 }}>
                  <Star />
                </motion.button>
              ))}
            </div>
            <p className="lc-csat__rot">{ROTULO_NOTA[sobre || nota] || 'Toque nas estrelas para avaliar'}</p>
            <AnimatePresence>
              {nota > 0 && (
                <motion.div className="lc-csat__mais" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                  <AreaTexto rotulo={nota >= 4 ? 'O que você mais gostou? (opcional)' : 'O que podemos melhorar? (opcional)'} placeholder="Conta pra gente…" maxLength={300} rows={3} value={txt} onChange={(ev) => setTxt(ev.target.value)} />
                  <div className="lc-csat__acoes">
                    <span className="sq-mini">{txt.length}/300</span>
                    <Botao
                      carregando={enviando}
                      onClick={() => {
                        setEnviando(true)
                        window.setTimeout(() => {
                          mudar((x) => {
                            x.avaliacao = nota
                            x.comentario = txt
                          })
                          aviso('ok', 'Avaliação enviada!', 'Obrigado por contar pra gente. Vamos usar isso pra melhorar!')
                        }, 600)
                      }}
                    >
                      Enviar
                    </Botao>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
