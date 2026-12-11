// Dados de exemplo da Liga das Estrelas: nações, recompensas e o "universo" de alunos do ranking.
// O ranking é gerado de forma determinística (mesma semente → mesmos alunos) e sempre ordenado,
// corrigindo as incoerências do Figma (1º lugar com menos estrelas que o 2º etc.).
import type { Conta } from '../../nucleo/dados'
import type { Nacao } from './regras'

const l = (n: string) => `liga-das-estrelas/${n}`

export const NACOES: Record<Nacao, { id: Nacao; nome: string; cor: string; corEscura: string; emblema: string; bandeira: string; filtroBandeira?: string; personagem: string; corredor: string; explorador: string }> = {
  natuur: {
    id: 'natuur',
    nome: 'Natuur',
    cor: '#3FA535',
    corEscura: '#237A1E',
    emblema: 'comum/emblema-natuur',
    bandeira: l('bandeira-verde'),
    personagem: 'comum/explorador-natuur',
    corredor: l('corredor-natuur'),
    explorador: 'comum/explorador-natuur',
  },
  yugen: {
    id: 'yugen',
    nome: 'Yugen',
    cor: '#7B3FE4',
    corEscura: '#5F2BBD',
    emblema: 'comum/emblema-yugen',
    // não existe bandeira roxa: usamos a verde com a cor girada para o roxo
    bandeira: l('bandeira-verde'),
    filtroBandeira: 'hue-rotate(150deg) saturate(1.1)',
    personagem: l('personagem-yugen-comemorando'),
    corredor: l('corredor-yugen'),
    explorador: 'comum/explorador-yugen',
  },
  astra: {
    id: 'astra',
    nome: 'Astra',
    cor: '#F2792B',
    corEscura: '#C85A12',
    emblema: 'comum/emblema-astra',
    bandeira: l('bandeira-laranja'),
    personagem: l('personagem-astra-comemorando'),
    corredor: l('corredor-astra'),
    explorador: 'comum/explorador-astra',
  },
}

/** recompensas do baú (as mesmas no baú semanal, no final e nos baús da Galáxia, como no Figma) */
export type Item = { id: string; nome: string; arte: string; tipo: 'traje' | 'fundo' | 'pacote' }
export const ITENS: Item[] = [
  { id: 'traje-halloween', nome: 'Traje de Halloween', arte: l('traje-halloween'), tipo: 'traje' },
  { id: 'fundo-halloween', nome: 'Fundo Halloween', arte: l('fundo-halloween'), tipo: 'fundo' },
  { id: 'pacote-galactico', nome: 'Pacote Galáctico', arte: l('pacote-galactico'), tipo: 'pacote' },
]

/** carta que sai do Pacote Galáctico */
export const CARTA = {
  nome: 'Sylvaris Prime',
  nacao: 'natuur' as Nacao,
  arte: l('carta-sylvaris-prime'),
  panorama: l('panorama-sylvaris-prime'),
  descricao:
    'A floresta mais antiga da nação Natuur. Suas árvores gigantes brilham à noite e guardam sementes de estrelas. Dizem que quem escuta o vento por lá aprende os segredos da natureza!',
}

/* ------------------------------------------------------------------ ranking */

export type Aluno = {
  id: string
  nome: string
  escola: string
  ano: string
  turma: string
  nacao: Nacao
  estrelas: number
  voce?: boolean
}

export type Recorte = 'nacoes' | 'nacao' | 'escola' | 'ano' | 'turma'

