(function () {
  "use strict";

  const locations = {
    praca: { name: "Praça dos Encontros", scene: "cidade", icon: "fa-people-group", description: "Onde rumores, pedidos e oportunidades se cruzam." },
    ponte: { name: "Ponte das Escolhas", scene: "estrada", icon: "fa-bridge", description: "Cada margem oferece uma promessa diferente." },
    mercado: { name: "Mercado das Trocas", scene: "cidade", icon: "fa-store", description: "Nada é gratuito; nem sempre o preço é dinheiro." },
    floresta: { name: "Floresta dos Sinais", scene: "floresta", icon: "fa-tree", description: "Os atalhos escondem tanto perigo quanto descoberta." },
    estacao: { name: "Estação do Último Trem", scene: "estrada", icon: "fa-train", description: "Partir agora ou esperar muda quem chega com você." },
    torre: { name: "Torre do Horizonte", scene: "montanha", icon: "fa-tower-observation", description: "Do alto, escolhas pequenas revelam grandes efeitos." },
    ruinas: { name: "Ruínas da Memória", scene: "deserto", icon: "fa-landmark", description: "O passado oferece pistas, mas também armadilhas." },
    porto: { name: "Porto das Correntes", scene: "oceano", icon: "fa-sailboat", description: "Toda partida cria uma ausência em algum lugar." }
  };

  const routes = [
    { id: "cidade", name: "Reconstruir a cidade", start: "praca", color: "#fb7185", description: "{name} encontra uma comunidade dividida e decide como unir pessoas, recursos e confiança." },
    { id: "horizonte", name: "Buscar o horizonte", start: "estacao", color: "#60a5fa", description: "Uma mensagem misteriosa promete respostas além da última estação." },
    { id: "origem", name: "Descobrir a origem da luz", start: "floresta", color: "#34d399", description: "Os prismas parecem ligados a ruínas esquecidas e a uma verdade sobre {name}." },
    { id: "correntes", name: "Mudar o curso das águas", start: "porto", color: "#22d3ee", description: "O rio ameaça a região e cada solução transfere o risco para outro lugar." }
  ];

  const modifiers = [
    "ao amanhecer, antes que a cidade desperte",
    "sob uma chuva que encobre os rastros",
    "quando a energia da região começa a falhar",
    "durante uma celebração cheia de testemunhas",
    "no fim da tarde, com pouco tempo para agir",
    "em uma noite silenciosa, sem ajuda imediata"
  ];

  const sharedEvents = [
    ["pedido-impossivel", "Um pedido impossível", "Em {place}, uma família pede que Lia use o último recurso do grupo para resolver um problema urgente. Outras pessoas também dependem dele.",
      ["Dividir o recurso e aceitar que ninguém terá tudo", "A solução parcial alivia vários lados, mas deixa todos cobrando o próximo passo.", { empatia: 2, recursos: -1, reputacao: 1 }, "praca"],
      ["Priorizar quem corre maior risco", "Uma vida é protegida primeiro; quem ficou esperando passa a questionar Lia.", { sabedoria: 1, coragem: 1, reputacao: -1 }, "mercado"]],
    ["atalho-fechado", "O atalho interditado", "Uma passagem fechada reduziria a viagem pela metade. Há sinais de perigo, mas o atraso pode custar caro.",
      ["Abrir caminho e assumir o risco", "Lia avança rápido, encontra obstáculos e aprende algo que não estava no mapa.", { coragem: 2, energia: -1, pistas: 1 }, "ruinas"],
      ["Seguir a rota segura", "O grupo chega inteiro, porém tarde demais para aproveitar uma oportunidade.", { sabedoria: 2, recursos: -1 }, "ponte"]],
    ["mensagem-sem-assinatura", "A mensagem sem assinatura", "Uma mensagem afirma que alguém próximo está escondendo informações. Não há prova, apenas detalhes convincentes.",
      ["Confrontar a pessoa em particular", "A conversa revela uma parte da verdade, mas a confiança fica abalada.", { coragem: 1, pistas: 2, relacoes: -1 }, "praca"],
      ["Investigar antes de acusar", "Lia demora mais, preserva a relação e encontra uma pista independente.", { sabedoria: 2, pistas: 1, energia: -1 }, "ruinas"]],
    ["ponte-danificada", "A ponte danificada", "A única ponte até {place} começa a ceder. Um veículo com suprimentos está no meio, enquanto pessoas aguardam nas margens.",
      ["Salvar primeiro as pessoas", "Todos atravessam, mas parte dos suprimentos cai no rio.", { empatia: 2, recursos: -2, reputacao: 1 }, "ponte"],
      ["Estabilizar a carga antes da travessia", "Os recursos são preservados, porém o medo de quem esperou deixa marcas.", { recursos: 2, sabedoria: 1, relacoes: -1 }, "porto"]],
    ["acordo-secreto", "O acordo secreto", "Uma liderança oferece ajuda imediata se Lia esconder uma condição do restante do grupo.",
      ["Recusar e tornar a condição pública", "A ajuda diminui, mas o grupo passa a confiar mais no processo.", { reputacao: 2, recursos: -1, coragem: 1 }, "praca"],
      ["Aceitar para ganhar tempo", "O problema imediato melhora; o segredo passa a acompanhar Lia.", { recursos: 2, reputacao: -2, segredo: 1 }, "torre"]],
    ["estranho-ferido", "O estranho ferido", "Uma pessoa desconhecida aparece ferida e carrega um mapa semelhante ao símbolo do prisma.",
      ["Parar tudo para ajudar", "O estranho se recupera e entrega uma coordenada, mas a jornada perde tempo.", { empatia: 2, pistas: 2, energia: -1 }, "floresta"],
      ["Levar o mapa e seguir", "Lia mantém o ritmo, mas nunca descobre o que a pessoa sabia.", { recursos: 1, coragem: -1, reputacao: -1 }, "ruinas"]],
    ["multidao", "A multidão impaciente", "Em {place}, pessoas exigem uma decisão imediata sobre um problema que Lia ainda não compreende por completo.",
      ["Decidir com as informações disponíveis", "A ação acalma o momento, mas uma consequência invisível começa a crescer.", { coragem: 2, sabedoria: -1, pressao: 1 }, "mercado"],
      ["Pedir tempo e explicar a incerteza", "A tensão aumenta, porém novas informações evitam um erro maior.", { sabedoria: 2, reputacao: -1, pistas: 1 }, "torre"]],
    ["objeto-perdido", "O objeto perdido", "Lia encontra um objeto valioso que poderia financiar a viagem. Há uma identificação quase apagada.",
      ["Procurar a pessoa proprietária", "A devolução cria uma aliança inesperada e abre uma nova rota.", { empatia: 2, relacoes: 2, recursos: -1 }, "estacao"],
      ["Usar o valor na missão", "A jornada ganha fôlego, mas alguém começa a procurar pelo objeto.", { recursos: 3, reputacao: -1, segredo: 1 }, "mercado"]],
    ["duas-testemunhas", "Duas versões", "Duas testemunhas descrevem o mesmo acontecimento de formas incompatíveis. Ambas parecem sinceras.",
      ["Escolher a versão mais detalhada", "Os detalhes orientam a ação, mas parte deles havia sido interpretada, não observada.", { coragem: 1, pistas: 1, sabedoria: -1 }, "ruinas"],
      ["Reconstruir apenas os pontos em comum", "Lia avança devagar, apoiada em uma base menor e mais confiável.", { sabedoria: 2, energia: -1, pistas: 1 }, "torre"]],
    ["porta-lacrada", "A porta lacrada", "Uma porta antiga pode conter respostas, mas o mecanismo indica que abri-la será irreversível.",
      ["Abrir agora", "A porta revela uma passagem e fecha para sempre o caminho de volta.", { coragem: 2, pistas: 2, retorno: -1 }, "ruinas"],
      ["Marcar o local e buscar preparo", "Lia preserva a opção, mas outra pessoa pode chegar primeiro.", { sabedoria: 2, recursos: -1, pressao: 1 }, "mercado"]],
    ["promessa-antiga", "Uma promessa antiga", "Alguém lembra Lia de uma promessa feita antes da jornada. Cumpri-la agora desviará o grupo.",
      ["Cumprir a promessa", "A rota muda, mas a palavra de Lia passa a valer mais do que seus recursos.", { reputacao: 3, energia: -1, relacoes: 1 }, "praca"],
      ["Explicar que a missão mudou", "O objetivo permanece ao alcance, enquanto uma relação importante se distancia.", { recursos: 1, relacoes: -2, sabedoria: 1 }, "estacao"]],
    ["tempestade", "A tempestade se aproxima", "O céu sobre {place} escurece. Há tempo para proteger o abrigo ou procurar pessoas que ainda não voltaram.",
      ["Fortalecer o abrigo", "Os recursos sobrevivem à tempestade, mas o grupo aguarda notícias com culpa.", { recursos: 2, empatia: -1, reputacao: -1 }, "mercado"],
      ["Sair em busca das pessoas", "Lia encontra parte do grupo e perde equipamentos no caminho.", { empatia: 2, coragem: 2, recursos: -2 }, "floresta"]],
    ["voto-dividido", "O grupo está dividido", "Metade quer seguir para a torre; a outra metade exige retorno ao porto. Um empate coloca a decisão nas mãos de Lia.",
      ["Escolher a torre e assumir a autoria", "A direção fica clara e Lia passa a responder pessoalmente pelo resultado.", { coragem: 2, reputacao: 1, pressao: 1 }, "torre"],
      ["Propor uma separação temporária", "Cada grupo segue sua convicção, mas a força coletiva diminui.", { sabedoria: 1, relacoes: -1, pistas: 2 }, "porto"]],
    ["mapa-incompleto", "O mapa incompleto", "Um trecho apagado pode ser reconstruído com tempo ou completado por suposição.",
      ["Reconstruir pacientemente", "A rota real surge junto com uma advertência que ninguém havia percebido.", { sabedoria: 2, pistas: 2, energia: -1 }, "ruinas"],
      ["Completar pelo padrão", "Lia ganha velocidade e chega a um lugar diferente do esperado.", { coragem: 1, energia: 1, pistas: -1 }, "floresta"]],
    ["oferta-rival", "A oferta do rival", "Uma pessoa que competia com Lia oferece cooperação. Ela conhece um caminho que o grupo ignora.",
      ["Aceitar com regras transparentes", "A aliança funciona, embora cada decisão precise ser negociada.", { sabedoria: 1, relacoes: 2, reputacao: 1 }, "ponte"],
      ["Recusar e manter independência", "O grupo preserva controle, mas perde informações valiosas.", { coragem: 1, pistas: -2, reputacao: 1 }, "torre"]],
    ["sinal-prisma", "O sinal do prisma", "O prisma de Lia reage a uma parede em {place}. Seguir o brilho exige abandonar a rota planejada.",
      ["Seguir o sinal", "A luz conduz a uma memória que parece pertencer a outra versão de Lia.", { pistas: 3, coragem: 1, recursos: -1 }, "ruinas"],
      ["Manter o plano", "A missão avança, mas o prisma permanece quente, como um aviso ignorado.", { recursos: 1, pistas: -1, sabedoria: 1 }, "estacao"]]
  ];

  const characterEvents = {
    intuicao: [
      ["pressentimento", "O pressentimento", "Tudo parece seguro, mas Lia sente que alguém está omitindo um risco.", ["Confiar no pressentimento e interromper o plano", "A pausa evita uma armadilha, embora ninguém consiga provar como Lia sabia.", { intuicao: 2, coragem: 1, reputacao: -1 }, "floresta"], ["Exigir evidências antes de mudar", "O grupo mantém o plano e encontra o risco tarde demais, mas aprende a reconhecê-lo.", { sabedoria: 1, recursos: -1, pistas: 1 }, "ruinas"]],
      ["sonho-repetido", "O sonho repetido", "Uma imagem do sonho de Lia aparece em uma parede real de {place}.", ["Entrar pela passagem mostrada no sonho", "A passagem responde ao prisma e revela um caminho pessoal.", { intuicao: 3, pistas: 2, retorno: -1 }, "ruinas"], ["Registrar a imagem e seguir acordada", "Lia preserva o controle, mas o sonho muda na noite seguinte.", { sabedoria: 2, intuicao: -1 }, "torre"]],
      ["silencio", "O silêncio de uma amiga", "Uma aliada diz que está tudo bem, mas evita olhar para Lia.", ["Perguntar novamente e permanecer ao lado", "O silêncio se rompe e revela um medo importante.", { empatia: 2, relacoes: 2, energia: -1 }, "praca"], ["Respeitar o espaço e seguir a missão", "A aliada ganha tempo, mas toma uma decisão sozinha.", { sabedoria: 1, relacoes: -1, pressao: 1 }, "estacao"]],
      ["ecos", "Ecos diferentes", "O mesmo som retorna de duas direções. Um eco parece impossível, mas familiar.", ["Seguir o eco familiar", "Lia encontra uma lembrança materializada e uma nova pergunta sobre si.", { intuicao: 2, pistas: 2 }, "ruinas"], ["Usar o mapa e ignorar o eco", "A rota é segura, enquanto a oportunidade desaparece.", { sabedoria: 1, recursos: 1, pistas: -1 }, "ponte"]],
      ["multidao-sentida", "O medo da multidão", "Antes que alguém diga qualquer coisa, Lia percebe que o grupo está prestes a entrar em pânico.", ["Contar uma verdade difícil imediatamente", "O medo ganha nome e pode ser enfrentado.", { coragem: 2, reputacao: 1, empatia: 1 }, "praca"], ["Criar calma antes de explicar", "A ordem é preservada, mas algumas pessoas se sentem manipuladas depois.", { empatia: 1, reputacao: -1, recursos: 1 }, "mercado"]],
      ["luz-interior", "A luz interior", "O prisma mostra uma direção que somente Lia consegue ver.", ["Conduzir o grupo sem revelar a visão", "O caminho funciona, mas o segredo isola Lia.", { intuicao: 3, segredo: 1, relacoes: -1 }, "torre"], ["Explicar a visão e aceitar dúvidas", "Nem todos acreditam, porém a decisão passa a ser compartilhada.", { reputacao: 2, empatia: 1, pressao: 1 }, "ponte"]]
    ],
    analise: [
      ["dados-incompletos", "Dados incompletos", "Lia tem números suficientes para estimar o risco, mas não para garantir o resultado.", ["Agir com margem de segurança", "A solução custa mais, porém absorve o primeiro imprevisto.", { sabedoria: 2, recursos: -1, reputacao: 1 }, "ponte"], ["Esperar por dados melhores", "A precisão aumenta enquanto a janela de ação diminui.", { pistas: 2, coragem: -1, pressao: 1 }, "torre"]],
      ["padrao-falso", "O padrão perfeito", "Todos os sinais formam um padrão claro, exceto um detalhe que parece erro de medição.", ["Investigar o detalhe", "O suposto erro revela que alguém alterou os registros.", { sabedoria: 2, pistas: 3, energia: -1 }, "ruinas"], ["Seguir a tendência principal", "O plano funciona no início e falha exatamente onde o detalhe apontava.", { recursos: -1, pistas: 1, coragem: 1 }, "mercado"]],
      ["modelo-ou-pessoa", "Modelo ou testemunho", "A previsão de Lia contradiz a experiência de alguém que vive em {place} há décadas.", ["Combinar o modelo com a experiência", "A nova previsão perde elegância e ganha realidade.", { sabedoria: 3, relacoes: 1 }, "torre"], ["Confiar apenas nos cálculos", "Os números acertam o geral e erram o detalhe que importava à comunidade.", { pistas: 1, reputacao: -2, recursos: 1 }, "praca"]],
      ["tempo-calculo", "O custo de calcular", "Cada minuto de análise melhora a escolha, mas reduz o tempo de execução.", ["Definir um limite e decidir", "Lia aceita a incerteza restante e preserva tempo para agir.", { coragem: 2, sabedoria: 1 }, "estacao"], ["Buscar a resposta ideal", "A resposta fica excelente no momento em que deixa de ser útil.", { sabedoria: 1, pressao: 2, reputacao: -1 }, "torre"]],
      ["variavel-humana", "A variável humana", "O plano depende de alguém que já quebrou uma promessa, mas possui uma habilidade insubstituível.", ["Criar controles e oferecer uma segunda chance", "A pessoa corresponde, embora a confiança continue monitorada.", { sabedoria: 2, relacoes: 1, recursos: 1 }, "mercado"], ["Substituir por uma solução menos eficiente", "O plano perde velocidade e ganha previsibilidade.", { recursos: -1, reputacao: 1, pressao: -1 }, "ponte"]],
      ["equacao-moral", "A equação moral", "A opção que beneficia mais pessoas impõe uma perda muito grande a uma única família.", ["Recalcular incluindo a gravidade individual", "A solução alcança menos gente, mas evita uma injustiça extrema.", { empatia: 2, sabedoria: 2, recursos: -1 }, "praca"], ["Manter o maior benefício total", "A maioria aprova; a família prejudicada nunca esquece.", { recursos: 2, reputacao: 1, relacoes: -2 }, "mercado"]]
    ],
    coragem: [
      ["primeiro-passo", "O primeiro passo", "Ninguém aceita atravessar uma área instável antes de ver que é possível.", ["Lia atravessa primeiro", "A coragem mobiliza o grupo, mas Lia sofre o impacto inicial.", { coragem: 3, reputacao: 2, energia: -2 }, "ponte"], ["Preparar uma demonstração sem arriscar pessoas", "A confiança cresce lentamente, apoiada em método.", { sabedoria: 2, coragem: -1, recursos: -1 }, "torre"]],
      ["desafio-publico", "O desafio público", "Uma liderança rival desafia Lia diante de todos e tenta transformar prudência em fraqueza.", ["Aceitar o desafio nos próprios termos", "Lia muda as regras e demonstra firmeza sem seguir a provocação.", { coragem: 2, reputacao: 2, sabedoria: 1 }, "praca"], ["Recusar e suportar as críticas", "A rival vence o momento, mas perde força quando o risco aparece.", { sabedoria: 2, reputacao: -1, recursos: 1 }, "mercado"]],
      ["resgate", "O resgate", "Uma estrutura cede em {place}. Lia pode entrar agora ou esperar equipamento adequado.", ["Entrar imediatamente", "Lia salva alguém e fica ferida, alterando o ritmo da jornada.", { coragem: 3, empatia: 2, energia: -3 }, "praca"], ["Organizar um resgate seguro", "Todos esperam mais; o resgate acontece sem ampliar o número de vítimas.", { sabedoria: 2, reputacao: 1, pressao: 1 }, "torre"]],
      ["medo-admitido", "Admitir o medo", "O grupo acredita que Lia nunca hesita. Antes de uma travessia, ela sente medo real.", ["Contar ao grupo e avançar mesmo assim", "A vulnerabilidade aproxima as pessoas e redefine coragem.", { coragem: 3, relacoes: 2, reputacao: 1 }, "ponte"], ["Esconder o medo para sustentar a imagem", "O grupo segue confiante; Lia carrega o peso sozinha.", { reputacao: 1, energia: -2, segredo: 1 }, "floresta"]],
      ["porta-guardada", "A porta guardada", "Um guarda impede a passagem com uma ordem injusta, mas legal dentro daquele território.", ["Desobedecer abertamente", "A passagem é conquistada e Lia passa a ser procurada.", { coragem: 3, reputacao: -1, pistas: 1 }, "ruinas"], ["Encontrar uma brecha nas regras", "Lia atravessa sem confronto e deixa a regra intacta para quem vier depois.", { sabedoria: 2, empatia: -1, recursos: 1 }, "mercado"]],
      ["ultimo-barco", "O último barco", "O barco suporta o grupo ou os equipamentos, não ambos.", ["Levar as pessoas", "O grupo chega unido e precisa recomeçar quase sem recursos.", { empatia: 2, coragem: 2, recursos: -3 }, "porto"], ["Enviar equipamentos e seguir por terra", "A missão mantém recursos enquanto cada pessoa enfrenta uma rota mais dura.", { recursos: 3, energia: -2, relacoes: -1 }, "floresta"]]
    ]
  };

  const endingTones = {
    empatia: ["A Guardiã dos Vínculos", "O Guardião dos Vínculos", "{name} chega ao destino com pessoas que decidiram continuar ao seu lado."],
    sabedoria: ["A Arquiteta dos Caminhos", "O Arquiteto dos Caminhos", "{name} não encontrou uma resposta perfeita, mas construiu um caminho que suporta novas perguntas."],
    coragem: ["A Primeira a Atravessar", "O Primeiro a Atravessar", "{name} abriu uma passagem que ninguém acreditava existir e deixou marcas para quem vier depois."],
    recursos: ["A Construtora do Amanhã", "O Construtor do Amanhã", "{name} preservou o necessário para transformar decisões em algo que continuará depois da jornada."],
    reputacao: ["A Voz que Foi Ouvida", "A Voz que Foi Ouvida", "As pessoas podem discordar, mas aprenderam a confiar na forma como {name} decide."],
    pistas: ["A Leitora dos Prismas", "O Leitor dos Prismas", "As pistas reunidas por {name} revelaram que o prisma não previa destinos: mostrava consequências possíveis."],
    relacoes: ["A Tecelã de Alianças", "O Tecelão de Alianças", "Nenhum caminho foi percorrido sozinho; as relações de {name} mudaram o destino mais do que qualquer número."]
  };

  const proceduralActors = [
    "uma jovem aprendiz que ninguém costuma ouvir",
    "um comerciante conhecido por cumprir a palavra",
    "uma viajante que chegou sem explicar o passado",
    "um antigo rival que agora pede cooperação",
    "uma família que perdeu quase todos os recursos",
    "um grupo de crianças que encontrou uma pista",
    "uma liderança respeitada, mas muito pressionada",
    "uma pessoa acusada sem provas suficientes",
    "um especialista que discorda de toda a comunidade",
    "uma amiga que já salvou Lia em outra ocasião"
  ];

  const proceduralCosts = [
    "isso atrasará a missão antes do anoitecer",
    "será necessário gastar parte dos recursos reservados",
    "a decisão desagradará uma parte influente da comunidade",
    "Lia terá de revelar uma informação que preferia guardar",
    "o grupo precisará abandonar a rota mais segura",
    "ninguém poderá garantir que o esforço trará resultado"
  ];

  const proceduralSituations = [
    { id: "abrigo", text: "pede ajuda para transformar um prédio vazio em abrigo, mas {cost}.", left: "Ajudar a construir o abrigo", leftOut: "O abrigo recebe pessoas e transforma o lugar; a missão perde tempo e ganha aliados.", leftFx: { empatia: 2, recursos: -1, relacoes: 1 }, right: "Manter os recursos no objetivo principal", rightOut: "A missão preserva força, enquanto a necessidade continua visível no caminho de Lia.", rightFx: { recursos: 2, reputacao: -1 }, next: ["praca", "estacao"] },
    { id: "denuncia", text: "traz uma denúncia grave sem documentos, e {cost}.", left: "Proteger a pessoa e investigar", leftOut: "A proteção permite que novas informações apareçam, mas Lia assume responsabilidade pelo relato.", leftFx: { coragem: 1, pistas: 2, reputacao: -1 }, right: "Exigir provas antes de agir", rightOut: "O processo permanece seguro; parte das evidências desaparece durante a espera.", rightFx: { sabedoria: 1, pistas: -1, recursos: 1 }, next: ["ruinas", "torre"] },
    { id: "ponte", text: "propõe uma passagem improvisada para evitar uma ponte bloqueada; {cost}.", left: "Testar a passagem com cautela", leftOut: "O grupo encontra uma nova rota, pagando o preço dos primeiros erros.", leftFx: { coragem: 1, sabedoria: 1, energia: -1 }, right: "Esperar a ponte ser liberada", rightOut: "A travessia fica previsível e a oportunidade do outro lado muda de mãos.", rightFx: { recursos: 1, pressao: 1 }, next: ["floresta", "ponte"] },
    { id: "divida", text: "oferece quitar uma dívida da comunidade em troca de uma promessa futura; {cost}.", left: "Aceitar com condições públicas", leftOut: "A dívida diminui e a promessa passa a limitar escolhas que ainda nem surgiram.", leftFx: { recursos: 2, reputacao: 1, segredo: -1 }, right: "Recusar compromissos futuros", rightOut: "Lia preserva liberdade, mas precisa enfrentar a escassez do presente.", rightFx: { coragem: 1, recursos: -2 }, next: ["mercado", "praca"] },
    { id: "mapa", text: "apresenta um mapa que contradiz as rotas conhecidas, porém {cost}.", left: "Seguir o mapa desconhecido", leftOut: "A rota revela um detalhe verdadeiro e outros dois ainda impossíveis de verificar.", leftFx: { pistas: 2, coragem: 1, energia: -1 }, right: "Usar somente caminhos confirmados", rightOut: "O grupo avança com segurança e deixa a descoberta para outra pessoa.", rightFx: { sabedoria: 1, recursos: 1, pistas: -1 }, next: ["ruinas", "estacao"] },
    { id: "eleicao", text: "quer que Lia apoie uma liderança para encerrar uma disputa local; {cost}.", left: "Apoiar quem apresenta o plano mais claro", leftOut: "A disputa termina rapidamente; Lia passa a compartilhar a responsabilidade pelo novo governo.", leftFx: { reputacao: 2, pressao: -1, relacoes: -1 }, right: "Não escolher e organizar um novo diálogo", rightOut: "A tensão continua, mas pessoas antes ignoradas entram na decisão.", rightFx: { empatia: 2, sabedoria: 1, energia: -1 }, next: ["praca", "torre"] },
    { id: "remedio", text: "encontra uma pequena quantidade de remédio para duas pessoas com necessidades diferentes; {cost}.", left: "Priorizar o caso mais grave", leftOut: "A urgência é atendida; a outra pessoa precisa suportar uma espera incerta.", leftFx: { sabedoria: 1, empatia: 1, recursos: -1 }, right: "Dividir para atender as duas pessoas", rightOut: "Ninguém recebe a dose ideal, mas ambas ganham tempo.", rightFx: { empatia: 2, sabedoria: -1 }, next: ["praca", "mercado"] },
    { id: "arquivo", text: "descobre um arquivo que pode inocentar alguém e ao mesmo tempo expor outra pessoa; {cost}.", left: "Publicar o arquivo completo", leftOut: "Uma injustiça é corrigida e outra história íntima se torna pública.", leftFx: { coragem: 2, reputacao: 1, relacoes: -2 }, right: "Revelar apenas o necessário", rightOut: "A pessoa é defendida, enquanto Lia passa a decidir quais partes da verdade ficam ocultas.", rightFx: { sabedoria: 2, segredo: 1 }, next: ["ruinas", "torre"] },
    { id: "barco", text: "consegue um barco capaz de levar pessoas ou carga antes da correnteza aumentar; {cost}.", left: "Transportar as pessoas primeiro", leftOut: "As pessoas chegam em segurança e encontram poucos recursos do outro lado.", leftFx: { empatia: 2, recursos: -2, reputacao: 1 }, right: "Enviar ferramentas e alimentos", rightOut: "A estrutura para o futuro chega primeiro; as pessoas permanecem expostas por mais tempo.", rightFx: { recursos: 2, empatia: -1, pressao: 1 }, next: ["porto", "ponte"] },
    { id: "sinal", text: "afirma que o brilho do prisma está apontando para um perigo próximo; {cost}.", left: "Mudar a rota por causa do sinal", leftOut: "O grupo evita um risco e nunca descobre se ele realmente aconteceria.", leftFx: { intuicao: 2, coragem: 1, recursos: -1 }, right: "Manter a rota até encontrar evidência", rightOut: "A jornada preserva direção e encontra sinais tarde demais para uma mudança simples.", rightFx: { sabedoria: 2, pressao: 1 }, next: ["floresta", "ruinas"] }
  ];

  function mergeEffects(base = {}, extra = {}) {
    const result = { ...base };
    Object.entries(extra).forEach(([key, value]) => { result[key] = Number(result[key] || 0) + Number(value || 0); });
    return result;
  }

  function proceduralEvents(characterId) {
    const events = [];
    proceduralActors.forEach((actor, actorIndex) => {
      proceduralSituations.forEach((situation, situationIndex) => {
        proceduralCosts.forEach((cost, costIndex) => {
          const bias = characterId === "intuicao" ? { pistas: 1 } : characterId === "analise" ? { sabedoria: 1 } : { coragem: 1 };
          events.push({
            id: `generated-${characterId}-${situation.id}-${actorIndex}-${costIndex}`,
            title: `${situation.id.charAt(0).toUpperCase()}${situation.id.slice(1)} em aberto`,
            text: `${actor.charAt(0).toUpperCase()}${actor.slice(1)} ${situation.text.replace("{cost}", cost)}`,
            choices: [
              { label: situation.left, outcome: situation.leftOut, effects: mergeEffects(situation.leftFx, bias), next: situation.next[(actorIndex + costIndex) % situation.next.length] },
              { label: situation.right, outcome: situation.rightOut, effects: situation.rightFx, next: situation.next[(actorIndex + costIndex + 1) % situation.next.length] }
            ]
          });
        });
      });
    });
    return events;
  }

  function normalizeEvent(raw, characterId) {
    const [id, title, text, left, right] = raw;
    const toChoice = ([label, outcome, effects, next]) => ({ label, outcome, effects, next });
    return { id: `${characterId || "shared"}-${id}`, title, text, choices: [toChoice(left), toChoice(right)] };
  }

  function eventsFor(characterId) {
    return [
      ...sharedEvents.map((event) => normalizeEvent(event, "shared")),
      ...(characterEvents[characterId] || []).map((event) => normalizeEvent(event, characterId)),
      ...proceduralEvents(characterId)
    ];
  }

  function fill(text, context = {}) {
    const name = context.name || "Lia";
    return String(text || "").replaceAll("{place}", locations[context.location]?.name || "este lugar").replaceAll("{name}", name).replaceAll("Lia", name);
  }

  function dominantStat(stats = {}) {
    return Object.entries(stats).filter(([key]) => endingTones[key]).sort((a, b) => Number(b[1]) - Number(a[1]))[0]?.[0] || "sabedoria";
  }

  function buildEnding(routeId, stats = {}, flags = {}, characterName = "Lia") {
    const dominant = dominantStat(stats);
    const [femaleTitle, maleTitle, base] = endingTones[dominant];
    const title = characterName === "Caio" ? maleTitle : femaleTitle;
    const route = routes.find((item) => item.id === routeId) || routes[0];
    const shadow = Number(stats.segredo || 0) > 2
      ? " Os segredos preservaram algumas escolhas, mas deixaram perguntas nas pessoas que ficaram para trás."
      : Number(stats.relacoes || 0) < -2
        ? " O destino foi alcançado, embora o caminho tenha cobrado relações difíceis de recuperar."
        : " O resultado não apagou os erros; transformou cada um deles em parte da história.";
    return { title, text: `${fill(base, { name: characterName })} Ao seguir o propósito “${route.name}”, suas escolhas criaram um desfecho que nenhum número sozinho poderia prever.${shadow}`, dominant, route };
  }

  window.PRISMA_STORY_ENGINE = { locations, routes, modifiers, eventsFor, fill, buildEnding };
})();
