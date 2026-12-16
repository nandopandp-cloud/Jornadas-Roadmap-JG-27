# PRD · Projetos (Exploradores + Educadores)

**Produto:** plataforma nova dos Exploradores (Squad) e plataforma dos Educadores
**Versão:** 1.0 · 16/12/2026
**Público deste documento:** time de engenharia
**Fontes:** navegável do Squad (módulo Projetos), Figma de Projetos (Handoff), navegável de Novos Relatórios (relatório de Projeto)

Legenda usada no documento:
- **[PROTÓTIPO]** regra já desenhada e funcionando no navegável. É a referência de comportamento.
- **[PROPOSTA]** necessário para a funcionalidade existir, mas ainda sem tela aprovada. Precisa de validação de Produto/Design antes de virar tarefa.
- **[EM ABERTO]** decisão pendente (lista completa na seção 10).

---

## 1. Contexto e objetivo

Projeto é uma atividade em grupo criada pelo professor. Os estudantes de um grupo trabalham juntos num tema (ex.: "Horta sustentável na escola"), cada um passa por 4 tarefas em sequência e o grupo tem um espaço próprio para trocar arquivos, conversar e dividir o trabalho. O professor acompanha, avalia e vê os resultados no relatório de atividades.

Objetivos:
1. Dar ao estudante um roteiro claro de projeto: entender → produzir e enviar → refletir → mostrar o que aprendeu.
2. Estimular a colaboração do grupo dentro da plataforma (arquivos, mural e tarefas do grupo).
3. Dar ao professor visibilidade de engajamento, entregas e aprendizagem, com avaliação por rubrica de proficiência.

Fora do escopo desta versão: chat em tempo real com notificação push, edição colaborativa de documentos, vídeo como formato de entrega (ver seção 10).

---

## 2. Perfis e permissões

| Perfil | Plataforma | O que faz em Projetos |
|---|---|---|
| Estudante (Explorador) | Squad | Faz as 4 tarefas, envia arquivos, usa o Ambiente do grupo |
| Professor(a) | Educadores | Cria o projeto **[PROPOSTA]**, acompanha o mural **[PROPOSTA]**, avalia as entregas **[PROPOSTA]** e vê o relatório das suas turmas |
| Coordenador(a) | Educadores | Vê o relatório dos projetos da sua escola |
| Gestor(a) | Educadores | Vê o relatório dos projetos da rede |

Relatório: as telas são as mesmas para os 3 perfis de Educadores. O seletor "Onde" (escola/turma) respeita o acesso de cada perfil.

---

## 3. Glossário

| Termo | Definição |
|---|---|
| Projeto | Atividade do tipo `projeto`, com prazo, turma(s), grupos e 4 tarefas fixas |
| Grupo | Conjunto de estudantes da mesma turma que fazem o projeto juntos |
| Tarefa 1 a 4 | Etapas fixas do projeto (seção 5), feitas em ordem |
| Passo | Item do "Passo a passo" da Tarefa 1, escrito pelo professor |
| Tópico avaliado | Tema do currículo ligado ao projeto. Cada tópico tem um quiz na Tarefa 4 |
| Ambiente do grupo | Espaço do grupo: Conteúdos enviados, Mural e Tarefas do grupo |
| Progresso | % do projeto do estudante: 25% por tarefa concluída |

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
- Botão "Ambiente do grupo", disponível em qualquer momento.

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
- Os arquivos enviados aparecem em "Conteúdos enviados", no Ambiente do grupo.

### 5.4 Tarefa 3 · Autoavaliação

Fluxo em 3 passos, com indicador "Passo N de 3":

1. **Como você se sentiu?** O estudante escolhe 1 de 5 carinhas ("Foi incrível!", "Foi bom!", "Mais ou menos", "Não gostei muito", "Foi ruim") ou arrasta o marcador do slider. "Próximo" só habilita com uma escolha.
2. **Pergunta 1** (aberta, escrita pelo professor **[PROPOSTA]**).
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
- A gaveta de detalhes mostra o card do professor com a **mensagem final do professor** para o grupo e o acesso aos tópicos avaliados.
- As tarefas 1, 2 e 4 reabrem só para consulta.

