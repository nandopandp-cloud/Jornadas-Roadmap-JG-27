// Login Simplificado (página 16109:48343): escolha do método, QR Code da carteirinha (câmera real + leitor de QR),
// código de 6 ícones com tentativas e pausa, validação (entrando, boas-vindas, acesso pausado, sem conexão).
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Camera,
  CameraOff,
  Check,
  CircleAlert,
  CircleHelp,
  Clock,
  Delete,
  House,
  IdCard,
  Mail,
  PauseCircle,
  QrCode,
  RotateCcw,
  RotateCw,
  Users,
  WifiOff,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { midiaSuportada, qrSuportado, useCamera, useLeitorQr } from '../../nucleo/captura'
import { useSquad } from '../../nucleo/estado'
import { Botao, Modal, arte, cx, mmss, useRelogio } from '../../nucleo/ui'
import { AvatarNacao, BotaoOutroJeito, Carteirinha, Dica, Layout, Link, Logo, Opcao, Ou, PainelAjuda, Slot, Titulo, useConcluir, useLogin } from './comum'
import { CODIGO_CERTO, ICONES, PAUSA_CODIGO_SEG, TENTATIVAS_CODIGO, type IconeId } from './dados'
import { EsqueciSenha } from './esqueci'

const ARTE = 'login/ilustracao-tres-exploradores'
const IcArte = ({ n }: { n: string }) => <img src={arte(n)} alt="" draggable={false} />

/* ------------------------------------------------------------------ 01 · escolha do método */
export function TelaEscolha() {
  const { tela } = useSquad()
  const [m] = useLogin()
  const [ajuda, setAjuda] = useState(false)
  const [esqueci, setEsqueci] = useState(false)
  return (
    <>
      <Layout arte={ARTE} voltar={() => tela('email')}>
        <Logo />
        <Titulo titulo="Que bom te ver por aqui!" sub="Escolha como você quer entrar." />
        <div className="lg-pilha">
          <Opcao ic={<QrCode />} titulo="Ler meu QR Code" texto="Mostre sua carteirinha para a câmera." onClick={() => tela('qr-camera')} />
          <Opcao
            ic={<IcArte n="login/icones-codigo/foguete" />}
            titulo="Usar meu código de ícones"
            texto="Toque nos ícones da sua carteirinha."
            onClick={() => tela(m.pausaAte > Date.now() ? 'codigo-pausa' : 'codigo')}
          />
        </div>
        <Ou />
        <Botao v="neutro" cheio className="lg-bt lg-bt--sec" ic={<Mail />} onClick={() => tela('simples-email')}>
          Entrar com e-mail e senha
        </Botao>
        <div className="lg-links">
          <Link ic={<CircleHelp />} onClick={() => setAjuda(true)}>
            Precisa de ajuda?
          </Link>
        </div>
      </Layout>
      <PainelAjuda aberto={ajuda} onFechar={() => setAjuda(false)} onEsqueci={() => setEsqueci(true)} />
      <EsqueciSenha aberto={esqueci} onFechar={() => setEsqueci(false)} />
      <Dica simples />
    </>
  )
}

/* ------------------------------------------------------------------ 02 · ligar a câmera */
export function TelaQrCamera() {
  const { tela } = useSquad()
  const [m, setM] = useLogin()
  const [ligando, setLigando] = useState(false)
  // pede a permissão de verdade aqui (o aviso do navegador aparece nesta tela); o vídeo abre no leitor
  const ligar = async () => {
    setLigando(true)
    if (m.cenarioQr === 'camera') {
      // cenário de protótipo escolhido no painel de dicas
      setM((v) => void (v.cenarioQr = 'ok'))
      window.setTimeout(() => tela('qr-camera-nao-ligou'), 700)
      return
    }
    if (!midiaSuportada()) return tela('qr-camera-nao-ligou')
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: cameraIdeal() } }, audio: false })
      s.getTracks().forEach((t) => t.stop())
      tela('qr-leitor')
    } catch {
      tela('qr-camera-nao-ligou')
    }
  }
  return (
    <>
      <Layout arte={ARTE} voltar={() => tela('escolha')}>
        <Logo />
        <Titulo
          titulo="Vamos usar a câmera"
          sub={
            <>
              Ela vai ler o QR Code da sua carteirinha.
              <br />
              Quando aparecer o aviso, toque em Permitir.
            </>
          }
        />
        <div className="lg-caixa-cart">
          <Carteirinha inclinada />
        </div>
        <div className="lg-pilha">
          <Botao cheio className="lg-bt" ic={<Camera />} carregando={ligando} onClick={ligar}>
            {ligando ? 'Ligando a câmera…' : 'Ligar a câmera'}
          </Botao>
          <BotaoOutroJeito ic={<ArrowLeftRight />} onClick={() => tela('escolha')} />
        </div>
      </Layout>
      <Dica simples />
    </>
  )
}

