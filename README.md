# Jornada: Novos Relatórios (Educadores)

Protótipo da **Plataforma Educadores** que junta os relatórios da Educadores e os BIs externos por cliente numa experiência só. Faz parte do Roadmap 2027 da Jovens Gênios. Esta branch trata só desta jornada; a visão geral da plataforma e das demais jornadas está no README da branch `main`.

> **Figma completo (30/11/2026).** Desktop, Tablet e Celular, sobrepostos nas 3 larguras, componentes da jornada, protótipo (6 fluxos × Desktop/Celular) e handoff. O navegável está na plataforma e funciona nas 3 larguras.

- **Na plataforma:** https://jornadas-roadmap-jg-27.vercel.app/#/jornada/novos-relatorios
- **Figma:** https://www.figma.com/design/A5hHDrpWbICZ1JfKpUiS2k/Novos-Relat%C3%B3rios
- **PRD:** [PRD.md](PRD.md) (cópia de 26/11/2026) · documento vivo em https://claude.ai/artifact/YK2QFjJVHLy9BaXHc3o7oE
- **Navegável:** https://jornadas-roadmap-jg-27.vercel.app/#/p/novos-relatorios (detalhes na seção "Navegável Desktop")
- **Código:** `src/prototypes/novos-relatorios/`

## A ideia em uma frase

Uma fonte única de dados, as mesmas regras de cálculo e o mesmo acesso para todos. O menu Relatórios tem **Institucionais**, **Atividades** e **Meus painéis**. Todo relatório abre com "todos" do acesso do perfil, tem as abas **Visão geral**, **Engajamento** e **Aprendizagem** (com o Glossário ao lado), e cada pessoa monta **os próprios painéis** com blocos de um catálogo único, como um lego.

## Estrutura atual (27/11/2026)

**Menu Relatórios:** Institucionais · Atividades · Meus painéis.

**Como se abre um relatório:**
1. Escolhe-se o tipo de relatório ou de atividade.
2. Escolhe-se o recorte: Escola → Turma → Professor ou Estudante, ou a atividade específica.
3. O relatório abre com as abas **Visão geral · Engajamento · Aprendizagem**, com o link **Glossário** ao lado.

**Exceções de abas, iguais às da Educadores:**
- **Projeto:** ganha também a aba "Projetos enviados".
- **Liga das Estrelas:** só Visão geral e Engajamento.
- **Olimpíadas:** só a Visão geral, com rankings.

**Indicadores:** só os reais, unificando Educadores e BI ([CATALOGO-INDICADORES.md](CATALOGO-INDICADORES.md)). Os valores são fictícios.

**Hierarquia institucional:**
- **Rede:** todas as escolas.
- **Escola:** uma ou todas.
- **Turma:** uma ou todas.
- **Professores e Estudantes:** filtro Escola → Turma → pessoa.

**Sem unidade regional:** no BI ela equivale à rede.

**Seções da página 05 · Desktop**

| Seção | Telas |
| --- | --- |
| 0 | Estrutura e permissões |
| 1 | Escolha do relatório institucional, uma tela por perfil |
| 2 | Rede (gestora) |
| 3 | Escola (coordenadora) |
| 4 | Turma (professor) |
| 5 | Professores (coordenadora) |
| 6 | Estudante (professor) |
| 7 | Alfabetização (gestora) |
| 8 | Escolha da atividade, uma tela por perfil |
| 9 | Tarefa (gestora) |
| 10 | Prova Genial (professor) |
| 11 | Desafio (coordenadora) |
| 12 | Sala de Aula Invertida (professor) |
| 13 | Projeto (coordenadora) |
| 14 | Raio-X (gestora) |
| 15 | Campeonato (coordenadora) |
| 16 | Redação (coordenadora) |
| 17 | Olimpíadas (gestora) |
| 18 | Liga das Estrelas (gestora) |
| 19 | Meus painéis |
| 20 | Migração dos BIs |
| 21 | Sobrepostos O1 a O14 |

São 60 telas e 14 sobrepostos, com o protótipo ligado. Os pontos de partida são 1.1 (gestora), 1.2 (coordenadora), 1.3 (professor) e 19.1 (Meus painéis).

