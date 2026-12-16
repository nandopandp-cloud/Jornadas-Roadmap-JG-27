# PRD · Projetos (Exploradores + Educadores)

**Produto:** plataforma nova dos Exploradores (Squad) e plataforma dos Educadores
**Versão:** 1.2 · 16/12/2026 (lado dos Educadores a partir dos Figmas; projeto sempre entregue e avaliado por estudante)
**Público deste documento:** time de engenharia
**Fontes:**
- Estudante: navegável do Squad (módulo Projetos) e Figma de Projetos (Handoff).
- Educadores: Figma "Criação dos projetos" e Figma "Relatórios de Missão" (página Relatórios de Missões).

Legenda usada no documento:
- **[PROTÓTIPO]** regra já desenhada e funcionando no navegável do estudante. É a referência de comportamento.
- **[FIGMA]** regra com telas e handoff prontos nos Figmas dos Educadores.
- **[PROPOSTA]** necessário para a funcionalidade existir, mas ainda sem tela aprovada. Precisa de validação de Produto/Design antes de virar tarefa.
- **[EM ABERTO]** decisão pendente (lista completa na seção 10).

---

## 1. Contexto e objetivo

Projeto é uma atividade criada pelo professor em uma de duas modalidades: para **um estudante específico** ou para **a turma inteira**. O estudante trabalha num tema (ex.: "Horta sustentável na escola") passando por 4 tarefas em sequência: entender, produzir e enviar, refletir e mostrar o que aprendeu. O professor acompanha, avalia e vê os resultados no relatório de atividades.

| Modalidade | Quem recebe | Como o estudante trabalha | O que o professor recebe |
|---|---|---|---|
| Estudante específico | 1 estudante | Sozinho | A entrega desse estudante |
| Turma | Todos os estudantes da turma | Sozinho ou em grupo, fora da plataforma, se o professor orientar | Uma entrega por estudante |

**Regra central: no sistema, o projeto é sempre individual.** Não existe modalidade "em grupo". O professor pode orientar os estudantes a se organizarem em grupos fora da plataforma, mas cada estudante faz as próprias tarefas e **envia o próprio projeto**, e o professor recebe e avalia **uma entrega por estudante**.

Objetivos:
1. Dar ao estudante um roteiro claro de projeto: entender → produzir e enviar → refletir → mostrar o que aprendeu.
2. Permitir que o professor proponha projetos para um estudante (personalizado) ou para a turma toda, sem perder o acompanhamento individual de cada estudante.
3. Dar ao professor visibilidade de engajamento, entregas e aprendizagem, com avaliação por rubrica de proficiência.

Fora do escopo desta versão: grupos no sistema (formação, entrega ou avaliação em grupo), o Ambiente do grupo (seção 5.7), edição colaborativa de documentos e vídeo como formato de entrega (ver seção 10).

---

## 2. Perfis e permissões

| Perfil | Plataforma | O que faz em Projetos |
|---|---|---|
| Estudante (Explorador) | Squad | Faz as 4 tarefas e envia o próprio projeto |
| Professor(a) | Educadores | Cria o projeto para a turma ou para 1 estudante, avalia a entrega de cada estudante e vê o relatório das suas turmas **[FIGMA]** |
| Coordenador(a) | Educadores | Vê o relatório dos projetos da sua escola |
| Gestor(a) | Educadores | Vê o relatório dos projetos da rede |

Relatório: as telas são as mesmas para os 3 perfis de Educadores. O seletor "Onde" (escola/turma) respeita o acesso de cada perfil.

---

## 3. Glossário

| Termo | Definição |
|---|---|
| Projeto | Atividade do tipo `projeto`, com prazo, modalidade e 4 tarefas fixas |
| Modalidade | Para quem o projeto é criado: **Turma** (todos os estudantes da turma) ou **Estudante específico** (1 estudante). Não existe modalidade em grupo |
| Tarefa 1 a 4 | Etapas fixas do projeto (seção 5), feitas em ordem |
| Passo | Item do "Passo a passo" da Tarefa 1, escrito pelo professor |
| Tópico avaliado | Tema do currículo ligado ao projeto. Cada tópico tem um quiz na Tarefa 4 |
| Progresso | % do projeto do estudante: 25% por tarefa concluída |
| Entrega | O(s) arquivo(s) que **cada estudante** envia na Tarefa 2. Sempre individual, mesmo quando o trabalho foi feito em grupo fora da plataforma |
| Rubrica | Nível de proficiência que o professor dá à entrega de cada estudante: Insuficiente, Básico, Proficiente ou Avançado |

---

## 4. Ponto de entrada (Estudante)

