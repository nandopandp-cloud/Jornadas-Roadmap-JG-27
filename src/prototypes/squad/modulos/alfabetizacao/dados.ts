// Planeta Alfa · dados: níveis, falas de Stella e Luno (do protótipo do time) e as 23 missões de cada nível.

export const TOTAL_MISSOES = 23
export const TOTAL_NIVEIS = 5

export type Personagem = 'stella' | 'luno'
export const PERSONAGENS: Record<Personagem, { nome: string; arte: string; avatar: string }> = {
  stella: { nome: 'Stella', arte: 'alfabetizacao/stella', avatar: 'alfabetizacao/stella-olhos-abertos' },
  luno: { nome: 'Luno', arte: 'alfabetizacao/luno', avatar: 'alfabetizacao/luno' },
}

export type Nivel = {
  nome: string
  fundo: string
  plataforma: string
  /** o que se aprende no nível (aparece na missão) */
  tema: string
  falas: [Personagem, string][]
}

export const NIVEIS: Nivel[] = [
  {
    nome: 'Céu de Estrelas',
    fundo: 'alfabetizacao/fundo-n1-ceu-de-estrelas',
    plataforma: 'alfabetizacao/plataforma-n1-gelo',
    tema: 'Letras e vogais',
    falas: [
      ['stella', 'Olha o céu! Está escuro, já é noite.'],
      ['luno', 'Olhando as estrelas, a gente nem viu o tempo passar!'],
    ],
  },
  {
    nome: 'Espaço Eco',
    fundo: 'alfabetizacao/fundo-n2-espaco-eco',
    plataforma: 'alfabetizacao/plataforma-n2-deserto',
    tema: 'Sons e rimas',
    falas: [
      ['stella', 'Que calor! Chegamos ao deserto.'],
      ['luno', 'Aqui, cada som volta como um eco. Vamos ouvir?'],
    ],
  },
  {
    nome: 'Cabana Mágica da Leitura',
    fundo: 'alfabetizacao/fundo-n3-cabana-magica',
    plataforma: 'alfabetizacao/plataforma-n3-madeira',
    tema: 'Sílabas',
    falas: [
      ['stella', 'Olha aquela cabana perto do lago!'],
      ['luno', 'Lá dentro tem muitos livros esperando por nós.'],
    ],
  },
  {
    nome: 'Rota das Palavras',
    fundo: 'alfabetizacao/fundo-n4-rota-das-palavras',
    plataforma: 'alfabetizacao/plataforma-n4-pedras',
    tema: 'Formar palavras',
    falas: [
      ['stella', 'As placas mostram o caminho.'],
      ['luno', 'Vamos ler cada palavra para não nos perder!'],
    ],
  },
  {
    nome: 'Floresta das Histórias',
    fundo: 'alfabetizacao/fundo-n5-floresta-das-historias',
    plataforma: 'alfabetizacao/plataforma-n5-livros',
    tema: 'Frases',
    falas: [
      ['stella', 'Esta floresta é cheia de histórias.'],
      ['luno', 'Vamos descobrir a última aventura do planeta!'],
    ],
  },
]

/* ------------------------------------------------------------------ palavras */
/** palavra com figura (arte do protótipo antigo ou emoji) e sílabas */
export type Palavra = { p: string; sil: string[]; img?: string; emoji?: string; artigo: 'o' | 'a' }

const w = (p: string, sil: string, fig: string, artigo: 'o' | 'a' = 'o'): Palavra =>
  fig.startsWith('obj-') ? { p, sil: sil.split('-'), img: `alfabetizacao/${fig}`, artigo } : { p, sil: sil.split('-'), emoji: fig, artigo }