**Rubricas (decidido em 27/11):** valem as da Educadores: Insuficiente, Básico, Proficiente e Avançado (mais "Não avaliado" quando faltam respostas).

## Navegável Desktop (27/11/2026)

Para validar a experiência antes de Tablet e Celular. Está na plataforma (main, commit 6c03730) com a etapa "Navegável Desktop para validação" em andamento.

- **Dados:** os mesmos das telas do Figma, portados dos módulos do kit `nrel` para `data.ts`.
- **Perfis:** troca pelo rodapé da sidebar ("Ver como"): Mariana (gestora), Carla (coordenadora) e Rafael (professor). As permissões valem de verdade: a escolha de relatórios, o seletor de tipo e os links seguem o acesso de cada perfil.
- **O que funciona:**
  - abas, Glossário, "Ver por" (Engajamento ou Tópicos; nas Olimpíadas, Nações, Escolas, Turma e Ano escolar);
  - busca e ordenação nas tabelas;
  - seletores de tipo, atividade, recorte (Escola, Turma, Professor, Estudante) e período;
  - Filtros, Compartilhar, Exportar e Salvar como painel;
  - menu ⋯ dos blocos;
  - Meus painéis: abrir, editar (reordenar, tirar e adicionar blocos do catálogo), criar um painel novo e excluir.
- **Links entre relatórios:** só os recortes que têm dados abrem outro relatório: EM Jardim das Flores, Turma 701, Rafael Souza, Alice Moreira e as atividades do histórico. Os demais mostram um aviso de "fora da amostra".
- **Mudanças em relação ao Figma:**
  - "Unidade Sul" saiu do recorte dos painéis;
  - "Comparativo por unidade regional" saiu do Salvar como painel;
  - "Aba atual (Resumo)" virou o nome da aba atual.
  - Esses textos antigos ainda estão no Figma e são ajustados junto com Tablet e Celular.
- **Seleção de atividades (27/11, só no navegável, em validação):**
  - dois passos: "Tipo de atividade" e, em seguida, "Atividade", só com as atividades daquele tipo. Um tipo sem atividades no acesso do perfil aparece desabilitado (Redação para o professor);
  - **o relatório de atividade é sempre de UMA atividade:** não existe "Todas as tarefas" nem "Todas as propostas". Tarefa virou "Razão e proporção" (Turma 801) e Redação virou "Carta ao prefeito" (Turmas 901 e 902), com indicadores de atividade única;
  - **listas longas** (por exemplo, 1.284 tarefas na rede): busca sempre visível por nome, turma ou professor, filtro de status (Todas, Em progresso, Finalizadas), agrupamento por mês com as mais recentes primeiro, contador "Mostrando 15 de 1.284" e "Carregar mais" de 15 em 15;
  - na tela de escolha, os cartões de tipo ("Escolher atividade") escolhem o tipo e abrem a lista de atividades;
  - em cada tipo, só a primeira atividade da lista tem dados; as outras mostram o aviso "fora da amostra".
  - Se aprovado, ajustar no Figma a tela 8, o sobreposto O2 e as telas 9 e 16 (Tarefa e Redação agregadas).
- **Barra de filtros compacta (27/11, aprovada pelo usuário):**
  - sempre em uma linha (52 px), com rótulo, valor e setinha em cada item; cada item abre o seu seletor;
  - não há versão expandida nem botão de expandir ou recolher.
- **Relatório abre com "todos" (27/11, pedido do usuário):** ao escolher Escola, Turma, Professores ou Estudante, a primeira tela é a visão de todos do acesso; o individual vem do filtro.
  - Gestora: Escola → `escola-todas` (18 escolas, números da Rede) · Turma → `turma-todas-rede` (142) · Professores → `prof-todos-rede` (214) · Estudante → `est-todos-rede` (3.860).
  - Coordenadora: Escola → `escola` (a única escola dela) · Turma → `turma-todas` (9) · Professores → `prof-todos` (14) · Estudante → `est-todos-escola` (230).
  - Professor: Turma → `turma-minhas` (3) · Estudante → `est-todos-minhas` (77); escolhendo a Turma 701 → `est-todos` (26).
  - Nos seletores, a 1ª opção é sempre "Todas/Todos" e a opção atual aparece marcada. Regras em `acesso.ts` (`relPadrao`, `relDoEscopo`, `podeAbrir`).
