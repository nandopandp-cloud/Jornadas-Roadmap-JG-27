# PRD — Flashcards

**Produto:** Geniex  
**Iniciativa:** Flashcards — Revisão e consolidação da aprendizagem  
**Status:** Em definição

## 1. Contexto e oportunidade

A Geniex oferece diferentes formatos de conteúdo educacional, como resumos, vídeos, áudios e quizzes, que apoiam os estudantes durante suas jornadas de aprendizagem.

Existe a oportunidade de ampliar essas experiências com uma ferramenta dedicada à revisão de conteúdos, permitindo que os estudantes revisitem conceitos, testem seus conhecimentos e reforcem o aprendizado de maneira autônoma.

Os flashcards são cards interativos compostos por perguntas e respostas curtas. O estudante visualiza uma pergunta, tenta recuperar a informação de memória e, em seguida, revela a resposta para verificar sua compreensão.

A iniciativa propõe disponibilizar uma área específica de flashcards na Geniex, permitindo que os estudantes gerem grupos sob demanda, escolham cursos ou disciplinas de interesse, revisem os conteúdos no próprio ritmo e favoritem os cards mais relevantes para consultas posteriores.

Em uma segunda fase, os flashcards também serão incorporados aos cursos e às trilhas de aprendizagem, tornando-se mais um objeto de estudo da plataforma.

## 2. Problema

Os estudantes precisam de maneiras práticas de revisar os conteúdos estudados sem necessariamente retomar uma aula inteira ou consultar materiais extensos.

A ausência de uma experiência dedicada a flashcards limita as possibilidades de revisão rápida, recuperação ativa de informações e consolidação do conhecimento.

Também existe a necessidade de oferecer autonomia para que os estudantes escolham os conteúdos que desejam revisar e mantenham acessíveis os conceitos considerados mais importantes.

## 3. Objetivos

### Objetivo principal

Disponibilizar uma experiência de flashcards que permita aos estudantes gerar, consultar, revisar e favoritar cards relacionados aos seus cursos e disciplinas, contribuindo para a consolidação dos conhecimentos adquiridos.

### Objetivos específicos

- Facilitar a revisão de conteúdos educacionais.
- Permitir a geração de flashcards sob demanda.
- Organizar os grupos de cards por curso ou disciplina.
- Permitir até cinco seleções de cursos ou disciplinas por solicitação.
- Estimular a recuperação ativa de informações.
- Permitir que os estudantes favoritem cards durante a revisão.
- Disponibilizar uma área exclusiva para consultar os favoritos.
- Preparar a funcionalidade para integração futura com cursos e trilhas.

## 4. Público-alvo

**Principal:** estudantes que utilizam a Geniex para estudar, revisar conteúdos e consolidar conhecimentos.

**Futuro:** estudantes que realizam cursos e trilhas de aprendizagem, utilizando os flashcards como parte dos objetos de estudo disponíveis nessas jornadas.

## 5. Escopo da iniciativa

A iniciativa será desenvolvida em duas fases.

### Fase 1 — Área independente de flashcards

- Acesso à seção Flashcards.
- Seleção de cursos ou disciplinas.
- Seleção de até cinco opções por solicitação.
- Geração de grupos de flashcards sob demanda.
- Organização dos grupos por curso ou disciplina.
- Visualização das perguntas e respostas.
- Navegação entre os cards.
- Indicador de progresso da sessão.
- Autoavaliação por meio das opções “Rever” e “Entendi”.
- Favoritamento de cards durante a revisão.
- Área exclusiva para consultar os favoritos.
- Remoção de cards dos favoritos.
- Tratamento de estados de carregamento, sucesso, falha e ausência de conteúdo.

### Fase 2 — Integração com cursos e trilhas

- Inclusão de flashcards na composição de cursos.
- Inclusão de flashcards na composição de trilhas.
- Exibição dos cards dentro da sequência de atividades.
- Registro de progresso e conclusão da atividade.
- Favoritamento de cards durante as jornadas.
- Disponibilização dos favoritos na área geral de flashcards.
- Preservação do contexto de origem dos conteúdos.

A segunda fase deverá reutilizar a experiência central de revisão desenvolvida na primeira, evitando duplicidade de implementação.

## 6. Jornada principal

