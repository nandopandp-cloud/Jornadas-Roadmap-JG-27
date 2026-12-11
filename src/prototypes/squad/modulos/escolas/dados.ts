// Escolas · dados de exemplo e regras das atividades (fonte da verdade: c.atividades).
// As atividades a1…a10 vêm do núcleo (Home e outros módulos usam). Aqui só ACRESCENTAMOS exemplos
// para encher as abas e a paginação, uma única vez por conta (guarda em c.mods.escolas.semeado).
import { TIPOS_ATIVIDADE, type Atividade, type Conta, type TipoAtividade } from '../../nucleo/dados'

export const TURMA_PADRAO = 'Turma Internacional de Ciências e Inovação Jovens Gênios 2026'

/** informações que o tipo Atividade do núcleo não tem (por id) */
export type Extra = {
  /** quantas disciplinas a mais ("+1") */
  mais?: number
  /** bloqueada pelo professor (não abre) */
  bloqueada?: boolean
  /** prazo acabou sem nenhuma resposta ("Não Iniciado") */
  semRespostas?: boolean
  /** data de término (dd/mm/aaaa) */
  em?: string
  turma?: string
}

export const EXTRAS: Record<string, Extra> = {
  a1: { mais: 1 },
  a3: { mais: 1 },
  a4: { mais: 1 },
  a5: { mais: 1 },
  a9: { em: '28/11/2026' },
  a10: { em: '21/11/2026' },
  e3: { mais: 1 },
  e6: { bloqueada: true },
  e7: { bloqueada: true },
  f1: { em: '30/06/2026' },
  f2: { em: '30/06/2026' },
  f3: { em: '30/06/2026', semRespostas: true },
  f4: { em: '30/06/2026' },
  f5: { em: '30/06/2026', semRespostas: true },
  f6: { em: '04/12/2026', mais: 1 },
  f7: { em: '03/12/2026', mais: 1 },
  f8: { em: '02/12/2026', mais: 1 },
  f9: { em: '01/12/2026', mais: 1 },
  f23: { em: '12/10/2026', semRespostas: true },
}

const at = (id: string, tipo: TipoAtividade, disciplina: string, titulo: string, dias: number, status: Atividade['status'], professor = 'Fernanda Cristina', o: Partial<Atividade> = {}): Atividade => {
  const prazo =
    status === 'concluida'
      ? 'Finalizada'
      : status === 'expirada'
        ? 'Prazo expirado'
        : dias <= 0
          ? 'Entrega em 3hrs'
          : dias === 1
            ? 'Entrega amanhã'
            : `Entrega em ${dias} dias`
  return { id, tipo, titulo, disciplina, prazo, dias, professor, status, ...o }
}