- O projeto aparece na lista de atividades (Home/Escolas) como atividade do tipo `projeto`, com título, disciplina, professor e prazo ("Entrega em N dias").
- Status da atividade **[PROTÓTIPO]**:
  - `nova` até o estudante concluir a Tarefa 1.
  - `andamento` a partir da conclusão da Tarefa 1 (ou do envio da Tarefa 2).
  - `concluida` ao finalizar a Tarefa 4.
  - `atrasada`/`expirada` quando o prazo termina antes da conclusão (seção 6).

---

## 5. Fluxo do estudante [PROTÓTIPO]

### 5.1 Visão geral do projeto

Conteúdo:
- Cabeçalho com a arte do projeto, a etiqueta "Projeto" e o título.
- Card do professor: nome, disciplina(s), "Começa: dd/mm/aaaa às hh:mmh", "Termina: dd/mm/aaaa às hh:mmh" e o link "Mostrar tópicos avaliados", que abre uma gaveta inferior com a disciplina e a lista de tópicos.
- Barra "Tarefas do projeto" com o progresso (0, 25, 50, 75 ou 100%).
- Lista das 4 tarefas, cada uma com número (ou check se concluída), título, descrição e um botão de estado:

| Estado da tarefa | Botão | Ação |
|---|---|---|
| Concluída | "Concluído" (contorno) | Abre a tarefa em modo leitura |
| Concluída, Tarefa 3 (Autoavaliação) | "Concluído" desabilitado | Não reabre. Tooltip: "Não é possível acessar a Autoavaliação concluída" |
| Atual (primeira não concluída) | "Começar" ou "Continuar" (se já houver algo salvo) | Abre a tarefa |
| Futura | "Bloqueado" com cadeado, desabilitado | — |

- Rodapé: "Voltar" (volta para Escolas) e o botão principal ("Começar projeto"/"Continuar"), que leva à tarefa atual.
- O navegável ainda mostra o botão "Ambiente do grupo". Ele sai do escopo (seção 5.7).

Regras:
- As tarefas são **sequenciais**: só a primeira não concluída fica liberada.
- O progresso é salvo a cada interação (passos marcados, arquivos carregados, rascunho da autoavaliação, pontos dos tópicos). O estudante pode sair e continuar depois.

### 5.2 Tarefa 1 · Instruções do projeto

- Mostra o texto de instruções do professor e um "Passo a passo" em acordeão (no exemplo, 4 passos).
- Cada passo tem o checkbox "Marcar como feito". Ao marcar um passo, o próximo abre sozinho.
- Contador: "N de M passos feitos".
- "Finalizar" só fica habilitado com todos os passos marcados.
- Ao finalizar: a tarefa fica concluída (+25%), a atividade vai para `andamento` e o estudante ganha **+50 pontos**.
- Depois de concluída, a tarefa abre só para consulta ("Tarefa finalizada. As instruções ficam aqui para consulta."), com os checkboxes travados.

### 5.3 Tarefa 2 · Envie o seu projeto

Upload:
- Área de arrastar e soltar ("Arraste e solte aqui ou clique para selecionar do seu dispositivo").
- Aceita **vários arquivos**.
- Formatos: **JPG, JPEG, PNG, PDF e DOCX**.
- Tamanho máximo: **10 MB por arquivo**.

Estados de cada arquivo:

| Estado | O que aparece | Ações |
|---|---|---|
| Carregando | Barra de progresso "X KB de Y KB" | Cancelar envio |
| Erro de rede | "Falha ao carregar!" + toast "Falha ao carregar o arquivo" | Tentar de novo, Remover |
| Formato inválido | "Formato não aceito!" + toast "Envie arquivos em JPG, PNG, PDF ou DOCX." | Remover |
| Acima de 10 MB | "Arquivo maior que 10 MB!" + toast "Cada arquivo pode ter até 10 MB." | Remover |
| Carregado | Miniatura (imagem real ou ícone do tipo), nome e tamanho | Visualizar, Excluir |

Visualizar:
- Imagem: mostra a própria imagem.
- PDF: abre o documento.
- DOCX/TXT: mostra o texto extraído.

Excluir antes do envio pede confirmação: "Excluir este arquivo? Ao excluir este arquivo, você precisará enviar outro para continuar." ("Sim, excluir" / "Cancelar").

Envio:
- "Enviar projeto" só fica habilitado com pelo menos 1 arquivo carregado e nenhum ainda carregando.
- Confirmação: "Quer mesmo enviar este projeto? Depois de enviar, você não poderá adicionar novos arquivos nem excluir os que já enviou."
- Ao confirmar: os arquivos recebem a data de envio, a tarefa fica concluída (+25%) e o estudante ganha **+100 pontos**.
- Depois do envio, a tarefa fica em modo leitura ("Arquivos já enviados! Não é possível adicionar novos arquivos ou remover os que já estão aqui."). Só é possível visualizar.
- A entrega é **individual**: cada estudante envia o próprio projeto, mesmo que tenha trabalhado em grupo fora da plataforma. Não existe envio em nome de outros estudantes, e o envio de um estudante não conclui a Tarefa 2 de mais ninguém.
- Os arquivos enviados vão para a aba "Projetos enviados" do relatório do professor (seção 8.4), na linha daquele estudante.