1. O estudante acessa a seção Flashcards.
2. Seleciona o curso ou a disciplina desejada.
3. Pode adicionar outras seleções, respeitando o limite de cinco por solicitação.
4. Solicita a geração dos flashcards.
5. A plataforma gera os grupos correspondentes.
6. O estudante acessa um grupo e inicia a revisão.
7. Visualiza a pergunta e tenta recuperar a resposta.
8. Seleciona “Mostrar resposta”.
9. Avalia seu domínio do conteúdo com “Rever” ou “Entendi”.
10. Pode favoritar o card para consultá-lo posteriormente.
11. Avança pelos demais cards.
12. Ao terminar, pode retornar à área principal, gerar novos grupos ou acessar seus favoritos.

## 7. Requisitos funcionais

### 7.1. Acesso e navegação

**RF01 — Acesso à seção Flashcards**

Disponibilizar uma seção específica para geração, consulta e revisão de flashcards.

**RF02 — Organização dos conteúdos**

Organizar os flashcards de acordo com os cursos e disciplinas disponíveis para o estudante.

**RF03 — Área de favoritos**

Disponibilizar uma área exclusiva para consultar os cards favoritados.

### 7.2. Seleção de cursos e disciplinas

**RF04 — Seleção de conteúdo**

Permitir que o estudante selecione o curso ou a disciplina utilizada como referência para a geração.

**RF05 — Seleção múltipla**

Permitir a seleção de até cinco cursos ou disciplinas por solicitação.

**RF06 — Limite de seleções**

Impedir a inclusão de uma sexta seleção e informar claramente o limite ao estudante.

**RF07 — Validação da solicitação**

Exigir pelo menos uma seleção antes de permitir a geração.

### 7.3. Geração dos grupos

**RF08 — Geração sob demanda**

Gerar flashcards mediante solicitação explícita do estudante, utilizando os conteúdos educacionais disponíveis como referência.

**RF09 — Criação de grupos**

Organizar os cards em grupos relacionados às seleções realizadas.

**RF10 — Conteúdo dos cards**

Cada flashcard deverá conter uma pergunta ou conceito na frente e uma resposta ou explicação no verso.

**RF11 — Estado de geração**

Apresentar um indicador de carregamento durante o processamento e informar quando a geração for concluída.

**RF12 — Tratamento de falhas**

Informar problemas durante a geração e permitir nova tentativa. Quando tecnicamente possível, preservar os grupos gerados com sucesso.

**RF13 — Consulta dos grupos**

Permitir que o estudante acesse os grupos gerados e inicie a revisão.

### 7.4. Experiência de revisão

**RF14 — Exibição da pergunta**

Apresentar a pergunta ou o conceito que o estudante deverá revisar.

**RF15 — Reprodução em áudio**

Quando houver suporte à funcionalidade e conteúdo compatível, permitir a reprodução em áudio do texto do card.

**RF16 — Revelação da resposta**

Disponibilizar a ação “Mostrar resposta” para revelar a resposta correspondente à pergunta.

**RF17 — Navegação entre cards**

Permitir avançar e retornar entre os cards do grupo.

**RF18 — Indicador de progresso**

Apresentar a posição do card atual em relação ao total do conjunto.

**RF19 — Autoavaliação**

Após revelar a resposta, disponibilizar as ações “Rever” e “Entendi”.

**RF20 — Favoritar flashcard**

Permitir favoritar um card durante a revisão, apresentando retorno visual imediato.

**RF21 — Remover dos favoritos**

Permitir remover um card dos favoritos sem excluir seu conteúdo original.

**RF22 — Conclusão da sessão**

Apresentar uma indicação de conclusão ao final do grupo e, conforme as regras definidas, um resumo do progresso.

### 7.5. Gestão dos favoritos

**RF23 — Consulta dos favoritos**

Permitir visualizar os flashcards favoritados pelo estudante.

**RF24 — Acesso ao conteúdo original**

Permitir abrir um favorito e consultar sua pergunta, resposta e contexto de origem.

**RF25 — Persistência dos favoritos**

Manter os favoritos associados à conta do estudante entre sessões e dispositivos suportados.

**RF26 — Exclusividade por usuário**

Garantir que cada estudante visualize e gerencie apenas seus próprios favoritos.

**RF27 — Atualização dos favoritos**

Sincronizar as alterações realizadas nos favoritos em todos os pontos da plataforma em que o estado do card for apresentado.

## 8. Regras de negócio

**RN01 — Limite por solicitação:** máximo de cinco cursos ou disciplinas por solicitação. Esse limite não determina a quantidade total de grupos que poderão ser criados ao longo do tempo.

**RN02 — Geração sob demanda:** a geração deverá ocorrer somente após uma ação explícita do estudante.

**RN03 — Relação com o conteúdo de origem:** os cards deverão estar relacionados aos conteúdos educacionais utilizados como referência.

