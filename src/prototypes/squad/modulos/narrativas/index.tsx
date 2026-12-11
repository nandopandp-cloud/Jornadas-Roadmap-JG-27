// Módulo Narrativas · Squad (Figma ocx9cEoqU2TnaFt1IbSoxC).
// Fluxo: galáxias (carrossel + busca) → gaveta "Escolha um Planeta" → transição de nuvens → página do planeta
// → detalhe da narrativa (capítulos em sequência) → leitor paginado → fim do capítulo → quiz → conclusão → detalhe.
// Regras: o quiz do capítulo vale 10 pts por acerto (+10 se acertar todas); o próximo capítulo libera com ≥ 50% no quiz.
// Outros módulos abrem uma narrativa com ir('narrativas', 'detalhe', { id }) — ids no topo de dados.ts.
// Atalhos: #/p/squad?screen=narrativas.<id> (ver TELAS).
import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import { useModulo, useSquad } from '../../nucleo/estado'
import { cx } from '../../nucleo/ui'
import { ESTADO_INICIAL, type ModNarr } from './dados'
import { Ctx } from './estado'
import { Inicio, Planeta, Transicao } from './telas-inicio'
import { Detalhe, Leitor, QuizCapitulo } from './telas-leitura'
import './narrativas.css'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'inicio', rot: 'Galáxias · carrossel' },
  { id: 'busca', rot: 'Busca · "Mito" (5 resultados)' },
  { id: 'busca-filtro', rot: 'Busca · filtro aberto' },
  { id: 'busca-andamento', rot: 'Busca · filtro "Em andamento"' },
  { id: 'busca-vazia', rot: 'Busca · nenhum resultado' },
  { id: 'planetas', rot: 'Gaveta · Escolha um Planeta (Atlas)' },
  { id: 'planetas-lumina', rot: 'Gaveta · Escolha um Planeta (Lumina)' },
  { id: 'transicao', rot: 'Transição de nuvens' },
  { id: 'planeta', rot: 'Planeta da Tecnologia · narrativas' },
  { id: 'planeta-mitologia', rot: 'Planeta da Mitologia · narrativas' },
  { id: 'planeta-trocar', rot: 'Planeta · trocar planeta (gaveta)' },
  { id: 'planeta-vazio', rot: 'Planeta sem narrativas (em breve)' },
  { id: 'detalhe', rot: 'Detalhe · Alan Turing (capítulo 2 liberado)' },
  { id: 'detalhe-imagem', rot: 'Detalhe · imagem ampliada' },
  { id: 'detalhe-gostei', rot: 'Detalhe · avaliação "Gostei!"' },
  { id: 'detalhe-bloqueado', rot: 'Detalhe · modal capítulo bloqueado' },
  { id: 'detalhe-quiz-pendente', rot: 'Detalhe · quiz abaixo de 50% (refazer)' },
  { id: 'detalhe-liberado', rot: 'Detalhe · capítulo 3 liberado' },
  { id: 'detalhe-concluida', rot: 'Detalhe · narrativa concluída (Ada Lovelace)' },
  { id: 'detalhe-novo', rot: 'Detalhe · narrativa nova não iniciada (Grace Hopper)' },
  { id: 'leitor', rot: 'Leitor · página 1' },
  { id: 'leitor-imagem', rot: 'Leitor · página com imagem' },
  { id: 'leitor-lightbox', rot: 'Leitor · imagem ampliada' },
  { id: 'leitor-sair', rot: 'Leitor · modal sair do capítulo' },
  { id: 'leitor-reportar', rot: 'Leitor · reportar problema' },
  { id: 'leitor-fonte', rot: 'Leitor · texto ampliado (T+)' },
  { id: 'fim-capitulo', rot: 'Leitor · fim do capítulo (ir para quiz)' },
  { id: 'revisao', rot: 'Leitor · revisão de capítulo concluído' },
  { id: 'quiz', rot: 'Quiz do capítulo' },
  { id: 'fim-narrativa', rot: 'Modal · fim da narrativa' },
]