export const PAL: Record<string, Palavra> = {
  ABELHA: w('ABELHA', 'A-BE-LHA', 'obj-bee', 'a'),
  AVIAO: w('AVIÃO', 'A-VI-ÃO', '✈️'),
  ESTRELA: w('ESTRELA', 'ES-TRE-LA', '⭐', 'a'),
  ELEFANTE: w('ELEFANTE', 'E-LE-FAN-TE', '🐘'),
  ILHA: w('ILHA', 'I-LHA', '🏝️', 'a'),
  IGLU: w('IGLU', 'I-GLU', '🛖'),
  OVO: w('OVO', 'O-VO', '🥚'),
  OVELHA: w('OVELHA', 'O-VE-LHA', '🐑', 'a'),
  UVA: w('UVA', 'U-VA', '🍇', 'a'),
  URSO: w('URSO', 'UR-SO', '🐻'),
  BOLA: w('BOLA', 'BO-LA', 'obj-ball', 'a'),
  CASA: w('CASA', 'CA-SA', 'obj-house', 'a'),
  MACA: w('MAÇÃ', 'MA-ÇÃ', 'obj-apple', 'a'),
  CAO: w('CÃO', 'CÃO', 'obj-dog'),
  GATO: w('GATO', 'GA-TO', '🐱'),
  PATO: w('PATO', 'PA-TO', '🦆'),
  RATO: w('RATO', 'RA-TO', '🐭'),
  SAPO: w('SAPO', 'SA-PO', '🐸'),
  LUA: w('LUA', 'LU-A', '🌙', 'a'),
  SOL: w('SOL', 'SOL', '☀️'),
  FOCA: w('FOCA', 'FO-CA', '🦭', 'a'),
  VACA: w('VACA', 'VA-CA', '🐄', 'a'),
  DADO: w('DADO', 'DA-DO', '🎲'),
  MALA: w('MALA', 'MA-LA', '🧳', 'a'),
  BALA: w('BALA', 'BA-LA', '🍬', 'a'),
  PIPA: w('PIPA', 'PI-PA', '🪁', 'a'),
  CAMA: w('CAMA', 'CA-MA', '🛏️', 'a'),
  BOCA: w('BOCA', 'BO-CA', '👄', 'a'),
  MACACO: w('MACACO', 'MA-CA-CO', '🐒'),
  SAPATO: w('SAPATO', 'SA-PA-TO', '👞'),
  JANELA: w('JANELA', 'JA-NE-LA', '🪟', 'a'),
  PANELA: w('PANELA', 'PA-NE-LA', '🍲', 'a'),
  CAVALO: w('CAVALO', 'CA-VA-LO', '🐴'),
  LIVRO: w('LIVRO', 'LI-VRO', '📖'),
  LEAO: w('LEÃO', 'LE-ÃO', '🦁'),
  FOGO: w('FOGO', 'FO-GO', '🔥'),
  COCO: w('COCO', 'CO-CO', '🥥'),
  TOMATE: w('TOMATE', 'TO-MA-TE', '🍅'),
  BANANA: w('BANANA', 'BA-NA-NA', '🍌', 'a'),
  PEIXE: w('PEIXE', 'PEI-XE', '🐟'),
  DEDO: w('DEDO', 'DE-DO', '☝️'),
  FADA: w('FADA', 'FA-DA', '🧚', 'a'),
  BONECA: w('BONECA', 'BO-NE-CA', '🪆', 'a'),
  MOLA: w('MOLA', 'MO-LA', '🌀', 'a'),
  ARVORE: w('ÁRVORE', 'ÁR-VO-RE', '🌳', 'a'),
  FLOR: w('FLOR', 'FLOR', '🌸', 'a'),
}

/* ------------------------------------------------------------------ missões */
export type Opcao = { id: string; texto?: string; pal?: Palavra; letra?: boolean }

export type Missao =
  | {
      tipo: 'tocar'
      /** rótulo do tipo (atalhos e etiqueta) */
      rot: string
      /** o que a voz fala ao tocar no 🔊 */
      fala: string
      /** pergunta curta (texto grande) */
      pergunta: string
      /** figura/palavra de apoio no centro */
      alvo?: Palavra
      /** mostra o alvo como palavra lacunada (ex.: _BELHA) */
      lacuna?: string
      /** só som: o alvo não aparece, a criança ouve */
      soSom?: boolean
      opcoes: Opcao[]
      certa: string
      dica: string
    }
  | {
      tipo: 'formar'
      rot: string
      fala: string
      pergunta: string
      alvo?: Palavra
      /** peças embaralhadas (letras, sílabas ou palavras) */
      pecas: string[]
      /** ordem certa */
      resposta: string[]
      /** 'frase' mostra as peças como palavras maiores */
      modo: 'letras' | 'silabas' | 'frase'
      dica: string
    }