### 5.4 Tarefa 3 · Autoavaliação

Fluxo em 3 passos, com indicador "Passo N de 3":

1. **Como você se sentiu?** O estudante escolhe 1 de 5 carinhas ("Foi incrível!", "Foi bom!", "Mais ou menos", "Não gostei muito", "Foi ruim") ou arrasta o marcador do slider. "Próximo" só habilita com uma escolha.
2. **Pergunta 1** (aberta; quem escreve e quantas são ainda está em aberto, ver seção 10, item 3).
3. **Pergunta 2** (aberta).

Regras das respostas abertas:
- Até **1000 caracteres**, com contador "N/1000".
- Botão de microfone para **responder falando**: a fala vira texto (reconhecimento de voz em pt-BR) e entra no fim da resposta.
  - Enquanto grava, o campo fica só leitura e aparece "Estou ouvindo…" com a transcrição parcial.
  - Sem permissão de microfone ou sem suporte no navegador, aparece um aviso de erro e o estudante pode digitar.
- "Apagar texto" pede confirmação: "Quer apagar tudo que você escreveu? Você vai perder seu texto e vai precisar escrever de novo."
- "Próximo"/"Finalizar" só habilita com texto não vazio e sem gravação em andamento.
- A emoção e as respostas são salvas como rascunho enquanto o estudante preenche.

Ao finalizar: tarefa concluída (+25%) e **+50 pontos**. A Autoavaliação concluída **não pode ser reaberta**.

### 5.5 Tarefa 4 · Quiz final

- Mostra um card por tópico avaliado (no exemplo, 2), com o estado (Não iniciado / Em andamento / Tópico completo) e o progresso "N / 100 pontos".
- O estudante escolhe o tópico ("Selecione o tópico que deseja concluir") e faz o quiz.
- Cada quiz tem **5 questões sorteadas** do banco do tópico (múltipla escolha e verdadeiro/falso), com solução comentada.

Pontuação (regra única de quiz da plataforma):
- 10 pontos por acerto, +10 de bônus se acertar todas.
- O que o quiz rende soma no progresso do tópico, com **mínimo de 10 pontos por tentativa**.
- O tópico fica completo ao chegar a **100 pontos** (teto).
- O estudante refaz quantos quizzes precisar. A tela avisa: "Faça quantos quizzes precisar: cada tópico fica completo com 100 pontos."
- Ao terminar um quiz: toast "Quiz realizado · +N pontos / Faltam X pontos para completar o tópico" ou "Tópico completo!".

Finalizar:
- "Finalizar" só habilita com **todos os tópicos completos**.
- Ao finalizar: projeto concluído (100%), data de conclusão registrada, atividade `concluida`, **+200 pontos** e o modal "Você concluiu o projeto! Você completou esta missão com sucesso. Continue sua jornada de aprendizagem." com confete.

### 5.6 Projeto concluído

- A visão geral mostra "Finalizado em dd/mm/aaaa" e o chip "Detalhes da atividade".
- A gaveta de detalhes mostra o card do professor com a **mensagem final do professor** para o estudante e o acesso aos tópicos avaliados.
- As tarefas 1, 2 e 4 reabrem só para consulta.

### 5.7 Ambiente do grupo · FORA DO ESCOPO

O Figma do estudante e o navegável do Squad têm um "Ambiente do grupo", com as abas Conteúdos enviados (por membro), Mural e Tarefas do grupo. Como **o sistema não tem grupos**, essa tela **não deve ser implementada**. Ela precisa sair do Figma do estudante e do navegável (seção 10, item 1).

O trabalho em grupo, quando existir, acontece fora da plataforma, por orientação do professor. Dentro da plataforma, cada estudante faz e envia o próprio projeto.

---

## 6. Prazo e expiração [PROTÓTIPO]

- O projeto tem data e hora de início e de término, definidas pelo professor.
- Quando o prazo termina sem conclusão:
  - A visão geral mostra "Essa tarefa expirou em dd/mm/aaaa" e o chip "Detalhes da atividade".
  - Aviso: "O prazo acabou: só contam as tarefas finalizadas antes do fim."
  - Todas as tarefas ficam em modo leitura. Nada mais pode ser enviado nem finalizado.
  - Sem nenhuma tarefa concluída, a lista é trocada pela faixa "Você não respondeu a esta atividade antes do prazo final."
- O prazo é validado no **servidor**: envio da Tarefa 2, finalização de tarefas e pontuação não podem ser aceitos depois do término, mesmo com a tela aberta.

---

## 7. Gamificação [PROTÓTIPO]

