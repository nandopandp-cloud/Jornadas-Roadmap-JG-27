// Modo foco da Redação: "Enviar redação pronta" (arquivo) e "Tirar uma foto" (até 10 fotos),
// com câmera real (getUserMedia), fotos reais do estudante e leitura do texto:
// .txt/.docx são lidos de verdade; fotos e PDF passam pelo OCR em lerTextoImagem (se falhar → transcrição de exemplo com selo).
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  CloudUpload,
  Download,
  FileText,
  ImageIcon,
  Loader2,
  Maximize,
  Pencil,
  Plus,
  RefreshCw,
  RotateCw,
  SwitchCamera,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { MSG_ERRO, lerTextoArquivo, useCamera, type ErroCaptura } from '../../nucleo/captura'
import { useSquad, useTelaCheia } from '../../nucleo/estado'
import { Arte, Botao, IcBotao, Modal, arte, cx } from '../../nucleo/ui'
import { contar, rotuloContagem, temLacuna } from './correcao'
import { BarraFoco, BotaoVoltar, GavetaBaixo, GavetaFormato, ModalArte, ModalEnviar, PainelMateriais, Rodape, useRedacao, type Foto } from './comum'
import { LEITURA_ARQUIVO, LEITURA_PARCIAL, LEITURAS_FOTO } from './dados'
import { CONTEUDOS, SELO_EXEMPLO, lerTextoImagem } from './leitura'
import { ComLacunas, MINIMO } from './telas-escrita'

const MAX_MB = 10
const MAX_FOTOS = 10
const TENTATIVAS = 3
const kb = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)

function Contagem({ texto }: { texto: string }) {
  const { palavras, paragrafos } = contar(texto)
  return (
    <span className="rd-contagem rd-contagem--dir">
      {rotuloContagem(palavras, 'palavra', 'palavras')}
      <i />
      {rotuloContagem(paragrafos, 'parágrafo', 'parágrafos')}
    </span>
  )
}

function Dicas({ itens }: { itens: string[] }) {
  return (
    <ul className="rd-dicas">
      {itens.map((d) => (
        <li key={d}>{d}</li>
      ))}
    </ul>
  )
}

/* ================================================================== ARQUIVO */
type Cenario = 'ok' | 'parcial' | 'nada' | 'erro' | 'falha-upload' | 'real'
/** `texto` = texto real lido do arquivo; `exemplo` = arquivo real ainda sem leitura automática (foto/PDF) */
type Arq = { nome: string; bytes: number; ext: string; cenario: Cenario; falhou?: boolean; texto?: string; exemplo?: boolean; pendente?: boolean }
type FaseArq = 'inicial' | 'enviando' | 'falhou' | 'pronto' | 'lendo' | 'erro' | 'outro-jeito' | 'confira'
export type VarArquivo = 'inicial' | 'enviando' | 'falha' | 'formato' | 'grande' | 'pronto' | 'excluir' | 'lendo' | 'confira' | 'parcial' | 'nada' | 'erro' | 'outro-jeito'

const ACEITOS = ['jpg', 'jpeg', 'png', 'pdf', 'docx', 'txt']
const EXEMPLOS_ARQ: (Arq & { rot: string })[] = [
  { nome: 'minha-redacao.pdf', bytes: 180 * 1024, ext: 'pdf', cenario: 'ok', rot: 'lido inteiro' },
  { nome: 'redacao-escaneada.jpg', bytes: 2.4 * 1024 * 1024, ext: 'jpg', cenario: 'parcial', rot: 'leitura parcial' },
  { nome: 'folha-em-branco.png', bytes: 40 * 1024, ext: 'png', cenario: 'nada', rot: 'sem texto' },
  { nome: 'redacao-com-senha.pdf', bytes: 95 * 1024, ext: 'pdf', cenario: 'erro', rot: 'não abre' },
  { nome: 'redacao-final.docx', bytes: 120 * 1024, ext: 'docx', cenario: 'falha-upload', rot: 'falha no envio' },
]
const MSGS_LEITURA = ['Dando uma olhada no arquivo…', 'Conferindo o conteúdo…', 'Organizando o texto…', 'Quase lá! Preparando tudo…']

function TipoArq({ ext }: { ext: string }) {
  const e = ext === 'jpeg' ? 'jpg' : ext
  return <span className={cx('rd-tipo', `rd-tipo--${e}`)}>{e.toUpperCase()}</span>
}

function CardArquivo({ arq, fase, progresso, aoCancelar, aoTentar, aoExcluir }: { arq: Arq; fase: FaseArq; progresso: number; aoCancelar?: () => void; aoTentar?: () => void; aoExcluir?: () => void }) {
  const total = kb(arq.bytes)
  const enviados = kb((arq.bytes * Math.min(100, progresso)) / 100)
  return (
    <motion.div className={cx('rd-arq', fase === 'falhou' && 'rd-arq--erro')} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <div className="rd-arq__linha">
        <TipoArq ext={arq.ext} />
        <div className="rd-arq__txt">
          <b className="sq-trunc">{arq.nome}</b>
          {fase === 'enviando' && (
            <small>
              {enviados} de {total} • <Loader2 className="rd-gira" /> Carregando…
            </small>
          )}
          {fase === 'falhou' && (
            <small className="rd-erro-txt">
              <AlertCircle /> Falha ao carregar!
            </small>
          )}
          {fase !== 'enviando' && fase !== 'falhou' && <small>{total} • Pronto para ler</small>}
        </div>
        {fase === 'enviando' && aoCancelar && (
          <IcBotao rotulo="Cancelar envio" borda onClick={aoCancelar}>
            <X />
          </IcBotao>
        )}
        {fase === 'falhou' && aoTentar && (
          <IcBotao rotulo="Tentar de novo" borda onClick={aoTentar}>
            <RefreshCw />
          </IcBotao>
        )}
        {fase === 'pronto' && aoExcluir && (
          <IcBotao rotulo="Excluir arquivo" className="rd-lixo" onClick={aoExcluir}>
            <Trash2 />
          </IcBotao>
        )}
      </div>
      {(fase === 'enviando' || fase === 'falhou' || fase === 'lendo') && (
        <div className={cx('rd-progresso rd-progresso--fino', fase === 'falhou' && 'rd-progresso--erro')}>
          <i style={{ width: `${fase === 'falhou' ? 100 : progresso}%` }} />
        </div>
      )}
    </motion.div>
  )
}

