# Jornada: Criar Lição · Celular (Plataforma Educadores)

Versão para celular da criação e edição de lições na Plataforma Educadores. O professor monta a lição em 6 etapas: configurações iniciais, disciplinas, tópicos da BNCC, conteúdos por tópico, recado para a turma e resumo para enviar ou agendar. Só a largura de celular (390 px) entra nesta jornada: em telas largas, o navegável aparece numa coluna centralizada.

- **Navegável (link público):** https://jornadas-roadmap-jg-27.vercel.app/#/p/licao-celular
- **Na plataforma:** https://jornadas-roadmap-jg-27.vercel.app/#/jornada/licao-celular
- **Figma (telas celular + handoff):** https://www.figma.com/design/neEmR2iYdkUNrop1vcazYA/Li%C3%A7%C3%A3o--Cria%C3%A7%C3%A3o---Relat%C3%B3rios
  - página "↳ Telas: Criar Lição · Celular" (99 telas de 390 px)
  - handoff do celular na página de handoff do arquivo
- **Código:** `src/prototypes/licao-celular/` · **artes:** `public/licm/`

## O que dá para fazer

1. **Criar:** grade de atividades; o card Lição abre a criação.
2. **Configurações iniciais:**
   - nome com contador de 255 caracteres;
   - abas Ensino Fundamental e Ensino Médio;
   - ano com selo de turmas marcadas;
   - turmas da Escola Edebê, com "Selecionar Todas";
   - início e término com data e hora. O término precisa ser depois do início.
3. **Disciplinas:** até 5. A 6ª mostra o aviso "Você já escolheu 5 disciplinas".
4. **Tópicos:**
   - **Abas de disciplina:** o X remove a disciplina, com confirmação; o + adiciona outra, até 5.
   - **Gaveta de tópicos selecionados:** fica em tela cheia.
   - **Busca:** por nome ou código BNCC, com destaque do termo. Quando há resultados em outros anos, aparece "Buscar em todos os anos".
   - **Filtros:** tipo de questão e anos.
   - **Unidades:**
     - chips que levam até a unidade;
     - acordeões com carregamento de 1,5 s na primeira abertura;
     - "Selecionar todos" por objeto de conhecimento;
     - árvore de subtópicos (grupos sem questões).
   - **Dicas por toque:** questões, tipos e resumos. O código BNCC é copiado no toque.
   - **Exemplos de questões:** com avaliação por estrelas.
   - **Avançar:** só com pelo menos um tópico por disciplina.
5. **Conteúdos:**
   - **Abas e tópicos:** abas por disciplina; carrossel de tópicos com os tipos de conteúdo e o total.
   - **Sequência:**
     - arrastar pela alça reordena os conteúdos;
     - o quiz de avaliação fica sempre no fim e é obrigatório;
     - cada conteúdo tem pré-visualizar, editar e remover, com aviso.
   - **Resumo:**
     - **Criar meu resumo:** seções com editor, reordenar e excluir; tempo de leitura com – e +; validação.
     - **Usar um que já criei:** acervo com busca.
     - **Usar resumo da plataforma:** seleção múltipla; os que já estão na lição aparecem marcados; fica desabilitado quando o tópico não tem resumo.
   - **Vídeo:**
     - o link é validado (fora do YouTube, não encontrado, privado);
     - prévia com título e descrição;
     - texto opcional abaixo do vídeo.
   - **Áudio:**
     - envio de MP3/MPEG de verdade: o arquivo toca no navegador;
     - erro para outros formatos;
     - acervo com player.
   - **Quiz extra:** entra na posição seguinte da sequência.
   - **Pré-visualizar lição:** lista de tópicos e conteúdos.
6. **Recado:** editor completo e dicas.
7. **Resumo:**
   - escola, ano e turmas (ver ou ocultar);
   - datas;
   - contagem "N disciplinas, N tópicos, N conteúdos e N quizzes";
   - EDITAR leva às etapas.
   - **FINALIZAR** quando o início já passou. O aviso "Lição enviada" mostra o nº de turmas.
   - **AGENDAR** quando o início é no futuro. O aviso "Lição agendada" mostra data e hora.

Em todas as etapas, a pílula "Etapa n de 6" abre a lista de etapas. O menu ☰ abre a navegação lateral.