/* ------------------------------------------------------------------ 02.1 · câmera não ligou / 06.1 · QR não funcionou */
export function TelaQrProblema({ tipo }: { tipo: 'camera' | 'qr' }) {
  const { tela } = useSquad()
  const camera = tipo === 'camera'
  return (
    <>
      <Layout arte={ARTE} voltar={() => tela('qr-camera')}>
        <Logo />
        <Slot cor="vermelho">{camera ? <CameraOff /> : <QrCode />}</Slot>
        <Titulo
          titulo={camera ? 'A câmera não ligou' : 'Esse QR Code não funcionou'}
          sub={
            camera
              ? 'Tudo bem! Você pode entrar de outro jeito ou pedir ajuda ao seu professor.'
              : 'Talvez essa carteirinha não funcione mais. Peça uma nova ao seu professor ou entre de outro jeito.'
          }
        />
        <div className="lg-pilha">
          <Opcao ic={<IcArte n="login/icones-codigo/foguete" />} titulo="Usar meu código de ícones" texto="Toque nos ícones da sua carteirinha." onClick={() => tela('codigo')} />
          <Opcao ic={<Mail />} titulo="Entrar com e-mail e senha" texto="Se você já usa e-mail e senha." onClick={() => tela('simples-email')} />
        </div>
        <div className="lg-links">
          <Link ic={<RotateCw />} onClick={() => tela(camera ? 'qr-camera' : 'qr-leitor')}>
            {camera ? 'Tentar a câmera de novo' : 'Tentar outro QR Code'}
          </Link>
        </div>
      </Layout>
      <Dica simples />
    </>
  )
}

/* ------------------------------------------------------------------ leitor de QR (câmera real) */
export type FaseLeitor = 'procurando' | 'encontrado' | 'lido' | 'nao-reconhecido'

const PILULA: Record<FaseLeitor, string> = {
  procurando: 'Procurando o QR Code…',
  encontrado: 'Segure firme, estou lendo…',
  lido: 'Pronto! Entrando…',
  'nao-reconhecido': 'Não reconheci esse QR Code. Tente de novo.',
}

/** câmera frontal no notebook; traseira no celular/tablet */
const cameraIdeal = (): 'user' | 'environment' =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches ? 'environment' : 'user'