### 5.7 Ambiente do grupo

Texto de apoio: "Esse é o espaço em que você e seus amigos podem ver seus conteúdos, conversar e combinar as tarefas."

Abas:

1. **Conteúdos enviados**
   - Um acordeão por membro do grupo, com a lista dos arquivos que ele enviou e o botão "Visualizar".
   - Membro sem arquivos: "Nenhum arquivo enviado."
2. **Mural (N)**
   - Mensagens do grupo com autor, avatar, data e hora.
   - Mensagem de até **280 caracteres**.
   - Aviso fixo: "O mural é visto só pelo seu grupo e pela professora."
3. **Tarefas (N pendentes)**
   - Lista de combinados do grupo: texto de até **80 caracteres** e um responsável (um membro do grupo ou "você").
   - Cada item pode ser marcado como feito ou removido.
   - Barra "N de M tarefas feitas".
   - Ao adicionar: toast "Tarefa adicionada · Fulano ficou responsável."
   - Vazio: "Nenhuma tarefa ainda. Que tal combinar a primeira?"

Regras:
- Os dados de mural e tarefas são **do grupo**: todos os membros veem e editam a mesma lista.
- **[EM ABERTO]** se qualquer membro pode remover qualquer tarefa, ou só quem criou.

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

## 8. Educadores

### 8.1 Criar projeto [PROPOSTA]

Não há telas aprovadas. Os campos abaixo saem do que o lado do estudante consome:

| Campo | Obrigatório | Observação |
|---|---|---|
| Título | Sim | Ex.: "Horta sustentável na escola" |
| Disciplina(s) | Sim | Uma ou mais. Exibida no card do professor e nos tópicos |
| Turma(s) | Sim | Define quem recebe o projeto |
| Grupos | Sim | Formação dos grupos dentro da turma ([EM ABERTO]: manual, automática ou pelos estudantes) |
| Início e término (data e hora) | Sim | Término posterior ao início |
| Instruções | Sim | Texto da Tarefa 1 |
| Passo a passo | Sim | Lista ordenada de passos (título + texto). Sugestão: de 1 a 6 |
| Tópicos avaliados | Sim | Escolhidos no currículo da disciplina. Cada tópico precisa de banco de questões para o quiz da Tarefa 4 |
| Perguntas da autoavaliação | Sim | 2 perguntas abertas (fixas na Tarefa 3) |
| Tipo de projeto | Não | Ex.: "Investigação em grupo" (aparece no relatório) |

- A estrutura de 4 tarefas é fixa. O professor configura o conteúdo, não a ordem nem a quantidade.
- Depois que algum estudante começar, a edição deve ficar restrita a campos que não quebrem o progresso (ex.: estender o prazo, corrigir texto). **[EM ABERTO]**

### 8.2 Acompanhar [PROPOSTA]

- O professor vê o Ambiente do grupo de cada grupo: conteúdos enviados, mural e tarefas do grupo. O estudante já é avisado de que "o mural é visto só pelo seu grupo e pela professora".
- **[EM ABERTO]** se o professor pode escrever no mural ou só ler.

### 8.3 Avaliar [PROPOSTA]

- Na lista "Projetos enviados" do relatório, cada linha tem o link "Ver projeto", que abre a entrega do estudante: arquivos enviados (com visualizador), autoavaliação (emoção e respostas) e o resultado dos quizzes por tópico.
- O professor atribui um **nível de proficiência**: Avançado, Proficiente, Básico ou Insuficiente.
- Enquanto não avalia, o status fica "Não avaliado" e o nível, "Aguardando".
- O professor escreve a **mensagem final** para o grupo, que o estudante vê em "Detalhes da atividade" depois de concluir.
- **[EM ABERTO]** se a avaliação é por estudante ou por grupo (o relatório atual mostra por estudante).

### 8.4 Relatório de Projeto [PROTÓTIPO · Novos Relatórios]