## Atalhos (`#/p/licao-celular?screen=<id>`)

| Atalho | Tela |
|---|---|
| `criar` | Criar atividade (lição vazia) |
| `config` · `config-preenchida` · `config-em` · `config-etapas` | Configurações: vazia, preenchida, Ensino Médio, lista de etapas |
| `disciplinas` · `disciplinas-limite` | Disciplinas: vazia e com 5 escolhidas |
| `topicos` · `topicos-algebra` · `topicos-arvore` | Tópicos: padrão, abrindo Álgebra (carregamento), árvore de subtópicos |
| `topicos-busca` · `topicos-filtro-tipo` · `topicos-filtro-anos` | Busca "frações" e filtros |
| `topicos-gaveta` · `topicos-adicionar` · `topicos-remover` · `topicos-exemplos` · `topicos-erro` | Gaveta, adicionar e remover disciplina, exemplos de questões, aviso ao avançar |
| `conteudos` · `conteudos-historia` | Conteúdos (Matemática e História) |
| `conteudos-resumo` · `conteudos-plataforma` · `conteudos-criar` · `conteudos-acervo` | Fluxos do resumo |
| `conteudos-video` | Adicionar vídeo |
| `conteudos-audio` · `conteudos-audio-novo` · `conteudos-audio-acervo` | Fluxos do áudio |
| `conteudos-previa` · `conteudos-previa-licao` | Pré-visualizar resumo e lição |
| `recado` | Recado |
| `resumo` · `resumo-agendar` | Resumo com FINALIZAR e com AGENDAR |

## Estrutura

```
src/prototypes/licao-celular/
  index.tsx           # shell (barra, etapas, menu, avisos, dicas) e ATALHOS
  data.ts             # dados de exemplo (mesmos do Figma)
  logica.ts           # estado da lição, contagens, validação do YouTube, enviar × agendar
  ui.tsx              # peças: botões, checkbox, painel inferior, tela cheia, diálogo, aviso, dica por toque, editor
  telas-inicio.tsx    # Criar, Configurações, Disciplinas
  telas-topicos.tsx   # Tópicos e sobreposições
  telas-conteudos.tsx # Conteúdos (sequência com arrastar)
  sob-conteudos.tsx   # gavetas de resumo, vídeo, áudio e pré-visualizações
  telas-fim.tsx       # Recado e Resumo
  licm.css            # estilos (prefixo lm-, tokens da lib Relatórios de Trilhas)
public/licm/          # artes recortadas do Figma
```

## Decisões

- **Escopo:** só celular, no Figma e no navegável (pedido do usuário). O navegável fica dentro da plataforma, com `dispositivo: 'mobile'`.
- **Dados de exemplo:**
  - lição "Conhecendo as pirâmides", 6º ano, turmas 601 e 602, de 07/12/2026 07:30 a 14/12/2026 23:59;
  - Matemática (Pirâmides; Planificação) e História (As pirâmides do Egito).
- **"Agora" do protótipo:** 07/12/2026 às 10:00. Com início antes disso, o botão é FINALIZAR; depois, AGENDAR. O atalho `resumo-agendar` usa início em 08/12.
- **Contagens:** saem dos dados do catálogo, por isso podem diferir dos números fixos das telas do Figma. Exemplo: "Números 15 tópicos" contra 38 no Figma.
- **Catálogo:** os tópicos de Geometria e das demais disciplinas foram completados com nomes plausíveis da BNCC.
- **Interações só do protótipo:** facilitam o teste e não existem no Figma.
  - **Vídeo:** botão "Usar link de exemplo".
  - **Áudio:** botão "Usar arquivo de exemplo".
  - **Toque:** um toque executa a ação; um toque longo mostra a dica dos ícones.
  - **Exemplos de questões:** só há exemplos em "Pirâmides…" e "As pirâmides do Egito". Os outros tópicos mostram um aviso.
- **Disciplina selecionada:** o card mantém a arte colorida com anel branco. No Figma, o círculo fica branco.

## Pendências

- Validar com o time as adaptações de celular registradas no handoff do Figma.
- Os outros cards de "Criar" (Tarefa, Campeonato…) e os itens do menu ficam fora do protótipo e mostram um aviso.
