// Treinos (Exploradores · Squad): Treino surpresa (roleta) e Treino por assunto (disciplina → ano → tópico → quiz).
// Também guarda a vitrine "Tipos de questão" do motor de quiz (treinos.tipos-de-questao).
import { useMemo, useState } from 'react'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Quiz } from '../../quiz'
import { sortear } from '../../quiz/banco'
import { ROLETA } from './dados'
import { Disciplinas, ESTADO_INICIAL, Explorar, Inicio, TopicoInterno, type EstadoTreinos } from './telas'
import { VITRINE } from '../../quiz/banco'
import { Vitrine, VitrineQuestao } from './vitrine'
import './treinos.css'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'inicio', rot: 'Treinos · início' },
  { id: 'roleta', rot: 'Treino surpresa · roleta girando (para sozinha em 2,6 s)' },
  { id: 'roleta-escolhido', rot: 'Treino surpresa · tópico escolhido' },
  { id: 'disciplinas', rot: 'Treino por assunto · disciplinas' },
  { id: 'disciplinas-busca', rot: 'Disciplinas · busca com resultados (“Mate”)' },
  { id: 'disciplinas-vazia', rot: 'Disciplinas · busca vazia' },
  { id: 'ano', rot: 'Gaveta de ano escolar (Matemática)' },
  { id: 'explorar', rot: 'Explorar · Matemática 6º ano (sem treinos)' },
  { id: 'explorar-aberto', rot: 'Explorar · acordeão aberto' },
  { id: 'explorar-com-treinos', rot: 'Explorar · “Você já fez 38 treinos!”' },
  { id: 'explorar-busca', rot: 'Explorar · busca com resultados (“núm”)' },
  { id: 'explorar-vazia', rot: 'Explorar · busca vazia' },
  { id: 'topico', rot: 'Tópico interno · Porcentagem' },
  { id: 'topico-descontos', rot: 'Tópico interno · 2º nível (Descontos)' },
  { id: 'quiz', rot: 'Quiz do treino (Matemática · Frações)' },
  { id: 'conclusao', rot: 'Conclusão do treino (intermediário)' },
  { id: 'conclusao-ruim', rot: 'Conclusão do treino (ruim)' },
  { id: 'conclusao-excelente', rot: 'Conclusão do treino (excelente)' },
  { id: 'tipos-de-questao', rot: 'Vitrine · todos os tipos de questão do quiz' },
  ...VITRINE.map((v) => ({ id: `tipo.${v.id}`, rot: `Questão isolada · ${v.rot}` })),
]

/** quiz de um tópico do treino */
function TelaQuiz({ disc, topico, ano, previa }: { disc: string; topico: string; ano: string; previa?: ('certa' | 'errada' | 'parcial')[] }) {
  const { tela, voltar, podeVoltar } = useSquad()
  const [, setM] = useModulo<EstadoTreinos>('treinos', ESTADO_INICIAL)
  const [questoes] = useState(() => sortear(disc, 5))
  const chave = `${disc
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')}-${ano}`
  return (
    <Quiz
      questoes={questoes}
      titulo={`Treino · ${topico}`}
      etiqueta={disc}
      topico={topico}
      rotuloFinal="Voltar para Treinos"
      previa={previa}
      demo
      aoSair={() => (podeVoltar ? voltar() : tela('inicio'))}
      aoTerminar={() => {
        if (!previa)
          setM((m) => {
            m.feitos[chave] = (m.feitos[chave] ?? 0) + 1
          })
        tela('disciplinas')
      }}
    />
  )
}

export default function Modulo() {
  const { rota } = useSquad()
  const p = (rota.p ?? {}) as Record<string, string | number | undefined>
  const t = rota.tela ?? 'inicio'
  const str = (k: string, padrao: string) => (typeof p[k] === 'string' && p[k] ? (p[k] as string) : padrao)
  const escolhido = useMemo(() => ROLETA.findIndex((x) => x.topico === 'Vida em sociedade'), [])

  if (t.startsWith('tipo.')) return <VitrineQuestao key={t} id={t.slice(5)} />
  switch (t) {
    case 'roleta':
      return <Inicio key="roleta" roleta />
    case 'roleta-escolhido':
      return <Inicio key="roleta-e" roleta fixo={escolhido} />
    case 'disciplinas':
      return <Disciplinas key="d" />
    case 'disciplinas-busca':
      return <Disciplinas key="db" buscaInicial="Mate" />
    case 'disciplinas-vazia':
      return <Disciplinas key="dv" buscaInicial="Astronomia quântica" />
    case 'ano':
      return <Disciplinas key="da" anoDe="matematica" />
    case 'explorar':
    case 'explorar-aberto':
    case 'explorar-com-treinos':
    case 'explorar-busca':
    case 'explorar-vazia':
      return (
        <Explorar
          key={t + JSON.stringify(p)}
          discId={str('disc', 'matematica')}
          ano={str('ano', '6º')}
          abertoInicial={t === 'explorar-aberto' ? 'numeros-e-operacoes' : (p.aberto as string | undefined)}
          feitosForcado={t === 'explorar-com-treinos' ? 38 : undefined}
          buscaInicial={t === 'explorar-busca' ? 'núm' : t === 'explorar-vazia' ? 'dinossauros' : ''}
        />
      )
    case 'topico':
    case 'topico-descontos':
      return <TopicoInterno key={t + JSON.stringify(p)} discId={str('disc', 'matematica')} ano={str('ano', '6º')} topicoId={str('topico', t === 'topico-descontos' ? 'descontos' : 'porcentagem')} />
    case 'quiz':
      return <TelaQuiz key={JSON.stringify(p)} disc={str('disc', 'Matemática')} topico={str('topico', 'Frações')} ano={str('ano', '6º')} />
    case 'conclusao':
      return <TelaQuiz key="c" disc="Matemática" topico="Frações" ano="6º" previa={['certa', 'certa', 'certa', 'errada', 'errada']} />
    case 'conclusao-ruim':
      return <TelaQuiz key="cr" disc="Ciências da Natureza" topico="Sistema solar" ano="6º" previa={['errada', 'certa', 'errada', 'errada', 'errada']} />
    case 'conclusao-excelente':
      return <TelaQuiz key="ce" disc="História" topico="Egito Antigo" ano="6º" previa={['certa', 'certa', 'certa', 'certa', 'certa']} />
    case 'tipos-de-questao':
      return <Vitrine />
    default:
      return <Inicio key="i" />
  }
}