export function Arquivo({ variante = 'inicial' }: { variante?: VarArquivo }) {
  useTelaCheia()
  const { voltar, podeVoltar, tela, aviso } = useSquad()
  const { mudar } = useRedacao()
  const ex = EXEMPLOS_ARQ[variante === 'parcial' ? 1 : variante === 'nada' ? 2 : variante === 'erro' || variante === 'outro-jeito' ? 3 : variante === 'falha' ? 4 : 0]
  const comArquivo = !['inicial', 'formato', 'grande'].includes(variante)
  const [arq, setArq] = useState<Arq | null>(comArquivo ? { ...ex, nome: variante === 'enviando' || variante === 'pronto' ? 'Redaçãodaescola.pdf' : ex.nome, falhou: variante === 'falha' } : null)
  const faseIni: FaseArq =
    variante === 'enviando'
      ? 'enviando'
      : variante === 'falha'
        ? 'falhou'
        : variante === 'lendo'
          ? 'lendo'
          : variante === 'confira' || variante === 'parcial'
            ? 'confira'
            : variante === 'erro'
              ? 'erro'
              : variante === 'outro-jeito'
                ? 'outro-jeito'
                : comArquivo
                  ? 'pronto'
                  : 'inicial'
  const [fase, setFase] = useState<FaseArq>(faseIni)
  const [progresso, setProgresso] = useState(variante === 'enviando' ? 50 : comArquivo ? 100 : 0)
  const [arrastando, setArrastando] = useState(false)
  const [msg, setMsg] = useState(0)
  const [tentativas, setTentativas] = useState(variante === 'erro' || variante === 'nada' ? 1 : variante === 'outro-jeito' ? TENTATIVAS : 0)
  const [texto, setTexto] = useState(variante === 'parcial' ? LEITURA_PARCIAL : LEITURA_ARQUIVO)
  const [modal, setModal] = useState<'excluir' | 'parcial' | 'nada' | 'enviar' | null>(variante === 'excluir' ? 'excluir' : variante === 'parcial' ? 'parcial' : variante === 'nada' ? 'nada' : null)
  const [materiais, setMateriais] = useState(false)
  const [outraForma, setOutraForma] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    mudar((v) => {
      v.formato = 'arquivo'
    })
    if (variante === 'formato') aviso('erro', 'Esse tipo de arquivo de redação não é aceito!', 'Envie em JPG, PNG, PDF, DOCX ou TXT.')
    if (variante === 'grande') aviso('erro', 'Esse arquivo é muito grande!', `Escolha um arquivo de até ${MAX_MB}MB.`)
    if (variante === 'falha') aviso('erro', 'Falha ao carregar o arquivo', 'Envie outra imagem ou documento legível e tente novamente.')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ---- envio (simulado: +8–18% a cada 220 ms) */
  useEffect(() => {
    if (fase !== 'enviando') return
    const i = window.setInterval(() => setProgresso((p) => Math.min(100, p + 8 + Math.random() * 10)), 220)
    return () => window.clearInterval(i)
  }, [fase])
  useEffect(() => {
    if (fase !== 'enviando' || progresso < 100 || !arq) return
    if (arq.cenario === 'falha-upload' && !arq.falhou) {
      setArq({ ...arq, falhou: true })
      setFase('falhou')
      aviso('erro', 'Falha ao carregar o arquivo', 'Envie outra imagem ou documento legível e tente novamente.')
    } else {
      setFase('pronto')
    }
  }, [fase, progresso, arq, aviso])

  /* ---- leitura (simulada) */
  useEffect(() => {
    if (fase !== 'lendo') return
    setMsg(0)
    setProgresso(0)
    const i = window.setInterval(() => setMsg((m) => m + 1), 900)
    const p = window.setInterval(() => setProgresso((v) => Math.min(100, v + 4)), 140)
    return () => {
      window.clearInterval(i)
      window.clearInterval(p)
    }
  }, [fase])
  useEffect(() => {
    if (fase !== 'lendo' || msg < MSGS_LEITURA.length || !arq || arq.pendente) return
    const falhar = (f: () => void) => {
      const n = tentativas + 1
      setTentativas(n)
      if (n >= TENTATIVAS) setFase('outro-jeito')
      else f()
    }
    if (arq.cenario === 'real') {
      setTexto(arq.texto ?? '')
      setFase('confira')
    } else if (arq.cenario === 'ok' || arq.cenario === 'falha-upload') {
      setTexto(LEITURA_ARQUIVO)
      setFase('confira')
    } else if (arq.cenario === 'parcial') {
      setTexto(LEITURA_PARCIAL)
      setFase('confira')
      setModal('parcial')
    } else if (arq.cenario === 'nada') {
      falhar(() => {
        setFase('pronto')
        setModal('nada')
      })
    } else falhar(() => setFase('erro'))
  }, [fase, msg, arq, tentativas])

  const escolher = (f: File) => {
    const ext = (f.name.split('.').pop() ?? '').toLowerCase()
    if (!ACEITOS.includes(ext)) {
      aviso('erro', 'Esse tipo de arquivo de redação não é aceito!', 'Envie em JPG, PNG, PDF, DOCX ou TXT.')
      return
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      aviso('erro', 'Esse arquivo é muito grande!', `Escolha um arquivo de até ${MAX_MB}MB.`)
      return
    }
    void lerArquivo(f, ext)
  }
  /** lê o texto real do arquivo antes de "enviar": .txt/.docx de verdade; foto/PDF por lerTextoImagem */
  const lerArquivo = async (f: File, ext: string) => {
    const base = { nome: f.name, bytes: f.size, ext }
    if (ext === 'txt' || ext === 'docx') {
      const t = await lerTextoArquivo(f).catch(() => null)
      if (t === null) comecarEnvio({ ...base, cenario: 'erro' })
      else if (!t.trim()) comecarEnvio({ ...base, cenario: 'nada' })
      else comecarEnvio({ ...base, cenario: 'real', texto: t })
      return
    }
    // foto/PDF: o envio começa já e o OCR roda junto; a etapa "lendo" espera o resultado (pendente)
    comecarEnvio({ ...base, cenario: 'real', pendente: true })
    void lerTextoImagem(f).then((t) =>
      setArq((v) =>
        !v || v.nome !== f.name || !v.pendente
          ? v
          : t === null
            ? // a leitura falhou (ex.: sem internet): transcrição de exemplo, sinalizada com selo
              { ...v, pendente: false, cenario: ext === 'pdf' ? 'ok' : 'parcial', exemplo: true }
            : { ...v, pendente: false, cenario: t.trim() ? 'real' : 'nada', texto: t },
      ),
    )
  }
  const comecarEnvio = (a: Arq) => {
    setArq(a)
    setProgresso(0)
    setFase('enviando')
  }
  const aoInput = (ev: ChangeEvent<HTMLInputElement>) => {
    const f = ev.target.files?.[0]
    if (f) escolher(f)
    ev.target.value = ''
  }
  const aoSoltar = (ev: DragEvent) => {
    ev.preventDefault()
    setArrastando(false)
    const f = ev.dataTransfer.files?.[0]
    if (f) escolher(f)
  }
  const recomecar = () => {
    setArq(null)
    setFase('inicial')
    setProgresso(0)
    setModal(null)
  }
  const irEditor = () => {
    mudar((v) => {
      v.rascunho = texto
      v.formato = 'arquivo'
      v.exemplo = !!arq?.exemplo
    })
    tela('editor')
  }
  const sair = () => (podeVoltar ? voltar() : tela('instrucoes'))
  const lacunas = temLacuna(texto)
  const caracteres = contar(texto).caracteres

  const area = (
    <div
      role="button"
      tabIndex={0}
      className={cx('rd-upload', arrastando && 'rd-upload--sobre', (fase === 'enviando' || fase === 'falhou' || fase === 'pronto') && 'rd-upload--apagado')}
      onClick={() => input.current?.click()}
      onKeyDown={(ev) => (ev.key === 'Enter' || ev.key === ' ') && input.current?.click()}
      onDragOver={(ev) => {
        ev.preventDefault()
        setArrastando(true)
      }}
      onDragLeave={() => setArrastando(false)}
      onDrop={aoSoltar}
    >
      <CloudUpload className="rd-upload__ic" />
      <b>{arrastando ? 'Solte o arquivo aqui' : 'Arraste e solte aqui'}</b>
      <span>ou clique para selecionar do seu dispositivo.</span>
      <small>Formatos: JPG, PNG, PDF, DOCX, TXT • até {MAX_MB} MB</small>
    </div>
  )

  let corpo: ReactNode
  let rodape: ReactNode
  if (fase === 'lendo' && arq) {
    corpo = (
      <div className="rd-envio">
        <h1 className="rd-titulo">Estamos lendo o texto do seu arquivo</h1>
        <p className="rd-suave">Só um instante. Não feche esta página.</p>
        <CardArquivo arq={arq} fase="lendo" progresso={progresso} />
        <motion.p key={msg} className="rd-lendo-msg" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
          <Loader2 className="rd-gira" /> {MSGS_LEITURA[Math.min(msg, MSGS_LEITURA.length - 1)]}
        </motion.p>
      </div>
    )
    rodape = (
      <Botao v="neutro" onClick={() => setFase('pronto')}>
        Cancelar
      </Botao>
    )
  } else if (fase === 'confira' && arq) {
    corpo = (
      <div className="rd-envio rd-envio--largo">
        <h1 className="rd-titulo">Confira o seu texto</h1>
        <p className="rd-suave">Este é o texto que encontramos no arquivo. Leia com calma, pode haver pequenos erros na leitura. Se quiser mudar algo, é só editar.</p>
        {arq.exemplo && <span className="rd-selo-exemplo rd-selo-exemplo--centro">{SELO_EXEMPLO}</span>}
        <div className="rd-arq-linha">
          <CardArquivo arq={arq} fase="pronto" progresso={100} />
          <Botao v="fantasma" t="p" ic={<RefreshCw />} onClick={recomecar}>
            Escolher outro arquivo
          </Botao>
        </div>
        <div className="rd-lido rd-lido--caixa">
          <ComLacunas texto={texto} />
        </div>
        <Contagem texto={texto} />
      </div>
    )
    rodape = lacunas ? (
      <Botao icFim={<ArrowRight />} onClick={irEditor}>
        Completar o texto
      </Botao>
    ) : (
      <>
        <Botao v="neutro" ic={<Pencil />} onClick={irEditor}>
          Editar texto
        </Botao>
        <Botao icFim={<ArrowRight />} disabled={caracteres < MINIMO} onClick={() => setModal('enviar')}>
          Enviar redação
        </Botao>
      </>
    )
  } else if (fase === 'erro') {
    corpo = (
      <div className="rd-envio">
        <Arte n="redacao/modal-texto-nao-identificado" className="rd-envio__arte" />
        <h1 className="rd-titulo">Não conseguimos ler o seu arquivo</h1>
        <p className="rd-suave">Tente de novo com estas dicas:</p>
        <Dicas itens={['Abra o arquivo e veja se o texto aparece', 'Confira se o arquivo não tem senha', 'Salve de novo em PDF ou DOCX', 'Se preferir, tire uma foto da redação']} />
        <span className="rd-pilula rd-pilula--cinza">
          Tentativa {tentativas} de {TENTATIVAS}
        </span>
      </div>
    )
    rodape = (
      <>
        <BotaoVoltar onClick={sair} />
        <Botao icFim={<ArrowRight />} onClick={recomecar}>
          Escolher outro arquivo
        </Botao>
      </>
    )
  } else if (fase === 'outro-jeito') {
    corpo = <OutroJeito texto="Tentamos algumas vezes e não deu para ler o que você enviou. Escolha o que prefere fazer agora." opcoes={['foto', 'zero']} />
    rodape = <BotaoVoltar onClick={sair} />
  } else {
    corpo = (
      <div className="rd-envio">
        <h1 className="rd-titulo">Envie o arquivo da sua redação</h1>
        <p className="rd-suave">
          Escolha o arquivo ou a imagem onde está a sua redação.
          <br />
          Depois você poderá conferir tudo antes de enviar.
        </p>
        {area}
        <input ref={input} type="file" hidden accept=".jpg,.jpeg,.png,.pdf,.docx,.txt,image/jpeg,image/png,application/pdf,text/plain" onChange={aoInput} />
        <AnimatePresence>
          {arq && (fase === 'enviando' || fase === 'falhou' || fase === 'pronto') && (
            <CardArquivo
              arq={arq}
              fase={fase}
              progresso={progresso}
              aoCancelar={recomecar}
              aoTentar={() => {
                setProgresso(0)
                setFase('enviando')
              }}
              aoExcluir={() => setModal('excluir')}
            />
          )}
        </AnimatePresence>
        {tentativas > 0 && tentativas < TENTATIVAS && (
          <span className="rd-pilula rd-pilula--cinza">
            Tentativa {tentativas} de {TENTATIVAS}
          </span>
        )}
        <p className="rd-nota-rodape">
          A imagem/arquivo será transcrita e disponibilizada na interface de redação para que você possa fazer ajustes antes de enviar para correção. Nossa transcrição depende de uma boa caligrafia,
          é esperado que você envie uma imagem nítida, sem garranchos ou borrões.
        </p>
        {!arq && (
          <div className="rd-proto">
            <span>Protótipo · usar um arquivo de exemplo:</span>
            {EXEMPLOS_ARQ.map((a) => (
              <button key={a.nome} type="button" onClick={() => comecarEnvio({ ...a })}>
                {a.nome} <small>({a.rot})</small>
              </button>
            ))}
          </div>
        )}
      </div>
    )
    rodape = (
      <>
        <BotaoVoltar onClick={sair} />
        <Botao disabled={fase !== 'pronto'} icFim={<ArrowRight />} onClick={() => setFase('lendo')}>
          Enviar
        </Botao>
      </>
    )
  }

  return (
    <div className="rd-foco">
      <BarraFoco aoVoltar={sair}>
        <Botao v="neutro" t="p" ic={<FileText />} onClick={() => setMateriais(true)}>
          Materiais de apoio
        </Botao>
      </BarraFoco>
      <main className="rd-foco__corpo">{corpo}</main>
      <Rodape>{rodape}</Rodape>

      <PainelMateriais aberto={materiais} onFechar={() => setMateriais(false)} />
      <ModalArte
        aberto={modal === 'excluir'}
        onFechar={() => setModal(null)}
        arte="edu/lixeira-excluir-chat"
        titulo="Excluir arquivo?"
        texto="Ao excluir este arquivo, você precisará enviar outro para continuar."
        principal="Sim, excluir"
        perigo
        aoPrincipal={() => {
          recomecar()
          aviso('info', 'Arquivo excluído')
        }}
        link="Cancelar"
      />
      <ModalArte
        aberto={modal === 'parcial'}
        onFechar={() => setModal(null)}
        arte="redacao/modal-leitura-parcial"
        titulo="Não conseguimos ler todo o texto"
        texto="Confira o texto e complete o que falta ou escolha outra forma de enviar sua redação."
        principal="Completar o texto"
        aoPrincipal={() => {
          setModal(null)
          irEditor()
        }}
        link="Tentar de outra forma"
        aoLink={() => {
          setModal(null)
          setOutraForma(true)
        }}
      />
      <ModalArte
        aberto={modal === 'nada'}
        onFechar={() => setModal(null)}
        arte="redacao/modal-texto-nao-identificado"
        titulo="Não conseguimos identificar o texto"
        texto={
          <>
            Não foi possível ler nenhuma palavra. Envie outro arquivo para continuar.
            <br />
            <small>
              Tentativa {Math.max(1, tentativas)} de {TENTATIVAS}
            </small>
          </>
        }
        principal="Enviar outro arquivo"
        aoPrincipal={recomecar}
      />
      <ModalEnviar aberto={modal === 'enviar'} onFechar={() => setModal(null)} texto={texto} />
      <GavetaFormato aberta={outraForma} onFechar={() => setOutraForma(false)} desabilitado="arquivo" />
    </div>
  )
}

