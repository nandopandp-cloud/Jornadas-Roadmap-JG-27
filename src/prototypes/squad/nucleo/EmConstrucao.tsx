// Tela provisória de um módulo ainda não montado.
import { MODULO } from '../modulos'
import { useSquad } from './estado'
import { Botao, Cabecalho, Vazio } from './ui'

export function EmConstrucao({ id }: { id: string }) {
  const { ir } = useSquad()
  return (
    <div className="sq-pagina">
      <Cabecalho titulo={MODULO[id]?.nome ?? id} trilha={[{ rot: 'Início', ir: () => ir('home') }, { rot: MODULO[id]?.nome ?? id }]} />
      <div className="sq-card">
        <Vazio arte="./3d/rocket.png" titulo="Chegando em breve" texto="Esta área está sendo preparada.">
          <Botao onClick={() => ir('home')}>Voltar para o início</Botao>
        </Vazio>
      </div>
    </div>
  )
}
