// Peças compartilhadas do Login: moldura da tela (arte + coluna), logo, toast, cartões-opção,
// carteirinha de exemplo, painel de ajuda e a dica do protótipo.
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ChevronDown, ChevronRight, CircleHelp, KeyRound, Lightbulb, LifeBuoy, QrCode, Unlock, Users, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useModulo, useSquad } from '../../nucleo/estado'
import { Arte, Botao, Modal, arte, cx } from '../../nucleo/ui'
import { CENARIOS, CENARIOS_QR, CODIGO_CERTO, ESTADO_INICIAL, ID_CARTEIRINHA, ROTULO_ICONE, TENTATIVAS_CODIGO, type EstadoLogin } from './dados'

export const useLogin = () => useModulo<EstadoLogin>('login', ESTADO_INICIAL)

/**
 * destino dos portais (raiz .sq), lido depois da montagem: ao trocar de atalho a raiz .sq é recriada,
 * e ler durante a renderização pegaria a raiz antiga (que sai do documento).
 */
function useRaiz() {
  const [el, setEl] = useState<HTMLElement | null>(null)
  useEffect(() => setEl((document.querySelector('.sq') as HTMLElement | null) ?? document.body), [])
  return el
}

/* ------------------------------------------------------------------ moldura */
export function Layout({
  arte: a = 'login/ilustracao-sala-espacial',
  voltar,
  children,
  chave,
}: {
  arte?: string
  voltar?: () => void
  children: ReactNode
  chave?: string
}) {
  return (
    <div className="lg">
      <div className="lg-arte">
        <img src={arte(a)} alt="" draggable={false} />
        {voltar && (
          <button type="button" className="lg-voltar" onClick={voltar}>
            <ArrowLeft /> Voltar
          </button>
        )}
      </div>
      <main className="lg-coluna">
        <motion.div key={chave} className="lg-col" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          {children}
        </motion.div>
      </main>
    </div>
  )
}

export function Logo() {
  return <img className="lg-logo" src={arte('comum/logo-jovens-genios')} alt="Jovens Gênios" draggable={false} />
}

export function Titulo({ titulo, sub }: { titulo: ReactNode; sub?: ReactNode }) {
  return (
    <div className="lg-tit">
      <h1>{titulo}</h1>
      {sub && <p>{sub}</p>}
    </div>
  )
}

/** link de texto teal (Nunito ExtraBold 12 no Figma) */
export function Link({ ic, children, onClick, perigo }: { ic?: ReactNode; children: ReactNode; onClick: () => void; perigo?: boolean }) {
  return (
    <button type="button" className={cx('lg-link', perigo && 'lg-link--perigo')} onClick={onClick}>
      {ic}
      {children}
    </button>
  )
}

/** divisor "ou" */
export function Ou() {
  return (
    <div className="lg-ou" role="separator">
      <span>ou</span>
    </div>
  )
}

/** espaço da ilustração pequena (no Figma é um slot cinza) */
export function Slot({ children, cor }: { children: ReactNode; cor?: 'vermelho' | 'amarelo' | 'verde' }) {
  return <div className={cx('lg-slot', cor && `lg-slot--${cor}`)}>{children}</div>
}

/* ------------------------------------------------------------------ cartão-opção */
export function Opcao({ ic, titulo, texto, onClick }: { ic: ReactNode; titulo: string; texto: string; onClick: () => void }) {
  return (
    <button type="button" className="lg-opcao" onClick={onClick}>
      <span className="lg-opcao__ic">{ic}</span>
      <span className="lg-opcao__txt">
        <b>{titulo}</b>
        <span>{texto}</span>
      </span>
      <ChevronRight className="lg-opcao__seta" />
    </button>
  )
}

/* ------------------------------------------------------------------ toast (canto superior direito) */
export type ToastT = { id: number; tipo: 'erro' | 'info' | 'ok'; titulo: string; texto?: string }

export function Toast({ toast, onFechar }: { toast: ToastT | null; onFechar: () => void }) {
  const alvo = useRaiz()
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(onFechar, 6500)
    return () => window.clearTimeout(t)
  }, [toast, onFechar])
  if (!alvo) return null
  return createPortal(
    <div className="lg-toasts" aria-live="assertive">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role={toast.tipo === 'erro' ? 'alert' : 'status'}
            className={cx('lg-toast', `lg-toast--${toast.tipo}`)}
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ type: 'spring', damping: 24, stiffness: 320 }}
          >
            <div className="lg-toast__txt">
              <b>{toast.titulo}</b>
              {toast.texto && <span>{toast.texto}</span>}
            </div>
            <button type="button" className="lg-toast__fechar" onClick={onFechar}>
              Fechar
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    alvo,
  )
}

