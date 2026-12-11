# Motor de questões (quiz) · Squad

Motor compartilhado por Treinos, Desafio Adaptativo, Planetas, Narrativas, Lição, Prova Genial, Batalhas etc.
O quiz ocupa a tela toda: ele chama `useTelaCheia()` sozinho e se posiciona por cima da área de conteúdo.
Renderize `<Quiz>` como única coisa da tela do seu módulo (sem `sq-pagina` em volta é o ideal).

## Import

```tsx
import { Quiz, type Questao, type ResultadoQuiz } from '../../quiz'
import { sortear, BANCO, EXEMPLOS } from '../../quiz/banco'
```

## Exemplo mínimo

```tsx
const questoes = useMemo(() => sortear('matematica', 5), [])

<Quiz
  questoes={questoes}
  titulo="Treino · Frações"          // vai no motivo do premiar() e no card Tópico (se não houver `topico`)
  topico="Frações"                   // opcional: card “Tópico” da Conclusão
  rotuloFinal="Voltar para Treinos"  // botão primário da Conclusão (padrão “Continuar”)
  aoSair={() => voltar()}            // ← / ESC → modal “Vai sair do quiz?” → SAIR
  aoTerminar={(r) => tela('fim', { acertos: r.acertos })} // botão final da Conclusão
/>
```

## Props (`QuizProps` em `quiz/tipos.ts`)

| Prop | Padrão | O que faz |
|---|---|---|
| `questoes` | — | lista de `Questao` |
| `titulo` | — | motivo do prêmio; card Tópico se faltar `topico` |
| `etiqueta` | — | (opcional) usado no card Tópico se faltar `topico` |
| `modo` | `'treino'` | `'avaliacao'` = sem feedback até o fim (Prova Genial, Raio-x); a correção aparece na Conclusão/Revisão |
| `pontosPorAcerto` | `10` | parcial (discursiva) vale metade |
| `bonusPerfeito` | `10` | somado quando acerta todas as questões |
| `aoSair` | — | sair no meio (após confirmação) |
| `aoTerminar(r)` | — | chamado pelo botão final da Conclusão (ou direto no fim, se `semConclusao`) |
| `semConclusao` | `false` | pula a Conclusão do motor (o módulo mostra a sua) |
| `rotuloFinal` | `'Continuar'` | texto do botão primário da Conclusão |
| `premiar` | `true` | soma os pontos via `premiar()` do núcleo ao terminar |
| `topico` | — | **novo** · texto do card “Tópico” |
| `subcabecalho(e)` | — | **novo** · faixa abaixo do cabeçalho; recebe `{ indice, total, respondidas, acertos, pontos }` (ex.: Desafio: cenário + contador de recursos) |
| `aoResponder(r, i)` | — | **novo** · a cada questão respondida (`{ questao, certa, parcial?, pontos }`) |
| `demo` | `false` | **novo** · menu ⋯ ganha “Protótipo: Acertar/Errar as restantes” (testar fluxos longos) |
| `inicio` | `0` | **novo** · índice da questão inicial |
| `previa` | — | **novo** · atalho de protótipo: `['certa','errada',…]` abre direto na Conclusão com essas respostas |

`ResultadoQuiz = { acertos, total, pontos, respostas: { questao, certa, parcial?, pontos }[] }`

## Tipos de questão (`Questao`)

Campos comuns opcionais em todos: `apoio` (texto antes da imagem), `img`, `fonte` (“Fonte da imagem: …”), `topico`, `solucao`, `disciplina`.
Imagens: caminho de `public/squad` sem extensão (ex.: `'quiz/exemplos/casa'`).

| `tipo` | Campos | Observação |
|---|---|---|
| `multipla` | `alternativas[{id,texto,img?}]`, `correta` | 3 variantes automáticas: só texto, com `img` no enunciado, alternativas com `img` (2 alternativas = classificação binária) |
| `verdadeiro-falso` | `afirmacoes[{id,texto,verdadeira}]` | 1 afirmação = cards Verdadeiro/Falso; várias = linha V/F por afirmação |
| `relacione` | `pares[{id,esquerda,direita,imgEsquerda?,imgDireita?}]` | pares numerados e coloridos; coluna direita embaralhada; com `imgEsquerda` vira “correlacione por coluna” |
| `ordenar` | `itens[{id,texto,img?}]`, `ordem`, `modo?` | `'lista'` (padrão) = linhas arrastáveis (alça ⋮⋮ ou setas ↑↓); `'frase'` = banco de palavras + linha (clique, arraste ou ←→) |
| `classificar` | `grupos[{id,nome}]`, `itens[{id,texto,grupo,img?}]` | cada item escolhe um grupo (correlacione por linha) |
| `discursiva` | `chaves[]`, `exemploFala?` | “IA” simulada: % de chaves encontradas → acerto (≥60%), parcial, erro + retorno personalizado. Sinônimos com `'a|b'`. **Responder por voz** = ditado real (`useFala` de `nucleo/captura`): parcial ao vivo e o trecho final anexado ao que já estava escrito, exatamente como reconhecido. Erros reais viram toast (`MSG_ERRO`). `exemploFala` é ignorado |
| `fluencia` | `texto`, `modelo?`, `imagens?`, `micNegado?` | modelos `palavra`, `duas-palavras`, `frase`, `texto`, `dialogo`, `entonacao`. Gravação **real** (`useGravador`): ondas pelo volume do microfone, tempo, depois player para ouvir + GRAVAR DE NOVO / ENVIAR. Em paralelo, ditado real mostra a transcrição. Correção: com transcrição, ≥70% das palavras esperadas = certa; sem transcrição, o resultado é uma **avaliação de exemplo** (alterna certa → errada → não compreendido) e o rodapé avisa isso. `RespostaQuiz.gravacao {url, segundos}` e `transcricao` guardam a captura real |
| `ditado` | `resposta`, `nivel` | `letra` / `palavra` (uma caixa por letra) / `frase`. Áudio por `speechSynthesis` pt-BR; sem voz, mostra o texto |

## Banco (`quiz/banco.ts`)

- `BANCO: Record<string, Questao[]>` — `matematica`, `portugues`, `ciencias`, `historia`, `geografia`, `ingles`, `artes` (8+ cada), `educacao-fisica`, `socioemocional`, `espanhol` (6 cada) e `alfabetizacao` (exemplos do Figma).
- `sortear(disciplina, n, tipos?)` — aceita nome com acento (“Ciências da Natureza”) ou id; completa com outras disciplinas se faltar; disciplina sem banco = mistura.
- `EXEMPLOS` / `VITRINE` — um exemplo do Figma por tipo/variante. Vitrine navegável: `#/p/squad?screen=treinos.tipos-de-questao`.

## Atalhos de teclado no quiz

`M`/`E` Edubot (`abrirPainel('edu')`) · `R` Reportar · `ENTER` Responder/Continuar · `ESC` Sair.
