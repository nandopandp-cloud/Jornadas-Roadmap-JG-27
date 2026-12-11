// Dados de exemplo dos Treinos (Figma gNbLHckTfhK4VM7IZ7Jr9c): disciplinas, roleta e árvore de tópicos.

export type Disciplina = { id: string; nome: string; cor: string; arte: string }

export const DISCIPLINAS: Disciplina[] = [
  { id: 'matematica', nome: 'Matemática', cor: '#d31510', arte: 'treinos/disciplinas/matematica' },
  { id: 'portugues', nome: 'Português', cor: '#e46f00', arte: 'treinos/disciplinas/portugues' },
  { id: 'historia', nome: 'História', cor: '#d8a31c', arte: 'treinos/disciplinas/historia' },
  { id: 'ciencias-da-natureza', nome: 'Ciências da Natureza', cor: '#008f5d', arte: 'treinos/disciplinas/ciencias-da-natureza' },
  { id: 'ingles', nome: 'Inglês', cor: '#00a19a', arte: 'treinos/disciplinas/ingles' },
  { id: 'geografia', nome: 'Geografia', cor: '#3892f3', arte: 'treinos/disciplinas/geografia' },
  { id: 'socioemocional', nome: 'Socioemocional', cor: '#0265dc', arte: 'treinos/disciplinas/socioemocional' },
  { id: 'artes', nome: 'Artes', cor: '#c82269', arte: 'treinos/disciplinas/artes' },
  { id: 'educacao-fisica', nome: 'Educação Física', cor: '#e46f00', arte: 'treinos/disciplinas/educacao-fisica' },
  { id: 'espanhol', nome: 'Espanhol', cor: '#d8a31c', arte: 'treinos/disciplinas/espanhol' },
]
export const DISC = Object.fromEntries(DISCIPLINAS.map((d) => [d.id, d])) as Record<string, Disciplina>

export const ANOS = ['6º', '7º', '8º', '9º']

/** pares da roleta do Treino surpresa (ordem do Figma) */
export type ParRoleta = { disciplina: string; topico: string; cor: string }
export const ROLETA: ParRoleta[] = [
  { disciplina: 'Matemática', topico: 'Frações', cor: '#d31510' },
  { disciplina: 'Português', topico: 'Interpretação de texto', cor: '#e46f00' },
  { disciplina: 'História', topico: 'Brasil Colônia', cor: '#d8a31c' },
  { disciplina: 'Ciências da Natureza', topico: 'Sistema solar', cor: '#008f5d' },
  { disciplina: 'Inglês', topico: 'Verbo to be', cor: '#00a19a' },
  { disciplina: 'Geografia', topico: 'Relevo e clima', cor: '#3892f3' },
  { disciplina: 'Socioemocional', topico: 'Trabalho em equipe', cor: '#0265dc' },
  { disciplina: 'Alfabetização', topico: 'Sílabas', cor: '#7b3fe4' },
  { disciplina: 'Cidadania', topico: 'Direitos e deveres', cor: '#5f6b7a' },
  { disciplina: 'Ensino Religioso', topico: 'Diversidade cultural', cor: '#a8693a' },
  { disciplina: 'Artes', topico: 'Cores e formas', cor: '#c82269' },
  { disciplina: 'Educação Física', topico: 'Esportes coletivos', cor: '#e46f00' },
  { disciplina: 'Biologia', topico: 'Células', cor: '#2e9e4f' },
  { disciplina: 'Física', topico: 'Energia e movimento', cor: '#1f63c2' },
  { disciplina: 'Filosofia', topico: 'O que é ética?', cor: '#6e32c9' },
  { disciplina: 'Espanhol', topico: 'Saludos e apresentações', cor: '#d8a31c' },
  { disciplina: 'Sociologia', topico: 'Vida em sociedade', cor: '#8a3b12' },
  { disciplina: 'Química', topico: 'Tabela periódica', cor: '#8a3ffc' },
]

/* ------------------------------------------------------------------ árvore de tópicos */
export type Topico = { id: string; nome: string; filhos?: Topico[] }
export type Unidade = { id: string; nome: string; topicos: Topico[] }

const t = (nome: string, filhos?: (string | Topico)[]): Topico => ({
  id: nome
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, ''),
  nome,
  filhos: filhos?.map((f) => (typeof f === 'string' ? t(f) : f)),
})
const u = (nome: string, topicos: (string | Topico)[]): Unidade => ({ id: t(nome).id, nome, topicos: topicos.map((x) => (typeof x === 'string' ? t(x) : x)) })

const PORCENTAGEM = t('Porcentagem', [
  'Porcentagem e frações',
  'Calcular a porcentagem de um valor',
  t('Descontos', ['Desconto simples', 'Desconto em promoções', 'Desconto progressivo']),
  'Acréscimos e aumentos',
  'Porcentagem no dia a dia',
  'Gráficos com porcentagem',
  'Comparar porcentagens',
])

