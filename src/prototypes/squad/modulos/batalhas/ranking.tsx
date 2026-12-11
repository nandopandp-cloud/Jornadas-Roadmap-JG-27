// Peças do ranking (Batalhas e Campeonato): pódio, sua posição, classificação geral, turmas e incentivo.
import { motion } from 'framer-motion'
import { Info, RefreshCw, Star } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Botao, Vazio, arte, cx } from '../../nucleo/ui'
import { Avatar, PilulaVitorias } from './comum'
import type { Nacao } from './dados'

export type Linha = { id: string; nome: string; nacao: Nacao; sub: string; vitorias: number; eu?: boolean }
const ordinal = (n: number) => `${n}º`

function Selo({ pos }: { pos: number }) {
  if (pos === 1) return <img className="bt-rk__selo" src={arte('batalhas/coroa-1')} alt="1º lugar" />
  if (pos === 2) return <img className="bt-rk__selo" src={arte('batalhas/medalha-2')} alt="2º lugar" />
  if (pos === 3) return <img className="bt-rk__selo" src={arte('batalhas/medalha-3')} alt="3º lugar" />
  return <span className="bt-rk__selo" />
}

/** pódio: 1º grande com fundo espacial; 2º e 3º com medalha */
export function Podio({ linhas, rotDestaque = 'Destaque da turma' }: { linhas: Linha[]; rotDestaque?: string }) {
  const [p1, p2, p3] = linhas
  if (!p1) return null
  return (
    <div className="bt-podio">
      <motion.div className={cx('bt-podio__1', p1.eu && 'bt-podio--eu')} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="bt-podio__ceu" style={{ backgroundImage: `url(${arte('batalhas/fundo-espaco-ranking')})` }}>
          <motion.img className="bt-podio__coroa" src={arte('batalhas/coroa-1')} alt="" initial={{ y: -20, rotate: -20, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} transition={{ delay: 0.3, type: 'spring' }} />
          <Avatar nacao={p1.nacao} t={64} anel />
          <b>{p1.eu ? 'Você' : p1.nome}</b>
          <small>{p1.sub}</small>
          <PilulaVitorias n={p1.vitorias} />
        </div>
        <div className="bt-podio__faixa">
          <Star /> {rotDestaque}
        </div>
      </motion.div>
      {[p2, p3].filter(Boolean).map((p, k) => (
        <motion.div key={p.id} className={cx('bt-podio__n', p.eu && 'bt-podio--eu')} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + k * 0.1 }}>
          <span className="bt-podio__av">
            <Avatar nacao={p.nacao} t={56} />
            <img src={arte(k === 0 ? 'batalhas/medalha-2' : 'batalhas/medalha-3')} alt={`${k + 2}º lugar`} />
          </span>
          <b>{p.eu ? 'Você' : p.nome}</b>
          <small>{p.sub}</small>
          <PilulaVitorias n={p.vitorias} />
        </motion.div>
      ))}
    </div>
  )
}

export function SuaPosicao({ pos, nome, sub, vitorias, nacao, escudo }: { pos: number; nome: string; sub: string; vitorias: number; nacao?: Nacao; escudo?: boolean }) {
  return (
    <div className="bt-suapos">
      <b className="bt-suapos__n">{ordinal(pos)}</b>
      {escudo ? <img className="bt-rk__esc" src={arte('batalhas/escudo-turma')} alt="" /> : nacao && <Avatar nacao={nacao} t={44} />}
      <div className="bt-suapos__txt">
        <b>{nome}</b>
        {sub && <small>{sub}</small>}
      </div>
      <PilulaVitorias n={vitorias} />
    </div>
  )
}

/** classificação geral com "Carregar mais" (as últimas linhas ficam esmaecidas) */
export function Tabela({ linhas, passo = 10, escudo }: { linhas: Linha[]; passo?: number; escudo?: boolean }) {
  const [n, setN] = useState(passo)
  const [carregando, setCarregando] = useState(false)
  const vis = linhas.slice(0, n)
  const temMais = n < linhas.length
  return (
    <>
      <div className="bt-rk" role="table" aria-label="Classificação geral">
        <div className="bt-rk__cab" role="row">
          <span>Posição</span>
          <span>Nome</span>
          <span>Vitórias</span>
        </div>
        {vis.map((l, i) => (
          <motion.div
            key={l.id}
            role="row"
            className={cx('bt-rk__linha', l.eu && 'bt-rk__linha--eu', temMais && i >= vis.length - 2 && `bt-rk__linha--some${i - vis.length + 3}`)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: Math.min(i, 12) * 0.02 }}
          >
            <span className="bt-rk__pos">
              <Selo pos={i + 1} />
              <b>{ordinal(i + 1)}</b>
            </span>
            <span className="bt-rk__nome">
              {escudo ? <img className="bt-rk__esc" src={arte('batalhas/escudo-turma')} alt="" /> : <Avatar nacao={l.nacao} t={36} />}
              <span>
                <b>{l.eu ? `${l.nome} (você)` : l.nome}</b>
                {l.sub && <small>{l.sub}</small>}
              </span>
            </span>
            <PilulaVitorias n={l.vitorias} />
          </motion.div>
        ))}
      </div>
      {temMais && (
        <div className="bt-centro">
          <Botao
            v="contorno"
            t="p"
            ic={<RefreshCw className={cx(carregando && 'bt-gira')} />}
            onClick={() => {
              setCarregando(true)
              window.setTimeout(() => {
                setN((x) => x + passo)
                setCarregando(false)
              }, 500)
            }}
          >
            Carregar mais
          </Botao>
        </div>
      )}
    </>
  )
}

export function Incentivo({ titulo, texto, rotBotao = 'Batalhar agora', aoBatalhar }: { titulo: string; texto: string; rotBotao?: string; aoBatalhar: () => void }) {
  return (
    <div className="bt-incentivo sq-card">
      <img src={arte('batalhas/ilustra-incentivo-ranking')} alt="" />
      <div>
        <b>{titulo}</b>
        <p>{texto}</p>
      </div>
      <Botao onClick={aoBatalhar}>{rotBotao}</Botao>
    </div>
  )
}

export const NotaRanking = ({ children }: { children: ReactNode }) => (
  <p className="bt-nota">
    <Info /> {children}
  </p>
)

export const RegrasPontuacao = ({ children }: { children: ReactNode }) => (
  <p className="bt-regras-pt">
    <b>Regras de pontuação:</b> {children}
  </p>
)

export function RankingVazio({ aoBatalhar, texto }: { aoBatalhar: () => void; texto?: string }) {
  return (
    <div className="sq-card bt-rk-vazio">
      <Vazio arte="batalhas/vazio-planeta" titulo="Ainda não há alunos no ranking" texto={texto ?? 'Ainda não houveram batalhas entre as turmas do seu ano. Seja o primeiro a aparecer aqui!'}>
        <Botao onClick={aoBatalhar}>Fazer primeira batalha</Botao>
      </Vazio>
    </div>
  )
}
