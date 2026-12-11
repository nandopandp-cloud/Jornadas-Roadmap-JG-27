// O14–O16 e O25 · Ranking das Olimpíadas: nações (estandartes) e alunos por recorte (nação, escola, ano letivo, turma).
import { AnimatePresence, motion } from 'framer-motion'
import { CircleAlert, Home, RefreshCw, Shuffle, Star, Trophy } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Botao, Chip, Selo, arte, cx, num } from '../../nucleo/ui'
import { BotaoVoltar, Dica, PilulaPontos, Rosto, placar, useOlimp } from './comum'
import { ALUNOS, NACOES, RECORTES, type Aluno, type NacaoId, type Recorte } from './dados'

export type OpcoesRanking = { recorte?: Recorte; vazio?: boolean; final?: boolean }

export function Classificacao({ op = {} }: { op?: OpcoesRanking }) {
  const { c, ir, set, aviso, rota } = useSquad()
  const [m] = useOlimp()
  const o = c.olimpiadas
  const [recorte, setRecorte] = useState<Recorte>(op.recorte ?? 'nacoes')
  useEffect(() => setRecorte(op.recorte ?? 'nacoes'), [op.recorte])
  const posEvento = !o.ativa && o.encerrou
  const encerrado = posEvento || (o.ativa && (o.fase === 'venceu' || o.fase === 'perdeu' || o.fase === 'finais'))
  const vazio = !!op.vazio
  const u = c.usuario
  const N = NACOES[u.nacao]

  // 1ª visita ao ranking final apaga o "Novo!" da sidebar
  useEffect(() => {
    if (posEvento && o.novo && rota.mod === 'olimpiadas')
      set((x) => {
        x.olimpiadas.novo = false
      })
  }, [posEvento, o.novo, set, rota.mod])

  const alvo: Record<Recorte, [string, string]> = {
    nacoes: ['das', 'Nações'],
    nacao: ['da', `Nação ${N.nome}`],
    escola: ['da', /^escola/i.test(u.escola) ? u.escola : `Escola ${u.escola}`],
    ano: ['do', u.ano],
    turma: ['da Turma', `${u.turma} · ${u.escola}`],
  }

  const eu: Aluno = { id: 'eu', nome: u.nomeCompleto, escola: u.escola, turma: u.turma, ano: u.ano, nacao: u.nacao, pontos: m.pontos, eu: true }
  const lista = useMemo(() => {
    if (recorte === 'nacoes' || vazio) return []
    const f = ALUNOS.filter((a) =>
      recorte === 'nacao' ? a.nacao === u.nacao : recorte === 'escola' ? a.escola === u.escola : recorte === 'ano' ? a.ano === u.ano : a.escola === u.escola && a.turma === u.turma,
    )
    return [...f, eu].sort((x, y) => y.pontos - x.pontos)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recorte, vazio, m.pontos, u.nacao, u.escola, u.ano, u.turma])

  const sortear = () => {
    if (posEvento) return ir('home')
    if (!o.ativa) return ir('olimpiadas')
    if (o.fase === 'fechada') return aviso('info', 'A Arena está fechada agora', 'Os portões reabrem às 6h. Enquanto isso, acompanhe a classificação!')
    if (encerrado) return ir('olimpiadas')
    ir('olimpiadas', undefined, { sortear: true })
  }

  return (
    <div className="sq-pagina ol-rank">
      <div className="ol-rank__topo">
        <BotaoVoltar onClick={() => (posEvento ? ir('olimpiadas', 'podio-final') : ir('olimpiadas'))} />
      </div>
      <h1 className="ol-rank__titulo">
        Ranking das Olimpíadas
        <Dica texto="A classificação soma os pontos conquistados na Arena por cada explorador e por cada nação.">
          <button type="button" className="ol-info ol-info--teal" aria-label="Sobre o ranking">
            <CircleAlert size={18} />
          </button>
        </Dica>
      </h1>
      {encerrado && (
        <div className="ol-rank__final">
          <Selo cor="roxo" cheio ic={<Trophy size={14} />}>
            Resultado final · ranking congelado
          </Selo>
        </div>
      )}

      <div className="sq-card ol-rank__card">
        <img src={arte('olimpiadas/icone-trofeu')} alt="" />
        <h2>
          Classificação da Arena {alvo[recorte][0]} <span>{alvo[recorte][1]}</span>
        </h2>
      </div>

      <div className="ol-chips" role="group" aria-label="Recorte do ranking">
        {RECORTES.map((r) => (
          <Chip key={r.id} ativo={recorte === r.id} onClick={() => setRecorte(r.id)}>
            {r.rot}
          </Chip>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={recorte + (vazio ? 'v' : '')} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
          {recorte === 'nacoes' ? (
            vazio ? (
              <BannerVazio titulo="O ranking das nações ainda está começando!" />
            ) : (
              <BannerNacoes ordem={placar(m.nacoes, posEvento ? o.fase : o.ativa ? o.fase : 'aberta', u.nacao)} />
            )
          ) : vazio ? (
            <>
              <BannerVazio titulo="O ranking de alunos ainda está começando!" />
              <h3 className="ol-rank__secao">Classificação geral</h3>
              <div className="sq-card ol-rank__vazio">
                <img src={arte('olimpiadas/planeta-vazio')} alt="" />
                <b>Ainda não há alunos no ranking</b>
                <p>Sorteie um tópico e seja o primeiro a aparecer por aqui!</p>
                <Botao onClick={sortear}>{posEvento ? 'Voltar para a home' : 'Sortear tópico'}</Botao>
              </div>
            </>
          ) : (
            <Alunos lista={lista} recorte={recorte} />
          )}
        </motion.div>
      </AnimatePresence>

      {recorte !== 'nacoes' && !vazio && (
        <div className="sq-card ol-incentivo">
          <img src={arte('olimpiadas/ilustra-incentivo-ranking')} alt="" />
          <div>
            <b>{encerrado ? 'O evento acabou!' : 'Continue avançando na Arena!'}</b>
            <p>{encerrado ? 'Obrigado por competir. Fique de olho na próxima edição das Olimpíadas para ajudar sua nação de novo.' : 'Supere novos desafios, conquiste pontos e ajude sua nação a chegar ao topo.'}</p>
          </div>
          <Botao onClick={sortear} ic={posEvento ? <Home /> : encerrado ? undefined : <Shuffle />}>
            {posEvento ? 'Voltar para a home' : encerrado ? 'Ver resultado' : 'Sortear tópico'}
          </Botao>
        </div>
      )}

      <p className="ol-nota">
        <CircleAlert size={16} /> {encerrado ? 'Resultado final das Olimpíadas. O ranking não muda mais.' : 'O ranking da Arena é atualizado a cada 5 minutos.'}
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ nações */
const CORAS = ['olimpiadas/coroa-1', 'olimpiadas/coroa-2', 'olimpiadas/coroa-3']

export function Estandarte({ nacao, pos, pontos, atraso = 0, pequeno }: { nacao: NacaoId; pos: number; pontos?: number; atraso?: number; pequeno?: boolean }) {
  const n = NACOES[nacao]
  return (
    <motion.div
      className={cx('ol-est', pos === 0 && 'ol-est--1', pequeno && 'ol-est--p')}
      style={{ ['--cor' as string]: n.cor, ['--cor2' as string]: n.cor2 }}
      initial={{ opacity: 0, y: -30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: atraso, type: 'spring', stiffness: 160, damping: 14 }}
    >
      <span className="ol-est__haste" />
      <motion.div className="ol-est__pano" initial={{ scaleY: 0.05 }} animate={{ scaleY: 1 }} transition={{ delay: atraso + 0.15, duration: 0.7, ease: [0.2, 0.9, 0.3, 1.2] }}>
        <motion.img className="ol-est__coroa" src={arte(CORAS[pos])} alt={`${pos + 1}º lugar`} initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: atraso + 0.7, type: 'spring', stiffness: 420, damping: 12 }} />
        <img className="ol-est__emblema" src={arte(n.emblema)} alt={`Nação ${n.nome}`} />
        {pontos !== undefined && <PilulaPontos pontos={pontos} className="ol-est__pts" />}
      </motion.div>
    </motion.div>
  )
}

/* Pódio das nações como no Figma (O15 · frame 12397:153059): bandeiras em arte (a roxa é a verde com
   hue-rotate, igual à Liga), coroa + emblema + pílula de pontos dentro do pano e o personagem de cada
   nação grande, "saindo" da borda de baixo da arena (cortado na cintura, como no projeto). */
const BANDEIRA: Record<NacaoId, { src: string; filtro?: string }> = {
  natuur: { src: 'liga-das-estrelas/bandeira-verde' },
  yugen: { src: 'liga-das-estrelas/bandeira-verde', filtro: 'hue-rotate(150deg) saturate(2.4) brightness(0.8)' },
  astra: { src: 'liga-das-estrelas/bandeira-laranja' },
}
/** pose de líder (punho erguido) quando a nação está em 1º; as outras usam a pose de comemoração */
const POSE_LIDER: Partial<Record<NacaoId, string>> = { natuur: 'batalhas/personagem-natuur-vitoria' }

function BannerNacoes({ ordem }: { ordem: { id: NacaoId; pontos: number }[] }) {
  // pódio clássico: 2º à esquerda, 1º no centro (mais alto), 3º à direita
  const vis = [ordem[1], ordem[0], ordem[2]]
  return (
    <div className="ol-banner ol-nacoes">
      <img className="ol-banner__fundo" src={arte('olimpiadas/fundo-arena')} alt="" />
      <div className="ol-nacoes__grade">
        {vis.map((n, i) => {
          const pos = ordem.indexOf(n)
          const N = NACOES[n.id]
          const lider = pos === 0 ? POSE_LIDER[n.id] : undefined
          return (
            <div key={n.id} className={cx('ol-nacao', `ol-nacao--${pos + 1}`)}>
              <motion.div
                className="ol-nacao__bandeira"
                initial={{ y: '-120%' }}
                animate={{ y: 0 }}
                transition={{ type: 'spring', stiffness: 120, damping: 14, delay: 0.1 + i * 0.12 }}
              >
                <img className="ol-nacao__pano" src={arte(BANDEIRA[n.id].src)} alt="" style={{ filter: BANDEIRA[n.id].filtro }} />
                <img className="ol-nacao__coroa" src={arte(CORAS[pos])} alt={`${pos + 1}º lugar`} />
                <img className="ol-nacao__emblema" src={arte(N.emblema)} alt={`Nação ${N.nome}`} />
                <PilulaPontos pontos={n.pontos} className="ol-nacao__pts" />
              </motion.div>
              <motion.img
                className={cx('ol-nacao__heroi', lider && 'ol-nacao__heroi--lider')}
                src={arte(lider ?? N.vitoria)}
                alt={`Explorador ${N.nome}`}
                initial={{ y: '60%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 150, damping: 16, delay: 0.55 + i * 0.1 }}
              />
            </div>
          )
        })}
      </div>
      <ol className="ol-sr">
        {ordem.map((n, i) => (
          <li key={n.id}>
            {i + 1}º Nação {NACOES[n.id].nome}: {num(n.pontos)} pontos
          </li>
        ))}
      </ol>
    </div>
  )
}

function BannerVazio({ titulo }: { titulo: string }) {
  return (
    <div className="ol-banner ol-banner--vazio">
      <img className="ol-banner__fundo" src={arte('olimpiadas/fundo-arena')} alt="" />
      <motion.div className="ol-banner__msg" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        <img src={arte('olimpiadas/ilustra-podio-trofeu')} alt="" />
        <b>{titulo}</b>
        <span>Conclua desafios da Arena.</span>
      </motion.div>
    </div>
  )
}

/* ------------------------------------------------------------------ alunos */
const MEDALHA = ['olimpiadas/coroa-1', 'olimpiadas/medalha-2', 'olimpiadas/medalha-3']
const turmaDe = (a: Aluno) => `${a.escola} - ${a.turma}`

function Alunos({ lista, recorte }: { lista: Aluno[]; recorte: Recorte }) {
  const { c } = useSquad()
  const [mostra, setMostra] = useState(10)
  const [carregando, setCarregando] = useState(false)
  const destaque = RECORTES.find((r) => r.id === recorte)?.destaque ?? ''
  const minhaPos = lista.findIndex((a) => a.eu)
  const top = lista.slice(0, 3)
  const resto = lista.slice(0, mostra)
  const temMais = lista.length > mostra

  return (
    <>
      <div className="ol-podio">
        {top.map((a, i) => (
          <motion.div
            key={a.id}
            className={cx('ol-podio__card', i === 0 && 'ol-podio__card--1', a.eu && 'ol-podio__card--eu')}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 * i }}
          >
            {i === 0 && <img className="ol-podio__fundo" src={arte('olimpiadas/fundo-arena')} alt="" />}
            <div className="ol-podio__corpo">
              {a.eu && <span className="ol-podio__voce">Você</span>}
              {i === 0 && <img className="ol-podio__coroa" src={arte('olimpiadas/coroa-1')} alt="" />}
              <span className="ol-podio__rosto">
                <Rosto nacao={a.nacao} tam={i === 0 ? 64 : 56} />
                {i > 0 && <img className="ol-podio__medalha" src={arte(MEDALHA[i])} alt={`${i + 1}º lugar`} />}
              </span>
              <b>{a.eu ? c.usuario.nome : a.nome}</b>
              <small>{turmaDe(a)}</small>
              <PilulaPontos pontos={a.pontos} />
            </div>
            {i === 0 && (
              <span className="ol-podio__faixa">
                <Star size={14} fill="currentColor" /> {destaque}
              </span>
            )}
          </motion.div>
        ))}
      </div>

      {minhaPos > 2 && (
        <>
          <h3 className="ol-rank__secao">Sua posição</h3>
          <div className="ol-minha">
            <b className="ol-minha__pos">{minhaPos + 1}º</b>
            <Rosto nacao={c.usuario.nacao} tam={44} />
            <span className="ol-minha__nome">
              <b>{c.usuario.nomeCompleto}</b>
              <small>{turmaDe(lista[minhaPos])}</small>
            </span>
            <PilulaPontos pontos={lista[minhaPos].pontos} />
          </div>
        </>
      )}

      <h3 className="ol-rank__secao">Classificação geral</h3>
      <div className="sq-card sq-card--sem-p ol-tabela" role="table" aria-label="Classificação geral">
        <div className="ol-tabela__cab" role="row">
          <span role="columnheader">Posição</span>
          <span role="columnheader">Nome</span>
          <span role="columnheader">Pontos</span>
        </div>
        {resto.map((a, i) => {
          const esmaece = temMais && i >= mostra - 2
          return (
            <motion.div
              key={a.id}
              role="row"
              className={cx('ol-tabela__linha', a.eu && 'ol-tabela__linha--eu')}
              initial={{ opacity: 0 }}
              animate={{ opacity: esmaece ? (i === mostra - 1 ? 0.28 : 0.55) : 1 }}
              transition={{ delay: Math.min(0.4, (i % 10) * 0.03) }}
            >
              <span role="cell" className="ol-tabela__pos">
                <span className="ol-tabela__med">{i < 3 && <img src={arte(MEDALHA[i])} alt="" />}</span>
                {i + 1}º
              </span>
              <span role="cell" className="ol-tabela__nome">
                <Rosto nacao={a.nacao} tam={40} />
                <span>
                  <b>
                    {a.nome}
                    {a.eu && <em> (você)</em>}
                  </b>
                  <small>{turmaDe(a)}</small>
                </span>
              </span>
              <span role="cell" className="ol-tabela__pts">
                <PilulaPontos pontos={a.pontos} />
              </span>
            </motion.div>
          )
        })}
      </div>
      {temMais && (
        <div className="ol-carregar">
          <Botao
            v="contorno"
            t="p"
            ic={<RefreshCw />}
            carregando={carregando}
            onClick={() => {
              setCarregando(true)
              window.setTimeout(() => {
                setMostra((v) => v + 10)
                setCarregando(false)
              }, 650)
            }}
          >
            Carregar mais
          </Botao>
        </div>
      )}
    </>
  )
}