- **Sem "Salvar como painel" (27/11, pedido do usuário):** o botão saiu dos relatórios institucionais e de atividades (fica Compartilhar e Exportar).
- **Catálogo de Meus painéis com todos os indicadores (27/11):** gerado dos próprios relatórios (`CATALOGO_TODOS` em `acesso.ts`): cada indicador, gráfico e tabela que existe em algum relatório, sem repetição, filtrado pelo acesso (gestora 159, coordenadora 141, professor 104). Busca, filtro Institucionais/Atividades, formato (Indicador, Gráfico, Tabela), relatório de origem e grupos Panorama/Engajamento/Aprendizagem; qualquer item adicionado aparece no painel com a amostra do relatório de origem.
- **Figma atualizado (27/11, pedido do usuário):** página 05 · Desktop agora com 90 telas + 14 sobrepostos.
  - Barra de filtros compacta em todas as telas e "Salvar como painel" removido (sobreposto O8 excluído).
  - Seções novas das visões "todos": 3.1, 4.1, 4.2, 4.3, 5.1, 5.2, 6.1, 6.2, 6.3 e 6.4 (3 abas cada); as individuais viraram 3.2, 4.4, 5.3 e 6.5.
  - Tela 8 em dois passos (Atividade travada até escolher o tipo; cartões com "Escolher atividade/proposta"); O2 = seletor de tipo; O15 = lista de atividades com busca, status, meses e "Carregar mais".
  - Tarefa (9) e Redação (16) refeitas como UMA atividade, com os dados do navegável.
  - Meus painéis (19.3 e 19.4): catálogo de indicadores completo (159 no acesso da gestora), com busca, grupos, formato e relatório de origem.
  - Kit: módulos `compacta` (barra compacta) e `todos` (configs das visões "todos", `K.navCfg` converte um relatório do navegável para o kit, `K.navSecaoCfg` monta a seção).
- **Sem tela no Figma:** as visões Turma e Ano escolar das Olimpíadas usam dados coerentes com as outras visões.

| Atalho (`?screen=`) | Tela |
| --- | --- |
| `estrutura` | 0 · Estrutura e permissões |
| `inst-gestora`, `inst-coord`, `inst-prof` | 1 · Escolha do relatório institucional |
| `rede`, `escola`, `turma`, `prof`, `est`, `alf` | 2 a 7 · Relatórios institucionais (com `-eng` e `-apr` para as outras abas) |
| `ativ-gestora`, `ativ-coord`, `ativ-prof` | 8 · Escolha da atividade |
| `tarefa`, `prova`, `desafio`, `sala`, `projeto`, `raiox`, `camp`, `redacao` | 9 a 16 · Atividades (com `-eng` e `-apr`; Projeto também tem `-enviados`) |
| `oli`, `oli-escolas` | 17 · Olimpíadas |
| `liga`, `liga-eng` | 18 · Liga das Estrelas |
| `paineis`, `painel`, `painel-edicao`, `painel-novo`, `painel-compartilhado` | 19 · Meus painéis |
| `migracao` | 20 · Migração dos BIs |
| `escola-todas`, `turma-todas-rede`, `turma-todas`, `turma-minhas`, `prof-todos-rede`, `prof-todos`, `est-todos-rede`, `est-todos-escola`, `est-todos-minhas`, `est-todos` (+ `-eng`, `-apr`) | Visões "todos" (padrão ao escolher o tipo) |
| `o-onde`, `o-atividade`, `o-tipo-atividade`, `o-periodo`, `o-glossario`, `o-filtros`, `o-compartilhar`, `o-exportar`, `o-menu-bloco`, `o-excluir`, `o-perfil`, `o-aviso`, `o-tipo` | 21 · Sobrepostos |

Verificação: `verificar.mjs` com 73 atalhos nas 3 larguras (219/219 ok) e um teste de fluxos clicando de ponta a ponta.

