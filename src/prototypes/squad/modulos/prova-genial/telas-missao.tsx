// Tela inicial da Prova Genial (missão não iniciada / continuar prova) e escolha da matéria.
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, TriangleAlert } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Arte, Barra, Botao, Cabecalho, cx } from '../../nucleo/ui'
import { CardProfessor, Estat, Folha, Hero, Hexagono, ModalPG, Topicos, Zoom } from './comum'
import { useConcluir } from './tela-questao'
import { LIMITE_SAIDAS, duracaoTxt, materiasDa, respondida, resumoMaterias, tempoTxt, type Ctl } from './dados'

/** começa (ou retoma) a prova numa questão */
export function useComecar({ prova, s, mudar, irTela }: Ctl) {
  const { set } = useSquad()
  return (inicio?: number) => {
    const novo = s.status === 'nao-iniciada'
    mudar((x) => {
      if (novo) {
        x.status = 'andamento'
        x.fimEm = Date.now() + prova.duracao * 1000
      }
      if (inicio !== undefined) x.atual = inicio
    })
    if (novo)
      set((c) => {
        const at = c.atividades.find((a) => a.id === (prova.atividade ?? prova.id))
        if (at && at.status !== 'concluida') at.status = 'andamento'
      })
    irTela('questao')
  }
}

export function TelaMissao(ctl: Ctl) {
  const { prova, s, irTela, camada0 } = ctl
  const { voltar, podeVoltar, ir } = useSquad()
  const [topicos, setTopicos] = useState(camada0 === 'topicos')
  const [zoom, setZoom] = useState<string | null>(null)
  const comecar = useComecar(ctl)
  const concluir = useConcluir(prova, s, ctl.mudar, irTela)
  const andamento = s.status === 'andamento'
  const multi = materiasDa(prova).length > 1
  const [agora, setAgora] = useState(() => Date.now())
  useEffect(() => {
    if (!andamento) return
    const t = window.setInterval(() => setAgora(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [andamento])
  const restante = Math.max(0, Math.round((s.fimEm - agora) / 1000))
  const feitas = prova.questoes.filter((q) => respondida(q, s.respostas[q.id])).length

  const iniciar = () => {
    if (andamento) return comecar()
    if (multi) return irTela('materias')
    comecar(0)
  }

  return (
    <div className="sq-pagina pg-missao">
      <Hero titulo={prova.titulo} />
      <div className="pg-col">
        <CardProfessor prova={prova} onTopicos={() => setTopicos(true)} onZoom={setZoom} />

        <div className="pg-estats">
          <Estat emoji="⭐" valor={`${prova.valor} pontos`} rotulo="Valor da Prova" />
          <Estat arte="quiz/icone-questoes-certo-errado" valor={andamento ? `${feitas} de ${prova.questoes.length}` : `${prova.questoes.length} questões`} rotulo={andamento ? 'Questões respondidas' : 'Quantidade de Questões'} />
          <Estat arte="poderes/icone-cronometro" valor={andamento ? <span className={cx(restante <= 1800 && 'pg-vermelho')}>{tempoTxt(restante)}</span> : duracaoTxt(prova.duracao)} rotulo={andamento ? 'Tempo restante' : 'Tempo da prova'} />
        </div>

        <motion.div className={cx('pg-antifraude', s.saidas > 0 && 'pg-antifraude--saiu')} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Arte n="prova-genial/alerta-antifraude" />
          <span>
            <b>Alerta antifraude!</b>
            Evite sair da prova. O tempo continuará correndo e saídas excessivas podem bloquear a avaliação.
            {s.saidas > 0 && (
              <em>
                <TriangleAlert /> Você já saiu {s.saidas} de {LIMITE_SAIDAS} vezes.{s.saidas === LIMITE_SAIDAS - 1 && ' Na próxima saída, a prova será bloqueada e enviada.'}
              </em>
            )}
          </span>
        </motion.div>
      </div>

      <div className="pg-rodape">
        <Botao v="contorno" ic={<ArrowLeft />} onClick={() => (podeVoltar ? voltar() : ir('escolas'))}>
          Voltar
        </Botao>
        <Botao icFim={<ArrowRight />} onClick={iniciar}>
          {andamento ? 'Continuar prova' : 'Começar'}
        </Botao>
      </div>

      <Folha aberta={topicos} onFechar={() => setTopicos(false)} rotulo="Tópicos avaliados">
        <Topicos prova={prova} />
      </Folha>
      <Zoom img={zoom} onFechar={() => setZoom(null)} />
      <ModalPG aberto={andamento && restante <= 0} tom="alerta" arte="prova-genial/despertador-tempo-esgotado" titulo="Tempo esgotado!" texto="O tempo da prova acabou enquanto você estava fora. Vamos enviar as respostas que você já marcou.">
        <Botao cheio onClick={() => concluir('tempo', 0)}>
          Entendi!
        </Botao>
      </ModalPG>
    </div>
  )
}

export function TelaMaterias(ctl: Ctl) {
  const { prova, s, irTela } = ctl
  const { ir } = useSquad()
  const comecar = useComecar(ctl)
  const lista = resumoMaterias(prova, s)
  const [sel, setSel] = useState(lista[0]?.d.id)
  const escolhida = lista.find((l) => l.d.id === sel)
  return (
    <div className="sq-pagina pg-materias">
      <Cabecalho
        trilha={[{ rot: 'Início', ir: () => ir('home') }, { rot: 'Escolas', ir: () => ir('escolas') }, { rot: prova.titulo, ir: () => irTela('missao') }, { rot: 'Matérias' }]}
        titulo="Por qual matéria você quer começar?"
        sub="Esta prova tem questões de várias matérias. Você pode trocar de matéria quando quiser pela lista de questões. O tempo começa a contar assim que você entrar."
        voltar={() => irTela('missao')}
      />
      <div className="pg-mat__grade" role="radiogroup" aria-label="Matérias">
        {lista.map((l, i) => {
          const on = sel === l.d.id
          return (
            <motion.button
              key={l.d.id}
              type="button"
              role="radio"
              aria-checked={on}
              className={cx('pg-mat', on && 'pg-mat--sel')}
              style={{ ['--c' as string]: l.d.cor }}
              onClick={() => setSel(l.d.id)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i }}
            >
              {on && (
                <span className="pg-pcard__ok">
                  <Check />
                </span>
              )}
              <Hexagono d={l.d} t="g" />
              <b>{l.d.nome}</b>
              <span className="pg-mat__top">{l.topico}</span>
              <span className="pg-mat__n">
                {l.total} {l.total === 1 ? 'questão' : 'questões'} · {l.feitas} respondida{l.feitas === 1 ? '' : 's'}
              </span>
              <Barra valor={l.feitas} max={l.total} cor={l.d.cor} />
            </motion.button>
          )
        })}
      </div>
      <div className="pg-rodape">
        <Botao v="contorno" ic={<ArrowLeft />} onClick={() => irTela('missao')}>
          Voltar
        </Botao>
        <Botao icFim={<ArrowRight />} disabled={!escolhida} onClick={() => escolhida && comecar(escolhida.inicio)}>
          Começar por {escolhida?.d.nome.split(' ')[0] ?? '…'}
        </Botao>
      </div>
    </div>
  )
}
