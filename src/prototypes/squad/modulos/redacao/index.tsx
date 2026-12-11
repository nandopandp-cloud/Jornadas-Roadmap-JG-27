// Redação · atividade de texto enviada pelo professor (entrada → instruções → formato → escrever/foto/arquivo → envio → resultado).
// Atalhos: #/p/squad?screen=redacao.<id> (ids em TELAS).
import { useSquad } from '../../nucleo/estado'
import { useRedacao } from './comum'
import { Aguardando, Entrada, Instrucoes, Resultado, type VarEntrada } from './telas-entrada'
import { Arquivo, FotoTela, type VarArquivo, type VarFoto } from './telas-envio'
import { Editor, VerEnviada, type OverlayEditor, type VarEditor } from './telas-escrita'
import './redacao.css'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'entrada', rot: 'Entrada · com mensagem do professor' },
  { id: 'entrada-sem-mensagem', rot: 'Entrada · sem mensagem do professor' },
  { id: 'entrada-prazo-proximo', rot: 'Entrada · prazo próximo' },
  { id: 'entrada-andamento', rot: 'Entrada · rascunho salvo (Continuar)' },
  { id: 'entrada-encerrada', rot: 'Entrada · encerrada' },
  { id: 'genero', rot: 'Gaveta · gênero textual' },
  { id: 'instrucoes', rot: 'Instruções · proposta de redação' },
  { id: 'instrucoes-criterios', rot: 'Instruções · critérios de avaliação' },
  { id: 'formato', rot: 'Gaveta · como você quer fazer sua redação?' },
  { id: 'editor', rot: 'Editor · vazio' },
  { id: 'editor-abaixo', rot: 'Editor · abaixo do mínimo (300 caracteres)' },
  { id: 'editor-minimo', rot: 'Editor · mínimo atingido' },
  { id: 'editor-longo', rot: 'Editor · texto longo' },
  { id: 'editor-lacunas', rot: 'Editor · texto lido com trechos para completar' },
  { id: 'editor-sem-materiais', rot: 'Editor · sem materiais de apoio' },
  { id: 'ditado', rot: 'Ditado · gravando' },
  { id: 'ditado-transformando', rot: 'Ditado · transformando fala em texto' },
  { id: 'sem-microfone', rot: 'Ditado · sem acesso ao microfone' },
  { id: 'menu', rot: 'Menu de opções (⋯)' },
  { id: 'reportar', rot: 'Modal · reportar erro' },
  { id: 'sair', rot: 'Modal · sair da Redação' },
  { id: 'materiais', rot: 'Painel · materiais de apoio' },
  { id: 'orientacoes', rot: 'Painel · orientações e avaliação' },
  { id: 'enviar', rot: 'Modal · pronto pra enviar?' },
  { id: 'conexao', rot: 'Modal · conexão perdida' },
  { id: 'arquivo', rot: 'Arquivo · tela inicial' },
  { id: 'arquivo-enviando', rot: 'Arquivo · enviando' },
  { id: 'arquivo-falha', rot: 'Arquivo · falha ao carregar' },
  { id: 'arquivo-formato', rot: 'Arquivo · formato não aceito' },
  { id: 'arquivo-grande', rot: 'Arquivo · muito grande' },
  { id: 'arquivo-pronto', rot: 'Arquivo · envio concluído' },
  { id: 'arquivo-excluir', rot: 'Arquivo · excluir arquivo?' },
  { id: 'arquivo-lendo', rot: 'Arquivo · lendo o texto' },
  { id: 'arquivo-confira', rot: 'Arquivo · confira o seu texto' },
  { id: 'arquivo-parcial', rot: 'Arquivo · leitura parcial' },
  { id: 'arquivo-nada', rot: 'Arquivo · texto não identificado' },
  { id: 'arquivo-erro', rot: 'Arquivo · falha na leitura (tentativa 1 de 3)' },
  { id: 'arquivo-outro-jeito', rot: 'Arquivo · vamos tentar de outro jeito?' },
  { id: 'foto', rot: 'Foto · tela inicial' },
  { id: 'foto-escolha', rot: 'Foto · como você quer enviar a foto?' },
  { id: 'foto-permissao', rot: 'Foto · permitir câmera' },
  { id: 'foto-camera', rot: 'Foto · câmera' },
  { id: 'foto-sem-camera', rot: 'Foto · sem acesso à câmera' },
  { id: 'foto-fotos', rot: 'Foto · a foto ficou boa?' },
  { id: 'foto-zoom', rot: 'Foto · visualizador (zoom)' },
  { id: 'foto-lendo', rot: 'Foto · lendo a letra' },
  { id: 'foto-parcial', rot: 'Foto · leitura parcial' },
  { id: 'foto-confira', rot: 'Foto · confira o seu texto' },
  { id: 'foto-erro', rot: 'Foto · não deu para ler (tentativa 1 de 3)' },
  { id: 'foto-outro-jeito', rot: 'Foto · vamos tentar de outro jeito?' },
  { id: 'aguardando', rot: 'Resultado · enviada, correção em andamento' },
  { id: 'resultado', rot: 'Resultado · nota e critérios (correção na hora)' },
  { id: 'resultado-professor', rot: 'Resultado · revisada pelo professor' },
  { id: 'resultado-expirada', rot: 'Resultado · redação expirada' },
  { id: 'detalhes', rot: 'Gaveta · detalhes da atividade' },
  { id: 'enviada', rot: 'Redação enviada (leitura)' },
  { id: 'comentarios', rot: 'Redação enviada · comentários nos trechos' },
]