export const ARVORE: Record<string, Unidade[]> = {
  matematica: [
    u('Números e operações', [
      'Frações',
      'Números decimais',
      PORCENTAGEM,
      'Multiplicação e divisão',
      t('Potenciação', ['Potências de base 10', 'Quadrados e cubos', 'Propriedades das potências']),
      'Números primos',
      'Divisibilidade',
      'Radiciação',
      'MMC',
      'MDC',
      'Arredondamento',
      'Ordem crescente e decrescente',
      'Números racionais',
      'Comparação de frações',
      'Operações com decimais',
      'Estimativa e cálculo mental',
    ]),
    u('Álgebra', ['Números negativos', 'Expressões numéricas', t('Razão e proporção', ['Razão', 'Proporção', 'Escala']), 'Regra de três', 'Equações do 1º grau', 'Sequências']),
    u('Geometria', [t('Geometria plana', ['Polígonos', 'Triângulos', 'Quadriláteros']), 'Ângulos', 'Sólidos geométricos', 'Simetria', 'Plano cartesiano']),
    u('Grandezas e medidas', ['Perímetro e área', 'Volume e capacidade', 'Medidas de tempo', 'Sistema monetário', 'Unidades de comprimento']),
    u('Estatística', ['Gráficos e tabelas', t('Probabilidade', ['Chance de um evento', 'Experimentos aleatórios']), 'Média aritmética', 'Pesquisa estatística']),
    u('Raciocínio lógico', ['Sequências lógicas', 'Problemas de lógica', 'Padrões e regularidades']),
  ],
  portugues: [
    u('Leitura e interpretação', ['Interpretação de texto', 'Inferência', 'Tema e assunto', t('Gêneros textuais', ['Conto', 'Fábula', 'Notícia', 'Poema'])]),
    u('Gramática', [t('Classes de palavras', ['Substantivo', 'Adjetivo', 'Verbo', 'Advérbio']), 'Frase e oração', 'Concordância', 'Pontuação']),
    u('Ortografia', ['Acentuação', 'Plural', 'Uso de S e Z', 'Sílaba tônica']),
    u('Produção de texto', ['Paragrafação', 'Coesão', 'Figuras de linguagem']),
  ],
  historia: [
    u('Tempo e fontes', ['Linha do tempo', 'Fontes históricas', 'Pré-História']),
    u('Antiguidade', [t('Egito Antigo', ['Faraós', 'Pirâmides', 'Rio Nilo']), 'Mesopotâmia', 'Grécia Antiga', 'Roma Antiga']),
    u('Brasil', ['Povos indígenas', 'Brasil Colônia', 'Independência', 'República Velha']),
  ],
  'ciencias-da-natureza': [
    u('Terra e Universo', ['Sistema solar', 'A Lua', 'Camadas da Terra', 'Rochas e minerais']),
    u('Vida e evolução', [t('Corpo humano', ['Sistema digestório', 'Sistema respiratório', 'Sistema nervoso']), 'Células', 'Plantas', 'Vertebrados e invertebrados']),
    u('Matéria e energia', ['Misturas', 'Separação de misturas', 'Fotossíntese', 'Transformações químicas']),
  ],
  ingles: [
    u('Grammar', ['Verbo to be', 'Plural', 'Simple present', 'Pronouns']),
    u('Vocabulary', ['Colors', 'Animals', 'Family', 'School objects']),
    u('Communication', ['Greetings', 'Numbers', 'Days of the week']),
  ],
  geografia: [
    u('O planeta Terra', ['Estrutura da Terra', 'Relevo e clima', 'Tempo e clima', 'Oceanos']),
    u('Cartografia', ['Orientação', 'Coordenadas geográficas', 'Escalas geográficas', 'Mapas e legendas']),
    u('Sociedade e natureza', ['Recursos naturais', 'Continentes', 'Paisagem']),
  ],
  socioemocional: [
    u('Autoconhecimento', ['Emoções', 'Autoestima', 'Autocontrole']),
    u('Convivência', ['Trabalho em equipe', 'Empatia', 'Resolução de conflitos']),
  ],
  artes: [
    u('Artes visuais', ['Cores', 'Cores e formas', 'Artistas', 'Arte urbana', 'Modernismo']),
    u('Música e teatro', ['Música', 'Teatro', 'História da arte']),
  ],
  'educacao-fisica': [
    u('Esportes', ['Esportes coletivos', 'Tipos de esporte', 'Regras e fair play']),
    u('Corpo e saúde', ['Saúde', 'Alongamento', 'Jogos e brincadeiras']),
  ],
  espanhol: [
    u('Comunicación', ['Saludos y presentaciones', 'Números', 'La familia']),
    u('Vocabulario', ['Vocabulario', 'Colores', 'Falsos amigos']),
  ],
}

/** todos os tópicos de uma disciplina (achatados), com o caminho até eles */
export function todosTopicos(disc: string): { topico: Topico; caminho: Topico[]; unidade: Unidade }[] {
  const r: { topico: Topico; caminho: Topico[]; unidade: Unidade }[] = []
  const anda = (l: Topico[], caminho: Topico[], unidade: Unidade) =>
    l.forEach((x) => {
      r.push({ topico: x, caminho, unidade })
      if (x.filhos) anda(x.filhos, [...caminho, x], unidade)
    })
  ;(ARVORE[disc] ?? []).forEach((un) => anda(un.topicos, [], un))
  return r
}

/** acha um tópico pelo id dentro da disciplina */
export function acharTopico(disc: string, id: string) {
  return todosTopicos(disc).find((x) => x.topico.id === id)
}

/** "Frações" → "fracoes" (comparação em buscas) */
export const simples = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