Caminho: Relatórios › Atividades › Projeto › <projeto>.

Cabeçalho: seletor de atividade, seletor "Onde" (turmas) e a faixa com turmas, escola, disciplina, período, autor e status (ex.: "Em progresso").

Abas: **Visão geral · Projetos enviados · Engajamento · Aprendizagem**, mais o link Glossário.

| Aba | Conteúdo |
|---|---|
| Visão geral | Quadrante desempenho × engajamento (um ponto por estudante). Tabela de engajamento: estudante, turma, status (Finalizada / Em progresso / Não iniciada), data de envio, conclusão dos quizzes, interações de aprendizado, tempo de estudo |
| Projetos enviados | KPIs: projetos enviados (de N estudantes), avaliados, não avaliados ("aguardando a professora"), arquivos enviados. "Detalhes do projeto" (nome, tipo, enunciado). "Perguntas feitas ao aluno". Tabela: estudante, turma, enviado em, nº de arquivos, autoavaliação, nível de proficiência, status (Avaliado / Não avaliado), "Ver projeto" |
| Engajamento | KPIs: estudantes ativos (iniciaram), estudantes que finalizaram (enviaram), média de interações por estudante ativo. Progresso da turma. Ranking de tópicos (% de acerto e nº de respostas) |
| Aprendizagem | KPIs: estudantes com aprendizado adequado (Proficiente + Avançado, meta 60%) e taxa de acurácia (acertos nos quizzes ÷ respostas). Distribuição por rubrica de proficiência. Questões mais erradas (com tópico e nº de respostas). Ranking de estudantes por desempenho |

Definições para o cálculo:
- **Estudante ativo:** concluiu pelo menos a Tarefa 1.
- **Finalizou/enviou:** Tarefa 2 enviada. **[EM ABERTO]** ou projeto concluído (100%)?
- **Desempenho:** acurácia nos quizzes da Tarefa 4.
- **Faixas de proficiência:** Avançado ≥ 85, Proficiente ≥ 60, Básico ≥ 30, Insuficiente < 30.

---

## 9. Dados e integrações (sugestão para a engenharia)

### Entidades

- **Projeto:** id, título, disciplinas[], turmas[], início, término, instruções, passos[{título, texto}], tópicos[{id, título, bancoDeQuestões}], perguntasAutoavaliação[2], tipo, autor, status.
- **Grupo:** id, projetoId, turmaId, membros[estudanteId].
- **ProgressoEstudante:** projetoId, estudanteId e o estado de cada tarefa:
  - t1: {passos: bool[], concluídaEm}
  - t2: {arquivos[], enviadaEm}
  - t3: {emoção 0–4, respostas[2], concluídaEm}
  - t4: {pontosPorTópico{}, concluídaEm}
  - concluídoEm, expirado.
- **Arquivo:** id, nome, bytes, tipo MIME, url (storage), enviadoEm, estudanteId.
- **MensagemMural:** id, grupoId, autorId, texto (≤ 280), criadaEm.
- **TarefaGrupo:** id, grupoId, texto (≤ 80), responsávelId, feita, criadaPor.
- **TentativaQuiz:** id, estudanteId, projetoId, tópicoId, questões[], respostas[], acertos, pontos, data.
- **Avaliação:** projetoId, estudanteId (ou grupoId), nível de proficiência, mensagem, avaliadorId, data.

### Regras técnicas

