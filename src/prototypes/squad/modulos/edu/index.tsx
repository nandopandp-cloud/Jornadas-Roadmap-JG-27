// Edu (Edubot): página cheia com histórico de conversas (default) e o drawer PainelEdu, que a casca
// abre pelo robô da barra superior e o quiz abre em "Me ajuda".
import { useEffect, useRef, useState } from 'react'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Quiz, type Questao } from '../../quiz'
import { PaginaEdu, type UiInicial } from './pagina'
import { FALA_PAGINA, TODAS_CONVERSAS } from './dados'
import { ESTADO_EDU, type EstadoEdu } from './estado'
import './edu.css'

export { PainelEdu } from './painel'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'inicio', rot: 'Início com chats recentes' },
  { id: 'inicio-vazio', rot: 'Início com histórico vazio' },
  { id: 'inicio-recolhido', rot: 'Início com histórico recolhido' },
  { id: 'gravando', rot: 'Microfone: transcrição ao vivo' },
  { id: 'transcrito', rot: 'Microfone: transcrição concluída (enviar)' },
  { id: 'enviada', rot: 'Pergunta enviada: pensando e resposta em streaming' },
  { id: 'conversa', rot: 'Conversa: Ajuda com matemática' },
  { id: 'interrompida', rot: 'Resposta interrompida (versões 2/2)' },
  { id: 'titulo-menu', rot: 'Menu do título (renomear/excluir)' },
  { id: 'item-menu', rot: 'Menu de um chat no histórico' },
  { id: 'renomear', rot: 'Modal: mudar nome do chat' },
  { id: 'excluir', rot: 'Modal: excluir chat' },
  { id: 'feedback', rot: 'Modal de feedback (vazio)' },
  { id: 'feedback-preenchido', rot: 'Modal de feedback (preenchido)' },
  { id: 'ja-conversando', rot: 'Robô no topo: "Você já está conversando comigo!"' },
  { id: 'painel', rot: 'Drawer Edubot sobre a Home' },
  { id: 'painel-questao', rot: 'Drawer sobre uma questão: "Precisa de uma dica?"' },
  { id: 'painel-resposta', rot: 'Drawer: resumo da questão respondido' },
  { id: 'painel-ditado', rot: 'Drawer: ditado por voz' },
]

/** questão do Figma (Poderes/Quiz) usada para demonstrar o drawer sobre uma atividade */
const QUESTAO_POLUICAO: Questao = {
  id: 'edu-pol',
  tipo: 'multipla',
  disciplina: 'Ciências',
  apoio:
    'A poluição atmosférica é uma ameaça silenciosa que afeta diretamente a saúde humana. Os poluentes presentes no ar, como partículas finas, dióxido de enxofre, óxidos de nitrogênio e ozônio, são inalados diariamente por milhões de pessoas em todo o mundo.',
  img: 'poderes/questao-exemplo-poluicao',
  fonte: 'Fonte da imagem: https://br.pinterest.com/pin/705728204095982051. Acesso: 23/04/2024.',
  enunciado: 'Identifique a alternativa que demonstra um impacto na saúde da população causado pela poluição atmosférica.',
  alternativas: [
    { id: 'A', texto: 'A poluição atmosférica pode causar problemas respiratórios, como tosse, falta de ar, bronquite e agravamento da asma.' },
    { id: 'B', texto: 'A poluição atmosférica melhora a qualidade do ar e reduz os riscos de doenças respiratórias.' },
    { id: 'C', texto: 'A poluição atmosférica afeta apenas os animais e não causa impactos na saúde humana.' },
    { id: 'D', texto: 'A poluição atmosférica contribui apenas para o aumento da temperatura, sem relação com doenças.' },
  ],
  correta: 'A',
  topico: 'Poluição atmosférica e saúde',
}