type Preset = { tela: string; p?: Record<string, unknown>; semente?: (m: ModNarr) => void }
const TURING = { id: 'alan-turing' }
const PRESETS: Record<string, Preset> = {
  inicio: { tela: 'inicio' },
  busca: { tela: 'inicio', p: { q: 'Mito' } },
  'busca-filtro': { tela: 'inicio', p: { q: 'Mito', filtroAberto: true } },
  'busca-andamento': { tela: 'inicio', p: { q: '', filtros: ['andamento'], filtroAberto: true } },
  'busca-vazia': { tela: 'inicio', p: { q: 'Dinossauros' } },
  planetas: { tela: 'inicio', p: { gaveta: 'atlas' } },
  'planetas-lumina': { tela: 'inicio', p: { gaveta: 'lumina' } },
  transicao: { tela: 'transicao', p: { planeta: 'tecnologia' } },
  planeta: { tela: 'planeta', p: { planeta: 'tecnologia' } },
  'planeta-mitologia': { tela: 'planeta', p: { planeta: 'mitologia' } },
  'planeta-trocar': { tela: 'planeta', p: { planeta: 'tecnologia', gaveta: true } },
  'planeta-vazio': { tela: 'planeta', p: { planeta: 'perierga' } },
  detalhe: { tela: 'detalhe', p: TURING },
  'detalhe-imagem': { tela: 'detalhe', p: { ...TURING, lightbox: true } },
  'detalhe-gostei': { tela: 'detalhe', p: { ...TURING, gostei: true }, semente: (m) => (m.n['alan-turing'].aval = 'gostei') },
  'detalhe-bloqueado': { tela: 'detalhe', p: { ...TURING, modal: 'bloqueado' } },
  'detalhe-quiz-pendente': { tela: 'detalhe', p: { ...TURING, reprovado: { acertos: 1, total: 3 } }, semente: (m) => (m.n['alan-turing'].lidoPendente = true) },
  'detalhe-liberado': { tela: 'detalhe', p: { ...TURING, liberado: 2 }, semente: (m) => (m.n['alan-turing'].feitos = 2) },
  'detalhe-concluida': { tela: 'detalhe', p: { id: 'ada-lovelace' } },
  'detalhe-novo': { tela: 'detalhe', p: { id: 'grace-hopper' } },
  leitor: { tela: 'leitor', p: { ...TURING, cap: 1, pag: 0 } },
  'leitor-imagem': { tela: 'leitor', p: { ...TURING, cap: 1, pag: 1 } },
  'leitor-lightbox': { tela: 'leitor', p: { ...TURING, cap: 1, pag: 1, lightbox: true } },
  'leitor-sair': { tela: 'leitor', p: { ...TURING, cap: 1, pag: 0, sair: true } },
  'leitor-reportar': { tela: 'leitor', p: { ...TURING, cap: 1, pag: 0, reportar: true } },
  'leitor-fonte': { tela: 'leitor', p: { ...TURING, cap: 1, pag: 0 }, semente: (m) => (m.fonte = 22) },
  'fim-capitulo': { tela: 'leitor', p: { ...TURING, cap: 1, pag: 2 } },
  revisao: { tela: 'leitor', p: { ...TURING, cap: 0, pag: 0 } },
  quiz: { tela: 'quiz', p: { ...TURING, cap: 1 }, semente: (m) => (m.n['alan-turing'].lidoPendente = true) },
  'fim-narrativa': { tela: 'detalhe', p: { ...TURING, fim: true }, semente: (m) => (m.n['alan-turing'].feitos = 4) },
}

export default function Modulo() {
  const { rota, c } = useSquad()
  const atalho = useRef(rota.tela)
  const semente = useMemo(() => {
    const s: ModNarr = JSON.parse(JSON.stringify(ESTADO_INICIAL))
    PRESETS[atalho.current ?? '']?.semente?.(s)
    return s
  }, [])
  const [m, setM] = useModulo<ModNarr>('narrativas', semente)
  // grava o estado do exemplo na primeira visita (os atalhos abrem com dados coerentes)
  useEffect(() => {
    if (!c.mods.narrativas) setM(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pr = PRESETS[rota.tela ?? '']
  const tela = pr?.tela ?? rota.tela ?? 'inicio'
  const p = useMemo(() => ({ ...pr?.p, ...rota.p }), [pr, rota.p])
  // cada navegação (mesmo para a mesma tela) remonta a tela com os novos parâmetros
  const navs = useRef(0)
  const nav = useMemo(() => ++navs.current, [rota])
  const chave = `${tela}:${nav}`

  if (tela === 'quiz')
    return (
      <Ctx.Provider value={{ m, setM, p }}>
        <QuizCapitulo key={chave} />
      </Ctx.Provider>
    )

  const Tela = { inicio: Inicio, transicao: Transicao, planeta: Planeta, detalhe: Detalhe, leitor: Leitor }[tela] ?? Inicio
  return (
    <Ctx.Provider value={{ m, setM, p }}>
      <div className={cx('sq-pagina nr', tela === 'leitor' && 'nr--leitor', tela === 'transicao' && 'nr--trans')}>
        <motion.div key={chave} initial={{ opacity: 0, y: tela === 'transicao' ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <Tela />
        </motion.div>
      </div>
    </Ctx.Provider>
  )
}