/** exemplos acrescentados (7 em andamento + 23 finalizadas) */
export const ATIVIDADES_EXTRAS: Atividade[] = [
  // ---- em andamento (com a1…a8 dá 15)
  at('e1', 'desafio-adaptativo', 'Artes', 'Criando arte abstrata: expressando emoções com cores e formas', 1, 'andamento'),
  at('e2', 'raio-x', 'Geografia', 'Relevo brasileiro: planaltos, planícies e depressões', 3, 'andamento', 'Bruno Tamburro'),
  at('e3', 'tarefa', 'Matemática', 'Conhecendo as pirâmides', 2, 'andamento', 'Fernando Rodrigues'),
  at('e4', 'prova-genial', 'Ciências da Natureza', 'O ciclo da água e as mudanças climáticas', 5, 'nova', 'Lucas Rufino'),
  at('e5', 'raio-x', 'Matemática', 'Explorando a Matemática', 7, 'nova', 'Fernando Rodrigues'),
  at('e6', 'projeto', 'Língua Portuguesa', 'Gêneros textuais: a crônica no cotidiano', 20, 'nova', 'Bruno Tamburro', { prazo: 'Bloqueada' }),
  at('e7', 'prova-genial', 'História', 'Grandes navegações e o encontro de culturas', 21, 'nova', 'Lucas Rufino', { prazo: 'Bloqueada' }),
  // ---- finalizadas
  at('f1', 'raio-x', 'Matemática', 'Sistemas decimais', -1, 'concluida', 'Fernando Rodrigues', { nota: 5 }),
  at('f2', 'raio-x', 'Matemática', 'Frações e porcentagens no dia a dia', -2, 'expirada', 'Fernando Rodrigues'),
  at('f3', 'raio-x', 'Artes', 'Arte rupestre e as primeiras expressões humanas', -3, 'expirada'),
  at('f4', 'tarefa', 'Geografia', 'Urbanização e os desafios das grandes cidades', -5, 'expirada', 'Bruno Tamburro'),
  at('f5', 'tarefa', 'Língua Inglesa', 'Present continuous: talking about routines', -6, 'expirada', 'Lucas Rufino'),
  at('f6', 'tarefa', 'Língua Portuguesa', 'Análise literária: o realismo brasileiro em Machado de Assis', -2, 'concluida', 'Fernanda Cristina', { nota: 10 }),
  at('f7', 'prova-genial', 'Matemática', 'Equações quadráticas e suas aplicações no cotidiano', -1, 'concluida'),
  at('f8', 'prova-genial', 'Ciências da Natureza', 'Ecossistemas brasileiros: biodiversidade e cadeia alimentar', -3, 'concluida', 'Fernanda Cristina', { nota: 9.5 }),
  at('f9', 'campeonato', 'História', 'A Revolução Industrial e suas transformações na sociedade', -4, 'concluida'),
  at('f10', 'desafio-adaptativo', 'Matemática', 'Leis de Newton e suas aplicações no movimento dos corpos', -8, 'concluida', 'Lucas Rufino'),
  at('f11', 'projeto', 'Ciências da Natureza', 'Fotossíntese e os ciclos biogeoquímicos na natureza', -9, 'concluida', 'Bruno Tamburro'),
  at('f12', 'prova-genial', 'Geografia', 'Biomas brasileiros: características e ameaças', -10, 'concluida', 'Bruno Tamburro', { nota: 7.5 }),
  at('f13', 'campeonato', 'Matemática', 'Olimpíada de frações da turma', -11, 'concluida', 'Fernando Rodrigues'),
  at('f14', 'tarefa', 'História', 'Brasil Colônia: economia e sociedade açucareira', -12, 'concluida', 'Fernanda Cristina', { nota: 8 }),
  at('f15', 'raio-x', 'Língua Portuguesa', 'Gêneros textuais: o conto e a fábula', -13, 'concluida', 'Fernanda Cristina', { nota: 7 }),
  at('f16', 'desafio-adaptativo', 'Língua Inglesa', 'Simple past: telling stories', -14, 'concluida', 'Lucas Rufino'),
  at('f17', 'prova-genial', 'Artes', 'Cores primárias e secundárias na pintura', -15, 'concluida', 'Fernanda Cristina', { nota: 9 }),
  at('f18', 'projeto', 'Geografia', 'Mapa afetivo do bairro', -16, 'concluida', 'Bruno Tamburro'),
  at('f19', 'tarefa', 'Ciências da Natureza', 'Sistema solar: planetas e órbitas', -18, 'concluida', 'Fernanda Cristina', { nota: 9 }),
  at('f20', 'campeonato', 'Língua Portuguesa', 'Soletrando: desafio da turma', -20, 'concluida', 'Fernanda Cristina'),
  at('f21', 'raio-x', 'Ciências da Natureza', 'Estados físicos da matéria', -22, 'concluida', 'Lucas Rufino', { nota: 8 }),
  at('f22', 'desafio-adaptativo', 'Educação Física', 'Esportes coletivos: regras e trabalho em equipe', -25, 'concluida', 'Bruno Tamburro'),
  at('f23', 'projeto', 'Artes', 'Feira de ciências e artes', -30, 'expirada', 'Bruno Tamburro'),
]

/** notas de Prova Genial "novas" na primeira visita (as outras já foram vistas) */
const NOTAS_NOVAS_INICIAIS = ['f8']

export type EstadoEscolas = {
  semeado: boolean
  /** provas com nota liberada que o estudante já viu no modal */
  notasVistas: string[]
  ui: Ui
}
export type Aba = 'todas' | 'andamento' | 'finalizadas'
export type Ordem = 'proxima' | 'distante'
export type Ui = { aba: Aba; busca: string; ordem: Ordem; disc: string[]; tipos: string[]; status: string[]; pagina: number; filtros: boolean }
export const UI_PADRAO: Ui = { aba: 'andamento', busca: '', ordem: 'proxima', disc: [], tipos: [], status: [], pagina: 1, filtros: false }
export const ESCOLAS_INICIAL: EstadoEscolas = { semeado: false, notasVistas: [], ui: UI_PADRAO }

/** acrescenta os exemplos na conta (uma vez só) */
export function semearAtividades(x: Conta) {
  const m = (x.mods.escolas as EstadoEscolas | undefined) ?? JSON.parse(JSON.stringify(ESCOLAS_INICIAL))
  if (m.semeado) return
  const ids = new Set(x.atividades.map((a) => a.id))
  ATIVIDADES_EXTRAS.forEach((a) => !ids.has(a.id) && x.atividades.push(JSON.parse(JSON.stringify(a))))
  m.notasVistas = x.atividades.filter((a) => a.tipo === 'prova-genial' && a.nota !== undefined && !NOTAS_NOVAS_INICIAIS.includes(a.id)).map((a) => a.id)
  m.semeado = true
  x.mods.escolas = m
}

/* ------------------------------------------------------------------ regras */
export const finalizada = (a: Atividade) => a.status === 'concluida' || a.status === 'expirada'
export const extra = (a: Atividade): Extra => EXTRAS[a.id] ?? {}

export type CorPilula = 'vermelho' | 'laranja' | 'verde' | 'cinza' | 'azul'
export type Situacao = {
  grupo: 'andamento' | 'finalizadas'
  pilulas: { txt: string; cor: CorPilula }[]
  /** selo da miniatura: relógio (iniciada e não terminada) ou ✓ (concluída) */
  selo?: 'relogio' | 'ok'
  bloqueada?: boolean
  /** rótulos usados no filtro Status */
  status: string[]
}