/** "Vamos tentar de outro jeito?" depois de 3 tentativas */
function OutroJeito({ texto, opcoes, extra }: { texto: string; opcoes: ('foto' | 'zero' | 'arquivo')[]; extra?: ReactNode }) {
  const { tela } = useSquad()
  const { mudar } = useRedacao()
  const OP = {
    foto: { ic: <Camera />, t: 'Tirar uma foto', d: 'Fotografe a sua redação escrita à mão.', tela: 'foto' },
    arquivo: { ic: <FileText />, t: 'Enviar um arquivo', d: 'Se a sua redação já está digitada em um arquivo.', tela: 'arquivo' },
    zero: { ic: <Pencil />, t: 'Escrever do zero', d: 'Escreva a sua redação aqui, no computador ou no celular.', tela: 'editor' },
  }
  return (
    <div className="rd-envio">
      <h1 className="rd-titulo">Vamos tentar de outro jeito?</h1>
      <p className="rd-suave">{texto}</p>
      <div className="rd-outros">
        {extra}
        {opcoes.map((o) => (
          <button
            key={o}
            type="button"
            className="rd-outro"
            onClick={() => {
              mudar((v) => {
                v.formato = o
              })
              tela(OP[o].tela)
            }}
          >
            <span className="rd-fcard__ic">{OP[o].ic}</span>
            <span>
              <b>{OP[o].t}</b>
              <small>{OP[o].d}</small>
            </span>
            <ChevronRight />
          </button>
        ))}
      </div>
    </div>
  )
}

