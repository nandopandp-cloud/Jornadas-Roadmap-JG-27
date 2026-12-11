// Resultado da Prova Genial: nota, acertos por matéria, poderes usados, lista de questões com revisão,
// detalhes da atividade e avaliação da experiência. Estados: finalizada (nota), aguardando correção,
// tempo esgotado, bloqueada por saídas e expirada sem respostas.
import { motion } from 'framer-motion'
import { ArrowLeft, ChevronLeft, ChevronRight, CircleHelp, House, ShieldAlert, Star, Timer } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Arte, Barra, Botao, Confete, cx, num, useConfete } from '../../nucleo/ui'
import { CardProfessor, Estat, Folha, Hero, Hexagono, LinhaQuestao, Topicos, Zoom } from './comum'
import { LIMITE_PODERES, PODER, corrigir, duracaoTxt, materiasDa, nota1, respondida, tempoTxt, type Ctl } from './dados'
import { CorpoQuestao } from './questao-corpo'

export function TelaResultado({ prova, s, mudar, camada0 }: Ctl) {
  const { ir, aviso } = useSquad()
  const corr = corrigir(prova, s)
  const n = prova.questoes.length
  const multi = materiasDa(prova).length > 1
  const [camada, setCamada] = useState<null | 'detalhes' | 'topicos' | 'revisao'>(() => (camada0?.split(':')[0] as 'detalhes' | 'topicos' | 'revisao') ?? null)
  const [revIdx, setRevIdx] = useState(() => Number(camada0?.split(':')[1] ?? 0) || 0)
  const [zoom, setZoom] = useState<string | null>(null)
  const [confete, soltar] = useConfete()
  const liberada = s.notaLiberada !== false
  const semRespostas = corr.respondidas === 0
  const data = s.concluidaEm ?? '30/06/2026'

  useEffect(() => {
    if (liberada && !semRespostas && corr.nota >= 7 && s.fim === 'enviada') soltar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const subtitulo =
    s.fim === 'expirada'
      ? `Essa tarefa expirou em ${data}.`
      : s.fim === 'tempo'
        ? `O tempo acabou em ${data}. Suas respostas foram enviadas.`
        : s.fim === 'bloqueada'
          ? `Prova bloqueada e enviada em ${data}.`
          : `Finalizado em ${data}.`

  const abrirRevisao = (i: number) => {
    if (!liberada) return aviso('info', 'Aguardando correção', 'Você poderá rever as questões quando o professor liberar a nota.')
    setRevIdx(i)
    setCamada('revisao')
  }
  const avaliar = (k: number) => {
    mudar((x) => {
      x.avaliacao = k
    })
    aviso('ok', 'Obrigado pela avaliação!', 'Sua opinião ajuda a deixar a Prova Genial ainda melhor.')
  }
  const qRev = prova.questoes[revIdx]

  return (
    <div className="sq-pagina pg-res">
      <Confete ativo={confete} />
      <Hero titulo={liberada ? prova.titulo : 'Prova enviada com sucesso!'}>
        <p className="pg-hero__sub">
          {subtitulo}
          {!liberada && (
            <>
              <br />
              Agora é só aguardar a correção e a liberação da nota pelo seu professor.
            </>
          )}
        </p>
        <button type="button" className="pg-pilbt" onClick={() => setCamada('detalhes')}>
          Detalhes da atividade <CircleHelp />
        </button>
      </Hero>

      <div className="pg-col">
        {s.fim === 'bloqueada' && (
          <div className="pg-faixa pg-faixa--errou pg-faixa--g">
            <ShieldAlert /> Sua prova foi bloqueada porque você saiu da tela mais vezes do que o permitido. Ela foi enviada com as respostas que você já tinha marcado.
          </div>
        )}
        {s.fim === 'tempo' && !semRespostas && (
          <div className="pg-faixa pg-faixa--parcial pg-faixa--g">
            <Timer /> O tempo da prova acabou. As questões sem resposta contaram como não respondidas.
          </div>
        )}

        {semRespostas ? (
          <div className="pg-faixa pg-faixa--rosa pg-faixa--g">Você não respondeu a esta atividade antes do prazo final.</div>
        ) : (
          <>
            {liberada ? (
              <motion.div className="pg-nota" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
                Você tirou
                <motion.b initial={{ rotate: -10, scale: 0.4 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', damping: 9, delay: 0.2 }}>
                  {nota1(corr.nota)}
                </motion.b>
                na Prova genial
              </motion.div>
            ) : (
              <div className="pg-aguarda">
                <Arte n="prova-genial/despertador" />
                <span>
                  <b>Aguardando correção</b>
                  Seu professor ainda vai corrigir a prova e liberar a nota.
                </span>
                <Botao
                  v="contorno"
                  t="p"
                  onClick={() => {
                    mudar((x) => {
                      x.notaLiberada = true
                    })
                    soltar()
                    aviso('info', 'Nota liberada!', 'O professor corrigiu sua prova.')
                  }}
                >
                  Simular nota liberada
                </Botao>
              </div>
            )}

            <div className="pg-estats">
              {liberada ? (
                <Estat arte="poderes/icone-lista-respostas" valor={`${corr.acertos} de ${n} (${Math.round((corr.acertos / n) * 100)}%)`} rotulo="Respostas corretas" />
              ) : (
                <Estat arte="poderes/icone-lista-respostas" valor={`${corr.respondidas} de ${n} (${Math.round((corr.respondidas / n) * 100)}%)`} rotulo="Questões respondidas" />
              )}
              <Estat arte="poderes/icone-raio" valor={`${corr.poderesUsados} de ${LIMITE_PODERES} poderes`} rotulo="Poderes utilizados" />
              <Estat arte="poderes/icone-cronometro" valor={s.tempoUsado ? tempoTxt(s.tempoUsado) : duracaoTxt(prova.duracao)} rotulo="Tempo para concluir a prova" />
            </div>

            {liberada && s.premio && (
              <div className="pg-premio">
                <span>Você ganhou</span>
                <b>
                  <Arte n="comum/sidebar/gem.svg" /> +{num(s.premio.pontos)} pontos
                </b>
                <b>
                  <Star /> +{s.premio.estrelas} {s.premio.estrelas === 1 ? 'estrela' : 'estrelas'}
                </b>
              </div>
            )}

            {liberada && (
              <>
                <h2 className="pg-divtit">
                  <span>Acertos por matéria</span>
                </h2>
                <div className="pg-pormat">
                  {corr.porMateria.map((m) => (
                    <div key={m.d.id} className="pg-pormat__l">
                      <Hexagono d={m.d} t="p" />
                      <b>{m.d.nome}</b>
                      <Barra valor={m.acertos + m.parciais / 2} max={m.total} cor={m.d.cor} style={{ flex: 1, minWidth: 60 }} />
                      <span>
                        {m.acertos} de {m.total}
                        {m.parciais ? ` · ${m.parciais} parcial` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}

            <h2 className="pg-divtit">
              <span>Suas questões</span>
            </h2>
            <div className="pg-lista">
              {corr.itens.map((it, i) => (
                <LinhaQuestao
                  key={it.q.id}
                  n={i + 1}
                  materia={multi ? it.q.materia : undefined}
                  status={liberada ? it.status : respondida(it.q, s.respostas[it.q.id]) ? 'respondeu' : 'nao-respondeu'}
                  poder={it.poder}
                  onClick={() => abrirRevisao(i)}
                />
              ))}
            </div>
            {liberada && <p className="pg-dica-rev">Toque numa questão para ver sua resposta e a resolução.</p>}
          </>
        )}

        <h2 className="pg-divtit pg-divtit--leve">
          <span>Como foi sua experiência nesta Prova genial?</span>
        </h2>
        <div className="pg-estrelas" role="radiogroup" aria-label="Avaliação da experiência">
          {[1, 2, 3, 4, 5].map((k) => (
            <motion.button key={k} type="button" role="radio" aria-checked={s.avaliacao === k} aria-label={`${k} de 5`} className={cx('pg-estrela', (s.avaliacao ?? 0) >= k && 'pg-estrela--on')} whileTap={{ scale: 0.8 }} onClick={() => avaliar(k)}>
              <Star />
            </motion.button>
          ))}
        </div>
      </div>

      <div className="pg-rodape">
        <Botao v="contorno" ic={<ArrowLeft />} onClick={() => ir('escolas')}>
          Voltar para Escolas
        </Botao>
        <Botao ic={<House />} onClick={() => ir('home')}>
          Ir para o início
        </Botao>
      </div>

      <Folha
        aberta={camada === 'detalhes'}
        onFechar={() => setCamada(null)}
        rotulo="Detalhes da atividade"
      >
        <div className="pg-det">
          <h2 className="pg-folha__tit">Detalhes da atividade</h2>
          <p className="pg-folha__sub">{subtitulo}</p>
          <CardProfessor prova={prova} onTopicos={() => setCamada('topicos')} onZoom={setZoom} />
        </div>
      </Folha>
      <Folha
        aberta={camada === 'topicos'}
        onFechar={() => setCamada(null)}
        rotulo="Tópicos avaliados"
        rodape={
          <Botao v="contorno" ic={<ArrowLeft />} onClick={() => setCamada('detalhes')}>
            Voltar para detalhes
          </Botao>
        }
      >
        <Topicos prova={prova} />
      </Folha>
      <Folha
        aberta={camada === 'revisao' && !!qRev}
        onFechar={() => setCamada(null)}
        rotulo={`Revisão da questão ${revIdx + 1}`}
        rodape={
          <>
            <Botao v="contorno" ic={<ChevronLeft />} disabled={revIdx === 0} onClick={() => setRevIdx(revIdx - 1)}>
              <span className="pg-so-largo">Anterior</span>
            </Botao>
            <span className="pg-rev__n">
              Questão {revIdx + 1} de {n}
            </span>
            <Botao v="contorno" icFim={revIdx === n - 1 ? undefined : <ChevronRight />} onClick={() => (revIdx === n - 1 ? setCamada(null) : setRevIdx(revIdx + 1))}>
              {revIdx === n - 1 ? 'Fechar' : <span className="pg-so-largo">Próxima</span>}
            </Botao>
          </>
        }
      >
        {qRev && (
          <div className="pg-rev">
            <span className="pg-tag">QUESTÃO {revIdx + 1}</span>
            {s.poderes[qRev.id] && <p className="pg-rev__poder">Poder usado nesta questão: {PODER[s.poderes[qRev.id]].nome}</p>}
            <motion.div key={qRev.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}>
              <CorpoQuestao q={qRev} r={s.respostas[qRev.id]} modo="revisar" multi={multi} onZoom={setZoom} />
            </motion.div>
          </div>
        )}
      </Folha>
      <Zoom img={zoom} onFechar={() => setZoom(null)} />
    </div>
  )
}

