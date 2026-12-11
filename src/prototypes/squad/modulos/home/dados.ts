// Dados da Home: galáxias e planetas do carrossel (nomes e artes do Figma da Home).

export type GalaxiaId = 'atlas' | 'lumina' | 'nebular' | 'orion'

export type PlanetaHome = {
  /** id do planeta (o mesmo do módulo Planetas e do catálogo 3D quando houver) */
  id: string
  nome: string
  /** arte 2D (public/squad/… ou ./planetas/<id>/poster.webp) */
  arte: string
  /** tem modelo 3D em public/planetas/<id>/ */
  tem3d?: boolean
  /** progresso de amostra quando a conta ainda não tem registro */
  nivelAmostra: number
}

export type GalaxiaHome = { id: GalaxiaId; nome: string; cor: string; fundo: string; atual: number; planetas: PlanetaHome[] }

const poster = (id: string) => `./planetas/${id}/poster.webp`

export const GALAXIAS: GalaxiaHome[] = [
  {
    id: 'atlas',
    nome: 'Atlas',
    cor: '#008c87',
    fundo: 'home/galaxia-atlas-fundo',
    atual: 1,
    planetas: [
      { id: 'planeta-emocoes', nome: 'Planeta das Emoções', arte: poster('planeta-emocoes'), tem3d: true, nivelAmostra: 6 },
      { id: 'planeta-mitologia', nome: 'Planeta da Mitologia', arte: 'home/planeta-atlas-mitologia', tem3d: true, nivelAmostra: 0 },
      { id: 'planeta-computacao', nome: 'Planeta da Computação', arte: 'home/planeta-atlas-lateral-2-computacao', tem3d: true, nivelAmostra: 2 },
      { id: 'planeta-esportes', nome: 'Planeta dos Esportes', arte: poster('planeta-esportes'), tem3d: true, nivelAmostra: 0 },
      { id: 'planeta-robotica', nome: 'Planeta da Robótica', arte: poster('planeta-robotica'), tem3d: true, nivelAmostra: 0 },
    ],
  },
  {
    id: 'lumina',
    nome: 'Lumina',
    cor: '#de3d82',
    fundo: 'home/galaxia-lumina-fundo-3',
    atual: 1,
    planetas: [
      { id: 'planeta-empreendedorismo', nome: 'Planeta do Empreendedorismo', arte: 'home/planeta-lumina-lateral-1', tem3d: true, nivelAmostra: 3 },
      { id: 'planeta-fantasia', nome: 'Planeta de Fantasia', arte: 'home/planeta-lumina-fantasia', tem3d: true, nivelAmostra: 0 },
      { id: 'planeta-tesouros', nome: 'Planeta dos Tesouros', arte: 'home/planeta-lumina-lateral-2', nivelAmostra: 0 },
      { id: 'planeta-educacao-financeira', nome: 'Planeta da Educação Financeira', arte: poster('planeta-educacao-financeira'), tem3d: true, nivelAmostra: 0 },
      { id: 'planeta-profissoes', nome: 'Planeta das Profissões', arte: poster('planeta-profissoes'), tem3d: true, nivelAmostra: 0 },
    ],
  },
  {
    id: 'nebular',
    nome: 'Nebular',
    cor: '#9d57f4',
    fundo: 'home/galaxia-nebular-fundo-3',
    atual: 1,
    planetas: [
      { id: 'planeta-musica', nome: 'Planeta da Música', arte: 'home/planeta-nebular-lateral-1-musica', tem3d: true, nivelAmostra: 5 },
      { id: 'planeta-perierga', nome: 'Planeta da Perierga', arte: 'home/planeta-nebular-perierga', nivelAmostra: 0 },
      { id: 'planeta-soma', nome: 'Planeta Soma', arte: 'home/planeta-nebular-lateral-2', nivelAmostra: 0 },
      { id: 'planeta-alfabetizacao', nome: 'Planeta da Alfabetização', arte: poster('planeta-alfabetizacao'), tem3d: true, nivelAmostra: 0 },
      { id: 'planeta-transito', nome: 'Planeta do Trânsito', arte: poster('planeta-transito'), tem3d: true, nivelAmostra: 0 },
    ],
  },
  {
    id: 'orion',
    nome: 'Órion',
    cor: '#5258e4',
    fundo: 'home/galaxia-orion-fundo-3',
    atual: 0,
    planetas: [
      { id: 'planeta-terra', nome: 'Planeta Terra', arte: 'home/planeta-orion-terra', tem3d: true, nivelAmostra: 0 },
      { id: 'planeta-artes', nome: 'Planeta das Artes', arte: 'home/planeta-orion-lateral-artes', tem3d: true, nivelAmostra: 1 },
    ],
  },
]

export const GALAXIA = Object.fromEntries(GALAXIAS.map((g) => [g.id, g])) as Record<GalaxiaId, GalaxiaHome>
