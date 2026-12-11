// Módulo Lição (lição de trilha, lado do estudante) · Squad · Figma k8R5RAzWwvLpiwwGvPFw6v.
// Intro (mensagem do professor + tópicos) → tela cheia do tópico (resumo, vídeo, áudio e quiz obrigatório, em ordem livre)
// → concluir tópico → "Parabéns, você concluiu a lição!" → resultado (finalizada ou expirada) + avaliação da experiência.
// Regras: quiz aprova com MAIS da metade de acertos (50% exato reprova); +10 pontos por acerto e +10 de bônus se acertar todas.
// Entradas: ir('licao', undefined, { id }) — ver dados.ts. Atalhos: #/p/squad?screen=licao.<id> (ver TELAS).
import { motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useModulo, useSquad } from '../../nucleo/estado'
import { LICAO_PADRAO, expirou, licaoDe, licaoVazia, type EstLicao, type Licao, type ModLicao } from './dados'
import { Ctx, type Ui, type Visao } from './estado'
import { Conteudo } from './telas-conteudo'
import { Intro, Resultado } from './telas-intro'
import './licao.css'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'intro', rot: 'Intro · não iniciada' },
  { id: 'intro-andamento', rot: 'Intro · tópico em andamento' },
  { id: 'intro-topico-completo', rot: 'Intro · um tópico completo' },
  { id: 'topicos', rot: 'Intro · gaveta Tópicos avaliados' },
  { id: 'imagem', rot: 'Intro · ver imagem do professor' },
  { id: 'resumo', rot: 'Conteúdo · resumo (seção 1)' },
  { id: 'resumo-ultima', rot: 'Conteúdo · resumo (última seção, FINALIZAR)' },
  { id: 'video', rot: 'Conteúdo · vídeo' },
  { id: 'audio', rot: 'Conteúdo · áudio' },
  { id: 'quiz', rot: 'Quiz · questão 1' },
  { id: 'quiz-selecionada', rot: 'Quiz · alternativa selecionada' },
  { id: 'quiz-acertou', rot: 'Quiz · acertou (+10 pontos)' },
  { id: 'quiz-errou', rot: 'Quiz · errou' },
  { id: 'quiz-solucao', rot: 'Quiz · solução (Explique melhor)' },
  { id: 'quiz-reprovado', rot: 'Quiz · modal "Vamos tentar mais uma vez?"' },
  { id: 'quiz-aprovado', rot: 'Quiz · concluído (CONCLUIR liberado)' },
  { id: 'pendentes', rot: 'Modal · conteúdos pendentes' },
  { id: 'topico-completo', rot: 'Modal · você completou este tópico' },
  { id: 'licao-concluida', rot: 'Modal · parabéns, lição concluída' },
  { id: 'lista-recolhida', rot: 'Conteúdo · lista de conteúdos recolhida' },
  { id: 'menu', rot: 'Conteúdo · menu "…"' },
  { id: 'resultado', rot: 'Resultado · finalizada' },
  { id: 'resultado-detalhes', rot: 'Resultado · detalhes da atividade' },
  { id: 'avaliacao', rot: 'Resultado · Como foi sua experiência?' },
  { id: 'expirada', rot: 'Resultado · expirada (parcial)' },
  { id: 'expirada-detalhes', rot: 'Resultado · expirada · detalhes' },
  { id: 'expirada-vazia', rot: 'Resultado · expirada sem resposta' },
]

/* ------------------------------------------------------------------ atalhos */
type Preset = { licao?: string; visao?: Visao; semente?: (e: EstLicao, l: Licao) => void; ui?: Ui }

/** marca conteúdos como feitos num tópico */
const feitos = (e: EstLicao, t: 'mat' | 'his', ids: string[], ultimo?: string) => {
  const x = e.topicos[t]
  x.feitos = [...new Set([...x.feitos, ...ids])]
  x.iniciado = true
  if (ultimo) x.ultimo = ultimo
}
const quizAprovado = (e: EstLicao, t: 'mat' | 'his', acertos = 4) => {
  const n = 5
  e.topicos[t].quiz = { i: n - 1, respostas: Array.from({ length: n }, () => null), sel: null, conferida: false, aprovado: true, acertos, premiadas: [0, 1, 2, 3] }
}
const concluido = (e: EstLicao, t: 'mat' | 'his', l: Licao) => {
  const top = l.topicos.find((x) => x.id === t)!
  feitos(e, t, top.conteudos.map((c) => c.id))
  quizAprovado(e, t)
  e.topicos[t].concluido = true
}
const HIS = (item: string): Visao => ({ tela: 'conteudo', topico: 'his', item })
const noQuiz = (e: EstLicao) => feitos(e, 'his', ['r1', 'v1', 'a1'], 'q1')
const quizEm = (e: EstLicao, i: number, respostas: (string | null)[], sel: string | null, conferida: boolean) => {
  noQuiz(e)
  e.topicos.his.quiz = { i, respostas, sel, conferida, aprovado: false, acertos: 0, premiadas: respostas.flatMap((r, k) => (r === ['b', 'b', 'a', 'c', 'd'][k] ? [k] : [])) }
}

