// Dados de exemplo das Olimpíadas Intergalácticas (Arena) — os mesmos do Figma 4XsJcPtPTRrw398rSccCXD.
import type { Questao } from '../../quiz'

export type NacaoId = 'natuur' | 'yugen' | 'astra'

export const NACOES: Record<NacaoId, { nome: string; cor: string; cor2: string; claro: string; emblema: string; explorador: string; vitoria: string }> = {
  natuur: { nome: 'Natuur', cor: '#2f9e3a', cor2: '#1d7a2a', claro: '#e6f6ea', emblema: 'comum/emblema-natuur', explorador: 'comum/explorador-natuur', vitoria: 'olimpiadas/personagem-natuur-punho' },
  yugen: { nome: 'Yugen', cor: '#7b2fd8', cor2: '#5a1fae', claro: '#f1eafd', emblema: 'comum/emblema-yugen', explorador: 'comum/explorador-yugen', vitoria: 'olimpiadas/personagem-yugen-comemorando' },
  astra: { nome: 'Astra', cor: '#f07a12', cor2: '#c45d00', claro: '#fdeee3', emblema: 'comum/emblema-astra', explorador: 'comum/explorador-astra', vitoria: 'olimpiadas/personagem-astra-punho' },
}

/** placar das nações no início do protótipo (o 1º lugar é a Natuur, como no Figma) */
export const PLACAR_INICIAL: Record<NacaoId, number> = { natuur: 1_284_560, yugen: 1_197_340, astra: 1_032_780 }

/** pontos do explorador na Arena no início (balão "1000 pts" do Figma) */
export const PONTOS_INICIAIS = 1000
export { PONTOS_ACERTO as PONTOS_POR_ACERTO } from '../../nucleo/regras'

/** contagem "TERMINA EM 5 dias 22 horas 05 minutos" (em minutos) */
export const TERMINA_EM_MIN = 5 * 24 * 60 + 22 * 60 + 5

export const TEXTO_REGRAS = [
  'As Olimpíadas são competições educacionais que incentivam a aprendizagem de forma divertida. Durante o período da competição, os estudantes respondem a desafios com questões e acumulam pontos conforme seu desempenho.',
  'Essa pontuação define sua posição no ranking, estimulando a participação e a evolução ao longo da disputa. Ao final, os destaques são reconhecidos conforme as regras e a premiação de cada edição.',
]

/* ------------------------------------------------------------------ roleta */
export type Desafio = { disciplina: string; topico: string; cor: string }

export const DESAFIOS: Desafio[] = [
  { disciplina: 'Matemática', topico: 'Frações', cor: '#d31510' },
  { disciplina: 'Português', topico: 'Interpretação de texto', cor: '#e46f00' },
  { disciplina: 'História', topico: 'Brasil Colônia', cor: '#c99400' },
  { disciplina: 'Ciências da Natureza', topico: 'Sistema solar', cor: '#2e9e4f' },
  { disciplina: 'Inglês', topico: 'Verbo to be', cor: '#2f80ed' },
  { disciplina: 'Geografia', topico: 'Relevo e clima', cor: '#0f8a6c' },
  { disciplina: 'Socioemocional', topico: 'Trabalho em equipe', cor: '#e64593' },
  { disciplina: 'Alfabetização', topico: 'Sílabas', cor: '#00a19a' },
  { disciplina: 'Cidadania', topico: 'Direitos e deveres', cor: '#1f63c2' },
  { disciplina: 'Ensino Religioso', topico: 'Diversidade cultural', cor: '#a8693a' },
  { disciplina: 'Artes', topico: 'Cores e formas', cor: '#c2185b' },
  { disciplina: 'Educação Física', topico: 'Esportes coletivos', cor: '#f2792b' },
  { disciplina: 'Biologia', topico: 'Células', cor: '#237a3c' },
  { disciplina: 'Física', topico: 'Energia e movimento', cor: '#3949ab' },
  { disciplina: 'Filosofia', topico: 'O que é ética?', cor: '#6d4c41' },
  { disciplina: 'Espanhol', topico: 'Saludos e apresentações', cor: '#d4a017' },
  { disciplina: 'Sociologia', topico: 'Vida em sociedade', cor: '#8a3b12' },
  { disciplina: 'Química', topico: 'Tabela periódica', cor: '#7326d3' },
]
/** índice do desafio do exemplo do Figma (Sociologia · Vida em sociedade) */
export const DESAFIO_EXEMPLO = 16