/* ------------------------------------------------------------------ carteirinha */
export function Carteirinha({ inclinada, pequena }: { inclinada?: boolean; pequena?: boolean }) {
  const { c } = useSquad()
  return (
    <div className={cx('lg-cart', inclinada && 'lg-cart--inclinada', pequena && 'lg-cart--p')} aria-label="Carteirinha de acesso de exemplo">
      <div className="lg-cart__faixa">
        <img src={arte('comum/logo-jovens-genios')} alt="Jovens Gênios" />
        <span>Carteirinha de acesso</span>
      </div>
      <div className="lg-cart__corpo">
        <img className="lg-cart__qr" src={arte('login/qr-code-exemplo')} alt="QR Code da carteirinha" />
        <div className="lg-cart__dados">
          <b>{c.usuario.nomeCompleto}</b>
          <span>
            {c.usuario.turma} · {c.usuario.escola}
          </span>
          <span>ID {ID_CARTEIRINHA}</span>
          <small>Meu código</small>
          <div className="lg-cart__codigo">
            {CODIGO_CERTO.map((i, k) => (
              <img key={k} src={arte(`login/icones-codigo/${i}`)} alt={ROTULO_ICONE[i]} title={`${k + 1}º ${ROTULO_ICONE[i]}`} />
            ))}
          </div>
        </div>
      </div>
      <div className="lg-cart__rodape">
        <span>Mostre o QR Code para a câmera ou toque nos ícones nessa ordem.</span>
        <span>v2</span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ Me Ajuda / Precisa de ajuda */
export function useMeAjuda() {
  const { aviso } = useSquad()
  return () => aviso('info', 'Me Ajuda', 'Na plataforma, o Me Ajuda abre uma conversa com a equipe de suporte. Aqui no protótipo, peça ajuda ao seu professor.')
}

export function PainelAjuda({ aberto, onFechar, onEsqueci, onOutroJeito }: { aberto: boolean; onFechar: () => void; onEsqueci?: () => void; onOutroJeito?: () => void }) {
  const meAjuda = useMeAjuda()
  return (
    <Modal aberto={aberto} onFechar={onFechar} rotulo="Precisa de ajuda?">
      <div className="lg-ajuda">
        <span className="lg-ajuda__ic">
          <CircleHelp />
        </span>
        <h2 className="sq-h2">Precisa de ajuda?</h2>
        <p className="sq-sub">Escolha o que está acontecendo. A gente te mostra o caminho.</p>
        <div className="lg-ajuda__lista">
          {onEsqueci && (
            <Opcao
              ic={<KeyRound />}
              titulo="Esqueci minha senha"
              texto="Vamos tentar recuperar o seu acesso."
              onClick={() => {
                onFechar()
                onEsqueci()
              }}
            />
          )}
          {onOutroJeito && (
            <Opcao
              ic={<QrCode />}
              titulo="Quero usar minha carteirinha"
              texto="Entre com o QR Code ou com o código de ícones."
              onClick={() => {
                onFechar()
                onOutroJeito()
              }}
            />
          )}
          <Opcao
            ic={<LifeBuoy />}
            titulo="Falar com o Me Ajuda"
            texto="A equipe de suporte ajuda você a entrar."
            onClick={() => {
              onFechar()
              meAjuda()
            }}
          />
        </div>
        <p className="lg-ajuda__prof">
          <Users /> Na sala de aula, seu professor também pode ajudar.
        </p>
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ dica do protótipo */
export function Dica({ onPreencher, simples }: { onPreencher?: () => void; simples?: boolean }) {
  const { c } = useSquad()
  const [m, setM] = useLogin()
  const [aberta, setAberta] = useState(false)
  const bloqueado = m.bloqueadoAte > Date.now()
  const pausado = m.pausaAte > Date.now()
  const alvo = useRaiz()
  if (!alvo) return null
  return createPortal(
    <div className={cx('lg-dica', aberta && 'lg-dica--aberta')}>
      <AnimatePresence>
        {aberta && (
          <motion.div
            className="lg-dica__caixa"
            role="dialog"
            aria-label="Dica do protótipo"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            <div className="lg-dica__cab">
              <b>Dica do protótipo</b>
              <button type="button" aria-label="Fechar dica" onClick={() => setAberta(false)}>
                <X />
              </button>
            </div>
            <div className="lg-dica__bloco">
              <small>Conta do explorador</small>
              <code>{c.usuario.email}</code>
              <code>{c.usuario.senha}</code>
              {onPreencher && (
                <button
                  type="button"
                  className="lg-dica__acao"
                  onClick={() => {
                    onPreencher()
                    setAberta(false)
                  }}
                >
                  Preencher e-mail e senha
                </button>
              )}
            </div>
            <div className="lg-dica__bloco">
              <small>Próxima entrada (vale uma vez)</small>
              <div className="lg-dica__opcoes">
                {CENARIOS.map((o) => (
                  <button key={o.id} type="button" aria-pressed={m.cenario === o.id} onClick={() => setM((v) => void (v.cenario = o.id))}>
                    {o.rot}
                  </button>
                ))}
              </div>
              <small className="lg-dica__nota">
                Ou entre com <code>semrede@…</code>, <code>erro@…</code> ou <code>pausado@…</code> (qualquer senha).
              </small>
            </div>
            {simples && (
              <>
                <div className="lg-dica__bloco">
                  <small>Câmera e QR Code (vale uma vez)</small>
                  <div className="lg-dica__opcoes">
                    {CENARIOS_QR.map((o) => (
                      <button key={o.id} type="button" aria-pressed={m.cenarioQr === o.id} onClick={() => setM((v) => void (v.cenarioQr = o.id))}>
                        {o.rot}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="lg-dica__bloco">
                  <small>Código de ícones certo</small>
                  <div className="lg-dica__codigo">
                    {CODIGO_CERTO.map((i, k) => (
                      <img key={k} src={arte(`login/icones-codigo/${i}`)} alt={ROTULO_ICONE[i]} title={ROTULO_ICONE[i]} />
                    ))}
                  </div>
                </div>
              </>
            )}
            {(bloqueado || pausado || m.tentativasCodigo < TENTATIVAS_CODIGO || m.errosEmail > 0) && (
              <button
                type="button"
                className="lg-dica__acao lg-dica__acao--sec"
                onClick={() =>
                  setM((v) => {
                    v.bloqueadoAte = 0
                    v.errosEmail = 0
                    v.pausaAte = 0
                    v.tentativasCodigo = TENTATIVAS_CODIGO
                  })
                }
              >
                <Unlock /> Zerar tentativas e bloqueios
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="lg-dica__chip">
        <button type="button" className="lg-dica__abrir" onClick={() => setAberta((v) => !v)} aria-expanded={aberta}>
          <Lightbulb />
          <span>
            Dica do protótipo{onPreencher && <span className="lg-dica__extra">: e-mail e senha preenchidos</span>}
          </span>
          <ChevronDown className="lg-dica__seta" />
        </button>
        {onPreencher && (
          <button type="button" className="lg-dica__preencher" onClick={onPreencher}>
            Preencher
          </button>
        )}
      </div>
    </div>,
    alvo,
  )
}

/** avatar do explorador em círculo (cor da nação) */
export function AvatarNacao({ tam = 96 }: { tam?: number }) {
  const { c } = useSquad()
  const cor = { natuur: '#008f5d', yugen: '#893de7', astra: '#cb5d00' }[c.usuario.nacao]
  return (
    <span className="lg-avatar" style={{ width: tam, height: tam, background: cor }}>
      <Arte n={`comum/explorador-${c.usuario.nacao}`} alt="" />
    </span>
  )
}

/** botão secundário "Entrar de outro jeito" */
export function BotaoOutroJeito({ onClick, ic }: { onClick: () => void; ic: ReactNode }) {
  return (
    <Botao v="neutro" cheio className="lg-bt lg-bt--sec" ic={ic} onClick={onClick}>
      Entrar de outro jeito
    </Botao>
  )
}

/** conclui a entrada: marca logado e segue para o onboarding (primeiro acesso) ou para a Home */
export function useConcluir() {
  const { c, set, ir } = useSquad()
  return () => {
    set((x) => {
      x.logado = true
    })
    if (!c.onboardingFeito) ir('onboarding')
    else ir('home')
  }
}
