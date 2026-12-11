// Telas com casca da Redação: entrada, instruções, aguardando correção e resultado.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BadgeCheck, CalendarClock, ChevronDown, ChevronRight, CircleHelp, Clock, FileText, Info, Lock, PenLine, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Arte, Botao, Segmento, cx, useConfete, Confete } from '../../nucleo/ui'
import { feedbackDe, mensagemNota, somar } from './correcao'
import {
  AcordeaoCriterios,
  Avatar,
  BotaoVoltar,
  CardProfessor,
  ENVIADA_EXEMPLO,
  GavetaDetalhes,
  GavetaFormato,
  GavetaGenero,
  Hero,
  Rodape,
  TituloLinhas,
  useRedacao,
  type Enviada,
} from './comum'
import { ATIVIDADE, CRITERIOS, ETAPAS, EXEMPLOS, RECADO_PROFESSOR } from './dados'

/* ------------------------------------------------------------------ entrada */
export type VarEntrada = 'padrao' | 'sem-mensagem' | 'prazo-proximo' | 'andamento' | 'encerrada'

export function Entrada({ variante = 'padrao', genero = false }: { variante?: VarEntrada; genero?: boolean }) {
  const { ir, tela } = useSquad()
  const { e, mudar, expirada, atividade } = useRedacao()
  const [gGenero, setGGenero] = useState(genero)

  // atalho "em andamento": cria um rascunho de exemplo se ainda não houver
  useEffect(() => {
    if (variante === 'andamento' && !e.rascunho)
      mudar((v) => {
        v.rascunho = EXEMPLOS.minimo
        v.formato = 'zero'
        v.salvoEm = '14:32'
      })
  }, [variante, e.rascunho, mudar])

  const encerrada = variante === 'encerrada' || expirada
  const andamento = !encerrada && (variante === 'andamento' || !!e.rascunho.trim())
  // prazo: o da atividade em Escolas (quando a tela não é uma variante forçada)
  const dias = variante === 'padrao' && atividade ? atividade.dias : variante === 'prazo-proximo' ? 0 : 7
  const proximo = !encerrada && dias <= 1
  const prazoTxt = variante === 'prazo-proximo' ? 'Termina em 9 horas' : dias <= 0 ? 'Termina hoje' : dias === 1 ? 'Termina amanhã' : `Termina em ${dias} dias`

  return (
    <div className="sq-pagina rd-pag">
      <Hero>
        <div className="rd-hero__linha">
          <button type="button" className="rd-chip" onClick={() => setGGenero(true)}>
            <FileText /> {ATIVIDADE.genero} <Info className="rd-chip__info" />
          </button>
        </div>
        <div className="rd-prazo">
          {proximo && <span className="rd-pilula rd-pilula--laranja">Prazo próximo</span>}
          {encerrada && <span className="rd-pilula rd-pilula--cinza">Encerrada</span>}
          <span className={cx('rd-prazo__txt', proximo && 'rd-prazo__txt--laranja')}>
            <CalendarClock /> {encerrada ? 'Encerrada há 2 dias' : prazoTxt}
          </span>
        </div>
      </Hero>

      <div className="rd-col">
        {andamento && (
          <motion.div className="rd-rascunho" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <PenLine />
            <div>
              <b>Rascunho salvo às {e.salvoEm ?? '14:32'}</b>
              <p>Você já começou esta redação. Continue de onde parou antes do prazo terminar.</p>
            </div>
          </motion.div>
        )}
        {encerrada && (
          <div className="rd-faixa">
            <Lock /> O prazo desta redação terminou.
          </div>
        )}
        <CardProfessor mensagem={variante !== 'sem-mensagem'} encerrada={encerrada} />

        <TituloLinhas>O que você vai fazer?</TituloLinhas>
        <p className="rd-centro rd-suave">
          Escreva o seu texto sobre o tema da proposta, no gênero que ela pede.
          <br />
          Capriche e cuide das regras da língua portuguesa.
        </p>
        <ol className="rd-etapas">
          {ETAPAS.map((t, i) => (
            <li key={t}>
              <motion.div className="rd-etapa" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.07 }}>
                <span className="rd-num rd-num--cinza">{i + 1}</span>
                <b>{t}</b>
              </motion.div>
              {i < ETAPAS.length - 1 && <ChevronRight className="rd-etapas__seta" />}
            </li>
          ))}
        </ol>
      </div>

      <Rodape>
        <BotaoVoltar onClick={() => ir('escolas')} />
        <Botao disabled={encerrada} icFim={encerrada ? <Lock /> : <ArrowRight />} onClick={() => (andamento ? tela('editor') : tela('instrucoes'))}>
          {andamento ? 'Continuar' : 'Começar'}
        </Botao>
      </Rodape>

      <GavetaGenero aberta={gGenero} onFechar={() => setGGenero(false)} />
    </div>
  )
}

