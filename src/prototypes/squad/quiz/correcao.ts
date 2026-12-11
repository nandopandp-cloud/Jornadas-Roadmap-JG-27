// Regras do motor: resposta inicial, quando dá para responder e a correção de cada tipo de questão.
import type { Questao } from './tipos'

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Valor = any

export type Correcao = {
  certa: boolean
  parcial?: boolean
  /** fluência: a fala não foi compreendida (não gasta a questão) */
  naoCompreendido?: boolean
  /** discursiva: retorno personalizado da "IA" */
  retorno?: string
  /** fluência: a gravação real do estudante (URL local para ouvir e duração em segundos) */
  gravacao?: { url: string; segundos: number }
  /** fluência: transcrição real do que foi lido (quando o navegador faz reconhecimento de fala) */
  transcricao?: string
  /** fluência sem transcrição: o resultado é uma avaliação de exemplo do protótipo, não do que foi lido */
  exemplo?: boolean
}

export const LETRAS = 'ABCDEFGHIJ'

/** normaliza para comparar textos (minúsculas, sem espaços extras e sem pontuação nas pontas) */
export const normal = (s: string) =>
  s
    .toLocaleLowerCase('pt-BR')
    .replace(/[.,;:!?¿¡"“”'…—–-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
/** sem acentos (para a "IA" da discursiva) */
export const semAcento = (s: string) => normal(s).normalize('NFD').replace(/[̀-ͯ]/g, '')

/* ---------- embaralhar de forma estável (mesma ordem a cada render) ---------- */
function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}
export function embaralhar<T>(lista: T[], semente: string): T[] {
  let a = hash(semente) || 1
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const r = [...lista]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

/** ordem inicial da lista a ordenar: embaralhada e nunca igual à correta */
export function ordemInicial(q: Extract<Questao, { tipo: 'ordenar' }>) {
  const ids = q.itens.map((i) => i.id)
  let r = embaralhar(ids, q.id)
  if (r.join() === q.ordem.join()) r = [...r.slice(1), r[0]]
  return r
}

export function valorInicial(q: Questao): Valor {
  switch (q.tipo) {
    case 'multipla':
      return null
    case 'verdadeiro-falso':
      return {}
    case 'relacione':
      return [] as [string, string][]
    case 'ordenar':
      return q.modo === 'frase' ? [] : ordemInicial(q)
    case 'classificar':
      return {}
    case 'discursiva':
      return ''
    case 'fluencia':
      return { estado: 'pronto' }
    case 'ditado':
      return q.nivel === 'palavra' ? Array.from({ length: [...q.resposta].length }, () => '') : ''
  }
}

/** já dá para apertar RESPONDER? */
export function completo(q: Questao, v: Valor): boolean {
  switch (q.tipo) {
    case 'multipla':
      return !!v
    case 'verdadeiro-falso':
      return q.afirmacoes.every((a) => typeof v?.[a.id] === 'boolean')
    case 'relacione':
      return Array.isArray(v) && v.length === q.pares.length
    case 'ordenar':
      return Array.isArray(v) && v.length === q.itens.length
    case 'classificar':
      return q.itens.every((i) => !!v?.[i.id])
    case 'discursiva':
      return typeof v === 'string' && v.trim().length >= 3
    case 'fluencia':
      return v?.estado === 'enviar' && !!v?.url
    case 'ditado':
      return q.nivel === 'palavra' ? Array.isArray(v) && v.every((l: string) => l.trim()) : typeof v === 'string' && v.trim().length > 0
  }
}

/** sem transcrição, a fluência do protótipo alterna correta → incorreta → não compreendido (avaliação de exemplo) */
let cicloFluencia = 0

/** fluência: compara a transcrição real com o texto esperado (palavras em comum) */
function corrigirFluencia(q: Extract<Questao, { tipo: 'fluencia' }>, v: Valor): Correcao {
  const gravacao = v?.url ? { url: v.url as string, segundos: (v.segundos as number) ?? 0 } : undefined
  const transcricao = typeof v?.transcricao === 'string' ? v.transcricao.trim() : ''
  if (transcricao) {
    const pal = (t: string) => semAcento(t.toLowerCase()).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean)
    const esperado = pal(q.modelo === 'duas-palavras' && q.imagens ? q.imagens.map((i) => i.rotulo).join(' ') : q.texto)
    const lido = new Set(pal(transcricao))
    const taxa = esperado.length ? esperado.filter((w) => lido.has(w)).length / esperado.length : 0
    return { certa: taxa >= 0.7, gravacao, transcricao }
  }
  const r = cicloFluencia++ % 3
  if (r === 2) return { certa: false, naoCompreendido: true, gravacao, exemplo: true }
  return { certa: r === 0, gravacao, exemplo: true }
}

export function corrigir(q: Questao, v: Valor): Correcao {
  switch (q.tipo) {
    case 'multipla':
      return { certa: v === q.correta }
    case 'verdadeiro-falso':
      return { certa: q.afirmacoes.every((a) => v?.[a.id] === a.verdadeira) }
    case 'relacione':
      return { certa: (v as [string, string][]).length === q.pares.length && (v as [string, string][]).every(([e, d]) => e === d) }
    case 'ordenar':
      return { certa: (v as string[]).join('|') === q.ordem.join('|') }
    case 'classificar':
      return { certa: q.itens.every((i) => v?.[i.id] === i.grupo) }
    case 'discursiva':
      return corrigirDiscursiva(q, v)
    case 'fluencia':
      return corrigirFluencia(q, v)
    case 'ditado': {
      if (q.nivel === 'palavra') return { certa: (v as string[]).join('').toLocaleUpperCase('pt-BR') === q.resposta.toLocaleUpperCase('pt-BR') }
      return { certa: normal(v) === normal(q.resposta) }
    }
  }
}

/** "IA" simulada: procura as palavras-chave (sinônimos com |) e monta um retorno personalizado */
function corrigirDiscursiva(q: Extract<Questao, { tipo: 'discursiva' }>, texto: string): Correcao {
  const t = semAcento(texto)
  const achou = q.chaves.filter((c) => c.split('|').some((s) => t.includes(semAcento(s))))
  const faltou = q.chaves.filter((c) => !achou.includes(c))
  const nome = (c: string) => c.split('|')[0]
  const lista = (l: string[]) => (l.length <= 1 ? l.map(nome).join('') : `${l.slice(0, -1).map(nome).join(', ')} e ${nome(l[l.length - 1])}`)
  const taxa = q.chaves.length ? achou.length / q.chaves.length : 0
  if (taxa >= 0.6)
    return {
      certa: true,
      retorno: `Muito bem! Sua resposta explicou a ideia central e citou ${lista(achou)}.${faltou.length ? ` Para ficar completa, você ainda poderia comentar ${lista(faltou)}.` : ' Ficou completa!'}`,
    }
  if (achou.length > 0)
    return {
      certa: false,
      parcial: true,
      retorno: `Você acertou parte da ideia: falou de ${lista(achou)}. Mas sua resposta ficou incompleta — faltou explicar ${lista(faltou)}.`,
    }
  return {
    certa: false,
    retorno: `Sua resposta não tratou dos pontos principais da pergunta. Revise a solução e repare em ${lista(q.chaves.slice(0, 3))}.`,
  }
}

/** texto que o botão "LER QUESTÃO" fala */
export function textoParaLer(q: Questao) {
  const partes = [q.apoio, q.enunciado]
  if (q.tipo === 'multipla') q.alternativas.forEach((a, i) => a.texto && partes.push(`${LETRAS[i]}: ${a.texto}`))
  if (q.tipo === 'verdadeiro-falso' && q.afirmacoes.length > 1) q.afirmacoes.forEach((a) => partes.push(a.texto))
  if (q.tipo === 'fluencia' && q.modelo !== 'palavra' && q.modelo !== 'duas-palavras') partes.push(q.texto)
  return partes.filter(Boolean).join('. ')
}
