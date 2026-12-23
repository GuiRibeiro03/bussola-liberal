// Cada posição é uma leitura editorial de uma proposta coletiva. Uma chave
// ausente indica que a fonte consultada não permite responder à pergunta.
export const sources = {
  calendar: 'https://iniciativaliberal.pt/partido/eventos/xi-convencao-nacional/',
  intentions: 'https://observador.pt/2026/12/17/il-mariana-leitao-confiante-de-que-sera-candidata-a-primeira-ministra-nas-proximas-legislativas/',
  motionG: 'https://lista-g-il.pt/mocao',
  profileG: 'https://liberal-eleicoes.com/candidaturas/margarida-pouseiro/',
  motionA: 'Avançar Liberal · Moção de Estratégia Global',
  preliminaryRA: 'https://liberal-eleicoes.com/candidaturas/ricardo-arroja/',
  profileML: 'https://liberal-eleicoes.com/candidaturas/mariana-leitao/',
  profileK: 'https://liberal-eleicoes.com/candidaturas/cn-k/',
  council: 'Lista Conselho Nacional.rtf',
  reviewed: '23 de dezembro de 2026',
}

// O contexto biográfico fica fora das listas que o motor de afinidade recebe.
export const personalNotes = [
  {
    name: 'Ricardo Arroja',
    text: 'Defende o mérito e a concorrência como vias de mobilidade social e aponta o nepotismo como obstáculo. Quer reabrir o debate sobre uma taxa única de IRS, aproximar a IL do poder local e alargar o eleitorado. Defende o financiamento público do ensino para reduzir desigualdades, mais autonomia das escolas na contratação e nos currículos e a possibilidade de escolher outro hospital quando o primeiro não dá resposta.',
  },
  {
    name: 'Pedro Ferreira',
    text: 'Propõe mudanças na comunicação e nas práticas internas que, na sua opinião, têm afastado militantes.',
  },
  {
    name: 'António Costa Amaral',
    text: 'Em 2025, subscreveu uma moção para identificar normas a revogar, organismos a extinguir e cargos a eliminar na Administração Pública.',
  },
  {
    name: 'Bruno Mourão Martins',
    text: 'Em março de 2026, defendeu a formação de quadros e a participação dos jovens para preservar a identidade liberal. Criticou o alinhamento com o bloco da direita.',
  },
  {
    name: 'João Cascão',
    text: 'Em 2019, defendeu a venda legal de canábis a adultos em estabelecimentos licenciados, com preços livres e fiscalização.',
  },
  {
    name: 'Margarida Pouseiro',
    text: 'Na convenção de 2025, defendeu o voto em branco para contestar uma eleição com uma única candidata.',
  },
  {
    name: 'Mariana Leitão',
    text: 'Defende reformas do Estado, da fiscalidade, da Segurança Social e da Justiça. Quer candidatar-se a primeira-ministra pela IL. Em novembro de 2026, apresentou propostas da IL para criar um portal nacional de licenciamento e aplicar IVA de 6% a toda a construção de habitação. Defende a abertura do transporte ferroviário à concorrência.',
  },
]

const question = (id, topic, text) => ({ id, topic, text })
const position = (value, section, evidence) => ({ value, section, evidence })

