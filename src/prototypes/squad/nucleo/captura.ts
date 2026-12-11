// Captura real de mídia na Squad (só APIs nativas do navegador, sem dependências):
// - useFala: ditado (fala → texto) com Web Speech API em pt-BR
// - useGravador: grava áudio do microfone (MediaRecorder) e devolve uma URL para ouvir
// - useCamera: abre a câmera (getUserMedia), mostra o vídeo e tira fotos (blob + URL)
// - lerQr: lê QR Code de um <video> com o BarcodeDetector nativo (quando o navegador tiver)
// - lerTextoArquivo: extrai o texto de .txt e .docx (zip lido com DecompressionStream)
// Nada é inventado: o que aparece na tela é exatamente o que o estudante falou, gravou ou fotografou.
import { useCallback, useEffect, useRef, useState } from 'react'

/* ------------------------------------------------------------------ ditado */
type Reconhecedor = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}
const Reconhecimento = (): (new () => Reconhecedor) | undefined => {
  const w = window as unknown as { SpeechRecognition?: new () => Reconhecedor; webkitSpeechRecognition?: new () => Reconhecedor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}
export const falaSuportada = () => typeof window !== 'undefined' && !!Reconhecimento()

export type ErroCaptura = 'sem-suporte' | 'sem-permissao' | 'sem-dispositivo' | 'sem-fala' | 'rede' | 'outro'

const erroFala = (e: string): ErroCaptura =>
  e === 'not-allowed' || e === 'service-not-allowed' ? 'sem-permissao' : e === 'no-speech' ? 'sem-fala' : e === 'audio-capture' ? 'sem-dispositivo' : e === 'network' ? 'rede' : 'outro'

/**
 * Ditado em tempo real. `texto` = tudo o que já foi reconhecido como final nesta sessão;
 * `parcial` = o trecho que ainda está sendo ouvido. `aoFinal` recebe cada trecho final.
 */
export function useFala(aoFinal?: (trecho: string) => void) {
  const [ouvindo, setOuvindo] = useState(false)
  const [texto, setTexto] = useState('')
  const [parcial, setParcial] = useState('')
  const [erro, setErro] = useState<ErroCaptura | null>(null)
  const rec = useRef<Reconhecedor | null>(null)
  const cb = useRef(aoFinal)
  cb.current = aoFinal

  const parar = useCallback(() => {
    rec.current?.stop()
  }, [])

  const iniciar = useCallback(() => {
    const R = Reconhecimento()
    setErro(null)
    if (!R) {
      setErro('sem-suporte')
      return false
    }
    rec.current?.abort()
    const r = new R()
    r.lang = 'pt-BR'
    r.continuous = true
    r.interimResults = true
    r.onresult = (e) => {
      let inter = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]
        const t = res[0].transcript
        if (res.isFinal) {
          const limpo = t.trim()
          if (limpo) {
            setTexto((v) => (v ? `${v} ${limpo}` : limpo))
            cb.current?.(limpo)
          }
        } else inter += t
      }
      setParcial(inter.trim())
    }
    r.onerror = (e) => {
      if (e.error === 'aborted' || rec.current !== r) return
      setErro(erroFala(e.error))
    }
    r.onend = () => {
      // uma sessão antiga (abortada) não pode desligar a sessão nova
      if (rec.current !== r) return
      setOuvindo(false)
      setParcial('')
      rec.current = null
    }
    rec.current = r
    setTexto('')
    setParcial('')
    try {
      r.start()
      setOuvindo(true)
      return true
    } catch {
      setErro('outro')
      return false
    }
  }, [])

  useEffect(() => () => rec.current?.abort(), [])

  return { suportado: falaSuportada(), ouvindo, texto, parcial, erro, iniciar, parar, limparErro: () => setErro(null) }
}

/* ------------------------------------------------------------------ gravador */
const erroMidia = (e: unknown): ErroCaptura => {
  const n = (e as { name?: string })?.name
  return n === 'NotAllowedError' || n === 'SecurityError' ? 'sem-permissao' : n === 'NotFoundError' || n === 'OverconstrainedError' || n === 'NotReadableError' || n === 'AbortError' ? 'sem-dispositivo' : 'outro'
}
export const midiaSuportada = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia

