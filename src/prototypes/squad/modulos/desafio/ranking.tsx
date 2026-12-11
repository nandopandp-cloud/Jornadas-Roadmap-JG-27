// Ranking do Desafio: pódio, “Sua posição”, classificação geral (CARREGAR MAIS), regras e estado vazio.
import { motion } from 'framer-motion'
import { ArrowLeft, CircleHelp, Info, RefreshCw, Star, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Botao, Modal, arte, cx } from '../../nucleo/ui'
import { ATIVIDADE, montarRanking, tempo, type Aluno } from './dados'
import { alunoVoce, type EstadoDesafio } from './estado'

const POR_PAGINA = 10

const Metricas = ({ a, coluna }: { a: Aluno; coluna?: boolean }) => (
  <span className={cx('da-met', coluna && 'da-met--col')}>
    <span className="da-met__chip">
      <img src={arte('batalhas/icone-questoes')} alt="" /> {a.questoes} questões
    </span>
    <span className="da-met__chip">
      <img src={arte('batalhas/icone-cronometro')} alt="" /> {tempo(a.seg)}
    </span>
  </span>
)

const Avatar = ({ a, tam = 44 }: { a: Aluno; tam?: number }) => (
  <span className="da-av" style={{ width: tam, height: tam }}>
    <img src={arte(a.avatar)} alt="" />
  </span>
)

const Icone = ({ p }: { p: number }) =>
  p === 1 ? <img src={arte('batalhas/coroa-1')} alt="" /> : p === 2 ? <img src={arte('batalhas/medalha-2')} alt="" /> : p === 3 ? <img src={arte('batalhas/medalha-3')} alt="" /> : null