/** embaralha de forma determinística (a mesma missão sempre igual) */
function embaralhar<T>(l: T[], semente: number): T[] {
  const a = [...l]
  let s = semente * 9301 + 49297
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280
    const j = Math.floor((s / 233280) * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  // garante que não fique na ordem certa
  if (a.length > 1 && a.every((x, i) => x === l[i])) a.push(a.shift() as T)
  return a
}

const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '')
const art = (x: Palavra) => `${x.artigo} ${x.p.toLowerCase()}`
const opsPal = (l: Palavra[], semente: number): Opcao[] => embaralhar(l, semente).map((x) => ({ id: x.p, pal: x }))
const opsTxt = (l: string[], semente: number, letra = false): Opcao[] => embaralhar(l, semente).map((x) => ({ id: x, texto: x, letra }))

/* ---------- nível 1 · letras e vogais ---------- */
const VOGAIS = ['A', 'E', 'I', 'O', 'U']
const N1_INICIAIS = [PAL.ABELHA, PAL.ESTRELA, PAL.ILHA, PAL.OVO, PAL.UVA, PAL.AVIAO, PAL.ELEFANTE, PAL.IGLU, PAL.OVELHA, PAL.URSO]
const N1_LETRAS = ['A', 'E', 'I', 'O', 'U', 'B', 'C', 'D', 'F', 'G', 'L', 'M', 'P', 'S']
const N1_FIGURAS = [PAL.UVA, PAL.OVO, PAL.ABELHA, PAL.ESTRELA, PAL.URSO, PAL.ILHA, PAL.ELEFANTE]
const outros = <T,>(l: T[], x: T, n: number, k: number) => {
  const r = l.filter((y) => y !== x)
  const s = k % r.length
  return [...r.slice(s), ...r.slice(0, s)].slice(0, n)
}

function nivel1(): Missao[] {
  const r: Missao[] = []
  for (let i = 0; i < TOTAL_MISSOES; i++) {
    const t = i % 3
    if (t === 0) {
      const L = N1_LETRAS[Math.floor(i / 3) % N1_LETRAS.length]
      const dis = outros(N1_LETRAS, L, 2, i)
      r.push({
        tipo: 'tocar',
        rot: 'Letra',
        fala: `Onde está a letra ${L}? Toque nela!`,
        pergunta: `Onde está a letra ${L}?`,
        opcoes: opsTxt([L, ...dis], i, true),
        certa: L,
        dica: VOGAIS.includes(L) ? `A letra ${L} é uma vogal. Escute: ${L}!` : `Procure a letra ${L}, de ${{ B: 'bola', C: 'casa', D: 'dado', F: 'foca', G: 'gato', L: 'lua', M: 'maçã', P: 'pato', S: 'sapo' }[L] ?? 'letra'}!`,
      })
    } else if (t === 1) {
      const x = N1_INICIAIS[Math.floor(i / 3) % N1_INICIAIS.length]
      const ini = semAcento(x.p[0])
      r.push({
        tipo: 'tocar',
        rot: 'Letra inicial',
        fala: `Com qual vogal começa ${art(x)}? Toque na letra!`,
        pergunta: 'Com qual letra começa?',
        alvo: x,
        lacuna: '_' + x.p.slice(1),
        opcoes: opsTxt([ini, ...outros(VOGAIS, ini, 2, i)], i, true),
        certa: ini,
        dica: `Fale devagar: ${x.sil.join(', ').toLowerCase()}. Qual é o primeiro som?`,
      })
    } else {
      const x = N1_FIGURAS[Math.floor(i / 3) % N1_FIGURAS.length]
      const dis = N1_FIGURAS.filter((y) => y !== x).slice(i % 3, (i % 3) + 2)
      r.push({
        tipo: 'tocar',
        rot: 'Figura',
        fala: `Toque ${x.artigo === 'a' ? 'na' : 'no'} ${x.p.toLowerCase()}!`,
        pergunta: 'Qual é a figura?',
        soSom: true,
        alvo: x,
        opcoes: opsPal([x, ...dis], i),
        certa: x.p,
        dica: `${x.p[0]}, de ${x.p.toLowerCase()}! Ouça de novo e procure.`,
      })
    }
  }
  return r
}

