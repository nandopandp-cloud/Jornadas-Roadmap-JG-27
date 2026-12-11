// Tarefas · atividade da escola com tópicos (qualquer ordem, progresso 0–100), resolução no motor de questões,
// resultado consolidado com avaliação por estrelas. Entrada: ir('tarefas', 'topicos' | 'resultado', { id }).
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, CircleCheck, CircleX, Clock } from 'lucide-react'
import { useLayoutEffect, useMemo, useState } from 'react'
import type { Atividade, Conta } from '../../nucleo/dados'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Barra, Botao } from '../../nucleo/ui'
import { Quiz } from '../../quiz'
import { Avaliacao, BotaoDetalhes, CaixaNaoRespondeu, CartaoProfessor, GavetaInfo, Hero, Hexagono, ModalArte, Pilula, Rodape, hoje, primeiraVez, usePreparo } from '../escolas/comum'
import { extra, finalizada } from '../escolas/dados'
import '../escolas/comum.css'
import { TAREFAS_INICIAL, gruposDe, professorDe, progressoDe, topicosDe, type EstTarefas } from './dados'
import './tarefas.css'

type P = { id?: string; semImagem?: boolean; semComentario?: boolean; longa?: boolean; abrir?: 'topicos' | 'detalhes' | 'imagem'; modal?: 'topico'; topico?: string; parabens?: boolean; feedback?: boolean; enviada?: boolean }
type Atalho = { rot: string; tela: string; p: P; prep?: (x: Conta) => void }

const E3 = 'e3'
/** coloca a tarefa "Conhecendo as pirâmides" no estado pedido */
const piramides = (prog: Record<string, number>, status: Atividade['status'], o: { aval?: number } = {}) => (x: Conta) => {
  const a = x.atividades.find((y) => y.id === E3)
  if (!a) return
  a.status = status
  a.prazo = status === 'concluida' ? 'Finalizada' : 'Entrega em 2 dias'
  if (status === 'concluida') a.nota = 9
  const m = (x.mods.tarefas as EstTarefas | undefined) ?? JSON.parse(JSON.stringify(TAREFAS_INICIAL))
  m.por[E3] = { prog, acertos: {}, em: status === 'concluida' ? '30/06/2026' : undefined, aval: o.aval, texto: o.aval ? 'Esperava que tivessem mais outros modos de poder me desafiar.' : undefined }
  x.mods.tarefas = m
}
const NADA = { 'piramides-mat': 0, 'piramides-hist': 0 }
const MEIO = { 'piramides-mat': 40, 'piramides-hist': 0 }
const UM = { 'piramides-mat': 100, 'piramides-hist': 0 }
const TUDO = { 'piramides-mat': 100, 'piramides-hist': 100 }

const ATALHOS: Record<string, Atalho> = {
  topicos: { rot: 'Tópicos · não iniciado', tela: 'topicos', p: { id: E3 }, prep: piramides(NADA, 'nova') },
  'topicos-andamento': { rot: 'Tópicos · em andamento (40/100)', tela: 'topicos', p: { id: E3 }, prep: piramides(MEIO, 'andamento') },
  'topicos-completo': { rot: 'Tópicos · um tópico completo', tela: 'topicos', p: { id: E3 }, prep: piramides(UM, 'andamento') },
  'topicos-sem-imagem': { rot: 'Card do professor sem imagem', tela: 'topicos', p: { id: E3, semImagem: true }, prep: piramides(NADA, 'nova') },
  'topicos-sem-comentario': { rot: 'Card do professor sem comentário', tela: 'topicos', p: { id: E3, semComentario: true, semImagem: true }, prep: piramides(NADA, 'nova') },
  'topicos-mensagem-longa': { rot: 'Mensagem longa ("Ver mais")', tela: 'topicos', p: { id: E3, longa: true }, prep: piramides(NADA, 'nova') },
  visualizador: { rot: 'Visualizador de imagens (1 / 5)', tela: 'topicos', p: { id: E3, abrir: 'imagem' }, prep: piramides(NADA, 'nova') },
  'drawer-topicos': { rot: 'Gaveta · Tópicos avaliados', tela: 'topicos', p: { id: E3, abrir: 'topicos' }, prep: piramides(NADA, 'nova') },
  'modal-topico-completo': { rot: 'Modal "Você completou este tópico!"', tela: 'topicos', p: { id: E3, modal: 'topico' }, prep: piramides(UM, 'andamento') },
  topico: { rot: 'Atividade do tópico (questões)', tela: 'topico', p: { id: E3, topico: 'piramides-mat' }, prep: piramides(NADA, 'nova') },
  'modal-parabens': { rot: 'Modal "Parabéns, você concluiu a tarefa!"', tela: 'resultado', p: { id: E3, parabens: true }, prep: piramides(TUDO, 'concluida') },
  resultado: { rot: 'Resultado · concluída', tela: 'resultado', p: { id: E3 }, prep: piramides(TUDO, 'concluida') },
  'drawer-detalhes': { rot: 'Gaveta · Detalhes da atividade', tela: 'resultado', p: { id: E3, abrir: 'detalhes' }, prep: piramides(TUDO, 'concluida') },
  'modal-feedback': { rot: 'Modal "O que podemos melhorar?"', tela: 'resultado', p: { id: E3, feedback: true }, prep: piramides(TUDO, 'concluida') },
  'avaliacao-enviada': { rot: 'Resultado · avaliação enviada', tela: 'resultado', p: { id: E3, enviada: true }, prep: piramides(TUDO, 'concluida', { aval: 3 }) },
  'resultado-expirada': { rot: 'Resultado · expirada (com respostas)', tela: 'resultado', p: { id: 'f4' } },
  'resultado-expirada-vazia': { rot: 'Resultado · expirada (sem respostas)', tela: 'resultado', p: { id: 'f5' } },
}

