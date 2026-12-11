// Vitrine do motor de quiz: lista todos os tipos de questão e abre cada um isolado (revisão de design).
import { motion } from 'framer-motion'
import { ArrowRight, ListChecks, PlayCircle } from 'lucide-react'
import { useSquad } from '../../nucleo/estado'
import { Botao, Cabecalho, Selo } from '../../nucleo/ui'
import { Quiz } from '../../quiz'
import { EXEMPLOS, VITRINE } from '../../quiz/banco'
import type { Questao } from '../../quiz/tipos'

const ROT_TIPO: Record<Questao['tipo'], string> = {
  multipla: 'multipla',
  'verdadeiro-falso': 'verdadeiro-falso',
  relacione: 'relacione',
  ordenar: 'ordenar',
  classificar: 'classificar',
  discursiva: 'discursiva',
  fluencia: 'fluencia',
  ditado: 'ditado',
}

export function Vitrine() {
  const { tela, ir } = useSquad()
  const grupos = Array.from(new Set(VITRINE.map((v) => v.grupo)))
  return (
    <div className="sq-pagina tr-pagina">
      <Cabecalho
        titulo="Tipos de questão"
        sub="Vitrine do motor de quiz: abra cada modelo do Figma isolado para revisar estados, feedback, solução e conclusão."
        trilha={[{ rot: 'Início', ir: () => ir('home') }, { rot: 'Treinos', ir: () => tela('inicio') }, { rot: 'Tipos de questão' }]}
        acoes={
          <div className="tr-vit__acoes">
            <Botao v="contorno" ic={<ListChecks />} onClick={() => tela('tipo.todos-avaliacao')}>
              Modo avaliação
            </Botao>
            <Botao ic={<PlayCircle />} onClick={() => tela('tipo.todos')}>
              Todos em sequência
            </Botao>
          </div>
        }
      />
      {grupos.map((g) => (
        <section key={g} className="tr-vit__grupo">
          <h2 className="tr-h2">{g}</h2>
          <div className="tr-vit__grade">
            {VITRINE.filter((v) => v.grupo === g).map((v, i) => {
              const q = EXEMPLOS[v.id]
              return (
                <motion.button key={v.id} type="button" className="tr-vit__card" onClick={() => tela(`tipo.${v.id}`)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                  <Selo cor="cinza">{ROT_TIPO[q.tipo]}</Selo>
                  <b>{v.rot}</b>
                  <span className="tr-vit__enun">{q.enunciado}</span>
                  <span className="tr-vit__abrir">
                    Abrir <ArrowRight />
                  </span>
                </motion.button>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

export function VitrineQuestao({ id }: { id: string }) {
  const { tela } = useSquad()
  const todos = id === 'todos' || id === 'todos-avaliacao'
  const questoes = todos ? VITRINE.filter((v) => v.id !== 'flu-mic-negado').map((v) => EXEMPLOS[v.id]) : EXEMPLOS[id] ? [EXEMPLOS[id]] : [EXEMPLOS['me-texto']]
  const rot = VITRINE.find((v) => v.id === id)?.rot ?? 'Todos os tipos'
  const volta = () => tela('tipos-de-questao')
  return (
    <Quiz
      questoes={questoes}
      titulo={`Vitrine · ${rot}`}
      topico={todos ? 'Todos os tipos de questão' : questoes[0].topico}
      modo={id === 'todos-avaliacao' ? 'avaliacao' : 'treino'}
      rotuloFinal="Voltar para a vitrine"
      premiar={false}
      demo
      aoSair={volta}
      aoTerminar={volta}
    />
  )
}
