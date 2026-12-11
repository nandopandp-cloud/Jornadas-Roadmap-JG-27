// Biblioteca (Exploradores): consulta livre por disciplina → ano → assunto → tópico, com Resumo (leitor em
// tela cheia, 6 seções) e Treino (motor de quiz). Atalhos: #/p/squad?screen=biblioteca.<id> (veja TELAS).
import { useEffect } from 'react'
import { useSquad } from '../../nucleo/estado'
import { useBib } from './comum'
import { semearExemplo, type EstadoBib } from './dados'
import { Leitor } from './leitor'
import { Home } from './telas-home'
import { AssuntoTela, Disciplina, ResultadoTela, TopicoTela, TreinoTela } from './telas-navegacao'
import './biblioteca.css'

type Variante = { base: string; rot: string; p?: Record<string, unknown>; semente?: (m: EstadoBib) => void }

const DEC = 'comparacao-decimais'
const faixa = (n: number) => Array.from({ length: n }, (_, i) => i)
/** progresso do tópico do Figma (Comparação e ordenação de números decimais) */
const decimais = (lidas: number, treino?: boolean) => (m: EstadoBib) => {
  m.topicos[DEC] = { vistas: faixa(lidas), atual: Math.min(lidas, 5), quando: Date.now(), ...(treino ? { treino: { acertos: 4, total: 5, pontos: 80 } } : {}) }
}

/** cada atalho = tela base + parâmetros + (opcional) progresso de exemplo aplicado uma vez */
const VARIANTES: Record<string, Variante> = {
  inicio: { base: 'inicio', rot: 'Home · primeiro acesso' },
  'inicio-progresso': { base: 'inicio', rot: 'Home · com progresso (Continue estudando)', semente: semearExemplo },
  busca: { base: 'inicio', rot: 'Busca global · resultados ("Números")', p: { q: 'Números' } },
  'busca-vazia': { base: 'inicio', rot: 'Busca global · sem resultados', p: { q: 'Materialidade Quântica' } },
  ano: { base: 'inicio', rot: 'Modal · escolha um ano escolar', p: { anoDe: 'matematica' } },
  disciplina: { base: 'disciplina', rot: 'Disciplina · Matemática 6º ano (acordeões fechados)' },
  'disciplina-aberta': { base: 'disciplina', rot: 'Disciplina · acordeões abertos', p: { abertas: 'todas' } },
  'disciplina-progresso': { base: 'disciplina', rot: 'Disciplina · Continue estudando + Números aberto', p: { abertas: ['numeros'] }, semente: semearExemplo },
  'disciplina-busca': { base: 'disciplina', rot: 'Disciplina · busca com resultados', p: { q: 'Numer' } },
  'disciplina-busca-vazia': { base: 'disciplina', rot: 'Disciplina · busca vazia', p: { q: 'Números Interpolairis' } },
  'disciplina-geografia': { base: 'disciplina', rot: 'Disciplina · Geografia 6º ano', p: { disc: 'geografia', abertas: 'todas' } },
  'disciplina-em-breve': { base: 'disciplina', rot: 'Disciplina · ano em breve (História 8º)', p: { disc: 'historia', ano: 8 } },
  assunto: { base: 'assunto', rot: 'Assunto · Sistemas de numeração decimal' },
  'assunto-progresso': {
    base: 'assunto',
    rot: 'Assunto · com progresso e tópico concluído',
    semente: (m) => {
      semearExemplo(m)
      decimais(6, true)(m)
    },
  },
  'assunto-em-breve': { base: 'assunto', rot: 'Assunto · em breve (Frações)', p: { assunto: 'fracoes' } },
  topico: { base: 'topico', rot: 'Tópico · progresso 0 (Comece agora!)' },
  'topico-parcial': { base: 'topico', rot: 'Tópico · progresso parcial', semente: decimais(1) },
  'topico-resumo-feito': { base: 'topico', rot: 'Tópico · resumo concluído (6/7)', semente: decimais(6) },
  'topico-completo': { base: 'topico', rot: 'Tópico · completo (7/7)', semente: decimais(6, true) },
  'topico-concluido': { base: 'topico', rot: 'Modal · tópico concluído', p: { fim: 1 }, semente: decimais(6, true) },
  resumo: { base: 'resumo', rot: 'Resumo · 1 Introdução', p: { secao: 0 } },
  'resumo-secao2': { base: 'resumo', rot: 'Resumo · 2 Comparando', p: { secao: 1 }, semente: decimais(1) },
  'resumo-secao3': { base: 'resumo', rot: 'Resumo · 3 Ordenando', p: { secao: 2 }, semente: decimais(2) },
  'resumo-reta': { base: 'resumo', rot: 'Resumo · 4 Reta numérica', p: { secao: 3 }, semente: decimais(3) },
  'resumo-faq': { base: 'resumo', rot: 'Resumo · 5 Perguntas frequentes', p: { secao: 4 }, semente: decimais(4) },
  'resumo-video': { base: 'resumo', rot: 'Resumo · 6 Vídeo', p: { secao: 5 }, semente: decimais(5) },
  'resumo-menu': { base: 'resumo', rot: 'Resumo · menu ⋯ aberto', p: { secao: 0, menu: true } },
  'resumo-sumario': { base: 'resumo', rot: 'Resumo · sumário aberto', p: { secao: 2, sumario: true }, semente: decimais(2) },
  'resumo-sair': { base: 'resumo', rot: 'Resumo · modal sair', p: { secao: 1, sair: true }, semente: decimais(1) },
  'resumo-reportar': { base: 'resumo', rot: 'Resumo · reportar erro', p: { secao: 0, reportar: true } },
  'resumo-ajuda': { base: 'resumo', rot: 'Resumo · me ajuda', p: { secao: 0, ajuda: true } },
  'resumo-concluido': { base: 'resumo', rot: 'Resumo · modal concluído', p: { secao: 5, concluido: true }, semente: decimais(6) },
  'resumo-outra-disciplina': { base: 'resumo', rot: 'Resumo · Geografia (A paisagem ao longo do tempo)', p: { topico: 'paisagem-tempo', secao: 0 } },
  treino: { base: 'treino', rot: 'Treino · quiz do tópico' },
  resultado: { base: 'resultado', rot: 'Resultado do treino', semente: decimais(6, true) },
}