/** grava o áudio do microfone; `url` toca exatamente o que foi gravado */
export function useGravador() {
  const [gravando, setGravando] = useState(false)
  const [url, setUrl] = useState<string | null>(null)
  const [blob, setBlob] = useState<Blob | null>(null)
  const [segundos, setSegundos] = useState(0)
  const [erro, setErro] = useState<ErroCaptura | null>(null)
  const [nivel, setNivel] = useState(0)
  const mr = useRef<MediaRecorder | null>(null)
  const fluxo = useRef<MediaStream | null>(null)
  const pedacos = useRef<Blob[]>([])
  const relogio = useRef<number | null>(null)
  const anim = useRef<number | null>(null)
  const ctxAudio = useRef<AudioContext | null>(null)

  const soltar = () => {
    fluxo.current?.getTracks().forEach((t) => t.stop())
    fluxo.current = null
    if (relogio.current) window.clearInterval(relogio.current)
    if (anim.current) cancelAnimationFrame(anim.current)
    ctxAudio.current?.close().catch(() => {})
    ctxAudio.current = null
    setNivel(0)
  }

  const iniciar = useCallback(async () => {
    setErro(null)
    if (!midiaSuportada() || typeof MediaRecorder === 'undefined') {
      setErro('sem-suporte')
      return false
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true })
      fluxo.current = s
      pedacos.current = []
      const m = new MediaRecorder(s)
      m.ondataavailable = (e) => e.data.size && pedacos.current.push(e.data)
      m.onstop = () => {
        const b = new Blob(pedacos.current, { type: m.mimeType || 'audio/webm' })
        setBlob(b)
        setUrl((u) => {
          if (u) URL.revokeObjectURL(u)
          return URL.createObjectURL(b)
        })
        setGravando(false)
        soltar()
      }
      mr.current = m
      m.start()
      setSegundos(0)
      setGravando(true)
      relogio.current = window.setInterval(() => setSegundos((v) => v + 1), 1000)
      // nível do microfone para a animação das ondas
      try {
        const ac = new AudioContext()
        ctxAudio.current = ac
        const an = ac.createAnalyser()
        an.fftSize = 256
        ac.createMediaStreamSource(s).connect(an)
        const dados = new Uint8Array(an.frequencyBinCount)
        const passo = () => {
          an.getByteFrequencyData(dados)
          setNivel(dados.reduce((a, b) => a + b, 0) / dados.length / 255)
          anim.current = requestAnimationFrame(passo)
        }
        passo()
      } catch {
        /* sem nível, segue gravando */
      }
      return true
    } catch (e) {
      setErro(erroMidia(e))
      soltar()
      return false
    }
  }, [])

  const parar = useCallback(() => {
    if (mr.current && mr.current.state !== 'inactive') mr.current.stop()
  }, [])

  const descartar = useCallback(() => {
    parar()
    setUrl((u) => {
      if (u) URL.revokeObjectURL(u)
      return null
    })
    setBlob(null)
    setSegundos(0)
  }, [parar])

  useEffect(
    () => () => {
      if (mr.current && mr.current.state !== 'inactive') mr.current.stop()
      soltar()
    },
    [],
  )

  return { gravando, url, blob, segundos, nivel, erro, iniciar, parar, descartar, limparErro: () => setErro(null) }
}

/* ------------------------------------------------------------------ câmera */
export type Foto = { url: string; blob: Blob; largura: number; altura: number }

/**
 * Abre a câmera enquanto `ativa` for true. Ligue `videoRef` a um <video autoPlay playsInline muted>.
 * `fotografar()` devolve exatamente o quadro que está na tela.
 */
export function useCamera(ativa: boolean, frente = false) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [pronta, setPronta] = useState(false)
  const [erro, setErro] = useState<ErroCaptura | null>(null)
  const [lado, setLado] = useState<'user' | 'environment'>(frente ? 'user' : 'environment')
  const fluxo = useRef<MediaStream | null>(null)

  useEffect(() => {
    if (!ativa) return
    let vivo = true
    setPronta(false)
    setErro(null)
    if (!midiaSuportada()) {
      setErro('sem-suporte')
      return
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: lado }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false })
      .then((s) => {
        if (!vivo) return s.getTracks().forEach((t) => t.stop())
        fluxo.current = s
        const v = videoRef.current
        if (v) {
          v.srcObject = s
          v.onloadedmetadata = () => {
            v.play().catch(() => {})
            setPronta(true)
          }
        }
      })
      .catch((e) => vivo && setErro(erroMidia(e)))
    return () => {
      vivo = false
      fluxo.current?.getTracks().forEach((t) => t.stop())
      fluxo.current = null
      setPronta(false)
    }
  }, [ativa, lado])

  const fotografar = useCallback(async (): Promise<Foto | null> => {
    const v = videoRef.current
    if (!v || !v.videoWidth) return null
    const c = document.createElement('canvas')
    c.width = v.videoWidth
    c.height = v.videoHeight
    c.getContext('2d')!.drawImage(v, 0, 0)
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.92))
    if (!blob) return null
    return { url: URL.createObjectURL(blob), blob, largura: c.width, altura: c.height }
  }, [])

  const virar = useCallback(() => setLado((l) => (l === 'user' ? 'environment' : 'user')), [])

  return { videoRef, pronta, erro, fotografar, virar, lado }
}