export const TELAS: { id: string; rot: string }[] = Object.entries(ATALHOS).map(([id, a]) => ({ id, rot: a.rot }))

export default function Tarefas() {
  const { rota, c } = useSquad()
  const at = rota.p ? undefined : ATALHOS[rota.tela ?? '']
  const pronto = usePreparo(at?.prep)
  if (!pronto) return null
  const p: P = { ...(at?.p ?? {}), ...((rota.p ?? {}) as P) }
  const tela = at?.tela ?? rota.tela
  const a = c.atividades.find((x) => x.id === p.id) ?? c.atividades.find((x) => x.id === E3)!
  const fim = finalizada(a)
  if (tela === 'topico' && !fim) return <TelaTopico a={a} topico={p.topico} />
  if (tela === 'resultado' || fim) return <Resultado key={a.id} a={a} p={p} />
  return <Topicos key={a.id} a={a} p={p} />
}

/* =================================================================== tópicos */
function Topicos({ a, p }: { a: Atividade; p: P }) {
  const { ir, tela } = useSquad()
  const [m, setM] = useModulo<EstTarefas>('tarefas', TAREFAS_INICIAL)
  const ts = useMemo(() => topicosDe(a), [a])
  const prog = progressoDe(a, m)
  const [gav, setGav] = useState<null | 'topicos' | 'detalhes' | 'topicos-detalhes'>(p.abrir === 'topicos' ? 'topicos' : null)
  const [modal, setModal] = useState(p.modal === 'topico')
  const prof = professorDe(a, p)

  // aviso deixado pela tela do tópico ao voltar ("Você completou este tópico!")
  useLayoutEffect(() => {
    if (m.pendente?.id !== a.id) return
    setModal(true)
    setM((v) => (v.pendente = undefined))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m.pendente])

  const iniciada = Object.values(prog).some((v) => v > 0)
  const proximo = ts.find((t) => (prog[t.id] ?? 0) > 0 && (prog[t.id] ?? 0) < 100) ?? ts.find((t) => (prog[t.id] ?? 0) < 100)
  const abrirTopico = (id: string) => {
    if ((prog[id] ?? 0) >= 100) return setModal(true)
    tela('topico', { id: a.id, topico: id })
  }

  return (
    <div className="sq-pagina sq-pagina--larga ec-pag tf">
      <Hero fundo="tarefas/cabecalho-fundo-amarelo" ic="home/atividade-tarefa" tag="Tarefa" cor="laranja" titulo={a.titulo} />
      <div className="ec-col">
        <CartaoProfessor p={prof} aoTopicos={() => setGav('topicos')} imagemAberta={p.abrir === 'imagem'} />
        <p className="ec-divisor ec-divisor--forte">
          <span>Selecione o tópico que deseja concluir</span>
        </p>
        <div className="tf-topicos">
          {ts.map((t, k) => {
            const v = prog[t.id] ?? 0
            const st = v >= 100 ? 'completo' : v > 0 ? 'andamento' : 'nao'
            return (
              <motion.button key={t.id} type="button" className="tf-topico" onClick={() => abrirTopico(t.id)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * 0.06 }}>
                <span className="tf-topico__mini">
                  <Hexagono d={t.disciplina} tam={58} />
                  {st === 'andamento' && (
                    <i className="tf-topico__selo tf-topico__selo--and" title="Você ainda não terminou">
                      <Clock />
                    </i>
                  )}
                  {st === 'completo' && (
                    <i className="tf-topico__selo tf-topico__selo--ok">
                      <Check />
                    </i>
                  )}
                </span>
                <span className="tf-topico__info">
                  <small>{t.disciplina}</small>
                  <b>{t.nome}</b>
                  <Barra valor={v} cor="#00a19a" />
                  <span className="tf-topico__linha">
                    <Pilula cor={st === 'completo' ? 'verde' : st === 'andamento' ? 'laranja' : 'vermelho'}>{st === 'completo' ? 'Tópico completo' : st === 'andamento' ? 'Em andamento' : 'Não Iniciado'}</Pilula>
                    <i />
                    <span>
                      Progresso: <b>{v} / 100 pontos</b>
                    </span>
                  </span>
                </span>
              </motion.button>
            )
          })}
        </div>
      </div>
      <Rodape>
        <Botao v="neutro" ic={<ArrowLeft />} onClick={() => ir('escolas', undefined, { destaque: a.id })}>
          Voltar
        </Botao>
        <Botao icFim={<ArrowRight />} onClick={() => proximo && abrirTopico(proximo.id)} disabled={!proximo}>
          {iniciada ? 'Continuar' : 'Começar'}
        </Botao>
      </Rodape>
      <GavetaInfo aberta={!!gav} onFechar={() => setGav(null)} modo={gav ?? 'topicos'} setModo={setGav} grupos={gruposDe(ts)} professor={prof} />
      <ModalArte
        aberto={modal}
        onFechar={() => setModal(false)}
        artes={['tarefas/topico-completo-podio']}
        titulo="Você completou este tópico!"
        texto="Este tópico foi finalizado, mas ainda existem tópicos em aberto nesta tarefa!"
        primario="Fechar"
        aoPrimario={() => setModal(false)}
      />
    </div>
  )
}

