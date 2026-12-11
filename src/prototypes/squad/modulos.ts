// Registro dos módulos da Squad: nome, ícone, grupo no menu e carregamento sob demanda.
import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

export type ModuloDef = {
  id: string
  nome: string
  /** arte do ícone (public/squad/… ou ./3d/…) */
  icone: string
  /** grupo no menu expandido */
  grupo: 'Início' | 'Escola' | 'Aprender' | 'Jogar e competir' | 'Recompensas' | 'Você' | 'Acesso'
  /** aparece na barra lateral curta */
  lateral?: boolean
  /** descrição curta (menu e buscas) */
  desc?: string
  comp: LazyExoticComponent<ComponentType>
}

const m = (f: () => Promise<{ default: ComponentType }>) => lazy(f)

export const MODULOS: ModuloDef[] = [
  { id: 'home', nome: 'Início', icone: 'comum/ic-inicio', grupo: 'Início', lateral: true, comp: m(() => import('./modulos/home')) },

  { id: 'escolas', nome: 'Escolas', icone: 'comum/ic-escolas', grupo: 'Escola', lateral: true, desc: 'Atividades e avaliações da sua escola', comp: m(() => import('./modulos/escolas')) },
  { id: 'tarefas', nome: 'Tarefas', icone: 'comum/ic-tarefas', grupo: 'Escola', desc: 'Tarefas enviadas pelo professor', comp: m(() => import('./modulos/tarefas')) },
  { id: 'prova-genial', nome: 'Prova Genial', icone: 'comum/ic-prova-genial', grupo: 'Escola', desc: 'Avaliações com correção na hora', comp: m(() => import('./modulos/prova-genial')) },
  { id: 'raio-x', nome: 'Raio-x', icone: 'comum/ic-raio-x', grupo: 'Escola', desc: 'Diagnóstico do que você já sabe', comp: m(() => import('./modulos/raio-x')) },
  { id: 'redacao', nome: 'Redação', icone: 'comum/ic-redacao', grupo: 'Escola', desc: 'Escreva e receba correção', comp: m(() => import('./modulos/redacao')) },
  { id: 'projetos', nome: 'Projetos', icone: 'comum/ic-projetos', grupo: 'Escola', desc: 'Projetos em grupo', comp: m(() => import('./modulos/projetos')) },

  { id: 'biblioteca', nome: 'Biblioteca', icone: 'comum/ic-biblioteca', grupo: 'Aprender', lateral: true, desc: 'Livros e conteúdos', comp: m(() => import('./modulos/biblioteca')) },
  { id: 'planetas', nome: 'Planetas', icone: 'comum/ic-planetas', grupo: 'Aprender', lateral: true, desc: 'Explore os planetas da galáxia', comp: m(() => import('./modulos/planetas')) },
  { id: 'cronograma', nome: 'Cronograma', icone: 'comum/ic-cronograma', grupo: 'Aprender', desc: 'Planetas do cronograma da escola', comp: m(() => import('./modulos/cronograma')) },
  { id: 'licao', nome: 'Lição', icone: 'comum/ic-licao', grupo: 'Aprender', desc: 'Lições de trilha', comp: m(() => import('./modulos/licao')) },
  { id: 'narrativas', nome: 'Narrativas', icone: 'comum/ic-narrativas', grupo: 'Aprender', lateral: true, desc: 'Histórias interativas', comp: m(() => import('./modulos/narrativas')) },
  { id: 'treinos', nome: 'Treinos', icone: 'comum/ic-treinos', grupo: 'Aprender', desc: 'Pratique no seu ritmo', comp: m(() => import('./modulos/treinos')) },
  { id: 'desafio', nome: 'Desafio Adaptativo', icone: 'comum/ic-desafio', grupo: 'Aprender', desc: 'Questões que se ajustam a você', comp: m(() => import('./modulos/desafio')) },
  { id: 'alfabetizacao', nome: 'Alfabetização', icone: 'comum/ic-alfabetizacao', grupo: 'Aprender', desc: 'Planeta Alfa', comp: m(() => import('./modulos/alfabetizacao')) },
  { id: 'base', nome: 'Base da Nação', icone: 'comum/ic-base', grupo: 'Aprender', desc: 'Base comum de conhecimento', comp: m(() => import('./modulos/base')) },

  { id: 'batalhas', nome: 'Batalhas', icone: 'comum/ic-batalhas', grupo: 'Jogar e competir', lateral: true, desc: 'Desafie colegas', comp: m(() => import('./modulos/batalhas')) },
  { id: 'campeonato', nome: 'Campeonato', icone: 'comum/ic-campeonato', grupo: 'Jogar e competir', lateral: true, desc: 'Torneios da escola', comp: m(() => import('./modulos/campeonato')) },
  { id: 'olimpiadas', nome: 'Olimpíadas', icone: 'comum/ic-olimpiadas', grupo: 'Jogar e competir', desc: 'Olimpíadas do conhecimento', comp: m(() => import('./modulos/olimpiadas')) },

  { id: 'lojinha', nome: 'Lojinha', icone: 'comum/sidebar/gem.svg', grupo: 'Recompensas', lateral: true, desc: 'Troque seus pontos por itens', comp: m(() => import('./modulos/lojinha')) },
  { id: 'liga', nome: 'Liga das Estrelas', icone: 'comum/ic-liga', grupo: 'Recompensas', desc: 'Colete estrelas e resgate prêmios', comp: m(() => import('./modulos/liga')) },
  { id: 'galaxia', nome: 'Galáxia dos Campeões', icone: 'comum/ic-galaxia', grupo: 'Recompensas', desc: 'Suba de elo', comp: m(() => import('./modulos/galaxia')) },
  { id: 'poderes', nome: 'Poderes', icone: 'comum/ic-poderes', grupo: 'Recompensas', desc: 'Poderes para usar nas atividades', comp: m(() => import('./modulos/poderes')) },
  { id: 'conquistas', nome: 'Conquistas', icone: 'comum/ic-conquistas', grupo: 'Recompensas', desc: 'Sua coleção de conquistas', comp: m(() => import('./modulos/conquistas')) },
  { id: 'ofensiva', nome: 'Ofensiva', icone: 'comum/ic-ofensiva', grupo: 'Recompensas', desc: 'Dias seguidos estudando', comp: m(() => import('./modulos/ofensiva')) },

  { id: 'perfil', nome: 'Perfil', icone: 'comum/ic-perfil', grupo: 'Você', desc: 'Seu avatar e dados', comp: m(() => import('./modulos/perfil')) },
  { id: 'edu', nome: 'Edu', icone: 'comum/ic-edu', grupo: 'Você', desc: 'Seu assistente', comp: m(() => import('./modulos/edu')) },

  { id: 'login', nome: 'Entrar', icone: 'comum/ic-sair', grupo: 'Acesso', comp: m(() => import('./modulos/login')) },
  { id: 'onboarding', nome: 'Primeiro acesso', icone: 'comum/ic-onboarding', grupo: 'Acesso', comp: m(() => import('./modulos/onboarding')) },
]

export const MODULO = Object.fromEntries(MODULOS.map((x) => [x.id, x])) as Record<string, ModuloDef>

/** módulos que ocupam a tela toda (sem casca) */
export const SEM_CASCA = new Set(['login', 'onboarding'])