/* ------------------------------------------------------------------ QR Code */
type Detector = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> }
export const qrSuportado = () => typeof window !== 'undefined' && 'BarcodeDetector' in window

/** procura um QR Code no vídeo a cada 300 ms; chama `aoLer` com o conteúdo lido */
export function useLeitorQr(video: React.RefObject<HTMLVideoElement | null>, ativo: boolean, aoLer: (valor: string) => void) {
  const cb = useRef(aoLer)
  cb.current = aoLer
  useEffect(() => {
    if (!ativo || !qrSuportado()) return
    const D = (window as unknown as { BarcodeDetector: new (o: { formats: string[] }) => Detector }).BarcodeDetector
    let det: Detector
    try {
      det = new D({ formats: ['qr_code'] })
    } catch {
      return
    }
    let vivo = true
    const t = window.setInterval(async () => {
      const v = video.current
      if (!vivo || !v || v.readyState < 2) return
      try {
        const r = await det.detect(v)
        if (vivo && r[0]?.rawValue) {
          vivo = false
          cb.current(r[0].rawValue)
        }
      } catch {
        /* quadro ilegível, tenta o próximo */
      }
    }, 300)
    return () => {
      vivo = false
      window.clearInterval(t)
    }
  }, [video, ativo])
}

/* ------------------------------------------------------------------ texto de arquivos */
/** extrai o texto de .txt e .docx; devolve null quando o formato não pode ser lido no navegador */
export async function lerTextoArquivo(arq: File): Promise<string | null> {
  const nome = arq.name.toLowerCase()
  if (arq.type.startsWith('text/') || nome.endsWith('.txt')) return (await arq.text()).trim()
  if (nome.endsWith('.docx')) return lerDocx(await arq.arrayBuffer())
  return null
}

async function lerDocx(buf: ArrayBuffer): Promise<string | null> {
  const xml = await arquivoDoZip(buf, 'word/document.xml')
  if (!xml) return null
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
  const pars = Array.from(doc.getElementsByTagNameNS(W, 'p'))
  const linhas = pars.map((p) =>
    Array.from(p.getElementsByTagNameNS(W, '*'))
      .map((n) => (n.localName === 't' ? n.textContent ?? '' : n.localName === 'tab' ? '\t' : n.localName === 'br' ? '\n' : ''))
      .join(''),
  )
  return linhas.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

/** lê um arquivo de dentro de um .zip (diretório central + inflate nativo) */
async function arquivoDoZip(buf: ArrayBuffer, alvo: string): Promise<string | null> {
  const dv = new DataView(buf)
  const u8 = new Uint8Array(buf)
  // fim do diretório central
  let fim = -1
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) {
      fim = i
      break
    }
  }
  if (fim < 0) return null
  const total = dv.getUint16(fim + 10, true)
  let p = dv.getUint32(fim + 16, true)
  const dec = new TextDecoder()
  for (let k = 0; k < total; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) return null
    const metodo = dv.getUint16(p + 10, true)
    const tamComp = dv.getUint32(p + 20, true)
    const nLen = dv.getUint16(p + 28, true)
    const xLen = dv.getUint16(p + 30, true)
    const cLen = dv.getUint16(p + 32, true)
    const local = dv.getUint32(p + 42, true)
    const nome = dec.decode(u8.subarray(p + 46, p + 46 + nLen))
    if (nome === alvo) {
      const lnLen = dv.getUint16(local + 26, true)
      const lxLen = dv.getUint16(local + 28, true)
      const ini = local + 30 + lnLen + lxLen
      const dados = u8.subarray(ini, ini + tamComp)
      if (metodo === 0) return dec.decode(dados)
      if (metodo !== 8 || typeof DecompressionStream === 'undefined') return null
      const s = new Blob([dados]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
      return await new Response(s).text()
    }
    p += 46 + nLen + xLen + cLen
  }
  return null
}

/** mensagem amigável para cada erro de captura */
export const MSG_ERRO: Record<ErroCaptura, [string, string]> = {
  'sem-suporte': ['Seu navegador não tem esse recurso', 'Tente pelo Google Chrome ou Safari atualizado.'],
  'sem-permissao': ['Sem acesso ao dispositivo', 'Libere o acesso nas configurações do navegador e tente de novo.'],
  'sem-dispositivo': ['Não encontramos o dispositivo', 'Confira se o microfone ou a câmera estão conectados.'],
  'sem-fala': ['Não ouvimos nada', 'Fale perto do microfone e tente de novo.'],
  rede: ['Sem conexão', 'O ditado precisa de internet. Confira sua conexão.'],
  outro: ['Não deu certo', 'Tente de novo em alguns instantes.'],
}