/* ================================================================== FOTO */
type FaseFoto = 'inicial' | 'sem-camera' | 'fotos' | 'lendo' | 'erro' | 'outro-jeito' | 'confira'
export type VarFoto = 'inicial' | 'permissao' | 'camera' | 'sem-camera' | 'escolha' | 'fotos' | 'zoom' | 'lendo' | 'parcial' | 'confira' | 'erro' | 'outro-jeito'

const FOLHA = arte('redacao/exemplo-folha-manuscrita')
let seqFoto = 0
const novaFoto = (url = FOLHA, nome = 'foto.jpg', ruim = false): Foto => ({ id: `f${Date.now()}-${++seqFoto}`, url, nome, ruim })
const fotosExemplo = (n: number) => Array.from({ length: n }, (_, i) => novaFoto(FOLHA, `redacao-${i + 1}.jpg`))
/** foto de verdade do estudante (câmera ou galeria): guarda o conteúdo para a leitura */
const fotoReal = (conteudo: Blob, nome: string, url = URL.createObjectURL(conteudo)): Foto => {
  CONTEUDOS.set(url, conteudo)
  return { id: `f${Date.now()}-${++seqFoto}`, url, nome, real: true }
}
/** foto real que a leitura automática ainda não leu → texto de exemplo com selo */
const semLeitura = (f: Foto) => !!f.real && typeof f.texto !== 'string'