const executive = {
  id: 'ce',
  name: 'Comissão Executiva',
  description: 'O rumo político da IL, as prioridades da direção e a estratégia para governar.',
  minutes: 5,
  questions: [
    question('governo', 'Estratégia política', 'Preparar a IL para governar Portugal deve ser uma prioridade da Comissão Executiva.'),
    question('aliancas', 'Alianças', 'A direção deve admitir coligações antes das próximas eleições legislativas.'),
    question('eleitorado', 'Crescimento do partido', 'Alargar a base eleitoral da IL deve ser uma prioridade da direção.'),
    question('impostos', 'Política económica', 'A IL deve propor descidas de impostos mesmo sem uma redução da despesa pública.'),
    question('autonomia', 'Poder local', 'Os núcleos da IL devem ter mais autonomia na sua atuação local.'),
    question('servicos', 'Reforma do Estado', 'Nos primeiros 90 dias, a direção deve ouvir os profissionais da saúde, do ensino secundário e das forças de segurança sobre o funcionamento do Estado.'),
    question('estatutos', 'Organização interna', 'A IL deve avançar com uma revisão dos estatutos do partido.'),
    question('programa', 'Participação', 'Só os membros da IL devem participar na elaboração do programa eleitoral.'),
    question('secretario', 'Equilíbrio de poderes', 'O Conselho Nacional deve nomear o secretário-geral da IL.'),
    question('territorio', 'Reforma do Estado', 'Portugal deve transferir mais poder para os municípios antes de reorganizar o território.'),
    question('regras', 'Eleições internas', 'A IL deve criar um regulamento próprio para as eleições internas.'),
    question('industria', 'Política económica', 'A estratégia económica da IL deve dar prioridade ao crescimento da indústria em Portugal.'),
    question('apoio', 'Apoio a governos', 'A IL deve excluir à partida o apoio a governos que incluam o Chega, o BE ou o PCP.'),
    question('estudos', 'Organização interna', 'O gabinete de estudos da IL, o iLab, deve ficar sob a tutela do secretário-geral.'),
    question('centro', 'Identidade política', 'A IL deve posicionar-se ao centro, sem se identificar com a esquerda ou com a direita.'),
    question('iniciativa', 'Política económica', 'A liberdade de iniciativa privada deve ser central na estratégia da IL para criar riqueza.'),
    question('candidatos', 'Candidaturas', 'Nas legislativas, a IL deve exigir que cada candidato tenha uma ligação forte ao círculo pelo qual concorre.'),
    question('execucaoIlab', 'Políticas públicas', 'O iLab deve ter um papel mais ativo na definição de como pôr em prática as propostas da IL.'),
  ],
  lists: [
    {
      id: 'a', name: 'Tiago Romão', label: 'Lista A',
      source: 'motionA', status: 'Moção de Estratégia Global',
      positions: {
        governo: position(2, 'p. 18', 'O projeto assume a preparação da IL para governar e concretizar reformas estruturais.'),
        aliancas: position(-2, 'pp. 58 e 65', 'A candidatura defende que a IL concorra sozinha em todas as eleições.'),
        eleitorado: position(2, 'p. 67', 'A moção propõe adaptar a comunicação a diferentes grupos de eleitores para alargar o eleitorado da IL.'),
        autonomia: position(2, 'p. 199', 'A lista quer dar aos núcleos maior autonomia para organizar as campanhas locais.'),
        estatutos: position(2, 'p. 201', 'A lista defende uma revisão conduzida pelo Conselho Nacional e aberta à participação dos membros.'),
        programa: position(-2, 'p. 21', 'A candidatura quer elaborar o programa eleitoral em conjunto com a sociedade civil.'),
        industria: position(2, 'p. 125 · Proposta 72', 'A moção propõe reindustrializar o país e apostar nas exportações de maior intensidade tecnológica.'),
        apoio: position(2, 'p. 66', 'A lista exclui o apoio a executivos que integrem qualquer destes três partidos, aos níveis local, regional e nacional.'),
        centro: position(2, 'pp. 5 e 61', 'A candidatura situa-se ao centro e defende uma identidade liberal independente da divisão entre esquerda e direita.'),
        iniciativa: position(2, 'pp. 20 e 61', 'A moção associa a prosperidade à liberdade de mercado e coloca a iniciativa privada entre os seus princípios centrais.'),
        candidatos: position(2, 'p. 57', 'A moção exige uma relação forte entre os candidatos e o território que pretendem representar.'),
      },
    },
    {
      id: 'g', name: 'Margarida Pouseiro', label: 'Lista G',
      source: 'motionG', status: 'Síntese preliminar da moção',
      positions: {
        governo: position(2, '§ 2.2', 'A candidatura ambiciona formar o próximo Governo.'),
        impostos: position(-2, '§ 2.1', 'A lista considera indispensável reduzir a despesa para baixar impostos.'),
        autonomia: position(2, '§ 1', 'A moção defende autonomia política para as estruturas locais.'),
        estatutos: position(2, '§ 1', 'A candidatura quer redefinir as funções dos órgãos na revisão estatutária.'),
        secretario: position(2, '§ 1', 'A proposta atribui a nomeação ao Conselho Nacional.'),
        territorio: position(-2, '§ 2.1', 'A reorganização das autarquias precederia a descentralização.'),
        regras: position(2, '§ 1', 'A lista propõe um regulamento eleitoral que garanta condições iguais às candidaturas.'),
        industria: position(2, '§ 2.2', 'A lista quer reforçar a indústria a par do comércio local e das pequenas empresas, para aproximar os salários portugueses dos europeus.'),
        estudos: position(2, '§ 1', 'O secretário-geral ficaria responsável pelo iLab, que reuniria a documentação política para facilitar a consulta.'),
      },
    },
    {
      id: 'ra', name: 'Ricardo Arroja', label: 'Lista X',
      source: 'preliminaryRA', status: 'Propostas preliminares',
      positions: {
        eleitorado: position(2, 'Proposta 1', 'A candidatura quer atrair novos apoiantes entre quem procura uma alternativa liberal.'),
        iniciativa: position(2, 'Proposta 2', 'A candidatura propõe promover a liberdade de iniciativa e a criação de riqueza, com instituições mais eficazes.'),
        servicos: position(2, 'Proposta 3', 'Nos primeiros 90 dias, a candidatura quer reunir com serviços públicos e comissões de trabalhadores. Começaria pela saúde, seguindo-se o ensino secundário e as forças de segurança.'),
        execucaoIlab: position(2, 'Proposta 4', 'A candidatura quer reforçar a participação do iLab na preparação das propostas e na definição de como as executar.'),
      },
    },
    { id: 'ml', name: 'Mariana Leitão', source: 'profileML', status: 'Apenas posições individuais', positions: {} },
  ],
}