/** prepara o estado do Edu e a UI inicial de cada atalho */
function preparar(t: string, v: EstadoEdu): UiInicial {
  const ui: UiInicial = {}
  v.recolhido = false
  if (t === 'inicio-vazio') {
    v.conversas = []
    v.atual = null
  }
  if (t === 'inicio-recolhido' || t === 'gravando' || t === 'transcrito') v.recolhido = true
  if (t === 'gravando') ui.ditar = true
  if (t === 'transcrito') ui.texto = FALA_PAGINA
  if (t === 'enviada') {
    v.atual = null
    ui.enviar = FALA_PAGINA
  }
  if (['conversa', 'interrompida', 'titulo-menu', 'renomear', 'excluir', 'feedback', 'feedback-preenchido', 'ja-conversando'].includes(t)) v.atual = 'c-mat'
  if (t === 'interrompida') {
    v.recolhido = true
    const cv = v.conversas.find((x) => x.id === 'c-mat')
    const m2 = cv?.msgs[1]
    if (m2?.versoes) {
      cv!.msgs = cv!.msgs.slice(0, 2)
      m2.versoes = [m2.versoes[0], 'Deixa eu tentar de outro jeito! 😊\n\nNa divisão com vírgula, o segredo é **não ter medo da vírgula**. Pensa em dinheiro: **R$ 6,40 dividido entre 2 amigos**. Cada um fica com…']
      m2.v = 1
      m2.interrompida = true
    }
  }
  if (t === 'titulo-menu') ui.menuTitulo = true
  if (t === 'item-menu') ui.menuItem = 'c-tab'
  if (t === 'renomear') {
    ui.renomear = 'c-mat'
    ui.nome = 'Ajuda com matemática na divisão com vírgula'
  }
  if (t === 'excluir') ui.excluir = 'c-mat'
  if (t === 'feedback' || t === 'feedback-preenchido') {
    ui.feedback = 'm4'
    const m4 = v.conversas.find((x) => x.id === 'c-mat')?.msgs.find((x) => x.id === 'm4')
    if (m4) m4.voto = 'nao'
  }
  if (t === 'feedback-preenchido') ui.feedbackTexto = 'A resposta foi genérica e não abordou minha dúvida. Parecia uma resposta automática, sem considerar o contexto que eu forneci. Esperava algo mais específico e útil.'
  return ui
}

export default function Edu() {
  const { rota } = useSquad()
  const t = rota.tela ?? 'inicio'
  if (t === 'painel') return <PainelSobreHome />
  if (t.startsWith('painel-')) return <PainelSobreQuestao demo={t.slice(7)} />
  return <PaginaComAtalho t={t} />
}

function PaginaComAtalho({ t }: { t: string }) {
  const { rota, abrirPainel } = useSquad()
  const [, setM] = useModulo<EstadoEdu>('edu', ESTADO_EDU)
  const [ui, setUi] = useState<UiInicial | null>(null)
  const feito = useRef(false)
  useEffect(() => {
    if (feito.current) return
    feito.current = true
    const id = rota.p?.id as string | undefined
    const aplicar = (v: EstadoEdu) => {
      // conversas do exemplo restauradas para atalhos (cada tela abre sozinha)
      if (t !== 'inicio' && t !== 'conversa') v.conversas = JSON.parse(JSON.stringify(TODAS_CONVERSAS))
      const u = preparar(t, v)
      if (id && v.conversas.some((x) => x.id === id)) v.atual = id
      if (t === 'inicio' && !id) v.atual = null
      return u
    }
    setM((v) => void aplicar(v))
    setUi(aplicar(JSON.parse(JSON.stringify(ESTADO_EDU))))
    if (t === 'ja-conversando') window.setTimeout(() => abrirPainel('edu'), 500)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (!ui) return null
  return <PaginaEdu ui={ui} />
}

/** atalho: drawer aberto sobre a Home (vai para a Home e abre o painel) */
function PainelSobreHome() {
  const { ir, abrirPainel } = useSquad()
  useEffect(() => {
    ir('home')
    const t = window.setTimeout(() => abrirPainel('edu'), 250)
    return () => void t
  }, [ir, abrirPainel])
  return null
}

/** atalho: drawer aberto sobre uma questão do quiz (modo tela cheia) */
function PainelSobreQuestao({ demo }: { demo: string }) {
  const { ir, abrirPainel } = useSquad()
  const [, setM] = useModulo<EstadoEdu>('edu', ESTADO_EDU)
  useEffect(() => {
    setM((v) => {
      v.demo = demo === 'questao' ? null : demo
      v.painel = { chave: '', msgs: [] }
    })
    const t = window.setTimeout(() => abrirPainel('edu'), 500)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="sq-pagina sq-pagina--larga" style={{ padding: 0 }}>
      <Quiz questoes={[QUESTAO_POLUICAO]} titulo="Treino · Poluição e saúde" etiqueta="Ciências" aoSair={() => ir('home')} aoTerminar={() => ir('home')} premiar={false} />
    </div>
  )
}
