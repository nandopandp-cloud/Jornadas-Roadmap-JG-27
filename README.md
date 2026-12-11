# Squad · a plataforma nova dos Exploradores

Navegável completo da nova plataforma do estudante (Exploradores, Ensino Fundamental), do login ao fim do evento das Olimpíadas. Tudo é clicável e integrado: pontos, estrelas, ofensiva, elos e atividades mudam de verdade conforme o estudante navega.

- **Navegável:** https://jornadas-roadmap-jg-27.vercel.app/#/p/squad
- **Página da jornada:** https://jornadas-roadmap-jg-27.vercel.app/#/jornada/squad
- **Figma:** não há arquivo próprio. O navegável foi construído a partir dos 29 arquivos Figma de cada módulo, dos artefatos e dos navegáveis antigos (links na página da jornada).
- **Design system:** Yunara Seafoam (teal `#00a19a`, Nunito, cartões brancos com "degrau" de 4 px, botões em caixa alta).
- **Larguras:** 1280 (desktop), 768 (tablet) e 390 (celular). No celular a sidebar vira barra inferior (Início, Escolas, Planetas, Batalhas, Mais).

## Como navegar

- `#/p/squad` é o **primeiro acesso**: login → onboarding com a escolha da nação → Home (com o convite para a Base da Nação). `?screen=entrada-retorno` simula quem já tem nação (login → Home). O botão **PREENCHER**, na dica do protótipo, completa e-mail e senha.
- `#/p/squad?screen=<módulo>` abre um módulo já logado; `#/p/squad?screen=<módulo>.<tela>` abre uma tela ou estado específico, com dados coerentes.
- Atalhos especiais: `entrada` (login), `primeiro-acesso` (onboarding), `olimpiadas-ligadas` (evento ligado).
- **Chave "Protótipo"** (canto inferior esquerdo; no celular, aba na borda esquerda):
  - Olimpíadas ligadas/desligadas e a fase do evento (abertura, aberta, fechada, finais, venceu, perdeu);
  - Liga das Estrelas ativa/inativa (sem liga, a Home mostra o Treino surpresa);
  - "Depois do evento" (ranking final das Olimpíadas na sidebar).

## Módulos e atalhos (864 no total)

| Módulo | Atalhos | O que tem |
|---|---|---|
| login | 37 | e-mail e senha, código de ícones, esqueci a senha, erros, bloqueio |
| onboarding | 11 | abertura, escolha da nação, avatar, boas-vindas |
| home | 16 | carrossel 3D de planetas por galáxia, atividades, Galáxia dos Campeões, Liga |
| escolas | 17 | em andamento / finalizadas, busca, filtros, ordenação, nota liberada |
| prova-genial | 43 | missão, questões, poderes, antifraude, tempo, conexão, resultado |
| tarefas | 18 | tópicos com quiz, resultado, avaliação |
| raio-x | 25 | missão em tela cheia, progresso, pendências, revisão |
| redacao | 58 | editor com rascunho, ditado, arquivo, foto, correção por IA e revisão do professor |
| projetos | 40 | etapas T1–T4, quiz de tópico, grupo (conteúdos, mural, tarefas) |
| planetas | 33 | galáxias, lista, trilha de níveis, missões, recompensas |
| cronograma | 19 | Planeta Terra por bimestre, liberação por data e por condição |
| licao | 28 | tópicos, imagem, resumo, vídeo, áudio, quiz, resultado |
| narrativas | 31 | busca, planetas, leitor com capítulos e quiz |
| biblioteca | 36 | disciplinas, assuntos, tópicos, leitor de resumo, treino |
| alfabetizacao | 32 | Planeta Alfa: diálogo com karaokê, trilha, 23 missões por nível |
| treinos | 43 | roleta, disciplinas, tópicos, vitrine com todos os tipos de questão |
| desafio | 35 | Desafio Adaptativo: ciclos, níveis, missão, ranking |
| batalhas | 52 | Vs. e Solo, oponentes, quiz, resultados, revanche, ranking |
| campeonato | 34 | página, tópicos, partida, resultados, ranking |
| olimpiadas | 35 | onboarding do evento, arena, roleta, quiz, classificação, fim e pós-evento |
| liga | 38 | missões, ranking, pódio das nações, baú, fim de temporada |
| galaxia | 30 | 6 elos, baú em tela cheia, cartas, panorama |
| poderes | 20 | página e área de treino dos 3 poderes |
| base | 14 | Base da Nação: histórias, habilidades, leitor |
| edu | 20 | página do Edu e painel lateral (dica dentro de questões) |
| lojinha | 8 | a Lojinha existente, embutida e ligada aos pontos da Squad |
| perfil | 29 | perfil, vitrine de medalhas, editor de avatar |
| conquistas | 33 | conquistas, medalhas, cenários, cartas |
| ofensiva | 29 | página, balão do topo, modais de dia e de desafio, bloqueios |

