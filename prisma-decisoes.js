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
      usedStoryKeys: new Set(), usedEventIds: new Set(), currentStory: null, journeyFlags: {}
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
      <button class="prisma-primary" type="button" data-continue-character ${state.character ? "" : "disabled"}>Entrar na sala dos prismas <i class="fa-solid fa-arrow-right"></i></button>
    </section>`;
    bindCommon();
    root.querySelectorAll("[data-character]").forEach((button) => button.addEventListener("click", () => {
      state.character = characters.find((item) => item.id === button.dataset.character) || characters[0];
      renderCharacterPhase();
    }));
    root.querySelector("[data-continue-character]")?.addEventListener("click", renderPrismPhase);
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
      stage.style.setProperty("--refraction-shift", `${Math.round((x - .5) * 34)}deg`);
      stage.style.setProperty("--number-drift-x", `${Math.round((x - .5) * 26)}px`);
      stage.style.setProperty("--number-drift-y", `${Math.round((.5 - y) * 20)}px`);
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
      <div class="prisma-lab-copy"><h1>A luz revela possibilidades</h1><p>Arraste ou mova a lanterna sobre um prisma. Cada lado projeta uma possibilidade entre 1 e 100.</p></div>
      <div class="prisma-light-stage" data-light-stage>
        <div class="prisma-wall"><div class="prisma-projection" data-projection><span>A parede aguarda sua luz</span><div><b>?</b></div><small>Aponte para um dos três prismas.</small></div></div>
        <div class="prisma-beam"></div><div class="prisma-refraction-rays" aria-hidden="true">${Array.from({ length: 7 }, (_, index) => `<i style="--ray:${index}"></i>`).join("")}</div><div class="prisma-flashlight"><i class="fa-solid fa-lightbulb"></i></div>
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
    const storyRoutes = window.PRISMA_STORY_ENGINE?.routes || [];
    root.innerHTML = `<section class="prisma-screen prisma-number-screen">
      <header class="prisma-topbar"><button type="button" data-back-prism><i class="fa-solid fa-arrow-left"></i> Prismas</button><div><span>${state.prism.name}</span><small>${state.prism.facets} possibilidades projetadas</small></div><button type="button" data-ranking><i class="fa-solid fa-trophy"></i> Ranking</button></header>
      <div class="prisma-number-copy"><span>O prisma mostrou estes caminhos</span><h1>Qual número você escolhe?</h1><p>O número será a semente da história: ele altera encontros, consequências, duração dos capítulos e possibilidades de desfecho.</p></div>
      <div class="prisma-number-grid">${state.prismValues.map((number) => `<button type="button" data-number="${number}"><span>${number}</span><small>${storyRoutes[Math.floor((number - 1) / 25)]?.name || "Destino desconhecido"}</small></button>`).join("")}</div>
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
      renderStoryMap(true);
    });
    setTimeout(() => root.querySelector("[name='playerName']")?.focus(), 30);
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
    root?.insertAdjacentHTML("beforeend", `<div class="prisma-modal prisma-ranking-modal" data-ranking-modal><section><button type="button" class="prisma-modal-close" data-close-ranking aria-label="Fechar">×</button><span class="prisma-modal-icon"><i class="fa-solid fa-trophy"></i></span><h2>Ranking das Jornadas</h2><p>Ordenado por capítulos concluídos e decisões vividas. Não é um ranking de respostas “certas”.</p><div class="prisma-ranking-list" data-ranking-list><span>Carregando ranking...</span></div></section></div>`);
    root?.querySelector("[data-close-ranking]")?.addEventListener("click", () => root.querySelector("[data-ranking-modal]")?.remove());
    const list = root?.querySelector("[data-ranking-list]");
    const database = db();
    if (!database || !list) { if (list) list.innerHTML = "Ranking indisponível no momento."; return; }
    try {
      const snapshot = await database.ref(`${GAME_PATH}/ranking`).once("value");
      const rows = [];
      snapshot.forEach((child) => { rows.push({ id: child.key, ...(child.val() || {}) }); });
      rows.sort((a, b) => Number(b.chaptersCompleted || 0) - Number(a.chaptersCompleted || 0) || Number(b.longestJourney || b.totalDecisions || 0) - Number(a.longestJourney || a.totalDecisions || 0) || Number(b.bestScore || 0) - Number(a.bestScore || 0));
      list.innerHTML = rows.length ? rows.slice(0, 30).map((row, index) => `<article class="${row.id === playerId() ? "is-me" : ""}"><b>${index + 1}</b><span><strong>${safe(row.playerName || "Jogador")}</strong><small>${Number(row.chaptersCompleted || 0)} capítulo(s) · ${Number(row.longestJourney || row.totalDecisions || 0)} decisões · número ${Number(row.chosenNumber || 0) || "-"}</small></span><em>${safe(row.lastEnding || `${Number(row.bestScore || 0)} impacto`)}</em></article>`).join("") : `<span>Ninguém entrou no ranking ainda. Seja a primeira pessoa.</span>`;
    } catch (error) { list.innerHTML = "Não foi possível carregar o ranking agora."; }
  }

  function bindCommon() {
    root.querySelectorAll("[data-back-games]").forEach((button) => button.addEventListener("click", () => { location.hash = "#jogos"; window.mostrarJogos?.(); }));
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
    document.body.classList.remove("prisma-decisoes-active");
    root = null;
    state = null;
  }

  window.mostrarPrismaDecisoes = mostrarPrismaDecisoes;
  window.destroyPrismaDecisoes = destroyPrismaDecisoes;
  window.__PRISMA_DECISOES_CORE__ = { characters, prisms, questionBlocks, scenes: SCENES };
})();
