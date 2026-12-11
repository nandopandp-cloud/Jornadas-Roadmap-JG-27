// Login por e-mail e senha (página "Telas: Login", 14007:306) com todos os estados:
// desabilitado, foco, senha visível, e-mail inválido, carregando, dados incorretos, bloqueio,
// sem conexão, erro no servidor, sessão expirada; mais "Esqueci minha senha" e "Precisa de ajuda?".
import { ArrowLeftRight, ArrowRight, CircleHelp, Clock, Eye, EyeOff, KeyRound, Lock, Mail } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSquad } from '../../nucleo/estado'
import { Botao, cx, mmss, useRelogio } from '../../nucleo/ui'
import { BotaoOutroJeito, Dica, Layout, Link, Logo, Ou, PainelAjuda, Titulo, Toast, useConcluir, useLogin, type ToastT } from './comum'
import { BLOQUEIO_SEG, EMAILS_ESPECIAIS, ERROS_ATE_BLOQUEIO, emailValido, type Cenario } from './dados'
import { EsqueciSenha, type InicioChat } from './esqueci'

export type PresetEmail =
  | 'vazio'
  | 'preenchido'
  | 'foco'
  | 'senha-visivel'
  | 'email-invalido'
  | 'carregando'
  | 'dados-incorretos'
  | 'bloqueado'
  | 'sem-conexao'
  | 'erro-servidor'
  | 'sessao-expirada'
  | 'esqueci-senha'
  | 'esqueci-senha-sim'
  | 'esqueci-senha-nao'
  | 'ajuda'
  | 'saiu'

const TOASTS: Record<'incorretos' | 'bloqueado' | 'sem-conexao' | 'erro-servidor' | 'sessao', Omit<ToastT, 'id'>> = {
  incorretos: { tipo: 'erro', titulo: 'E-mail ou senha incorretos', texto: 'Confira o que você digitou e tente de novo.' },
  bloqueado: { tipo: 'erro', titulo: 'Acesso bloqueado', texto: 'Muitas tentativas. Tente em 15 min ou redefina a senha.' },
  'sem-conexao': { tipo: 'erro', titulo: 'Sem conexão com a internet', texto: 'Verifique sua rede e tente de novo.' },
  'erro-servidor': { tipo: 'erro', titulo: 'Algo deu errado', texto: 'Tente de novo em alguns instantes.' },
  sessao: { tipo: 'info', titulo: 'Sua sessão expirou', texto: 'Por segurança, entre de novo para continuar.' },
}

let seqToast = 0
const novoToast = (t: Omit<ToastT, 'id'>): ToastT => ({ ...t, id: ++seqToast })