## Decisões

- **Biblioteca com conteúdo genérico:** todo assunto sem conteúdo escrito recebe tópicos de demonstração (`modulos/biblioteca/generico.ts`): resumo de 6 seções + treino de 5 questões (múltipla, V/F, ordenar, relacione, classificar). 7º–9º anos criados nas disciplinas que só tinham o 6º. Total: 137 assuntos, 497 tópicos. Não existe mais estado "Em breve".

- **OCR na Redação:** fotos e PDF são lidos de verdade (tesseract.js em português + pdfjs-dist; PDF escaneado vira imagem e passa pelo OCR). Se falhar, mostra a transcrição de exemplo com selo.

- **Sidebar (desktop):** o ☰ expande/recolhe a própria sidebar (84 px só ícones com dica ↔ 260 px com logo, rótulos e as legendas Destaques / Sua trilha), empurrando o conteúdo. Tablet e celular usam a gaveta.
- **Captura real:** tudo que envolve câmera ou microfone usa o que o estudante faz de verdade (APIs nativas do navegador, `nucleo/captura.ts`): ditado da Redação, do Edu, da resposta por voz do Quiz e da T3 de Projetos (Web Speech API, pt-BR); gravação real na questão de fluência, com player; câmera real para fotografar a redação; QR Code da carteirinha lido pela câmera (BarcodeDetector); texto real de arquivos .txt e .docx; anexos de Projetos com nome, tamanho e prévia reais.
- **Avatar:** editor segue a versão nova do Figma (página "Handoff: Perfil": 4 abas Personagem, Pets, Efeitos, Fundo); efeitos têm micro animação de entrada e loop na prévia. O avatar do topo mostra o rosto.
- **Avatar por nação:** editor de avatar, banner, avatar do topo e Lojinha embutida mostram só os itens da nação do estudante (+ neutros). Atalhos `perfil.avatar-astra|yugen|natuur`, `perfil.avatar-astra-pets|efeitos`, `perfil.avatar-yugen-pets|efeitos`, `lojinha.avatares-astra|yugen|natuur`.
- **Assets do Drive** ([pasta](https://drive.google.com/drive/folders/1tBUXfW-BSONi5DKk9d6-JMCiLTnflTc5)): convertidos para webp em `public/squad/drive/`. Cada nação tem 12 personagens (armadura comum/camuflado/guerreiro = Comum, pijamas = Raro, férias = Lendário, fantasias = Especial e bloqueadas), as suas Yunaras, os seus efeitos de background e o fundo "Espaço <nação>". A armadura comum do Drive é o explorador padrão de cada nação. As camadas 16:9 "-perfil" ficaram guardadas, mas a tela usa o personagem isolado (encaixa no layout atual). Os rascunhos ficaram de fora.
- **Cenários (Conquistas):** os planetas Artes e Esportes entram com 12 cenários cada (todos bloqueados). Eventos foram agrupados em Nações, Elos 2025/2024, Olimpíadas 2024, Datas comemorativas, Lugares, Reinos e as 6 profissões, com uma parte já conquistada para mostrar os dois estados. Os fundos de elo da Galáxia dos Campeões continuam os atuais (os do Drive são cenas completas e ficam só como cenários).
- **Sidebar:** Lojinha no grupo Destaques.
- **Planetas:** o carrossel mostra o mesmo planeta 3D girando da Home (sem arrastar); clicar nele leva direto à trilha; cabeçalho da trilha refeito pelo frame "Planetas | Nível - Trilha Início".
- **Pontos (regra única):** todo quiz, em qualquer modalidade (batalhas, treinos, biblioteca, narrativas, lição, Olimpíadas, Prova Genial, Raio-X), vale 10 pts por acerto e +10 de bônus quando acerta todas; parcial vale metade. Fica em `nucleo/regras.ts`.
- **Estrelas da Liga:** vêm só das missões da área da Liga; `premiar()` ignora estrelas fora dela (`liga: true`). No ranking, cada aluno tem 0 a 400 estrelas, de 100 em 100, e o total de cada nação é a soma delas. O pódio das nações segue o Figma (nação em 1º comemora com o punho erguido).
- **Pré-batalha:** a nave ocupa todo o espaço entre o topo e o rodapé, como no Figma.
- **Narrativas · escolher planeta:** céu da galáxia em toda a área, o planeta chega ao centro, as nuvens sobem até cobrir tudo e depois se abrem sobre a página do planeta.
- **Teclado no quiz:** A, B, C, D marcam a alternativa (Enter responde), em todos os quizzes de múltipla escolha.
- **Arena (Olimpíadas):** a roleta do Desafio para sozinha em 5 s, com contagem no botão; o traje dourado do onboarding só flutua (sem giro).

- **Uma conta só:** Franciscleudo, 6º ano A da Escola Edebê, nação Natuur, 245.800 pts (para casar com os preços da Lojinha), ofensiva de 12 dias.
- **Olimpíadas = modo evento:** com o evento ligado, a sidebar mostra só Página inicial e Classificação, o topo só o usuário, e qualquer navegação para outro módulo volta à Arena com o aviso "Durante as Olimpíadas, só a Arena está aberta". Os pontos da Arena não entram nos pontos gerais.
- **Lojinha integrada:** a pílula de pontos do topo abre a Lojinha; resgates descontam dos pontos da Squad. A vitrine vende os MESMOS itens do editor de avatar (assets do Drive da nação do explorador): pijamas e férias (Avatares), Yunaras (Pets), efeitos de background (Personalização) e Planeta da nação + Lugares e Reinos (Backgrounds); cards, personalização e recompensas físicas seguem da jornada da Lojinha. Resgatou, libera no editor. Já vêm liberados: o explorador e as armaduras, a 1ª Yunara e o 1º efeito de cada nação, Espaço, Base da Nação e Arena. O estado da Lojinha é guardado por nação (`c.mods['lojinha-<nação>']`). Lugares e Reinos saíram das Conquistas (agora são da Lojinha).
- **Onboarding das nações:** o explorador fica de pé no chão do cenário (sem flutuar).
- **Olimpíadas · ranking das nações:** igual ao Figma (frame 12397:153059): bandeiras em arte, pontos dentro do pano, personagens grandes saindo da borda de baixo.
- **Pontos e prêmios:** tudo passa por `premiar()` (pontos, estrelas, elo, liga e ofensiva do dia). A primeira atividade do dia abre o modal da ofensiva quando o estudante sai da tela cheia.
- **Escolas:** atividades abertas de Escolas mantêm Escolas marcada na navegação; o VOLTAR retorna ao card de origem.
- **Poderes:** a conta começa com 2 de cada (Luz Cósmica, Missão Arriscada, Cartas da Verdade). Máximo de 2 por prova, um por questão.
- **Prova Genial:** a 1ª saída da tela dá aviso, a 2ª alerta de bloqueio, a 3ª bloqueia e envia sem prêmio. Missão Arriscada tira o valor da questão ao errar (e não o dobro, como no Figma).
- **Batalhas:** só os pontos dos acertos (+ bônus); vencer ou empatar não dá pontos extras nem estrelas. Missão Arriscada (Prova Genial): +10 ao acertar, −10 ao errar.
- **Galáxia dos Campeões:** o elo sobe um nível a cada baú aberto.
- **Planeta Terra (cronograma):** 4 níveis, um por bimestre; hoje simulado em 11/12/2026, com seletor de data na trilha.
- **Desafio Adaptativo:** a entrada por Escolas abre sempre "Grande viagem ao Egito", como no Figma.
- **Redação:** o envio libera com 300 caracteres (a mesma medida da barra de tamanho; a dica diz quantos faltam) e sem trechos "[… complete aqui …]"; rascunho salvo automaticamente; a IA corrige na hora e o professor "revisa" 15 s depois.

## Estrutura do código (`src/prototypes/squad`)

- `index.tsx`: atalhos e palco. `modulos.ts`: registro dos módulos (carregamento sob demanda).
- `nucleo/`: estado da conta (`estado.tsx`, `useSquad`, `useModulo`, `premiar`, `setOlimpiadas`), dados iniciais (`dados.ts`), kit de UI Yunara (`ui.tsx`) e tokens/estilos (`squad.css`).
- `casca/Casca.tsx`: sidebar, topo, menu expandido, navegação inferior, popovers e a chave "Protótipo".
- `quiz/`: motor de quiz compartilhado (8 tipos de questão, `banco.ts`, `LEIA-ME.md`).
- `modulos/<id>/`: um módulo por pasta, cada um exporta o componente e `TELAS`.
- Artes em `public/squad/<módulo>/` (webp/svg).

## Pendências

- Artes faltantes por nação (Figma): personagens além do explorador, pets, efeitos, trajes/pets/cenários da Lojinha e traje de Halloween para Astra e Yugen; banners da Lojinha seguem com arte Natuur.
- O ditado depende do navegador (Chrome/Edge/Safari; Firefox não tem). A leitura de QR depende do BarcodeDetector (Chrome; nos demais aparece "Simular leitura").

- Pontos da Arena das Olimpíadas × pontos gerais: o spec deixa em aberto (hoje não somam).
- Artes que faltaram: caixa de presente do resgate das Olimpíadas (emoji), faixa da Home do Desafio, ícone de Ciências da Natureza (hexágono em CSS).
- Modais de "bloqueio usado" e "recomeçou" da ofensiva só aparecem por atalho (não há troca real de dia).
- "Você se saiu bem em" da Lição não foi implementado; o vídeo da Lição é simulado.
- A armadura do Planeta Alfa ainda não entra no inventário do Perfil.
