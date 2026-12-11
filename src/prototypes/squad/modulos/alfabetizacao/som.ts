// Planeta Alfa · áudio: fala com efeito karaokê (speechSynthesis pt-BR) e música de fundo gerada (WebAudio).
import { useCallback, useEffect, useRef, useState } from 'react'

const temVoz = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'

let pararAtual: (() => void) | null = null

/** para qualquer fala do Planeta Alfa */
export function calar() {
  pararAtual?.()
  pararAtual = null
  try {
    if (temVoz()) window.speechSynthesis.cancel()
  } catch {
    /* sem voz */
  }
}

/**
 * fala o texto em pt-BR (rate 0,85). `aoPalavra(i)` marca a palavra i (karaokê).
 * Usa onboundary quando o navegador avisa; sem voz/sem boundary, avança 380 ms por palavra.
 */
export function falarKaraoke(texto: string, aoPalavra: (i: number) => void, aoFim: () => void) {
  calar()
  const palavras = texto.split(/\s+/).filter(Boolean)
  // posição inicial de cada palavra no texto (para casar com charIndex do onboundary)
  const inicios: number[] = []
  let pos = 0
  for (const p of palavras) {
    const k = texto.indexOf(p, pos)
    inicios.push(k)
    pos = k + p.length
  }
  let i = -1
  let veioBoundary = false
  let timer = 0
  let espera = 0
  let acabou = false
  const fim = () => {
    if (acabou) return
    acabou = true
    window.clearInterval(timer)
    window.clearTimeout(espera)
    aoPalavra(-1)
    aoFim()
  }
  const porTempo = () => {
    timer = window.setInterval(() => {
      if (veioBoundary) return
      i++
      if (i >= palavras.length) {
        if (!temVoz() || !window.speechSynthesis.speaking) fim()
        return
      }
      aoPalavra(i)
    }, 380)
  }
  pararAtual = () => {
    acabou = true
    window.clearInterval(timer)
    window.clearTimeout(espera)
    aoPalavra(-1)
  }
  if (temVoz()) {
    try {
      const u = new SpeechSynthesisUtterance(texto)
      u.lang = 'pt-BR'
      u.rate = 0.85
      const voz = window.speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith('pt'))
      if (voz) u.voice = voz
      u.onboundary = (e) => {
        if (e.name && e.name !== 'word') return
        veioBoundary = true
        window.clearInterval(timer)
        let k = inicios.findIndex((s, j) => e.charIndex >= s && (j === inicios.length - 1 || e.charIndex < inicios[j + 1]))
        if (k < 0) k = i + 1
        i = k
        aoPalavra(i)
      }
      u.onend = fim
      u.onerror = fim
      window.speechSynthesis.speak(u)
      espera = window.setTimeout(() => {
        if (!veioBoundary) porTempo()
      }, 700)
      // garantia: se o navegador nunca avisar o fim
      window.setTimeout(fim, 2500 + palavras.length * 700)
      return
    } catch {
      /* cai no tempo */
    }
  }
  porTempo()
}

/** fala simples (missões): chama aoFim ao terminar */
export function falar(texto: string, aoFim?: () => void) {
  calar()
  let acabou = false
  const fim = () => {
    if (acabou) return
    acabou = true
    aoFim?.()
  }
  const t = window.setTimeout(fim, 800 + texto.length * 75)
  pararAtual = () => {
    window.clearTimeout(t)
    fim()
  }
  if (!temVoz()) return
  try {
    const u = new SpeechSynthesisUtterance(texto)
    u.lang = 'pt-BR'
    u.rate = 0.85
    const voz = window.speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith('pt'))
    if (voz) u.voice = voz
    u.onend = () => {
      window.clearTimeout(t)
      fim()
    }
    window.speechSynthesis.speak(u)
  } catch {
    /* só o tempo */
  }
}

/** botão de áudio: tocando ou não (tocar de novo para) */
export function useFalaSimples() {
  const [tocando, setTocando] = useState(false)
  const vivo = useRef(true)
  useEffect(() => {
    vivo.current = true
    return () => {
      vivo.current = false
      calar()
    }
  }, [])
  const alternar = useCallback(
    (texto: string) => {
      if (tocando) {
        calar()
        setTocando(false)
        return
      }
      setTocando(true)
      falar(texto, () => vivo.current && setTocando(false))
    },
    [tocando],
  )
  const tocar = useCallback((texto: string) => {
    setTocando(true)
    falar(texto, () => vivo.current && setTocando(false))
  }, [])
  return { tocando, alternar, tocar }
}

/* ------------------------------------------------------------------ música de fundo */
// Melodia suave em loop (pentatônica, triângulo + seno), feita na hora — sem arquivo de áudio.
let ctx: AudioContext | null = null
let mestre: GainNode | null = null
let laco = 0
let proxima = 0
let passo = 0

const MELODIA = [0, 4, 7, 9, 7, 4, 2, 4, 0, 2, 4, 7, 9, 12, 9, 7]
const BAIXO = [0, 0, -5, -5, -3, -3, -5, -5]
const freq = (semi: number) => 261.63 * Math.pow(2, semi / 12)

function nota(f: number, t: number, dur: number, vol: number, tipo: OscillatorType) {
  if (!ctx || !mestre) return
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = tipo
  o.frequency.value = f
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.04)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(mestre)
  o.start(t)
  o.stop(t + dur + 0.05)
}

export function musicaTocando() {
  return laco !== 0
}

export function ligarMusica() {
  if (laco) return
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    ctx = ctx ?? new AC()
    void ctx.resume()
    mestre = ctx.createGain()
    mestre.gain.value = 0.0001
    mestre.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 1.2)
    mestre.connect(ctx.destination)
    proxima = ctx.currentTime + 0.1
    passo = 0
    const batida = 0.42
    laco = window.setInterval(() => {
      if (!ctx) return
      while (proxima < ctx.currentTime + 0.6) {
        const m = MELODIA[passo % MELODIA.length]
        if (passo % 4 !== 3) nota(freq(m), proxima, batida * 1.6, 0.05, 'triangle')
        if (passo % 2 === 0) nota(freq(BAIXO[(passo / 2) % BAIXO.length] - 12), proxima, batida * 2.2, 0.04, 'sine')
        proxima += batida
        passo++
      }
    }, 150)
  } catch {
    laco = 0
  }
}

export function desligarMusica() {
  window.clearInterval(laco)
  laco = 0
  if (ctx && mestre) {
    const g = mestre
    try {
      g.gain.cancelScheduledValues(ctx.currentTime)
      g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), ctx.currentTime)
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4)
      window.setTimeout(() => g.disconnect(), 500)
    } catch {
      /* nada */
    }
  }
  mestre = null
}