/* =================================================================== resolução do tópico */
function TelaTopico({ a, topico }: { a: Atividade; topico?: string }) {
  const { set, premiar, voltar, podeVoltar, ir, tela } = useSquad()
  const [m] = useModulo<EstTarefas>('tarefas', TAREFAS_INICIAL)
  const ts = useMemo(() => topicosDe(a), [a])
  const t = ts.find((x) => x.id === topico) ?? ts[0]
  const prog0 = progressoDe(a, m)
  const n = t.questoes.length
  const inicio = Math.min(n - 1, Math.floor(((prog0[t.id] ?? 0) / 100) * n))

  /** grava no estado da tarefa (e marca a atividade como em andamento) */
  const gravar = (f: (prog: Record<string, number>, acertos: Record<string, number>) => void) =>
    set((x) => {
      const st = ((x.mods.tarefas as EstTarefas | undefined) ?? JSON.parse(JSON.stringify(TAREFAS_INICIAL))) as EstTarefas
      const cur = st.por[a.id] ?? { prog: { ...progressoDe(a, st) }, acertos: {} }
      f(cur.prog, cur.acertos)
      st.por[a.id] = cur
      x.mods.tarefas = st
      const at = x.atividades.find((y) => y.id === a.id)
      if (at && at.status === 'nova') at.status = 'andamento'
    })

  const sair = (rotaDepois: 'topicos' | 'resultado', p: Record<string, unknown> = {}) => {
    if (podeVoltar) {
      voltar()
      if (rotaDepois === 'resultado') tela('resultado', { id: a.id, ...p })
    } else ir('tarefas', rotaDepois, { id: a.id, ...p })
  }

  return (
    <Quiz
      questoes={t.questoes}
      titulo={t.nome}
      etiqueta={t.disciplina}
      topico={t.nome}
      inicio={inicio}
      rotuloFinal="Voltar para a tarefa"
      aoResponder={(_, i) => gravar((prog) => (prog[t.id] = Math.max(prog[t.id] ?? 0, Math.min(99, Math.round(((i + 1) / n) * 100)))))}
      aoSair={() => sair('topicos')}
      aoTerminar={(r) => {
        set((x) => {
          const st = ((x.mods.tarefas as EstTarefas | undefined) ?? JSON.parse(JSON.stringify(TAREFAS_INICIAL))) as EstTarefas
          const cur = st.por[a.id] ?? { prog: { ...progressoDe(a, st) }, acertos: {} }
          cur.prog[t.id] = 100
          cur.acertos[t.id] = r.total ? r.acertos / r.total : 1
          const completa = ts.every((y) => (cur.prog[y.id] ?? 0) >= 100)
          const at = x.atividades.find((y) => y.id === a.id)
          if (at) {
            if (completa) {
              const vals = ts.map((y) => cur.acertos[y.id] ?? 1)
              at.status = 'concluida'
              at.prazo = 'Finalizada'
              at.dias = 0
              at.nota = Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 100) / 10
              cur.em = hoje()
            } else if (at.status === 'nova') at.status = 'andamento'
          }
          if (!completa) st.pendente = { tipo: 'topico', id: a.id }
          st.por[a.id] = cur
          x.mods.tarefas = st
        })
        // o set roda depois (fila do React): o destino é decidido com o progresso de antes + este tópico
        const feitos = ts.filter((y) => y.id === t.id || (prog0[y.id] ?? 0) >= 100).length
        if (feitos === ts.length) {
          premiar({ pontos: 150, estrelas: 3, motivo: 'Tarefa concluída' })
          sair('resultado', { parabens: true })
        } else sair('topicos')
      }}
    />
  )
}