**Código:**
- `src/prototypes/novos-relatorios/data.ts`: dados;
- `src/prototypes/novos-relatorios/pecas.tsx`: KPIs, gráficos, tabela e seletores;
- `src/prototypes/novos-relatorios/index.tsx`: casca, telas e sobrepostos;
- `src/prototypes/novos-relatorios/nrl.css`: estilos;
- a casca vem do `rgx.css`.

## Decisões (26/11/2026)

- **Escopo:** o PRD inteiro no protótipo.
- **Pessoas fictícias:**
  - Mariana Lopes, gestora de rede;
  - Carla Nogueira, coordenadora pedagógica da EM Jardim das Flores;
  - Rafael Souza, professor de Matemática das turmas 701, 702 e 801.
  - A troca de perfil fica no menu do usuário (rodapé da sidebar).
- **Menu Relatórios:** Institucionais, Atividades e Meus painéis. Substitui a ideia inicial de "Visões" com Institucional × Atividades como recorte.
- **Institucionais** (rede, unidade regional, escola, turma, professores, estudante):
  - **Gestora:** vê todos os relatórios.
  - **Coordenadora:** vê tudo da escola dela, com nomes, menos o relatório de rede.
  - **Professor:** vê só as turmas em que leciona e os estudantes delas.
  - Coordenadora e professor não veem dados nem médias da rede ou de outras escolas. As comparações deles são internas: meta, mês anterior, turmas entre si e prova anterior.
- **Atividades** (Tarefa, Prova Genial, Desafio Adaptativo, Aula Invertida, Projetos, Raio-X, Redação, Campeonato, Olimpíadas, Liga das Estrelas):
  - as mesmas telas para os 3 perfis;
  - o seletor "Onde" segue o acesso: rede inteira, a escola ou as turmas do professor;
  - no topo vem primeiro o seletor da atividade (tipo e, quando houver, a atividade específica) e depois o "Onde".
- **3 abas = níveis de detalhe:**
  - **Resumo:** indicadores e destaques;
  - **Acompanhamento:** evolução mês a mês e mapas de calor semanais;
  - **Detalhada:** "Ver por" mais uma tabela completa, com busca, filtro, colunas e exportar.
- **Régua única de proficiência:**
  - Insuficiente: abaixo de 30%;
  - Básico: de 30 a 59%;
  - Proficiente: de 60 a 84%;
  - Avançado: a partir de 85%.
- **Estudante ativo:** pelo menos 1 interação no período. É proposta do PRD e ainda está em validação.
- **Professor:** não reabre prova para quem não fez.
- **Identidade visual:**
  - tokens e componentes da biblioteca **Relatórios de Trilhas de Aprendizagem**: coleções Educadores — Cor, Espaço e Raio, e estilos de texto;
  - Sidebar - Educadores oficial;
  - tabela, gráficos e alerta de delay no padrão de produção.

## Figma (30/11/2026)

| Página | O que tem |
| --- | --- |
| 00 · Cover | Capa da jornada. Para virar miniatura do arquivo: botão direito no frame → "Set as thumbnail" |
| 02 · Assets | Referências da biblioteca e o componente local "Ícone · busca" |
| 04 · Compostos | **Shell da jornada:** Sidebar Novos Relatórios (9 variantes), Sidebar recolhida (Tablet) e Barra superior (Celular), estas duas por perfil. **Componentes da jornada:** Cabeçalho do bloco, Indicador, Título de seção, Cabeçalho da entidade, Busca, Paginação, Item de legenda (Quadrado/Linha), Link · Glossário e Dica · rolagem horizontal |
| 05 · Desktop | 90 telas em 30 seções e 14 sobrepostos (seção 21), com o protótipo ligado (cartões de tipo abrem a visão "todos"; a linha da lista abre o individual) |
| 06 · Tablet | As 89 telas de produto em 768 (a seção 0 é documentação e fica só no Desktop) |
| 07 · Celular | As 89 telas em 390 |
| 08 · Sobrepostos | O1–O15 (sem O8) nas 3 larguras, sobre a tela de contexto com véu (40%; toast e tooltip 24%). No Celular, modais e seletores viram folha inferior e gavetas ocupam a tela |
| 09 · Protótipo | 6 fluxos × Desktop e Celular, 12 pontos de partida, 132 ligações, sem falhas |
| 10 · Handoff | Header + seção 0 (decisões, fora da entrega, pendências, dados de exemplo), 10 seções de telas com notas 🎯 Regra / 🎨 Design e a seção de Engenharia |