export function TelaEmail({ preset = 'vazio', simples }: { preset?: PresetEmail; simples?: boolean }) {
  const { c, tela, voltar } = useSquad()
  const [m, setM] = useLogin()
  const concluir = useConcluir()
  const u = c.usuario

  const cheio = !['vazio', 'foco', 'sessao-expirada', 'esqueci-senha', 'esqueci-senha-sim', 'esqueci-senha-nao', 'ajuda', 'saiu'].includes(preset)
  const [email, setEmail] = useState(preset === 'email-invalido' ? u.email.split('.com')[0].replace('genios', '') : cheio ? u.email : '')
  const [senha, setSenha] = useState(preset === 'dados-incorretos' ? 'Genio@2025' : cheio ? u.senha : '')
  const [ver, setVer] = useState(preset === 'senha-visivel')
  const [erroEmail, setErroEmail] = useState<string | false>(preset === 'email-invalido' ? 'Digite um e-mail válido, como nome@escola.com' : false)
  const [errado, setErrado] = useState(preset === 'dados-incorretos')
  const [carregando, setCarregando] = useState(preset === 'carregando')
  const [toast, setToast] = useState<ToastT | null>(() => {
    if (preset === 'dados-incorretos') return novoToast(TOASTS.incorretos)
    if (preset === 'bloqueado') return novoToast(TOASTS.bloqueado)
    if (preset === 'sem-conexao') return novoToast(TOASTS['sem-conexao'])
    if (preset === 'erro-servidor') return novoToast(TOASTS['erro-servidor'])
    if (preset === 'sessao-expirada') return novoToast(TOASTS.sessao)
    if (preset === 'saiu') return novoToast({ tipo: 'ok', titulo: `Até logo, ${u.nome}!`, texto: 'Você saiu da plataforma. Seu progresso fica salvo.' })
    return null
  })
  // modais dos atalhos abrem depois da montagem (o portal precisa da raiz .sq nova)
  const [esqueci, setEsqueci] = useState<InicioChat | null>(null)
  const [ajuda, setAjuda] = useState(false)
  const timer = useRef(0)
  const campoEmail = useRef<HTMLInputElement>(null)

  // estado do módulo que cada atalho precisa (bloqueio, erros)
  useEffect(() => {
    if (preset === 'bloqueado')
      setM((v) => {
        v.errosEmail = ERROS_ATE_BLOQUEIO
        v.bloqueadoAte = Date.now() + BLOQUEIO_SEG * 1000
      })
    if (preset === 'dados-incorretos')
      setM((v) => {
        v.errosEmail = Math.max(1, v.errosEmail)
      })
    if (preset === 'foco') campoEmail.current?.focus()
    if (preset === 'esqueci-senha') setEsqueci('inicio')
    if (preset === 'esqueci-senha-sim') setEsqueci('sim')
    if (preset === 'esqueci-senha-nao') setEsqueci('nao')
    if (preset === 'ajuda') setAjuda(true)
    return () => window.clearTimeout(timer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // bloqueio de 15 min com contagem regressiva
  const bloqueado = m.bloqueadoAte > Date.now()
  const segBloqueio = useMemo(() => Math.max(0, Math.ceil((m.bloqueadoAte - Date.now()) / 1000)), [m.bloqueadoAte])
  const fimBloqueio = useRef(m.bloqueadoAte)
  fimBloqueio.current = m.bloqueadoAte
  const resta = useRelogio(segBloqueio, bloqueado, () => {
    // o relógio pode chegar com o valor antigo (0) no primeiro ciclo: confere a hora real
    if (Date.now() < fimBloqueio.current) return
    setM((v) => {
      v.bloqueadoAte = 0
      v.errosEmail = 0
    })
  })

  const fecharToast = useCallback(() => setToast(null), [])

  const validarEmail = () => {
    if (email && !emailValido(email)) {
      setErroEmail('Digite um e-mail válido, como nome@escola.com')
      return false
    }
    return true
  }

  /** resultado simulado da tentativa */
  const resolver = () => {
    const em = email.trim().toLowerCase()
    const especial = EMAILS_ESPECIAIS.find((e) => em.startsWith(e.prefixo))?.cenario
    const cen: Cenario = especial ?? m.cenario
    if (m.cenario !== 'normal') setM((v) => void (v.cenario = 'normal'))
    setCarregando(false)
    if (cen === 'sem-conexao') return setToast(novoToast(TOASTS['sem-conexao']))
    if (cen === 'erro-servidor') return setToast(novoToast(TOASTS['erro-servidor']))
    if (cen === 'pausado') return tela('acesso-pausado')
    if (em === u.email.toLowerCase() && senha === u.senha) {
      setM((v) => {
        v.errosEmail = 0
      })
      if (simples) return tela('boas-vindas')
      return concluir()
    }
    const erros = m.errosEmail + 1
    if (erros >= ERROS_ATE_BLOQUEIO) {
      setM((v) => {
        v.errosEmail = erros
        v.bloqueadoAte = Date.now() + BLOQUEIO_SEG * 1000
      })
      setErrado(false)
      setToast(novoToast(TOASTS.bloqueado))
    } else {
      setM((v) => {
        v.errosEmail = erros
      })
      setErrado(true)
      setToast(novoToast(TOASTS.incorretos))
    }
  }

  const entrar = () => {
    if (!email || !senha || carregando || bloqueado) return
    if (!validarEmail()) return
    setToast(null)
    setErrado(false)
    setCarregando(true)
    timer.current = window.setTimeout(resolver, 1200)
  }

  // atalho "carregando": mostra o estado um pouco mais e segue
  useEffect(() => {
    if (preset === 'carregando') timer.current = window.setTimeout(resolver, 3500)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const preencher = () => {
    setEmail(u.email)
    setSenha(u.senha)
    setErroEmail(false)
    setErrado(false)
  }

  const erroCampoEmail = !!erroEmail || errado
  const desabilitado = !email || !senha || bloqueado
  const outroJeito = () => tela('escolha')

  return (
    <>
      <Layout voltar={simples ? voltar : undefined} arte={simples ? 'login/ilustracao-tres-exploradores' : undefined}>
        <Logo />
        {simples ? <Titulo titulo="Entrar com e-mail e senha" sub="Use o e-mail e a senha que você já tem" /> : <Titulo titulo="Que bom te ver por aqui!" sub="Entre com e-mail e senha" />}

        <form
          className={cx('lg-form', carregando && 'lg-form--carregando')}
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            entrar()
          }}
        >
          <div className="lg-campo">
            <label htmlFor="lg-email">E-mail</label>
            <div className={cx('lg-entrada', email && 'lg-entrada--cheia', erroCampoEmail && 'lg-entrada--erro')}>
              <Mail />
              <input
                id="lg-email"
                ref={campoEmail}
                type="email"
                inputMode="email"
                autoComplete="username"
                placeholder="Digite seu e-mail"
                value={email}
                disabled={carregando}
                aria-invalid={erroCampoEmail}
                aria-describedby={erroEmail ? 'lg-email-erro' : undefined}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setErroEmail(false)
                  setErrado(false)
                }}
                onBlur={validarEmail}
              />
            </div>
            {erroEmail && (
              <span id="lg-email-erro" className="lg-erro" role="alert">
                {erroEmail}
              </span>
            )}
          </div>

          <div className="lg-campo">
            <label htmlFor="lg-senha">Senha</label>
            <div className={cx('lg-entrada', senha && 'lg-entrada--cheia', errado && 'lg-entrada--erro')}>
              <Lock />
              <input
                id="lg-senha"
                type={ver ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Digite sua senha"
                value={senha}
                disabled={carregando}
                aria-invalid={errado}
                onChange={(e) => {
                  setSenha(e.target.value)
                  setErrado(false)
                }}
              />
              <button
                type="button"
                className={cx('lg-olho', ver && 'lg-olho--on')}
                aria-label={ver ? 'Esconder senha' : 'Mostrar senha'}
                aria-pressed={ver}
                disabled={carregando}
                onClick={() => setVer((v) => !v)}
              >
                {ver ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </div>

          <div className="lg-esqueci">
            <Link ic={<KeyRound />} onClick={() => setEsqueci('inicio')}>
              Esqueci minha senha
            </Link>
          </div>

          <Botao type="submit" cheio className={cx('lg-bt lg-entrar', carregando && 'lg-entrar--carregando')} disabled={desabilitado || carregando} icFim={!carregando && <ArrowRight />}>
            {carregando ? 'Entrando...' : 'Entrar'}
          </Botao>

          {bloqueado && (
            <p className="lg-bloqueio" role="status">
              <Clock /> Tente de novo em <b>{mmss(resta)}</b> ou{' '}
              <button type="button" onClick={() => setEsqueci('inicio')}>
                redefina a senha
              </button>
            </p>
          )}
        </form>

        {simples ? (
          <>
            <Ou />
            <BotaoOutroJeito ic={<ArrowLeftRight />} onClick={outroJeito} />
          </>
        ) : (
          <div className="lg-links">
            <Link ic={<CircleHelp />} onClick={() => setAjuda(true)}>
              Precisa de ajuda?
            </Link>
            <span aria-hidden>·</span>
            <Link ic={<ArrowLeftRight />} onClick={outroJeito}>
              Entrar de outro jeito
            </Link>
          </div>
        )}
      </Layout>

      <Toast toast={toast} onFechar={fecharToast} />
      <EsqueciSenha aberto={!!esqueci} inicio={esqueci ?? 'inicio'} onFechar={() => setEsqueci(null)} />
      <PainelAjuda aberto={ajuda} onFechar={() => setAjuda(false)} onEsqueci={() => setEsqueci('inicio')} onOutroJeito={outroJeito} />
      <Dica onPreencher={preencher} />
    </>
  )
}
