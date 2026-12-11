// Perfil do explorador: página principal (com vitrine de medalhas) e editor de avatar.
import { useEffect } from 'react'
import { useSquad } from '../../nucleo/estado'
import { EditorAvatar, type CfgEditor } from './telas-avatar'
import { PaginaPerfil, type CfgPerfil } from './telas-perfil'
import '../conquistas/conquistas.css'
import './perfil.css'

type Estado = { rot: string; perfil?: CfgPerfil; editor?: CfgEditor; olimpiada?: boolean }

const CAMUFLADO = { aparencia: 'camuflado' }

/** atalhos: cada estado do Figma abre direto (#/p/squad?screen=perfil.<id>) */
const ESTADOS: Record<string, Estado> = {
  principal: { rot: 'Perfil principal', perfil: {} },
  'banner-liga': { rot: 'Perfil com banner da Liga (opção A)', perfil: { banner: true } },
  'video-liga': { rot: 'Vídeo do recado da Liga', perfil: { banner: true, video: true } },
  'novos-itens': { rot: 'Modal Novos itens', perfil: { novos: true } },
  vitrine: { rot: 'Vitrine de medalhas · nenhuma escolhida', perfil: { vitrine: { rascunho: [] } } },
  'vitrine-1': { rot: 'Vitrine · 1 de 2', perfil: { vitrine: { rascunho: ['academia-espacial'], detalhe: 'academia-espacial' } } },
  'vitrine-cheia': { rot: 'Vitrine · perfil cheio (aviso)', perfil: { vitrine: { rascunho: ['academia-espacial', 'rota-dos-planetas'], detalhe: 'hora-do-duelo', aviso: true } } },
  'vitrine-bloqueada': { rot: 'Vitrine · medalha bloqueada', perfil: { vitrine: { rascunho: ['academia-espacial', 'rota-dos-planetas'], detalhe: 'campeao-da-galaxia' } } },
  'vitrine-vazia': { rot: 'Vitrine · sem medalhas conquistadas', perfil: { vitrine: { rascunho: [], semMedalhas: true } } },
  'vitrine-sucesso': { rot: 'Perfil com medalhas salvas (toast)', perfil: { sucesso: ['academia-espacial', 'rota-dos-planetas'] } },
  senha: { rot: 'Alterar senha', perfil: { senha: true } },
  sair: { rot: 'Sair da plataforma', perfil: { sair: true } },

  avatar: { rot: 'Editor de avatar · Personagem', editor: {} },
  'avatar-comum': { rot: 'Editor · Personagem filtro Comum', editor: { raridade: 'comum' } },
  'avatar-lendario': { rot: 'Editor · Personagem filtro Lendário', editor: { raridade: 'lendario' } },
  'avatar-aparencia': { rot: 'Editor · Aparência', editor: { aba: 'aparencia' } },
  'avatar-aparencia-vazio': { rot: 'Editor · Aparência sem itens da raridade', editor: { aba: 'aparencia', raridade: 'raro' } },
  'avatar-pets': { rot: 'Editor · Pets', editor: { aba: 'pets' } },
  'avatar-efeitos': { rot: 'Editor · Efeitos', editor: { aba: 'efeitos' } },
  'avatar-efeitos-nenhum': { rot: 'Editor · Efeito "Nenhum" (não salvo)', editor: { aba: 'efeitos', rascunho: { efeitos: 'nenhum-efeito' } } },
  'avatar-fundo': { rot: 'Editor · Fundo', editor: { aba: 'fundo' } },
  'avatar-nao-salvo': { rot: 'Editor · mudanças não salvas', editor: { aba: 'aparencia', rascunho: CAMUFLADO } },
  'avatar-bloqueado': { rot: 'Editor · aviso de item bloqueado', editor: { raridade: 'lendario', bloqueado: 'ferias' } },
  'avatar-bloqueado-loja': { rot: 'Editor · item da Lojinha bloqueado', editor: { bloqueado: 'loja-traje-galactico' } },
  'avatar-sair': { rot: 'Editor · quer sair sem salvar?', editor: { aba: 'aparencia', rascunho: CAMUFLADO, sair: true } },
  'avatar-salvo': { rot: 'Editor · avatar salvo (toast)', editor: { aba: 'aparencia', rascunho: CAMUFLADO, salvar: true } },
  'avatar-erro': { rot: 'Editor · erro ao salvar (toast)', editor: { aba: 'aparencia', rascunho: CAMUFLADO, falhar: true } },
  'avatar-olimpiada': { rot: 'Editor · Armadura Olímpica nova (pós-Olimpíadas)', editor: { raridade: 'especial' }, olimpiada: true },
}

export const TELAS: { id: string; rot: string }[] = Object.entries(ESTADOS).map(([id, e]) => ({ id, rot: e.rot }))

export default function Perfil() {
  const { rota, set } = useSquad()
  const est = ESTADOS[rota.tela ?? 'principal'] ?? ESTADOS.principal

  // atalho pós-Olimpíadas: o evento terminou e entregou a Armadura Olímpica
  useEffect(() => {
    if (est.olimpiada)
      set((x) => {
        x.olimpiadas.encerrou = true
        x.olimpiadas.novo = true
      })
  }, [est.olimpiada, set])

  // "avatar-erro" precisa de um clique em SALVAR para mostrar o toast: dispara sozinho
  useEffect(() => {
    if (rota.tela !== 'avatar-erro') return
    const t = window.setTimeout(() => (document.querySelector('.pe-ed__salvar') as HTMLButtonElement | null)?.click(), 300)
    return () => window.clearTimeout(t)
  }, [rota.tela])

  if (est.editor) return <EditorAvatar key={rota.tela} cfg={est.editor} />
  return <PaginaPerfil key={rota.tela ?? 'principal'} cfg={est.perfil ?? {}} />
}