/* ------------------------------------------------------------------ instruções */
export function Instrucoes({ aba: abaIni = 'proposta', formato = false }: { aba?: 'proposta' | 'criterios'; formato?: boolean }) {
  const { voltar, podeVoltar, tela } = useSquad()
  const { e } = useRedacao()
  const [aba, setAba] = useState(abaIni)
  const [gForm, setGForm] = useState(formato)
  return (
    <div className="sq-pagina rd-pag">
      <div className="rd-banner">
        <Arte n="redacao/banner-instrucoes-espaco-letras" />
      </div>
      <div className="rd-col rd-col--larga">
        <div className="rd-centro rd-pilha">
          <span className="rd-tag rd-tag--clara">Antes de começar</span>
          <h1 className="rd-titulo">Prepare-se para escrever!</h1>
          <p className="rd-suave">Entenda a proposta da redação e saiba como seu texto será avaliado.</p>
          <div className="rd-seg">
            <Segmento
              valor={aba}
              onChange={setAba}
              itens={[
                { id: 'proposta', rot: 'O que você vai escrever?' },
                { id: 'criterios', rot: 'Como você vai ser avaliado?' },
              ]}
            />
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={aba} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {aba === 'proposta' ? (
              <>
                <TituloLinhas>Sua proposta de redação</TituloLinhas>
                <p className="rd-proposta">{ATIVIDADE.proposta}</p>
              </>
            ) : (
              <>
                <TituloLinhas>Critérios de avaliação</TituloLinhas>
                <p className="rd-centro rd-suave rd-mini" style={{ marginBottom: 12 }}>
                  São 5 critérios. Cada um vale de 0 a 2 pontos, e a nota vai de 0 a 10.
                </p>
                <AcordeaoCriterios />
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <Rodape>
        <BotaoVoltar onClick={() => (podeVoltar ? voltar() : tela('entrada'))} />
        <Botao icFim={<ArrowRight />} onClick={() => setGForm(true)}>
          Começar a escrever
        </Botao>
      </Rodape>
      <GavetaFormato aberta={gForm} onFechar={() => setGForm(false)} inicial={formato ? undefined : e.formato} />
    </div>
  )
}

/* ------------------------------------------------------------------ aguardando correção */
const PASSOS_CORRECAO = ['Lendo o seu texto…', 'Conferindo os 5 critérios…', 'Escrevendo os comentários…', 'Correção pronta!']

export function Aguardando() {
  const { tela, ir } = useSquad()
  const { e } = useRedacao()
  const env = e.enviada ?? ENVIADA_EXEMPLO()
  const [passo, setPasso] = useState(0)
  useEffect(() => {
    if (passo >= PASSOS_CORRECAO.length - 1) return
    const t = window.setTimeout(() => setPasso((p) => p + 1), 1300)
    return () => window.clearTimeout(t)
  }, [passo])
  const pronto = passo >= PASSOS_CORRECAO.length - 1
  return (
    <div className="sq-pagina rd-pag">
      <Hero sub={<p className="rd-status">Finalizado em {env.quando}.</p>} />
      <div className="rd-col rd-centro">
        <motion.h2 className="rd-titulo" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          Redação enviada com sucesso!
        </motion.h2>
        <p className="rd-suave">Agora a correção é feita na hora. Seu professor também pode revisar a nota e deixar um recado.</p>
        <div className="rd-corrigindo" aria-live="polite">
          <div className="rd-corrigindo__topo">
            <Sparkles className={cx(!pronto && 'rd-gira')} />
            <b>{PASSOS_CORRECAO[passo]}</b>
          </div>
          <div className="rd-progresso">
            <i style={{ width: `${((passo + 1) / PASSOS_CORRECAO.length) * 100}%` }} />
          </div>
        </div>
        <div className="rd-pilha rd-pilha--centro">
          <Botao disabled={!pronto} icFim={<ArrowRight />} onClick={() => tela('resultado')}>
            Ver minha nota
          </Botao>
          <Botao v="contorno" t="p" ic={<FileText />} onClick={() => tela('enviada')}>
            Ver redação enviada
          </Botao>
        </div>
      </div>
      <Rodape>
        <BotaoVoltar onClick={() => ir('escolas')} />
      </Rodape>
    </div>
  )
}

/* ------------------------------------------------------------------ resultado */
function pilula(n: number) {
  return n >= 2 ? 'verde' : n >= 1 ? 'amarela' : 'vermelha'
}

export function Resultado({ variante = 'ia', detalhes = false }: { variante?: 'ia' | 'professor' | 'expirada'; detalhes?: boolean }) {
  const { ir, tela, aviso } = useSquad()
  const { e, mudar, expirada: expiradaAtiv } = useRedacao()
  const [gDet, setGDet] = useState(detalhes)
  const [aberto, setAberto] = useState(-1)
  const [confete, soltar] = useConfete()

  const env: Enviada = useMemo(() => {
    const base = e.enviada ?? ENVIADA_EXEMPLO()
    return variante === 'professor' ? { ...base, revisada: true } : base
  }, [e.enviada, variante])
  const expirada = variante === 'expirada' || (expiradaAtiv && !e.enviada)
  const nota = somar(env.correcao.notas)
  const revisada = env.revisada

  // simula a revisão do professor alguns segundos depois da correção da IA
  useEffect(() => {
    if (expirada || revisada || !e.enviada) return
    const t = window.setTimeout(() => {
      mudar((v) => {
        if (v.enviada) v.enviada.revisada = true
      })
      aviso('info', 'Sua redação foi revisada', `${ATIVIDADE.professor.nome} confirmou a nota e deixou um recado para você.`)
    }, 15000)
    return () => window.clearTimeout(t)
  }, [expirada, revisada, e.enviada, mudar, aviso])

  useEffect(() => {
    if (!expirada && nota >= 7) soltar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="sq-pagina rd-pag">
      <Hero
        sub={
          <p className="rd-status">{expirada ? `Essa redação expirou em ${ATIVIDADE.expirouEm}.` : `Finalizado em ${env.quando}.`}</p>
        }
      >
        <button type="button" className="rd-chip rd-chip--p" onClick={() => setGDet(true)}>
          Detalhes da atividade <CircleHelp />
        </button>
      </Hero>

      <div className="rd-col">
        {expirada ? (
          <div className="rd-faixa">Você não fez esta redação antes do prazo final.</div>
        ) : (
          <>
            <motion.div className="rd-nota" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <span>Você tirou</span>
              <motion.b initial={{ rotateX: 90 }} animate={{ rotateX: 0 }} transition={{ delay: 0.25, type: 'spring' }}>
                {nota}
              </motion.b>
              <span>na Redação</span>
            </motion.div>
            <p className="rd-centro rd-suave rd-mini">{mensagemNota(nota)}</p>
            <div className="rd-centro">
              {revisada ? (
                <span className="rd-selo rd-selo--verde">
                  <BadgeCheck /> Revisada pelo professor
                </span>
              ) : (
                <span className="rd-selo rd-selo--roxo" title="A correção é feita na hora. Seu professor ainda pode revisar.">
                  <Sparkles /> Corrigida na hora · aguardando revisão do professor
                </span>
              )}
            </div>
            <div className="rd-centro">
              <Botao v="contorno" t="p" ic={<FileText />} onClick={() => tela('enviada')}>
                Ver redação enviada
              </Botao>
            </div>

            <TituloLinhas>{revisada ? 'Seu desempenho nos Critérios' : 'Seu desempenho'}</TituloLinhas>
            <div className="rd-tabela">
              <div className="rd-tabela__cab">
                <span>Critérios</span>
                <span>Nota</span>
              </div>
              {CRITERIOS.map((c, i) => {
                const n = env.correcao.notas[i]
                return (
                  <div key={c.titulo} className={cx('rd-tabela__linha', aberto === i && 'rd-tabela__linha--aberta')}>
                    <button type="button" className="rd-tabela__bt" aria-expanded={aberto === i} onClick={() => setAberto(aberto === i ? -1 : i)}>
                      <span className="rd-num">{i + 1}</span>
                      <b>{c.titulo}</b>
                      <span className={cx('rd-pnota', `rd-pnota--${pilula(n)}`)}>{n} / 2</span>
                      <ChevronDown className="rd-acord__chev" />
                    </button>
                    <AnimatePresence initial={false}>
                      {aberto === i && (
                        <motion.div className="rd-tabela__corpo" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                          <p>{c.descricao}</p>
                          <div className="rd-feedback">
                            <b>Feedback</b>
                            <p>{feedbackDe(i, n)}</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>

            <AnimatePresence>
              {revisada && (
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                  <TituloLinhas>Avaliação do Professor</TituloLinhas>
                  <div className="rd-prof">
                    <div className="rd-prof__cab">
                      <Avatar />
                      <b>Professor(a): {ATIVIDADE.professor.nome}</b>
                    </div>
                    <div className="rd-prof__msg">
                      <p>{RECADO_PROFESSOR}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {!revisada && (
              <p className="rd-centro rd-suave rd-mini rd-aguarda">
                <Clock /> Quando o professor revisar, o recado dele aparece aqui.
              </p>
            )}
          </>
        )}
      </div>

      <Rodape>
        <BotaoVoltar onClick={() => ir('escolas')} />
      </Rodape>
      <GavetaDetalhes aberta={gDet} onFechar={() => setGDet(false)} quando={expirada ? undefined : env.quando} />
      <Confete ativo={confete} />
    </div>
  )
}
