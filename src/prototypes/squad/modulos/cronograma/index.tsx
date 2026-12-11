// Planetas Cronograma (Squad · Exploradores): variação de Planetas em que o Planeta Terra (galáxia Órion) segue o
// calendário da iniciativa — níveis = bimestres, missões semanais liberadas por data ("Desbloqueia em dd/mm/aaaa").
// Reaproveita as telas e o progresso do módulo planetas. "Hoje" do protótipo = 11/12/2026 (há um seletor de data de demonstração na trilha).
import { Navegador, type DefTela } from '../planetas/Navegador'
import { HOJE } from '../planetas/dados'

const TERRA = 'planeta-terra'
const n1 = (pos: number) => ({ nivel: 0, pos })

const TELAS_DEF: Record<string, DefTela> = {
  galaxia: { tipo: 'galaxia', galaxia: 'orion', destaque: TERRA, rot: 'Explorar · Galáxia Órion com o Planeta Terra' },
  planeta: { tipo: 'trilha', planeta: TERRA, chegada: true, rot: 'Planeta Terra · chegada e trilha' },
  trilha: { tipo: 'trilha', planeta: TERRA, cenario: { prog: n1(0), hoje: HOJE }, rot: 'Trilha · 1° Bimestre hoje (11/12/2026): bloqueio por condição e por data' },
  'trilha-data': { tipo: 'trilha', planeta: TERRA, cenario: { prog: n1(0), hoje: '2026-11-25' }, rot: 'Trilha · Missão 3 bloqueada por data (hoje simulado 25/11/2026)' },
  'trilha-condicao': { tipo: 'trilha', planeta: TERRA, cenario: { prog: n1(1), hoje: HOJE }, rot: 'Trilha · data passou, mas bloqueada por condição' },
  'trilha-liberada': { tipo: 'trilha', planeta: TERRA, cenario: { prog: n1(2), hoje: HOJE }, rot: 'Trilha · Missão 3 liberada (2 / 12)' },
  'trilha-espera-data': { tipo: 'trilha', planeta: TERRA, cenario: { prog: n1(8), hoje: HOJE }, rot: 'Trilha · é a vez da Missão 7, que só libera em 14/12/2026' },
  'modal-data': { tipo: 'trilha', planeta: TERRA, cenario: { prog: n1(0), hoje: '2026-11-25', modal: { k: 'bloq', ni: 0, i: 2 } }, rot: 'Modal · missão bloqueada por data' },
  'modal-condicao': { tipo: 'trilha', planeta: TERRA, cenario: { prog: n1(1), hoje: HOJE, modal: { k: 'bloq', ni: 0, i: 2 } }, rot: 'Modal · missão bloqueada por condição' },
  'modal-desafio': { tipo: 'trilha', planeta: TERRA, cenario: { prog: n1(2), hoje: HOJE, modal: { k: 'missao', ni: 0, i: 2 } }, rot: 'Modal · Atividade da Escola · Desafio Adaptativo' },
  'modal-tarefa': { tipo: 'trilha', planeta: TERRA, cenario: { prog: n1(6), hoje: HOJE, modal: { k: 'missao', ni: 0, i: 6 } }, rot: 'Modal · Atividade da Escola · Tarefa' },
  'modal-campeonato': { tipo: 'trilha', planeta: TERRA, cenario: { prog: n1(8), hoje: '2026-12-14', modal: { k: 'missao', ni: 0, i: 8 } }, rot: 'Modal · Atividade da Escola · Campeonato (hoje simulado 14/12/2026)' },
  recompensa: { tipo: 'trilha', planeta: TERRA, cenario: { prog: n1(3), hoje: HOJE, modal: { k: 'premio', ni: 0, i: 3 } }, rot: 'Modal · recompensa (cápsula de pontos)' },
  'missao-vs': { tipo: 'trilha', planeta: TERRA, cenario: { prog: n1(7), hoje: HOJE, modal: { k: 'vs', ni: 0, i: 7 } }, rot: 'Modal · Batalha VS no cronograma' },
  'nivel-concluido': { tipo: 'trilha', planeta: TERRA, cenario: { prog: { nivel: 1, pos: 0 }, hoje: '2026-12-21', modal: { k: 'nivel', ni: 0 }, confete: true }, rot: '1° Bimestre concluído (hoje simulado 21/12/2026)' },
  concluido: { tipo: 'trilha', planeta: TERRA, cenario: { prog: { nivel: 4, pos: 0 }, hoje: '2027-06-28', modal: { k: 'planeta' }, confete: true }, rot: 'Planeta Terra concluído (hoje simulado 28/06/2027)' },
  trocar: { tipo: 'trilha', planeta: TERRA, cenario: { prog: n1(0), hoje: HOJE, drawer: true }, rot: 'Drawer · Trocar planeta' },
  lista: { tipo: 'lista', rot: 'Lista · todos os planetas' },
}

export const TELAS = Object.entries(TELAS_DEF).map(([id, d]) => ({ id, rot: d.rot }))

export default function Modulo() {
  return <Navegador mod="cronograma" telas={TELAS_DEF} inicial={TELAS_DEF.galaxia} planetaPadrao={TERRA} />
}
