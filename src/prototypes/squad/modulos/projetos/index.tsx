// Projetos · projeto em grupo enviado pelo professor (visão geral → 4 tarefas → conclusão) + Ambiente do grupo.
// Atalhos: #/p/squad?screen=projetos.<id> (ids em TELAS).
import { useEffect } from 'react'
import { useSquad } from '../../nucleo/estado'
import { estadoDe, useProjeto, type EstadoProjeto } from './comum'
import { QuizTopico, T1, T2, T3, T4, type VarT2, type VarT3 } from './telas-tarefas'
import { Grupo, VisaoGeral } from './telas-visao'
import './projetos.css'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'visao', rot: 'Visão geral · início (0%)' },
  { id: 'visao-25', rot: 'Visão geral · Tarefa 1 concluída (25%)' },
  { id: 'visao-50', rot: 'Visão geral · Tarefa 2 concluída (50%)' },
  { id: 'visao-75', rot: 'Visão geral · Tarefa 3 concluída (75%)' },
  { id: 'topicos', rot: 'Gaveta · tópicos avaliados' },
  { id: 't1', rot: 'Tarefa 1 · em andamento' },
  { id: 't1-passo1', rot: 'Tarefa 1 · passo 1 concluído' },
  { id: 't1-todos', rot: 'Tarefa 1 · todos os passos marcados' },
  { id: 't1-finalizado', rot: 'Tarefa 1 · finalizada (consulta)' },
  { id: 't2', rot: 'Tarefa 2 · estado inicial' },
  { id: 't2-carregando', rot: 'Tarefa 2 · carregando' },
  { id: 't2-erro', rot: 'Tarefa 2 · falha ao carregar' },
  { id: 't2-carregado', rot: 'Tarefa 2 · arquivo carregado' },
  { id: 't2-dois', rot: 'Tarefa 2 · mais de um arquivo' },
  { id: 't2-excluir', rot: 'Tarefa 2 · excluir este arquivo?' },
  { id: 't2-confirmar', rot: 'Tarefa 2 · quer mesmo enviar?' },
  { id: 't2-entregue', rot: 'Tarefa 2 · entrega concluída' },
  { id: 't3', rot: 'Tarefa 3 · emoção (inicial)' },
  { id: 't3-emocao', rot: 'Tarefa 3 · “Foi incrível!”' },
  { id: 't3-ruim', rot: 'Tarefa 3 · “Foi ruim”' },
  { id: 't3-pergunta', rot: 'Tarefa 3 · pergunta 1 (inicial)' },
  { id: 't3-gravando', rot: 'Tarefa 3 · pergunta 1 gravando' },
  { id: 't3-preenchida', rot: 'Tarefa 3 · pergunta 1 preenchida' },
  { id: 't3-apagar', rot: 'Tarefa 3 · apagar texto?' },
  { id: 't3-pergunta-2', rot: 'Tarefa 3 · pergunta 2 preenchida' },
  { id: 't4', rot: 'Tarefa 4 · não iniciado' },
  { id: 't4-andamento', rot: 'Tarefa 4 · em andamento' },
  { id: 't4-concluido', rot: 'Tarefa 4 · tópicos completos' },
  { id: 't4-quiz', rot: 'Tarefa 4 · quiz do tópico' },
  { id: 'conclusao', rot: 'Modal · você concluiu o projeto!' },
  { id: 'concluido', rot: 'Visão geral · concluído (100%)' },
  { id: 'detalhes', rot: 'Gaveta · detalhes da atividade' },
  { id: 'expirado', rot: 'Prazo expirado · com respostas' },
  { id: 'expirado-sem-resposta', rot: 'Prazo expirado · sem resposta' },
  { id: 'grupo', rot: 'Ambiente do grupo · fechado' },
  { id: 'grupo-aberto', rot: 'Ambiente do grupo · com arquivos' },
  { id: 'grupo-vazio', rot: 'Ambiente do grupo · nenhum arquivo' },
  { id: 'grupo-mural', rot: 'Ambiente do grupo · mural' },
  { id: 'grupo-tarefas', rot: 'Ambiente do grupo · tarefas' },
]

/** estado inicial de cada atalho (aberto direto, sem histórico) */
function semente(t: string): EstadoProjeto | null {
  if (t === 'visao' || t === 'topicos' || t === 't1' || t === 't1-passo1' || t === 't1-todos') return estadoDe(0)
  if (t === 'visao-25' || t.startsWith('t1-') || t.startsWith('grupo') || t === 't2' || t.startsWith('t2-')) return estadoDe(t === 't2-entregue' ? 50 : 25)
  if (t === 'visao-50' || t === 't3' || t.startsWith('t3-')) return estadoDe(50)
  if (t === 'visao-75' || t === 't4') return estadoDe(75)
  if (t === 't4-andamento' || t === 't4-quiz') return estadoDe(75, { topicos: [50, 0] })
  if (t === 't4-concluido') return estadoDe(75, { topicos: [100, 100] })
  if (t === 'conclusao') return estadoDe(100, { celebrar: true })
  if (t === 'concluido' || t === 'detalhes') return estadoDe(100)
  if (t === 'expirado') return estadoDe(50, { expirado: true })
  if (t === 'expirado-sem-resposta') return estadoDe(0, { expirado: true })
  return null
}

export default function Modulo() {
  const { rota, podeVoltar } = useSquad()
  const { p, existe, mudar } = useProjeto()
  const t = rota.tela ?? 'visao'
  const s = !podeVoltar && !p.semeado ? semente(t) : null

  useEffect(() => {
    if (s) mudar((v) => void Object.assign(v, s))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (s && !existe) return null

  if (t === 'visao' || t.startsWith('visao-') || t === 'conclusao' || t === 'concluido' || t.startsWith('expirado')) return <VisaoGeral />
  if (t === 'topicos') return <VisaoGeral gaveta="topicos" />
  if (t === 'detalhes') return <VisaoGeral gaveta="detalhes" />
  if (t === 't1') return <T1 />
  if (t === 't1-passo1') return <T1 variante="passo1" />
  if (t === 't1-todos') return <T1 variante="todos" />
  if (t === 't1-finalizado') return <T1 />
  if (t === 't2') return <T2 />
  if (t.startsWith('t2-')) return <T2 variante={t.slice(3) as VarT2} />
  if (t === 't3') return <T3 />
  if (t.startsWith('t3-')) return <T3 variante={t.slice(3) as VarT3} />
  if (t === 't4') return <T4 />
  if (t === 't4-andamento' || t === 't4-concluido') return <T4 />
  if (t === 't4-quiz') return <QuizTopico />
  if (t === 'grupo') return <Grupo />
  if (t === 'grupo-aberto') return <Grupo aberto="bruno" />
  if (t === 'grupo-vazio') return <Grupo aberto="julia" />
  if (t === 'grupo-mural') return <Grupo aba="mural" />
  if (t === 'grupo-tarefas') return <Grupo aba="tarefas" />
  return <VisaoGeral />
}