/* ---------- nível 2 · sons, rimas e sílaba inicial (eco) ---------- */
const RIMAS: [Palavra, Palavra, Palavra[]][] = [
  [PAL.GATO, PAL.PATO, [PAL.BOLA, PAL.SOL]],
  [PAL.BOLA, PAL.MOLA, [PAL.CASA, PAL.UVA]],
  [PAL.FOCA, PAL.BOCA, [PAL.LUA, PAL.DADO]],
  [PAL.JANELA, PAL.PANELA, [PAL.MACACO, PAL.OVO]],
  [PAL.MALA, PAL.BALA, [PAL.PIPA, PAL.SAPO]],
  [PAL.RATO, PAL.SAPATO, [PAL.FADA, PAL.FOGO]],
  [PAL.DADO, PAL.FADA, [PAL.GATO, PAL.MACA]],
  [PAL.CAMA, PAL.BANANA, [PAL.SOL, PAL.LIVRO]],
]
const N2_SONS = [PAL.GATO, PAL.SAPO, PAL.VACA, PAL.LEAO, PAL.PEIXE, PAL.CAO, PAL.MACACO, PAL.PATO]
const N2_SILABA = [PAL.BOLA, PAL.PATO, PAL.MALA, PAL.SAPO, PAL.CASA, PAL.DADO, PAL.FOCA, PAL.LUA]

function nivel2(): Missao[] {
  const r: Missao[] = []
  for (let i = 0; i < TOTAL_MISSOES; i++) {
    const k = Math.floor(i / 3)
    const t = i % 3
    if (t === 0) {
      const x = N2_SONS[k % N2_SONS.length]
      const dis = N2_SONS.filter((y) => y !== x).slice(k % 4, (k % 4) + 2)
      r.push({
        tipo: 'tocar',
        rot: 'Som',
        fala: `Escute com atenção: ${x.p.toLowerCase()}. ${x.p.toLowerCase()}. Qual é a figura?`,
        pergunta: 'Ouça e toque na figura',
        soSom: true,
        alvo: x,
        opcoes: opsPal([x, ...dis], i),
        certa: x.p,
        dica: `A palavra é ${x.sil.join(' - ').toLowerCase()}. Toque no 🔊 para ouvir de novo.`,
      })
    } else if (t === 1) {
      const [a, b, dis] = RIMAS[k % RIMAS.length]
      r.push({
        tipo: 'tocar',
        rot: 'Rima',
        fala: `Qual palavra rima com ${a.p.toLowerCase()}?`,
        pergunta: `O que rima com ${a.p}?`,
        alvo: a,
        opcoes: opsPal([b, ...dis], i),
        certa: b.p,
        dica: `Rima é quando o final soa igual: ${a.p.toLowerCase()}... ${a.sil[a.sil.length - 1].toLowerCase()}!`,
      })
    } else {
      const x = N2_SILABA[k % N2_SILABA.length]
      const s0 = x.sil[0]
      const dis = [s0[0] + (s0[1] === 'A' ? 'O' : 'A'), s0[0] + (s0[1] === 'E' ? 'U' : 'E')]
      r.push({
        tipo: 'tocar',
        rot: 'Sílaba inicial',
        fala: `${x.p.toLowerCase()}, ${x.p.toLowerCase()}. Qual pedacinho começa a palavra?`,
        pergunta: 'Qual sílaba começa a palavra?',
        alvo: x,
        opcoes: opsTxt([s0, ...dis], i),
        certa: s0,
        dica: `Bata palmas: ${x.sil.join(', ').toLowerCase()}. A primeira palma é a resposta!`,
      })
    }
  }
  return r
}