const PRESETS: Record<string, Preset> = {
  intro: {},
  'intro-andamento': { semente: (e) => feitos(e, 'his', ['r1'], 'v1') },
  'intro-topico-completo': { semente: (e, l) => concluido(e, 'mat', l) },
  topicos: { ui: { topicos: true } },
  imagem: { ui: { imagem: true } },
  resumo: { visao: HIS('r1') },
  'resumo-ultima': { visao: HIS('r1'), semente: (e) => ((e.topicos.his.secao.r1 = 4), (e.topicos.his.iniciado = true)) },
  video: { visao: HIS('v1'), semente: (e) => feitos(e, 'his', ['r1'], 'v1') },
  audio: { visao: HIS('a1'), semente: (e) => feitos(e, 'his', ['r1', 'v1'], 'a1') },
  quiz: { visao: HIS('q1'), semente: (e) => quizEm(e, 0, [], null, false) },
  'quiz-selecionada': { visao: HIS('q1'), semente: (e) => quizEm(e, 0, [], 'b', false) },
  'quiz-acertou': { visao: HIS('q1'), semente: (e) => quizEm(e, 0, ['b'], 'b', true) },
  'quiz-errou': { visao: HIS('q1'), semente: (e) => quizEm(e, 0, ['a'], 'a', true) },
  'quiz-solucao': { visao: HIS('q1'), semente: (e) => quizEm(e, 0, ['b'], 'b', true), ui: { solucao: true } },
  'quiz-reprovado': { visao: HIS('q1'), semente: (e) => quizEm(e, 4, ['b', 'a', 'a', 'b', 'a'], 'a', true), ui: { modal: 'reprovado' } },
  'quiz-aprovado': { visao: HIS('q1'), semente: (e) => (noQuiz(e), feitos(e, 'his', ['q1']), quizAprovado(e, 'his')) },
  pendentes: { visao: HIS('q1'), semente: (e) => (feitos(e, 'his', ['r1', 'v1', 'q1'], 'q1'), quizAprovado(e, 'his')), ui: { modal: 'pendentes' } },
  'topico-completo': { semente: (e, l) => concluido(e, 'his', l), ui: { modal: 'topico' } },
  'licao-concluida': { visao: { tela: 'resultado' }, semente: (e, l) => (concluido(e, 'mat', l), concluido(e, 'his', l), (e.finalizadaEm = '11/12/2026')), ui: { modal: 'parabens' } },
  'lista-recolhida': { visao: HIS('r1'), ui: { lista: false }, semente: (e) => (e.topicos.his.iniciado = true) },
  menu: { visao: HIS('r1'), ui: { menu: true }, semente: (e) => (e.topicos.his.iniciado = true) },
  resultado: { visao: { tela: 'resultado' }, semente: (e, l) => (concluido(e, 'mat', l), concluido(e, 'his', l), (e.finalizadaEm = '10/12/2026')) },
  'resultado-detalhes': { visao: { tela: 'resultado' }, semente: (e, l) => (concluido(e, 'mat', l), concluido(e, 'his', l), (e.finalizadaEm = '10/12/2026')), ui: { detalhes: true } },
  avaliacao: { visao: { tela: 'resultado' }, semente: (e, l) => (concluido(e, 'mat', l), concluido(e, 'his', l), (e.finalizadaEm = '10/12/2026')), ui: { estrelas: 4 } },
  expirada: { licao: 'piramides-junho', semente: (e, l) => concluido(e, 'his', l) },
  'expirada-detalhes': { licao: 'piramides-junho', semente: (e, l) => concluido(e, 'his', l), ui: { detalhes: true } },
  'expirada-vazia': { licao: 'piramides-junho' },
}

const clonar = <T,>(v: T): T => JSON.parse(JSON.stringify(v))

export default function Modulo() {
  const { rota, c, voltar } = useSquad()
  const atalho = useRef(rota.tela)
  const pr = PRESETS[atalho.current ?? ''] ?? {}
  const lid = String(rota.p?.id ?? pr.licao ?? LICAO_PADRAO)
  const l = licaoDe(lid)

  const semente = useMemo(() => {
    const e = licaoVazia(l)
    pr.semente?.(e, l)
    return e
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lid])
  const [mod, setMod] = useModulo<ModLicao>('licao', { licoes: { [lid]: semente }, fonte: 16, recolhido: pr.ui?.lista === false })
  const e = mod.licoes?.[lid] ?? semente

  const mudar = useCallback(
    (f: (e: EstLicao, m: ModLicao) => void) =>
      setMod((m) => {
        m.licoes ??= {}
        m.licoes[lid] ??= clonar(semente)
        f(m.licoes[lid], m)
      }),
    [setMod, lid, semente],
  )
  // grava a lição na primeira visita (atalhos e entradas de outros módulos abrem com dados coerentes)
  useEffect(() => {
    if (!(c.mods.licao as ModLicao | undefined)?.licoes?.[lid]) mudar(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lid])

  const [visao, setVisao] = useState<Visao>(() => pr.visao ?? (e.finalizadaEm || expirou(l) ? { tela: 'resultado' } : { tela: 'intro' }))
  // os estados de interface do atalho (modais, gavetas) valem só para a primeira tela aberta
  const [ui, setUi] = useState<Ui>(() => ({ ...pr.ui, ...(pr.visao?.modal ? { modal: pr.visao.modal } : {}) }))
  const irVisao = useCallback((v: Visao) => {
    setUi(v.modal ? { modal: v.modal } : {})
    setVisao(v)
    document.querySelector('.sq-conteudo')?.scrollTo({ top: 0 })
  }, [])

  const valor = { l, e, mod, mudar, visao, irVisao, ui, sair: voltar }
  return (
    <Ctx.Provider value={valor}>
      {visao.tela === 'conteudo' ? (
        <Conteudo key={`${visao.topico}`} />
      ) : (
        <div className="sq-pagina lc">
          <motion.div key={`${visao.tela}:${visao.modal ?? ''}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            {visao.tela === 'resultado' ? <Resultado /> : <Intro />}
          </motion.div>
        </div>
      )}
    </Ctx.Provider>
  )
}