/* ------------------------------------------------------------------ questões (5 por tópico) */
type Q = [enunciado: string, alternativas: [string, string, string, string], correta: number, solucao?: string]
const L = ['a', 'b', 'c', 'd']

const BANCO: Record<string, Q[]> = {
  Frações: [
    ['Quanto é 1/2 + 1/4?', ['2/6', '3/4', '1/8', '2/4'], 1, 'Transformando 1/2 em 2/4: 2/4 + 1/4 = 3/4.'],
    ['Qual fração representa a metade de uma pizza?', ['1/3', '2/3', '1/2', '1/4'], 2],
    ['Qual destas frações é equivalente a 2/3?', ['4/6', '3/4', '2/6', '6/4'], 0, 'Multiplicando numerador e denominador por 2: 4/6.'],
    ['Ana comeu 3 de 8 pedaços de um bolo. Que fração do bolo ela comeu?', ['8/3', '5/8', '3/8', '3/5'], 2],
    ['Qual é a maior fração?', ['1/5', '1/2', '1/3', '1/10'], 1, 'Com o mesmo numerador, a maior fração é a de menor denominador.'],
  ],
  'Interpretação de texto': [
    ['“O menino correu até a janela ao ouvir o trovão.” Por que o menino correu?', ['Porque estava com fome', 'Porque ouviu o trovão', 'Porque a mãe chamou', 'Porque queria brincar'], 1],
    ['Num texto, a ideia principal é…', ['o título sempre', 'o assunto mais importante do texto', 'a última frase', 'o nome do autor'], 1],
    ['“Choveu muito, por isso o jogo foi adiado.” A palavra “por isso” indica…', ['oposição', 'tempo', 'consequência', 'comparação'], 2],
    ['Qual gênero textual tem como objetivo ensinar a fazer algo?', ['Receita', 'Poema', 'Fábula', 'Notícia'], 0],
    ['Na fábula, a “moral da história” é…', ['o título', 'o ensinamento final', 'o personagem principal', 'o lugar onde ela acontece'], 1],
  ],
  'Brasil Colônia': [
    ['Qual foi o primeiro produto explorado pelos portugueses no Brasil?', ['Café', 'Ouro', 'Pau-brasil', 'Borracha'], 2],
    ['Em que ano os portugueses chegaram ao território que hoje é o Brasil?', ['1500', '1822', '1492', '1889'], 0],
    ['Os engenhos produziam principalmente…', ['algodão', 'açúcar', 'trigo', 'soja'], 1],
    ['As capitanias hereditárias eram…', ['cidades indígenas', 'faixas de terra entregues a donatários', 'portos franceses', 'escolas jesuítas'], 1],
    ['Qual região ficou famosa pela mineração de ouro no século XVIII?', ['Pernambuco', 'Minas Gerais', 'Rio Grande do Sul', 'Amazonas'], 1],
  ],
  'Sistema solar': [
    ['Qual é o planeta mais próximo do Sol?', ['Vênus', 'Terra', 'Mercúrio', 'Marte'], 2],
    ['Qual é o maior planeta do Sistema Solar?', ['Saturno', 'Júpiter', 'Netuno', 'Terra'], 1],
    ['O Sol é…', ['um planeta', 'uma estrela', 'um satélite', 'um cometa'], 1],
    ['Qual planeta é conhecido como “planeta vermelho”?', ['Marte', 'Urano', 'Mercúrio', 'Júpiter'], 0],
    ['A Lua é o satélite natural de qual planeta?', ['Marte', 'Vênus', 'Terra', 'Saturno'], 2],
  ],
  'Verbo to be': [
    ['Complete: “I ___ a student.”', ['is', 'are', 'am', 'be'], 2],
    ['Complete: “She ___ my friend.”', ['am', 'is', 'are', 'be'], 1],
    ['Complete: “They ___ happy.”', ['is', 'am', 'are', 'be'], 2],
    ['Qual é a forma negativa de “He is tall”?', ['He not is tall.', 'He is not tall.', 'He are not tall.', 'He am not tall.'], 1],
    ['Complete: “We ___ at school.”', ['are', 'is', 'am', 'be'], 0],
  ],
  'Relevo e clima': [
    ['Uma grande área plana e elevada é chamada de…', ['planície', 'planalto', 'depressão', 'vale'], 1],
    ['Qual clima predomina na maior parte do Brasil?', ['Polar', 'Tropical', 'Desértico', 'Temperado frio'], 1],
    ['A parte mais alta de uma montanha é o…', ['sopé', 'cume', 'vale', 'leito'], 1],
    ['O que é o clima?', ['O tempo de um único dia', 'O comportamento do tempo ao longo de muitos anos', 'A altura do relevo', 'A quantidade de rios'], 1],
    ['A erosão é causada principalmente por…', ['vento e água', 'satélites', 'animais domésticos', 'lâmpadas'], 0],
  ],
  'Trabalho em equipe': [
    ['Num trabalho em grupo, o mais importante é…', ['fazer tudo sozinho', 'ouvir e dividir as tarefas', 'falar mais alto', 'esperar os outros fazerem'], 1],
    ['Um colega errou numa tarefa do grupo. A melhor atitude é…', ['rir dele', 'ajudá-lo a corrigir', 'contar para todos', 'sair do grupo'], 1],
    ['Empatia é…', ['vencer sempre', 'colocar-se no lugar do outro', 'falar primeiro', 'não ter opinião'], 1],
    ['Quando o grupo discorda, o melhor caminho é…', ['conversar e buscar um acordo', 'desistir do trabalho', 'brigar', 'ignorar o problema'], 0],
    ['Cooperar significa…', ['competir com os colegas', 'trabalhar junto por um objetivo comum', 'copiar a resposta', 'trabalhar em silêncio'], 1],
  ],
  Sílabas: [
    ['Quantas sílabas tem a palavra “BOLA”?', ['1', '2', '3', '4'], 1],
    ['Qual é a primeira sílaba de “CAVALO”?', ['CA', 'VA', 'LO', 'CAV'], 0],
    ['Qual palavra tem 3 sílabas?', ['SOL', 'GATO', 'SAPATO', 'PÉ'], 2],
    ['Juntando PA + TO formamos…', ['TOPA', 'PATO', 'POTA', 'APTO'], 1],
    ['Qual é a última sílaba de “JANELA”?', ['JA', 'NE', 'LA', 'ELA'], 2],
  ],
  'Direitos e deveres': [
    ['Qual destes é um direito de toda criança?', ['Trabalhar em fábricas', 'Estudar', 'Dirigir', 'Votar'], 1],
    ['Qual destes é um dever do cidadão?', ['Jogar lixo na rua', 'Respeitar as leis', 'Furar fila', 'Pichar muros'], 1],
    ['O ECA é o estatuto que protege…', ['os animais', 'as crianças e os adolescentes', 'as empresas', 'os carros'], 1],
    ['Cuidar dos espaços públicos é responsabilidade…', ['só do prefeito', 'de todos', 'só dos adultos', 'de ninguém'], 1],
    ['Votar nas eleições é um direito e um dever a partir de…', ['10 anos', '16/18 anos', '30 anos', '5 anos'], 1],
  ],
  'Diversidade cultural': [
    ['Diversidade cultural significa…', ['todos pensarem igual', 'a variedade de culturas, crenças e costumes', 'uma única religião', 'falar só uma língua'], 1],
    ['Respeitar a crença do colega é uma atitude de…', ['intolerância', 'respeito', 'preconceito', 'indiferença'], 1],
    ['Festas como o Natal, o Diwali e o Hanukkah mostram…', ['que só existe uma cultura', 'a riqueza de tradições no mundo', 'que festas são proibidas', 'que todos comemoram igual'], 1],
    ['A cultura afro-brasileira está presente em…', ['comidas, músicas e danças', 'apenas em livros', 'nenhum lugar', 'só em outros países'], 0],
    ['Qual destas atitudes combate o preconceito?', ['Fazer piadas sobre a religião do outro', 'Conhecer e valorizar outras culturas', 'Excluir quem é diferente', 'Ignorar as diferenças'], 1],
  ],
  'Cores e formas': [
    ['Quais são as cores primárias?', ['Verde, roxo e laranja', 'Vermelho, azul e amarelo', 'Preto, branco e cinza', 'Rosa, verde e azul'], 1],
    ['Misturando azul e amarelo obtemos…', ['verde', 'roxo', 'laranja', 'marrom'], 0],
    ['Qual forma tem 3 lados?', ['Quadrado', 'Círculo', 'Triângulo', 'Retângulo'], 2],
    ['Vermelho e amarelo misturados formam…', ['verde', 'laranja', 'azul', 'rosa'], 1],
    ['Cores “quentes” lembram…', ['gelo e água', 'fogo e sol', 'noite e lua', 'mar e céu'], 1],
  ],
  'Esportes coletivos': [
    ['Quantos jogadores de cada time ficam em quadra no vôlei?', ['5', '6', '11', '7'], 1],
    ['No futebol de campo, cada time tem…', ['7 jogadores', '9 jogadores', '11 jogadores', '15 jogadores'], 2],
    ['Qual destes é um esporte coletivo?', ['Natação individual', 'Basquete', 'Xadrez', 'Tênis de mesa simples'], 1],
    ['No handebol, a bola é jogada com…', ['os pés', 'as mãos', 'a cabeça', 'um taco'], 1],
    ['Fair play significa…', ['jogo limpo e respeito ao adversário', 'vencer a qualquer custo', 'jogar sem regras', 'reclamar do juiz'], 0],
  ],
  Células: [
    ['A célula é considerada…', ['a menor unidade da vida', 'um tipo de tecido', 'um órgão', 'um vírus'], 0],
    ['Qual estrutura guarda o material genético na célula eucarionte?', ['Membrana', 'Núcleo', 'Citoplasma', 'Parede celular'], 1],
    ['A estrutura responsável pela respiração celular é a…', ['mitocôndria', 'parede celular', 'vacúolo', 'cloroplasto'], 0],
    ['Qual estrutura existe na célula vegetal e não na animal?', ['Núcleo', 'Membrana plasmática', 'Cloroplasto', 'Mitocôndria'], 2],
    ['Organismos formados por uma única célula são chamados…', ['pluricelulares', 'unicelulares', 'vertebrados', 'invertebrados'], 1],
  ],
  'Energia e movimento': [
    ['A energia de um corpo em movimento é a energia…', ['potencial', 'cinética', 'química', 'nuclear'], 1],
    ['Qual destas é uma fonte de energia renovável?', ['Petróleo', 'Carvão', 'Solar', 'Gás natural'], 2],
    ['A unidade de velocidade no Sistema Internacional é…', ['metro por segundo', 'quilograma', 'newton', 'litro'], 0],
    ['Uma força que se opõe ao movimento entre superfícies é o…', ['peso', 'atrito', 'empuxo', 'magnetismo'], 1],
    ['Uma usina hidrelétrica transforma a energia da água em…', ['energia elétrica', 'energia química', 'som', 'calor apenas'], 0],
  ],
  'O que é ética?': [
    ['Ética é a reflexão sobre…', ['como devemos agir', 'as cores do arco-íris', 'os números primos', 'o clima'], 0],
    ['Devolver um objeto achado ao dono é uma atitude…', ['antiética', 'ética', 'neutra', 'proibida'], 1],
    ['Qual filósofo grego é conhecido por fazer perguntas sobre o bem viver?', ['Sócrates', 'Newton', 'Darwin', 'Einstein'], 0],
    ['Moral se refere…', ['às regras e costumes de um grupo', 'a uma operação matemática', 'a um tipo de rocha', 'a um esporte'], 0],
    ['Colar na prova é uma atitude…', ['honesta', 'desonesta', 'criativa', 'esportiva'], 1],
  ],
  'Saludos e apresentações': [
    ['Como se diz “bom dia” em espanhol?', ['Buenas noches', 'Buenos días', 'Buenas tardes', 'Hola noche'], 1],
    ['“¿Cómo te llamas?” significa…', ['Quantos anos você tem?', 'Como você se chama?', 'Onde você mora?', 'Como você está?'], 1],
    ['Qual é a resposta adequada para “¿Cómo estás?”', ['Me llamo Ana.', 'Estoy bien, gracias.', 'Tengo diez años.', 'Vivo en Brasil.'], 1],
    ['“Hasta luego” quer dizer…', ['olá', 'até logo', 'obrigado', 'por favor'], 1],
    ['Como se diz “obrigado” em espanhol?', ['Gracias', 'Perdón', 'Adiós', 'Hola'], 0],
  ],
  'Vida em sociedade': [
    ['Identifique a alternativa que demonstra um impacto na saúde da população causado pela poluição atmosférica.', ['A poluição atmosférica pode causar problemas respiratórios, como tosse, falta de ar, bronquite e agravamento da asma.', 'A poluição atmosférica melhora a qualidade do ar e reduz os riscos de doenças respiratórias.', 'A poluição atmosférica afeta apenas os animais e não causa impactos na saúde humana.', 'A poluição atmosférica contribui apenas para o aumento da temperatura, sem relação com doenças.'], 0, 'Os poluentes inalados irritam as vias respiratórias e agravam doenças como a asma e a bronquite.'],
    ['Viver em sociedade exige…', ['regras de convivência', 'que cada um faça o que quiser', 'não falar com ninguém', 'não ter leis'], 0],
    ['Qual destas é uma instituição social?', ['A família', 'Uma nuvem', 'Um rio', 'Uma montanha'], 0],
    ['Separar o lixo para a reciclagem é uma atitude…', ['individualista', 'cidadã', 'proibida', 'inútil'], 1],
    ['A sociologia estuda…', ['as rochas', 'as relações entre as pessoas na sociedade', 'os planetas', 'as plantas'], 1],
  ],
  'Tabela periódica': [
    ['Qual é o símbolo químico do oxigênio?', ['Ox', 'O', 'Og', 'Oi'], 1],
    ['O símbolo “Fe” representa o…', ['flúor', 'ferro', 'fósforo', 'frâncio'], 1],
    ['Na tabela periódica, os elementos são organizados pelo…', ['número atômico', 'nome em ordem alfabética', 'preço', 'cheiro'], 0],
    ['Qual destes elementos é um gás nobre?', ['Hélio', 'Sódio', 'Carbono', 'Ferro'], 0],
    ['A água é formada por hidrogênio e…', ['carbono', 'oxigênio', 'nitrogênio', 'enxofre'], 1],
  ],
}