**RN04 — Independência dos grupos:** cada grupo deverá manter sua identificação e seu contexto de origem.

**RN05 — Independência dos favoritos:** favoritar ou remover um card dos favoritos não deverá alterar o grupo original.

**RN06 — Persistência:** os favoritos deverão ser persistidos. A persistência dos grupos e do progresso da sessão dependerá das definições de produto.

**RN07 — Autoavaliação:** “Rever” e “Entendi” representam a percepção do estudante, não uma avaliação formal.

**RN08 — Autonomia:** o estudante deverá conseguir revisar os cards sem depender da conclusão de outros objetos de estudo.

**RN09 — Disponibilidade:** a plataforma deverá respeitar as regras de acesso aos cursos, disciplinas e conteúdos de referência.

**RN10 — Integridade:** os identificadores de grupos e cards deverão permanecer consistentes, evitando associações incorretas.

**RN11 — Indisponibilidade da origem:** deverá existir uma regra para tratar cards associados a conteúdos que deixem de estar disponíveis.

**RN12 — Integração futura:** a experiência deverá permitir a integração com cursos e trilhas sem reconstruir a funcionalidade central.

## 9. Experiência visual e interação

### 9.1. Seleção de conteúdo

A interface deverá apresentar:

- Título da funcionalidade.
- Orientação para criação dos grupos.
- Campo de busca, quando aplicável.
- Opções de cursos ou disciplinas.
- Indicador das seleções realizadas.
- Comunicação do limite de cinco seleções.
- Ação principal para continuar ou gerar os flashcards.

As seleções deverão apresentar estados visuais distintos para opções selecionadas e não selecionadas.

### 9.2. Confirmação da criação

Após a geração bem-sucedida, a plataforma poderá apresentar uma confirmação e uma ação direta para iniciar a revisão.

### 9.3. Tela de revisão

A interface deverá contemplar:

- Cabeçalho com navegação e acesso a informações da funcionalidade.
- Indicador visual de progresso.
- Card central com a pergunta.
- Ação de reprodução em áudio, quando disponível.
- Ação para revelar a resposta.
- Ações “Rever” e “Entendi”.
- Acesso ao recurso de favoritos.

### 9.4. Área de favoritos

A área deverá apresentar os cards salvos pelo estudante, com acesso direto à revisão e identificação do curso ou disciplina de origem.

Quando não houver favoritos, deverá ser apresentado um estado vazio com orientação para favoritar cards durante as sessões de estudo.

## 10. Integração futura com cursos e trilhas

### 10.1. Inclusão como objeto de estudo

Os flashcards passarão a integrar o conjunto de objetos de estudo da Geniex:

- Resumos.
- Vídeos.
- Áudios.
- Quiz.
- Flashcards.

### 10.2. Composição da jornada

Os responsáveis pela estruturação dos cursos e trilhas deverão conseguir incluir flashcards na sequência de aprendizagem, utilizando os mecanismos de composição e publicação existentes, com os ajustes necessários.

### 10.3. Execução da atividade

O estudante deverá conseguir abrir o conjunto associado à etapa, navegar pelos cards, revelar as respostas, realizar sua autoavaliação, favoritar conteúdos e retornar à jornada.

### 10.4. Progresso e conclusão

A integração deverá respeitar o modelo de progresso existente na Geniex. A regra de conclusão deverá ser definida antes da implementação, sem confundir autoavaliação com avaliação formal.

### 10.5. Favoritos originados nas jornadas

Os cards favoritados durante cursos e trilhas deverão aparecer na área geral de favoritos, preservando o contexto de origem.

## 11. Requisitos não funcionais

- **Usabilidade:** experiência simples e intuitiva para o público estudantil.
- **Desempenho:** navegação fluida e comunicação clara dos estados de geração.
- **Responsividade:** adaptação aos dispositivos suportados pela Geniex.
- **Acessibilidade:** controles e conteúdos compatíveis com as diretrizes de acessibilidade adotadas pelo produto.
- **Persistência:** favoritos associados à conta do estudante.
- **Segurança:** respeito às permissões de acesso aos conteúdos e aos dados de cada usuário.
- **Consistência:** atualização correta dos estados de favoritos e progresso.
- **Escalabilidade:** suporte a solicitações com até cinco seleções, respeitando os limites técnicos e operacionais.
- **Manutenibilidade:** reutilização da experiência de revisão na área independente, nos cursos e nas trilhas.

## 12. Indicadores de sucesso

### 12.1. Adoção