export function TelaLeitor({ inicial = 'procurando' }: { inicial?: FaseLeitor }) {
  const { tela } = useSquad()
  const [m, setM] = useLogin()
  const [fase, setFase] = useState<FaseLeitor>(inicial)
  const [preso, setPreso] = useState(inicial !== 'procurando') // atalho: segura o estado um pouco mais
  // leitura simulada só nos atalhos de tela ou pelo link "Simular leitura" (sem BarcodeDetector)
  const [simulado, setSimulado] = useState(inicial !== 'procurando')
  const [frente] = useState(() => cameraIdeal() === 'user')
  const cam = useCamera(true, frente)
  const fundo = useRef<HTMLVideoElement>(null)
  const [lido, setLido] = useState<string | null>(null)
  const temQr = qrSuportado()

  // a câmera não abriu (sem permissão, sem dispositivo, sem suporte) → tela de problema
  useEffect(() => {
    if (cam.erro) tela('qr-camera-nao-ligou')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cam.erro])

  // o fundo desfocado mostra o mesmo vídeo ao vivo
  useEffect(() => {
    const v = cam.videoRef.current
    if (cam.pronta && v && fundo.current) {
      fundo.current.srcObject = v.srcObject
      fundo.current.play().catch(() => {})
    }
  }, [cam.pronta, cam.videoRef])

  // leitura real: qualquer QR Code lido conclui a entrada
  useLeitorQr(cam.videoRef, cam.pronta && !simulado && fase === 'procurando', (valor) => {
    setLido(valor)
    setFase('lido')
  })

  useEffect(() => {
    let t = 0
    if (fase === 'procurando' && simulado) t = window.setTimeout(() => setFase('encontrado'), 1500)
    if (fase === 'encontrado')
      t = window.setTimeout(
        () => {
          const cen = m.cenarioQr
          if (cen !== 'ok') setM((v) => void (v.cenarioQr = 'ok'))
          if (cen === 'nao-reconhecido') setFase('nao-reconhecido')
          else if (cen === 'nao-funcionou') tela('qr-nao-funcionou')
          else setFase('lido')
        },
        preso ? 4000 : 1300,
      )
    if (fase === 'lido') t = window.setTimeout(() => tela('entrando', { via: 'qr' }), preso ? 4000 : 1100)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase, simulado])

  const pilula = fase === 'procurando' && !cam.pronta ? 'Ligando a câmera…' : PILULA[fase]
  return (
    <div className={cx('lg-leitor', cam.lado === 'user' && 'lg-leitor--espelho')}>
      <video ref={fundo} className="lg-leitor__feed" autoPlay playsInline muted aria-hidden />
      <button type="button" className="lg-voltar" onClick={() => tela('qr-camera')}>
        <ArrowLeft /> Voltar
      </button>
      <div className="lg-leitor__meio">
        <h1>Mostre sua carteirinha</h1>
        <p>Deixe o QR Code dentro do quadrado.</p>
        <div className={cx('lg-mira', `lg-mira--${fase}`)}>
          <video ref={cam.videoRef} className={cx('lg-mira__video', cam.pronta && 'lg-mira__video--on')} autoPlay playsInline muted aria-label="Imagem da câmera" />
          <i className="lg-mira__c lg-mira__c--1" />
          <i className="lg-mira__c lg-mira__c--2" />
          <i className="lg-mira__c lg-mira__c--3" />
          <i className="lg-mira__c lg-mira__c--4" />
          <AnimatePresence>
            {simulado && fase !== 'procurando' && (
              <motion.img
                key="qr"
                className="lg-mira__qr"
                src={arte('login/qr-code-exemplo')}
                alt=""
                initial={{ opacity: 0, scale: 0.7, rotate: -8 }}
                animate={{ opacity: 0.9, scale: 1, rotate: -2 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', damping: 18 }}
              />
            )}
          </AnimatePresence>
          {fase === 'procurando' && cam.pronta && <span className="lg-mira__linha" />}
          <span className="lg-mira__veu" />
          {fase === 'lido' && (
            <motion.span className="lg-mira__ic lg-mira__ic--ok" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 12 }}>
              <Check />
            </motion.span>
          )}
          {fase === 'nao-reconhecido' && (
            <motion.span className="lg-mira__ic lg-mira__ic--erro" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 12 }}>
              <CircleAlert />
            </motion.span>
          )}
        </div>
        <motion.span key={pilula} className={cx('lg-pilula', `lg-pilula--${fase}`)} role="status" title={lido ?? undefined} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          {pilula}
        </motion.span>
        {fase === 'nao-reconhecido' && (
          <Botao
            v="branco"
            t="p"
            ic={<RotateCcw />}
            onClick={() => {
              setPreso(false)
              setSimulado(false)
              setFase('procurando')
            }}
          >
            Tentar de novo
          </Botao>
        )}
        {!temQr && fase === 'procurando' && !simulado && (
          <p className="lg-leitor__sem-qr" role="note">
            Leitura de QR indisponível neste navegador.{' '}
            <button type="button" onClick={() => setSimulado(true)}>
              Simular leitura
            </button>
          </p>
        )}
      </div>
      <div className="lg-leitor__rodape">
        <Botao v="perigo" ic={<CameraOff />} onClick={() => tela('qr-camera-nao-ligou')}>
          Não consigo usar a câmera
        </Botao>
        <Botao v="branco" className="lg-bt--teal" ic={<QrCode />} onClick={() => tela('codigo')}>
          Usar código de ícones
        </Botao>
      </div>
      <Dica simples />
    </div>
  )
}

/* ------------------------------------------------------------------ 07–11 · código de ícones */
export type PresetCodigo = 'vazio' | 'andamento' | 'completo' | 'errado'