| Evento | Pontos |
|---|---|
| Tarefa 1 concluída | +50 |
| Tarefa 2 enviada | +100 |
| Tarefa 3 concluída | +50 |
| Cada quiz da Tarefa 4 | 10 por acerto, +10 se acertar todas |
| Projeto concluído (Tarefa 4 finalizada) | +200 |

- Os pontos somam no saldo do estudante e na pontuação de elo (Galáxia dos Campeões).
- Ganhar pontos no dia conta para a ofensiva.
- Projetos **não dão estrelas**. Estrelas vêm só das missões da Liga das Estrelas.
- Cada evento entra no histórico de pontos com o motivo, por exemplo: "Tarefa 1 concluída · +25% no projeto", "Projeto enviado · Tarefa 2 concluída", "Autoavaliação concluída · +25% no projeto", "Projeto concluído!".
- A concessão de pontos deve ser **idempotente** por estudante, projeto e evento: reabrir uma tarefa concluída não pontua de novo.

---

## 8. Educadores [FIGMA]

Fonte: Figma "Criação dos projetos" e Figma "Relatórios de Missão", página "Relatórios de Missões" (handoff "Design Pronto!"). Nesses arquivos, "Missão" e "Projeto" aparecem como sinônimos. Na interface, usar sempre **Projeto**.

### 8.1 Pontos de acesso

- **Criar › Projeto:** item no menu lateral "Criar" (junto de Tarefa, Desafio Adaptativo, Prova Genial e Raio-x). Também existe o card "Projetos" na tela "O que você gostaria de criar?", com o texto "Crie projetos personalizados para sua turma ou para alunos específicos".
- **Home:** novo card de Projetos, que leva direto à criação.
- **Relatórios › Atividades › Projetos:** lista de relatórios de projeto (8.3).
- **Home:** cards de relatórios de projetos: "Acesse relatórios de projetos da sua turma" e "Acesse relatórios de projetos dos seus alunos".

### 8.2 Criar projeto

**Passo 0 · Destinatário.** Tela "Comece definindo quem deverá receber o projeto", com 2 opções:

| Opção | Texto da tela | Efeito |
|---|---|---|
| Turma | "Crie um projeto para todos os estudantes da turma. Garantindo que todos pratiquem os mesmos conteúdos no seu próprio ritmo." | O projeto vai para todos os estudantes da turma escolhida |
| Estudante específico | "Crie um projeto único para um estudante, adaptando o tema e os tópicos mais adequado para praticar." | O projeto vai para 1 estudante |

Depois disso, o fluxo segue em 3 etapas com indicador de progresso: **Configurações iniciais › Seleção de tópico › Resumo**.

**Etapa 1 · Configurações iniciais**

| Campo | Turma | Estudante específico | Regras |
|---|---|---|---|
| Nome do projeto | Sim | Sim | Texto livre (placeholder "Tema da aula"). Vira o título do relatório |
| Disciplina | Sim | Sim | Select |
| Ano escolar | Sim | Sim | Select |
| Turma | Sim | Sim | Select (no Figma, o placeholder da versão Turma está errado: "Escolha a metodologia") |
| Estudante | — | Sim | Select com os estudantes da turma |
| Data e horário de início | Sim | Sim | Date picker + hora (ex.: 04 de fevereiro de 2025, 09:00) |
| Data e horário de término | Sim | Sim | Date picker + hora (ex.: 23:59). Posterior ao início |
| Contexto | Sim | Sim | Texto livre com o pedido para a IA. Ex.: "Desenvolva um projeto detalhado sobre o ciclo da água, utilizando uma analogia com esportes…" |

Botões: "Voltar" e "Próximo".

**Etapa 2 · Seleção de tópico**

- Busca: "Pesquise por unidades temáticas, tópicos…" (ex.: "Processo de independência das Américas"), com contador de resultados (ex.: "800 Resultados encontrados").
- Filtro por ano escolar e o atalho "Acessar a Biblioteca".
- Navegação em 2 níveis: "Selecione as unidades temáticas do N° ano" e depois "Selecione os tópicos que deseja utilizar". Seleção múltipla.
- Cada tópico abre uma **side sheet** com os detalhes e o botão "Ver questões". O código da habilidade BNCC aparece junto (ex.: EF08HI04).
- Os tópicos escolhidos alimentam o quiz da Tarefa 4 do estudante. Cada tópico precisa ter banco de questões.

**Geração por IA**

- Ao avançar, aparece um carregamento ("Gerando missão…", com percentual) e a dica: "Quanto mais detalhes, melhor! Para que o projeto atenda exatamente às suas expectativas, descreva o contexto com o máximo de informações possível. Assim, a inteligência artificial consegue gerar algo mais alinhado às suas necessidades!"
- A IA gera, a partir do contexto e dos tópicos: a **introdução** ("Introdução à sua missão"), os **passos** (5 no exemplo) e o **entregável**, que é o último passo e diz o que o estudante precisa enviar.

