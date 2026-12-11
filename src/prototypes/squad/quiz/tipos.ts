// Contrato do motor de questões da Squad (usado por Treinos, Desafio, Planetas, Narrativas, Lição, Prova Genial, Batalhas…).
// NÃO mude estas assinaturas sem avisar: vários módulos dependem delas.
// Só ACRESCENTAMOS campos opcionais (nunca removemos nem renomeamos).
import type { ReactNode } from 'react'

export type Alternativa = { id: string; texto: string; img?: string }

/** campos opcionais aceitos por qualquer tipo de questão */
export type QuestaoComum = {
  /** texto de apoio mostrado ANTES da imagem (o enunciado/pergunta vem depois dela) */
  apoio?: string
  /** imagem do enunciado (caminho de public/squad, ex.: 'quiz/exemplos/casa') */
  img?: string
  /** legenda “Fonte da imagem: …” */
  fonte?: string
  /** nome do tópico (aparece no card Tópico da Conclusão) */
  topico?: string
}

export type Questao = QuestaoComum &
  (
    | { id: string; tipo: 'multipla'; enunciado: string; img?: string; alternativas: Alternativa[]; correta: string; solucao?: string; disciplina?: string }
    | {
        id: string
        tipo: 'verdadeiro-falso'
        enunciado: string
        /** 1 afirmação = dois cards grandes (Verdadeiro / Falso); várias = uma linha V/F por afirmação */
        afirmacoes: { id: string; texto: string; verdadeira: boolean }[]
        solucao?: string
        disciplina?: string
      }
    | {
        id: string
        tipo: 'relacione'
        enunciado: string
        /** imgEsquerda/imgDireita = “correlacione por coluna” com imagens */
        pares: { id: string; esquerda: string; direita: string; imgEsquerda?: string; imgDireita?: string }[]
        solucao?: string
        disciplina?: string
      }
    | {
        id: string
        tipo: 'ordenar'
        enunciado: string
        itens: { id: string; texto: string; img?: string }[]
        /** ids na ordem certa */
        ordem: string[]
        /** 'frase' = banco de palavras + linha de resposta (montar frase); 'lista' = linhas arrastáveis (padrão) */
        modo?: 'frase' | 'lista'
        solucao?: string
        disciplina?: string
      }
    | {
        id: string
        tipo: 'classificar'
        enunciado: string
        grupos: { id: string; nome: string }[]
        itens: { id: string; texto: string; grupo: string; img?: string }[]
        solucao?: string
        disciplina?: string
      }
    | {
        id: string
        tipo: 'discursiva'
        enunciado: string
        /** palavras-chave que a "IA" procura para dar retorno (use "a|b" para sinônimos) */
        chaves: string[]
        /** obsoleto: o microfone agora transcreve de verdade o que o estudante fala (campo ignorado) */
        exemploFala?: string
        solucao?: string
        disciplina?: string
      }
    | {
        id: string
        tipo: 'fluencia'
        enunciado: string
        /** o que o estudante deve ler em voz alta */
        texto: string
        /** 'palavra' | 'duas-palavras' | 'frase' | 'texto' | 'dialogo' | 'entonacao' */
        modelo?: string
        /** cards de imagem com rótulo (modelo duas-palavras) */
        imagens?: { img: string; rotulo: string }[]
        /** força o estado “Sem acesso ao microfone” (demonstração) */
        micNegado?: boolean
        solucao?: string
        disciplina?: string
      }
    | {
        id: string
        tipo: 'ditado'
        enunciado: string
        /** o que é falado (letra, palavra ou frase) */
        resposta: string
        nivel: 'letra' | 'palavra' | 'frase'
        solucao?: string
        disciplina?: string
      }
  )

export type TipoQuestao = Questao['tipo']

export type RespostaQuiz = {
  questao: string
  certa: boolean
  parcial?: boolean
  pontos: number
  /** fluência: a gravação real do estudante (URL local do blob e duração) */
  gravacao?: { url: string; segundos: number }
  /** fluência: transcrição real do que foi lido, quando disponível */
  transcricao?: string
}

/** `pontos` já inclui o `bonus` (acertou todas) */
export type ResultadoQuiz = { acertos: number; total: number; pontos: number; bonus: number; respostas: RespostaQuiz[] }

/** estado vivo do quiz, entregue ao `subcabecalho` */
export type EstadoQuiz = { indice: number; total: number; respondidas: number; acertos: number; pontos: number }

export type QuizProps = {
  questoes: Questao[]
  /** título no cabeçalho (ex.: "Treino · Frações") */
  titulo: string
  /** subtítulo/etiqueta (disciplina, planeta…) */
  etiqueta?: string
  /** 'treino' = feedback a cada questão (padrão); 'avaliacao' = sem correção até o fim (Prova Genial, Raio-x) */
  modo?: 'treino' | 'avaliacao'
  /** pontos por acerto (padrão 10, regra única da plataforma em nucleo/regras.ts; parcial vale metade) */
  pontosPorAcerto?: number
  /** bônus por acertar todas as questões (padrão 10) */
  bonusPerfeito?: number
  /** fechar/sair no meio (pergunta antes de sair) */
  aoSair: () => void
  /** fim do quiz. Se `semConclusao` for falso (padrão), a tela de Conclusão do motor aparece antes e chama aoTerminar no botão final */
  aoTerminar: (r: ResultadoQuiz) => void
  semConclusao?: boolean
  /** texto do botão final da Conclusão (padrão "CONTINUAR") */
  rotuloFinal?: string
  /** soma os pontos no núcleo via premiar() (padrão true) */
  premiar?: boolean

  /* ---------- opcionais acrescentados pelo motor completo ---------- */
  /** nome do tópico no card “Tópico” da Conclusão (padrão: topico da 1ª questão, etiqueta ou título) */
  topico?: string
  /** faixa extra abaixo do cabeçalho (ex.: Desafio: cenário + contador de recursos). Recebe o estado vivo. */
  subcabecalho?: (e: EstadoQuiz) => ReactNode
  /** chamado a cada questão respondida (no modo treino, quando o feedback aparece) */
  aoResponder?: (r: RespostaQuiz, indice: number) => void
  /** mostra no menu ⋯ a seção “Protótipo” (acertar/errar as restantes) para testar fluxos longos */
  demo?: boolean
  /** questão inicial (0 = primeira) — útil para abrir uma questão isolada */
  inicio?: number
  /** atalho de protótipo: marca estas respostas (na ordem das questões) e abre direto na Conclusão */
  previa?: ('certa' | 'errada' | 'parcial')[]
}