- Quantidade de estudantes que acessam a seção.
- Percentual de estudantes ativos que utilizam flashcards.
- Quantidade de solicitações de geração.
- Quantidade de grupos gerados com sucesso.

### 12.2. Engajamento

- Quantidade média de cards revisados por sessão.
- Percentual de sessões concluídas.
- Frequência de retorno à funcionalidade.
- Distribuição das autoavaliações entre “Rever” e “Entendi”.

### 12.3. Favoritos

- Percentual de estudantes que favoritam pelo menos um card.
- Quantidade média de favoritos por estudante.
- Frequência de acesso à área de favoritos.
- Quantidade de revisões iniciadas a partir dos favoritos.

### 12.4. Integração com cursos e trilhas

- Percentual de cursos e trilhas que utilizam flashcards.
- Taxa de início das atividades.
- Taxa de conclusão das atividades.
- Frequência de favoritamento durante as jornadas.

As metas quantitativas deverão ser definidas após a identificação da linha de base.

## 13. Fora de escopo inicial

- Compartilhamento de grupos entre estudantes.
- Publicação pública de grupos criados pelos usuários.
- Curtidas, comentários e avaliações de conteúdo.
- Rankings ou competições baseados em flashcards.
- Repetição espaçada com agendamento automático.
- Geração automática de planos de estudo.
- Recomendações personalizadas de revisão.
- Estatísticas avançadas de domínio por assunto.
- Geração de cards a partir de arquivos enviados pelo estudante.
- Edição manual dos cards gerados, caso a primeira versão seja definida como uma experiência de geração e consulta.

Esses itens poderão ser avaliados em futuras evoluções.

## 14. Q&A — Perguntas e respostas

### Q&A 01 — Como os flashcards serão criados?

Serão gerados sob demanda, a partir dos cursos ou disciplinas selecionados pelo estudante.

### Q&A 02 — Quantas seleções poderão ser feitas por solicitação?

Até cinco cursos ou disciplinas. O sistema deverá impedir uma sexta seleção.

### Q&A 03 — O limite de cinco seleções limita a criação total de grupos?

Não. O limite se aplica a cada solicitação, salvo se regras adicionais forem definidas.

### Q&A 04 — Como os grupos serão organizados?

Cada grupo deverá estar associado ao curso ou à disciplina utilizado como referência.

### Q&A 05 — Será possível selecionar disciplinas diferentes na mesma solicitação?

Sim. O estudante poderá realizar até cinco seleções e consultar os grupos correspondentes.

### Q&A 06 — Quantos cards serão gerados por grupo?

**Pendente de definição.** A quantidade deverá considerar profundidade da revisão, tempo de geração, custo operacional e experiência do estudante.

### Q&A 07 — O estudante poderá editar os cards gerados?

A edição está fora do escopo mínimo proposto. A decisão deverá ser validada antes do desenvolvimento.

### Q&A 08 — Como funcionará a revisão?

O estudante visualizará a pergunta, tentará recuperar a resposta e utilizará “Mostrar resposta” para consultar a explicação.

### Q&A 09 — O que significam “Rever” e “Entendi”?

São indicadores de autoavaliação sobre a compreensão do conteúdo, não respostas de uma avaliação formal.

### Q&A 10 — O estudante poderá favoritar qualquer card?

Sim, desde que tenha acesso ao conteúdo.

### Q&A 11 — Onde os favoritos ficarão disponíveis?

Em uma área exclusiva dentro da seção Flashcards.

### Q&A 12 — O que acontece ao remover um favorito?

O card será removido da área de favoritos, mas continuará no grupo original enquanto estiver disponível.

### Q&A 13 — Os favoritos serão compartilhados entre dispositivos?

A proposta é que sejam associados à conta do estudante e persistam entre sessões e dispositivos suportados.

### Q&A 14 — Será possível acessar grupos gerados anteriormente?

**Pendente de definição.** Recomenda-se manter um histórico de grupos para permitir a retomada dos estudos.

### Q&A 15 — O progresso da sessão será salvo?

**Pendente de definição.** Recomenda-se persistir a posição e a autoavaliação para permitir a retomada de sessões interrompidas.

### Q&A 16 — O que acontece se a geração falhar em uma seleção?

O sistema deverá informar quais grupos foram gerados e quais falharam. Quando tecnicamente possível, deverá permitir uma nova tentativa sem perder os resultados concluídos.

### Q&A 17 — Os flashcards funcionarão offline?

O acesso offline está fora do escopo inicial.

### Q&A 18 — Será possível favoritar cards dentro de cursos e trilhas?