**Etapa 3 · Resumo**

- Card "Introdução à sua missão" (texto gerado).
- Um card por passo (Passo 1…N).
- Card "Configurações do projeto": definição (Turma ou Estudante específico), nome, disciplina, ano escolar, turma, estudante (quando houver), data e horário ("04/02 às 14:00 - 11/02 às 23:59") e contexto.
- Card "Tópicos e habilidades do projeto", com chips de tópicos e de habilidades.
- Cada card tem o botão **"Editar"**. Editar um passo abre o texto em modo de edição, com "Cancelar" e "Confirmar edição".
- "Concluir" cria o projeto e mostra o modal de confirmação "Sucesso! O projeto foi criado com sucesso!".

Regras:
- **Estudante específico** (o caso mais simples): o educador cria o projeto para um único estudante, que desenvolve tudo sozinho e envia para o professor pela plataforma.
- **Turma:** o projeto é atribuído a cada estudante da turma. O professor pode orientar a turma a se organizar em grupos fora da plataforma, mas cada estudante faz as próprias tarefas e envia o próprio projeto. O professor recebe e avalia uma entrega por estudante.
- Não existe etapa de grupos na criação, e não deve existir.

O que a criação ainda **não** cobre: as perguntas da autoavaliação. No relatório aparecem 3 perguntas e o estudante do Squad responde 2 (seção 10).

### 8.3 Lista de relatórios de projetos

Caminho: Relatórios › Atividades › Projetos.

**Tabela:** nome do projeto, turma, data de início, data de término, estudantes ativos (%), desempenho (%) e status.

| Status | Significado |
|---|---|
| Agendado | O projeto ainda não começou |
| Em andamento | O projeto está dentro do prazo |
| Finalizado | O prazo terminou |

**Comportamento:**
- Busca ("Pesquisar pelo nome…") e paginação ("1 - 10 de 100 itens").
- Clicar na linha abre o relatório do projeto.
- Hover de linha padrão, igual em todas as tabelas.

**Seleção múltipla, para exportar ou excluir:**
- O checkbox do cabeçalho seleciona os 10 itens da página.
- Depois aparece a faixa "Todos os 10 relatórios nesta página foram selecionados", com a opção "Selecionar todos os 100 relatórios dos Projetos". Essa seleção vale por status, não só pela página.
- Com tudo selecionado, a faixa troca para "Limpar seleção".

**Excluir:**
- O botão só aparece com 1 ou mais relatórios selecionados.
- Só exclui relatórios com status **Agendado** ou **Finalizado**.
- Modal: "Tem certeza de que deseja excluir este relatório? Esta ação é permanente e não poderá ser desfeita. Ao confirmar, o relatório e a atividade associada serão excluídos." ("Cancelar" / "Excluir").
- Por enquanto a exclusão é definitiva. No futuro haverá rascunhos, com retenção de 30 dias.

**Estados vazios:**
- Sem dados: "Nenhum dado disponível no momento."
- Erro: "Ops! Alguma coisa deu errado, por favor tente novamente." (botão "Tentar novamente").

### 8.4 Relatório do projeto

**Cabeçalho:**
- Nome do projeto, como o educador o definiu na criação.
- Período, no formato "DD/MM às 00:00 - DD/MM às 00:00".
- Status (Agendado, Em progresso ou Finalizado).
- Ações:
  - **Compartilhar/Baixar:** só fica habilitado com status Finalizado. Antes disso, tooltip: "O compartilhamento estará disponível após a conclusão da atividade relacionada a este relatório."
  - **Excluir:** mesmas regras de 8.3.

**Exportar:**
- O usuário escolhe "O que deseja exportar?" por blocos (indicadores, progresso, ranking de tópicos, rubricas etc.).
- Formatos: PDF, PPT, JPG ou PNG. As tabelas saem em CSV.
- Envio: download, link público ("Qualquer um com esse link poderá visualizar ou baixar o arquivo") ou WhatsApp.

**Abas:** Visão geral · Projetos enviados · Engajamento · Aprendizagem · Glossário.

A base é o relatório de "Aula Invertida" (De > Para), com as adições de Projetos.

**Visão geral**
- Gráfico Desempenho × Engajamento, com quadrantes Alto/Baixo desempenho × Alto/Baixo engajamento, filtro por quadrante e o botão "Explique para mim".
  - Eixo Y: % de acertos.
  - Eixo X: média de interações realizadas.
- Tabela com estudante, status, data de envio, data de avaliação, data de conclusão dos quizzes, interações de aprendizado e tempo de estudo.
  - Status do estudante: Em progresso / Aguardando avaliação / Avaliado.
- Bloco "Análises e Intervenções", com insights gerados por IA.