export function Regras({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  return (
    <Modal aberto={aberto} onFechar={onFechar} centro rotulo="Como funciona o ranking?">
      <div className="da-regras">
        <h2>Como funciona o ranking?</h2>
        <p>
          Sua posição no ranking é definida pela eficiência com que você conclui o Super desafio. Quanto menos questões você precisar responder para superar o nível Super Desafio, melhor será sua
          colocação. Em caso de empate, os critérios de desempate são:
        </p>
        <ul>
          <li>Menor tempo para concluir o desafio;</li>
          <li>Maior taxa de acertos</li>
        </ul>
        <Botao cheio onClick={onFechar}>
          Fechar
        </Botao>
      </div>
    </Modal>
  )
}

export function Ranking({ e, vazio, regras: regrasInicial }: { e: EstadoDesafio; vazio?: boolean; regras?: boolean }) {
  const { c, tela, voltar, podeVoltar } = useSquad()
  const [regras, setRegras] = useState(false)
  useEffect(() => {
    if (regrasInicial) setRegras(true)
  }, [regrasInicial])
  const [qtd, setQtd] = useState(POR_PAGINA)
  const [carregando, setCarregando] = useState(false)
  const voce = alunoVoce(e, c.usuario.nomeCompleto, c.usuario.avatar)
  // em andamento o estudante ainda não entra no ranking (só quem concluiu o Super Desafio)
  const lista = vazio ? [] : montarRanking(e.status === 'concluido' ? voce : null)
  const minha = lista.findIndex((a) => a.voce) + 1
  const [p1, p2, p3] = lista
  const mais = () => {
    setCarregando(true)
    window.setTimeout(() => {
      setQtd((q) => q + POR_PAGINA)
      setCarregando(false)
    }, 700)
  }
  const visiveis = lista.slice(0, qtd)
  const temMais = lista.length > qtd

  return (
    <div className="sq-pagina da-rk">
      <div className="da-rk__tit">
        <button type="button" className="da-rk__voltar" aria-label="Voltar" onClick={() => (podeVoltar ? voltar() : tela('home'))}>
          <ArrowLeft />
        </button>
        <h1>Ranking do Desafio</h1>
      </div>
      <p className="da-rk__cab">
        <Trophy className="da-rk__trofeu-ic" aria-hidden />
        <b>Classificação do Desafio:</b> <span>{ATIVIDADE.titulo}</span>
      </p>

      {vazio || !p1 ? (
        <section className="da-podio da-podio--vazio" style={{ backgroundImage: `url(${arte('batalhas/fundo-espaco-ranking')})` }}>
          <img src={arte('batalhas/ilustra-incentivo-ranking')} alt="" />
          <div>
            <strong>O ranking de alunos ainda está começando!</strong>
            <span>Seja o primeiro a encarar o desafio!</span>
          </div>
        </section>
      ) : (
        <section className="da-podio" aria-label="Pódio">
          <motion.article className="da-podio__1" style={{ backgroundImage: `url(${arte('batalhas/fundo-espaco-ranking')})` }} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <div className="da-podio__corpo">
              <img className="da-podio__coroa" src={arte('batalhas/coroa-1')} alt="" />
              <Avatar a={p1} tam={64} />
              <b>
                {p1.nome}
                {p1.voce && <em className="da-voce">Você</em>}
              </b>
              <Metricas a={p1} />
            </div>
            <footer>
              <Star /> Destaque da turma
            </footer>
          </motion.article>
          {[p2, p3].map(
            (a, i) =>
              a && (
                <motion.article key={a.nome} className="da-podio__n" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.08 }}>
                  <span className="da-podio__avm">
                    <Avatar a={a} tam={56} />
                    <img src={arte(i === 0 ? 'batalhas/medalha-2' : 'batalhas/medalha-3')} alt={`${i + 2}º lugar`} />
                  </span>
                  <b>
                    {a.nome}
                    {a.voce && <em className="da-voce">Você</em>}
                  </b>
                  <Metricas a={a} coluna />
                </motion.article>
              ),
          )}
        </section>
      )}

      <button type="button" className="da-rk__regras" onClick={() => setRegras(true)}>
        Conheça as regras do ranking do Desafio Adaptativo <CircleHelp />
      </button>

      {minha > 0 && voce && (
        <>
          <h2 className="da-rk__h2">Sua posição</h2>
          <div className="da-rk__minha">
            <b className="da-rk__pos">{minha}º</b>
            <Avatar a={voce} />
            <span className="da-rk__nome">{voce.nome}</span>
            <Metricas a={voce} />
          </div>
        </>
      )}

      <h2 className="da-rk__h2">Classificação geral</h2>
      <div className="da-tab" role="table" aria-label="Classificação geral">
        <div className="da-tab__cab" role="row">
          <span role="columnheader">Posição</span>
          <span role="columnheader">Nome</span>
          <span role="columnheader">Questões</span>
          <span role="columnheader">Tempo de Conclusão</span>
        </div>
        {lista.length === 0 ? (
          <div className="da-tab__vazio">
            <img src={arte('batalhas/vazio-planeta')} alt="" />
            <b>Ainda não há alunos no ranking</b>
            <p>Os alunos ainda não começaram a participar do Desafio Adaptativo. Que tal começar agora?</p>
            <Botao onClick={() => tela('home')}>Começar desafio</Botao>
          </div>
        ) : (
          visiveis.map((a, i) => {
            const pos = i + 1
            const some = temMais && i >= visiveis.length - 2
            return (
              <div key={a.nome + i} role="row" className={cx('da-tab__lin', a.voce && 'is-voce', some && `is-some${i === visiveis.length - 1 ? '2' : '1'}`)}>
                <span role="cell" className="da-tab__pos">
                  <i>
                    <Icone p={pos} />
                  </i>
                  {pos}º
                </span>
                <span role="cell" className="da-tab__nome">
                  <Avatar a={a} tam={40} />
                  <b>{a.nome}</b>
                  {a.voce && <em className="da-voce">Você</em>}
                </span>
                <span role="cell" className="da-tab__q">
                  <span className="da-met__chip">
                    <img src={arte('batalhas/icone-questoes')} alt="" /> {a.questoes} questões
                  </span>
                </span>
                <span role="cell" className="da-tab__t">
                  <span className="da-met__chip">
                    <img src={arte('batalhas/icone-cronometro')} alt="" /> {tempo(a.seg)}
                  </span>
                </span>
              </div>
            )
          })
        )}
      </div>
      {lista.length > 0 && (
        <div className="da-rk__mais">
          {temMais ? (
            <Botao v="contorno" ic={<RefreshCw />} carregando={carregando} onClick={mais}>
              Carregar mais
            </Botao>
          ) : (
            <small>Você chegou ao fim da classificação.</small>
          )}
        </div>
      )}
      <p className="da-rk__nota">
        <Info /> O ranking do desafio é atualizado a cada 5 minutos.
      </p>
      <Regras aberto={regras} onFechar={() => setRegras(false)} />
    </div>
  )
}