/* ---------- nível 3 · sílabas ---------- */
const N3 = [PAL.BOLA, PAL.CASA, PAL.PATO, PAL.MACACO, PAL.SAPATO, PAL.JANELA, PAL.CAVALO, PAL.BONECA, PAL.TOMATE, PAL.PIPA, PAL.DADO, PAL.BANANA]
function nivel3(): Missao[] {
  const r: Missao[] = []
  for (let i = 0; i < TOTAL_MISSOES; i++) {
    const k = Math.floor(i / 3)
    const x = N3[(k * 2 + i) % N3.length]
    const t = i % 3
    if (t === 0) {
      const fim = x.sil.length - 1
      const falta = x.sil[fim]
      const dis = [falta[0] + (falta[1] === 'O' ? 'A' : 'O'), (falta[0] === 'L' ? 'T' : 'L') + falta.slice(1)]
      r.push({
        tipo: 'tocar',
        rot: 'Complete a sílaba',
        fala: `Complete a palavra ${x.p.toLowerCase()}. Qual sílaba está faltando?`,
        pergunta: 'Qual sílaba está faltando?',
        alvo: x,
        lacuna: x.sil.slice(0, fim).join('') + '__',
        opcoes: opsTxt([falta, ...dis], i),
        certa: falta,
        dica: `Fale bem devagar: ${x.sil.join(', ').toLowerCase()}. Escute o final!`,
      })
    } else if (t === 1) {
      r.push({
        tipo: 'formar',
        rot: 'Juntar sílabas',
        fala: `Arraste as sílabas e forme a palavra ${x.p.toLowerCase()}.`,
        pergunta: 'Junte as sílabas',
        alvo: x,
        pecas: embaralhar([...x.sil, i % 2 ? 'TE' : 'NO'], i),
        resposta: x.sil,
        modo: 'silabas',
        dica: `${x.p.toLowerCase()} começa com ${x.sil[0].toLowerCase()}.`,
      })
    } else {
      const n = x.sil.length
      r.push({
        tipo: 'tocar',
        rot: 'Contar sílabas',
        fala: `Quantos pedacinhos tem a palavra ${x.p.toLowerCase()}? Bata palmas e conte!`,
        pergunta: 'Quantas sílabas?',
        alvo: x,
        opcoes: opsTxt(['1', '2', '3', '4'].filter((v) => v === String(n) || Math.abs(+v - n) <= 2).slice(0, 3).concat(String(n)).filter((v, j, l) => l.indexOf(v) === j), i, true),
        certa: String(n),
        dica: `Bata uma palma em cada pedacinho: ${x.sil.join(' - ').toLowerCase()}.`,
      })
    }
  }
  return r
}