**Projetos enviados** (onde o professor avalia)

Tooltip da aba: "Visualize aqui todos os arquivos enviados pelos alunos durante o projeto. Avalie os materiais enviados para acompanhar o progresso." O texto do Figma fala em "alunos ou grupos": tirar "ou grupos".

1. **Contexto para avaliar:** nome do projeto, "O que precisa ser feito" (o entregável) e a modalidade (Turma ou Estudante específico).
   - O Figma mostra um campo "Tipo de Projeto: Individual / Em grupo", com tooltip para cada tipo. Ele **não deve ser implementado** como está: no lugar, mostrar a modalidade.
2. **Filtro em acordeão:** "Avaliados (N)" e "Não avaliados (N)".
   - Mostra a contagem em cada filtro.
   - A lista é **sempre de estudantes** (uma entrega por estudante), em ordem alfabética.
   - Filtro sem itens fica desabilitado.
3. **Visualizador de arquivos:** Arquivo 1, Arquivo 2… (mais "+N" quando houver mais), com variações para imagem e PDF.
4. **Autoavaliação do aluno:**
   - Mostra a emoção escolhida (Foi incrível! … Foi ruim), com tooltip "O que isso significa?" explicando cada emoção ao professor.
   - Também mostra a resposta, com "Ver mais"/"Ver menos".
   - "Ver mais" abre um modal com as perguntas feitas ao aluno e as respostas (Autoavaliação 1, 2, 3).
5. **Avaliação do professor:** "Avalie o projeto enviado"
   - Chips de rubrica: **Insuficiente · Básico · Proficiente · Avançado**, com tooltip do significado de cada nível. Ex. Proficiente: "O arquivo enviado indica que o estudante tem bom domínio dos conceitos e conseguiu aplicá-los corretamente."
   - Comentário opcional, com até **280 caracteres** e contador ("207/280").
   - Botão "Avaliar".
   - Depois de avaliado, o item passa para "Avaliados" e o card muda de visual, mostrando a rubrica e o comentário.
6. Ações extras: "Compartilhar" e "Reportar".

**Engajamento**
- KPIs:
  - **Estudantes que completaram (%):** finalizaram todos os quizzes.
  - **Estudantes ativos:** quantidade de estudantes ativos no projeto.
  - **Média de interações realizadas:** respostas, tentativas e envios de material por aluno.
- Gráfico "Progresso na atividade", com 3 faixas: **Não iniciado**, **Material enviado** (depois do envio do arquivo) e **Finalizado** (depois de todos os quizzes).
  - Hover com a contagem, ex.: "16 estudantes enviaram o material".
- Ranking de tópicos: pontuação por tópico, em barras horizontais.
- Ranking de engajamento da escola / ano escolar.

**Aprendizagem**
- KPIs:
  - % de estudantes com **aprendizado adequado** (Proficiente + Avançado, meta 60%).
  - **Taxa de acurácia.**
- Distribuição de rubricas de proficiência (quantidade de alunos em cada nível).
- Ranking por tópicos ou habilidades (desempenho médio, com código BNCC).
- Questões mais erradas/acertadas, com ordenação e modal da questão mostrando a distribuição de respostas.
- Ranking de estudantes por desempenho, com a rubrica.
- Pontos de aprendizado dos estudantes.

**Glossário**

| Termo | Definição |
|---|---|
| Interação de Aprendizado | Qualquer interação com conteúdo: questões, flashcards, vídeos, teoria, chatbot de IA, simulações |
| Desempenho | Taxa de acertos (ex.: 8 de 10 = 80%) |
| Proficiência | Insuficiente, Básico, Proficiente ou Avançado, definida pelo desempenho |
| Aprendizado Adequado | Estudante em Proficiente ou Avançado |
| Tópico Dominado | Tópico em que o estudante tem Aprendizado Adequado |
| Ponto de Aprendizado JG | +1 a cada Tópico Dominado |

Filtros de período do glossário: 7d / 30d / 60d / 90d.

### 8.5 Relatório do estudante dentro do projeto

**Steps do estudante:**

| Step | Fase | Descrição |
|---|---|---|
| 0 | Pendente | Não acessou o conteúdo nem iniciou nenhuma etapa |
| 1 | Enviando arquivo | 1ª fase. Professor: "Avalie o conteúdo desenvolvido pelo seu estudante. Verifique se o conteúdo está condizente com o tópico abordado" |
| 2 | Autoavaliação | 2ª fase. "O estudante realiza uma autoavaliação, refletindo sobre seu desempenho e como se sente em relação ao arquivo enviado" |
| 3 | Fazendo quiz | 3ª fase. "Responde quizzes relacionados aos tópicos abordados na atividade" |
| 4 | Completou | 4ª fase. "Concluiu a atividade ao completar todos os quizzes com sucesso" |

