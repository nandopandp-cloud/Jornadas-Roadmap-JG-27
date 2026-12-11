// Leitura do texto da redação a partir do que o estudante enviou — sempre o conteúdo real:
// - .txt e .docx: texto extraído no navegador (nucleo/captura → lerTextoArquivo)
// - fotos (JPG/PNG): OCR em português com tesseract.js (carregado só quando precisa)
// - PDF: texto embutido com pdfjs-dist; PDF escaneado (sem texto) → cada página vira imagem e passa no OCR
// `lerTextoImagem` devolve null só quando a leitura falha (ex.: sem internet para baixar o idioma);
// nesse caso a tela mostra a transcrição de exemplo com o selo abaixo.

export const SELO_EXEMPLO = 'Transcrição de exemplo · não conseguimos ler o arquivo agora'

type Trabalhador = { recognize: (img: Blob | HTMLCanvasElement) => Promise<{ data: { text: string } }>; terminate: () => Promise<unknown> }
let ocr: Promise<Trabalhador> | null = null

/** um único trabalhador de OCR em português, criado na primeira leitura */
function trabalhador(): Promise<Trabalhador> {
  if (!ocr) {
    ocr = import('tesseract.js')
      .then(({ createWorker }) => createWorker('por') as unknown as Promise<Trabalhador>)
      .catch((e) => {
        ocr = null
        throw e
      })
  }
  return ocr
}

/** limpa o texto do OCR: junta quebras dentro do parágrafo e mantém as linhas em branco */
function arrumar(t: string): string {
  return t
    .replace(/\r/g, '')
    .split(/\n{2,}/)
    .map((p) => p.replace(/-\n(?=\p{Ll})/gu, '').replace(/\s*\n\s*/g, ' ').replace(/[ \t]{2,}/g, ' ').trim())
    .filter(Boolean)
    .join('\n\n')
}

async function lerPdf(arq: Blob): Promise<string> {
  const pdfjs = await import('pdfjs-dist')
  const { default: workerUrl } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await arq.arrayBuffer()) }).promise
  const paginas: string[] = []
  for (let n = 1; n <= doc.numPages; n++) {
    const pg = await doc.getPage(n)
    const tc = await pg.getTextContent()
    const txt = tc.items.map((it) => ('str' in it ? it.str + (it.hasEOL ? '\n' : '') : '')).join('')
    if (txt.trim()) {
      paginas.push(txt)
      continue
    }
    // página escaneada: desenha e passa no OCR
    const vp = pg.getViewport({ scale: 2 })
    const c = document.createElement('canvas')
    c.width = vp.width
    c.height = vp.height
    await pg.render({ canvas: c, canvasContext: c.getContext('2d')!, viewport: vp }).promise
    const w = await trabalhador()
    paginas.push((await w.recognize(c)).data.text)
  }
  return paginas.join('\n\n')
}

/** texto lido de uma foto ou PDF; null = a leitura falhou */
export async function lerTextoImagem(arquivo: Blob): Promise<string | null> {
  try {
    if (arquivo.type === 'application/pdf') return arrumar(await lerPdf(arquivo))
    const w = await trabalhador()
    return arrumar((await w.recognize(arquivo)).data.text)
  } catch (e) {
    console.warn('Leitura automática falhou', e)
    return null
  }
}

/** arquivos reais escolhidos/fotografados nesta sessão (url → conteúdo), para a leitura */
export const CONTEUDOS = new Map<string, Blob>()