/* ---------- nível 4 · formar palavras ---------- */
const N4 = [PAL.CASA, PAL.BOLA, PAL.SOL, PAL.GATO, PAL.LUA, PAL.PATO, PAL.SAPO, PAL.DADO, PAL.UVA, PAL.FOCA, PAL.MALA, PAL.PIPA, PAL.FLOR, PAL.OVO]
const LETRAS_EXTRA = ['R', 'E', 'T', 'M', 'I', 'N']
function nivel4(): Missao[] {
  const r: Missao[] = []
  for (let i = 0; i < TOTAL_MISSOES; i++) {
    const k = Math.floor(i / 3)
    const x = N4[(k * 3 + (i % 3)) % N4.length]
    const t = i % 3
    if (t === 0) {
      const letras = x.p.split('')
      r.push({
        tipo: 'formar',
        rot: 'Formar palavra',
        fala: `Arraste as letras e escreva ${x.p.toLowerCase()}.`,
        pergunta: `Escreva ${x.p}`,
        alvo: x,
        pecas: embaralhar([...letras, LETRAS_EXTRA[i % LETRAS_EXTRA.length]], i),
        resposta: letras,
        modo: 'letras',
        dica: `${x.p.toLowerCase()} começa com a letra ${x.p[0]}.`,
      })
    } else if (t === 1) {
      const dis = N4.filter((y) => y !== x && y.p[0] === x.p[0]).concat(N4.filter((y) => y !== x && y.p.length === x.p.length)).filter((v, j, l) => l.indexOf(v) === j).slice(0, 2)
      r.push({
        tipo: 'tocar',
        rot: 'Ler palavra',
        fala: 'Qual palavra é esta figura? Toque na palavra certa.',
        pergunta: 'Qual palavra é esta?',
        alvo: x,
        opcoes: embaralhar([x, ...dis], i).map((y) => ({ id: y.p, texto: y.p })),
        certa: x.p,
        dica: `Olhe a primeira letra: ${x.p[0]}, e a última: ${x.p[x.p.length - 1]}.`,
      })
    } else {
      const pos = Math.min(1 + (i % 2), x.p.length - 1)
      const L = x.p[pos]
      const dis = ['A', 'O', 'S', 'L', 'T', 'E'].filter((v) => v !== L).slice(i % 3, (i % 3) + 2)
      r.push({
        tipo: 'tocar',
        rot: 'Letra que falta',
        fala: `Qual letra está faltando em ${x.p.toLowerCase()}?`,
        pergunta: 'Qual letra está faltando?',
        alvo: x,
        lacuna: x.p.slice(0, pos) + '_' + x.p.slice(pos + 1),
        opcoes: opsTxt([L, ...dis], i, true),
        certa: L,
        dica: `Fale devagar: ${x.sil.join(', ').toLowerCase()}.`,
      })
    }
  }
  return r
}

/* ---------- nível 5 · frases ---------- */
const FRASES: { f: string[]; pal: Palavra; lac: number; dis: string[] }[] = [
  { f: ['O', 'SAPO', 'PULA'], pal: PAL.SAPO, lac: 1, dis: ['GATO', 'SOL'] },
  { f: ['A', 'LUA', 'BRILHA'], pal: PAL.LUA, lac: 1, dis: ['BOLA', 'UVA'] },
  { f: ['O', 'CÃO', 'LATE'], pal: PAL.CAO, lac: 1, dis: ['PATO', 'OVO'] },
  { f: ['A', 'ABELHA', 'VOA'], pal: PAL.ABELHA, lac: 1, dis: ['CASA', 'MALA'] },
  { f: ['EU', 'LEIO', 'O', 'LIVRO'], pal: PAL.LIVRO, lac: 3, dis: ['DEDO', 'SOL'] },
  { f: ['A', 'FLOR', 'É', 'BONITA'], pal: PAL.FLOR, lac: 1, dis: ['FOCA', 'PIPA'] },
  { f: ['O', 'GATO', 'BEBE', 'LEITE'], pal: PAL.GATO, lac: 1, dis: ['LEÃO', 'DADO'] },
  { f: ['A', 'BOLA', 'É', 'AZUL'], pal: PAL.BOLA, lac: 1, dis: ['BALA', 'BOCA'] },
]
const N5_PAL = [PAL.ARVORE, PAL.LIVRO, PAL.FADA, PAL.FLOR, PAL.LEAO, PAL.MACACO, PAL.ESTRELA, PAL.PEIXE]
function nivel5(): Missao[] {
  const r: Missao[] = []
  for (let i = 0; i < TOTAL_MISSOES; i++) {
    const k = Math.floor(i / 3)
    const t = i % 3
    const fr = FRASES[(k + i) % FRASES.length]
    if (t === 0) {
      r.push({
        tipo: 'formar',
        rot: 'Montar frase',
        fala: `Arraste as palavras e monte a frase: ${fr.f.join(' ').toLowerCase()}.`,
        pergunta: 'Monte a frase',
        alvo: fr.pal,
        pecas: embaralhar(fr.f, i + 3),
        resposta: fr.f,
        modo: 'frase',
        dica: `A frase começa com ${fr.f[0].toLowerCase()}. Toque no 🔊 para ouvir.`,
      })
    } else if (t === 1) {
      const certa = fr.f[fr.lac]
      r.push({
        tipo: 'tocar',
        rot: 'Completar frase',
        fala: `Complete a frase: ${fr.f.map((p, j) => (j === fr.lac ? '...' : p)).join(' ').toLowerCase()}.`,
        pergunta: 'Complete a frase',
        alvo: fr.pal,
        lacuna: fr.f.map((p, j) => (j === fr.lac ? '____' : p)).join(' '),
        opcoes: opsTxt([certa, ...fr.dis], i),
        certa,
        dica: `Olhe a figura: é ${art(fr.pal)}!`,
      })
    } else {
      const x = N5_PAL[k % N5_PAL.length]
      const dis = N5_PAL.filter((y) => y !== x).slice(k % 5, (k % 5) + 2)
      r.push({
        tipo: 'tocar',
        rot: 'Palavra e figura',
        fala: `Leia a palavra ${x.p.toLowerCase()} e toque na figura certa.`,
        pergunta: x.p,
        opcoes: opsPal([x, ...dis], i),
        certa: x.p,
        dica: `${x.p.toLowerCase()} começa com ${x.sil[0].toLowerCase()}.`,
      })
    }
  }
  return r
}

