// "Esqueceu a senha?": conversa guiada (referência do Login Simplificado, imagens 16109:48872/48873).
// Sim → e-mail → data de nascimento → Me Ajuda. Não → nome → data → "não encontramos" → data → Me Ajuda.
import { AnimatePresence, motion } from 'framer-motion'
import { CircleHelp, LifeBuoy, RotateCcw, SendHorizontal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Botao, Modal, cx } from '../../nucleo/ui'
import { Logo, useMeAjuda } from './comum'
import { emailValido } from './dados'

type Msg = { de: 'bot' | 'eu'; txt: string }
type Passo = 'lembra' | 'email' | 'nasc-sim' | 'nome' | 'nasc-nao' | 'nasc-nao-2' | 'fim' | 'esperando'
export type InicioChat = 'inicio' | 'sim' | 'nao'

const ABERTURA: Msg[] = [
  { de: 'bot', txt: 'Vamos te ajudar a recuperar o acesso.' },
  { de: 'bot', txt: 'Você lembra o e-mail que usa para entrar?' },
]
const FIM = 'Não conseguimos confirmar seus dados sozinhos. Fale com o Me Ajuda para continuar.'

/** máscara DD/MM/AAAA */
const mascaraData = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 8)
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4, 8)].filter(Boolean).join('/')
}
const dataValida = (v: string) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v)
  if (!m) return false
  const [dia, mes, ano] = [+m[1], +m[2], +m[3]]
  return dia >= 1 && dia <= 31 && mes >= 1 && mes <= 12 && ano >= 1900 && ano <= 2026
}

function roteiro(inicio: InicioChat, email: string, nome: string): { msgs: Msg[]; passo: Passo } {
  if (inicio === 'sim')
    return {
      msgs: [
        ...ABERTURA,
        { de: 'eu', txt: 'Sim' },
        { de: 'bot', txt: 'Qual é o seu e-mail de login?' },
        { de: 'eu', txt: email },
        { de: 'bot', txt: 'Para confirmar que é você, qual é a sua data de nascimento?' },
        { de: 'eu', txt: '14/03/2014' },
        { de: 'bot', txt: FIM },
      ],
      passo: 'fim',
    }
  if (inicio === 'nao')
    return {
      msgs: [
        ...ABERTURA,
        { de: 'eu', txt: 'Não' },
        { de: 'bot', txt: 'Qual é o seu nome completo?' },
        { de: 'eu', txt: nome },
        { de: 'bot', txt: 'Qual é a sua data de nascimento?' },
        { de: 'eu', txt: '14/03/2014' },
        { de: 'bot', txt: 'Não encontramos esses dados. Tente de novo.' },
      ],
      passo: 'nasc-nao-2',
    }
  return { msgs: ABERTURA, passo: 'lembra' }
}

export function EsqueciSenha({ aberto, onFechar, inicio = 'inicio' }: { aberto: boolean; onFechar: () => void; inicio?: InicioChat }) {
  return (
    <Modal aberto={aberto} onFechar={onFechar} rotulo="Esqueceu a senha?">
      {aberto && <Chat inicio={inicio} />}
    </Modal>
  )
}

