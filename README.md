# Jornada: Flashcards (GenieX · Estudante)

Funcionalidade de **Flashcards** da plataforma GenieX, para estudantes do Ensino Médio revisarem conteúdos com cards de pergunta e resposta. Faz parte do Roadmap 2027 da Jovens Gênios.

Esta branch trata só desta jornada. A visão geral da plataforma e das demais jornadas está no README da branch `main`.

- **Navegável:** https://jornadas-roadmap-jg-27.vercel.app/#/p/flashcards
- **Na plataforma:** https://jornadas-roadmap-jg-27.vercel.app/#/jornada/flashcards
- **Figma:** https://www.figma.com/design/RzH0ASBuIJdc5pkTI77Z7H
- **Código:** `src/prototypes/flashcards/`
- **Telas de referência:** `public/flashcards/`
- **Artes:** `public/flash/`
- **Áudio:** não usa (sem narração nem ElevenLabs).

## O que dá para fazer

- **Entrada:** na Página inicial, o item **Flashcards** do menu (com o selo "Novo") abre a apresentação da funcionalidade e "Meus acessos".
- **Criar flashcards:**
  1. Escolher até **5 disciplinas**, com busca e filtro por área do conhecimento.
  2. Escolher os **tópicos** de cada disciplina, numa etapa por disciplina.
  3. Acompanhar a geração com progresso animado.
  4. Os grupos novos aparecem no topo de "Meus grupos".
- **Estudar:**
  - tocar no card para **virar em 3D** e ver a resposta;
  - responder com **Não sei**, **Revisar depois** ou **Eu sei**;
  - consultar a lista "Cards do grupo", com filtro e status;
  - favoritar cards e o grupo;
  - abas Resumo e Desempenho;
  - atalhos de teclado: espaço, ← →, 1, 2 e 3.
- **Sessão concluída:** anel de progresso, acertos, cards para revisar e erros, desempenho por tópico e a lista "Revisar depois".
- **Favoritos:** filtros, busca, ordenação e card que vira para mostrar a resposta.
- **Histórico:** sessões de estudo com a taxa de acertos.

## Atalhos de fluxo

Use `#/p/flashcards?screen=<fluxo>` para abrir direto numa tela:

| Fluxo | Tela |
| --- | --- |
| `inicio` | Página inicial (padrão) |
| `landing` | Entrada Flashcards |
| `disciplinas` | Escolher disciplinas |
| `topicos` | Escolher tópicos |
| `gerando` | Gerando flashcards |
| `grupos` | Meus grupos |
| `estudo` | Estudar grupo |
| `resposta` | Resposta revelada |
| `concluida` | Sessão concluída |
| `favoritos` | Favoritos |
| `historico` | Histórico |

Os atalhos a partir de "Meus grupos" abrem com o cenário das referências: Literatura com 8 de 24 cards respondidos, História, Matemática e 12 favoritos.

## Figma (30/11/2026)

O Figma foi feito **a partir do navegável**: mesmas telas, textos, dados e estados. Usa o Style Guide GenieX (fonte Geist, coleção "3. Modes", Button, Badge, Checkbox, Toast, Top Bar e Sidebar), os ícones Untitled UI e a logo oficial `geniex-light.svg`.

| Página | Conteúdo |
| --- | --- |
| `00 · Cover` | Capa da jornada |
| `Page 1` | Página do usuário (não mexer) |
| `02 · Assets` | 15 artes do navegável em PNG, ampliadas 4× com Real-ESRGAN x4plus |
| `04 · Compostos` | Logo oficial (Completa e Ícone), Sidebar Flashcards (Expandida e Recolhida × ativo), Barra superior (Celular) e "Componentes da jornada" |
| `05 · Desktop` | 21 telas em 7 seções (1440) |
| `06 · Tablet` | 21 telas (768, sidebar recolhida) |
| `07 · Celular` | 21 telas (375, barra superior) |
| `08 · Sobrepostos` | 8 sobrepostos (O1–O8), 23 quadros com véu |
| `09 · Protótipo` | 4 fluxos × Desktop e Celular: 8 inícios, 56 ligações |
| `10 · Handoff` | Seção 0 (decisões, fora da entrega, pendências, dados de exemplo), 7 seções de telas e Engenharia |

