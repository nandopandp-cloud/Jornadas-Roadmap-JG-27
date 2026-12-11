// Resultado com "Poderes utilizados" (Figma: Resultado Expirado com respostas da Prova Genial).
// Abre com os dados do Figma ("Grande viagem ao Egito") ou com o resultado da área de treino (rota.p.treino).
import { motion } from 'framer-motion'
import { AlertCircle, ArrowLeft, CheckCircle2, CircleHelp, RotateCcw, Star, XCircle } from 'lucide-react'
import { useState } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Arte, Botao, arte, cx } from '../../nucleo/ui'
import { PODER, RESULTADO_EXEMPLO, type PoderId, type StatusQ } from './dados'

type Q = { n: number; status: StatusQ; poder?: PoderId }

export function Resultado() {
  const { rota, ir, tela, aviso, voltar, podeVoltar } = useSquad()
  const p = rota.p ?? {}
  const treino = !!p.treino
  const questoes: Q[] = treino ? (p.questoes as Q[]) : RESULTADO_EXEMPLO.questoes
  const total = questoes.length
  const acertos = questoes.filter((q) => q.status !== 'errou').length // como no Figma: parcial conta como "se saiu bem"
  const usados = treino ? Number(p.usados ?? 0) : RESULTADO_EXEMPLO.poderesUsados
  const cota = treino ? Number(p.total ?? 3) : RESULTADO_EXEMPLO.poderesTotal
  const [nota, setNota] = useState(0)
  const [detalhes, setDetalhes] = useState(false)

  return (
    <div className="sq-pagina pd-res">
      <header className="pd-res__hero" style={{ backgroundImage: `url(${arte('poderes/resultado-fundo-topo')})` }}>
        <Arte n="poderes/resultado-lampada-prova-genial" className="pd-res__lampada" />
        <span className="pd-pilula-azul">{treino ? 'Área de treino' : 'Prova genial'}</span>
        <h1>{treino ? 'Treino de poderes' : RESULTADO_EXEMPLO.titulo}</h1>
        <p>{treino ? `Finalizado hoje · ${p.pontos ?? 0} pontos simulados` : `Finalizado em ${RESULTADO_EXEMPLO.data}.`}</p>
        <div style={{ position: 'relative' }}>
          <button type="button" className="pd-res__det" onClick={() => setDetalhes((v) => !v)} aria-expanded={detalhes}>
            Detalhes da atividade <CircleHelp size={14} />
          </button>
          {detalhes && (
            <motion.div className="pd-res__pop" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
              {treino ? (
                <>
                  <b>Área de treino de poderes</b>
                  <span>3 questões · 10 minutos · cota de 3 poderes</span>
                  <span>Os poderes e pontos do treino são simulados.</span>
                </>
              ) : (
                <>
                  <b>História · Prof. Paulo Henrique</b>
                  <span>10 questões · até 4h · poderes liberados (cota de 4)</span>
                  <span>Expirou com respostas em 30/06/2026.</span>
                </>
              )}
            </motion.div>
          )}
        </div>
      </header>

      <div className="pd-res__col">
        <div className="pd-res__faixa">
          Você se saiu bem em <b>{acertos}</b> de {total} questões analisadas
        </div>

        <div className="pd-res__stats">
          <div className="pd-res__stat">
            <Arte n="poderes/icone-lista-respostas" />
            <b>
              {acertos} de {total} ({Math.round((acertos / total) * 100)}%)
            </b>
            <small>Respostas corretas</small>
          </div>
          <div className="pd-res__stat">
            <Arte n="poderes/icone-raio" />
            <b>
              {usados} de {cota} poderes
            </b>
            <small>Poderes utilizados</small>
          </div>
          <div className="pd-res__stat">
            <Arte n="poderes/icone-cronometro" />
            <b>{treino ? '10min' : RESULTADO_EXEMPLO.tempo}</b>
            <small>Tempo para concluir {treino ? 'o treino' : 'a prova'}</small>
          </div>
        </div>

        <h2 className="pd-res__sec">
          <span>Suas questões</span>
        </h2>
        <ul className="pd-res__lista">
          {questoes.map((q, i) => (
            <motion.li key={q.n} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * i }}>
              {q.status === 'acertou' ? <CheckCircle2 className="pd-res__ok" /> : q.status === 'parcial' ? <AlertCircle className="pd-res__parc" /> : <XCircle className="pd-res__erro" />}
              <b>Questão {q.n}</b>
              {q.poder && (
                <span className="pd-dica" data-dica={`${PODER[q.poder].nome} utilizado`} tabIndex={0}>
                  <Arte n={PODER[q.poder].mini} />
                </span>
              )}
              <span className={cx('pd-res__selo', `pd-res__selo--${q.status}`)}>{q.status === 'acertou' ? 'Acertou' : q.status === 'parcial' ? 'Acertou parcialmente' : 'Errou'}</span>
            </motion.li>
          ))}
        </ul>

        <h2 className="pd-res__sec pd-res__sec--leve">
          <span>Como foi sua experiência {treino ? 'neste treino' : 'nesta Prova genial'}?</span>
        </h2>
        <div className="pd-res__estrelas" role="radiogroup" aria-label="Avaliação">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={nota === n}
              aria-label={`${n} estrela${n > 1 ? 's' : ''}`}
              className={cx(n <= nota && 'on')}
              onClick={() => {
                setNota(n)
                aviso('ok', 'Valeu pela avaliação!', 'Sua opinião ajuda a melhorar a plataforma.')
              }}
            >
              <Star />
            </button>
          ))}
        </div>
      </div>

      <footer className="pd-res__pe">
        {treino && (
          <Botao v="contorno" ic={<RotateCcw />} onClick={() => tela('treino', { k: Date.now() })}>
            Treinar de novo
          </Botao>
        )}
        <Botao v="neutro" ic={<ArrowLeft />} onClick={() => (treino ? ir('poderes') : podeVoltar ? voltar() : ir('poderes'))}>
          Voltar
        </Botao>
      </footer>
    </div>
  )
}