const PRIMEIROS = [
  'Bruno', 'Fernanda', 'Lucas', 'Beatriz', 'Pedro', 'Juliana', 'Camila', 'Rafael', 'Mariana', 'Gabriel', 'Ana', 'João', 'Laura', 'Miguel', 'Sofia', 'Arthur',
  'Helena', 'Davi', 'Alice', 'Heitor', 'Valentina', 'Bernardo', 'Lívia', 'Théo', 'Manuela', 'Enzo', 'Isabela', 'Samuel', 'Lorena', 'Gustavo', 'Yasmin',
  'Matheus', 'Cecília', 'Nicolas', 'Clara', 'Vitor', 'Lara', 'Caio', 'Melissa', 'Daniel', 'Giovanna', 'Henrique', 'Rebeca', 'Otávio', 'Bianca', 'Igor',
  'Elisa', 'Murilo', 'Pietra', 'Thiago', 'Luana', 'Diego', 'Maitê', 'Breno', 'Agatha', 'Kauã', 'Emanuelly', 'Raul', 'Sarah', 'Joaquim',
]
const SOBRENOMES = [
  'Tamburro', 'Araújo', 'Rufino', 'Lima', 'Rodrigues', 'Costa', 'Almeida', 'Ferreira', 'Oliveira', 'Santos', 'Souza', 'Pereira', 'Carvalho', 'Gomes',
  'Martins', 'Ribeiro', 'Barbosa', 'Rocha', 'Dias', 'Nunes', 'Moreira', 'Cardoso', 'Teixeira', 'Mendes', 'Freitas', 'Castro', 'Pinto', 'Moura', 'Cavalcanti',
  'Monteiro', 'Lopes', 'Vieira', 'Batista', 'Nascimento', 'Farias', 'Ramos', 'Correia', 'Campos', 'Andrade', 'Siqueira',
]
const ESCOLAS = [
  'EMEFI Maria Augusta Moreira da Costa',
  'Colégio Horizonte',
  'Escola Estadual Monte Azul',
  'Colégio Santa Clara',
  'EMEF Paulo Freire',
  'Escola Municipal Rio Doce',
  'Colégio Aurora',
  'Escola Vila Nova',
  'Colégio Estrela do Norte',
]
const ANOS = ['5º ano', '6º ano', '7º ano', '8º ano', '9º ano']
const LETRAS = ['A', 'B', 'C', 'D', 'E']