**Seções das telas:**

| Seção | Telas |
| --- | --- |
| 1 · Entrada | 1.1 Página inicial, 1.2 Flashcards · apresentação |
| 2 · Criar flashcards | 2.1 Disciplinas · nenhuma selecionada, 2.2 Disciplinas · 2 selecionadas, 2.3 Disciplinas · busca sem resultado, 2.4 Tópicos · Literatura (etapa 1), 2.5 Tópicos · História (etapa 2), 2.6 Gerando flashcards |
| 3 · Meus grupos | 3.1 Meus grupos, 3.2 Novos grupos prontos, 3.3 Vazio |
| 4 · Estudar grupo | 4.1 Pergunta, 4.2 Resposta revelada, 4.3 Retorno "Eu sei", 4.4 Aba Resumo, 4.5 Aba Desempenho |
| 5 · Sessão concluída | 5.1 |
| 6 · Favoritos | 6.1 Favoritos, 6.2 Resposta virada, 6.3 Busca sem resultado |
| 7 · Histórico | 7.1 |

**Sobrepostos:**

| Código | Sobreposto |
| --- | --- |
| O1 | Interromper a geração (modal; no celular, folha inferior) |
| O2 | Menu do grupo |
| O3 | Menu do card |
| O4 | Toast de flashcards criados |
| O5 | Toast de limite de 5 disciplinas |
| O6 | Toast de card salvo nos favoritos |
| O7 | Filtro de cursos aberto |
| O8 | Menu lateral aberto (só Tablet e Celular) |

**Componentes da jornada (página 04):** 8 conjuntos, com as cópias das páginas 05–08 trocadas por instâncias.

| Componente | Variantes |
| --- | --- |
| Card de grupo | Novo |
| Card de favorito | Mini, Padrão e Resposta |
| Item da lista de cards | 6 status |
| Botão de resposta | Não sei, Revisar depois e Eu sei |
| Card de disciplina | Selecionada |
| Linha de tópico | Marcado |
| Aba | Ativa |
| Indicador | Horizontal e Vertical |

**Cores:** os tons de apoio do navegável (lavandas, trilhos, verde, âmbar e vermelho) estão na coleção local "Flashcards · Cores de apoio", com 47 variáveis. A auditoria não encontrou cor sem variável fora dos fundos de section e dos véus.

**Fluxos do protótipo:**

1. Criar flashcards: Página inicial → … → Gerando (avança sozinho em 2,5 s) → Novos grupos prontos → Estudar.
2. Estudar um grupo: Meus grupos → pergunta → resposta → retorno → Sessão concluída, mais as abas Resumo e Desempenho.
3. Favoritos e histórico.
4. Primeiro grupo (vazio → Disciplinas).

**Kit no arquivo** (sharedPluginData, namespace `flash`):
- **Núcleo:** `kit` e `carregar`.
- **Módulos:** `dados`, `comum`, `telasA`, `telasB`, `telasC`, `telasD`, `telasE`, `sob`, `compos-mod` e `cores`.
- **JSON:** `icones`, `img`, `dims`, `sidebar`, `logo`, `compos`, `fluxos` e `handoff`.
- **Construtores:** `fluxo-cons` e `handoff-cons`.

Cada seção remonta com `K.montar(fmt, '<seção>', K.SEC<n>)`. Depois de remontar, rode `K.componentizar(página)` e `K.ligarCores(página)`.

## Decisões

- **Sem tela piloto:** o layout já estava validado no navegável (pedido do produto em 30/11/2026).
- **Menu lateral igual ao do navegável:** Página Inicial, Ranking, Aprenda › Estudar, Cronograma, Flashcards (selo "Novo" até o 1º acesso) e Genie Bot. Montado sobre a Sidebar da lib, com a logo oficial.
- **Tablet com sidebar recolhida**, no padrão GenieX. O navegável usa barra superior nessa largura.
- **Filosofia usa o ícone de lâmpada:** a Untitled UI não tem ícone de cérebro.