**Fluxos do protótipo:**
1. Gestora: rede e todas as escolas.
2. Coordenadora: turmas e professores.
3. Professor: minhas turmas e estudante.
4. Professor: atividade Prova Genial.
5. Gestora: Raio-X, Olimpíadas e Liga.
6. Meus painéis.

**Regras do responsivo** (módulo `resp`, adaptação automática das telas Desktop):
- **Tablet:** sidebar recolhida, indicadores em 2 colunas e blocos empilhados.
- **Celular:** barra superior com menu (a sidebar abre como gaveta), filtros em várias linhas e indicadores em 2 colunas.
- **Gráficos:** ficam mais estreitos sem diminuir o texto.
- **Tabelas largas:** rolam na horizontal, com a dica "Deslize para o lado…".

**Auditoria:**
- só a fonte Geist;
- nenhuma camada fora de section;
- sections a 400 px umas das outras;
- cores sem variável só nas bordas das sections e nas instâncias da biblioteca do handoff.

### Kit no arquivo

Fica em `sharedPluginData('nrel', …)`:
- **Kit:** `kit` (tokens da biblioteca), `carregar`, `organizar` e `tokens`.
- **Mapas:** `sidebar`, `icLocal`, `shellResp` (shells de Tablet e Celular) e `compos` (ids e propriedades dos componentes).
- **Montadores das telas Desktop:** `dados`, `visoes`, `paineis`, `atividades`, `perfis`, `abas`, `gen`, `paineis2`, `v3`, `v4`, `v5a`–`v5f`, `compacta` e `todos`.
- **Larguras e componentes:**
  - `resp`: K.adaptar(tela, 'T'|'C', section), K.sobResp (sobrepostos nas 3 larguras) e K.ajustarLargura;
  - `compos-mod`: K.componentizar(página, tipos), que troca as cópias por instâncias e preserva textos, cores e ligações.
- **Protótipo e handoff:** `fluxo-cons` e `fluxos`; `handoff-cons` e `handoff`. Os dois rodam por partes: `{ parte: [índices] }`.

## Mapeamento inicial (da página 00, removida após o piloto)

- **Produto:** Plataforma Educadores, fonte Geist, larguras Desktop 1440, Tablet 768 e Celular 390.
- **Bibliotecas:**
  - Relatórios de Trilhas de Aprendizagem: tokens e componentes de referência;
  - Redação - Educadores;
  - Global Design System: Header, Infos e Handoff box no handoff;
  - Lucide Icons.
- **Perguntas em aberto (vão para o handoff):**
  - Estudante ativo é "pelo menos 1 interação" (BI) ou "mais de 1" (Educadores)?
  - A régua 30/60/85 vale também para Alfabetização (hoje 65/85)?
  - Interações por estudante: dividir por ativos ou por vinculados?
  - Metas: uma por indicador ou por tipo de atividade? A rede pode mudar?
  - Unidade regional é um papel de acesso próprio ou um vínculo com a unidade?
  - O coordenador é sempre MANAGER?
  - Qual é a janela real de atualização do dbt?
  - Quais 2 redes fazem o piloto da Fase 1?
  - Taxa de entrega: só tarefas com prazo vencido?
  - A meta de proficiência TRI (220) é da rede ou da Jovens Gênios?
  - A Liga das Estrelas divide por rede ou por escola?

## Etapas

1. Mapeamento das bibliotecas · feito
2. Tela piloto para validação · feito
3. Telas Desktop e protótipo no Figma · feito
4. Navegável na plataforma (Desktop, Tablet e Celular) · feito
5. Telas Tablet e Celular e sobrepostos nas 3 larguras · feito
6. Componentes da jornada · feito
7. Protótipo e handoff · feito