function Chat({ inicio }: { inicio: InicioChat }) {
  const { c } = useSquad()
  const meAjuda = useMeAjuda()
  const ini = roteiro(inicio, c.usuario.email, c.usuario.nomeCompleto)
  const [msgs, setMsgs] = useState<Msg[]>(ini.msgs)
  const [passo, setPasso] = useState<Passo>(ini.passo)
  const [digitando, setDigitando] = useState(false)
  const [valor, setValor] = useState('')
  const [erro, setErro] = useState('')
  const timers = useRef<number[]>([])
  const lista = useRef<HTMLDivElement>(null)

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])
  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight, behavior: 'smooth' })
  }, [msgs, digitando])

  /** o robô "digita" e responde, depois libera o próximo passo */
  const responder = (falas: string[], prox: Passo) => {
    setPasso('esperando')
    let t = 0
    falas.forEach((f, i) => {
      timers.current.push(window.setTimeout(() => setDigitando(true), t + 150))
      t += 750 + Math.min(900, f.length * 12)
      timers.current.push(
        window.setTimeout(() => {
          setDigitando(false)
          setMsgs((l) => [...l, { de: 'bot', txt: f }])
          if (i === falas.length - 1) setPasso(prox)
        }, t),
      )
    })
  }

  const eu = (txt: string) => setMsgs((l) => [...l, { de: 'eu', txt }])

  const enviar = () => {
    const v = valor.trim()
    if (passo === 'email') {
      if (!emailValido(v)) return setErro('Digite um e-mail válido, como nome@escola.com')
      eu(v)
      responder(['Para confirmar que é você, qual é a sua data de nascimento?'], 'nasc-sim')
    } else if (passo === 'nome') {
      if (v.split(/\s+/).length < 2) return setErro('Escreva seu nome e sobrenome.')
      eu(v)
      responder(['Qual é a sua data de nascimento?'], 'nasc-nao')
    } else if (passo === 'nasc-sim' || passo === 'nasc-nao' || passo === 'nasc-nao-2') {
      if (!dataValida(v)) return setErro('Use o formato DD/MM/AAAA, como 14/03/2014.')
      eu(v)
      if (passo === 'nasc-nao') responder(['Não encontramos esses dados. Tente de novo.'], 'nasc-nao-2')
      else responder([FIM], 'fim')
    }
    setValor('')
    setErro('')
  }

  const recomecar = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    setDigitando(false)
    setMsgs(ABERTURA)
    setPasso('lembra')
    setValor('')
    setErro('')
  }

  const ehData = passo === 'nasc-sim' || passo === 'nasc-nao' || passo === 'nasc-nao-2'
  const temCampo = passo === 'email' || passo === 'nome' || ehData
  const pronto = ehData ? valor.length === 10 : valor.trim().length > 2

  return (
    <div className="lg-chat">
      <Logo />
      <h2 className="lg-chat__tit">Esqueceu a senha?</h2>
      <div className="lg-chat__lista" ref={lista} aria-live="polite">
        <AnimatePresence initial={false}>
          {msgs.map((m, i) => (
            <motion.div
              key={i}
              className={cx('lg-chat__msg', `lg-chat__msg--${m.de}`)}
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.22 }}
            >
              {m.txt}
            </motion.div>
          ))}
          {digitando && (
            <motion.div key="dig" className="lg-chat__msg lg-chat__msg--bot lg-chat__dig" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-label="Digitando">
              <i />
              <i />
              <i />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {passo === 'lembra' && (
        <div className="lg-chat__rapidas">
          <Botao
            v="neutro"
            onClick={() => {
              eu('Sim')
              responder(['Qual é o seu e-mail de login?'], 'email')
            }}
          >
            Sim
          </Botao>
          <Botao
            v="neutro"
            onClick={() => {
              eu('Não')
              responder(['Qual é o seu nome completo?'], 'nome')
            }}
          >
            Não
          </Botao>
        </div>
      )}

      {temCampo && (
        <form
          className="lg-chat__form"
          onSubmit={(e) => {
            e.preventDefault()
            if (pronto) enviar()
          }}
        >
          <div className={cx('lg-chat__entrada', erro && 'lg-chat__entrada--erro')}>
            <input
              autoFocus
              aria-label={passo === 'email' ? 'Seu e-mail' : passo === 'nome' ? 'Seu nome completo' : 'Data de nascimento'}
              inputMode={ehData ? 'numeric' : passo === 'email' ? 'email' : 'text'}
              type={passo === 'email' ? 'email' : 'text'}
              placeholder={passo === 'email' ? 'nome@escola.com' : passo === 'nome' ? 'Nome e sobrenome' : 'DD/MM/AAAA'}
              value={valor}
              onChange={(e) => {
                setValor(ehData ? mascaraData(e.target.value) : e.target.value)
                setErro('')
              }}
            />
            <Botao t="p" type="submit" disabled={!pronto} icFim={<SendHorizontal />}>
              Enviar
            </Botao>
          </div>
          {erro && (
            <span className="lg-chat__erro" role="alert">
              {erro}
            </span>
          )}
        </form>
      )}

      {passo === 'fim' && (
        <div className="lg-chat__fim">
          <Botao v="neutro" cheio ic={<LifeBuoy />} onClick={meAjuda}>
            Me Ajuda
          </Botao>
        </div>
      )}

      <div className="lg-chat__rodape">
        {msgs.length > ABERTURA.length && (
          <button type="button" className="lg-link" onClick={recomecar}>
            <RotateCcw /> Recomeçar
          </button>
        )}
        <button type="button" className="lg-link lg-link--cinza" onClick={meAjuda}>
          <CircleHelp /> Me Ajuda
        </button>
      </div>
    </div>
  )
}