## PRD e requisitos por tela

O texto original está em [`PRD.md`](PRD.md) (PRD — Flashcards, Geniex, status "Em definição"). O handoff (página 10) traz em cada seção a nota "PRD · requisitos nesta tela" e as regras de comportamento detalhadas.

| Seção do Figma | Requisitos e regras do PRD |
| --- | --- |
| 1 · Entrada | RF01, RF02, RF03, RN08 |
| 2 · Criar flashcards | RF04–RF09, RF11, RF12, RN01, RN02, RN09, item 9.1 |
| 3 · Meus grupos | RF09, RF13, RN04, RN10, item 9.2, Q&A 14 |
| 4 · Estudar grupo | RF10, RF14–RF21, RN05, RN07, item 9.3 |
| 5 · Sessão concluída | RF22, jornada (passo 12), RN07 |
| 6 · Favoritos | RF03, RF21, RF23–RF27, RN05, item 9.4, Q&A 10, 12 e 13 |
| 7 · Histórico | Não previsto no PRD (depende de Q&A 14 e 15) |
| 8 · Engenharia | RN03–RN06, RN09, RN10, RN12; indicadores (seção 12); critérios de aceite (seção 15) |

### Divergências entre o PRD e o Figma/navegável (a decidir)

- **Autoavaliação:** o PRD prevê só **"Rever"** e **"Entendi"**, e só depois de revelar a resposta (RF19, RN07). O Figma e o navegável têm três opções ("Não sei", "Revisar depois" e "Eu sei"), visíveis já na pergunta.
  - Se valer o PRD, mudam os botões, a lista de cards, a Sessão concluída, o Desempenho e o Histórico (some "Erros").
- **Rótulo da ação de revelar:** o PRD pede "Mostrar resposta" (RF16); a tela usa "Toque para virar".
- **Áudio:** o PRD pede reprodução em áudio do texto do card quando houver suporte (RF15). Ainda não foi desenhada.
- **Estados que faltam desenhar:**
  - falha total e falha parcial da geração, com nova tentativa (RF12, Q&A 16);
  - favoritos vazios, sem nenhum card salvo (item 9.4);
  - card cujo conteúdo de origem ficou indisponível (RN11);
  - grupo sem cards gerados.
- **Extensões do navegável que não estão no PRD:** tópicos por disciplina, abas Resumo e Desempenho, Histórico, favoritar, excluir e reiniciar grupo.
  - O Desempenho por tópico pode esbarrar em "estatísticas avançadas de domínio por assunto", que está fora de escopo.

## Pendências do PRD (seção 17)

- **Quantidade de cards por grupo** (Q&A 06): o protótipo usa de 18 a 30.
- **Fontes de conteúdo usadas na geração** (Q&A 21) e **critérios de qualidade das respostas** (Q&A 22).
- **Histórico dos grupos** (Q&A 14) e **progresso salvo** (Q&A 15): o protótipo assume que sim.
- **Edição dos cards** (Q&A 07): fora do escopo mínimo.
- **Falhas parciais, conteúdos indisponíveis e conclusão em cursos e trilhas (Fase 2).**

## Estrutura

```
src/prototypes/flashcards/
  index.tsx        # shell GenieX (menu lateral, topo, transições)
  store.tsx        # estado (grupos, progresso, favoritos, seleção, histórico)
  data.tsx         # banco de conteúdo: 12 disciplinas, 6 tópicos cada, perguntas e respostas
  components/      # ui, cards de grupo e favoritos, resultado (anel, legenda, desempenho)
  screens/         # Inicial, Landing, Disciplinas, Topicos, Gerando, Home, Estudo, Concluida
  flash.css
```

O estado fica em memória: recarregar a página reinicia o protótipo.

## Rodando

```bash
npm install
npm run dev      # http://localhost:5173 → abra #/p/flashcards
npm run build    # gera dist/
```