export function FotoTela({ variante = 'inicial' }: { variante?: VarFoto }) {
  useTelaCheia()
  const { voltar, podeVoltar, tela, aviso } = useSquad()
  const { e, mudar } = useRedacao()
  const n = variante === 'fotos' || variante === 'zoom' ? 6 : 5
  const comFotos = !['inicial', 'permissao', 'camera', 'sem-camera', 'escolha'].includes(variante)
  const [fotos, setFotos] = useState<Foto[]>(() => (comFotos ? fotosExemplo(n) : e.fotos ?? []))
  const faseIni: FaseFoto =
    variante === 'sem-camera'
      ? 'sem-camera'
      : variante === 'lendo'
        ? 'lendo'
        : variante === 'confira' || variante === 'parcial'
          ? 'confira'
          : variante === 'erro'
            ? 'erro'
            : variante === 'outro-jeito'
              ? 'outro-jeito'
              : comFotos
                ? 'fotos'
                : e.fotoLida && e.fotos.length
                  ? 'confira'
                  : e.fotos.length
                    ? 'fotos'
                    : 'inicial'
  const [fase, setFase] = useState<FaseFoto>(faseIni)
  const [modal, setModal] = useState<'permissao' | 'camera' | 'parcial' | 'escolha' | 'enviar' | null>(
    variante === 'permissao' ? 'permissao' : variante === 'camera' ? 'camera' : variante === 'parcial' ? 'parcial' : variante === 'escolha' ? 'escolha' : null,
  )
  const [zoom, setZoom] = useState<number | null>(variante === 'zoom' ? 0 : null)
  const [atual, setAtual] = useState(0)
  const [progresso, setProgresso] = useState(variante === 'lendo' ? 20 : 0)
  const [tentativas, setTentativas] = useState(variante === 'erro' ? 1 : variante === 'outro-jeito' ? TENTATIVAS : 0)
  const [materiais, setMateriais] = useState(false)
  const [outraForma, setOutraForma] = useState(false)
  const [arrastado, setArrastado] = useState<number | null>(null)
  const galeria = useRef<HTMLInputElement>(null)
  const troca = useRef<HTMLInputElement>(null)
  const trocaIdx = useRef(0)

  // guarda as fotos na atividade (voltar depois não perde nada)
  useEffect(() => {
    mudar((v) => {
      v.fotos = fotos
      v.formato = 'foto'
    })
  }, [fotos, mudar])
  useEffect(() => {
    if (e.fotoLida && fase === 'confira') {
      mudar((v) => {
        v.fotoLida = false
      })
      setModal('parcial')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const restam = MAX_FOTOS - fotos.length
  const textos = fotos.map((f, i) => (typeof f.texto === 'string' ? f.texto : LEITURAS_FOTO[i % LEITURAS_FOTO.length]))
  const [lendoReal, setLendoReal] = useState(false)
  const textoTodo = textos.join('\n\n')
  const minutos = Math.max(1, Math.ceil(fotos.length / 2))

  /* ---- leitura das fotos */
  const duracao = Math.max(3200, fotos.length * 700)
  useEffect(() => {
    if (fase !== 'lendo') return
    const passo = 100 / (duracao / 120)
    const i = window.setInterval(() => setProgresso((p) => Math.min(100, p + passo)), 120)
    return () => window.clearInterval(i)
  }, [fase, duracao])
  useEffect(() => {
    if (fase !== 'lendo' || progresso < 100 || lendoReal) return
    if (fotos.some((f) => f.ruim)) {
      const n = tentativas + 1
      setTentativas(n)
      setFase(n >= TENTATIVAS ? 'outro-jeito' : 'erro')
    } else {
      setAtual(0)
      setFase('confira')
      if (textos.some(temLacuna) || fotos.some(semLeitura)) setModal('parcial')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase, progresso, fotos, tentativas, lendoReal])

  const lerFotos = () => {
    setProgresso(0)
    setFase('lendo')
    // leitura das fotos reais (lerTextoImagem); as de exemplo já têm a transcrição do protótipo
    const reais = fotos.filter((f) => f.real && CONTEUDOS.has(f.url))
    if (!reais.length) return
    setLendoReal(true)
    void Promise.all(reais.map(async (f) => [f.id, await lerTextoImagem(CONTEUDOS.get(f.url)!).catch(() => null)] as const)).then((lidas) => {
      const m = new Map(lidas)
      setFotos((l) => l.map((f) => (m.has(f.id) ? { ...f, texto: m.get(f.id) } : f)))
      setLendoReal(false)
    })
  }

  /* ---- adicionar, trocar, excluir, reordenar */
  const adicionar = useCallback(
    (novas: Foto[]) => {
      setFotos((l) => {
        const cabe = novas.slice(0, MAX_FOTOS - l.length)
        if (novas.length > cabe.length) aviso('aviso', `Limite de ${MAX_FOTOS} fotos`, 'Algumas fotos ficaram de fora. Exclua uma para adicionar outra.')
        return [...l, ...cabe]
      })
      setFase('fotos')
    },
    [aviso],
  )
  const daGaleria = (ev: ChangeEvent<HTMLInputElement>) => {
    const arqs = Array.from(ev.target.files ?? [])
    ev.target.value = ''
    const imgs = arqs.filter((f) => f.type.startsWith('image/'))
    if (imgs.length < arqs.length) aviso('erro', 'Esse tipo de arquivo não é uma foto!', 'Escolha imagens em JPG ou PNG.')
    const grandes = imgs.filter((f) => f.size > MAX_MB * 1024 * 1024)
    if (grandes.length) aviso('erro', 'Foto muito grande!', `Escolha fotos de até ${MAX_MB}MB.`)
    const ok = imgs.filter((f) => f.size <= MAX_MB * 1024 * 1024)
    if (ok.length) adicionar(ok.map((f) => fotoReal(f, f.name)))
  }
  const trocar = (ev: ChangeEvent<HTMLInputElement>) => {
    const f = ev.target.files?.[0]
    ev.target.value = ''
    if (!f) return
    if (!f.type.startsWith('image/')) {
      aviso('erro', 'Esse tipo de arquivo não é uma foto!', 'Escolha uma imagem em JPG ou PNG.')
      return
    }
    const i = trocaIdx.current
    setFotos((l) => l.map((x, k) => (k === i ? fotoReal(f, f.name) : x)))
    aviso('ok', 'Foto trocada')
    if (fase === 'confira') setFase('fotos')
  }
  const pedirTroca = (i: number) => {
    trocaIdx.current = i
    troca.current?.click()
  }
  const excluir = (i: number) => {
    setFotos((l) => l.filter((_, k) => k !== i))
    setAtual((a) => Math.max(0, Math.min(a, fotos.length - 2)))
    aviso('info', 'Imagem excluída')
    if (fotos.length <= 1) setFase('inicial')
    else if (fase === 'confira') setFase('fotos')
  }
  const mover = (de: number, para: number) => {
    if (de === para) return
    setFotos((l) => {
      const c = [...l]
      const [x] = c.splice(de, 1)
      c.splice(para, 0, x)
      return c
    })
  }

  /* ---- câmera */
  const abrirCamera = () => {
    if (e.permissoes.camera === 'ok') setModal('camera')
    else setModal('permissao')
  }
  const responderPermissao = (ok: boolean) => {
    mudar((v) => {
      v.permissoes.camera = ok ? 'ok' : undefined
    })
    // "Permitir" abre a câmera de verdade: o navegador faz o pedido real
    if (ok) setModal('camera')
    else {
      setModal(null)
      setFase('sem-camera')
    }
  }
  const cameraFalhou = (erro: ErroCaptura) => {
    setModal(null)
    setFase('sem-camera')
    if (erro === 'sem-permissao')
      mudar((v) => {
        v.permissoes.camera = undefined
      })
    aviso('erro', ...MSG_ERRO[erro])
  }
  const cameraNativa = useRef<HTMLInputElement>(null)

  const irEditor = () => {
    mudar((v) => {
      v.rascunho = textoTodo
      v.formato = 'foto'
      v.fotos = []
      v.exemplo = fotos.some(semLeitura)
    })
    tela('editor')
  }
  const sair = () => {
    if (fase === 'lendo') {
      const resta = Math.max(800, ((100 - progresso) / 100) * duracao)
      window.setTimeout(() => {
        mudar((v) => {
          v.fotoLida = true
        })
        aviso('ok', 'Terminamos de ler sua letra!', 'Abra a Redação e escolha “Tirar uma foto” para conferir o texto.')
      }, resta)
    }
    if (podeVoltar) voltar()
    else tela('instrucoes')
  }

  let corpo: ReactNode
  let rodape: ReactNode
  let esquerda: ReactNode = null
  if (fase === 'sem-camera') {
    corpo = (
      <div className="rd-envio">
        <div className="rd-envio__arte rd-envio__arte--badge">
          <Arte n="redacao/foto-documento-celular" />
          <span>!</span>
        </div>
        <h1 className="rd-titulo">Não conseguimos abrir a câmera e tirar a foto!</h1>
        <p className="rd-suave">Libere o acesso à câmera no seu dispositivo e tente novamente.</p>
        <p className="rd-suave rd-mini">Na hora de fotografar:</p>
        <Dicas itens={['Escolha um lugar bem iluminado', 'Mostre a folha inteira na foto', 'Evite sombras e dobras na folha', 'Segure a câmera sem mexer']} />
        <Botao v="fantasma" t="p" ic={<Camera />} onClick={() => cameraNativa.current?.click()}>
          Usar o app de câmera do aparelho
        </Botao>
      </div>
    )
    rodape = (
      <>
        <Botao v="neutro" ic={<ImageIcon />} onClick={() => galeria.current?.click()}>
          Escolher da galeria
        </Botao>
        <Botao ic={<Camera />} onClick={abrirCamera}>
          Tentar de novo
        </Botao>
      </>
    )
  } else if (fase === 'fotos') {
    corpo = (
      <div className="rd-envio rd-envio--largo">
        <h1 className="rd-titulo">A foto ficou boa?</h1>
        <p className="rd-suave">
          Veja se dá para ler a letra em todas as fotos.
          <br />
          Se alguma não ficou boa, troque.
        </p>
        <div className="rd-fotos">
          {fotos.map((f, i) => (
            <motion.div
              key={f.id}
              layout
              className={cx('rd-foto', arrastado === i && 'rd-foto--arrastando')}
              draggable
              onDragStart={() => setArrastado(i)}
              onDragOver={(ev) => ev.preventDefault()}
              onDrop={(ev) => {
                ev.preventDefault()
                if (arrastado !== null) mover(arrastado, i)
                setArrastado(null)
              }}
              onDragEnd={() => setArrastado(null)}
            >
              <div className="rd-foto__img">
                <img src={f.url} alt={`Foto ${i + 1}`} draggable={false} className={cx(f.ruim && 'rd-foto--ruim')} />
                <span className="rd-foto__n">{i + 1}</span>
                <IcBotao rotulo="Ampliar foto" className="rd-foto__lupa" onClick={() => setZoom(i)}>
                  <ZoomIn />
                </IcBotao>
              </div>
              <div className="rd-foto__acoes">
                <Botao v="neutro" t="p" ic={<RefreshCw />} onClick={() => pedirTroca(i)}>
                  Trocar foto
                </Botao>
                <IcBotao rotulo="Apagar foto" className="rd-lixo" onClick={() => excluir(i)}>
                  <Trash2 />
                </IcBotao>
              </div>
            </motion.div>
          ))}
          {restam > 0 && (
            <button type="button" className="rd-foto rd-foto--mais" onClick={() => setModal('escolha')}>
              <Plus />
              <b>Adicionar foto</b>
              <small>
                Você pode adicionar até + {restam} {restam === 1 ? 'foto' : 'fotos'}
              </small>
            </button>
          )}
        </div>
        <p className="rd-mini rd-suave rd-centro">Arraste e solte para mudar a ordem das fotos</p>
      </div>
    )
    esquerda = <span className="rd-mini rd-suave">{fotos.length} de {MAX_FOTOS} fotos</span>
    rodape = (
      <>
        <BotaoVoltar onClick={() => setFase('inicial')} />
        <Botao disabled={!fotos.length} icFim={<ArrowRight />} onClick={lerFotos}>
          Ler texto das fotos
        </Botao>
      </>
    )
  } else if (fase === 'lendo') {
    corpo = (
      <div className="rd-envio">
        <motion.div animate={{ rotate: [0, -4, 4, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
          <Arte n="redacao/foto-documento-celular" className="rd-envio__arte" />
        </motion.div>
        <h1 className="rd-titulo">Estamos lendo sua letra</h1>
        <p className="rd-suave">
          Isso pode levar até {minutos} {minutos === 1 ? 'minuto' : 'minutos'}. Você pode sair desta tela, a gente avisa quando terminar.
        </p>
        <div className="rd-lendo">
          <div className="rd-progresso">
            <i style={{ width: `${progresso}%` }} />
          </div>
          <b>{Math.round(progresso)}%</b>
        </div>
      </div>
    )
    rodape = (
      <Botao v="neutro" onClick={() => setFase('fotos')}>
        Cancelar
      </Botao>
    )
  } else if (fase === 'erro') {
    corpo = (
      <div className="rd-envio">
        <div className="rd-envio__arte rd-envio__arte--badge">
          <Arte n="redacao/foto-documento-celular" />
          <span>!</span>
        </div>
        <h1 className="rd-titulo">Não conseguimos ler bem a sua foto</h1>
        <p className="rd-suave">Tente de novo com estas dicas:</p>
        <Dicas itens={['Escolha um lugar bem iluminado', 'Mostre a folha inteira na foto', 'Evite sombras e dobras na folha', 'Segure a câmera sem mexer']} />
        <span className="rd-pilula rd-pilula--cinza">
          Tentativa {tentativas} de {TENTATIVAS}
        </span>
      </div>
    )
    rodape = (
      <>
        <BotaoVoltar onClick={() => setFase('fotos')} />
        <Botao
          ic={<Camera />}
          onClick={() => {
            setFotos([])
            setFase('inicial')
          }}
        >
          Tirar outra foto
        </Botao>
      </>
    )
  } else if (fase === 'outro-jeito') {
    corpo = (
      <OutroJeito
        texto="Tentamos algumas vezes e não deu para ler a sua letra. Escolha o que prefere fazer agora. O que você já tem não se perde."
        opcoes={['arquivo', 'zero']}
        extra={
          fotos.length > 0 && (
            <button type="button" className="rd-outro" onClick={irEditor}>
              <span className="rd-fcard__ic">
                <Pencil />
              </span>
              <span>
                <b>Completar o que foi lido</b>
                <small>Pegamos algumas partes. Você escreve o que faltou.</small>
              </span>
              <ChevronRight />
            </button>
          )
        }
      />
    )
    rodape = <BotaoVoltar onClick={sair} />
  } else if (fase === 'confira' && fotos.length) {
    const f = fotos[Math.min(atual, fotos.length - 1)]
    const faltam = textos.some(temLacuna)
    corpo = (
      <div className="rd-envio rd-envio--largo">
        <h1 className="rd-titulo">Confira o seu texto</h1>
        <p className="rd-suave">Compare com a foto e complete os trechos marcados.</p>
        <div className="rd-confira">
          <div className="rd-visor">
            <span className="rd-visor__cab">
              <b>
                Foto {atual + 1} de {fotos.length}
              </b>
              {semLeitura(f) && <span className="rd-selo-exemplo">{SELO_EXEMPLO}</span>}
            </span>
            <div className="rd-visor__img">
              <AnimatePresence mode="wait">
                <motion.img key={f.id} src={f.url} alt={`Foto ${atual + 1}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} />
              </AnimatePresence>
              <IcBotao rotulo="Ampliar foto" className="rd-foto__lupa" onClick={() => setZoom(atual)}>
                <ZoomIn />
              </IcBotao>
              <IcBotao rotulo="Foto anterior" className="rd-visor__seta rd-visor__seta--esq" disabled={atual === 0} onClick={() => setAtual(atual - 1)}>
                <ChevronLeft />
              </IcBotao>
              <IcBotao rotulo="Próxima foto" className="rd-visor__seta rd-visor__seta--dir" disabled={atual >= fotos.length - 1} onClick={() => setAtual(atual + 1)}>
                <ChevronRight />
              </IcBotao>
            </div>
            <div className="rd-foto__acoes">
              <Botao v="neutro" t="p" ic={<RefreshCw />} onClick={() => pedirTroca(atual)}>
                Trocar esta foto
              </Botao>
              <IcBotao rotulo="Apagar foto" className="rd-lixo" onClick={() => excluir(atual)}>
                <Trash2 />
              </IcBotao>
            </div>
            <div className="rd-visor__mini">
              {fotos.map((x, i) => (
                <button key={x.id} type="button" className={cx(i === atual && 'rd-visor__mini--ativa')} onClick={() => setAtual(i)} aria-label={`Ver foto ${i + 1}`}>
                  <img src={x.url} alt="" />
                  <span>{i + 1}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="rd-textos">
            {textos.map((t, i) => (
              <button key={i} type="button" className={cx('rd-tfoto', i === atual && 'rd-tfoto--ativa')} onClick={() => setAtual(i)}>
                <span className="rd-tfoto__cab">
                  <b>Foto {i + 1}</b>
                  {semLeitura(fotos[i]) && <span className="rd-pilula rd-pilula--cinza">Exemplo</span>}
                  {temLacuna(t) && <span className="rd-pilula rd-pilula--laranja">Falta completar</span>}
                </span>
                <span className="rd-tfoto__txt">
                  <ComLacunas texto={t} />
                </span>
              </button>
            ))}
            <Contagem texto={textoTodo} />
          </div>
        </div>
      </div>
    )
    esquerda = faltam ? <span className="rd-mini rd-suave">Complete os trechos marcados no editor para poder enviar.</span> : null
    rodape = (
      <>
        <Botao v="neutro" ic={<Pencil />} onClick={irEditor}>
          Editar texto
        </Botao>
        <Botao icFim={<ArrowRight />} disabled={faltam || contar(textoTodo).caracteres < MINIMO} onClick={() => setModal('enviar')}>
          Enviar redação
        </Botao>
      </>
    )
  } else {
    corpo = (
      <div className="rd-envio">
        <Arte n="redacao/foto-documento-celular" className="rd-envio__arte" />
        <h1 className="rd-titulo">Tire uma foto da sua redação</h1>
        <p className="rd-suave">Sua redação está pronta? Tire uma foto ou escolha uma da galeria!</p>
        <div className="rd-foto-bts">
          <Botao v="neutro" t="g" ic={<ImageIcon />} onClick={() => galeria.current?.click()}>
            Escolher da galeria
          </Botao>
          <Botao v="neutro" t="g" ic={<Camera />} onClick={abrirCamera}>
            Tirar foto
          </Botao>
        </div>
        <div className="rd-proto">
          <span>Protótipo:</span>
          <button type="button" onClick={() => adicionar(fotosExemplo(3))}>
            usar 3 fotos de exemplo
          </button>
          <button type="button" onClick={() => adicionar([novaFoto(FOLHA, 'foto-escura.jpg', true)])}>
            usar foto escura (não dá para ler)
          </button>
        </div>
      </div>
    )
    esquerda = <span className="rd-mini rd-suave">A câmera só é usada para esta foto.</span>
    rodape = <BotaoVoltar onClick={sair} />
  }

  return (
    <div className="rd-foco">
      <BarraFoco aoVoltar={sair}>
        <Botao v="neutro" t="p" ic={<FileText />} onClick={() => setMateriais(true)}>
          Materiais de apoio
        </Botao>
      </BarraFoco>
      <main className="rd-foco__corpo">{corpo}</main>
      <Rodape esquerda={esquerda}>{rodape}</Rodape>

      <input ref={galeria} type="file" hidden multiple accept="image/*" onChange={daGaleria} />
      <input ref={cameraNativa} type="file" hidden accept="image/*" capture="environment" onChange={daGaleria} />
      <input ref={troca} type="file" hidden accept="image/jpeg,image/png,image/webp,image/heic" onChange={trocar} />

      <PainelMateriais aberto={materiais} onFechar={() => setMateriais(false)} />
      <GavetaBaixo aberta={modal === 'escolha'} onFechar={() => setModal(null)} rotulo="Como você quer enviar a foto?">
        <div className="rd-formato">
          <h2>Como você quer enviar a foto?</h2>
          <p>Tire uma foto da sua redação ou escolha uma que já está no seu dispositivo.</p>
          <div className="rd-foto-bts">
            <Botao
              v="neutro"
              t="g"
              ic={<ImageIcon />}
              onClick={() => {
                setModal(null)
                galeria.current?.click()
              }}
            >
              Escolher da galeria
            </Botao>
            <Botao v="neutro" t="g" ic={<Camera />} onClick={abrirCamera}>
              Tirar foto
            </Botao>
          </div>
        </div>
      </GavetaBaixo>
      <Modal aberto={modal === 'permissao'} onFechar={() => responderPermissao(false)} centro rotulo="Permitir câmera">
        <div className="rd-mart">
          <span className="rd-permissao">
            <Camera />
          </span>
          <h2>Permitir o uso da câmera?</h2>
          <p>A câmera só é usada para fotografar a sua redação.</p>
          <div className="rd-linha-bts">
            <Botao v="neutro" onClick={() => responderPermissao(false)}>
              Não permitir
            </Botao>
            <Botao onClick={() => responderPermissao(true)}>Permitir</Botao>
          </div>
        </div>
      </Modal>
      <CameraReal
        aberta={modal === 'camera'}
        total={fotos.length}
        onFechar={() => setModal(null)}
        aoAbrir={() =>
          mudar((v) => {
            v.permissoes.camera = 'ok'
          })
        }
        aoFalhar={cameraFalhou}
        aoFotografar={(b, url) => adicionar([fotoReal(b, `foto-${Date.now().toString().slice(-5)}.jpg`, url)])}
      />
      <ModalArte
        aberto={modal === 'parcial'}
        onFechar={() => setModal(null)}
        arte="redacao/modal-leitura-parcial"
        titulo="Não conseguimos ler todo o texto"
        texto="Confira o texto e complete o que falta ou escolha outra forma de enviar sua redação."
        principal="Conferir texto"
        aoPrincipal={() => setModal(null)}
        link="Tentar de outra forma"
        aoLink={() => {
          setModal(null)
          setOutraForma(true)
        }}
      />
      <GavetaFormato aberta={outraForma} onFechar={() => setOutraForma(false)} desabilitado="foto" />
      {zoom !== null && fotos[zoom] && <Visualizador foto={fotos[zoom]} n={zoom + 1} onFechar={() => setZoom(null)} />}
      <ModalEnviar aberto={modal === 'enviar'} onFechar={() => setModal(null)} texto={textoTodo} />
    </div>
  )
}

/* ------------------------------------------------------------------ câmera real */
function CameraReal({
  aberta,
  total,
  onFechar,
  aoAbrir,
  aoFalhar,
  aoFotografar,
}: {
  aberta: boolean
  total: number
  onFechar: () => void
  aoAbrir: () => void
  aoFalhar: (e: ErroCaptura) => void
  aoFotografar: (b: Blob, url: string) => void
}) {
  const cam = useCamera(aberta)
  const [flash, setFlash] = useState(0)
  const [ultima, setUltima] = useState<string | null>(null)
  const [tirando, setTirando] = useState(false)
  const cheio = total >= MAX_FOTOS
  useEffect(() => {
    if (cam.erro) aoFalhar(cam.erro)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cam.erro])
  useEffect(() => {
    if (cam.pronta) aoAbrir()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cam.pronta])
  useEffect(() => {
    if (!aberta) setUltima(null)
  }, [aberta])
  const disparar = async () => {
    if (tirando || cheio) return
    setTirando(true)
    const f = await cam.fotografar()
    setTirando(false)
    if (!f) return
    setFlash((n) => n + 1)
    setUltima(f.url)
    aoFotografar(f.blob, f.url)
  }
  return (
    <Modal aberto={aberta} onFechar={onFechar} rotulo="Câmera" tam="l">
      <div className="rd-camera">
        <div className="rd-camera__visor">
          <video ref={cam.videoRef} autoPlay playsInline muted className={cx(cam.lado === 'user' && 'rd-camera__espelho')} aria-label="Imagem da câmera" />
          {!cam.pronta && (
            <span className="rd-camera__abrindo">
              <Loader2 className="rd-gira" /> Abrindo a câmera…
            </span>
          )}
          <i className="rd-camera__quadro" />
          <AnimatePresence>{flash > 0 && <motion.span key={flash} className="rd-camera__flash" initial={{ opacity: 0.9 }} animate={{ opacity: 0 }} transition={{ duration: 0.4 }} />}</AnimatePresence>
          <span className="rd-camera__dica">{cheio ? `Limite de ${MAX_FOTOS} fotos` : 'Enquadre a folha inteira'}</span>
          <IcBotao rotulo="Virar câmera" className="rd-camera__virar" onClick={cam.virar} disabled={!cam.pronta}>
            <SwitchCamera />
          </IcBotao>
        </div>
        <div className="rd-camera__ctrl">
          <span className="rd-camera__conta">
            {ultima && <img src={ultima} alt="Última foto tirada" />}
            {total} de {MAX_FOTOS} fotos
          </span>
          <button type="button" className="rd-camera__disparo" aria-label="Tirar foto" disabled={cheio || !cam.pronta || tirando} onClick={disparar} />
          <Botao t="p" disabled={!total} onClick={onFechar}>
            Concluir
          </Botao>
        </div>
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ visualizador (zoom) */
function Visualizador({ foto, n, onFechar }: { foto: Foto; n: number; onFechar: () => void }) {
  const { aviso } = useSquad()
  const [z, setZ] = useState(1)
  const [rot, setRot] = useState(0)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const arr = useRef<{ x: number; y: number; px: number; py: number } | null>(null)
  const zoomar = (d: number) => setZ((v) => Math.max(0.5, Math.min(4, +(v + d).toFixed(2))))
  const ajustar = () => {
    setZ(1)
    setRot(0)
    setPos({ x: 0, y: 0 })
  }
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar()
      else if (e.key.toLowerCase() === 'r') setRot((r) => r + 90)
      else if (e.key === '0') ajustar()
      else if (e.key === '+' || e.key === '=') zoomar(0.25)
      else if (e.key === '-') zoomar(-0.25)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onFechar])
  return createPortal(
    <motion.div className="rd-zoom" initial={{ opacity: 0 }} animate={{ opacity: 1 }} role="dialog" aria-modal="true" aria-label={`Foto ${n} ampliada`}>
      <div className="rd-zoom__barra">
        <b>{Math.round(z * 100)}%</b>
        <IcBotao rotulo="Diminuir zoom" onClick={() => zoomar(-0.25)}>
          <ZoomOut />
        </IcBotao>
        <IcBotao rotulo="Aumentar zoom" onClick={() => zoomar(0.25)}>
          <ZoomIn />
        </IcBotao>
        <IcBotao rotulo="Girar" onClick={() => setRot((r) => r + 90)}>
          <RotateCw />
        </IcBotao>
        <IcBotao rotulo="Ajustar à tela" onClick={ajustar}>
          <Maximize />
        </IcBotao>
        <IcBotao rotulo="Baixar" onClick={() => aviso('ok', 'Foto salva', `Foto ${n} salva no seu dispositivo.`)}>
          <Download />
        </IcBotao>
        <IcBotao rotulo="Fechar" onClick={onFechar}>
          <X />
        </IcBotao>
      </div>
      <div
        className="rd-zoom__palco"
        onWheel={(e) => zoomar(e.deltaY < 0 ? 0.1 : -0.1)}
        onPointerDown={(e) => {
          arr.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y }
          ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
        }}
        onPointerMove={(e) => {
          const a = arr.current
          if (a) setPos({ x: a.px + e.clientX - a.x, y: a.py + e.clientY - a.y })
        }}
        onPointerUp={() => (arr.current = null)}
      >
        <img src={foto.url} alt={`Foto ${n}`} draggable={false} style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${z}) rotate(${rot}deg)` }} />
      </div>
      <p className="rd-zoom__dica">Scroll: Zoom • Arraste: Mover • R: Rodar • 0: Ajustar • Esc: Fechar</p>
    </motion.div>,
    (document.querySelector('.sq') as HTMLElement | null) ?? document.body,
  )
}