**Abas:**
- **Visão geral:** gráfico Desempenho × Engajamento com o ponto do estudante em destaque entre os demais, e insights específicos do estudante gerados pelo Assistente IA Edu.
- **Projetos enviados:** mesmo comportamento da avaliação geral (8.4).
- **Engajamento:** % completo e média de interações, mais a completude por tópico em barras.
- **Aprendizagem:** desempenho na atividade, ranking de tópicos/habilidades e as questões da atividade.
  - Vazio: "Ainda não há questões por aqui! Elas aparecerão assim que os estudantes começarem a responder."

Mapeamento com o lado do estudante (Squad):

| Step do relatório | Tarefa no Squad |
|---|---|
| Pendente | Nenhuma tarefa iniciada |
| Enviando arquivo | Tarefas 1 e 2 (a Tarefa 1, de instruções, não tem step próprio no relatório) |
| Autoavaliação | Tarefa 3 |
| Fazendo quiz | Tarefa 4 |
| Completou | Projeto concluído (100%) |

---

## 9. Dados e integrações (sugestão para a engenharia)

### Entidades

- **Projeto:** id, nome, disciplina, anoEscolar, turmaId, modalidade (turma | estudante) + estudanteId quando for estudante específico, início, término, contexto (pedido para a IA), introdução, passos[{texto}] (o último é o entregável), tópicos[], habilidades[] (BNCC), perguntasAutoavaliação[], autor, status (agendado | em_andamento | finalizado).
- **ProgressoEstudante:** projetoId, estudanteId e o estado de cada tarefa:
  - t1: {passos: bool[], concluídaEm}
  - t2: {arquivos[], enviadaEm}
  - t3: {emoção 0–4, respostas[2], concluídaEm}
  - t4: {pontosPorTópico{}, concluídaEm}
  - concluídoEm, expirado.
- **Arquivo:** id, nome, bytes, tipo MIME, url (storage), enviadoEm, estudanteId.
- **TentativaQuiz:** id, estudanteId, projetoId, tópicoId, questões[], respostas[], acertos, pontos, data.
- **Avaliação:** projetoId, estudanteId (sempre por estudante), rubrica (insuficiente | básico | proficiente | avançado), comentário (≤ 280, opcional), avaliadorId, avaliadoEm.

### Regras técnicas

- **Upload:** validar formato (por extensão e MIME) e tamanho (≤ 10 MB) no cliente **e** no servidor. Mostrar o progresso real. Permitir tentar de novo após falha. Os arquivos ficam no storage com acesso restrito a: o próprio estudante e os educadores com acesso à turma.
- **Autoavaliação:** o ditado usa a Web Speech API (pt-BR) no navegador. Nenhum áudio é gravado nem enviado. O rascunho é salvo automaticamente.
- **Quiz:** sortear 5 questões do banco do tópico a cada tentativa e evitar repetir a tentativa anterior quando o banco permitir. A pontuação usa a regra única de quiz da plataforma.
- **Prazo:** usar a data e hora no fuso da escola e validar no servidor (seção 6).
- **Pontos:** conceder no servidor, de forma idempotente por evento (seção 7).
- **Atribuição:** ao criar o projeto na modalidade Turma, gerar um ProgressoEstudante para cada estudante da turma. Estudante que entra na turma depois de criado o projeto: ver seção 10.
- **Geração por IA (criação):** o serviço recebe contexto, disciplina, ano e tópicos e devolve introdução + passos + entregável. Precisa de estado de carregamento com progresso, de tratamento de erro com nova tentativa e de edição livre do texto gerado antes de concluir.
- **Relatórios:** status do relatório derivado das datas (agendado antes do início, em andamento até o término, finalizado depois). Exclusão só em agendado ou finalizado, apagando também a atividade. Exportação em PDF/PPT/JPG/PNG, tabelas em CSV, link público e WhatsApp.
- **Telas:** responsivas em desktop, tablet e celular (o navegável cobre 1280 e 390 px).
- **Acessibilidade:**
  - Navegação por teclado e rótulos nos botões de ícone (Visualizar, Excluir, Cancelar envio, Tentar de novo).
  - O slider de emoção tem valor textual ("Foi incrível!" etc.).
  - O progresso usa `role="progressbar"`.

---

## 10. Pontos em aberto e inconsistências

**Decisões já tomadas:**
- **Modalidades:** só Turma ou Estudante específico. **Não existe projeto em grupo no sistema.**
- **Entrega e avaliação:** sempre por estudante, mesmo quando o trabalho foi feito em grupo fora da plataforma. Cada membro envia o próprio projeto.
- **Avaliação do professor:** rubrica de 4 níveis + comentário opcional de até 280 caracteres. Não gera pontos para o estudante.
- **"Completou/Finalizou":** o estudante que finalizou todos os quizzes. "Material enviado" é um estado intermediário.