/* =================================================================== resultado */
function Resultado({ a, p }: { a: Atividade; p: P }) {
  const { ir, rota } = useSquad()
  const [m, setM] = useModulo<EstTarefas>('tarefas', TAREFAS_INICIAL)
  const ts = useMemo(() => topicosDe(a), [a])
  const prog = progressoDe(a, m)
  const st = m.por[a.id]
  const expirada = a.status === 'expirada'
  const vazia = expirada && ts.every((t) => (prog[t.id] ?? 0) === 0)
  const em = st?.em ?? extra(a).em ?? hoje()
  const [gav, setGav] = useState<null | 'topicos' | 'detalhes' | 'topicos-detalhes'>(p.abrir === 'detalhes' ? 'detalhes' : null)
  const [parabens, setParabens] = useState(() => !!p.parabens && primeiraVez(rota))
  const prof = professorDe(a)
  const sub = expirada ? `Essa tarefa expirou em ${em}.` : `Finalizado em ${em}.`

  return (
    <div className="sq-pagina sq-pagina--larga ec-pag tf">
      <Hero fundo="tarefas/cabecalho-fundo-amarelo" ic="home/atividade-tarefa" tag="Tarefa" cor="laranja" titulo={a.titulo}>
        <p className="ec-hero__sub">{sub}</p>
      </Hero>
      <div className="ec-col tf-res">
        <BotaoDetalhes onClick={() => setGav('detalhes')} />
        {vazia ? (
          <CaixaNaoRespondeu />
        ) : (
          <>
            <ul className="tf-res__lista">
              {ts.map((t, k) => {
                const v = prog[t.id] ?? 0
                const ok = v >= 100
                return (
                  <motion.li key={t.id} className="tf-res__item" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.08 }}>
                    <Hexagono d={t.disciplina} tam={36} />
                    <b title={t.nome}>{t.nome}</b>
                    <Barra valor={v} cor="#00a19a" />
                    {ok ? <CircleCheck className="tf-res__ok" /> : <CircleX className="tf-res__erro" />}
                    <span className="tf-res__pts">({ok ? 100 : v} pontos)</span>
                  </motion.li>
                )
              })}
            </ul>
            <Avaliacao
              pergunta="Como foi sua experiência nesta tarefa?"
              enviada={st?.aval}
              inicial={p.feedback ? { nota: 3, texto: 'Esperava que tivessem mais outros modos de poder me desafiar.' } : undefined}
              aoEnviar={(nota, texto) =>
                setM((v) => {
                  const cur = v.por[a.id] ?? { prog: { ...prog }, acertos: {} }
                  cur.aval = nota
                  cur.texto = texto
                  cur.em = cur.em ?? em
                  v.por[a.id] = cur
                })
              }
            />
          </>
        )}
      </div>
      <Rodape>
        <Botao v="neutro" ic={<ArrowLeft />} onClick={() => ir('escolas', undefined, { destaque: a.id })}>
          Voltar
        </Botao>
      </Rodape>
      <GavetaInfo aberta={!!gav} onFechar={() => setGav(null)} modo={gav ?? 'detalhes'} setModo={setGav} grupos={gruposDe(ts)} professor={prof} sub={sub} />
      <ModalArte
        aberto={parabens}
        onFechar={() => setParabens(false)}
        artes={['home/atividade-tarefa']}
        selo
        titulo="Parabéns, você concluiu a tarefa!"
        texto="Agora é só seguir para a próxima atividade."
        primario="Entendi!"
        aoPrimario={() => setParabens(false)}
      />
      <EnviadaAviso ativo={!!p.enviada} />
    </div>
  )
}

/** atalho "avaliação enviada": mostra o aviso verde ao abrir */
function EnviadaAviso({ ativo }: { ativo: boolean }) {
  const { aviso } = useSquad()
  useLayoutEffect(() => {
    if (ativo) aviso('ok', 'Avaliação enviada!', 'Obrigado por contar pra gente. Vamos usar isso pra melhorar!')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}