/** as 5 questões do desafio sorteado (no formato do motor de quiz) */
export function questoesDe(d: Desafio): Questao[] {
  const lista = BANCO[d.topico] ?? BANCO['Vida em sociedade']
  return lista.map(([enunciado, alts, correta, solucao], i) => {
    const base: Questao = {
      id: `ol-${d.topico}-${i}`,
      tipo: 'multipla',
      enunciado,
      alternativas: alts.map((texto, k) => ({ id: L[k], texto })),
      correta: L[correta],
      solucao: solucao ?? `A resposta certa é “${alts[correta]}”.`,
      disciplina: d.disciplina,
      topico: d.topico,
    }
    // a 1ª questão de Sociologia é a do Figma (O09): texto-base + charge da poluição
    if (d.topico === 'Vida em sociedade' && i === 0)
      return {
        ...base,
        apoio: 'A poluição atmosférica é uma ameaça silenciosa que afeta diretamente a saúde humana. Os poluentes presentes no ar, como partículas finas, dióxido de enxofre, óxidos de nitrogênio e ozônio, são inalados diariamente por milhões de pessoas em todo o mundo.',
        img: 'olimpiadas/quiz-charge-poluicao',
        fonte: 'https://br.pinterest.com/pin/705728204095982051. Acesso: 23/04/2024.',
      }
    return base
  })
}

