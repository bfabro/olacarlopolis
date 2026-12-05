(function () {
  "use strict";

  const GAME_PATH = "jogos/prismaDecisoes";
  const PLAYER_ID_KEY = "prisma_decisoes_player_id_v1";
  const PLAYER_NAME_KEY = "prisma_decisoes_player_name_v1";
  const SCENES = ["cidade", "floresta", "montanha", "oceano", "deserto", "espaco", "biblioteca", "estrada"];

  const characters = [
    { id: "caio-estrategista", family: "caio", name: "Caio", title: "O Estrategista", trait: "Planeja consequências antes de agir", color: "#14b8a6", image: "images/jogos/prisma-personagens/caio-estrategista.png", storyProfile: "analise", boosts: { sabedoria: 3, recursos: 1, pistas: 1 }, attributes: ["Analítico", "Paciente", "Planejador"] },
    { id: "caio-protetor", family: "caio", name: "Caio", title: "O Protetor", trait: "Enfrenta riscos para preservar outras pessoas", color: "#f97316", image: "images/jogos/prisma-personagens/caio-protetor.png", storyProfile: "coragem", boosts: { coragem: 2, empatia: 2, reputacao: 1 }, attributes: ["Leal", "Corajoso", "Protetor"] },
    { id: "caio-inventor", family: "caio", name: "Caio", title: "O Inventor", trait: "Transforma obstáculos em possibilidades inesperadas", color: "#a855f7", image: "images/jogos/prisma-personagens/caio-inventor.png", storyProfile: "intuicao", boosts: { recursos: 2, pistas: 2, intuicao: 1 }, attributes: ["Criativo", "Curioso", "Improvisador"] },
    { id: "lia-mediadora", family: "lia", name: "Lia", title: "A Mediadora", trait: "Constrói acordos quando todos parecem divididos", color: "#e11d48", image: "images/jogos/prisma-personagens/lia-mediadora.png", storyProfile: "intuicao", boosts: { empatia: 3, relacoes: 2, reputacao: 1 }, attributes: ["Empática", "Persuasiva", "Diplomática"] },
    { id: "lia-exploradora", family: "lia", name: "Lia", title: "A Exploradora", trait: "Segue sinais e encontra caminhos que ninguém percebeu", color: "#65a30d", image: "images/jogos/prisma-personagens/lia-exploradora.png", storyProfile: "coragem", boosts: { coragem: 2, intuicao: 2, energia: 1 }, attributes: ["Intuitiva", "Aventureira", "Observadora"] },
    { id: "lia-investigadora", family: "lia", name: "Lia", title: "A Investigadora", trait: "Procura evidências antes de aceitar uma versão", color: "#2563eb", image: "images/jogos/prisma-personagens/lia-investigadora.png", storyProfile: "analise", boosts: { pistas: 3, sabedoria: 2, segredo: 1 }, attributes: ["Perceptiva", "Persistente", "Analítica"] }
  ];

  const prisms = [
    { id: "clareza", name: "Prisma da Clareza", facets: 4, color: "#67e8f9", seed: 13, message: "Poucos lados, escolhas diretas." },
    { id: "equilibrio", name: "Prisma do Equilíbrio", facets: 6, color: "#c4b5fd", seed: 37, message: "Mais lados, mais perspectivas." },
    { id: "consequencia", name: "Prisma da Consequência", facets: 8, color: "#f9a8d4", seed: 71, message: "Muitos lados, efeitos inesperados." }
  ];

  const WORLD = { width: 1440, height: 864, viewWidth: 960, viewHeight: 576 };
  const WORLD_PLACES = [
    { id: "mercado", name: "Mercado", icon: "fa-cart-shopping", x: 90, y: 70, w: 260, h: 180, color: "#f97316", entrance: { x: 220, y: 285 } },
    { id: "loterica", name: "Lotérica", icon: "fa-clover", x: 465, y: 75, w: 205, h: 145, color: "#16a34a", entrance: { x: 568, y: 255 } },
    { id: "padaria", name: "Padaria", icon: "fa-bread-slice", x: 820, y: 65, w: 235, h: 165, color: "#d97706", entrance: { x: 938, y: 265 } },
    { id: "posto", name: "Posto", icon: "fa-gas-pump", x: 1160, y: 90, w: 190, h: 145, color: "#dc2626", entrance: { x: 1255, y: 270 } },
    { id: "casa", name: "Casa", icon: "fa-house", x: 85, y: 625, w: 235, h: 150, color: "#8b5cf6", entrance: { x: 202, y: 590 } },
    { id: "trabalho", name: "Trabalho", icon: "fa-briefcase", x: 480, y: 615, w: 260, h: 175, color: "#2563eb", entrance: { x: 610, y: 580 } },
    { id: "parque", name: "Parque", icon: "fa-tree", x: 930, y: 575, w: 365, h: 220, color: "#15803d", entrance: { x: 1085, y: 545 } }
  ];
  const WORLD_OBJECTIVES = [
    { place: "mercado", text: "Ir ao mercado comprar os itens da lista" },
    { place: "loterica", text: "Passar na lotérica antes que feche" },
    { place: "padaria", text: "Comprar pão para levar para casa" },
    { place: "trabalho", text: "Resolver uma pendência no trabalho" },
    { place: "posto", text: "Decidir como continuará o deslocamento" },
    { place: "parque", text: "Encontrar uma pessoa que pediu ajuda" },
    { place: "casa", text: "Voltar para casa e avaliar o dia" }
  ];
  const WORLD_EVENTS = {
    mercado: [
      { title: "A lista e o dinheiro contado", text: "Você tem uma lista completa, mas os preços subiram. Comprar tudo deixará pouco dinheiro para o restante da semana.", choices: [
        { label: "Comprar toda a lista", outcome: "A despensa fica completa, mas qualquer imprevisto financeiro pesará mais.", money: -72, effects: { recursos: 2, sabedoria: 1 }, pending: { after: 3, title: "Uma conta inesperada", text: "Uma cobrança chegou quando quase não havia dinheiro disponível.", effects: { recursos: -2, pressao: 2 } } },
        { label: "Comprar somente o pão", outcome: "Você preserva o dinheiro, mas alguns itens necessários continuarão faltando.", money: -8, effects: { recursos: 1, reputacao: -1 }, pending: { after: 2, title: "O item que faltou", text: "Justamente um produto deixado para depois fez falta em casa.", effects: { relacoes: -1, pressao: 1 } } },
        { label: "Comparar preços e substituir marcas", outcome: "A compra demora mais, porém você leva quase tudo gastando menos.", money: -46, minutes: 35, energy: -1, effects: { sabedoria: 2, recursos: 2 } }
      ] },
      { title: "O troco a mais", text: "No caixa, você percebe que recebeu dinheiro a mais no troco e ninguém notou.", choices: [
        { label: "Devolver o valor", outcome: "O caixa agradece; a fila vê o gesto e passa a confiar em você.", money: 0, effects: { reputacao: 2, empatia: 1 } },
        { label: "Guardar e seguir", outcome: "O dinheiro ajuda agora, mas a diferença será cobrada de alguém no fechamento.", money: 20, effects: { recursos: 1, reputacao: -2 }, pending: { after: 3, title: "A diferença no caixa", text: "Você descobre que o valor foi descontado do funcionário que errou.", effects: { empatia: -2, segredo: 1 } } }
      ] }
    ],
    loterica: [
      { title: "Os números do prisma", text: "A lotérica está quase fechando. Você pode apostar usando números revelados pelo prisma ou guardar o dinheiro.", choices: [
        { label: "Apostar nos números do prisma", outcome: "O bilhete está feito. A expectativa muda seu humor, mas o resultado virá depois.", money: -12, effects: { coragem: 1 }, pending: { after: 4, chance: .18, title: "O resultado da aposta", good: "Alguns números coincidiram e o prêmio ajudou bastante.", bad: "Nenhum prêmio veio; os números nunca foram uma promessa.", goodMoney: 85, goodEffects: { recursos: 3 }, badEffects: { sabedoria: 1 } } },
        { label: "Guardar o dinheiro", outcome: "Você sai sem bilhete e mantém o valor para decisões previsíveis.", effects: { recursos: 1, sabedoria: 1 } },
        { label: "Fazer um jogo mínimo por diversão", outcome: "Você limita o risco e aceita que a escolha é apenas entretenimento.", money: -3, effects: { sabedoria: 1, energia: 1 } }
      ] },
      { title: "A pessoa com dificuldade", text: "Uma pessoa idosa não entende uma cobrança e a fila começa a reclamar da demora.", choices: [
        { label: "Ajudar, mesmo perdendo tempo", outcome: "O problema é resolvido e você chega mais tarde ao próximo compromisso.", minutes: 25, effects: { empatia: 2, reputacao: 1 } },
        { label: "Seguir sua vez e não se envolver", outcome: "Você preserva seu horário; outra pessoa precisará decidir se ajuda.", effects: { recursos: 1, empatia: -1 } }
      ] }
    ],
    padaria: [
      { title: "Só o pão ou algo a mais?", text: "Você veio comprar pão, mas vê uma promoção de alimentos próximos do vencimento.", choices: [
        { label: "Comprar apenas o pão", outcome: "A tarefa é concluída sem alterar o orçamento planejado.", money: -9, effects: { sabedoria: 1 } },
        { label: "Aproveitar a promoção", outcome: "Você leva mais comida, embora precise reorganizar os próximos gastos.", money: -28, effects: { recursos: 2 }, pending: { after: 2, title: "O prazo curto", text: "Parte dos alimentos precisou ser consumida rapidamente para não ser desperdiçada.", effects: { energia: -1, sabedoria: 1 } } }
      ] },
      { title: "Uma carteira no chão", text: "Perto do balcão há uma carteira com dinheiro e documentos.", choices: [
        { label: "Entregar ao atendente", outcome: "A dona retorna e recupera tudo. Seu gesto circula pelo bairro.", effects: { reputacao: 3, empatia: 1 } },
        { label: "Procurar pessoalmente pela dona", outcome: "Você gasta tempo, mas entrega diretamente e conhece uma nova aliada.", minutes: 30, energy: -1, effects: { relacoes: 2, reputacao: 2 } }
      ] }
    ],
    casa: [
      { title: "Como sair hoje?", text: "Você pode ir a pé, economizando dinheiro, ou pegar o carro e ganhar tempo.", choices: [
        { label: "Ir a pé", outcome: "Você percebe detalhes do bairro e economiza combustível.", transport: "pe", minutes: 15, energy: -1, effects: { recursos: 1, pistas: 1 } },
        { label: "Ir de carro", outcome: "O deslocamento fica mais rápido, mas combustível e trânsito entram na conta.", transport: "carro", money: -10, effects: { energia: 1, recursos: -1 }, pending: { after: 3, title: "O trânsito inesperado", text: "Uma rua bloqueada eliminou parte do tempo que o carro deveria economizar.", effects: { pressao: 1, energia: -1 } } }
      ] },
      { title: "Uma mensagem que pode esperar", text: "Ao chegar, há uma mensagem de alguém pedindo ajuda enquanto você está cansado.", choices: [
        { label: "Responder e ajudar agora", outcome: "Você adia o descanso e fortalece uma relação importante.", energy: -2, effects: { empatia: 2, relacoes: 2 } },
        { label: "Descansar e responder depois", outcome: "Sua energia melhora; a outra pessoa precisará lidar com a espera.", energy: 3, effects: { sabedoria: 1, relacoes: -1 } }
      ] }
    ],
    trabalho: [
      { title: "Um erro no relatório", text: "Você percebe um erro seu antes da reunião. Corrigir atrasará a entrega e revelar poderá afetar sua imagem.", choices: [
        { label: "Assumir e corrigir", outcome: "A reunião começa mais tarde, mas o problema deixa de crescer escondido.", minutes: 40, effects: { reputacao: 2, sabedoria: 2 } },
        { label: "Entregar e tentar corrigir depois", outcome: "O prazo é cumprido; agora existe o risco de outra pessoa tomar uma decisão com o dado errado.", effects: { recursos: 1, segredo: 1 }, pending: { after: 2, title: "O dado foi usado", text: "O erro orientou uma compra desnecessária e voltou para você explicar.", effects: { reputacao: -3, recursos: -2 } } }
      ] },
      { title: "A tarefa do colega", text: "Um colega sobrecarregado pede ajuda quando você também tem trabalho acumulado.", choices: [
        { label: "Dividir a carga", outcome: "Seu trabalho atrasa um pouco e a equipe termina junta.", energy: -2, minutes: 30, effects: { relacoes: 2, reputacao: 1 } },
        { label: "Priorizar sua própria entrega", outcome: "Sua meta é cumprida; o problema do colega permanece visível.", effects: { recursos: 2, relacoes: -1 } }
      ] }
    ],
    posto: [
      { title: "Quanto abastecer?", text: "O preço está alto. Você pode completar o tanque, colocar apenas o necessário ou deixar o carro e seguir a pé.", choices: [
        { label: "Completar o tanque", outcome: "Você ganha autonomia, mas reduz bastante o dinheiro disponível.", money: -65, transport: "carro", effects: { recursos: 1 } },
        { label: "Colocar apenas o necessário", outcome: "O gasto cabe no momento, desde que nenhum desvio longo apareça.", money: -22, transport: "carro", effects: { sabedoria: 1 } },
        { label: "Estacionar e seguir a pé", outcome: "Você economiza dinheiro e aceita gastar mais tempo e energia.", transport: "pe", minutes: 20, energy: -1, effects: { recursos: 2 } }
      ] }
    ],
    parque: [
      { title: "O atalho pelo parque", text: "Um atalho economiza tempo, mas está vazio e a iluminação começou a falhar.", choices: [
        { label: "Usar o atalho", outcome: "Você chega mais rápido e encontra no caminho algo que outras pessoas não viram.", minutes: -12, effects: { coragem: 2, pistas: 1 }, pending: { after: 2, title: "A pista encontrada", text: "O objeto visto no atalho ajuda a esclarecer um problema do bairro.", effects: { pistas: 2, reputacao: 1 } } },
        { label: "Seguir pela rua movimentada", outcome: "O trajeto é mais demorado, porém previsível.", minutes: 12, effects: { sabedoria: 1 } }
      ] },
      { title: "Um animal ferido", text: "Há um animal ferido perto da pista. Ajudar fará você perder um compromisso.", choices: [
        { label: "Levar para atendimento", outcome: "O animal recebe cuidado; seu compromisso precisará ser remarcado.", money: -18, minutes: 45, effects: { empatia: 3, reputacao: 1 } },
        { label: "Avisar um serviço e continuar", outcome: "Você aciona ajuda sem abandonar todo o plano, mas não verá o resultado agora.", effects: { sabedoria: 1 }, pending: { after: 2, title: "A resposta do resgate", text: "O serviço confirmou que encontrou o animal e realizou o atendimento.", effects: { empatia: 1, reputacao: 1 } } }
      ] }
    ]
  };

  const questionBlocks = [
    {
      id: "escolhas", name: "Escolhas do cotidiano", accent: "#fb7185",
      facil: [
        ["Você prometeu ajudar alguém hoje. Qual decisão preserva melhor a confiança?", "Cumprir ou avisar com antecedência", "Sumir e explicar depois"],
        ["Antes de compartilhar uma notícia surpreendente, o melhor primeiro passo é:", "Verificar a fonte", "Encaminhar rapidamente"],
        ["Diante de duas tarefas urgentes, uma decisão responsável começa por:", "Comparar impacto e prazo", "Escolher a mais fácil"],
        ["Quando você percebe que errou, qual atitude reduz as consequências?", "Assumir e corrigir", "Esconder o erro"]
      ],
      media: [
        ["Uma decisão boa para você prejudica claramente outra pessoa. O caminho mais equilibrado é:", "Buscar uma alternativa e conversar", "Ignorar o efeito porque a decisão é sua"],
        ["Você recebeu uma proposta atraente com prazo artificialmente curto. É mais prudente:", "Pedir informações e tempo mínimo para avaliar", "Aceitar para não perder"],
        ["Um plano falhou duas vezes pelo mesmo motivo. Antes da terceira tentativa, você deve:", "Mudar a estratégia com base no que aprendeu", "Repetir exatamente do mesmo jeito"],
        ["Quando emoção e evidência apontam para lados opostos, uma decisão madura combina:", "Pausa, fatos e valores pessoais", "Somente o impulso do momento"]
      ],
      dificil: [
        ["Uma escolha é reversível, mas custa tempo; outra é irreversível, mas rápida. Sob incerteza, prefira:", "Testar primeiro a opção reversível", "Assumir logo a irreversível"],
        ["Ao decidir por um grupo, o melhor critério para um risco raro e grave é:", "Avaliar impacto, probabilidade e prevenção", "Desconsiderar porque é raro"],
        ["Duas opções parecem equivalentes, mas uma preserva mais caminhos futuros. Esse valor é chamado de:", "Opcionalidade", "Teimosia"],
        ["Se novos fatos contradizem sua escolha inicial, manter a decisão apenas pelo esforço já gasto é:", "Custo afundado", "Planejamento consistente"]
      ]
    },
    {
      id: "logica", name: "Lógica e atenção", accent: "#22d3ee",
      facil: [
        ["Se todo prisma reflete luz e este objeto é um prisma, então ele:", "Reflete luz", "Nunca reflete luz"],
        ["Qual número completa 2, 4, 6, 8...?", "10", "11"],
        ["Se Ana chegou antes de Bia, quem chegou depois?", "Bia", "Ana"],
        ["Metade de 18 é:", "9", "8"]
      ],
      media: [
        ["Uma moeda justa caiu cara três vezes. Na próxima jogada, a chance de cara é:", "A mesma de antes", "Menor porque já saiu muito"],
        ["Se nenhum círculo é quadrado e A é um círculo, A pode ser quadrado?", "Não", "Sim"],
        ["Qual número mantém o padrão 3, 6, 12, 24...?", "48", "36"],
        ["Uma decisão tem 70% de chance de ganhar 2 pontos e 30% de perder 1. O valor esperado é:", "Positivo", "Negativo"]
      ],
      dificil: [
        ["Confirmar apenas fatos que apoiam sua opinião é um exemplo de:", "Viés de confirmação", "Raciocínio aleatório"],
        ["Se A implica B, mas B ocorreu, podemos concluir obrigatoriamente que A ocorreu?", "Não", "Sim"],
        ["Em uma sequência que dobra e subtrai 1: 3, 5, 9, 17, o próximo é:", "33", "34"],
        ["Trocar de opção só porque o resultado anterior foi ruim, sem avaliar o processo, confunde:", "Qualidade da decisão com sorte", "Causa com evidência"]
      ]
    },
    {
      id: "mundo", name: "Mundo e conhecimento", accent: "#34d399",
      facil: [
        ["A água congela, ao nível do mar, aproximadamente a:", "0 °C", "10 °C"],
        ["O Brasil fica em qual continente?", "América do Sul", "Europa"],
        ["Qual astro ilumina naturalmente a Terra durante o dia?", "Sol", "Marte"],
        ["Plantas usam luz para produzir energia por meio da:", "Fotossíntese", "Evaporação"]
      ],
      media: [
        ["A refração acontece quando a luz:", "Muda de direção ao passar entre meios", "Desaparece no escuro"],
        ["Qual camada ajuda a proteger a Terra da radiação ultravioleta?", "Camada de ozônio", "Núcleo terrestre"],
        ["O prisma separa a luz branca porque as cores:", "Sofrem refrações diferentes", "Possuem o mesmo desvio"],
        ["A maior parte da superfície terrestre é coberta por:", "Água", "Desertos"]
      ],
      dificil: [
        ["Em um prisma, a cor que geralmente sofre maior desvio é:", "Violeta", "Vermelha"],
        ["A biodiversidade tende a tornar um ecossistema:", "Mais resiliente a mudanças", "Sempre mais frágil"],
        ["Uma hipótese científica confiável precisa ser:", "Testável e refutável", "Impossível de questionar"],
        ["Correlação entre dois eventos prova causalidade?", "Não, exige outras evidências", "Sim, automaticamente"]
      ]
    },
    {
      id: "digital", name: "Decisões digitais", accent: "#60a5fa",
      facil: [
        ["Uma senha mais segura costuma ter:", "Comprimento e combinação variados", "Apenas sua data de nascimento"],
        ["Ao receber um link estranho pedindo senha, você deve:", "Não abrir e conferir o remetente", "Digitar para testar"],
        ["Antes de publicar a foto de outra pessoa, é correto:", "Pedir permissão", "Publicar sem avisar"],
        ["Atualizações de segurança servem para:", "Corrigir falhas conhecidas", "Deixar a senha pública"]
      ],
      media: [
        ["Autenticação em dois fatores reduz o risco porque exige:", "Uma segunda prova de identidade", "Duas senhas iguais"],
        ["Um aplicativo pede acesso sem necessidade aos contatos. A decisão prudente é:", "Negar e revisar permissões", "Autorizar tudo"],
        ["Um vídeo viral pode ser manipulado. Antes de acreditar, procure:", "Contexto e fontes independentes", "Somente comentários"],
        ["Em Wi-Fi público, informações sensíveis devem ser enviadas:", "Apenas com conexão confiável e protegida", "Em qualquer página aberta"]
      ],
      dificil: [
        ["Uma mensagem usa urgência, autoridade e medo para obter dados. Isso indica:", "Engenharia social", "Criptografia"],
        ["Minimização de dados significa coletar:", "Somente o necessário para a finalidade", "Tudo para usar algum dia"],
        ["Um código anônimo persistente ainda pode exigir cuidado porque:", "Pode distinguir comportamentos recorrentes", "É sempre uma identidade pública"],
        ["Ao usar uma IA para decidir, a responsabilidade final deve permanecer:", "Com a pessoa que avalia o contexto", "Inteiramente com a ferramenta"]
      ]
    },
    {
      id: "recursos", name: "Recursos e planejamento", accent: "#fbbf24",
      facil: [
        ["Antes de gastar todo o dinheiro disponível, uma boa decisão é:", "Separar necessidades e reserva", "Ignorar despesas futuras"],
        ["Uma meta fica mais clara quando possui:", "Prazo e medida", "Somente vontade"],
        ["Comparar preços deve considerar também:", "Qualidade e custo total", "Apenas a cor da embalagem"],
        ["Guardar uma pequena parte com frequência ajuda a criar:", "Reserva", "Dívida"]
      ],
      media: [
        ["Uma compra parcelada sem juros ainda deve ser avaliada pelo:", "Comprometimento do orçamento futuro", "Valor da primeira parcela apenas"],
        ["Ao planejar um projeto, uma margem para imprevistos serve para:", "Absorver riscos sem abandonar o objetivo", "Aumentar gastos sem controle"],
        ["Se o custo de manter algo supera seu benefício, é razoável:", "Reavaliar ou encerrar", "Manter apenas porque começou"],
        ["Diversificar recursos reduz principalmente:", "Dependência de uma única opção", "Toda possibilidade de perda"]
      ],
      dificil: [
        ["Entre duas decisões com retorno igual, a que exige menos risco possui melhor:", "Relação risco-retorno", "Custo afundado"],
        ["Planejar cenários otimista, provável e pessimista ajuda a:", "Preparar respostas antes dos eventos", "Prever o futuro com certeza"],
        ["Um indicador melhora, mas o objetivo real piora. Isso sugere que o indicador:", "Pode estar medindo a coisa errada", "Deve ser seguido sem revisão"],
        ["Uma reserva de emergência prioriza normalmente:", "Liquidez e segurança", "Retorno máximo com alto risco"]
      ]
    }
  ];

  let root = null;
  let state = null;
  let nextTimer = null;

  function db() { return window.firebase?.database?.() || null; }
  function safe(value = "") { const div = document.createElement("div"); div.textContent = String(value); return div.innerHTML; }
  function playerId() {
    let id = "";
    try { id = localStorage.getItem(PLAYER_ID_KEY) || ""; } catch (_) {}
    if (!id) {
      id = `jogador-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`}`.replace(/[.#$/[\]]/g, "-");
      try { localStorage.setItem(PLAYER_ID_KEY, id); } catch (_) {}
    }
    return id;
  }
  function savedName() { try { return String(localStorage.getItem(PLAYER_NAME_KEY) || "").trim(); } catch (_) { return ""; } }
  function saveName(name) { try { localStorage.setItem(PLAYER_NAME_KEY, name); } catch (_) {} }
  function newState() {
    return {
      phase: "character", character: null, prism: null, prismValues: [], illuminatedPrism: null,
      chosenNumber: 0, playerName: savedName(), sessionId: `sessao-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      score: 0, correct: 0, wrong: 0, questionIndex: 0, currentQuestion: null, recentQuestions: [],
      sceneIndex: 0, startedAt: Date.now(), route: null, location: "", chapter: 1,
      chapterDecisions: 0, totalDecisions: 0, chapterGoal: 12, storyScore: 0,
      storyStats: { coragem: 0, sabedoria: 0, empatia: 0, recursos: 2, reputacao: 0, pistas: 0, relacoes: 0, energia: 3, segredo: 0 },
      usedStoryKeys: new Set(), usedEventIds: new Set(), currentStory: null, journeyFlags: {}, world: null
    };
  }

  function characterFace(character, selected = false) {
    return `<button class="prisma-character ${selected ? "is-selected" : ""}" type="button" data-character="${character.id}" style="--character:${character.color}">
      <span class="prisma-character-portrait"><img src="${character.image}" alt="${safe(character.name)} como ${safe(character.title)}" loading="lazy"></span>
      <strong>${character.name} · ${character.title}</strong><small>${character.trait}</small>
      <span class="prisma-character-attributes">${character.attributes.map((attribute) => `<em>${attribute}</em>`).join("")}</span>
    </button>`;
  }

  function renderCharacterPhase() {
    root.innerHTML = `<section class="prisma-screen prisma-character-screen">
      <header class="prisma-topbar"><button type="button" data-back-games><i class="fa-solid fa-arrow-left"></i> Jogos</button><div><span>Prisma das Decisões</span><small>Fase 1 · Quem toma a decisão?</small></div><button type="button" data-ranking><i class="fa-solid fa-trophy"></i> Ranking</button></header>
      <div class="prisma-intro"><span class="prisma-eyebrow">Dois personagens. Três destinos para cada um.</span><h1>Quem você quer se tornar?</h1><p>Escolha Caio ou Lia e uma das três características iniciais. Aparência, atributos, problemas e consequências mudarão com o perfil.</p></div>
      <div class="prisma-character-families">${["caio", "lia"].map((family) => {
        const options = characters.filter((character) => character.family === family);
        return `<section class="prisma-character-family"><header><span>${family === "caio" ? "Personagem 1" : "Personagem 2"}</span><h2>${options[0].name}</h2><small>Escolha uma das 3 versões para começar</small></header><div class="prisma-character-grid">${options.map((character) => characterFace(character, state.character?.id === character.id)).join("")}</div></section>`;
      }).join("")}</div>
    </section>`;
    bindCommon();
    root.querySelectorAll("[data-character]").forEach((button) => button.addEventListener("click", () => {
      state.character = characters.find((item) => item.id === button.dataset.character) || characters[0];
      button.classList.add("is-selected");
      setTimeout(renderPrismPhase, 140);
    }));
  }

  function prismMarkup(prism) {
    return `<button type="button" class="prisma-crystal" data-prism="${prism.id}" style="--prism:${prism.color}" aria-label="${prism.name}, ${prism.facets} lados">
      <span class="crystal-shape">${Array.from({ length: prism.facets }, (_, index) => `<i style="--facet:${index}"></i>`).join("")}</span>
      <strong>${prism.name}</strong><small>${prism.facets} lados · ${prism.message}</small>
    </button>`;
  }

  function generateValues(prism, x = .5, y = .5) {
    const movement = Math.round((x - .5) * 52 + (.5 - y) * 34);
    return Array.from({ length: prism.facets }, (_, index) => {
      const raw = prism.seed + state.character.id.length * 7 + index * (prism.facets + 9) + movement;
      return ((raw % 100) + 100) % 100 + 1;
    });
  }

  function updateProjection(prism, x, y) {
    state.illuminatedPrism = prism;
    state.prismValues = generateValues(prism, x, y);
    const stage = root.querySelector("[data-light-stage]");
    if (stage) {
      stage.dataset.activePrism = prism.id;
      const shift = Math.round((x - .5) * 34);
      stage.style.setProperty("--refraction-shift", `${shift}deg`);
      stage.style.setProperty("--number-drift-x", `${Math.round((x - .5) * 26)}px`);
      stage.style.setProperty("--number-drift-y", `${Math.round((.5 - y) * 20)}px`);
      const rays = stage.querySelector(".prisma-refraction-rays");
      if (rays) rays.innerHTML = state.prismValues.map((value, index) => {
        const spread = (index - (state.prismValues.length - 1) / 2) * (48 / Math.max(1, state.prismValues.length - 1));
        const angle = spread + shift;
        return `<i style="--ray:${index};--ray-angle:${angle}deg"><b style="--label-angle:${-angle}deg">${value}</b></i>`;
      }).join("");
    }
    root.querySelectorAll("[data-prism]").forEach((element) => element.classList.toggle("is-lit", element.dataset.prism === prism.id));
    const projection = root.querySelector("[data-projection]");
    if (projection) projection.innerHTML = `<span>${prism.name} · ${prism.facets} lados</span><div>${state.prismValues.map((value, index) => `<b style="--float-delay:${index * -.37}s;--float-x:${((index % 3) - 1) * 8}px;--float-y:${(index % 2 ? -1 : 1) * 7}px">${value}</b>`).join("")}</div><small>Mova a luz: o ponto de entrada altera os números e os raios refratados.</small>`;
    const choose = root.querySelector("[data-choose-prism]");
    if (choose) { choose.disabled = false; choose.innerHTML = `Escolher ${prism.name} <i class="fa-solid fa-check"></i>`; }
  }

  function aimFlashlight(event) {
    const stage = root.querySelector("[data-light-stage]");
    if (!stage) return;
    const point = event.touches?.[0] || event;
    const bounds = stage.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (point.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (point.clientY - bounds.top) / bounds.height));
    stage.style.setProperty("--light-x", `${x * 100}%`);
    stage.style.setProperty("--light-y", `${y * 100}%`);
    stage.classList.add("is-aiming");
    let nearest = null;
    let nearestDistance = Infinity;
    root.querySelectorAll("[data-prism]").forEach((element) => {
      const rect = element.getBoundingClientRect();
      const dx = point.clientX - (rect.left + rect.width / 2);
      const dy = point.clientY - (rect.top + rect.height / 2);
      const distance = Math.hypot(dx, dy);
      if (distance < nearestDistance) { nearestDistance = distance; nearest = element; }
    });
    if (!nearest || nearestDistance > Math.max(115, bounds.width * .22)) return;
    const prism = prisms.find((item) => item.id === nearest.dataset.prism);
    if (!prism) return;
    const prismBounds = nearest.getBoundingClientRect();
    const localX = Math.max(0, Math.min(1, (point.clientX - prismBounds.left) / prismBounds.width));
    const localY = Math.max(0, Math.min(1, (point.clientY - prismBounds.top) / prismBounds.height));
    updateProjection(prism, localX, localY);
  }

  function renderPrismPhase() {
    state.phase = "prism";
    root.innerHTML = `<section class="prisma-screen prisma-lab-screen">
      <header class="prisma-topbar"><button type="button" data-back-character><i class="fa-solid fa-arrow-left"></i> Personagem</button><div><span>Sala dos prismas</span><small>Aponte a lanterna para o lado maior</small></div><button type="button" data-ranking><i class="fa-solid fa-trophy"></i> Ranking</button></header>
      <div class="prisma-lab-copy"><h1>Ilumine a face frontal</h1><p>Mova a lanterna até a luz atingir a frente do prisma. Os raios atravessarão o cristal e aparecerão do outro lado.</p></div>
      <div class="prisma-light-stage" data-light-stage>
        <div class="prisma-wall"><div class="prisma-projection" data-projection><span>A parede aguarda sua luz</span><div><b>?</b></div><small>Aponte para um dos três prismas.</small></div></div>
        <div class="prisma-beam"></div><div class="prisma-refraction-rays" aria-label="Raios refratados com números"></div><div class="prisma-flashlight"><i class="fa-solid fa-lightbulb"></i></div>
        <div class="prisma-crystals">${prisms.map(prismMarkup).join("")}</div>
      </div>
      <button class="prisma-primary" type="button" data-choose-prism disabled>Ilumine um prisma primeiro</button>
    </section>`;
    bindCommon();
    root.querySelector("[data-back-character]")?.addEventListener("click", renderCharacterPhase);
    const stage = root.querySelector("[data-light-stage]");
    stage?.addEventListener("pointermove", aimFlashlight);
    stage?.addEventListener("pointerdown", (event) => { stage.setPointerCapture?.(event.pointerId); aimFlashlight(event); });
    stage?.addEventListener("touchmove", aimFlashlight, { passive: true });
    root.querySelectorAll("[data-prism]").forEach((element) => element.addEventListener("click", () => {
      const prism = prisms.find((item) => item.id === element.dataset.prism);
      updateProjection(prism, .5, .5);
    }));
    root.querySelector("[data-choose-prism]")?.addEventListener("click", () => {
      if (!state.illuminatedPrism) return;
      state.prism = state.illuminatedPrism;
      renderNumberChoice();
    });
  }

  function renderNumberChoice() {
    root.innerHTML = `<section class="prisma-screen prisma-number-screen">
      <header class="prisma-topbar"><button type="button" data-back-prism><i class="fa-solid fa-arrow-left"></i> Prismas</button><div><span>${state.prism.name}</span><small>${state.prism.facets} possibilidades projetadas</small></div><button type="button" data-ranking><i class="fa-solid fa-trophy"></i> Ranking</button></header>
      <div class="prisma-number-copy"><span>A luz atravessou o prisma</span><h1>Escolha um dos raios</h1><p>Cada raio carrega um número. Ele será a semente dos acontecimentos encontrados no mapa.</p></div>
      <div class="prisma-ray-choice-stage" style="--ray-count:${state.prismValues.length}">
        <div class="prisma-ray-flashlight"><i class="fa-solid fa-lightbulb"></i><span></span></div>
        <div class="prisma-ray-prism" style="--prism:${state.prism.color}"><i></i></div>
        <div class="prisma-number-rays">${state.prismValues.map((number, index) => `<button type="button" data-number="${number}" style="--ray-index:${index};--ray-angle:${(index - (state.prismValues.length - 1) / 2) * (48 / Math.max(1, state.prismValues.length - 1))}deg"><i></i><span>${number}</span></button>`).join("")}</div>
      </div>
      <small class="prisma-ray-instruction">Toque no número que aparece na ponta de um raio.</small>
    </section>`;
    bindCommon();
    root.querySelector("[data-back-prism]")?.addEventListener("click", renderPrismPhase);
    root.querySelectorAll("[data-number]").forEach((button) => button.addEventListener("click", () => confirmDecision(Number(button.dataset.number))));
  }

  function confirmDecision(number) {
    state.chosenNumber = number;
    const storyRoutes = window.PRISMA_STORY_ENGINE?.routes || [];
    const route = storyRoutes[Math.floor((number - 1) / 25)] || storyRoutes[0];
    root.insertAdjacentHTML("beforeend", `<div class="prisma-modal" data-decision-modal><section><span class="prisma-modal-icon"><i class="fa-solid fa-diamond"></i></span><h2>Essa vai ser sua decisão?</h2><strong>Número ${number} · ${safe(route?.name || "Destino desconhecido")}</strong><p>Está preparado para as consequências dela? Não haverá uma resposta perfeita: cada escolha mudará ${safe(state.character?.name || "o personagem")} e o mundo ao redor.</p><div><button type="button" class="prisma-secondary" data-decision-no>Não, escolher outro número</button><button type="button" class="prisma-primary" data-decision-yes>Sim, eu assumo</button></div></section></div>`);
    root.querySelector("[data-decision-no]")?.addEventListener("click", () => root.querySelector("[data-decision-modal]")?.remove());
    root.querySelector("[data-decision-yes]")?.addEventListener("click", renderNameGate);
  }

  function renderNameGate() {
    root.querySelector("[data-decision-modal]")?.remove();
    root.insertAdjacentHTML("beforeend", `<div class="prisma-modal" data-name-modal><form><span class="prisma-modal-icon"><i class="fa-solid fa-user-pen"></i></span><h2>Assine sua decisão</h2><p>O nome é obrigatório para salvar a história, seus desfechos e a posição no ranking.</p><label>Seu nome<input name="playerName" maxlength="32" autocomplete="nickname" value="${safe(state.playerName)}" placeholder="Digite seu nome" required></label><small data-name-error></small><div><button type="button" class="prisma-secondary" data-name-back>Voltar</button><button type="submit" class="prisma-primary">Abrir o mapa da história</button></div></form></div>`);
    root.querySelector("[data-name-back]")?.addEventListener("click", () => root.querySelector("[data-name-modal]")?.remove());
    root.querySelector("[data-name-modal] form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = String(new FormData(event.currentTarget).get("playerName") || "").trim().replace(/\s+/g, " ").slice(0, 32);
      if (name.length < 2) { root.querySelector("[data-name-error]").textContent = "Digite pelo menos 2 caracteres."; return; }
      state.playerName = name;
      saveName(name);
      state.score = 0; state.correct = 0; state.wrong = 0; state.questionIndex = 0; state.recentQuestions = [];
      initializeStoryStats();
      initializeWorldState();
      renderWorldMap(true);
    });
    setTimeout(() => root.querySelector("[name='playerName']")?.focus(), 30);
  }

  function initializeWorldState() {
    cleanupWorld();
    const objectiveIndex = Math.abs(state.chosenNumber + state.prism.facets) % WORLD_OBJECTIVES.length;
    state.world = {
      x: 202, y: 545, facing: "down", keys: {}, frame: 0, last: 0, abort: null,
      money: 100 + (state.chosenNumber % 31), energy: 8, minutes: 8 * 60,
      transport: "pe", distance: 0, visits: {}, pending: [], objectiveIndex,
      objective: WORLD_OBJECTIVES[objectiveIndex], objectiveCompleted: 0,
      autoTarget: null, lastPlace: ""
    };
  }

  function cleanupWorld() {
    const world = state?.world;
    if (!world) return;
    if (world.frame) cancelAnimationFrame(world.frame);
    world.abort?.abort();
    world.frame = 0;
  }

  function worldTime(minutes = 0) {
    const normalized = ((Math.round(minutes) % 1440) + 1440) % 1440;
    return `${String(Math.floor(normalized / 60)).padStart(2, "0")}:${String(normalized % 60).padStart(2, "0")}`;
  }

  function currentObjective() {
    return state.world?.objective || WORLD_OBJECTIVES[0];
  }

  function renderWorldMap(firstVisit = false) {
    cleanupWorld();
    if (!state.world) initializeWorldState();
    const world = state.world;
    root.innerHTML = `<section class="prisma-screen prisma-world-screen">
      <header class="prisma-topbar prisma-world-topbar"><button type="button" data-back-games><i class="fa-solid fa-door-open"></i> Sair</button><div><span>Mapa das Escolhas</span><small>${safe(state.character?.name)} · ${safe(state.character?.title)}</small></div><button type="button" data-ranking><i class="fa-solid fa-trophy"></i> Ranking</button></header>
      <div class="prisma-world-hud">
        <article><i class="fa-solid fa-location-arrow"></i><span><small>Sugestão atual — você pode ignorar</small><strong data-world-objective>${safe(currentObjective().text)}</strong></span></article>
        <div><span><i class="fa-solid fa-wallet"></i><b data-world-money>R$ ${world.money}</b></span><span><i class="fa-solid fa-bolt"></i><b data-world-energy>${world.energy}</b></span><span><i class="fa-solid fa-clock"></i><b data-world-time>${worldTime(world.minutes)}</b></span><span><i class="fa-solid fa-person-walking"></i><b data-world-transport>${world.transport === "carro" ? "Carro" : "A pé"}</b></span></div>
      </div>
      <div class="prisma-world-layout">
        <div class="prisma-world-stage"><canvas data-world-canvas width="960" height="576" aria-label="Mapa urbano livre para caminhar"></canvas><div class="prisma-world-toast" data-world-toast></div><div class="prisma-world-place-label" data-world-place>Explore o mapa livremente</div></div>
        <aside class="prisma-world-journal"><span>Seu dia</span><h3>Escolhas em movimento</h3><p>Vá ao destino sugerido ou caminhe para qualquer outro lugar. Toda decisão pode mudar o que acontecerá depois.</p><div data-world-pending>${world.pending.length ? `${world.pending.length} consequência(s) aguardando` : "Nenhuma consequência pendente"}</div><small>WASD, setas ou controles na tela</small></aside>
      </div>
      <div class="prisma-world-controls"><div class="prisma-world-dpad"><button data-world-dir="up" aria-label="Subir">▲</button><button data-world-dir="left" aria-label="Esquerda">◀</button><i></i><button data-world-dir="right" aria-label="Direita">▶</button><button data-world-dir="down" aria-label="Descer">▼</button></div><button class="prisma-world-action" data-world-action><b>A</b><span data-world-action-label>EXPLORAR</span></button></div>
    </section>`;
    bindCommon();
    startWorldEngine();
    if (firstVisit) worldToast("O mapa é livre. A missão é apenas uma sugestão: escolha para onde ir.", 4200);
  }

  function startWorldEngine() {
    const world = state.world;
    const canvas = root.querySelector("[data-world-canvas]");
    if (!world || !canvas) return;
    world.canvas = canvas;
    world.ctx = canvas.getContext("2d");
    world.abort = new AbortController();
    const signal = world.abort.signal;
    const keyMap = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
    window.addEventListener("keydown", (event) => {
      const direction = keyMap[event.key];
      if (direction) { event.preventDefault(); world.keys[direction] = true; world.autoTarget = null; }
      if (["Enter", "e", "E", " "].includes(event.key)) { event.preventDefault(); worldAction(); }
    }, { signal });
    window.addEventListener("keyup", (event) => { const direction = keyMap[event.key]; if (direction) world.keys[direction] = false; }, { signal });
    root.querySelectorAll("[data-world-dir]").forEach((button) => {
      const direction = button.dataset.worldDir;
      const start = (event) => { event.preventDefault(); world.keys[direction] = true; world.autoTarget = null; };
      const stop = () => { world.keys[direction] = false; };
      button.addEventListener("pointerdown", start, { signal });
      button.addEventListener("pointerup", stop, { signal });
      button.addEventListener("pointercancel", stop, { signal });
      button.addEventListener("pointerleave", stop, { signal });
    });
    root.querySelector("[data-world-action]")?.addEventListener("click", worldAction, { signal });
    world.last = performance.now();
    world.frame = requestAnimationFrame(worldLoop);
  }

  function worldBlocked(x, y) {
    if (x < 18 || y < 18 || x > WORLD.width - 18 || y > WORLD.height - 18) return true;
    return WORLD_PLACES.some((place) => x > place.x - 15 && x < place.x + place.w + 15 && y > place.y - 15 && y < place.y + place.h + 15);
  }

  function moveWorldPlayer(dx, dy, distance) {
    const world = state.world;
    if (!world) return;
    const nx = world.x + dx * distance;
    const ny = world.y + dy * distance;
    if (!worldBlocked(nx, world.y)) world.x = nx;
    if (!worldBlocked(world.x, ny)) world.y = ny;
    world.distance += Math.abs(dx * distance) + Math.abs(dy * distance);
    if (Math.abs(dx) > Math.abs(dy)) world.facing = dx > 0 ? "right" : "left";
    else if (dy) world.facing = dy > 0 ? "down" : "up";
  }

  function worldCamera() {
    const world = state.world;
    return { x: Math.max(0, Math.min(WORLD.width - WORLD.viewWidth, world.x - WORLD.viewWidth / 2)), y: Math.max(0, Math.min(WORLD.height - WORLD.viewHeight, world.y - WORLD.viewHeight / 2)) };
  }

  function nearestWorldPlace(maxDistance = 92) {
    const world = state.world;
    return WORLD_PLACES.map((place) => ({ ...place, distance: Math.hypot(world.x - place.entrance.x, world.y - place.entrance.y) })).filter((place) => place.distance <= maxDistance).sort((a, b) => a.distance - b.distance)[0] || null;
  }

  function worldLoop(now) {
    const world = state?.world;
    if (!world?.ctx || !root?.querySelector("[data-world-canvas]")) return;
    const dt = Math.min(34, now - world.last || 16);
    world.last = now;
    if (!root.querySelector(".prisma-world-modal") && !root.querySelector("[data-ranking-modal]")) {
      let dx = Number(!!world.keys.right) - Number(!!world.keys.left);
      let dy = Number(!!world.keys.down) - Number(!!world.keys.up);
      if (!dx && !dy && world.autoTarget) {
        const distance = Math.hypot(world.autoTarget.x - world.x, world.autoTarget.y - world.y);
        if (distance < 8) world.autoTarget = null;
        else { dx = (world.autoTarget.x - world.x) / distance; dy = (world.autoTarget.y - world.y) / distance; }
      }
      if (dx || dy) {
        const length = Math.hypot(dx, dy) || 1;
        const speed = (world.transport === "carro" ? .27 : .15) * dt;
        moveWorldPlayer(dx / length, dy / length, speed);
      }
      world.moving = Boolean(dx || dy);
    } else {
      world.moving = false;
    }
    drawWorld(now);
    updateWorldInteraction();
    world.frame = requestAnimationFrame(worldLoop);
  }

  function drawWorld(now) {
    const world = state.world, ctx = world.ctx, cam = worldCamera();
    ctx.clearRect(0, 0, WORLD.viewWidth, WORLD.viewHeight);
    ctx.save(); ctx.translate(-cam.x, -cam.y);
    const grass = ctx.createLinearGradient(0, 0, WORLD.width, WORLD.height); grass.addColorStop(0, "#6f9e54"); grass.addColorStop(.55, "#84ad61"); grass.addColorStop(1, "#5d914f"); ctx.fillStyle = grass; ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    for (let x = 8; x < WORLD.width; x += 37) for (let y = 12; y < WORLD.height; y += 43) { const tone = (x * 13 + y * 7) % 3; ctx.fillStyle = tone ? "rgba(38,91,45,.12)" : "rgba(229,244,190,.12)"; ctx.fillRect(x, y, 2, 6); }
    drawWorldRoad(ctx, 0, 320, WORLD.width, 210, "horizontal"); drawWorldRoad(ctx, 370, 0, 340, WORLD.height, "vertical"); drawWorldRoad(ctx, 1070, 0, 170, WORLD.height, "vertical");
    ctx.fillStyle = "#c8c5b8"; ctx.fillRect(0, 302, WORLD.width, 18); ctx.fillRect(0, 530, WORLD.width, 18); ctx.fillRect(350, 0, 20, WORLD.height); ctx.fillRect(710, 0, 20, WORLD.height); ctx.fillRect(1050, 0, 20, WORLD.height); ctx.fillRect(1240, 0, 20, WORLD.height);
    ctx.fillStyle = "rgba(255,255,255,.38)"; for (let x = 0; x < WORLD.width; x += 28) { ctx.fillRect(x, 305, 18, 2); ctx.fillRect(x, 540, 18, 2); } for (let y = 0; y < WORLD.height; y += 28) { ctx.fillRect(357, y, 2, 18); ctx.fillRect(718, y, 2, 18); ctx.fillRect(1057, y, 2, 18); ctx.fillRect(1248, y, 2, 18); }
    drawCrosswalk(ctx, 390, 338, "vertical"); drawCrosswalk(ctx, 665, 472, "vertical"); drawCrosswalk(ctx, 1088, 338, "vertical"); drawCrosswalk(ctx, 1188, 472, "vertical");
    [[42,285],[405,282],[760,282],[1010,286],[1325,288],[340,585],[770,585],[1015,558],[1350,570]].forEach(([x,y], index) => drawWorldTree(ctx, x, y, 1 + (index % 3) * .08));
    [[330,343],[745,506],[1024,343],[1275,506]].forEach(([x,y]) => drawStreetlight(ctx,x,y));
    drawParkedCar(ctx, 770, 357, "#dbeafe", false); drawParkedCar(ctx, 890, 495, "#b91c1c", true); drawParkedCar(ctx, 1295, 365, "#1d4ed8", false);
    WORLD_PLACES.forEach((place) => drawWorldPlace(ctx, place, now));
    drawWorldPlayer(ctx, world, now);
    ctx.restore();
  }

  function worldRoundRect(ctx, x, y, width, height, radius = 10) {
    const r = Math.min(radius, width / 2, height / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + width, y, x + width, y + height, r); ctx.arcTo(x + width, y + height, x, y + height, r); ctx.arcTo(x, y + height, x, y, r); ctx.arcTo(x, y, x + width, y, r); ctx.closePath();
  }

  function drawWorldRoad(ctx, x, y, width, height, direction) {
    const road = direction === "horizontal" ? ctx.createLinearGradient(0, y, 0, y + height) : ctx.createLinearGradient(x, 0, x + width, 0); road.addColorStop(0, "#4a5058"); road.addColorStop(.5, "#333940"); road.addColorStop(1, "#4b5159"); ctx.fillStyle = road; ctx.fillRect(x, y, width, height);
    ctx.fillStyle = "rgba(255,255,255,.035)"; for (let i = 0; i < width + height; i += 31) { if (direction === "horizontal") ctx.fillRect(x + i, y + 22 + (i % 5) * 27, 8, 2); else ctx.fillRect(x + 22 + (i % 5) * 45, y + i, 2, 8); }
    ctx.fillStyle = "#e9d06a"; if (direction === "horizontal") for (let i = x + 18; i < x + width; i += 92) ctx.fillRect(i, y + height / 2 - 3, 52, 6); else for (let i = y + 18; i < y + height; i += 92) ctx.fillRect(x + width / 2 - 3, i, 6, 52);
  }

  function drawCrosswalk(ctx, x, y, direction) { ctx.fillStyle = "rgba(248,250,252,.82)"; for (let i = 0; i < 7; i += 1) direction === "vertical" ? ctx.fillRect(x + i * 16, y, 10, 48) : ctx.fillRect(x, y + i * 16, 48, 10); }
  function drawWorldTree(ctx, x, y, scale = 1) { ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale); ctx.fillStyle="rgba(15,45,25,.25)"; ctx.beginPath(); ctx.ellipse(7,18,29,12,-.2,0,Math.PI*2); ctx.fill(); ctx.fillStyle="#6b4425"; ctx.fillRect(-4,3,8,24); ["#255f38","#2f7542","#3f8b4c"].forEach((color,index)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc((index-1)*10,-5-index*3,20-index*2,0,Math.PI*2);ctx.fill()}); ctx.restore(); }
  function drawStreetlight(ctx,x,y){ctx.save();ctx.strokeStyle="#374151";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-43);ctx.lineTo(x+11,y-43);ctx.stroke();ctx.fillStyle="#fef3c7";ctx.shadowColor="#fde68a";ctx.shadowBlur=14;ctx.fillRect(x+7,y-47,12,8);ctx.restore()}
  function drawParkedCar(ctx,x,y,color,vertical){ctx.save();ctx.translate(x,y);if(vertical)ctx.rotate(Math.PI/2);ctx.fillStyle="rgba(0,0,0,.22)";worldRoundRect(ctx,-34,-14,72,34,10);ctx.fill();ctx.fillStyle=color;worldRoundRect(ctx,-36,-17,72,32,9);ctx.fill();ctx.fillStyle="#8ecae6";worldRoundRect(ctx,-17,-13,34,24,6);ctx.fill();ctx.fillStyle="#111827";ctx.fillRect(-27,-20,13,5);ctx.fillRect(14,-20,13,5);ctx.fillRect(-27,15,13,5);ctx.fillRect(14,15,13,5);ctx.restore()}

  function drawWorldPlace(ctx, place, now) {
    const objective = currentObjective().place === place.id;
    ctx.save();
    if (place.id === "parque") {
      ctx.fillStyle="#3f7c46";worldRoundRect(ctx,place.x,place.y,place.w,place.h,24);ctx.fill();ctx.strokeStyle="#d8cfaa";ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(place.x+20,place.y+place.h-35);ctx.quadraticCurveTo(place.x+place.w*.5,place.y+40,place.x+place.w-20,place.y+place.h-55);ctx.stroke();for(let x=place.x+40;x<place.x+place.w;x+=74)drawWorldTree(ctx,x,place.y+72+(x%4)*25,.78);ctx.fillStyle="#754c2c";ctx.fillRect(place.x+135,place.y+145,62,8);ctx.fillRect(place.x+143,place.y+153,5,18);ctx.fillRect(place.x+185,place.y+153,5,18);
    } else {
      ctx.shadowColor = "rgba(0,0,0,.32)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 10; const roof=ctx.createLinearGradient(place.x,place.y,place.x,place.y+place.h);roof.addColorStop(0,place.color);roof.addColorStop(1,"#303747");ctx.fillStyle=roof;worldRoundRect(ctx,place.x,place.y,place.w,place.h,12);ctx.fill();ctx.shadowColor="transparent";
      ctx.fillStyle="rgba(255,255,255,.12)";for(let y=place.y+12;y<place.y+place.h-50;y+=18)ctx.fillRect(place.x+8,y,place.w-16,2);
      ctx.fillStyle="#e9e3d5";ctx.fillRect(place.x+4,place.y+place.h-58,place.w-8,58);ctx.fillStyle="#9ed3e5";for(let x=place.x+16;x<place.x+place.w-42;x+=55){worldRoundRect(ctx,x,place.y+place.h-48,36,28,4);ctx.fill();ctx.fillStyle="#d8f2f8";ctx.fillRect(x+4,place.y+place.h-44,3,20);ctx.fillStyle="#9ed3e5"}
      if (["mercado","padaria"].includes(place.id)){for(let x=place.x+4,index=0;x<place.x+place.w-4;x+=24,index++){ctx.fillStyle=index%2?"#fff7ed":place.color;ctx.fillRect(x,place.y+place.h-65,24,14)}}
    }
    ctx.fillStyle="rgba(8,15,28,.74)";worldRoundRect(ctx,place.x+16,place.y+14,place.w-32,38,9);ctx.fill();ctx.fillStyle="#fff";ctx.font="900 19px system-ui";ctx.textAlign="center";ctx.fillText(place.name,place.x+place.w/2,place.y+40);
    ctx.fillStyle="#283445";ctx.fillRect(place.entrance.x-22,place.entrance.y-38,44,38);ctx.fillStyle="#8ed6ee";ctx.fillRect(place.entrance.x-15,place.entrance.y-32,25,25);
    ctx.save();ctx.translate(place.entrance.x,place.entrance.y+12);ctx.rotate(Math.PI/4);ctx.fillStyle=objective?`rgba(250,204,21,${.76+Math.sin(now/220)*.2})`:"#e2e8f0";ctx.fillRect(objective?-12:-7,objective?-12:-7,objective?24:14,objective?24:14);ctx.restore();
    if(objective){ctx.fillStyle="#422006";ctx.font="900 11px system-ui";ctx.fillText("OBJETIVO",place.entrance.x,place.entrance.y+43)}
    ctx.restore();
  }

  function drawWorldPlayer(ctx, world, now) {
    ctx.save(); ctx.translate(world.x, world.y);
    if (world.transport === "carro") {
      const vertical=["up","down"].includes(world.facing);if(vertical)ctx.rotate(Math.PI/2);ctx.fillStyle="rgba(0,0,0,.28)";worldRoundRect(ctx,-34,-14,72,34,10);ctx.fill();ctx.fillStyle=state.character.color;worldRoundRect(ctx,-37,-18,74,34,10);ctx.fill();ctx.fillStyle="#bde8ff";worldRoundRect(ctx,-17,-14,34,25,6);ctx.fill();ctx.fillStyle="#fff7d6";ctx.fillRect(27,-13,7,7);ctx.fillRect(27,7,7,7);ctx.fillStyle="#111827";ctx.fillRect(-27,-22,14,6);ctx.fillRect(14,-22,14,6);ctx.fillRect(-27,16,14,6);ctx.fillRect(14,16,14,6);
    } else {
      const step=world.moving?Math.sin(now/85)*5:0,side=world.facing==="left"?-1:1;ctx.scale(side,1);ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();ctx.ellipse(2,25,17,6,0,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle="#172033";ctx.lineWidth=7;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-6,12);ctx.lineTo(-8+step,27);ctx.moveTo(6,12);ctx.lineTo(8-step,27);ctx.stroke();
      ctx.strokeStyle=state.character.color;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-12,-5);ctx.lineTo(-16-step*.5,11);ctx.moveTo(12,-5);ctx.lineTo(16+step*.5,11);ctx.stroke();
      ctx.fillStyle=state.character.color;worldRoundRect(ctx,-14,-12,28,30,9);ctx.fill();ctx.fillStyle="rgba(255,255,255,.28)";ctx.fillRect(-10,-7,20,4);
      ctx.fillStyle="#d9956c";ctx.fillRect(-4,-18,8,8);ctx.beginPath();ctx.arc(0,-25,11,0,Math.PI*2);ctx.fill();ctx.fillStyle="#2d1c22";ctx.beginPath();if(state.character.family==="lia"){ctx.ellipse(-2,-28,12,10,-.1,Math.PI,Math.PI*2);ctx.fill();ctx.fillRect(-11,-29,5,20)}else{ctx.arc(0,-29,11,Math.PI,Math.PI*2);ctx.fill();ctx.fillRect(-9,-28,18,5)}ctx.fillStyle="#1f2937";ctx.fillRect(-11+step,27,10,5);ctx.fillRect(2-step,27,10,5);
    }
    ctx.fillStyle = "#fff"; ctx.font = "800 11px system-ui"; ctx.textAlign = "center"; ctx.shadowColor="rgba(0,0,0,.8)";ctx.shadowBlur=4;ctx.fillText(state.character.name, 0, world.transport === "carro" ? -27 : 43);
    ctx.restore();
  }

  function updateWorldInteraction() {
    const place = nearestWorldPlace();
    const label = root.querySelector("[data-world-place]");
    const actionLabel = root.querySelector("[data-world-action-label]");
    if (label) label.textContent = place ? `${place.name}: pressione A para decidir` : "Caminhe livremente pelo mapa";
    if (actionLabel) actionLabel.textContent = place ? `ENTRAR EM ${place.name.toUpperCase()}` : "EXPLORAR";
  }

  function worldToast(text, duration = 2600) {
    const toast = root?.querySelector("[data-world-toast]");
    if (!toast) return;
    toast.textContent = text; toast.classList.add("show"); clearTimeout(state.world.toastTimer);
    state.world.toastTimer = setTimeout(() => toast.classList.remove("show"), duration);
  }

  function worldAction() {
    if (!state?.world || root.querySelector(".prisma-world-modal")) return;
    const place = nearestWorldPlace();
    if (!place) return worldToast("Aproxime-se da entrada de um local para fazer uma escolha.");
    openWorldDecision(place);
  }

  function openWorldDecision(place) {
    const world = state.world;
    const events = WORLD_EVENTS[place.id] || [];
    const visit = Number(world.visits[place.id] || 0);
    const event = events[(visit + state.chosenNumber) % events.length];
    if (!event) return;
    const isObjective = currentObjective().place === place.id;
    root.insertAdjacentHTML("beforeend", `<div class="prisma-world-modal"><article style="--place:${place.color}"><button type="button" data-world-close aria-label="Fechar">×</button><span><i class="fa-solid ${place.icon}"></i>${safe(place.name)}${isObjective ? " · destino sugerido" : " · escolha livre"}</span><h2>${safe(event.title)}</h2><p>${safe(event.text)}</p><div>${event.choices.map((choice, index) => `<button type="button" data-world-choice="${index}"><strong>${safe(choice.label)}</strong><small>A consequência completa pode aparecer agora ou depois.</small></button>`).join("")}</div><button type="button" class="prisma-secondary" data-world-close>Não fazer nada e continuar andando</button></article></div>`);
    root.querySelectorAll("[data-world-close]").forEach((button) => button.addEventListener("click", () => root.querySelector(".prisma-world-modal")?.remove()));
    root.querySelectorAll("[data-world-choice]").forEach((button) => button.addEventListener("click", () => applyWorldChoice(place, event, event.choices[Number(button.dataset.worldChoice)])));
  }

  async function applyWorldChoice(place, event, choice) {
    const world = state.world;
    root.querySelector(".prisma-world-modal")?.remove();
    world.visits[place.id] = Number(world.visits[place.id] || 0) + 1;
    world.money += Number(choice.money || 0);
    world.energy = Math.max(0, Math.min(12, world.energy + Number(choice.energy || 0)));
    world.minutes += Number(choice.minutes || 12);
    if (choice.transport) world.transport = choice.transport;
    applyStoryEffects(choice.effects || {});
    state.totalDecisions += 1; state.chapterDecisions += 1;
    state.storyScore += Object.values(choice.effects || {}).reduce((sum, value) => sum + Number(value || 0), 0);
    if (choice.pending) world.pending.push({ ...choice.pending, due: state.totalDecisions + Number(choice.pending.after || 2), source: event.title, id: `${place.id}-${state.totalDecisions}` });
    const followedObjective = currentObjective().place === place.id;
    if (followedObjective) {
      world.objectiveCompleted += 1;
      world.objectiveIndex = (world.objectiveIndex + 1 + (state.chosenNumber % 2)) % WORLD_OBJECTIVES.length;
      world.objective = WORLD_OBJECTIVES[world.objectiveIndex];
    }
    updateWorldHud();
    await saveWorldDecision(place, event, choice, followedObjective);
    showWorldOutcome(place, choice, followedObjective);
  }

  function updateWorldHud() {
    const world = state.world;
    const set = (selector, value) => { const element = root?.querySelector(selector); if (element) element.textContent = value; };
    set("[data-world-money]", `R$ ${world.money}`); set("[data-world-energy]", world.energy); set("[data-world-time]", worldTime(world.minutes));
    set("[data-world-transport]", world.transport === "carro" ? "Carro" : "A pé"); set("[data-world-objective]", currentObjective().text);
    set("[data-world-pending]", world.pending.length ? `${world.pending.length} consequência(s) aguardando` : "Nenhuma consequência pendente");
  }

  function showWorldOutcome(place, choice, followedObjective) {
    root.insertAdjacentHTML("beforeend", `<div class="prisma-world-modal prisma-world-outcome"><article style="--place:${place.color}"><span><i class="fa-solid fa-shuffle"></i>Consequência imediata</span><h2>${safe(choice.label)}</h2><p>${safe(choice.outcome)}</p><div class="prisma-effect-list">${storyEffectChips(choice.effects || {})}${choice.money ? `<span class="${choice.money > 0 ? "is-positive" : "is-negative"}">Dinheiro ${choice.money > 0 ? "+" : ""}${choice.money}</span>` : ""}</div>${followedObjective ? `<small>Você seguiu a sugestão. Uma nova missão apareceu, mas continua livre para ignorá-la.</small>` : `<small>Você saiu da rota proposta. Essa escolha também passou a fazer parte da história.</small>`}<button type="button" class="prisma-primary" data-world-continue>Voltar ao mapa e caminhar</button></article></div>`);
    root.querySelector("[data-world-continue]")?.addEventListener("click", () => {
      root.querySelector(".prisma-world-modal")?.remove();
      worldAutoWalkFrom(place);
      setTimeout(resolveDueWorldConsequence, 180);
    });
  }

  function worldAutoWalkFrom(place) {
    const world = state.world;
    const center = { x: WORLD.width / 2, y: WORLD.height / 2 };
    const dx = center.x - place.entrance.x, dy = center.y - place.entrance.y, length = Math.hypot(dx, dy) || 1;
    world.autoTarget = { x: place.entrance.x + dx / length * 70, y: place.entrance.y + dy / length * 70 };
  }

  function resolveDueWorldConsequence() {
    const world = state.world;
    const index = world.pending.findIndex((item) => item.due <= state.totalDecisions);
    if (index < 0 || root.querySelector(".prisma-world-modal")) return;
    const pending = world.pending.splice(index, 1)[0];
    const roll = ((state.chosenNumber * 37 + state.totalDecisions * 19 + pending.id.length * 7) % 100) / 100;
    const good = pending.chance == null || roll < Number(pending.chance);
    const text = pending.chance == null ? pending.text : (good ? pending.good : pending.bad);
    const effects = pending.chance == null ? pending.effects : (good ? pending.goodEffects : pending.badEffects);
    const money = good ? Number(pending.goodMoney || 0) : Number(pending.badMoney || 0);
    applyStoryEffects(effects || {}); world.money += money; updateWorldHud();
    root.insertAdjacentHTML("beforeend", `<div class="prisma-world-modal prisma-world-delayed"><article><span><i class="fa-solid fa-hourglass-half"></i>Uma decisão voltou</span><h2>${safe(pending.title)}</h2><p>${safe(text)}</p><div class="prisma-effect-list">${storyEffectChips(effects || {})}${money ? `<span class="is-positive">Dinheiro +${money}</span>` : ""}</div><button type="button" class="prisma-primary" data-world-delayed-close>Continuar</button></article></div>`);
    root.querySelector("[data-world-delayed-close]")?.addEventListener("click", () => root.querySelector(".prisma-world-modal")?.remove());
  }

  function saveWorldDecision(place, event, choice, followedObjective) {
    const database = db();
    if (!database || !state.playerName) return Promise.resolve(false);
    const id = playerId(), now = Date.now(), world = state.world;
    const payload = { type: "vida-real", placeId: place.id, placeName: place.name, event: event.title, choice: choice.label, outcome: choice.outcome, followedObjective, effects: choice.effects || {}, money: world.money, energy: world.energy, time: worldTime(world.minutes), transport: world.transport, decisionNumber: state.totalDecisions, number: state.chosenNumber, prismId: state.prism.id, characterId: state.character.id, decidedAt: now };
    const decision = database.ref(`${GAME_PATH}/sessions/${id}/${state.sessionId}/decisions`).push().set(payload);
    const session = database.ref(`${GAME_PATH}/sessions/${id}/${state.sessionId}`).update({ playerName: state.playerName, characterId: state.character.id, characterProfile: state.character.title, totalDecisions: state.totalDecisions, currentPlace: place.id, currentObjective: currentObjective().place, money: world.money, energy: world.energy, transport: world.transport, stats: state.storyStats, updatedAt: now });
    const ranking = database.ref(`${GAME_PATH}/ranking/${id}`).transaction((current) => ({ ...(current || {}), playerName: state.playerName, characterId: state.character.id, characterProfile: state.character.title, totalDecisions: Number(current?.totalDecisions || 0) + 1, longestJourney: Math.max(Number(current?.longestJourney || 0), state.totalDecisions), freeChoices: Number(current?.freeChoices || 0) + (followedObjective ? 0 : 1), chosenNumber: state.chosenNumber, prismId: state.prism.id, lastPlace: place.name, updatedAt: now }));
    return Promise.allSettled([decision, session, ranking]);
  }

  function storyEngine() {
    return window.PRISMA_STORY_ENGINE || { locations: {}, routes: [], modifiers: [], eventsFor: () => [], fill: (value) => value, buildEnding: () => ({ title: "Um caminho em construção", text: "Cada escolha deixou uma marca." }) };
  }

  function initializeStoryStats() {
    state.storyStats = { coragem: 0, sabedoria: 0, empatia: 0, recursos: 2, reputacao: 0, pistas: 0, relacoes: 0, energia: 3, segredo: 0 };
    applyStoryEffects(state.character?.boosts || {});
    state.chapter = 1;
    state.chapterDecisions = 0;
    state.totalDecisions = 0;
    state.chapterGoal = 12 + (state.chosenNumber % 5);
    state.storyScore = 0;
    state.usedStoryKeys = new Set();
    state.usedEventIds = new Set();
    state.journeyFlags = {};
  }

  function applyStoryEffects(effects = {}) {
    Object.entries(effects || {}).forEach(([key, value]) => {
      state.storyStats[key] = Number(state.storyStats[key] || 0) + Number(value || 0);
    });
  }

  function storyStatLabel(key) {
    return { coragem: "Coragem", sabedoria: "Sabedoria", empatia: "Empatia", recursos: "Recursos", reputacao: "Confiança", pistas: "Pistas", relacoes: "Relações", energia: "Energia", segredo: "Segredos", pressao: "Pressão", retorno: "Retorno", intuicao: "Intuição" }[key] || key;
  }

  function storyEffectChips(effects = {}) {
    return Object.entries(effects).filter(([, value]) => Number(value)).map(([key, value]) => `<span class="${Number(value) > 0 ? "is-positive" : "is-negative"}">${storyStatLabel(key)} ${Number(value) > 0 ? "+" : ""}${value}</span>`).join("");
  }

  function renderStoryMap(initial = false) {
    const engine = storyEngine();
    const suggestedIndex = Math.floor((state.chosenNumber - 1) / 25);
    const routes = engine.routes || [];
    root.innerHTML = `<section class="prisma-screen prisma-story-map-screen">
      <header class="prisma-topbar"><button type="button" data-back-games><i class="fa-solid fa-arrow-left"></i> Jogos</button><div><span>Mapa das Consequências</span><small>Capítulo ${state.chapter} · ${state.playerName}</small></div><button type="button" data-ranking><i class="fa-solid fa-trophy"></i> Ranking</button></header>
      <div class="prisma-story-heading"><span>${initial ? "O primeiro destino" : "Um novo capítulo"}</span><h1>Onde ${safe(state.character?.name || "seu personagem")} quer chegar?</h1><p>O número ${state.chosenNumber} sugere um caminho, mas a decisão continua sendo sua. Cada rota possui centenas de combinações de encontros.</p></div>
      <div class="prisma-route-map">${routes.map((route, index) => `<button type="button" data-story-route="${route.id}" class="${index === suggestedIndex ? "is-suggested" : ""}" style="--route:${route.color}"><i class="fa-solid ${engine.locations[route.start]?.icon || "fa-location-dot"}"></i><span><strong>${safe(route.name)}</strong><small>${safe(engine.fill(route.description, { name: state.character?.name }))}</small></span>${index === suggestedIndex ? `<em>Chamado pelo prisma</em>` : ""}</button>`).join("")}</div>
      <div class="prisma-map-legend"><i class="fa-solid fa-route"></i><span>Você poderá mudar de lugar durante a história. O mapa se transforma após cada decisão.</span></div>
    </section>`;
    bindCommon();
    root.querySelectorAll("[data-story-route]").forEach((button) => button.addEventListener("click", () => {
      state.route = routes.find((route) => route.id === button.dataset.storyRoute) || routes[0];
      state.location = state.route.start;
      state.chapterDecisions = 0;
      state.chapterGoal = 12 + ((state.chosenNumber + state.chapter) % 5);
      renderStoryDecision();
    }));
  }

  function nextStoryCard() {
    const engine = storyEngine();
    const events = engine.eventsFor(state.character?.storyProfile || state.character?.id) || [];
    if (!events.length) return null;
    if (state.usedEventIds.size >= Math.max(1, events.length - 1)) state.usedEventIds = new Set();
    const seed = state.chosenNumber * 17 + state.prism.facets * 11 + state.totalDecisions * 7 + state.chapter * 13;
    let eventIndex = Math.abs(seed) % events.length;
    for (let attempt = 0; attempt < events.length && state.usedEventIds.has(events[eventIndex].id); attempt += 1) eventIndex = (eventIndex + 1) % events.length;
    const event = events[eventIndex];
    state.usedEventIds.add(event.id);
    const modifierIndex = Math.abs(seed + eventIndex * 3) % Math.max(1, engine.modifiers.length);
    const modifier = engine.modifiers[modifierIndex] || "em um momento decisivo";
    const key = `${event.id}|${state.location}|${modifierIndex}`;
    state.usedStoryKeys.add(key);
    return {
      ...event,
      key,
      modifier,
      text: engine.fill(event.text, { location: state.location, name: state.character?.name || "Lia" }),
      choices: event.choices.map((choice) => ({ ...choice, outcome: engine.fill(choice.outcome, { location: state.location, name: state.character?.name || "Lia" }) }))
    };
  }

  function storySceneClass() {
    const engine = storyEngine();
    return engine.locations[state.location]?.scene || SCENES[state.totalDecisions % SCENES.length];
  }

  function storyStatsMarkup() {
    const visible = ["coragem", "sabedoria", "empatia", "recursos", "reputacao", "pistas"];
    return visible.map((key) => `<span title="${storyStatLabel(key)}"><i class="fa-solid ${{ coragem: "fa-fire", sabedoria: "fa-brain", empatia: "fa-heart", recursos: "fa-toolbox", reputacao: "fa-handshake", pistas: "fa-magnifying-glass" }[key]}"></i><b>${Number(state.storyStats[key] || 0)}</b></span>`).join("");
  }

  function showJourneyMap() {
    const engine = storyEngine();
    const location = engine.locations[state.location] || {};
    const modal = document.createElement("div");
    modal.className = "prisma-journey-modal";
    modal.innerHTML = `<div class="prisma-journey-panel" role="dialog" aria-modal="true" aria-label="Mapa da jornada">
      <button type="button" class="prisma-journey-close" data-close-journey aria-label="Fechar"><i class="fa-solid fa-xmark"></i></button>
      <span>Mapa da jornada</span><h2>${safe(state.route?.name || "Caminho em construção")}</h2>
      <div class="prisma-journey-location"><i class="fa-solid ${location.icon || "fa-location-dot"}"></i><div><strong>${safe(location.name || "Destino desconhecido")}</strong><small>${safe(location.description || "Suas escolhas estão desenhando este lugar.")}</small></div></div>
      <div class="prisma-journey-progress"><i style="width:${Math.min(100, Math.round((state.chapterDecisions / Math.max(1, state.chapterGoal)) * 100))}%"></i></div>
      <p>${state.chapterDecisions} de ${state.chapterGoal} decisões neste capítulo · ${state.totalDecisions} na jornada inteira.</p>
      <div class="prisma-story-stats">${storyStatsMarkup()}</div>
      <button type="button" class="prisma-primary" data-close-journey>Continuar a história</button>
    </div>`;
    root.appendChild(modal);
    const close = () => modal.remove();
    modal.querySelectorAll("[data-close-journey]").forEach((button) => button.addEventListener("click", close));
    modal.addEventListener("click", (event) => { if (event.target === modal) close(); });
  }

  function renderStoryDecision() {
    const engine = storyEngine();
    const location = engine.locations[state.location] || {};
    state.currentStory = nextStoryCard();
    const story = state.currentStory;
    if (!story) return renderStoryEnding();
    state.sceneIndex = state.totalDecisions % SCENES.length;
    root.innerHTML = `<section class="prisma-screen prisma-question-screen prisma-story-screen scene-${storySceneClass()} scene-variation-${state.totalDecisions % 4}" style="--block:${state.route?.color || "#67e8f9"}">
      <header class="prisma-topbar"><button type="button" data-open-map><i class="fa-solid fa-map"></i> Mapa</button><div><span>${safe(location.name || "Caminho desconhecido")}</span><small>Capítulo ${state.chapter} · decisão ${state.chapterDecisions + 1}/${state.chapterGoal}</small></div><button type="button" data-ranking><i class="fa-solid fa-trophy"></i> Ranking</button></header>
      <div class="prisma-scene" aria-hidden="true"><i class="scene-sun"></i><i class="scene-back"></i><i class="scene-mid"></i><i class="scene-front"></i></div>
      <div class="prisma-story-status"><div><strong>${safe(state.playerName)}</strong><small>${safe(state.character?.title || "")} · número ${state.chosenNumber}</small></div><div class="prisma-story-stats">${storyStatsMarkup()}</div></div>
      <article class="prisma-question-card prisma-story-card">
        <div class="prisma-story-place"><i class="fa-solid ${location.icon || "fa-location-dot"}"></i><span>${safe(location.description || "")}</span></div>
        <span class="prisma-question-count">${safe(story.modifier)}</span>
        <h1>${safe(story.title)}</h1>
        <p class="prisma-story-problem">${safe(story.text)}</p>
        <div class="prisma-answer-grid prisma-story-choices">${story.choices.map((choice, index) => `<button type="button" data-story-choice="${index}"><span>${index === 0 ? "A" : "B"}</span><strong>${safe(choice.label)}</strong><small>O desfecho só aparece depois da decisão.</small></button>`).join("")}</div>
        <p class="prisma-question-reflection">Não existe resposta perfeita. Existem valores, riscos e consequências.</p>
      </article>
    </section>`;
    bindCommon();
    root.querySelector("[data-open-map]")?.addEventListener("click", showJourneyMap);
    root.querySelectorAll("[data-story-choice]").forEach((button) => button.addEventListener("click", () => chooseStoryPath(Number(button.dataset.storyChoice))));
  }

  async function chooseStoryPath(index) {
    const choice = state.currentStory?.choices?.[index];
    if (!choice) return;
    const previousLocation = state.location;
    applyStoryEffects(choice.effects);
    state.storyScore += Object.values(choice.effects || {}).reduce((sum, value) => sum + Number(value || 0), 0);
    state.location = choice.next || state.location;
    state.chapterDecisions += 1;
    state.totalDecisions += 1;
    await saveStoryDecision(choice, previousLocation);
    renderStoryOutcome(choice, previousLocation);
  }

  function renderStoryOutcome(choice, previousLocation) {
    const engine = storyEngine();
    const nextLocation = engine.locations[state.location] || {};
    const chapterComplete = state.chapterDecisions >= state.chapterGoal;
    root.innerHTML = `<section class="prisma-screen prisma-story-outcome-screen scene-${storySceneClass()}" style="--block:${state.route?.color || "#67e8f9"}">
      <header class="prisma-topbar"><button type="button" data-back-games><i class="fa-solid fa-door-open"></i> Sair</button><div><span>A consequência</span><small>${safe(engine.locations[previousLocation]?.name || "")} → ${safe(nextLocation.name || "")}</small></div><button type="button" data-ranking><i class="fa-solid fa-trophy"></i> Ranking</button></header>
      <article class="prisma-outcome-card"><span class="prisma-modal-icon"><i class="fa-solid fa-shuffle"></i></span><h1>${safe(choice.label)}</h1><p>${safe(choice.outcome)}</p><div class="prisma-effect-list">${storyEffectChips(choice.effects)}</div><div class="prisma-next-place"><i class="fa-solid ${nextLocation.icon || "fa-location-dot"}"></i><span><small>O caminho agora leva para</small><strong>${safe(nextLocation.name || "um destino desconhecido")}</strong></span></div><button type="button" class="prisma-primary" data-story-continue>${chapterComplete ? "Ver o desfecho deste capítulo" : "Continuar a história"} <i class="fa-solid fa-arrow-right"></i></button></article>
    </section>`;
    bindCommon();
    root.querySelector("[data-story-continue]")?.addEventListener("click", chapterComplete ? renderStoryEnding : renderStoryDecision);
  }

  function renderStoryEnding() {
    const ending = storyEngine().buildEnding(state.route?.id, state.storyStats, state.journeyFlags, state.character?.name);
    const dominantLabel = storyStatLabel(ending.dominant);
    root.innerHTML = `<section class="prisma-screen prisma-ending-screen scene-${storySceneClass()}" style="--block:${ending.route?.color || "#67e8f9"}">
      <header class="prisma-topbar"><button type="button" data-back-games><i class="fa-solid fa-arrow-left"></i> Jogos</button><div><span>Desfecho do capítulo ${state.chapter}</span><small>${state.totalDecisions} decisões registradas</small></div><button type="button" data-ranking><i class="fa-solid fa-trophy"></i> Ranking</button></header>
      <article class="prisma-ending-card"><span class="prisma-ending-kicker">Seu caminho dominante: ${safe(dominantLabel)}</span><h1>${safe(ending.title)}</h1><p>${safe(ending.text)}</p><div class="prisma-ending-character">${characterFace(state.character, true)}</div><div class="prisma-ending-stats">${storyStatsMarkup()}</div><blockquote>“O prisma não escolheu por você. Ele apenas tornou visíveis as consequências.”</blockquote><div class="prisma-ending-actions"><button type="button" class="prisma-secondary" data-new-story>Começar outra história</button><button type="button" class="prisma-primary" data-next-chapter>Continuar em um novo capítulo</button></div></article>
    </section>`;
    bindCommon();
    saveStoryEnding(ending);
    root.querySelector("[data-next-chapter]")?.addEventListener("click", () => { state.chapter += 1; state.chapterDecisions = 0; renderStoryMap(false); });
    root.querySelector("[data-new-story]")?.addEventListener("click", () => { state = newState(); renderCharacterPhase(); });
  }

  function saveStoryDecision(choice, previousLocation) {
    if (!state.playerName) return Promise.resolve(false);
    const database = db();
    if (!database) return Promise.resolve(false);
    const id = playerId();
    const now = Date.now();
    const decisionRef = database.ref(`${GAME_PATH}/sessions/${id}/${state.sessionId}/decisions`).push();
    const decision = decisionRef.set({
      eventId: state.currentStory.id, title: state.currentStory.title, choice: choice.label,
      outcome: choice.outcome, effects: choice.effects || {}, from: previousLocation, to: state.location,
      routeId: state.route?.id || "", chapter: state.chapter, decisionNumber: state.totalDecisions,
      number: state.chosenNumber, prismId: state.prism.id, characterId: state.character.id,
      characterName: state.character.name, characterProfile: state.character.title, decidedAt: now
    });
    const session = database.ref(`${GAME_PATH}/sessions/${id}/${state.sessionId}`).update({
      playerName: state.playerName, storyScore: state.storyScore, stats: state.storyStats,
      totalDecisions: state.totalDecisions, chapter: state.chapter, routeId: state.route?.id || "",
      location: state.location, number: state.chosenNumber, prismId: state.prism.id,
      characterId: state.character.id, characterName: state.character.name,
      characterProfile: state.character.title, startedAt: state.startedAt, updatedAt: now
    });
    const ranking = database.ref(`${GAME_PATH}/ranking/${id}`).transaction((current) => {
      const previous = current || {};
      return {
        playerName: state.playerName,
        bestScore: Math.max(Number(previous.bestScore ?? state.storyScore), state.storyScore),
        currentScore: state.storyScore,
        totalDecisions: Number(previous.totalDecisions || 0) + 1,
        longestJourney: Math.max(Number(previous.longestJourney || 0), state.totalDecisions),
        chaptersCompleted: Number(previous.chaptersCompleted || 0),
        sessions: previous.lastSessionId === state.sessionId ? Math.max(1, Number(previous.sessions || 1)) : Number(previous.sessions || 0) + 1,
        lastSessionId: state.sessionId,
        chosenNumber: state.chosenNumber, prismId: state.prism.id, characterId: state.character.id,
        characterName: state.character.name, characterProfile: state.character.title,
        routeId: state.route?.id || "", updatedAt: now
      };
    });
    return Promise.allSettled([decision, session, ranking]);
  }

  function saveStoryEnding(ending) {
    const database = db();
    if (!database || !state.playerName) return;
    const id = playerId();
    const now = Date.now();
    database.ref(`${GAME_PATH}/sessions/${id}/${state.sessionId}/endings/chapter-${state.chapter}`).set({
      title: ending.title, text: ending.text, dominant: ending.dominant, routeId: state.route?.id || "",
      stats: state.storyStats, decisions: state.chapterDecisions, completedAt: now
    }).catch(() => {});
    database.ref(`${GAME_PATH}/ranking/${id}`).transaction((current) => ({
      ...(current || {}),
      playerName: state.playerName,
      chaptersCompleted: Math.max(Number(current?.chaptersCompleted || 0), state.chapter),
      longestJourney: Math.max(Number(current?.longestJourney || 0), state.totalDecisions),
      lastEnding: ending.title,
      updatedAt: now
    })).catch(() => {});
  }

  function nextQuestion() {
    const block = questionBlocks[Math.floor((state.chosenNumber - 1) / 20)];
    const difficulties = ["facil", "media", "dificil"];
    const difficulty = difficulties[(state.questionIndex + Math.floor((state.chosenNumber - 1) / 34)) % difficulties.length];
    const pool = block[difficulty];
    let index = (state.chosenNumber * 7 + state.questionIndex * 5 + state.prism.facets) % pool.length;
    for (let tries = 0; tries < pool.length && state.recentQuestions.includes(`${block.id}-${difficulty}-${index}`); tries += 1) index = (index + 1) % pool.length;
    const entry = pool[index];
    const id = `${block.id}-${difficulty}-${index}`;
    state.recentQuestions = [...state.recentQuestions.slice(-7), id];
    const flip = (state.chosenNumber + state.questionIndex + state.prism.facets) % 2 === 0;
    const options = flip ? [entry[1], entry[2]] : [entry[2], entry[1]];
    return { id, block, difficulty, text: entry[0], correct: entry[1], options };
  }

  function difficultyLabel(value) { return { facil: "Fácil", media: "Média", dificil: "Difícil" }[value] || value; }
  function renderQuestion(feedback = null) {
    state.phase = "questions";
    if (!feedback) state.currentQuestion = nextQuestion();
    const question = state.currentQuestion;
    state.sceneIndex = state.questionIndex % SCENES.length;
    const scene = SCENES[state.sceneIndex];
    root.innerHTML = `<section class="prisma-screen prisma-question-screen scene-${scene}" style="--block:${question.block.accent}">
      <header class="prisma-topbar"><button type="button" data-back-games><i class="fa-solid fa-door-open"></i> Sair</button><div><span>${question.block.name}</span><small>Número ${state.chosenNumber} · ${difficultyLabel(question.difficulty)}</small></div><button type="button" data-ranking><i class="fa-solid fa-trophy"></i> Ranking</button></header>
      <div class="prisma-scene" aria-hidden="true"><i class="scene-sun"></i><i class="scene-back"></i><i class="scene-mid"></i><i class="scene-front"></i></div>
      <div class="prisma-scorebar"><span><i class="fa-solid fa-user"></i> ${safe(state.playerName)}</span><strong class="${state.score < 0 ? "is-negative" : ""}">${state.score} ponto${Math.abs(state.score) === 1 ? "" : "s"}</strong><span>${state.correct} certas · ${state.wrong} erradas</span></div>
      <article class="prisma-question-card ${feedback ? (feedback.correct ? "is-correct" : "is-wrong") : ""}">
        <span class="prisma-question-count">Decisão ${state.questionIndex + 1} · cenário ${state.sceneIndex + 1}/${SCENES.length}</span>
        <h1>${safe(question.text)}</h1>
        <div class="prisma-answer-grid">${question.options.map((option, index) => `<button type="button" data-answer="${index}" ${feedback ? "disabled" : ""}><span>${index === 0 ? "A" : "B"}</span>${safe(option)}</button>`).join("")}</div>
        ${feedback ? `<div class="prisma-feedback"><strong>${feedback.correct ? "+1 · Decisão correta" : "−1 · Essa escolha teve consequência"}</strong><p>${feedback.correct ? "Você avaliou bem o caminho. Uma nova situação está chegando." : `A resposta correta era: ${safe(question.correct)}.`}</p></div>` : `<p class="prisma-question-reflection">Toda escolha altera o caminho. Observe, decida e assuma o resultado.</p>`}
      </article>
    </section>`;
    bindCommon();
    if (!feedback) root.querySelectorAll("[data-answer]").forEach((button) => button.addEventListener("click", () => answerQuestion(question.options[Number(button.dataset.answer)])));
  }

  async function answerQuestion(answer) {
    const correct = answer === state.currentQuestion.correct;
    state.score += correct ? 1 : -1;
    if (correct) state.correct += 1; else state.wrong += 1;
    await saveProgress(correct, answer);
    renderQuestion({ correct });
    state.questionIndex += 1;
    clearTimeout(nextTimer);
    nextTimer = setTimeout(() => renderQuestion(), 1650);
  }

  function saveProgress(correct, answer) {
    if (!state.playerName) return Promise.resolve(false);
    const database = db();
    if (!database) return Promise.resolve(false);
    const id = playerId();
    const now = Date.now();
    const answerPayload = {
      questionId: state.currentQuestion.id, question: state.currentQuestion.text, answer,
      correctAnswer: state.currentQuestion.correct, correct, scoreAfter: state.score,
      number: state.chosenNumber, prismId: state.prism.id, characterId: state.character.id,
      difficulty: state.currentQuestion.difficulty, block: state.currentQuestion.block.id, answeredAt: now
    };
    const history = database.ref(`${GAME_PATH}/sessions/${id}/${state.sessionId}/answers`).push().set(answerPayload);
    const session = database.ref(`${GAME_PATH}/sessions/${id}/${state.sessionId}`).update({
      playerName: state.playerName, score: state.score, correct: state.correct, wrong: state.wrong,
      totalAnswers: state.correct + state.wrong, number: state.chosenNumber, prismId: state.prism.id,
      characterId: state.character.id, startedAt: state.startedAt, updatedAt: now
    });
    const ranking = database.ref(`${GAME_PATH}/ranking/${id}`).transaction((current) => {
      const previous = current || {};
      const previousBest = Object.prototype.hasOwnProperty.call(previous, "bestScore") ? Number(previous.bestScore) : state.score;
      const bestScore = Math.max(Number.isFinite(previousBest) ? previousBest : state.score, state.score);
      return {
        playerName: state.playerName, bestScore, currentScore: state.score,
        totalCorrect: Number(previous.totalCorrect || 0) + (correct ? 1 : 0),
        totalWrong: Number(previous.totalWrong || 0) + (correct ? 0 : 1),
        totalAnswers: Number(previous.totalAnswers || 0) + 1,
        sessions: previous.lastSessionId === state.sessionId ? Math.max(1, Number(previous.sessions || 1)) : Number(previous.sessions || 0) + 1,
        lastSessionId: state.sessionId,
        chosenNumber: state.chosenNumber, prismId: state.prism.id, characterId: state.character.id,
        updatedAt: now
      };
    });
    return Promise.allSettled([history, session, ranking]);
  }

  async function showRanking() {
    root?.querySelector("[data-ranking-modal]")?.remove();
    root?.insertAdjacentHTML("beforeend", `<div class="prisma-modal prisma-ranking-modal" data-ranking-modal><section><button type="button" class="prisma-modal-close" data-close-ranking aria-label="Fechar">×</button><span class="prisma-modal-icon"><i class="fa-solid fa-trophy"></i></span><h2>Ranking das Jornadas</h2><p>Ordenado pela quantidade de decisões vividas no mapa, incluindo escolhas fora da missão sugerida.</p><div class="prisma-ranking-list" data-ranking-list><span>Carregando ranking...</span></div></section></div>`);
    root?.querySelector("[data-close-ranking]")?.addEventListener("click", () => root.querySelector("[data-ranking-modal]")?.remove());
    const list = root?.querySelector("[data-ranking-list]");
    const database = db();
    if (!database || !list) { if (list) list.innerHTML = "Ranking indisponível no momento."; return; }
    try {
      const snapshot = await database.ref(`${GAME_PATH}/ranking`).once("value");
      const rows = [];
      snapshot.forEach((child) => { rows.push({ id: child.key, ...(child.val() || {}) }); });
      rows.sort((a, b) => Number(b.longestJourney || b.totalDecisions || 0) - Number(a.longestJourney || a.totalDecisions || 0) || Number(b.freeChoices || 0) - Number(a.freeChoices || 0) || Number(b.bestScore || 0) - Number(a.bestScore || 0));
      list.innerHTML = rows.length ? rows.slice(0, 30).map((row, index) => `<article class="${row.id === playerId() ? "is-me" : ""}"><b>${index + 1}</b><span><strong>${safe(row.playerName || "Jogador")}</strong><small>${Number(row.longestJourney || row.totalDecisions || 0)} decisões · ${Number(row.freeChoices || 0)} fora da rota · número ${Number(row.chosenNumber || 0) || "-"}</small></span><em>${safe(row.lastPlace || row.lastEnding || "Explorando")}</em></article>`).join("") : `<span>Ninguém entrou no ranking ainda. Seja a primeira pessoa.</span>`;
    } catch (error) { list.innerHTML = "Não foi possível carregar o ranking agora."; }
  }

  function bindCommon() {
    root.querySelectorAll("[data-back-games]").forEach((button) => button.addEventListener("click", () => { cleanupWorld(); location.hash = "#jogos"; window.mostrarJogos?.(); }));
    root.querySelectorAll("[data-ranking]").forEach((button) => button.addEventListener("click", showRanking));
  }

  async function loadConfig() {
    const database = db();
    if (!database) return { ativo: true, nome: "Prisma das Decisões" };
    try { const snapshot = await database.ref(`${GAME_PATH}/config`).once("value"); return snapshot.val() || { ativo: true }; }
    catch (_) { return { ativo: true }; }
  }

  async function mostrarPrismaDecisoes() {
    const area = document.querySelector(".content_area");
    if (!area) return;
    const config = await loadConfig();
    if (config.ativo === false) {
      area.innerHTML = `<section class="prisma-unavailable"><i class="fa-solid fa-diamond"></i><h2>Prisma das Decisões está pausado</h2><p>O Admin Master desativou temporariamente este jogo.</p><button type="button" onclick="location.hash='#jogos'">Voltar aos jogos</button></section>`;
      return;
    }
    if (location.hash !== "#prisma-decisoes") history.pushState(null, "", "#prisma-decisoes");
    document.body.classList.add("prisma-decisoes-active");
    area.innerHTML = `<main id="prismaDecisoesGame" class="prisma-game" aria-live="polite"></main>`;
    root = document.getElementById("prismaDecisoesGame");
    state = newState();
    renderCharacterPhase();
  }

  function destroyPrismaDecisoes() {
    clearTimeout(nextTimer);
    nextTimer = null;
    cleanupWorld();
    document.body.classList.remove("prisma-decisoes-active");
    root = null;
    state = null;
  }

  window.mostrarPrismaDecisoes = mostrarPrismaDecisoes;
  window.destroyPrismaDecisoes = destroyPrismaDecisoes;
  window.__PRISMA_DECISOES_CORE__ = { characters, prisms, questionBlocks, scenes: SCENES, worldPlaces: WORLD_PLACES, worldObjectives: WORLD_OBJECTIVES, worldEvents: WORLD_EVENTS };
})();