/** gerador pseudoaleatório com semente (mulberry32) */
function semente(s: number) {
  return () => {
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const cache = new Map<string, Aluno[]>()

/**
 * Universo de alunos que pontuaram na temporada (o explorador NÃO está aqui).
 * A escola do explorador entra com ~1 em cada 10 alunos, então a turma dele tem ~20 colegas.
 * Estrelas: 100 por missão (até 4) + estrelas avulsas de outras atividades, teto de 400 por temporada.
 * `lider`: cenário do atalho "1º lugar" (ninguém passa de 380 estrelas).
 */
export function universo(escolaDoExplorador: string, lider: boolean): Aluno[] {
  const chave = `${escolaDoExplorador}|${lider}`
  const pronto = cache.get(chave)
  if (pronto) return pronto
  const r = semente(2026)
  const escolas = [escolaDoExplorador, ...ESCOLAS.filter((e) => e !== escolaDoExplorador)]
  const lista: Aluno[] = []
  const N = 5200
  for (let i = 0; i < N; i++) {
    const escola = r() < 0.1 ? escolas[0] : escolas[1 + Math.floor(r() * (escolas.length - 1))]
    const ano = ANOS[Math.floor(r() * ANOS.length)]
    const turma = `${ano} ${LETRAS[Math.floor(r() * LETRAS.length)]}`
    const x = r()
    const nacao: Nacao = x < 0.36 ? 'natuur' : x < 0.69 ? 'yugen' : 'astra'
    // missões concluídas (1 a 4) com pesos; estrelas avulsas em dezenas
    const y = r()
    const missoes = y < 0.36 ? 1 : y < 0.68 ? 2 : y < 0.96 ? 3 : 4
    // estrelas avulsas de outras atividades (múltiplos de 3); 4 missões já é o máximo da temporada
    let estrelas = missoes === 4 ? 400 : Math.min(400, missoes * 100 + Math.floor(r() * 33) * 3)
    if (lider) estrelas = Math.min(380, Math.round(estrelas * 0.95))
    // nomes sem repetição: combinação única de nome + sobrenome (+ inicial do meio quando acabam as combinações)
    const k = (i * 7919) % N
    const base = PRIMEIROS.length * SOBRENOMES.length
    const meio = k >= base ? ` ${'ABCDEFGHIJLMNOPRSTV'[Math.floor(k / base) % 19]}.` : ''
    const nome = `${PRIMEIROS[k % PRIMEIROS.length]}${meio} ${SOBRENOMES[Math.floor(k / PRIMEIROS.length) % SOBRENOMES.length]}`
    lista.push({ id: 'a' + i, nome, escola, ano, turma, nacao, estrelas })
  }
  // ordem estável: mais estrelas primeiro; empate → quem chegou antes (id menor)
  lista.sort((a, b) => b.estrelas - a.estrelas || +a.id.slice(1) - +b.id.slice(1))
  cache.set(chave, lista)
  return lista
}

export type Classificacao = { lista: (Aluno & { pos: number })[]; minha: number | null; eu: Aluno }

/** o explorador como aluno do ranking (estrelas da temporada = estrelas da Liga) */
export function euNoRanking(c: Conta): Aluno {
  const u = c.usuario
  return { id: 'eu', nome: u.nome, escola: u.escola, ano: u.ano, turma: u.turma, nacao: u.nacao, estrelas: c.liga.estrelas, voce: true }
}

/**
 * Classificação de alunos de um recorte. O explorador entra depois de quem tem estrelas iguais ou mais
 * (chegou por último). Quem tem 0 estrelas não aparece. `vazio` = início de temporada (ninguém pontuou).
 */
export function classificar(c: Conta, recorte: Exclude<Recorte, 'nacoes'>, opc: { vazio: boolean; lider: boolean }): Classificacao {
  const eu = euNoRanking(c)
  const todos = opc.vazio ? [] : universo(eu.escola, opc.lider)
  const filtro = (a: Aluno) =>
    recorte === 'nacao' ? a.nacao === eu.nacao : recorte === 'escola' ? a.escola === eu.escola : recorte === 'ano' ? a.ano === eu.ano : a.escola === eu.escola && a.turma === eu.turma
  const outros = todos.filter(filtro)
  let lista: Aluno[] = outros
  let minha: number | null = null
  if (eu.estrelas > 0) {
    const i = outros.findIndex((a) => a.estrelas < eu.estrelas)
    const at = i < 0 ? outros.length : i
    lista = [...outros.slice(0, at), eu, ...outros.slice(at)]
    minha = at + 1
  }
  return { lista: lista.map((a, i) => ({ ...a, pos: i + 1 })), minha, eu }
}

/** soma de estrelas de cada nação (inclui as do explorador), em ordem de classificação */
export function placarNacoes(c: Conta, opc: { vazio: boolean; lider: boolean }): { nacao: Nacao; estrelas: number }[] {
  const eu = euNoRanking(c)
  const soma: Record<Nacao, number> = { natuur: 0, yugen: 0, astra: 0 }
  if (!opc.vazio) for (const a of universo(eu.escola, opc.lider)) soma[a.nacao] += a.estrelas
  soma[eu.nacao] += eu.estrelas
  return (Object.keys(soma) as Nacao[]).map((n) => ({ nacao: n, estrelas: soma[n] })).sort((a, b) => b.estrelas - a.estrelas)
}

/** título do recorte ("Classificação da Liga das Estrelas …") */
export function tituloRecorte(c: Conta, r: Recorte): { pre: string; destaque: string } {
  const u = c.usuario
  if (r === 'nacoes') return { pre: 'das', destaque: 'Nações' }
  if (r === 'nacao') return { pre: 'da', destaque: `Nação ${NACOES[u.nacao].nome}` }
  if (r === 'escola') return { pre: 'da', destaque: u.escola }
  if (r === 'ano') return { pre: 'do', destaque: u.ano }
  return { pre: 'da', destaque: `${u.escola} - ${u.turma}` }
}

export const RECORTES: { id: Recorte; rot: string; destaque: string }[] = [
  { id: 'nacoes', rot: 'Todas as nações', destaque: 'Destaque das nações' },
  { id: 'nacao', rot: 'Sua nação', destaque: 'Destaque da nação' },
  { id: 'escola', rot: 'Sua escola', destaque: 'Destaque da escola' },
  { id: 'ano', rot: 'Seu ano letivo', destaque: 'Destaque do ano' },
  { id: 'turma', rot: 'Sua turma', destaque: 'Destaque da turma' },
]

/** posição com o símbolo ordinal */
export const ord = (n: number) => `${n.toLocaleString('pt-BR')}º`