/* ------------------------------------------------------------------ ranking de alunos */
export type Aluno = { id: string; nome: string; escola: string; turma: string; ano: string; nacao: NacaoId; pontos: number; eu?: boolean }

const MINHA_ESCOLA = 'Escola Edebê'
const a = (nome: string, escola: string, turma: string, nacao: NacaoId, pontos: number): Aluno => ({
  id: nome.toLowerCase().replace(/\s+/g, '-') + '-' + turma.replace(/\W/g, ''),
  nome,
  escola,
  turma,
  ano: turma.replace(/\s[A-Z]$/, ''),
  nacao,
  pontos,
})

/** exploradores no ranking (o explorador da conta entra na hora, com os pontos atuais) */
export const ALUNOS: Aluno[] = [
  // líderes (Figma)
  a('Lucas Santos', 'EMEFI Maria Augusta Moreira da Costa', '6º ano B', 'natuur', 2592),
  a('Kauê Rufino', 'EMEFI Maria Augusta Moreira da Costa', '7º ano A', 'natuur', 2246),
  a('Lucas Ferreira', 'EMEFI Maria Augusta Moreira da Costa', '6º ano C', 'natuur', 2171),
  a('Maria Silva', 'Colégio Horizonte', '6º ano A', 'natuur', 1932),
  a('João Almeida', MINHA_ESCOLA, '7º ano B', 'natuur', 1797),
  a('Isabela Costa', 'Colégio Horizonte', '8º ano A', 'yugen', 1187),
  a('Gabriel Souza', MINHA_ESCOLA, '6º ano B', 'natuur', 1149),
  a('Sofia Pereira', 'EMEF Rui Barbosa', '6º ano A', 'astra', 663),
  a('Enzo Barbosa', 'EMEF Rui Barbosa', '7º ano A', 'natuur', 300),
  a('Valentina Reis', 'Colégio Horizonte', '6º ano B', 'natuur', 190),
  // outras nações e escolas
  a('Rafael Mendes', 'Colégio Horizonte', '6º ano A', 'yugen', 2488),
  a('Yasmin Oliveira', 'EMEF Rui Barbosa', '6º ano B', 'astra', 2310),
  a('Bernardo Lima', MINHA_ESCOLA, '8º ano A', 'yugen', 2054),
  a('Manuela Castro', MINHA_ESCOLA, '6º ano B', 'astra', 1876),
  a('Arthur Gomes', 'EMEFI Maria Augusta Moreira da Costa', '6º ano A', 'yugen', 1640),
  a('Lívia Teixeira', MINHA_ESCOLA, '7º ano A', 'natuur', 1520),
  a('Heitor Ramos', 'Colégio Horizonte', '6º ano C', 'astra', 1415),
  a('Cecília Duarte', MINHA_ESCOLA, '6º ano C', 'yugen', 1302),
  a('Theo Cardoso', 'EMEF Rui Barbosa', '6º ano A', 'natuur', 1268),
  a('Lorena Pires', MINHA_ESCOLA, '8º ano B', 'natuur', 1094),
  a('Nicolas Freitas', 'Colégio Horizonte', '7º ano B', 'natuur', 1012),
  a('Antonella Vieira', 'EMEF Rui Barbosa', '8º ano A', 'natuur', 905),
  a('Samuel Rocha', 'EMEFI Maria Augusta Moreira da Costa', '6º ano B', 'natuur', 842),
  a('Clara Monteiro', 'Colégio Horizonte', '6º ano B', 'natuur', 731),
  a('Davi Lucca', 'EMEF Rui Barbosa', '6º ano C', 'natuur', 588),
  a('Melissa Batista', 'EMEFI Maria Augusta Moreira da Costa', '7º ano B', 'natuur', 455),
  a('Pietro Azevedo', 'Colégio Horizonte', '8º ano B', 'natuur', 362),
  a('Esther Nogueira', 'EMEF Rui Barbosa', '6º ano B', 'natuur', 248),
  a('Benício Moraes', 'EMEFI Maria Augusta Moreira da Costa', '6º ano A', 'natuur', 120),
  // minha turma (6º ano A da Escola Edebê): o explorador da conta começa em 2º
  a('Beatriz Lima', MINHA_ESCOLA, '6º ano A', 'yugen', 1180),
  a('Davi Rocha', MINHA_ESCOLA, '6º ano A', 'natuur', 960),
  a('Helena Martins', MINHA_ESCOLA, '6º ano A', 'astra', 870),
  a('Miguel Araújo', MINHA_ESCOLA, '6º ano A', 'natuur', 640),
  a('Laura Nunes', MINHA_ESCOLA, '6º ano A', 'yugen', 420),
  a('Pedro Henrique', MINHA_ESCOLA, '6º ano A', 'astra', 310),
  a('Alice Moura', MINHA_ESCOLA, '6º ano A', 'natuur', 150),
  a('Joaquim Prado', MINHA_ESCOLA, '6º ano A', 'yugen', 80),
]

export type Recorte = 'nacoes' | 'nacao' | 'escola' | 'ano' | 'turma'
export const RECORTES: { id: Recorte; rot: string; destaque: string }[] = [
  { id: 'nacoes', rot: 'Todas as nações', destaque: '' },
  { id: 'nacao', rot: 'Sua nação', destaque: 'Destaque da nação' },
  { id: 'escola', rot: 'Sua escola', destaque: 'Destaque da escola' },
  { id: 'ano', rot: 'Seu ano letivo', destaque: 'Destaque do ano letivo' },
  { id: 'turma', rot: 'Sua turma', destaque: 'Destaque da turma' },
]