export function TelaCodigo({ preset = 'vazio' }: { preset?: PresetCodigo }) {
  const { tela } = useSquad()
  const [m, setM] = useLogin()
  const [seq, setSeq] = useState<IconeId[]>(
    preset === 'andamento' ? CODIGO_CERTO.slice(0, 2) : preset === 'completo' ? [...CODIGO_CERTO] : preset === 'errado' ? Array(6).fill('foguete') : [],
  )
  const [errado, setErrado] = useState(preset === 'errado')
  const [verCart, setVerCart] = useState(false)
  const [conferindo, setConferindo] = useState(false)

  useEffect(() => {
    if (m.pausaAte > Date.now()) return tela('codigo-pausa')
    if (preset === 'errado' && m.tentativasCodigo >= TENTATIVAS_CODIGO) setM((v) => void (v.tentativasCodigo = TENTATIVAS_CODIGO - 1))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const tocar = (i: IconeId) => {
    if (errado) {
      setErrado(false)
      setSeq([i])
      return
    }
    setSeq((s) => (s.length >= 6 ? s : [...s, i]))
  }
  const limpar = () => {
    setSeq([])
    setErrado(false)
  }

  const entrar = () => {
    if (seq.length < 6) return
    setConferindo(true)
    window.setTimeout(() => {
      setConferindo(false)
      if (seq.every((s, k) => s === CODIGO_CERTO[k])) {
        setM((v) => {
          v.tentativasCodigo = TENTATIVAS_CODIGO
        })
        return tela('entrando', { via: 'codigo' })
      }
      const restam = m.tentativasCodigo - 1
      if (restam <= 0) {
        setM((v) => {
          v.tentativasCodigo = 0
          v.pausaAte = Date.now() + PAUSA_CODIGO_SEG * 1000
        })
        return tela('codigo-pausa')
      }
      setM((v) => void (v.tentativasCodigo = restam))
      setErrado(true)
    }, 500)
  }

  const completo = seq.length === 6
  const restam = m.tentativasCodigo
  const dica = errado ? (
    <>
      Ops! Essa não é a sequência certa.
      <br />
      Confira a ordem na sua carteirinha e tente de novo.
    </>
  ) : completo ? (
    'Tudo pronto! Confira e toque em Entrar.'
  ) : (
    'Clique nos itens na mesma ordem em que aparecem na sua carteirinha.'
  )

  return (
    <>
      <Layout arte={ARTE} voltar={() => tela('escolha')}>
        <Logo />
        <Titulo titulo="Digite seu código de ícones" sub="Toque nos ícones na mesma ordem da sua carteirinha." />

        <motion.div
          className={cx('lg-codigo', errado && 'lg-codigo--erro')}
          animate={errado ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="lg-codigo__cab">
            <b>Seu código</b>
            {errado ? (
              <span className="lg-codigo__selo">Tente de novo!</span>
            ) : (
              <button type="button" className="lg-codigo__limpar" onClick={limpar} disabled={!seq.length}>
                <RotateCcw /> Limpar
              </button>
            )}
          </div>
          <ol className="lg-casas" aria-label={`${seq.length} de 6 ícones`}>
            {Array.from({ length: 6 }, (_, k) => {
              const i = seq[k]
              const ultima = k === seq.length - 1 && !errado
              return (
                <li key={k} className={cx('lg-casa', i && 'lg-casa--cheia')}>
                  {i && (
                    <>
                      <motion.img key={i + k} src={arte(`login/icones-codigo/${i}`)} alt={i} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 14, stiffness: 380 }} />
                      <span className="lg-casa__n">{k + 1}</span>
                      {ultima && (
                        <button type="button" className="lg-casa__x" aria-label="Apagar o último ícone" onClick={() => setSeq((s) => s.slice(0, -1))}>
                          <Delete />
                        </button>
                      )}
                    </>
                  )}
                </li>
              )
            })}
          </ol>
          <p className="lg-codigo__dica" role={errado ? 'alert' : undefined}>
            {dica}
          </p>
        </motion.div>

        <div className="lg-grade" role="group" aria-label="Ícones do código">
          {ICONES.map((i) => (
            <button key={i.id} type="button" className="lg-icone" aria-label={i.rot} title={i.rot} disabled={(completo && !errado) || conferindo} onClick={() => tocar(i.id)}>
              <img src={arte(`login/icones-codigo/${i.id}`)} alt="" draggable={false} />
            </button>
          ))}
        </div>

        <div className="lg-pilha">
          {errado ? (
            <Botao cheio className="lg-bt" ic={<RotateCcw />} onClick={limpar}>
              Tentar novamente
            </Botao>
          ) : (
            <Botao cheio className="lg-bt lg-entrar" disabled={!completo} carregando={conferindo} icFim={<ArrowRight />} onClick={entrar}>
              Entrar
            </Botao>
          )}
          <BotaoOutroJeito ic={<ArrowLeftRight />} onClick={() => tela('escolha')} />
        </div>
        <p className="lg-nota">
          {errado || restam < TENTATIVAS_CODIGO ? `Você ainda tem ${restam} ${restam === 1 ? 'tentativa' : 'tentativas'}.` : !completo ? 'Complete os 6 ícones para entrar.' : ' '}
        </p>
        <div className="lg-links">
          <Link ic={<IdCard />} onClick={() => setVerCart(true)}>
            Ver minha carteirinha
          </Link>
        </div>
      </Layout>
      <Modal aberto={verCart} onFechar={() => setVerCart(false)} centro rotulo="Sua carteirinha">
        <h2 className="sq-h2">Sua carteirinha</h2>
        <p className="sq-sub">O seu código é a sequência de ícones em "Meu código".</p>
        <Carteirinha />
        <Botao onClick={() => setVerCart(false)}>Entendi</Botao>
      </Modal>
      <Dica simples />
    </>
  )
}

/* ------------------------------------------------------------------ 12/13 · pausa por tentativas */
export function TelaPausa({ fim: fimInicial }: { fim?: boolean }) {
  const { tela } = useSquad()
  const [m, setM] = useLogin()
  const [ajuda, setAjuda] = useState(false)
  const [fim, setFim] = useState(!!fimInicial)

  useEffect(() => {
    if (fimInicial) setM((v) => void (v.pausaAte = 0))
    else if (m.pausaAte <= Date.now())
      setM((v) => {
        v.pausaAte = Date.now() + PAUSA_CODIGO_SEG * 1000
        v.tentativasCodigo = 0
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const rodando = !fim && m.pausaAte > Date.now()
  const seg = useMemo(() => Math.max(0, Math.ceil((m.pausaAte - Date.now()) / 1000)), [m.pausaAte])
  const fimPausa = useRef(m.pausaAte)
  fimPausa.current = m.pausaAte
  const resta = useRelogio(seg, rodando, () => {
    // o relógio pode chegar com o valor antigo (0) no primeiro ciclo: confere a hora real
    if (Date.now() < fimPausa.current) return
    setFim(true)
    setM((v) => void (v.pausaAte = 0))
  })

  return (
    <>
      <Layout arte={ARTE} voltar={() => tela('escolha')}>
        <Logo />
        <Slot cor="amarelo">
          <img src={arte('login/icones-codigo/astronauta')} alt="" className="lg-slot__flutua" />
        </Slot>
        <Titulo titulo="Vamos fazer uma pausa" sub="Você tentou muitas vezes. Espere um pouquinho ou peça ajuda ao seu professor." />
        {fim ? (
          <Botao
            cheio
            className="lg-bt"
            ic={<RotateCcw />}
            onClick={() => {
              setM((v) => {
                v.pausaAte = 0
                v.tentativasCodigo = TENTATIVAS_CODIGO
              })
              tela('codigo')
            }}
          >
            Tentar novamente
          </Botao>
        ) : (
          <span className="lg-relogio" role="timer" aria-live="off">
            <Clock /> Tente de novo em {mmss(resta)}
          </span>
        )}
        <BotaoOutroJeito ic={<ArrowLeftRight />} onClick={() => tela('escolha')} />
        <div className="lg-links">
          <Link ic={<CircleHelp />} onClick={() => setAjuda(true)}>
            Precisa de ajuda?
          </Link>
        </div>
      </Layout>
      <PainelAjuda aberto={ajuda} onFechar={() => setAjuda(false)} onOutroJeito={() => tela('escolha')} />
      <Dica simples />
    </>
  )
}

/* ------------------------------------------------------------------ 17 · entrando */
type Via = 'qr' | 'codigo' | 'email'
const TEXTO_VIA: Record<Via, string> = {
  qr: 'Estamos conferindo sua carteirinha. Só um instante!',
  codigo: 'Estamos conferindo seu código. Só um instante!',
  email: 'Estamos conferindo seu e-mail e senha. Só um instante!',
}

export function TelaEntrando({ via = 'qr' }: { via?: Via }) {
  const { tela } = useSquad()
  const [m, setM] = useLogin()
  useEffect(() => {
    const t = window.setTimeout(() => {
      const cen = m.cenario
      if (cen !== 'normal') setM((v) => void (v.cenario = 'normal'))
      if (cen === 'pausado') tela('acesso-pausado')
      else if (cen === 'sem-conexao') tela('simples-sem-conexao', { via })
      else if (cen === 'erro-servidor') tela('simples-erro-servidor', { via })
      else tela('boas-vindas')
    }, 2200)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <>
      <Layout arte={ARTE}>
        <Logo />
        <Slot>
          <motion.img
            src={arte('login/icones-codigo/foguete')}
            alt=""
            className="lg-slot__foguete"
            animate={{ y: [6, -6, 6], rotate: [-4, 4, -4] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        </Slot>
        <Titulo titulo="Entrando na plataforma…" sub={TEXTO_VIA[via]} />
        <div className="lg-progresso" role="progressbar" aria-label="Entrando">
          <motion.i initial={{ width: '4%' }} animate={{ width: '100%' }} transition={{ duration: 2.1, ease: [0.3, 0.1, 0.3, 1] }} />
        </div>
      </Layout>
      <Dica simples />
    </>
  )
}

/* ------------------------------------------------------------------ 18 · "Oi, <nome>!" */
export function TelaBoasVindas() {
  const { c, tela } = useSquad()
  const concluir = useConcluir()
  const s = useRelogio(3, true, concluir)
  return (
    <Layout arte={ARTE} voltar={() => tela('escolha')}>
      <Logo />
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 12 }}>
        <AvatarNacao />
      </motion.div>
      <Titulo titulo={`Oi, ${c.usuario.nome}!`} sub="Que bom te ver de novo. Vamos explorar?" />
      <Botao cheio className="lg-bt" icFim={<ArrowRight />} onClick={concluir}>
        Acessando a plataforma em {Math.max(1, s)}...
      </Botao>
      <div className="lg-links">
        <Link ic={<Users />} onClick={() => tela('escolha')}>
          Não é você? Trocar de estudante
        </Link>
      </div>
    </Layout>
  )
}

/* ------------------------------------------------------------------ 19 · acesso pausado / 20 · sem conexão */
export function TelaAcessoPausado() {
  const { tela } = useSquad()
  return (
    <>
      <Layout arte={ARTE}>
        <Logo />
        <Slot cor="amarelo">
          <PauseCircle />
        </Slot>
        <Titulo titulo="Seu acesso está pausado" sub="Por enquanto você não consegue entrar. Fale com seu professor para saber o que fazer." />
        <Botao v="neutro" cheio className="lg-bt lg-bt--sec" ic={<House />} onClick={() => tela('email')}>
          Voltar ao início
        </Botao>
      </Layout>
      <Dica simples />
    </>
  )
}

export function TelaSemConexao({ via = 'qr', erro }: { via?: Via; erro?: boolean }) {
  const { tela } = useSquad()
  return (
    <>
      <Layout arte={ARTE}>
        <Logo />
        <Slot cor="vermelho">{erro ? <CircleAlert /> : <WifiOff />}</Slot>
        <Titulo
          titulo={erro ? 'Ops! Algo deu errado' : 'Ops! Estamos sem conexão'}
          sub={
            erro
              ? 'A plataforma não respondeu agora. Tente de novo em alguns instantes. Se continuar, chame seu professor.'
              : 'Não conseguimos falar com a plataforma. Confira a internet e tente de novo. Se continuar, chame seu professor.'
          }
        />
        <div className="lg-pilha">
          <Botao cheio className="lg-bt" ic={<RotateCw />} onClick={() => tela('entrando', { via })}>
            Tentar de novo
          </Botao>
          <Botao v="neutro" cheio className="lg-bt lg-bt--sec" ic={<House />} onClick={() => tela('email')}>
            Voltar ao início
          </Botao>
        </div>
      </Layout>
      <Dica simples />
    </>
  )
}