export const MISSOES: Missao[][] = [nivel1(), nivel2(), nivel3(), nivel4(), nivel5()]

/** atalhos de missão: tipo → [nível, índice] */
export const MISSOES_EXEMPLO: Record<string, [number, number]> = {
  'missao-letra': [0, 0],
  'missao-inicial': [0, 1],
  'missao-som': [1, 0],
  'missao-rima': [1, 1],
  'missao-silaba': [2, 0],
  'missao-juntar': [2, 1],
  'missao-palavra': [3, 0],
  'missao-frase': [4, 0],
}

export const REPORTAR_OPCOES = ['Erro de Escrita', 'Informação incorreta', 'Conteúdo impróprio', 'Outro tipo de erro']

/* ------------------------------------------------------------------ estado */
export type EstadoAlfa = {
  /** já recebeu um estado (atalho ou uso) */
  iniciado: boolean
  /** nível atual (0–4) */
  nivel: number
  /** missões concluídas por nível */
  feitas: number[]
  /** diálogo de apresentação já visto, por nível */
  vistos: boolean[]
  /** planeta concluído */
  concluido: boolean
  /** recompensa (armadura dourada) liberada */
  recompensa: boolean
  /** música de fundo ligada (começa desligada) */
  musica: boolean
}

export const ESTADO_INICIAL: EstadoAlfa = {
  iniciado: false,
  nivel: 0,
  feitas: [0, 0, 0, 0, 0],
  vistos: [false, false, false, false, false],
  concluido: false,
  recompensa: false,
  musica: false,
}

/** níveis concluídos (para "N / 5 níveis") */
export const niveisConcluidos = (e: EstadoAlfa) => (e.concluido ? TOTAL_NIVEIS : e.feitas.filter((f) => f >= TOTAL_MISSOES).length)

/** estado coerente para um nível com N missões feitas (níveis anteriores completos) */
export function estadoEm(nivel: number, feitas: number, extra?: Partial<EstadoAlfa>): EstadoAlfa {
  const n = Math.max(0, Math.min(4, nivel))
  return {
    ...ESTADO_INICIAL,
    iniciado: true,
    nivel: n,
    feitas: [0, 1, 2, 3, 4].map((i) => (i < n ? TOTAL_MISSOES : i === n ? Math.max(0, Math.min(TOTAL_MISSOES, feitas)) : 0)),
    vistos: [0, 1, 2, 3, 4].map((i) => i <= n),
    ...extra,
  }
}