const EDITOR: Record<string, VarEditor> = { editor: 'vazio', 'editor-abaixo': 'abaixo', 'editor-minimo': 'minimo', 'editor-longo': 'longo', 'editor-lacunas': 'lacunas' }
const OVERLAY: Record<string, OverlayEditor> = {
  'editor-sem-materiais': 'sem-materiais',
  ditado: 'ditado',
  'ditado-transformando': 'transformando',
  'sem-microfone': 'sem-mic',
  menu: 'menu',
  reportar: 'reportar',
  sair: 'sair',
  materiais: 'materiais',
  orientacoes: 'orientacoes',
  enviar: 'enviar',
  conexao: 'conexao',
}

export default function Modulo() {
  const { rota, podeVoltar } = useSquad()
  const { e, expirada } = useRedacao()
  const t = rota.tela ?? ''
  // tela aberta direto por atalho (sem histórico) usa os dados de exemplo da variante
  const atalho = !podeVoltar

  if (!t || t === 'entrada') {
    if (e.enviada && !atalho) return <Resultado />
    if (expirada && !e.enviada) return <Resultado variante="expirada" />
    return <Entrada />
  }
  if (t.startsWith('entrada-')) return <Entrada variante={t.slice(8) as VarEntrada} />
  if (t === 'genero') return <Entrada genero />
  if (t === 'instrucoes') return <Instrucoes />
  if (t === 'instrucoes-criterios') return <Instrucoes aba="criterios" />
  if (t === 'formato') return <Instrucoes formato />

  if (t === 'editor') return <Editor variante={atalho ? 'vazio' : undefined} />
  if (EDITOR[t]) return <Editor variante={EDITOR[t]} />
  if (OVERLAY[t]) return <Editor overlay={OVERLAY[t]} variante={t === 'ditado' || t === 'ditado-transformando' ? 'minimo' : undefined} />

  if (t === 'arquivo') return <Arquivo />
  if (t.startsWith('arquivo-')) return <Arquivo variante={t.slice(8) as VarArquivo} />
  if (t === 'foto') return <FotoTela />
  if (t.startsWith('foto-')) return <FotoTela variante={t.slice(5) as VarFoto} />

  if (t === 'aguardando') return <Aguardando />
  if (t === 'resultado') return <Resultado />
  if (t === 'resultado-professor') return <Resultado variante="professor" />
  if (t === 'resultado-expirada') return <Resultado variante="expirada" />
  if (t === 'detalhes') return <Resultado detalhes />
  if (t === 'enviada') return <VerEnviada />
  if (t === 'comentarios') return <VerEnviada comentarios />
  return <Entrada />
}
