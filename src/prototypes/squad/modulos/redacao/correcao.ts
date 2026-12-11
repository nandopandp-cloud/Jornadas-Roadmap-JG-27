// Contagem do texto e correção simulada "da IA" (feita na hora, a partir do próprio texto).
import { COMENTARIOS_EXEMPLO, CRITERIOS, EXEMPLOS, LACUNA } from './dados'

export type Comentario = { trecho: string; texto: string }
export type Correcao = { notas: number[]; comentarios: Comentario[] }

const RE_PALAVRA = /[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu

export const temLacuna = (t: string) => t.includes(LACUNA)
export const contarLacunas = (t: string) => t.split(LACUNA).length - 1

export function contar(texto: string) {
  const limpo = texto.split(LACUNA).join(' ')
  const palavras = (limpo.match(RE_PALAVRA) ?? []).length
  const paragrafos = texto.split(/\n+/).filter((l) => l.trim()).length
  return { palavras, paragrafos, caracteres: limpo.trim().length }
}

export const rotuloContagem = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`

/** barra de nível do tamanho do texto (por caracteres) */
export function nivelTamanho(caracteres: number) {
  if (caracteres >= 3200) return { rot: 'Muito longo', cor: '#1a73e8', p: 100 }
  if (caracteres >= 1200) return { rot: 'Perfeito', cor: '#2fb36b', p: 60 + ((caracteres - 1200) / 2000) * 40 }
  if (caracteres >= 600) return { rot: 'Quase lá', cor: '#f5a524', p: 35 + ((caracteres - 600) / 600) * 25 }
  if (caracteres >= 1) return { rot: 'Muito curto', cor: '#e5484d', p: 4 + (caracteres / 600) * 31 }
  return { rot: 'Vamos começar', cor: '#c3c9c9', p: 0 }
}

const CONECTIVOS = [
  'além disso',
  'por isso',
  'portanto',
  'porém',
  'no entanto',
  'entretanto',
  'contudo',
  'assim',
  'por exemplo',
  'em primeiro lugar',
  'por outro lado',
  'dessa forma',
  'ou seja',
  'também',
  'pois',
  'porque',
  'logo',
  'então',
  'mas',
  'enfim',
  'por fim',
  'afinal',
]
const OPINIAO = ['na minha opinião', 'eu acho', 'acho que', 'acredito', 'penso que', 'defendo', 'considero', 'a meu ver', 'para mim']
const TEMA = ['celular', 'escola', 'aula', 'estud', 'professor', 'aparelho', 'turma', 'colega']

const frases = (t: string) =>
  t
    .split(/(?<=[.!?])\s+|\n+/)
    .map((f) => f.trim())
    .filter(Boolean)

/** correção simulada: tema/opinião, parágrafos, tamanho, conectivos e cuidado com a escrita */
export function corrigir(texto: string): Correcao {
  // o exemplo do Figma (texto médio) sempre dá 2+2+2+1+0 = 7
  if (texto.trim() === EXEMPLOS.medio.trim()) return { notas: [2, 2, 2, 1, 0], comentarios: COMENTARIOS_EXEMPLO }
  const baixo = texto.toLowerCase()
  const { palavras, paragrafos } = contar(texto)
  const fs = frases(texto)

  const temaOk = TEMA.filter((k) => baixo.includes(k)).length
  const opiniao = OPINIAO.some((k) => baixo.includes(k))
  const c1 = (temaOk >= 2 ? 1 : 0) + (opiniao ? 1 : 0)

  const c2 = paragrafos >= 3 ? 2 : paragrafos === 2 ? 1 : 0

  const exemplo = baixo.includes('por exemplo') || baixo.includes('imagine')
  const c3 = palavras >= 180 || (palavras >= 120 && exemplo) ? 2 : palavras >= 80 ? 1 : 0

  const usados = CONECTIVOS.filter((k) => new RegExp(`(^|[^\\p{L}])${k}([^\\p{L}]|$)`, 'u').test(baixo)).length
  const c4 = usados >= 5 ? 2 : usados >= 2 ? 1 : 0

  const maiusculas = fs.filter((f) => /^[“"(]?[\p{Lu}\d]/u.test(f)).length / Math.max(1, fs.length)
  const media = palavras / Math.max(1, fs.length)
  const pontuado = /[.!?]\s*$/.test(texto.trim())
  const c5 = temLacuna(texto) ? 0 : maiusculas >= 0.9 && media <= 28 && pontuado ? 2 : maiusculas >= 0.6 && media <= 40 ? 1 : 0

  return { notas: [c1, c2, c3, c4, c5], comentarios: comentar(fs) }
}

/** até 3 trechos comentados (frases de pelo menos 40 caracteres) */
function comentar(fs: string[]): Comentario[] {
  const longas = fs.filter((f) => f.length >= 40)
  const out: Comentario[] = []
  const usar = (f: string | undefined, texto: string) => {
    if (f && !out.some((o) => o.trecho === f)) out.push({ trecho: f, texto })
  }
  const tem = (f: string, l: string[]) => l.some((k) => f.toLowerCase().includes(k))
  usar(
    longas.find((f) => tem(f, OPINIAO)),
    'Aqui a sua opinião aparece com clareza. Isso ajuda o leitor a entender o que você vai defender.',
  )
  usar(
    longas.find((f) => tem(f, ['por exemplo', 'imagine'])),
    'Bom exemplo! Ele mostra na prática o que você está defendendo e deixa o argumento mais forte.',
  )
  usar(
    longas.find((f) => tem(f, ['por isso', 'portanto', 'além disso', 'por outro lado'])),
    'A palavra de ligação deixa claro como esta ideia se conecta com a anterior. Continue usando esse recurso.',
  )
  if (out.length < 3 && longas.length) usar(longas[longas.length - 1], 'Releia esta frase com atenção à pontuação: dividir em duas frases pode deixar a ideia mais clara.')
  if (out.length < 3 && longas.length > 1) usar(longas[0], 'Bom começo! Tente apresentar a sua opinião já na primeira frase.')
  return out.slice(0, 3)
}

export const somar = (notas: number[]) => notas.reduce((a, b) => a + b, 0)

export function mensagemNota(n: number) {
  if (n >= 9) return 'Excelente! Seu texto convence e está muito bem escrito.'
  if (n >= 7) return 'Muito bem! Veja os critérios para chegar ainda mais longe.'
  if (n >= 5) return 'Bom começo! Os comentários mostram o que dá para melhorar.'
  return 'Vamos melhorar juntos! Leia os comentários de cada critério.'
}

export const feedbackDe = (i: number, nota: number) => CRITERIOS[i].feedback[Math.max(0, Math.min(2, nota))]