export const TELAS: { id: string; rot: string }[] = Object.entries(VARIANTES).map(([id, v]) => ({ id, rot: v.rot }))

export default function Biblioteca() {
  const { rota, podeVoltar } = useSquad()
  const [m, setM] = useBib()
  const id = rota.tela ?? 'inicio'
  const v = VARIANTES[id] ?? { base: id, rot: id }
  const p = { ...(v.p ?? {}), ...(rota.p ?? {}) }
  // o progresso de exemplo só vale para quem abriu o atalho direto (não para a navegação interna)
  const precisa = !!v.semente && !podeVoltar && !m.semeado.includes(id)

  useEffect(() => {
    if (!precisa) return
    setM((x) => {
      x.semeado ??= []
      v.semente!(x)
      x.semeado.push(id)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [precisa, id])

  if (precisa) return null
  const chave = `${id}:${JSON.stringify(rota.p ?? {})}`
  switch (v.base) {
    case 'disciplina':
      return <Disciplina key={chave} p={p} />
    case 'assunto':
      return <AssuntoTela key={chave} p={p} />
    case 'topico':
      return <TopicoTela key={chave} p={p} />
    case 'resumo':
      return <Leitor key={chave} p={p} />
    case 'treino':
      return <TreinoTela key={chave} p={p} />
    case 'resultado':
      return <ResultadoTela key={chave} p={p} />
    default:
      return <Home key={chave} p={p} />
  }
}