Sim, na segunda fase, com os favoritos disponíveis também na área geral.

### Q&A 19 — Como os flashcards serão incluídos nos cursos e trilhas?

Como um novo objeto de estudo, junto aos resumos, vídeos, áudios e quizzes.

### Q&A 20 — Como será registrada a conclusão de uma atividade?

A regra deverá ser definida na segunda fase, respeitando o modelo de progresso da Geniex.

### Q&A 21 — Quais conteúdos poderão ser utilizados na geração?

Os conteúdos deverão respeitar as regras de acesso e disponibilidade da plataforma. As fontes autorizadas para geração precisam ser definidas.

### Q&A 22 — Como será garantida a qualidade das respostas?

A geração deverá utilizar conteúdos de referência identificáveis e mecanismos de validação compatíveis com a solução técnica adotada.

### Q&A 23 — O que acontece se o conteúdo de origem ficar indisponível?

Será necessário definir uma regra para evitar a apresentação de conteúdos desatualizados ou sem contexto.

### Q&A 24 — As cinco seleções serão processadas simultaneamente?

A solicitação deverá aceitar até cinco seleções. O processamento poderá ocorrer em paralelo ou sequencialmente, conforme a arquitetura e os requisitos operacionais.

### Q&A 25 — Quais decisões precisam ser fechadas antes do desenvolvimento?

- Quantidade de cards por grupo.
- Fontes de conteúdo utilizadas na geração.
- Persistência e histórico dos grupos.
- Persistência do progresso da sessão.
- Possibilidade de edição dos cards gerados.
- Critérios de qualidade das respostas.
- Tratamento de falhas parciais.
- Regra de conclusão em cursos e trilhas.
- Tratamento de conteúdos indisponíveis.

## 15. Critérios gerais de aceite — Fase 1

- O estudante consegue acessar a seção Flashcards.
- Consegue selecionar cursos ou disciplinas.
- Consegue selecionar até cinco opções por solicitação.
- O sistema impede uma sexta seleção.
- Os grupos são gerados de acordo com os conteúdos selecionados.
- O estudante consegue navegar pelos cards e revelar as respostas.
- O progresso da sessão é apresentado corretamente.
- As ações “Rever” e “Entendi” funcionam conforme definido.
- O estudante consegue favoritar e remover favoritos.
- Os favoritos ficam disponíveis em uma área exclusiva.
- Os estados de carregamento, sucesso, falha e ausência de conteúdo são tratados.
- As regras de acesso são respeitadas.

## 16. Critérios gerais de aceite — Fase 2

- Os flashcards podem ser incluídos em cursos e trilhas.
- O estudante consegue acessá-los dentro da jornada correspondente.
- A experiência de revisão é consistente com a área independente.
- Os favoritos ficam disponíveis na área geral.
- O progresso e a conclusão respeitam as regras definidas para cada jornada.
- O contexto de origem dos cards é preservado.
- A inclusão de flashcards não compromete a navegação pelos demais objetos de estudo.

## 17. Decisões pendentes

Antes do desenvolvimento, deverão ser validados os seguintes pontos:

- **Quantidade de cards:** definir a quantidade gerada por grupo.
- **Fontes de conteúdo:** determinar quais conteúdos da Geniex poderão ser utilizados como referência.
- **Histórico de grupos:** decidir se os grupos gerados ficarão disponíveis para consulta posterior.
- **Progresso da sessão:** definir se a posição atual e as autoavaliações serão persistidas.
- **Edição de cards:** confirmar se os estudantes poderão editar perguntas e respostas na primeira versão.
- **Qualidade do conteúdo:** estabelecer mecanismos para reduzir erros, duplicidades e respostas sem fundamentação.
- **Falhas parciais:** definir o comportamento quando nem todos os grupos solicitados puderem ser gerados.
- **Conclusão nas jornadas:** estabelecer as regras para considerar uma atividade concluída dentro de cursos e trilhas.
- **Conteúdos indisponíveis:** definir o tratamento de cards vinculados a conteúdos removidos ou atualizados.

## 18. Resultado esperado

Disponibilizar na Geniex uma experiência de estudo por flashcards que permita aos estudantes gerar grupos personalizados a partir de cursos ou disciplinas, revisar conteúdos de maneira interativa e favoritar os cards mais relevantes para consultas posteriores.

Espera-se que a funcionalidade amplie as possibilidades de estudo autônomo, facilite a revisão dos conteúdos e fortaleça a experiência de aprendizagem, preparando a plataforma para incorporar flashcards como objetos de estudo em cursos e trilhas.