**Ajustes nos artefatos por causa dessas decisões:**
1. **Ambiente do grupo** (Figma do estudante e navegável do Squad): sai do escopo. Remover a tela, o botão na visão geral e o aviso "O mural é visto só pelo seu grupo e pela professora".
2. **Figma de relatórios:**
   - Desconsiderar a section "Relatórios em grupo" e o campo "Tipo de Projeto: Individual / Em grupo" (com os tooltips de cada tipo).
   - Tirar "ou grupos" do tooltip da aba Projetos enviados.
   - O exemplo de autoavaliação "Como foi trabalhar em grupo nesta Missão…" pode continuar como pergunta, porque trabalhar em grupo fora da plataforma é permitido.

**Ainda em aberto:**
3. **Perguntas da autoavaliação.** O relatório mostra 3 perguntas e o Squad tem 2. A criação não tem campo para elas. Definir quem escreve (IA ou professor), quantas são e onde aparecem na criação.
4. **Tarefa 1 (Instruções) no relatório.** Os steps do relatório começam em "Enviando arquivo". Decidir se marcar os passos da Tarefa 1 tira o estudante de "Pendente".
5. **Passos gerados × checklist do estudante.** A criação gera 5 passos, sendo o último o entregável. No Squad, os passos viram o checklist da Tarefa 1 e o entregável orienta a Tarefa 2. Confirmar esse mapeamento.
6. **Formato da entrega.** O exemplo do Figma pede "na plataforma, escreva um pequeno resumo" (texto), mas a Tarefa 2 do Squad aceita só arquivos (JPG, PNG, PDF e DOCX, até 10 MB). Decidir se entra uma entrega em texto e se vídeo é aceito.
7. **Estudante que entra na turma depois.** Na modalidade Turma, o projeto é atribuído a quem entrar na turma durante o prazo?
8. **Edição do projeto depois de criado.** Quais campos podem mudar depois que o projeto está "Em andamento"?
9. **Mensagem final do professor.** No Squad, o estudante vê uma mensagem do professor em "Detalhes da atividade" depois de concluir. Confirmar se é o **comentário da avaliação** (8.4) e se ele só aparece para o estudante depois de avaliado.
10. **Notificações.** Avisar o estudante sobre novo projeto, prazo perto do fim e avaliação publicada?
11. **Nomenclatura.** Os Figmas dos Educadores misturam "Missão" e "Projeto". Padronizar como **Projeto** na interface e no código.
12. **Relatório de Projeto em Novos Relatórios.** O navegável de Novos Relatórios tem uma versão anterior deste relatório: autoavaliação "de 1 a 5" e arquivos "fotos, relatórios e vídeos". Prevalecem os Figmas dos Educadores, com os ajustes do item 2.

---

## 11. Referências

- **Navegável (estudante):** https://jornadas-roadmap-jg-27.vercel.app/#/p/squad?screen=projetos.visao
  Atalhos `projetos.<id>`:
  - Visão geral: `visao`, `visao-25`, `visao-50`, `visao-75`, `concluido`, `conclusao`.
  - Tarefas: `t1…`, `t2`, `t2-erro`, `t2-confirmar`, `t2-entregue`, `t3…`, `t4…`, `t4-quiz`.
  - Prazo: `expirado`, `expirado-sem-resposta`.
  - Ambiente do grupo (fora do escopo, ver seção 5.7): `grupo-aberto`, `grupo-mural`, `grupo-tarefas`.
- **Criação de projetos (Educadores):** https://www.figma.com/design/ArF7V6xdF54Ev4bfMZa970 (página Handoff, section "Fluxo de criação").
- **Relatórios de projetos (Educadores):** https://www.figma.com/design/HuUnWKGMFJlkpSdiyMn8pJ (página "Relatórios de Missões").
  Seções:
  - Acesso ao Relatório.
  - Abas: Visão geral, Projetos enviados, Engajamento, Aprendizagem e Glossário.
  - Fluxo de Avaliação de Arquivos enviados.
  - Relatórios Individuais (a section "Relatórios em grupo" deve ser desconsiderada).
  - Relatório do Estudante.
  - Empty state.
- **PRDs originais (ClickUp, acesso interno):** linkados na página "Informação da Tarefa (PRD)" do Figma de relatórios.
- **Figma (estudante, com Handoff e Tooltips):** https://www.figma.com/design/le4x2xTtaCD0i7tAukw5cj
- **Código de referência do protótipo:** `src/prototypes/squad/modulos/projetos/`
  - `dados.ts`: conteúdo de exemplo e banco de questões.
  - `comum.tsx`: estado e progresso.
  - `telas-visao.tsx`: visão geral (e o Ambiente do grupo, que sai do escopo).
  - `telas-tarefas.tsx`: as 4 tarefas e o quiz.
