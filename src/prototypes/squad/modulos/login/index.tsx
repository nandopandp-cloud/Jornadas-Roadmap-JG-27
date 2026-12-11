// Módulo Login · Squad (Figma hw8ercg1OS1iSVWijxmbIl).
// Fluxo principal: e-mail e senha (arte final). "Entrar de outro jeito" abre o Login Simplificado
// (QR Code da carteirinha com câmera simulada e código de 6 ícones).
// Atalhos: #/p/squad?screen=login.<id> (ver TELAS).
import { useEffect } from 'react'
import { useSquad } from '../../nucleo/estado'
import './login.css'
import { TelaEmail, type PresetEmail } from './telas-email'
import { TelaAcessoPausado, TelaBoasVindas, TelaCodigo, TelaEntrando, TelaEscolha, TelaLeitor, TelaPausa, TelaQrCamera, TelaQrProblema, TelaSemConexao } from './telas-simples'

export const TELAS: { id: string; rot: string }[] = [
  { id: 'email', rot: 'E-mail e senha · campos vazios (Entrar desabilitado)' },
  { id: 'preenchido', rot: 'E-mail e senha · preenchidos' },
  { id: 'foco', rot: 'E-mail e senha · foco no campo' },
  { id: 'senha-visivel', rot: 'E-mail e senha · senha visível' },
  { id: 'email-invalido', rot: 'E-mail e senha · formato de e-mail inválido' },
  { id: 'carregando', rot: 'E-mail e senha · carregando' },
  { id: 'dados-incorretos', rot: 'E-mail e senha · dados incorretos' },
  { id: 'bloqueado', rot: 'E-mail e senha · acesso bloqueado (15 min)' },
  { id: 'sem-conexao', rot: 'E-mail e senha · sem conexão' },
  { id: 'erro-servidor', rot: 'E-mail e senha · erro no servidor' },
  { id: 'sessao-expirada', rot: 'E-mail e senha · sessão expirada' },
  { id: 'saiu', rot: 'E-mail e senha · depois de sair (até logo)' },
  { id: 'esqueci-senha', rot: 'Esqueci minha senha · conversa' },
  { id: 'esqueci-senha-sim', rot: 'Esqueci minha senha · caminho "Sim"' },
  { id: 'esqueci-senha-nao', rot: 'Esqueci minha senha · caminho "Não"' },
  { id: 'ajuda', rot: 'Precisa de ajuda?' },
  { id: 'escolha', rot: 'Simplificado · escolha do método' },
  { id: 'qr-camera', rot: 'QR Code · ligar a câmera' },
  { id: 'qr-camera-nao-ligou', rot: 'QR Code · a câmera não ligou' },
  { id: 'qr-leitor', rot: 'QR Code · leitor procurando' },
  { id: 'qr-encontrado', rot: 'QR Code · segure firme' },
  { id: 'qr-lido', rot: 'QR Code · lido' },
  { id: 'qr-nao-reconhecido', rot: 'QR Code · não reconhecido' },
  { id: 'qr-nao-funcionou', rot: 'QR Code · não funcionou' },
  { id: 'codigo', rot: 'Código de ícones · vazio' },
  { id: 'codigo-andamento', rot: 'Código de ícones · em andamento' },
  { id: 'codigo-completo', rot: 'Código de ícones · completo' },
  { id: 'codigo-errado', rot: 'Código de ícones · sequência errada' },
  { id: 'codigo-pausa', rot: 'Código de ícones · pausa (contagem)' },
  { id: 'codigo-pausa-fim', rot: 'Código de ícones · pausa encerrada' },
  { id: 'simples-email', rot: 'Simplificado · e-mail e senha' },
  { id: 'entrando', rot: 'Validação · entrando' },
  { id: 'boas-vindas', rot: 'Validação · Oi, explorador! (3, 2, 1)' },
  { id: 'acesso-pausado', rot: 'Validação · acesso pausado' },
  { id: 'simples-sem-conexao', rot: 'Validação · sem conexão' },
  { id: 'simples-erro-servidor', rot: 'Validação · algo deu errado' },
]

const PRESETS_EMAIL = new Set<string>([
  'preenchido',
  'foco',
  'senha-visivel',
  'email-invalido',
  'carregando',
  'dados-incorretos',
  'bloqueado',
  'sem-conexao',
  'erro-servidor',
  'sessao-expirada',
  'saiu',
  'esqueci-senha',
  'esqueci-senha-sim',
  'esqueci-senha-nao',
  'ajuda',
])

export default function Modulo() {
  const { rota, c, set } = useSquad()
  const t = rota.tela
  const p = rota.p ?? {}

  // quem está na tela de login não está logado (ex.: saiu pela sidebar)
  useEffect(() => {
    if (c.logado)
      set((x) => {
        x.logado = false
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const via = (p.via as 'qr' | 'codigo' | 'email' | undefined) ?? (t === 'entrando' ? 'qr' : undefined)
  const chave = `${t ?? ''}:${JSON.stringify(p)}`

  const tela = (() => {
    switch (t) {
      case 'escolha':
        return <TelaEscolha />
      case 'qr-camera':
        return <TelaQrCamera />
      case 'qr-camera-nao-ligou':
        return <TelaQrProblema tipo="camera" />
      case 'qr-nao-funcionou':
        return <TelaQrProblema tipo="qr" />
      case 'qr-leitor':
        return <TelaLeitor />
      case 'qr-encontrado':
        return <TelaLeitor inicial="encontrado" />
      case 'qr-lido':
        return <TelaLeitor inicial="lido" />
      case 'qr-nao-reconhecido':
        return <TelaLeitor inicial="nao-reconhecido" />
      case 'codigo':
        return <TelaCodigo />
      case 'codigo-andamento':
        return <TelaCodigo preset="andamento" />
      case 'codigo-completo':
        return <TelaCodigo preset="completo" />
      case 'codigo-errado':
        return <TelaCodigo preset="errado" />
      case 'codigo-pausa':
        return <TelaPausa />
      case 'codigo-pausa-fim':
        return <TelaPausa fim />
      case 'simples-email':
        return <TelaEmail simples />
      case 'entrando':
        return <TelaEntrando via={via} />
      case 'boas-vindas':
        return <TelaBoasVindas />
      case 'acesso-pausado':
        return <TelaAcessoPausado />
      case 'simples-sem-conexao':
        return <TelaSemConexao via={via} />
      case 'simples-erro-servidor':
        return <TelaSemConexao via={via} erro />
      default: {
        const preset: PresetEmail = t && PRESETS_EMAIL.has(t) ? (t as PresetEmail) : p.saiu ? 'saiu' : 'vazio'
        return <TelaEmail preset={preset} />
      }
    }
  })()

  return <div key={chave}>{tela}</div>
}
