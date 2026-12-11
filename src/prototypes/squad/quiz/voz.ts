// Voz do quiz: leitura em voz alta (speechSynthesis pt-BR) com fallback por tempo estimado.
import { useCallback, useEffect, useRef, useState } from 'react'

export const temVoz = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'

let atual: { parar: () => void } | null = null

/** fala o texto em pt-BR; chama aoFim quando termina (ou após um tempo estimado, se o navegador não avisar) */
export function falar(texto: string, aoFim?: () => void, devagar = false) {
  atual?.parar()
  let acabou = false
  const fim = () => {
    if (acabou) return
    acabou = true
    window.clearTimeout(t)
    if (atual === ctrl) atual = null
    aoFim?.()
  }
  // estimativa: ~14 caracteres por segundo (mais devagar no ditado)
  const t = window.setTimeout(fim, 600 + texto.length * (devagar ? 110 : 70))
  const ctrl = {
    parar: () => {
      if (temVoz()) window.speechSynthesis.cancel()
      fim()
    },
  }
  atual = ctrl
  if (temVoz()) {
    try {
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(texto)
      u.lang = 'pt-BR'
      u.rate = devagar ? 0.75 : 1
      const voz = window.speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith('pt'))
      if (voz) u.voice = voz
      u.onend = fim
      u.onerror = fim
      window.speechSynthesis.speak(u)
    } catch {
      /* sem voz: fica só o tempo estimado */
    }
  }
  return ctrl
}

export function pararVoz() {
  atual?.parar()
}

/** estado de um botão de áudio: tocando ou não */
export function useFala() {
  const [tocando, setTocando] = useState(false)
  const ctrl = useRef<{ parar: () => void } | null>(null)
  const tocar = useCallback((texto: string, devagar = false) => {
    setTocando(true)
    ctrl.current = falar(texto, () => setTocando(false), devagar)
  }, [])
  const parar = useCallback(() => {
    ctrl.current?.parar()
    setTocando(false)
  }, [])
  useEffect(() => () => ctrl.current?.parar(), [])
  return { tocando, tocar, parar }
}
