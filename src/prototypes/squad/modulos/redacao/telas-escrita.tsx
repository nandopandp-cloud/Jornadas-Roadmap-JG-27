// Modo foco da Redação: editor (escrever do zero / completar lacunas) com ditado, menu, reportar erro,
// sair, materiais, orientações, envio e conexão; e a leitura da redação enviada com comentários.
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Ellipsis, Flag, Loader2, MessageSquareText, Mic, Minus, Plus, Redo2, Square, Undo2, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as KE, type ReactNode } from 'react'
import { MSG_ERRO, useFala } from '../../nucleo/captura'
import { useSquad, useTelaCheia } from '../../nucleo/estado'
import { Botao, IcBotao, Modal, cx } from '../../nucleo/ui'
import { contar, contarLacunas, nivelTamanho, rotuloContagem } from './correcao'
import {
  BarraFoco,
  BotaoVoltar,
  BotoesApoio,
  ENVIADA_EXEMPLO,
  ModalArte,
  ModalEnviar,
  PainelMateriais,
  PainelOrientacoes,
  Rodape,
  agora,
  useConexao,
  useRedacao,
} from './comum'
import { ATIVIDADE, EXEMPLOS, LACUNA, LEITURAS_FOTO } from './dados'
import { SELO_EXEMPLO } from './leitura'

const FONTES = [14, 16, 18, 20, 24]
/** mínimo para enviar, em caracteres (o mesmo que a barra de tamanho mede; ≈ 50 palavras) */
export const MINIMO = 300

/** texto com as lacunas "[... complete aqui ...]" destacadas */
export function ComLacunas({ texto }: { texto: string }) {
  const partes = texto.split(LACUNA)
  return (
    <>
      {partes.map((p, i) => (
        <span key={i}>
          {p}
          {i < partes.length - 1 && <mark className="rd-lacuna">{LACUNA}</mark>}
        </span>
      ))}
    </>
  )
}

/* ------------------------------------------------------------------ editor */
export type VarEditor = 'vazio' | 'abaixo' | 'minimo' | 'longo' | 'lacunas'
export type OverlayEditor = 'ditado' | 'transformando' | 'sem-mic' | 'menu' | 'reportar' | 'sair' | 'materiais' | 'orientacoes' | 'enviar' | 'conexao' | 'sem-materiais'

type FaseDitado = 'parado' | 'gravando' | 'transformando' | 'pronto'

