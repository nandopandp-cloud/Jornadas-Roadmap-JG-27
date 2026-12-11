// Perfil do explorador: página principal (com vitrine de medalhas) e editor de avatar.
import { useEffect } from 'react'
import { useSquad } from '../../nucleo/estado'
import type { Nacao } from './dados'
import { EditorAvatar, type CfgEditor } from './telas-avatar'
import { PaginaPerfil, type CfgPerfil } from './telas-perfil'
import '../conquistas/conquistas.css'
import './perfil.css'

type Estado = { rot: string; perfil?: CfgPerfil; editor?: CfgEditor; olimpiada?: boolean; nacao?: Nacao }

const CAMUFLADO = { personagem: 'natuur-armadura-camuflado' }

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
  'avatar-raro': { rot: 'Editor · Personagem filtro Raro', editor: { raridade: 'raro' } },
  'avatar-lendario': { rot: 'Editor · Personagem filtro Lendário', editor: { raridade: 'lendario' } },
  'avatar-especiais': { rot: 'Editor · Personagem filtro Especiais', editor: { raridade: 'especial' } },
  // a aba Aparência saiu na versão nova do Figma: os visuais (Explorador, Caçador, Camuflado…) agora são personagens
  'avatar-aparencia': { rot: 'Editor · Personagem (antiga aba Aparência)', editor: {} },
  'avatar-aparencia-vazio': { rot: 'Editor · raridade sem itens (Pets › Especiais)', editor: { aba: 'pets', raridade: 'especial' } },
  'avatar-pets': { rot: 'Editor · Pets', editor: { aba: 'pets' } },
  'avatar-efeitos': { rot: 'Editor · Efeitos', editor: { aba: 'efeitos' } },
  'avatar-efeito-troca': { rot: 'Editor · troca de efeito (micro animação de entrada)', editor: { aba: 'efeitos' } },
  'avatar-efeito-polem': { rot: 'Editor · efeito Pólem equipado (loop)', editor: { aba: 'efeitos', rascunho: { efeitos: 'polem' } } },
  'avatar-efeitos-nenhum': { rot: 'Editor · Efeito "Nenhum" (não salvo)', editor: { aba: 'efeitos', rascunho: { efeitos: 'nenhum-efeito' } } },
  'avatar-fundo': { rot: 'Editor · Fundo', editor: { aba: 'fundo' } },
  'avatar-nao-salvo': { rot: 'Editor · mudanças não salvas', editor: { rascunho: CAMUFLADO } },
  'avatar-bloqueado': { rot: 'Editor · aviso de item bloqueado (Fantasia Magia)', editor: { raridade: 'especial', bloqueado: 'natuur-fantasia-magia' } },
  'avatar-bloqueado-loja': { rot: 'Editor · item da Lojinha bloqueado', editor: { bloqueado: 'loja-traje-galactico' } },
  'avatar-sair': { rot: 'Editor · quer sair sem salvar?', editor: { rascunho: CAMUFLADO, sair: true } },
  'avatar-salvo': { rot: 'Editor · avatar salvo (toast)', editor: { rascunho: CAMUFLADO, salvar: true } },
  'avatar-erro': { rot: 'Editor · erro ao salvar (toast)', editor: { rascunho: CAMUFLADO, falhar: true } },
  // nação do explorador: o editor só mostra os itens dela (trocam c.usuario.nacao e o avatar ao abrir)
  'avatar-natuur': { rot: 'Editor · explorador da Natuur', editor: {}, nacao: 'natuur' },
  'avatar-astra': { rot: 'Editor · explorador da Astra', editor: {}, nacao: 'astra' },
  'avatar-yugen': { rot: 'Editor · explorador da Yugen', editor: {}, nacao: 'yugen' },
  'avatar-astra-fundo': { rot: 'Editor · Astra › Fundo', editor: { aba: 'fundo' }, nacao: 'astra' },
  'avatar-astra-pets': { rot: 'Editor · Astra › Yunaras', editor: { aba: 'pets' }, nacao: 'astra' },
  'avatar-astra-efeitos': { rot: 'Editor · Astra › Efeitos', editor: { aba: 'efeitos' }, nacao: 'astra' },
  'avatar-yugen-pets': { rot: 'Editor · Yugen › Yunaras', editor: { aba: 'pets' }, nacao: 'yugen' },
  'avatar-yugen-efeitos': { rot: 'Editor · Yugen › Efeitos', editor: { aba: 'efeitos' }, nacao: 'yugen' },
  'avatar-yugen-fundo': { rot: 'Editor · Yugen › Fundo', editor: { aba: 'fundo' }, nacao: 'yugen' },
  'principal-astra': { rot: 'Perfil principal · Astra', perfil: {}, nacao: 'astra' },
  'principal-yugen': { rot: 'Perfil principal · Yugen', perfil: {}, nacao: 'yugen' },
  'avatar-olimpiada': { rot: 'Editor · Armadura Olímpica nova (pós-Olimpíadas)', editor: { raridade: 'especial' }, olimpiada: true },
}

export const TELAS: { id: string; rot: string }[] = Object.entries(ESTADOS).map(([id, e]) => ({ id, rot: e.rot }))

export default function Perfil() {
  const { rota, set, c } = useSquad()
  const est = ESTADOS[rota.tela ?? 'principal'] ?? ESTADOS.principal

  // atalho pós-Olimpíadas: o evento terminou e entregou a Armadura Olímpica
  useEffect(() => {
    if (est.olimpiada)
      set((x) => {
        x.olimpiadas.encerrou = true
        x.olimpiadas.novo = true
      })
  }, [est.olimpiada, set])

  // "avatar-efeito-troca": seleciona o Pólem sozinho para mostrar a animação de entrada do efeito
  useEffect(() => {
    if (rota.tela !== 'avatar-efeito-troca') return
    const t = window.setTimeout(() => (document.querySelector('.pe-item[aria-label^="Pólem"]') as HTMLButtonElement | null)?.click(), 900)
    return () => window.clearTimeout(t)
  }, [rota.tela])

  // atalhos por nação: trocam a nação e o avatar padrão dela
  useEffect(() => {
    const n = est.nacao
    if (!n) return
    set((x) => {
      if (x.usuario.nacao === n) return
      x.usuario.nacao = n
      x.usuario.avatar = n === 'natuur' ? 'comum/avatar-explorador-padrao' : `comum/explorador-${n}`
    })
  }, [est.nacao, set])

  // "avatar-erro" precisa de um clique em SALVAR para mostrar o toast: dispara sozinho
  useEffect(() => {
    if (rota.tela !== 'avatar-erro') return
    const t = window.setTimeout(() => (document.querySelector('.pe-ed__salvar') as HTMLButtonElement | null)?.click(), 300)
    return () => window.clearTimeout(t)
  }, [rota.tela])

  // a chave inclui a nação: trocar de nação remonta o editor com o catálogo dela
  if (est.editor) return <EditorAvatar key={`${rota.tela}-${c.usuario.nacao}`} cfg={est.editor} />
  return <PaginaPerfil key={`${rota.tela ?? 'principal'}-${c.usuario.nacao}`} cfg={est.perfil ?? {}} />
}
