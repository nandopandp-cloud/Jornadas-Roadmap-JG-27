// Leitura do texto da redação a partir do que o estudante enviou.
// - .txt e .docx: texto real, extraído no navegador (nucleo/captura → lerTextoArquivo)
// - imagens (fotos) e PDF: ainda sem OCR. `lerTextoImagem` fica isolada aqui para receber a
//   leitura automática depois; enquanto devolver null, a tela mostra a transcrição de exemplo
//   com o selo "Transcrição de exemplo · leitura automática em breve".

export const SELO_EXEMPLO = 'Transcrição de exemplo · leitura automática em breve'

/** texto lido de uma foto ou PDF; null = ainda não sabemos ler este formato */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function lerTextoImagem(_arquivo: Blob): Promise<string | null> {
  return null
}

/** arquivos reais escolhidos/fotografados nesta sessão (url → conteúdo), para a leitura */
export const CONTEUDOS = new Map<string, Blob>()