function councilList(letter, name, positions, preliminary = false) {
  return {
    id: letter.toLowerCase(), label: 'Lista ' + letter, name, positions,
    source: 'council', status: preliminary ? 'Propostas preliminares' : 'Resumo do programa',
  }
}

const council = {
  id: 'cn',
  name: 'Conselho Nacional',
  description: 'A fiscalização da direção, o debate interno e a participação dos membros.',
  minutes: 4,
  questions: [
    question('nucleos', 'Poder local', 'As propostas dos núcleos locais devem chegar ao Conselho Nacional para debate.'),
    question('execucao', 'Fiscalização', 'O Conselho deve acompanhar a execução das decisões políticas ao longo do mandato.'),
    question('grupos', 'Políticas públicas', 'O Conselho deve criar ou reativar grupos de trabalho para preparar os debates.'),
    question('acordos', 'Alianças', 'O Conselho deve poder aprovar acordos parlamentares sem consultar primeiro os membros.'),
    question('formacao', 'Formação política', 'O Conselho deve apoiar a formação de membros para funções políticas.'),
    question('estatutos', 'Organização interna', 'O Conselho deve promover um debate sobre a revisão dos estatutos da IL.'),
    question('eleicoes', 'Eleições', 'Os critérios para escolher candidatos devem ser definidos com antecedência pelo Conselho.'),
    question('merito', 'Identidade política', 'O mérito e a iniciativa privada devem estar no centro da intervenção dos conselheiros.'),
    question('perguntas', 'Prestação de contas', 'Os conselheiros devem responder diretamente aos membros em sessões semestrais.'),
    question('horizonte', 'Estratégia política', 'O Conselho deve dedicar tempo a escolhas políticas cujos efeitos só se verão a longo prazo.'),
    question('mocoes', 'Convenção', 'O Conselho deve reservar uma reunião por ano para avaliar as moções setoriais aprovadas.'),
    question('diversidade', 'Debate interno', 'O Conselho deve dar mais espaço ao debate entre as várias correntes políticas da IL.'),
    question('autarquicas', 'Autárquicas', 'Os órgãos nacionais devem poder aprovar cabeças de lista às autárquicas sem votação local prévia.'),
    question('liberdades', 'Liberdades individuais', 'Os conselheiros devem contestar a censura social de quem participa em protestos.'),
    question('agenda', 'Funcionamento', 'O Conselho deve publicar ou apresentar um calendário de trabalho logo no início do mandato.'),
  ],
  lists: [
    councilList('C', 'Mauro Santos', {
      execucao: position(2, 'Proposta 1', 'A lista quer acompanhar a execução da moção que orienta a direção.'),
      grupos: position(2, 'Proposta 2', 'Propõe reativar grupos e distribuir documentação técnica antes dos debates.'),
      estatutos: position(2, 'Proposta 5', 'Propõe rever os estatutos e os regimentos.'),
      eleicoes: position(2, 'Proposta 4', 'Quer fixar os critérios de seleção de candidatos antes das eleições.'),
      mocoes: position(2, 'Proposta 1', 'Prevê um balanço anual das moções setoriais numa reunião dedicada.'),
      agenda: position(2, 'Proposta 5', 'Quer divulgar o calendário de reuniões no início do mandato.'),
    }),
    councilList('E', 'Pedro Bugarín', {
      nucleos: position(2, 'Proposta 4', 'A lista quer levar as propostas locais ao Conselho e informar os membros.'),
      execucao: position(2, 'Proposta 2', 'Defende critérios de avaliação e o acompanhamento das decisões políticas.'),
      formacao: position(2, 'Proposta 3', 'Propõe preparar membros para funções políticas e públicas.'),
      estatutos: position(2, 'Introdução e proposta 6', 'Defende a revisão estatutária para equilibrar os poderes dos órgãos.'),
      horizonte: position(2, 'Proposta 1', 'Quer comparar alternativas e prioridades de médio e longo prazo.'),
    }),
    councilList('I', 'Joana Sousa', {
      grupos: position(2, 'Proposta 4', 'Propõe grupos dedicados a políticas públicas nos primeiros seis meses.'),
      perguntas: position(2, 'Proposta 1', 'Prevê uma sessão com os eleitos da lista a cada semestre.'),
      agenda: position(2, 'Proposta 2', 'Propõe calendarizar os temas até à segunda reunião do mandato.'),
    }),
    { id: 'k', label: 'Lista K', source: 'profileK', status: 'A aguardar programa', positions: {} },
    councilList('L', 'Ricardo Valente', {
      nucleos: position(2, 'Proposta 4', 'Levaria a debate as propostas locais que caibam nas competências do Conselho.'),
      acordos: position(-2, 'Proposta 5', 'Quer ouvir os membros com quotas em dia durante sete dias antes da decisão.'),
      formacao: position(2, 'Proposta 2', 'Prevê formação para os membros que se apresentem a eleições.'),
      eleicoes: position(2, 'Proposta 1', 'Quer definir até ao fim de 2027 os critérios para as autárquicas de 2029.'),
      autarquicas: position(-2, 'Proposta 6', 'Prevê uma votação local antes de os órgãos nacionais aprovarem esses nomes.'),
    }),
    councilList('M', 'Jorge Pires', {
      merito: position(2, 'Proposta preliminar', 'A lista destaca o mérito, a liberdade individual e a iniciativa privada.'),
    }, true),
    councilList('N', 'Natacha Ribeiro', {
      diversidade: position(2, 'Proposta preliminar', 'A lista valoriza o debate entre diferentes sensibilidades políticas.'),
    }, true),
    councilList('P', 'Mariana Folque', {
      grupos: position(2, 'Proposta 1', 'Quer criar grupos sobre produtividade, política internacional e reforma do Estado.'),
      formacao: position(2, 'Proposta 4', 'Defende um orçamento anual para a formação política dos membros.'),
      estatutos: position(2, 'Proposta 5', 'Propõe alargar o debate sobre a revisão dos estatutos.'),
      horizonte: position(2, 'Proposta 2', 'Propõe estudar o papel internacional de Portugal num horizonte de dez anos.'),
    }),
    councilList('S', '', {
      liberdades: position(2, 'Proposta preliminar 2', 'A candidatura contesta a censura social associada à participação em protestos.'),
    }, true),
  ],
}

export const quizzes = { ce: executive, cn: council }
