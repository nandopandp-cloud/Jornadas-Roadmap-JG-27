// Planetas (Squad · Exploradores): galáxias → planetas → trilha de níveis com missões, recompensas e Batalha VS.
// Atalhos: #/p/squad?screen=planetas.<id> (ver TELAS). Integrações: Home abre ir('planetas', 'planeta', { id }).
import { Navegador, type DefTela } from './Navegador'

const MITO = 'planeta-mitologia'
const kraken = (pos: number, extra: object = {}) => ({ nivel: 0, pos, ...extra })

const TELAS_DEF: Record<string, DefTela> = {
  galaxia: { tipo: 'galaxia', rot: 'Explorar · galáxia atual do explorador (Atlas)' },
  'galaxia-trocar': { tipo: 'galaxia', galaxia: 'atlas', menu: true, rot: 'Explorar · dropdown Trocar de Galáxia' },
  'galaxia-dica': { tipo: 'galaxia', galaxia: 'atlas', dica: true, rot: 'Explorar · tooltip da funcionalidade' },
  'galaxia-lumina': { tipo: 'galaxia', galaxia: 'lumina', rot: 'Explorar · Galáxia Lumina' },
  'galaxia-nebular': { tipo: 'galaxia', galaxia: 'nebular', rot: 'Explorar · Galáxia Nebular' },
  'galaxia-orion': { tipo: 'galaxia', galaxia: 'orion', rot: 'Explorar · Galáxia Órion' },
  lista: { tipo: 'lista', rot: 'Lista · todos os planetas' },
  'lista-galaxias': { tipo: 'lista', menuGalaxias: true, rot: 'Lista · dropdown Galáxias' },
  'lista-busca': { tipo: 'lista', busca: 'Mit', status: ['andamento'], menuFiltro: true, rot: 'Lista · busca "Mit" + filtro Em andamento' },
  'lista-vazio': { tipo: 'lista', busca: 'Netuno', rot: 'Lista · busca sem resultado' },
  planeta: { tipo: 'trilha', planeta: MITO, chegada: true, rot: 'Planeta · chegada (Mitologia) e trilha' },
  trilha: { tipo: 'trilha', planeta: MITO, cenario: { prog: kraken(1) }, rot: 'Trilha · Nível 1 O Kraken (Missão 2 atual)' },
  'trilha-bloqueada': { tipo: 'trilha', planeta: MITO, cenario: { prog: kraken(1), modal: { k: 'bloq', ni: 0, i: 2 } }, rot: 'Modal · missão bloqueada' },
  missao: { tipo: 'trilha', planeta: MITO, cenario: { prog: kraken(1), modal: { k: 'missao', ni: 0, i: 1 } }, rot: 'Modal · missão (Batalha Solo)' },
  'missao-quiz': { tipo: 'trilha', planeta: MITO, cenario: { prog: kraken(1), quiz: { ni: 0, i: 1 } }, rot: 'Missão · Batalha Solo em andamento (quiz)' },
  'missao-treinos': { tipo: 'trilha', planeta: MITO, cenario: { prog: kraken(0, { etapa: 1 }), modal: { k: 'missao', ni: 0, i: 0 } }, rot: 'Modal · Treinos com etapas (1 de 3)' },
  'missao-vs': { tipo: 'trilha', planeta: MITO, cenario: { prog: kraken(2), modal: { k: 'vs', ni: 0, i: 2 } }, rot: 'Modal · Batalha VS (etapas)' },
  'missao-vs-aguardando': { tipo: 'trilha', planeta: MITO, cenario: { prog: kraken(2, { vs: ['andamento', 'andamento', 'andamento'] }), modal: { k: 'vs', ni: 0, i: 2 } }, rot: 'Modal · Batalha VS aguardando oponentes' },
  'missao-vs-derrota': { tipo: 'trilha', planeta: MITO, cenario: { prog: kraken(2, { vs: ['ok', 'ok', 'perdeu'], vsRodada: 0 }), modal: { k: 'vs', ni: 0, i: 2 } }, rot: 'Modal · Batalha VS com derrota (batalhar novamente)' },
  recompensa: { tipo: 'trilha', planeta: MITO, cenario: { prog: kraken(3), modal: { k: 'premio', ni: 0, i: 3 } }, rot: 'Modal · recompensa de pontos' },
  'missao-narrativa': { tipo: 'trilha', planeta: MITO, cenario: { prog: kraken(4), modal: { k: 'missao', ni: 0, i: 4 } }, rot: 'Modal · missão Narrativa (leva a Narrativas)' },
  'missao-licao': { tipo: 'trilha', planeta: MITO, cenario: { prog: kraken(5), modal: { k: 'missao', ni: 0, i: 5 } }, rot: 'Modal · missão Atividade (leva a Lição)' },
  'recompensa-carta': { tipo: 'trilha', planeta: MITO, cenario: { prog: kraken(7), modal: { k: 'premio', ni: 0, i: 7 } }, rot: 'Modal · carta colecionável' },
  'missao-final': { tipo: 'trilha', planeta: MITO, cenario: { prog: kraken(8), modal: { k: 'missao', ni: 0, i: 8 } }, rot: 'Modal · Missão final (Kraken)' },
  'nivel-concluido': { tipo: 'trilha', planeta: MITO, cenario: { prog: { nivel: 1, pos: 0 }, modal: { k: 'nivel', ni: 0 }, confete: true }, rot: 'Nível concluído (confete)' },
  'trilha-nivel2': { tipo: 'trilha', planeta: MITO, cenario: { prog: { nivel: 1, pos: 0 } }, rot: 'Trilha · fim do Nível 1 e início do Nível 2' },
  'recompensa-item': { tipo: 'trilha', planeta: MITO, cenario: { prog: { nivel: 1, pos: 3 }, modal: { k: 'premio', ni: 1, i: 3 } }, rot: 'Modal · recompensa item de avatar' },
  'recompensa-cenario': { tipo: 'trilha', planeta: MITO, cenario: { prog: { nivel: 2, pos: 2 }, modal: { k: 'premio', ni: 2, i: 2 } }, rot: 'Modal · recompensa cenário' },
  concluido: { tipo: 'trilha', planeta: MITO, cenario: { prog: { nivel: 6, pos: 0 }, modal: { k: 'planeta' }, confete: true }, rot: 'Planeta concluído' },
  trocar: { tipo: 'trilha', planeta: MITO, cenario: { prog: kraken(1), drawer: true }, rot: 'Drawer · Trocar planeta' },
  'trocar-vazio': { tipo: 'trilha', planeta: MITO, cenario: { prog: kraken(1), drawer: true, drawerBusca: 'Netuno' }, rot: 'Drawer · Trocar planeta sem resultado' },
  'trilha-computacao': { tipo: 'trilha', planeta: 'planeta-computacao', rot: 'Trilha · outro planeta (Computação, tema azul)' },
}

export const TELAS = Object.entries(TELAS_DEF).map(([id, d]) => ({ id, rot: d.rot }))

export default function Modulo() {
  return <Navegador mod="planetas" telas={TELAS_DEF} inicial={TELAS_DEF.galaxia} planetaPadrao={MITO} />
}