export function situacao(a: Atividade): Situacao {
  const e = extra(a)
  if (a.status === 'concluida') {
    const pil: Situacao['pilulas'] = [{ txt: 'Finalizado', cor: 'cinza' }]
    const st = ['Finalizado']
    if (a.tipo === 'prova-genial') {
      if (a.nota !== undefined) {
        pil.push({ txt: 'Nota liberada', cor: 'azul' })
        st.push('Nota liberada')
      } else {
        pil.push({ txt: 'Aguardando liberação da nota', cor: 'laranja' })
        st.push('Aguardando liberação da nota')
      }
    }
    return { grupo: 'finalizadas', pilulas: pil, selo: 'ok', status: st }
  }
  if (a.status === 'expirada') {
    if (e.semRespostas) return { grupo: 'finalizadas', pilulas: [{ txt: 'Não Iniciado', cor: 'vermelho' }], status: ['Não iniciado'] }
    return { grupo: 'finalizadas', pilulas: [{ txt: 'Prazo expirado', cor: 'cinza' }], selo: 'ok', status: ['Prazo expirado'] }
  }
  if (e.bloqueada) return { grupo: 'andamento', pilulas: [{ txt: 'Bloqueada', cor: 'laranja' }], bloqueada: true, status: ['Bloqueado'] }
  if (a.status === 'atrasada') return { grupo: 'andamento', pilulas: [{ txt: 'Entrega atrasada', cor: 'vermelho' }], selo: 'relogio', status: ['Atrasada'] }
  const cor: CorPilula = a.dias <= 0 ? 'vermelho' : a.dias === 1 ? 'laranja' : 'verde'
  const txt = a.prazo && a.prazo.startsWith('Entrega') ? a.prazo : a.dias <= 0 ? 'Entrega em 3hrs' : a.dias === 1 ? 'Entrega amanhã' : `Entrega em ${a.dias} dias`
  return { grupo: 'andamento', pilulas: [{ txt, cor }], selo: a.status === 'andamento' ? 'relogio' : undefined, status: [a.status === 'andamento' ? 'Em andamento' : 'Não iniciado'] }
}

/** avaliações em azul, atividades em laranja (mesma regra da Home) */
export const corDoTipo = (t: TipoAtividade) => (TIPOS_ATIVIDADE[t].avaliacao ? '#3892f3' : '#e46f00')

/** rótulo do tipo no card/filtro */
export const rotuloTipo = (t: TipoAtividade) => (t === 'desafio-adaptativo' ? 'Desafio adaptativo' : TIPOS_ATIVIDADE[t].rot)

/** tela de destino de cada tipo conforme o status (tabela 4.6 do spec) */
export function destino(a: Atividade): { mod: string; tela?: string; p: Record<string, unknown> } {
  const mod = TIPOS_ATIVIDADE[a.tipo].mod
  const fim = finalizada(a)
  if (a.tipo === 'tarefa') return { mod, tela: fim ? 'resultado' : 'topicos', p: { id: a.id } }
  if (a.tipo === 'raio-x') return { mod, tela: fim ? 'resultado' : 'missao', p: { id: a.id } }
  return { mod, p: { id: a.id } }
}

/** ordenação: prazo mais próximo primeiro (finalizadas: a mais recente primeiro) */
export const chaveOrdem = (a: Atividade) => (finalizada(a) ? 1000 + Math.abs(a.dias) : a.dias)

/** compara sem acentos e sem maiúsculas */
export const simples = (s: string) =>
  s
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()

/* ------------------------------------------------------------------ disciplinas (hexágonos) */
export const DISCIPLINAS: Record<string, { cor: string; cor2: string; arte: string }> = {
  Matemática: { cor: '#e5484d', cor2: '#b8282d', arte: 'prova-genial/disciplina-matematica-regua' },
  História: { cor: '#f5b935', cor2: '#c98d10', arte: 'prova-genial/disciplina-historia-piramides' },
  Ciências: { cor: '#3fbf7f', cor2: '#22915a', arte: 'prova-genial/disciplina-ciencias-frasco' },
  'Ciências da Natureza': { cor: '#3fbf7f', cor2: '#22915a', arte: 'prova-genial/disciplina-ciencias-frasco' },
  Geografia: { cor: '#4aa3f5', cor2: '#1f74c4', arte: 'treinos/disciplinas/geografia' },
  Artes: { cor: '#f07ab6', cor2: '#c64b8b', arte: 'treinos/disciplinas/artes' },
  'Língua Portuguesa': { cor: '#f59a4a', cor2: '#c96b1c', arte: 'treinos/disciplinas/portugues' },
  'Língua Inglesa': { cor: '#9b6bf0', cor2: '#6c3fc4', arte: 'treinos/disciplinas/ingles' },
  'Educação Física': { cor: '#2fc3b5', cor2: '#13897f', arte: 'treinos/disciplinas/educacao-fisica' },
}
export const disciplina = (d: string) => DISCIPLINAS[d] ?? DISCIPLINAS['Matemática']