export function Editor({ variante, overlay }: { variante?: VarEditor; overlay?: OverlayEditor }) {
  useTelaCheia()
  const { tela, aviso, abrirPainel } = useSquad()
  const { e, mudar } = useRedacao()

  const inicial = useMemo(() => {
    if (variante === 'lacunas') return LEITURAS_FOTO.slice(0, 5).join('\n\n')
    if (variante) return EXEMPLOS[variante]
    if (overlay && !e.rascunho) return overlay === 'enviar' ? EXEMPLOS.medio : EXEMPLOS.minimo
    return e.rascunho
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [texto, setTexto] = useState(inicial)
  const hist = useRef({ pilha: [inicial], i: 0, t: 0 })
  const [, setVer] = useState(0)
  const ta = useRef<HTMLTextAreaElement>(null)
  const fundo = useRef<HTMLDivElement>(null)
  const [fonte, setFonte] = useState(1)
  const [salvo, setSalvo] = useState<string | undefined>(e.salvoEm)
  const [salvando, setSalvando] = useState(false)

  const [menu, setMenu] = useState(overlay === 'menu')
  const [reportar, setReportar] = useState(overlay === 'reportar')
  const [sair, setSair] = useState(overlay === 'sair')
  const [materiais, setMateriais] = useState(overlay === 'materiais')
  const [orientacoes, setOrientacoes] = useState(overlay === 'orientacoes')
  const [enviar, setEnviar] = useState(overlay === 'enviar')
  const [permissao, setPermissao] = useState(false)
  const conexao = useConexao(overlay === 'conexao')
  const semMateriais = overlay === 'sem-materiais'

  /* ---- ditado: o texto é exatamente o que o estudante falou (Web Speech API, pt-BR) */
  // atalhos "ditado"/"transformando" só mostram o estado visual (demo), sem inserir nada
  const [demo, setDemo] = useState<FaseDitado | null>(overlay === 'ditado' ? 'gravando' : overlay === 'transformando' ? 'transformando' : null)
  const [seg, setSeg] = useState(overlay === 'ditado' ? 4 : 0)
  const [parando, setParando] = useState(false)
  const [pronto, setPronto] = useState(false)
  const textoRef = useRef(inicial)
  const cursor = useRef({ ini: 0, fim: 0 })
  const inseridos = useRef(0)

  textoRef.current = texto
  const { palavras, paragrafos, caracteres } = contar(texto)
  const lacunas = contarLacunas(texto)
  const nivel = nivelTamanho(caracteres)
  const faltamCar = Math.max(0, MINIMO - caracteres)
  const podeEnviar = faltamCar === 0 && lacunas === 0

  /* ---- histórico (desfazer/refazer) */
  const mudarTexto = useCallback((novo: string, forcar = false) => {
    const h = hist.current
    const t = Date.now()
    if (forcar || t - h.t > 700) {
      h.pilha = [...h.pilha.slice(0, h.i + 1), novo].slice(-100)
      h.i = h.pilha.length - 1
    } else {
      h.pilha[h.i] = novo
    }
    h.t = t
    textoRef.current = novo
    setTexto(novo)
  }, [])
  const desfazer = () => {
    const h = hist.current
    if (h.i <= 0) return
    h.i -= 1
    h.t = 0
    setTexto(h.pilha[h.i])
    setVer((v) => v + 1)
  }
  const refazer = () => {
    const h = hist.current
    if (h.i >= h.pilha.length - 1) return
    h.i += 1
    h.t = 0
    setTexto(h.pilha[h.i])
    setVer((v) => v + 1)
  }

  /* ---- salvamento automático do rascunho */
  const primeiro = useRef(true)
  useEffect(() => {
    if (primeiro.current) {
      primeiro.current = false
      return
    }
    setSalvando(true)
    const t = window.setTimeout(() => {
      const h = agora()
      mudar((v) => {
        v.rascunho = texto
        v.salvoEm = h
        if (!v.formato) v.formato = 'zero'
      })
      setSalvo(h)
      setSalvando(false)
    }, 800)
    return () => window.clearTimeout(t)
  }, [texto, mudar])

  /* ---- fonte */
  const aumentar = () => setFonte((f) => Math.min(FONTES.length - 1, f + 1))
  const diminuir = () => setFonte((f) => Math.max(0, f - 1))

  /* ---- sincroniza o fundo (destaques) com a rolagem do texto */
  const sincronizar = () => {
    if (fundo.current && ta.current) fundo.current.scrollTop = ta.current.scrollTop
  }

  /* ---- clicar numa lacuna seleciona o trecho inteiro (digitar substitui) */
  const selecionarLacuna = () => {
    const el = ta.current
    if (!el || el.selectionStart !== el.selectionEnd) return
    const pos = el.selectionStart
    let i = texto.indexOf(LACUNA)
    while (i >= 0) {
      if (pos >= i && pos <= i + LACUNA.length) {
        el.setSelectionRange(i, i + LACUNA.length)
        return
      }
      i = texto.indexOf(LACUNA, i + 1)
    }
  }

  const irParaLacuna = () => {
    const el = ta.current
    const i = texto.indexOf(LACUNA)
    if (!el || i < 0) return
    el.focus()
    el.setSelectionRange(i, i + LACUNA.length)
  }

  /* ---- ditado real */
  // cada trecho final entra na posição do cursor (substitui a seleção, ex.: uma lacuna marcada)
  const inserirTrecho = (trecho: string) => {
    const atual = textoRef.current
    const { ini, fim } = cursor.current
    const antes = atual.slice(0, Math.min(ini, atual.length))
    const depois = atual.slice(Math.min(fim, atual.length))
    const sep = antes && !/\s$/.test(antes) ? ' ' : ''
    const pos = (antes + sep + trecho).length
    const novo = antes + sep + trecho + (depois && !/^\s/.test(depois) ? ' ' : '') + depois
    cursor.current = { ini: pos, fim: pos }
    inseridos.current += 1
    mudarTexto(novo, true)
    requestAnimationFrame(() => ta.current?.setSelectionRange(pos, pos))
  }
  const fala = useFala(inserirTrecho)
  const fase: FaseDitado = demo ?? (fala.ouvindo ? (parando ? 'transformando' : 'gravando') : pronto ? 'pronto' : 'parado')

  useEffect(() => {
    if (fase !== 'gravando') return
    const i = window.setInterval(() => setSeg((s) => s + 1), 1000)
    return () => window.clearInterval(i)
  }, [fase])
  // terminou de ouvir: mostra "Pronto!" se entrou texto
  const ouvia = useRef(false)
  useEffect(() => {
    if (fala.ouvindo) {
      ouvia.current = true
      return
    }
    if (!ouvia.current) return
    ouvia.current = false
    setParando(false)
    if (inseridos.current > 0) {
      setPronto(true)
      const t = window.setTimeout(() => setPronto(false), 8000)
      return () => window.clearTimeout(t)
    }
  }, [fala.ouvindo])
  // erros reais do navegador viram avisos
  useEffect(() => {
    if (!fala.erro) return
    const [titulo, texto] = fala.erro === 'sem-permissao' ? ['Sem acesso ao microfone', 'Libere o acesso no seu dispositivo e toque em “Falar” de novo.'] : MSG_ERRO[fala.erro]
    aviso('erro', titulo, texto)
    if (fala.erro === 'sem-permissao')
      mudar((v) => {
        v.permissoes.mic = undefined
      })
    fala.limparErro()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fala.erro])
  // demo do atalho "transformando"
  useEffect(() => {
    if (demo !== 'transformando') return
    const t = window.setTimeout(() => setDemo(null), 1400)
    return () => window.clearTimeout(t)
  }, [demo])
  useEffect(() => {
    if (overlay === 'sem-mic') aviso('erro', 'Sem acesso ao microfone', 'Libere o acesso no seu dispositivo e toque em “Falar” de novo.')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const comecarFala = () => {
    const el = ta.current
    const fimTexto = textoRef.current.length
    cursor.current = el ? { ini: el.selectionStart, fim: el.selectionEnd } : { ini: fimTexto, fim: fimTexto }
    inseridos.current = 0
    setSeg(0)
    setPronto(false)
    setParando(false)
    fala.iniciar()
  }
  const falar = () => {
    if (demo) {
      setDemo(null)
      return
    }
    if (fala.ouvindo) {
      if (parando) return
      setParando(true)
      fala.parar()
      return
    }
    if (!fala.suportado) {
      aviso('erro', ...MSG_ERRO['sem-suporte'])
      return
    }
    if (e.permissoes.mic === 'ok') comecarFala()
    else setPermissao(true)
  }
  const responderPermissao = (ok: boolean) => {
    setPermissao(false)
    mudar((v) => {
      v.permissoes.mic = ok ? 'ok' : undefined
    })
    // "Permitir" abre o pedido real do navegador
    if (ok) comecarFala()
    else aviso('erro', 'Sem acesso ao microfone', 'Libere o acesso no seu dispositivo e toque em “Falar” de novo.')
  }

  /* ---- atalhos de teclado (M, R, +, -, Esc) */
  const algoAberto = menu || reportar || sair || materiais || orientacoes || enviar || permissao
  useEffect(() => {
    const k = (ev: KeyboardEvent) => {
      if (algoAberto) return
      const alvo = ev.target as HTMLElement
      const digitando = alvo?.tagName === 'TEXTAREA' || alvo?.tagName === 'INPUT'
      if (ev.key === 'Escape') {
        ev.preventDefault()
        setSair(true)
        return
      }
      if (digitando || ev.ctrlKey || ev.metaKey || ev.altKey) return
      const t = ev.key.toLowerCase()
      if (t === 'm') abrirPainel('edu')
      else if (t === 'r') setReportar(true)
      else if (t === '+' || t === '=') aumentar()
      else if (t === '-') diminuir()
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [algoAberto, abrirPainel])

  const teclaTexto = (ev: KE<HTMLTextAreaElement>) => {
    const mod = ev.ctrlKey || ev.metaKey
    if (mod && ev.key.toLowerCase() === 'z') {
      ev.preventDefault()
      if (ev.shiftKey) refazer()
      else desfazer()
    } else if (mod && ev.key.toLowerCase() === 'y') {
      ev.preventDefault()
      refazer()
    }
  }

  const bloquear = (o: string) => {
    aviso('aviso', `${o} não é permitido aqui`, 'A redação precisa ser escrita por você. Digite ou use o “Falar”.')
  }

  const pedirSaida = () => {
    if (!texto.trim()) {
      tela('entrada')
      return
    }
    setSair(true)
  }
  const salvarESair = () => {
    mudar((v) => {
      v.rascunho = texto
      v.salvoEm = agora()
    })
    setSair(false)
    aviso('ok', 'Rascunho salvo', 'Você pode continuar de onde parou até o fim do prazo.')
    tela('entrada')
  }

  const dica = lacunas
    ? `Complete ${lacunas === 1 ? 'o trecho marcado' : `os ${lacunas} trechos marcados`} com […] para poder enviar.`
    : faltamCar > 0
      ? `Escreva mais ${rotuloContagem(faltamCar, 'caractere', 'caracteres')} para poder enviar.`
      : 'Tudo certo! Dê uma última lida e envie quando quiser.'

  const balao: ReactNode =
    fase === 'gravando' ? (
      <>
        <span className="rd-balao__rec" /> <b>Estou ouvindo… {Math.floor(seg / 60)}:{String(seg % 60).padStart(2, '0')}</b>
        {fala.parcial ? <span className="rd-balao__ao-vivo">“{fala.parcial}”</span> : <span>Fale com calma. Toque em “Parar” quando terminar.</span>}
      </>
    ) : fase === 'transformando' ? (
      <>
        <Loader2 className="rd-gira" /> <b>Transformando sua fala em texto…</b>
        {fala.parcial && <span className="rd-balao__ao-vivo">“{fala.parcial}”</span>}
      </>
    ) : fase === 'pronto' ? (
      <>
        <Check /> <b>Pronto! Seu texto apareceu aqui.</b>
        <span>Leia e corrija o que precisar.</span>
      </>
    ) : null

  return (
    <div className="rd-foco">
      <BarraFoco aoVoltar={pedirSaida}>
        <IcBotao rotulo="Reportar erro" borda onClick={() => setReportar(true)}>
          <Flag />
        </IcBotao>
        <div className="rd-menu-ancora">
          <IcBotao rotulo="Mais opções" borda onClick={() => setMenu((v) => !v)} aria-expanded={menu}>
            <Ellipsis />
          </IcBotao>
          <AnimatePresence>
            {menu && (
              <MenuOpcoes
                fechar={() => setMenu(false)}
                acoes={{
                  ajuda: () => abrirPainel('edu'),
                  aumentar,
                  diminuir,
                  reportar: () => setReportar(true),
                  sair: pedirSaida,
                }}
              />
            )}
          </AnimatePresence>
        </div>
      </BarraFoco>

      <main className="rd-foco__corpo">
        <h1 className="rd-foco__tema">Tema: {ATIVIDADE.tema}</h1>
        <BotoesApoio materiais={!semMateriais} aoMateriais={() => setMateriais(true)} aoOrientacoes={() => setOrientacoes(true)} />
        {e.exemplo && (
          <span className="rd-selo-exemplo rd-selo-exemplo--centro" title="Não conseguimos ler a sua foto ou PDF agora. Confira e reescreva com o seu texto.">
            {SELO_EXEMPLO}
          </span>
        )}
        {lacunas > 0 && (
          <motion.button type="button" className="rd-aviso-lacuna" onClick={irParaLacuna} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
            <b>Pegamos as partes que deu para ler.</b> Complete os trechos marcados com […]. Toque aqui para ir ao próximo.
          </motion.button>
        )}
        <div className="rd-editor" style={{ fontSize: FONTES[fonte] }}>
          <div className="rd-editor__fundo" ref={fundo} aria-hidden>
            <ComLacunas texto={texto} />
            {'\n '}
          </div>
          <textarea
            ref={ta}
            className="rd-editor__txt"
            value={texto}
            placeholder="Comece a escrever aqui..."
            aria-label="Sua redação"
            spellCheck
            onChange={(ev) => mudarTexto(ev.target.value)}
            onScroll={sincronizar}
            onClick={selecionarLacuna}
            onSelect={() => {
              // durante o ditado, a fala entra onde o estudante deixar o cursor
              if (fala.ouvindo && ta.current) cursor.current = { ini: ta.current.selectionStart, fim: ta.current.selectionEnd }
            }}
            onKeyDown={teclaTexto}
            onPaste={(ev) => {
              ev.preventDefault()
              bloquear('Colar texto')
            }}
            onDrop={(ev) => {
              ev.preventDefault()
              bloquear('Arrastar texto')
            }}
          />
        </div>
      </main>

      <div className="rd-ferr">
        <div className="rd-ferr__esq">
          <div className="rd-falar">
            <AnimatePresence>
              {balao && (
                <motion.div className="rd-balao" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} role="status">
                  {balao}
                </motion.div>
              )}
            </AnimatePresence>
            <Botao t="p" v={fase === 'gravando' ? 'perigo' : 'primario'} ic={fase === 'gravando' ? <Square /> : <Mic />} onClick={falar} carregando={fase === 'transformando'}>
              {fase === 'gravando' ? 'Parar' : 'Falar'}
            </Botao>
          </div>
          <span className="rd-ferr__div" />
          <IcBotao rotulo="Desfazer" borda onClick={desfazer} disabled={hist.current.i <= 0} data-dica="Desfazer" title={undefined}>
            <Undo2 />
          </IcBotao>
          <IcBotao rotulo="Refazer" borda onClick={refazer} disabled={hist.current.i >= hist.current.pilha.length - 1} data-dica="Refazer" title={undefined}>
            <Redo2 />
          </IcBotao>
          <span className="rd-ferr__div" />
          <IcBotao rotulo="Aumentar texto" borda onClick={aumentar} disabled={fonte >= FONTES.length - 1} data-dica="Aumentar texto" title={undefined}>
            <span className="rd-tt">
              T<Plus />
            </span>
          </IcBotao>
          <IcBotao rotulo="Diminuir texto" borda onClick={diminuir} disabled={fonte <= 0} data-dica="Diminuir texto" title={undefined}>
            <span className="rd-tt">
              T<Minus />
            </span>
          </IcBotao>
        </div>
        <div className="rd-ferr__dir">
          <div className="rd-nivel" title="Tamanho do texto">
            <div className="rd-nivel__barra">
              <i style={{ width: `${nivel.p}%`, background: nivel.cor }} />
            </div>
            <span style={{ color: nivel.cor === '#c3c9c9' ? undefined : nivel.cor }}>{nivel.rot}</span>
          </div>
          <span className="rd-contagem">
            {rotuloContagem(palavras, 'palavra', 'palavras')}
            <i />
            {rotuloContagem(paragrafos, 'parágrafo', 'parágrafos')}
          </span>
        </div>
      </div>

      <Rodape
        esquerda={
          <div className="rd-dica-envio">
            <span className={cx(podeEnviar && 'rd-ok')}>{dica}</span>
            <small>{salvando ? 'Salvando rascunho…' : salvo ? `Rascunho salvo às ${salvo}` : 'O rascunho é salvo automaticamente.'}</small>
          </div>
        }
      >
        <Botao disabled={!podeEnviar} onClick={() => setEnviar(true)}>
          Enviar redação
        </Botao>
      </Rodape>

      {/* camadas */}
      <PainelMateriais aberto={materiais} onFechar={() => setMateriais(false)} />
      <PainelOrientacoes aberto={orientacoes} onFechar={() => setOrientacoes(false)} />
      <ModalReportar aberto={reportar} onFechar={() => setReportar(false)} />
      <ModalEnviar aberto={enviar} onFechar={() => setEnviar(false)} texto={texto} />
      <ModalArte
        aberto={sair}
        onFechar={() => setSair(false)}
        arte="quiz/astronauta-saindo-porta"
        titulo="Deseja sair da Redação?"
        texto="Seu rascunho fica salvo e você pode continuar de onde parou até o fim do prazo."
        principal="Continuar escrevendo"
        aoPrincipal={() => setSair(false)}
        link="Salvar e sair"
        aoLink={salvarESair}
      />
      <Modal aberto={permissao} onFechar={() => responderPermissao(false)} centro rotulo="Permitir microfone">
        <div className="rd-mart">
          <span className="rd-permissao">
            <Mic />
          </span>
          <h2>Permitir o uso do microfone?</h2>
          <p>A Squad usa o microfone só para transformar a sua fala em texto. Nada fica gravado.</p>
          <div className="rd-linha-bts">
            <Botao v="neutro" onClick={() => responderPermissao(false)}>
              Bloquear
            </Botao>
            <Botao onClick={() => responderPermissao(true)}>Permitir</Botao>
          </div>
        </div>
      </Modal>
      {conexao}
    </div>
  )
}

/* ------------------------------------------------------------------ menu ⋯ */
function MenuOpcoes({ fechar, acoes }: { fechar: () => void; acoes: { ajuda: () => void; aumentar: () => void; diminuir: () => void; reportar: () => void; sair: () => void } }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const f = (ev: MouseEvent) => {
      if (ref.current && !ref.current.parentElement?.contains(ev.target as Node)) fechar()
    }
    const k = (ev: KeyboardEvent) => ev.key === 'Escape' && fechar()
    document.addEventListener('mousedown', f)
    window.addEventListener('keydown', k)
    return () => {
      document.removeEventListener('mousedown', f)
      window.removeEventListener('keydown', k)
    }
  }, [fechar])
  const item = (rot: string, tecla: string, f: () => void) => (
    <button
      type="button"
      role="menuitem"
      onClick={() => {
        fechar()
        f()
      }}
    >
      <span>{rot}</span>
      <kbd>{tecla}</kbd>
    </button>
  )
  return (
    <motion.div ref={ref} className="rd-menu" role="menu" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
      {item('Me ajuda', 'M', acoes.ajuda)}
      <hr />
      {item('Aumentar letra', '+', acoes.aumentar)}
      {item('Diminuir letra', '-', acoes.diminuir)}
      <hr />
      {item('Reportar erro', 'R', acoes.reportar)}
      {item('Sair da Redação', 'ESC', acoes.sair)}
    </motion.div>
  )
}

/* ------------------------------------------------------------------ reportar erro */
const TIPOS_ERRO = ['Textos motivadores incorretos', 'Erro ou inconsistência nas instruções', 'Outro tipo de erro']
function ModalReportar({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  const { aviso } = useSquad()
  const [tipos, setTipos] = useState<string[]>([])
  const [desc, setDesc] = useState('')
  useEffect(() => {
    if (aberto) {
      setTipos([])
      setDesc('')
    }
  }, [aberto])
  const ok = tipos.length > 0 || desc.trim().length > 0
  return (
    <Modal aberto={aberto} onFechar={onFechar} rotulo="Reportar erro">
      <div className="rd-reportar">
        <h2>Quer nos contar mais sobre o problema?</h2>
        <p>Escolha a opção que melhor descreve o problema.</p>
        <fieldset>
          <legend className="sq-sr">Tipo de problema</legend>
          {TIPOS_ERRO.map((t) => (
            <label key={t} className="rd-check">
              <input type="checkbox" checked={tipos.includes(t)} onChange={() => setTipos((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]))} />
              <span>{t}</span>
            </label>
          ))}
        </fieldset>
        <textarea className="rd-area" rows={3} placeholder="Descreva em algumas palavras o seu erro…" value={desc} onChange={(e) => setDesc(e.target.value)} aria-label="Descreva o erro" />
        <Botao
          cheio
          disabled={!ok}
          onClick={() => {
            onFechar()
            aviso('ok', 'Recebemos seu relato!', 'Obrigado por avisar a gente. Já vamos dar uma olhada!')
          }}
        >
          Enviar
        </Botao>
        <button type="button" className="rd-linkbt" onClick={onFechar}>
          Fechar
        </button>
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ redação enviada (leitura + comentários) */
export function VerEnviada({ comentarios = false }: { comentarios?: boolean }) {
  useTelaCheia()
  const { voltar, podeVoltar, tela } = useSquad()
  const { e } = useRedacao()
  const env = e.enviada ?? ENVIADA_EXEMPLO()
  const [painel, setPainel] = useState(comentarios)
  const [ativo, setAtivo] = useState(comentarios ? 0 : -1)
  const [expandido, setExpandido] = useState<number[]>([])
  const [materiais, setMateriais] = useState(false)
  const [orientacoes, setOrientacoes] = useState(false)
  const refs = useRef<(HTMLElement | null)[]>([])
  const coms = env.correcao.comentarios
  const { palavras, paragrafos } = contar(env.texto)
  const sair = () => (podeVoltar ? voltar() : tela('resultado'))

  // divide o texto em partes normais e trechos comentados
  const partes = useMemo(() => {
    const marcas = coms
      .map((c, i) => ({ i, ini: env.texto.indexOf(c.trecho), fim: 0 }))
      .filter((m) => m.ini >= 0)
      .map((m) => ({ ...m, fim: m.ini + coms[m.i].trecho.length }))
      .sort((a, b) => a.ini - b.ini)
    const out: { txt: string; i?: number }[] = []
    let p = 0
    for (const m of marcas) {
      if (m.ini < p) continue
      out.push({ txt: env.texto.slice(p, m.ini) })
      out.push({ txt: env.texto.slice(m.ini, m.fim), i: m.i })
      p = m.fim
    }
    out.push({ txt: env.texto.slice(p) })
    return out
  }, [env.texto, coms])

  const escolher = (i: number, rolar: boolean) => {
    setAtivo(i)
    setPainel(true)
    if (rolar) refs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <div className="rd-foco">
      <BarraFoco aoVoltar={sair} />
      <div className={cx('rd-ver', painel && 'rd-ver--painel')}>
        <main className="rd-foco__corpo">
          <h1 className="rd-foco__tema">Tema: {ATIVIDADE.tema}</h1>
          <BotoesApoio aoMateriais={() => setMateriais(true)} aoOrientacoes={() => setOrientacoes(true)} />
          <div className="rd-lido">
            {partes.map((p, k) =>
              p.i === undefined ? (
                <span key={k}>{p.txt}</span>
              ) : (
                <span
                  key={k}
                  role="button"
                  tabIndex={0}
                  ref={(el) => {
                    refs.current[p.i!] = el
                  }}
                  className={cx('rd-trecho', ativo === p.i && 'rd-trecho--ativo')}
                  onClick={() => escolher(p.i!, false)}
                  onKeyDown={(ev) => (ev.key === 'Enter' || ev.key === ' ') && escolher(p.i!, false)}
                >
                  {p.txt}
                </span>
              ),
            )}
          </div>
          <span className="rd-contagem rd-contagem--dir">
            {rotuloContagem(palavras, 'palavra', 'palavras')}
            <i />
            {rotuloContagem(paragrafos, 'parágrafo', 'parágrafos')}
          </span>
        </main>
        <aside className="rd-ver__lado">
          {!painel ? (
            <button type="button" className="rd-ver__ic" onClick={() => escolher(Math.max(0, ativo), true)} data-dica="Comentários do professor" aria-label="Comentários do professor">
              <MessageSquareText />
              <span className="rd-ver__n">{coms.length}</span>
            </button>
          ) : (
            <motion.div className="rd-coms" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="rd-coms__cab">
                <h2>Comentários da sua redação</h2>
                <IcBotao rotulo="Fechar comentários" borda onClick={() => setPainel(false)}>
                  <X />
                </IcBotao>
              </div>
              <p className="rd-suave rd-mini">Clique nos trechos destacados para ver os comentários da correção.</p>
              {coms.map((c, i) => {
                const longo = c.texto.length > 110
                const aberto = expandido.includes(i)
                return (
                  <div
                    key={i}
                    role="button"
                    tabIndex={0}
                    className={cx('rd-com', ativo === i && 'rd-com--ativo')}
                    onClick={() => escolher(i, true)}
                    onKeyDown={(ev) => (ev.key === 'Enter' || ev.key === ' ') && escolher(i, true)}
                  >
                    <span className="rd-com__rot">Comentário {i + 1}</span>
                    <p className={cx(longo && !aberto && 'rd-com__corta')}>{c.texto}</p>
                    {longo && (
                      <button
                        type="button"
                        className="rd-linkbt rd-linkbt--p"
                        onClick={(ev) => {
                          ev.stopPropagation()
                          setExpandido((l) => (aberto ? l.filter((x) => x !== i) : [...l, i]))
                        }}
                      >
                        {aberto ? 'Ver menos' : 'Ver mais'}
                      </button>
                    )}
                  </div>
                )
              })}
              {env.revisada && <p className="rd-mini rd-suave">Comentários revisados por {ATIVIDADE.professor.nome}.</p>}
            </motion.div>
          )}
        </aside>
      </div>
      <Rodape>
        <BotaoVoltar onClick={sair} />
      </Rodape>
      <PainelMateriais aberto={materiais} onFechar={() => setMateriais(false)} />
      <PainelOrientacoes aberto={orientacoes} onFechar={() => setOrientacoes(false)} />
    </div>
  )
}