- **Upload:** validar formato (por extensão e MIME) e tamanho (≤ 10 MB) no cliente **e** no servidor. Mostrar o progresso real. Permitir tentar de novo após falha. Os arquivos ficam no storage com acesso restrito a: o próprio estudante, o grupo e os educadores com acesso à turma.
- **Autoavaliação:** o ditado usa a Web Speech API (pt-BR) no navegador. Nenhum áudio é gravado nem enviado. O rascunho é salvo automaticamente.
- **Quiz:** sortear 5 questões do banco do tópico a cada tentativa e evitar repetir a tentativa anterior quando o banco permitir. A pontuação usa a regra única de quiz da plataforma.
- **Mural e tarefas do grupo:** atualizar ao abrir a aba. Polling ou tempo real é decisão técnica (seção 10).
- **Prazo:** usar a data e hora no fuso da escola e validar no servidor (seção 6).
- **Pontos:** conceder no servidor, de forma idempotente por evento (seção 7).
- **Telas:** responsivas em desktop, tablet e celular (o navegável cobre 1280 e 390 px).
- **Acessibilidade:**
  - Navegação por teclado e rótulos nos botões de ícone (Visualizar, Excluir, Cancelar envio, Tentar de novo).
  - O slider de emoção tem valor textual ("Foi incrível!" etc.).
  - O progresso usa `role="progressbar"`.

---

## 10. Pontos em aberto e inconsistências

1. **Entrega individual ou do grupo?** No protótipo, cada estudante envia os próprios arquivos e o relatório lista por estudante. Confirmar se o projeto do grupo é a soma das entregas individuais ou se existe uma entrega única do grupo.
2. **Autoavaliação no relatório:** o estudante responde 1 emoção (5 carinhas) e 2 perguntas abertas, mas o relatório mostra "Autoavaliação 5 de 5" e "Como você avalia a sua participação? (1 a 5)". É preciso definir o mapeamento (ex.: carinha → nota de 1 a 5) ou ajustar o relatório.
3. **Vídeo:** o relatório fala em "fotos, relatórios e vídeos", mas o upload aceita só JPG, PNG, PDF e DOCX. Decidir se vídeo entra (e com qual limite) ou corrigir o texto do relatório.
4. **Formação dos grupos:** manual pelo professor, automática ou escolhida pelos estudantes? Tamanho mínimo e máximo? O que acontece com estudante sem grupo ou transferido de turma?
5. **Edição do projeto depois de iniciado:** quais campos podem mudar?
6. **Professor no mural:** só lê ou também escreve? Pode moderar (apagar) mensagens?
7. **Permissões nas tarefas do grupo:** qualquer membro remove qualquer item, ou só quem criou?
8. **Avaliação por estudante ou por grupo** (seção 8.3), e se a avaliação do professor gera pontos ou só aparece no relatório.
9. **"Finalizou":** é o envio da Tarefa 2 ou a conclusão das 4 tarefas? Hoje o relatório usa "enviaram o projeto".
10. **Notificações:** avisar o estudante sobre novo projeto, prazo perto do fim, mensagem nova no mural e avaliação publicada?
11. **Mural em tempo real:** polling ou websocket. O protótipo só simula respostas dos colegas.
12. **Banco de questões por tópico:** de onde vem (currículo da plataforma) e o mínimo de questões por tópico para sortear 5 sem repetir demais.

---

## 11. Referências

- **Navegável (estudante):** https://jornadas-roadmap-jg-27.vercel.app/#/p/squad?screen=projetos.visao
  Atalhos `projetos.<id>`:
  - Visão geral: `visao`, `visao-25`, `visao-50`, `visao-75`, `concluido`, `conclusao`.
  - Tarefas: `t1…`, `t2`, `t2-erro`, `t2-confirmar`, `t2-entregue`, `t3…`, `t4…`, `t4-quiz`.
  - Prazo: `expirado`, `expirado-sem-resposta`.
  - Ambiente do grupo: `grupo-aberto`, `grupo-mural`, `grupo-tarefas`.
- **Relatório de Projeto (Educadores):** jornada Novos Relatórios, em Relatórios › Atividades › Projeto.
- **Figma (estudante, com Handoff e Tooltips):** https://www.figma.com/design/le4x2xTtaCD0i7tAukw5cj
- **Código de referência do protótipo:** `src/prototypes/squad/modulos/projetos/`
  - `dados.ts`: conteúdo de exemplo e banco de questões.
  - `comum.tsx`: estado e progresso.
  - `telas-visao.tsx`: visão geral e Ambiente do grupo.
  - `telas-tarefas.tsx`: as 4 tarefas e o quiz.
