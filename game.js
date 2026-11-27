/* ==========================================================================
   JORNADA ESCOLAR — 48 CASAS, INTEGRAÇÃO COM perguntas.json & PROVAS SURPRESAS
   ========================================================================== */

(() => {
  "use strict";

  const TARGET_PC = 2500;       // Meta de Pontos de Conhecimento para vencer
  const BASE_QUIZ_PC = 150;     // Pontos ganhos ao acertar uma pergunta normal
  const INITIAL_BUDGET = 2000;  // Verba ($) inicial para conquistar salas e projetos

  // --------------------------------------------------------------------------
  // 1. TABULEIRO DE 48 CASAS (12 CARTAS DESAFIO + 24 SALAS + 4 SERVIÇOS + EVENTOS)
  // --------------------------------------------------------------------------
  const BOARD_TILES = [
    // LADO INFERIOR (Direita -> Esquerda: 0 a 12)
    { id: 0,  type: "start",   themeClass: "theme-corner",     badgeBg: "bg-emerald-600", name: "Portão Entrada", desc: "Receba +$250 de verba ao passar ou parar aqui.", icon: "🏫" },
    { id: 1,  type: "prop",    themeClass: "theme-linguagens", badgeBg: "bg-amber-600",   name: "Sala Leitura", group: "Linguagens", price: 100, buildCost: 80 },
    { id: 2,  type: "quiz",    themeClass: "theme-quiz",       badgeBg: "bg-blue-600",    name: "Carta Desafio", desc: "Acerte para ganhar +150 PC e avançar +1 ou +2 casas!", icon: "❓" },
    { id: 3,  type: "prop",    themeClass: "theme-linguagens", badgeBg: "bg-amber-600",   name: "Lab. Redação", group: "Linguagens", price: 120, buildCost: 80 },
    { id: 4,  type: "prop",    themeClass: "theme-linguagens", badgeBg: "bg-amber-600",   name: "Literatura", group: "Linguagens", price: 140, buildCost: 80 },
    { id: 5,  type: "quiz",    themeClass: "theme-quiz",       badgeBg: "bg-blue-600",    name: "Carta Desafio", desc: "Acerte para ganhar +150 PC e avançar +1 ou +2 casas!", icon: "❓" },
    { id: 6,  type: "service", themeClass: "theme-servicos",   badgeBg: "bg-slate-700",   name: "Cantina", group: "Serviços", price: 180, icon: "🥪" },
    { id: 7,  type: "prop",    themeClass: "theme-humanas",    badgeBg: "bg-sky-600",     name: "História", group: "Humanas", price: 150, buildCost: 100 },
    { id: 8,  type: "quiz",    themeClass: "theme-quiz",       badgeBg: "bg-blue-600",    name: "Carta Desafio", desc: "Acerte para ganhar +150 PC e avançar +1 ou +2 casas!", icon: "❓" },
    { id: 9,  type: "prop",    themeClass: "theme-humanas",    badgeBg: "bg-sky-600",     name: "Geografia", group: "Humanas", price: 160, buildCost: 100 },
    { id: 10, type: "tax",     themeClass: "theme-tax",        badgeBg: "bg-red-600",     name: "Taxa Material", desc: "Pague $120 de verba para reposição de livros.", amount: 120, icon: "📚" },
    { id: 11, type: "prop",    themeClass: "theme-humanas",    badgeBg: "bg-sky-600",     name: "Filosofia", group: "Humanas", price: 180, buildCost: 100 },
    { id: 12, type: "jail",    themeClass: "theme-corner",     badgeBg: "bg-orange-600",  name: "Diretoria", desc: "Visitante (ou em Detenção).", icon: "⚖️" },

    // LADO ESQUERDO (Baixo -> Cima: 13 a 23)
    { id: 13, type: "prop",    themeClass: "theme-artes",      badgeBg: "bg-pink-600",    name: "Ateliê Artes", group: "Artes", price: 200, buildCost: 120 },
    { id: 14, type: "quiz",    themeClass: "theme-quiz",       badgeBg: "bg-blue-600",    name: "Carta Desafio", desc: "Acerte para ganhar +150 PC e avançar +1 ou +2 casas!", icon: "❓" },
    { id: 15, type: "prop",    themeClass: "theme-artes",      badgeBg: "bg-pink-600",    name: "Sala Música", group: "Artes", price: 200, buildCost: 120 },
    { id: 16, type: "prop",    themeClass: "theme-artes",      badgeBg: "bg-pink-600",    name: "Teatro", group: "Artes", price: 220, buildCost: 120 },
    { id: 17, type: "quiz",    themeClass: "theme-quiz",       badgeBg: "bg-blue-600",    name: "Carta Desafio", desc: "Acerte para ganhar +150 PC e avançar +1 ou +2 casas!", icon: "❓" },
    { id: 18, type: "service", themeClass: "theme-servicos",   badgeBg: "bg-slate-700",   name: "Biblioteca", group: "Serviços", price: 180, icon: "📖" },
    { id: 19, type: "prop",    themeClass: "theme-esportes",   badgeBg: "bg-orange-600",  name: "Quadra Aberta", group: "Esportes", price: 240, buildCost: 140 },
    { id: 20, type: "event",   themeClass: "theme-event",      badgeBg: "bg-purple-600",  eventType: "council", name: "Grêmio Livre", desc: "Ganhou 1 Passe Livre da Diretoria!", icon: "🎟️" },
    { id: 21, type: "prop",    themeClass: "theme-esportes",   badgeBg: "bg-orange-600",  name: "Piscina", group: "Esportes", price: 240, buildCost: 140 },
    { id: 22, type: "quiz",    themeClass: "theme-quiz",       badgeBg: "bg-blue-600",    name: "Carta Desafio", desc: "Acerte para ganhar +150 PC e avançar +1 ou +2 casas!", icon: "❓" },
    { id: 23, type: "prop",    themeClass: "theme-esportes",   badgeBg: "bg-orange-600",  name: "Ginásio", group: "Esportes", price: 260, buildCost: 140 },

    // LADO SUPERIOR (Esquerda -> Direita: 24 a 36)
    { id: 24, type: "free",    themeClass: "theme-corner",     badgeBg: "bg-teal-600",    name: "Hora Recreio", desc: "Intervalo livre! Nenhuma cobrança aqui.", icon: "☀️" },
    { id: 25, type: "prop",    themeClass: "theme-biologicas", badgeBg: "bg-rose-600",    name: "Lab. Biologia", group: "Biológicas", price: 280, buildCost: 160 },
    { id: 26, type: "quiz",    themeClass: "theme-quiz",       badgeBg: "bg-blue-600",    name: "Carta Desafio", desc: "Acerte para ganhar +150 PC e avançar +1 ou +2 casas!", icon: "❓" },
    { id: 27, type: "prop",    themeClass: "theme-biologicas", badgeBg: "bg-rose-600",    name: "Lab. Química", group: "Biológicas", price: 280, buildCost: 160 },
    { id: 28, type: "prop",    themeClass: "theme-biologicas", badgeBg: "bg-rose-600",    name: "Jardim Botân.", group: "Biológicas", price: 300, buildCost: 160 },
    { id: 29, type: "quiz",    themeClass: "theme-quiz",       badgeBg: "bg-blue-600",    name: "Carta Desafio", desc: "Acerte para ganhar +150 PC e avançar +1 ou +2 casas!", icon: "❓" },
    { id: 30, type: "service", themeClass: "theme-servicos",   badgeBg: "bg-slate-700",   name: "Papelaria", group: "Serviços", price: 180, icon: "✏️" },
    { id: 31, type: "prop",    themeClass: "theme-exatas",     badgeBg: "bg-yellow-600",  name: "Lab. Física", group: "Exatas", price: 320, buildCost: 180 },
    { id: 32, type: "event",   themeClass: "theme-event",      badgeBg: "bg-purple-600",  eventType: "merit", name: "Bolsa Mérito", desc: "Destaque acadêmico! Ganhe +150 PC e +$150!", icon: "🏅" },
    { id: 33, type: "prop",    themeClass: "theme-exatas",     badgeBg: "bg-yellow-600",  name: "Matemática", group: "Exatas", price: 320, buildCost: 180 },
    { id: 34, type: "quiz",    themeClass: "theme-quiz",       badgeBg: "bg-blue-600",    name: "Carta Desafio", desc: "Acerte para ganhar +150 PC e avançar +1 ou +2 casas!", icon: "❓" },
    { id: 35, type: "prop",    themeClass: "theme-exatas",     badgeBg: "bg-yellow-600",  name: "Observatório", group: "Exatas", price: 340, buildCost: 180 },
    { id: 36, type: "gotojail",themeClass: "theme-corner",     badgeBg: "bg-red-700",     name: "Vá Diretoria", desc: "Infração escolar! Vá direto para a Detenção.", icon: "🚨" },

    // LADO DIREITO (Cima -> Baixo: 37 a 47)
    { id: 37, type: "prop",    themeClass: "theme-tecnologia", badgeBg: "bg-emerald-600", name: "Robótica", group: "Tecnologia", price: 360, buildCost: 200 },
    { id: 38, type: "quiz",    themeClass: "theme-quiz",       badgeBg: "bg-blue-600",    name: "Carta Desafio", desc: "Acerte para ganhar +150 PC e avançar +1 ou +2 casas!", icon: "❓" },
    { id: 39, type: "prop",    themeClass: "theme-tecnologia", badgeBg: "bg-emerald-600", name: "Informática", group: "Tecnologia", price: 360, buildCost: 200 },
    { id: 40, type: "prop",    themeClass: "theme-tecnologia", badgeBg: "bg-emerald-600", name: "Sala Mídia", group: "Tecnologia", price: 380, buildCost: 200 },
    { id: 41, type: "quiz",    themeClass: "theme-quiz",       badgeBg: "bg-blue-600",    name: "Carta Desafio", desc: "Acerte para ganhar +150 PC e avançar +1 ou +2 casas!", icon: "❓" },
    { id: 42, type: "service", themeClass: "theme-servicos",   badgeBg: "bg-slate-700",   name: "Transporte", group: "Serviços", price: 180, icon: "🚌" },
    { id: 43, type: "prop",    themeClass: "theme-honra",      badgeBg: "bg-indigo-600",  name: "Auditório", group: "Honra", price: 420, buildCost: 220 },
    { id: 44, type: "event",   themeClass: "theme-event",      badgeBg: "bg-purple-600",  eventType: "exam", name: "Simulado", desc: "Avance direto até a próxima Carta Desafio!", icon: "📝" },
    { id: 45, type: "prop",    themeClass: "theme-honra",      badgeBg: "bg-indigo-600",  name: "Planetário", group: "Honra", price: 440, buildCost: 220 },
    { id: 46, type: "quiz",    themeClass: "theme-quiz",       badgeBg: "bg-blue-600",    name: "Carta Desafio", desc: "Acerte para ganhar +150 PC e avançar +1 ou +2 casas!", icon: "❓" },
    { id: 47, type: "prop",    themeClass: "theme-honra",      badgeBg: "bg-indigo-600",  name: "Reitoria", group: "Honra", price: 480, buildCost: 250 }
  ];

  // --------------------------------------------------------------------------
  // 2. BANCO DE PERGUNTAS PRONTAS DAS PROVAS SURPRESAS (POR ÁREA/DISCIPLINA)
  // --------------------------------------------------------------------------
  const FIELD_SURPRISE_QUESTIONS = {
    "Linguagens": [
      { pergunta: "Qual figura de linguagem consiste no exagero intencional de uma ideia, como em 'Chorei rios de lágrimas'?", opcoes: ["Metáfora", "Hipérbole", "Ironia", "Antítese"], correta: 1 },
      { pergunta: "Na frase 'Os alunos entregaram a redação ontem', qual é o sujeito da oração?", opcoes: ["A redação", "Ontem", "Os alunos", "Entregaram"], correta: 2 },
      { pergunta: "Qual movimento literário brasileiro teve início com a Semana de Arte Moderna de 1922?", opcoes: ["Romantismo", "Parnasianismo", "Modernismo", "Barroco"], correta: 2 },
      { pergunta: "Qual palavra abaixo está acentuada por ser uma proparoxítona?", opcoes: ["Café", "Lâmpada", "Sofá", "Saúde"], correta: 1 }
    ],
    "Humanas": [
      { pergunta: "Qual tratado dividiu as terras recém-descobertas entre Portugal e Espanha em 1494?", opcoes: ["Tratado de Versalhes", "Tratado de Tordesilhas", "Tratado de Madrid", "Tratado de Utrecht"], correta: 1 },
      { pergunta: "Qual é o maior bioma exclusivamente brasileiro em extensão territorial?", opcoes: ["Amazônia", "Cerrado", "Caatinga", "Pantanal"], correta: 2 },
      { pergunta: "Qual filósofo grego é autor da célebre frase 'Só sei que nada sei'?", opcoes: ["Platão", "Aristóteles", "Sócrates", "Heráclito"], correta: 2 },
      { pergunta: "Em qual continente está localizada a Cordilheira dos Andes?", opcoes: ["América do Norte", "Europa", "Ásia", "América do Sul"], correta: 3 }
    ],
    "Artes": [
      { pergunta: "Quais são as três cores primárias tradicionais da pintura (pigmento)?", opcoes: ["Verde, Laranja e Roxo", "Vermelho, Amarelo e Azul", "Preto, Branco e Cinza", "Azul, Verde e Branco"], correta: 1 },
      { pergunta: "Quem pintou a obra renascentista 'Mona Lisa'?", opcoes: ["Michelangelo", "Rafael Sanzio", "Leonardo da Vinci", "Donatello"], correta: 2 },
      { pergunta: "Na música, quantas linhas possui um pentagrama (pauta musical)?", opcoes: ["4 linhas", "5 linhas", "6 linhas", "7 linhas"], correta: 1 },
      { pergunta: "Qual artista brasileira pintou o famoso quadro 'Abaporu' em 1928?", opcoes: ["Anita Malfatti", "Tarsila do Amaral", "Lygia Clark", "Beatriz Milhazes"], correta: 1 }
    ],
    "Esportes": [
      { pergunta: "De quantos em quantos anos são realizados os Jogos Olímpicos de Verão?", opcoes: ["2 anos", "3 anos", "4 anos", "5 anos"], correta: 2 },
      { pergunta: "No voleibol oficial, quantos jogadores de cada equipe ficam em quadra durante a partida?", opcoes: ["5 jogadores", "6 jogadores", "7 jogadores", "11 jogadores"], correta: 1 },
      { pergunta: "Qual país é o maior vencedor da história da Copa do Mundo FIFA masculina?", opcoes: ["Alemanha", "Argentina", "Itália", "Brasil"], correta: 3 },
      { pergunta: "Qual estilo de natação é o mais rápido em competições olímpicas?", opcoes: ["Peito", "Costas", "Crawl (Livre)", "Borboleta"], correta: 2 }
    ],
    "Biológicas": [
      { pergunta: "Qual órgão do corpo humano é responsável por bombear o sangue para todo o organismo?", opcoes: ["Pulmão", "Fígado", "Coração", "Rim"], correta: 2 },
      { pergunta: "Qual vitamina é sintetizada principalmente pela pele humana através da exposição solar?", opcoes: ["Vitamina C", "Vitamina D", "Vitamina B12", "Vitamina K"], correta: 1 },
      { pergunta: "Qual é o gás absorvido pelas plantas durante o processo de fotossíntese?", opcoes: ["Oxigênio (O2)", "Gás Carbônico (CO2)", "Nitrogênio (N2)", "Hélio (He)"], correta: 1 },
      { pergunta: "Qual é o símbolo químico do elemento Ferro na Tabela Periódica?", opcoes: ["Fr", "Fe", "Fi", "Fo"], correta: 1 }
    ],
    "Exatas": [
      { pergunta: "Quanto é 25% de 200?", opcoes: ["25", "40", "50", "75"], correta: 2 },
      { pergunta: "Qual é a soma dos ângulos internos de qualquer triângulo plano?", opcoes: ["90°", "180°", "270°", "360°"], correta: 1 },
      { pergunta: "Qual lei de Newton afirma que 'a toda ação corresponde uma reação de igual intensidade e sentido oposto'?", opcoes: ["1ª Lei de Newton", "2ª Lei de Newton", "3ª Lei de Newton", "Lei da Gravitação"], correta: 2 },
      { pergunta: "Qual é a raiz quadrada de 144?", opcoes: ["11", "12", "13", "14"], correta: 1 }
    ],
    "Tecnologia": [
      { pergunta: "No sistema binário utilizado pelos computadores, quais são os dois únicos dígitos existentes?", opcoes: ["1 e 2", "0 e 1", "0 e 9", "A e B"], correta: 1 },
      { pergunta: "O que significa a sigla 'CPU' em informática?", opcoes: ["Central Processing Unit", "Computer Personal Unit", "Control Program Utility", "Central Power User"], correta: 0 },
      { pergunta: "Qual linguagem é usada para estruturar o conteúdo das páginas na Web?", opcoes: ["Python", "SQL", "HTML", "C++"], correta: 2 },
      { pergunta: "Quantos bits formam exatamente 1 Byte?", opcoes: ["4 bits", "8 bits", "16 bits", "32 bits"], correta: 1 }
    ],
    "Honra": [
      { pergunta: "Qual cientista formulou a Teoria da Relatividade?", opcoes: ["Isaac Newton", "Albert Einstein", "Nikola Tesla", "Galileu Galilei"], correta: 1 },
      { pergunta: "Qual cientista foi a primeira pessoa a ganhar dois Prêmios Nobel em áreas científicas distintas (Física e Química)?", opcoes: ["Marie Curie", "Rosalind Franklin", "Ada Lovelace", "Lise Meitner"], correta: 0 },
      { pergunta: "Qual é o planeta mais próximo do Sol no Sistema Solar?", opcoes: ["Vênus", "Marte", "Mercúrio", "Terra"], correta: 2 },
      { pergunta: "Em que ano o homem pisou na Lua pela primeira vez na missão Apollo 11?", opcoes: ["1965", "1969", "1971", "1975"], correta: 1 }
    ],
    "Serviços": [
      { pergunta: "Qual nutriente fornece energia rápida ao corpo e está presente em pães, massas e frutas?", opcoes: ["Carboidratos", "Sais Minerais", "Vitaminas", "Fibras"], correta: 0 },
      { pergunta: "Como é chamado o catálogo organizado dos livros e acervos de uma biblioteca?", opcoes: ["Acervo", "Glossário", "Prefácio", "Epílogo"], correta: 0 },
      { pergunta: "Qual invento de Johannes Gutenberg revolucionou a impressão de livros no século XV?", opcoes: ["Prensa de tipos móveis", "Máquina a vapor", "Telégrafo", "Fotografia"], correta: 0 },
      { pergunta: "Qual fonte de energia renovável utiliza a luz do sol para gerar eletricidade?", opcoes: ["Eólica", "Termelétrica", "Fotovoltaica (Solar)", "Nuclear"], correta: 2 }
    ]
  };

  const PLAYER_THEMES = [
    { name: "Azul", bg: "bg-sky-400", hex: "#0284c7", pawn: "🎒" },
    { name: "Coral", bg: "bg-rose-400", hex: "#e11d48", pawn: "✏️" },
    { name: "Menta", bg: "bg-emerald-400", hex: "#059669", pawn: "🌍" },
    { name: "Lavanda", bg: "bg-purple-400", hex: "#7c3aed", pawn: "🔬" },
    { name: "Sol", bg: "bg-amber-400", hex: "#d97706", pawn: "🏆" },
    { name: "Pêssego", bg: "bg-orange-400", hex: "#ea580c", pawn: "📕" }
  ];

  // Fallback caso o navegador bloqueie fetch() em file:// local sem servidor
  let questionDeck = [
    { disciplina: "História — Segunda Guerra Mundial", pergunta: "Qual a data que começou a Segunda Guerra Mundial?", opcoes: ["1 de setembro de 1939", "2 de setembro de 1945", "7 de dezembro de 1941", "28 de julho de 1914"], correta: 0, bonusCasas: 1 },
    { disciplina: "Matemática — Fatorial", pergunta: "Quanto é 5!?", opcoes: ["60", "100", "120"], correta: 2, bonusCasas: 1 },
    { disciplina: "Matemática — Potenciação", pergunta: "Quanto é 2⁵?", opcoes: ["16", "32", "64"], correta: 1, bonusCasas: 1 }
  ];

  let deckIndex = 0;

  let gameState = {
    started: false,
    isMoving: false,
    gameOver: false,
    players: [],
    currentIdx: 0,
    ownership: {},
    hasRolled: false,
    doublesStreak: 0,
    quizContext: null,
    pendingBonusSteps: 0
  };

  // --------------------------------------------------------------------------
  // 3. ELEMENTOS DO DOM
  // --------------------------------------------------------------------------
  const dom = {
    boardGrid: document.getElementById("boardGrid"),
    die1: document.getElementById("die1"),
    die2: document.getElementById("die2"),
    die1Tag: document.getElementById("die1Tag"),
    die2Tag: document.getElementById("die2Tag"),
    turnIndicator: document.getElementById("turnIndicator"),
    diceRuleHint: document.getElementById("diceRuleHint"),
    btnRollDice: document.getElementById("btnRollDice"),
    btnUseJailPass: document.getElementById("btnUseJailPass"),
    btnEndTurn: document.getElementById("btnEndTurn"),
    playersContainer: document.getElementById("playersContainer"),
    tileInspector: document.getElementById("tileInspector"),
    logContainer: document.getElementById("logContainer"),
    deckStatusDot: document.getElementById("deckStatusDot"),
    deckStatusText: document.getElementById("deckStatusText"),
    jsonFileInput: document.getElementById("jsonFileInput"),

    modalSetup: document.getElementById("modalSetup"),
    selectPlayerCount: document.getElementById("selectPlayerCount"),
    playerNamesInputs: document.getElementById("playerNamesInputs"),
    btnStartMatch: document.getElementById("btnStartMatch"),
    btnNewGame: document.getElementById("btnNewGame"),

    modalQuiz: document.getElementById("modalQuiz"),
    quizHeaderBar: document.getElementById("quizHeaderBar"),
    quizHeaderIcon: document.getElementById("quizHeaderIcon"),
    quizModeLabel: document.getElementById("quizModeLabel"),
    quizDiscipline: document.getElementById("quizDiscipline"),
    quizRewardTag: document.getElementById("quizRewardTag"),
    quizSubtitle: document.getElementById("quizSubtitle"),
    quizQuestionText: document.getElementById("quizQuestionText"),
    quizOptionsList: document.getElementById("quizOptionsList"),
    quizResultBanner: document.getElementById("quizResultBanner"),
    btnCloseQuiz: document.getElementById("btnCloseQuiz"),

    modalRules: document.getElementById("modalRules"),
    btnOpenRules: document.getElementById("btnOpenRules"),
    btnCloseRules: document.getElementById("btnCloseRules"),
    btnClearLog: document.getElementById("btnClearLog"),

    modalVictory: document.getElementById("modalVictory"),
    victoryWinnerName: document.getElementById("victoryWinnerName"),
    victoryStats: document.getElementById("victoryStats"),
    btnVictoryNewGame: document.getElementById("btnVictoryNewGame")
  };

  // --------------------------------------------------------------------------
  // 4. CARREGAMENTO AUTOMÁTICO E MANUAL DO perguntas.json
  // --------------------------------------------------------------------------
  function normalizeDeckData(raw) {
    const list = Array.isArray(raw) ? raw : raw.perguntas;
    if (!Array.isArray(list) || list.length === 0) return [];

    return list.map((item) => ({
      disciplina: item.disciplina || item.materia || item.categoria || "Conhecimentos Gerais",
      pergunta: item.pergunta || item.enunciado || item.question,
      opcoes: item.opcoes || item.alternativas || item.options || [],
      correta: typeof item.correta === "number" ? item.correta : (item.respostaCorreta ?? 0),
      bonusCasas: item.bonusCasas === 2 || item.bonus === 2 ? 2 : 1
    })).filter((q) => q.pergunta && q.opcoes.length >= 2);
  }

  async function autoLoadProjectJson() {
    try {
      const response = await fetch("./perguntas.json");
      if (!response.ok) throw new Error("Arquivo não encontrado via HTTP");
      const raw = await response.json();
      const normalized = normalizeDeckData(raw);

      if (normalized.length > 0) {
        questionDeck = shuffle(normalized);
        deckIndex = 0;
        dom.deckStatusDot.className = "w-2 h-2 rounded-full bg-emerald-500";
        dom.deckStatusText.textContent = `perguntas.json (${questionDeck.length} cartas)`;
      }
    } catch {
      dom.deckStatusDot.className = "w-2 h-2 rounded-full bg-amber-500";
      dom.deckStatusText.textContent = `Modo Local (${questionDeck.length} cartas) — use "Trocar .JSON"`;
    }
  }

  function handleJsonUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const raw = JSON.parse(e.target.result);
        const normalized = normalizeDeckData(raw);
        if (normalized.length === 0) throw new Error("Perguntas inválidas");

        questionDeck = shuffle(normalized);
        deckIndex = 0;
        dom.deckStatusDot.className = "w-2 h-2 rounded-full bg-emerald-500";
        dom.deckStatusText.textContent = `${file.name} (${questionDeck.length} cartas)`;
        addLog(`📂 Baralho "${file.name}" carregado com ${questionDeck.length} cartas!`, "text-emerald-700 font-bold");
      } catch {
        alert("Erro ao ler o JSON. Verifique se possui 'pergunta', 'opcoes', 'correta' e 'bonusCasas' (1 ou 2).");
      }
    };
    reader.readAsText(file);
  }

  // --------------------------------------------------------------------------
  // 5. COORDENADAS NO GRID 13x13 (48 CASAS) E UTILITÁRIOS
  // --------------------------------------------------------------------------
  function getTileLayout(index) {
    if (index === 0)  return { row: 13, col: 13, isCorner: true };
    if (index < 12)   return { row: 13, col: 13 - index, isCorner: false };
    if (index === 12) return { row: 13, col: 1, isCorner: true };
    if (index < 24)   return { row: 25 - index, col: 1, isCorner: false };
    if (index === 24) return { row: 1, col: 1, isCorner: true };
    if (index < 36)   return { row: 1, col: index - 23, isCorner: false };
    if (index === 36) return { row: 1, col: 13, isCorner: true };
    return { row: index - 35, col: 13, isCorner: false };
  }

  function renderDieFace(dieEl, value) {
    const pipMap = {
      1: [5],
      2: [1, 9],
      3: [1, 5, 9],
      4: [1, 3, 7, 9],
      5: [1, 3, 5, 7, 9],
      6: [1, 3, 4, 6, 7, 9]
    };
    const active = pipMap[value] || [5];
    dieEl.innerHTML = "";
    for (let cell = 1; cell <= 9; cell++) {
      const span = document.createElement("span");
      if (active.includes(cell)) {
        span.className = `die-pip ${value === 1 ? "die-pip-red" : ""}`;
      }
      dieEl.appendChild(span);
    }
  }

  function resetDiceHighlight() {
    dom.die1.classList.remove("die-winner", "die-discarded");
    dom.die2.classList.remove("die-winner", "die-discarded");
    dom.die1Tag.textContent = "Dado 1";
    dom.die1Tag.className = "text-[10px] font-bold text-slate-400 h-3.5";
    dom.die2Tag.textContent = "Dado 2";
    dom.die2Tag.className = "text-[10px] font-bold text-slate-400 h-3.5";
  }

  function highlightWinningDie(d1, d2) {
    resetDiceHighlight();
    if (d1 >= d2) {
      dom.die1.classList.add("die-winner");
      dom.die1Tag.textContent = `Maior (${d1})`;
      dom.die1Tag.className = "text-[10px] font-extrabold text-amber-700 h-3.5";
      if (d1 > d2) {
        dom.die2.classList.add("die-discarded");
        dom.die2Tag.textContent = "Descartado";
      } else {
        dom.die2.classList.add("die-winner");
        dom.die2Tag.textContent = "Dupla!";
        dom.die2Tag.className = "text-[10px] font-extrabold text-indigo-700 h-3.5";
      }
    } else {
      dom.die2.classList.add("die-winner");
      dom.die2Tag.textContent = `Maior (${d2})`;
      dom.die2Tag.className = "text-[10px] font-extrabold text-amber-700 h-3.5";
      dom.die1.classList.add("die-discarded");
      dom.die1Tag.textContent = "Descartado";
    }
  }

  function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function addLog(message, styleClass = "text-slate-700") {
    const entry = document.createElement("div");
    entry.className = `p-2 rounded-xl bg-white border border-slate-200/80 leading-snug ${styleClass}`;
    entry.textContent = message;
    dom.logContainer.prepend(entry);
  }

  function drawNextDeckCard() {
    if (deckIndex >= questionDeck.length) {
      questionDeck = shuffle(questionDeck);
      deckIndex = 0;
    }
    return questionDeck[deckIndex++];
  }

  function drawSurpriseQuestionForTile(tile) {
    const pool = FIELD_SURPRISE_QUESTIONS[tile.group] || FIELD_SURPRISE_QUESTIONS["Honra"];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return {
      disciplina: `${tile.name} (${tile.group})`,
      pergunta: picked.pergunta,
      opcoes: picked.opcoes,
      correta: picked.correta,
      bonusCasas: 0
    };
  }

  // --------------------------------------------------------------------------
  // 6. SETUP DE JOGADORES
  // --------------------------------------------------------------------------
  function renderPlayerInputs() {
    const count = parseInt(dom.selectPlayerCount.value, 10);
    dom.playerNamesInputs.innerHTML = "";

    for (let i = 0; i < count; i++) {
      const theme = PLAYER_THEMES[i];
      const row = document.createElement("div");
      row.className = "flex items-center gap-2.5";
      row.innerHTML = `
        <span class="w-8 h-8 rounded-full ${theme.bg} border-2 border-slate-900 text-slate-900 text-sm flex items-center justify-center shrink-0">
          ${theme.pawn}
        </span>
        <input
          type="text"
          value="Estudante ${i + 1}"
          placeholder="Nome do Estudante ${i + 1}"
          class="w-full bg-white border-2 border-slate-300 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:border-slate-900"
        />
      `;
      dom.playerNamesInputs.appendChild(row);
    }
  }

  function startMatch() {
    const count = parseInt(dom.selectPlayerCount.value, 10);
    const inputs = dom.playerNamesInputs.querySelectorAll("input");
    const players = [];

    for (let i = 0; i < count; i++) {
      players.push({
        id: i,
        name: inputs[i].value.trim() || `Estudante ${i + 1}`,
        theme: PLAYER_THEMES[i],
        pc: 0,
        budget: INITIAL_BUDGET,
        position: 0,
        inJail: false,
        jailTurns: 0,
        jailPasses: 0
      });
    }

    gameState = {
      started: true,
      isMoving: false,
      gameOver: false,
      players,
      currentIdx: 0,
      ownership: {},
      hasRolled: false,
      doublesStreak: 0,
      quizContext: null,
      pendingBonusSteps: 0
    };

    questionDeck = shuffle(questionDeck);
    deckIndex = 0;
    resetDiceHighlight();

    dom.modalSetup.classList.add("hidden");
    dom.modalSetup.classList.remove("flex");
    dom.modalVictory.classList.add("hidden");
    dom.modalVictory.classList.remove("flex");
    dom.logContainer.innerHTML = "";

    addLog(`🎓 Partida iniciada! Todos começam com 0 PC. Quem chegar a ${TARGET_PC} PC vence!`, "text-indigo-700 font-bold");
    renderAll();
  }

  // --------------------------------------------------------------------------
  // 7. RENDERIZAÇÃO DO TABULEIRO E PLACAR
  // --------------------------------------------------------------------------
  function renderBoard() {
    dom.boardGrid.querySelectorAll(".tile-cell").forEach((el) => el.remove());

    const currentPlayer = gameState.started ? gameState.players[gameState.currentIdx] : null;

    BOARD_TILES.forEach((tile, idx) => {
      const layout = getTileLayout(idx);
      const ownerInfo = gameState.ownership[tile.id];
      const owner = ownerInfo ? gameState.players[ownerInfo.ownerId] : null;

      const cell = document.createElement("div");
      cell.style.gridRow = layout.row;
      cell.style.gridColumn = layout.col;

      const isCurrentTile = currentPlayer && currentPlayer.position === tile.id;
      cell.className = `tile-cell ${tile.themeClass} ${layout.isCorner ? "tile-corner" : ""} ${isCurrentTile ? "tile-current-turn" : ""}`;
      cell.addEventListener("click", () => inspectTile(tile.id));

      let topBadges = "";
      if (ownerInfo && (ownerInfo.projects || 0) > 0) {
        const projText = ownerInfo.projects === 5 ? "★ Feira" : "•".repeat(ownerInfo.projects);
        topBadges = `<span class="text-[7px] font-extrabold px-1 rounded-full bg-white/90 text-slate-900 leading-none">${projText}</span>`;
      }

      const pawnsHere = gameState.players.filter((p) => p.position === tile.id);
      const pawnsHtml = pawnsHere
        .map((p) => `<span title="${p.name}" class="player-pawn ${p.theme.bg}">${p.theme.pawn}</span>`)
        .join("");

      let bottomTag = "";
      if (owner) {
        bottomTag = `<span class="w-full text-[6.5px] md:text-[7.5px] font-extrabold px-0.5 py-0.5 rounded ${owner.theme.bg} text-slate-950 truncate leading-none">${owner.name}</span>`;
      } else if (tile.price) {
        bottomTag = `<span class="text-[6.5px] md:text-[8px] font-extrabold opacity-75 leading-none">$${tile.price}</span>`;
      }

      cell.innerHTML = `
        <div class="w-full flex items-center justify-center min-h-[8px]">
          ${topBadges}
        </div>
        <div class="flex-1 flex flex-col items-center justify-center px-0.5 leading-none overflow-hidden">
          ${tile.icon ? `<span class="text-[11px] md:text-sm mb-0.5">${tile.icon}</span>` : ""}
          <span class="text-[6.5px] md:text-[8.5px] font-extrabold line-clamp-2 tracking-tight">${tile.name}</span>
          <div class="flex flex-wrap items-center justify-center gap-0.5 mt-0.5">${pawnsHtml}</div>
        </div>
        ${bottomTag}
      `;

      dom.boardGrid.appendChild(cell);
    });
  }

  function renderPlayersPanel() {
    dom.playersContainer.innerHTML = "";

    gameState.players.forEach((player, idx) => {
      const isTurn = idx === gameState.currentIdx;
      const ownedCount = Object.values(gameState.ownership).filter((o) => o.ownerId === player.id).length;
      const pct = Math.min(100, Math.round((player.pc / TARGET_PC) * 100));

      const card = document.createElement("div");
      card.className = `p-3 rounded-2xl border-2 transition ${
        isTurn ? "border-slate-900 bg-amber-50 shadow-[2px_2px_0px_#0f172a]" : "border-slate-200 bg-white"
      }`;

      card.innerHTML = `
        <div class="flex items-center justify-between mb-1.5">
          <div class="flex items-center gap-2 min-w-0">
            <div class="w-7 h-7 rounded-full ${player.theme.bg} border-2 border-slate-900 text-slate-900 text-xs flex items-center justify-center shrink-0">
              ${player.theme.pawn}
            </div>
            <div class="truncate">
              <div class="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5 truncate">
                <span class="truncate">${player.name}</span>
                ${player.inJail ? '<span class="text-[9px] px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-800 font-bold">Detenção</span>' : ""}
                ${player.jailPasses > 0 ? `<span class="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">🎟️ x${player.jailPasses}</span>` : ""}
              </div>
              <div class="text-[10px] text-slate-500 truncate">
                📍 ${BOARD_TILES[player.position].name} • ${ownedCount} sala(s) • Verba: <strong>$${player.budget}</strong>
              </div>
            </div>
          </div>
          <div class="text-right shrink-0 ml-2">
            <div class="text-xs sm:text-sm font-extrabold text-indigo-700">${player.pc} PC</div>
            <div class="text-[9px] font-bold text-slate-400">de ${TARGET_PC} PC</div>
          </div>
        </div>
        <div class="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div class="h-full bg-indigo-600 transition-all duration-300" style="width: ${pct}%"></div>
        </div>
      `;

      dom.playersContainer.appendChild(card);
    });
  }

  function calculateSurpriseOwnerRewardPC(ownerInfo) {
    const level = ownerInfo ? (ownerInfo.projects || 0) : 0;
    const baseDouble = BASE_QUIZ_PC * 2; // 300 PC (dobro de uma pergunta normal)
    const bonusPerProject = level * 50;
    return baseDouble + bonusPerProject;
  }

  function inspectTile(tileId) {
    const tile = BOARD_TILES[tileId];
    if (!tile) return;

    const current = gameState.started ? gameState.players[gameState.currentIdx] : null;
    const ownerInfo = gameState.ownership[tile.id];
    const owner = ownerInfo ? gameState.players[ownerInfo.ownerId] : null;

    let actionsHtml = "";

    // Conquistar campo se o jogador atual estiver nele
    if (current && !gameState.isMoving && current.position === tile.id && (tile.type === "prop" || tile.type === "service") && !owner) {
      const canBuy = current.budget >= tile.price;
      actionsHtml += `
        <button id="btnBuyTile" type="button" ${canBuy ? "" : "disabled"} class="mt-3 w-full btn-tactile-green disabled:opacity-40 font-extrabold py-2.5 px-4 rounded-xl text-xs transition">
          Conquistar Campo ($${tile.price})
        </button>
      `;
    }

    // Montar Projetos / Feira de Ciências se possuir todas as salas da disciplina
    if (current && owner && owner.id === current.id && tile.type === "prop") {
      const sameGroup = BOARD_TILES.filter((t) => t.group === tile.group);
      const hasMonopoly = sameGroup.every((t) => gameState.ownership[t.id]?.ownerId === current.id);
      const level = ownerInfo.projects || 0;

      if (hasMonopoly && level < 5) {
        const canBuild = current.budget >= tile.buildCost;
        const label = level === 4 ? "Organizar Feira de Ciências (+50 PC)" : `Montar Projeto (${level + 1}/4)`;
        actionsHtml += `
          <button id="btnBuildProject" type="button" ${canBuild ? "" : "disabled"} class="mt-2.5 w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold py-2 px-3 rounded-xl text-xs transition">
            ${label} • $${tile.buildCost}
          </button>
        `;
      }
    }

    const ownerRewardPC = calculateSurpriseOwnerRewardPC(ownerInfo);

    dom.tileInspector.innerHTML = `
      <div class="rounded-2xl border-2 border-slate-200 bg-white p-3.5">
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full text-white ${tile.badgeBg}">
            ${tile.group || "Casa Especial"}
          </span>
          ${tile.price ? `<span class="text-xs font-extrabold text-slate-700">Custo: $${tile.price}</span>` : ""}
        </div>
        <h4 class="font-bold text-slate-900 text-base">${tile.name}</h4>
        <p class="text-xs text-slate-600 mt-1 leading-relaxed">
          ${tile.desc || `<strong>Prova Surpresa (${tile.group}):</strong> Se um oponente cair aqui e <strong>errar</strong>, o dono ganha <strong>+${ownerRewardPC} PC</strong> (2x). Se o oponente <strong>acertar</strong>, ele ganha <strong>+${BASE_QUIZ_PC} PC</strong>!`}
        </p>
        ${owner ? `
          <div class="mt-2.5 pt-2 border-t border-slate-200 text-xs text-slate-700 flex items-center justify-between">
            <span>Dono: <strong style="color:${owner.theme.hex}">${owner.name}</strong></span>
            <span class="font-semibold">${ownerInfo.projects === 5 ? "🏆 Feira de Ciências" : `${ownerInfo.projects || 0} Projeto(s)`}</span>
          </div>
        ` : ""}
        ${actionsHtml}
      </div>
    `;

    const btnBuy = document.getElementById("btnBuyTile");
    if (btnBuy) btnBuy.addEventListener("click", () => buyTile(tile.id));

    const btnBuild = document.getElementById("btnBuildProject");
    if (btnBuild) btnBuild.addEventListener("click", () => buildProject(tile.id));
  }

  function renderAll() {
    if (!gameState.started) return;
    const current = gameState.players[gameState.currentIdx];

    dom.turnIndicator.innerHTML = `Vez de <span class="underline decoration-2" style="color:${current.theme.hex}">${current.name}</span> ${current.inJail ? "(Na Diretoria)" : ""}`;
    dom.btnRollDice.disabled = gameState.hasRolled || gameState.isMoving || gameState.gameOver;
    dom.btnEndTurn.disabled = !gameState.hasRolled || gameState.isMoving || gameState.gameOver;

    if (current.inJail && current.jailPasses > 0 && !gameState.hasRolled) {
      dom.btnUseJailPass.classList.remove("hidden");
    } else {
      dom.btnUseJailPass.classList.add("hidden");
    }

    renderBoard();
    renderPlayersPanel();
    inspectTile(current.position);
  }

  // --------------------------------------------------------------------------
  // 8. PONTUAÇÃO E VITÓRIA (2.500 PC)
  // --------------------------------------------------------------------------
  function awardKnowledgePoints(player, points, reason) {
    player.pc += points;
    addLog(`✨ ${player.name} ganhou +${points} PC (${reason}) — Total: ${player.pc}/${TARGET_PC} PC!`, "text-indigo-700 font-bold");

    if (player.pc >= TARGET_PC && !gameState.gameOver) {
      gameState.gameOver = true;
      dom.victoryWinnerName.textContent = `${player.name} Venceu!`;
      dom.victoryStats.textContent = `Atingiu ${player.pc} Pontos de Conhecimento (PC) e dominou o ano letivo!`;
      dom.modalVictory.classList.remove("hidden");
      dom.modalVictory.classList.add("flex");
      renderAll();
    }
  }

  // --------------------------------------------------------------------------
  // 9. ROLAGEM DE 2 DADOS (MANTÉM O MAIOR RESULTADO)
  // --------------------------------------------------------------------------
  function rollDice() {
    if (!gameState.started || gameState.hasRolled || gameState.isMoving || gameState.gameOver) return;

    const player = gameState.players[gameState.currentIdx];
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const stepsToMove = Math.max(d1, d2);
    const isDouble = d1 === d2;

    dom.die1.classList.remove("dice-tumble");
    dom.die2.classList.remove("dice-tumble");
    void dom.die1.offsetWidth;
    dom.die1.classList.add("dice-tumble");
    dom.die2.classList.add("dice-tumble");

    renderDieFace(dom.die1, d1);
    renderDieFace(dom.die2, d2);
    highlightWinningDie(d1, d2);

    dom.diceRuleHint.innerHTML = `Rolou <strong>${d1}</strong> e <strong>${d2}</strong> → Avançando <strong>${stepsToMove} casa(s)</strong> (maior dado)`;
    addLog(`🎲 ${player.name} tirou [${d1}] e [${d2}] — mantém o maior: ${stepsToMove} casa(s).`);

    if (player.inJail) {
      if (isDouble) {
        player.inJail = false;
        player.jailTurns = 0;
        gameState.hasRolled = true;
        addLog(`🔓 Dupla! ${player.name} saiu da Diretoria e avançou ${stepsToMove} casas.`, "text-emerald-700 font-bold");
        animateMove(player, stepsToMove);
      } else {
        player.jailTurns += 1;
        gameState.hasRolled = true;
        if (player.jailTurns >= 3) {
          player.budget = Math.max(0, player.budget - 50);
          player.inJail = false;
          player.jailTurns = 0;
          addLog(`💸 4ª jogada: ${player.name} pagou $50 de verba na Diretoria e avançou ${stepsToMove} casas.`, "text-amber-700 font-semibold");
          animateMove(player, stepsToMove);
        } else {
          addLog(`⏳ ${player.name} permanece na Diretoria (tentativa ${player.jailTurns}/3).`);
          renderAll();
        }
      }
      return;
    }

    if (isDouble) {
      gameState.doublesStreak += 1;
      if (gameState.doublesStreak >= 3) {
        addLog(`🚨 3 duplas seguidas! ${player.name} foi enviado para a Diretoria!`, "text-red-600 font-bold");
        sendToDetention(player);
        gameState.hasRolled = true;
        renderAll();
        return;
      }
      addLog(`✨ Dupla de ${d1}! ${player.name} poderá jogar novamente após resolver esta casa.`, "text-indigo-700 font-bold");
      gameState.hasRolled = false;
    } else {
      gameState.hasRolled = true;
    }

    animateMove(player, stepsToMove);
  }

  function animateMove(player, steps) {
    gameState.isMoving = true;
    renderAll();

    let remaining = steps;
    const stepInterval = setInterval(() => {
      player.position = (player.position + 1) % BOARD_TILES.length;

      if (player.position === 0) {
        player.budget += 250;
        addLog(`🏫 ${player.name} passou pelo Portão de Entrada e recebeu +$250 de verba!`, "text-emerald-700 font-bold");
      }

      renderBoard();
      renderPlayersPanel();
      remaining -= 1;

      if (remaining <= 0) {
        clearInterval(stepInterval);
        gameState.isMoving = false;
        renderAll();
        triggerTileEffect(player, BOARD_TILES[player.position]);
      }
    }, 130);
  }

  function triggerTileEffect(player, tile) {
    if (tile.type === "gotojail") {
      addLog(`🚨 ${player.name} caiu em "${tile.name}" e foi para a Diretoria!`, "text-red-600 font-bold");
      sendToDetention(player);
      renderAll();
      return;
    }

    if (tile.type === "tax") {
      player.budget = Math.max(0, player.budget - tile.amount);
      addLog(`💸 ${player.name} gastou $${tile.amount} de verba (${tile.name}).`, "text-rose-700 font-semibold");
      renderAll();
      return;
    }

    if (tile.type === "event") {
      if (tile.eventType === "merit") {
        player.budget += 150;
        awardKnowledgePoints(player, 150, "Bolsa de Mérito");
        renderAll();
      } else if (tile.eventType === "council") {
        player.jailPasses += 1;
        addLog(`🎟️ ${player.name} ganhou 1 Passe Livre no Grêmio Livre!`, "text-purple-700 font-bold");
        renderAll();
      } else if (tile.eventType === "exam") {
        let stepsToNextQuiz = 1;
        while (BOARD_TILES[(player.position + stepsToNextQuiz) % BOARD_TILES.length].type !== "quiz") {
          stepsToNextQuiz++;
        }
        addLog(`📝 Simulado! ${player.name} avança ${stepsToNextQuiz} casa(s) até a próxima Carta Desafio!`, "text-indigo-700 font-bold");
        animateMove(player, stepsToNextQuiz);
      }
      return;
    }

    // 1. Casa de Carta Desafio (usa o baralho do perguntas.json)
    if (tile.type === "quiz") {
      const card = drawNextDeckCard();
      gameState.quizContext = {
        mode: "deck",
        card,
        rewardPC: BASE_QUIZ_PC
      };
      addLog(`🃏 ${player.name} puxou uma Carta Desafio!`, "text-blue-700 font-bold");
      openQuizModal();
      return;
    }

    // 2. Campo Conquistado por Oponente -> Prova Surpresa da Disciplina
    if (tile.type === "prop" || tile.type === "service") {
      const ownerInfo = gameState.ownership[tile.id];
      if (ownerInfo && ownerInfo.ownerId !== player.id) {
        const owner = gameState.players[ownerInfo.ownerId];
        const card = drawSurpriseQuestionForTile(tile);
        const ownerDoubleReward = calculateSurpriseOwnerRewardPC(ownerInfo);

        gameState.quizContext = {
          mode: "surprise",
          card,
          tileId: tile.id,
          ownerId: owner.id,
          rewardPC: BASE_QUIZ_PC,
          penaltyDoublePC: ownerDoubleReward
        };

        addLog(`📝 PROVA SURPRESA! ${player.name} caiu em "${tile.name}" (de ${owner.name})!`, "text-rose-700 font-bold");
        openQuizModal();
      }
    }
  }

  function sendToDetention(player) {
    player.position = 12;
    player.inJail = true;
    player.jailTurns = 0;
    gameState.doublesStreak = 0;
  }

  function useJailPass() {
    const player = gameState.players[gameState.currentIdx];
    if (!player || !player.inJail || player.jailPasses <= 0) return;

    player.jailPasses -= 1;
    player.inJail = false;
    player.jailTurns = 0;
    addLog(`🎟️ ${player.name} usou o Passe Livre e saiu da Diretoria!`, "text-emerald-700 font-bold");
    renderAll();
  }

  // --------------------------------------------------------------------------
  // 10. COMPRA DE CAMPO E PROJETOS
  // --------------------------------------------------------------------------
  function buyTile(tileId) {
    const player = gameState.players[gameState.currentIdx];
    const tile = BOARD_TILES[tileId];
    if (!player || player.budget < tile.price || gameState.ownership[tileId]) return;

    player.budget -= tile.price;
    gameState.ownership[tileId] = { ownerId: player.id, projects: 0 };
    addLog(`✅ ${player.name} conquistou "${tile.name}" por $${tile.price}! Oponentes que pisarem aqui farão Prova Surpresa de ${tile.group}.`, "text-emerald-700 font-bold");
    renderAll();
  }

  function buildProject(tileId) {
    const player = gameState.players[gameState.currentIdx];
    const tile = BOARD_TILES[tileId];
    const ownerInfo = gameState.ownership[tileId];
    if (!ownerInfo || ownerInfo.ownerId !== player.id || player.budget < tile.buildCost) return;

    player.budget -= tile.buildCost;
    ownerInfo.projects = (ownerInfo.projects || 0) + 1;
    const label = ownerInfo.projects === 5 ? "a Feira de Ciências 🏆" : `o Projeto #${ownerInfo.projects}`;
    addLog(`🏗️ ${player.name} montou ${label} em "${tile.name}"! Recompensa da Prova Surpresa aumentada.`, "text-indigo-700 font-bold");
    renderAll();
  }

  // --------------------------------------------------------------------------
  // 11. MODAL DE PERGUNTAS (CARTA DESAFIO E PROVA SURPRESA)
  // --------------------------------------------------------------------------
  function openQuizModal() {
    const ctx = gameState.quizContext;
    if (!ctx) return;

    const card = ctx.card;
    const isSurprise = ctx.mode === "surprise";

    if (isSurprise) {
      const owner = gameState.players[ctx.ownerId];
      dom.quizHeaderBar.className = "bg-rose-200 border-b-2 border-slate-900 px-6 py-4 flex items-center justify-between gap-2";
      dom.quizHeaderIcon.textContent = "📝";
      dom.quizModeLabel.textContent = `Prova Surpresa de ${owner.name}`;
      dom.quizModeLabel.className = "text-[10px] uppercase tracking-widest font-extrabold text-rose-900 block";
      dom.quizDiscipline.textContent = card.disciplina;
      dom.quizRewardTag.textContent = `Acerto: +${ctx.rewardPC} PC | Erro: +${ctx.penaltyDoublePC} PC p/ ${owner.name}`;
      dom.quizSubtitle.classList.remove("hidden");
      dom.quizSubtitle.textContent = `⚠️ Você pisou no campo de ${owner.name}! Se acertar, você ganha +${ctx.rewardPC} PC. Se errar, ${owner.name} ganha o dobro (+${ctx.penaltyDoublePC} PC)!`;
    } else {
      const bonusSteps = card.bonusCasas === 2 ? 2 : 1;
      dom.quizHeaderBar.className = "bg-sky-200 border-b-2 border-slate-900 px-6 py-4 flex items-center justify-between gap-2";
      dom.quizHeaderIcon.textContent = "🃏";
      dom.quizModeLabel.textContent = "Carta Desafio";
      dom.quizModeLabel.className = "text-[10px] uppercase tracking-widest font-extrabold text-sky-900 block";
      dom.quizDiscipline.textContent = card.disciplina;
      dom.quizRewardTag.textContent = `+${ctx.rewardPC} PC & +${bonusSteps} ${bonusSteps === 1 ? "Casa" : "Casas"}`;
      dom.quizSubtitle.classList.add("hidden");
    }

    dom.quizQuestionText.textContent = card.pergunta;
    dom.quizOptionsList.innerHTML = "";

    card.opcoes.forEach((optionText, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "w-full text-left p-3.5 rounded-2xl border-2 border-slate-300 bg-white hover:border-slate-900 hover:bg-amber-50 text-xs sm:text-sm font-semibold text-slate-800 transition";
      btn.textContent = `${String.fromCharCode(65 + idx)}) ${optionText}`;
      btn.addEventListener("click", () => handleQuizAnswer(idx));
      dom.quizOptionsList.appendChild(btn);
    });

    dom.quizResultBanner.classList.add("hidden");
    dom.btnCloseQuiz.classList.add("hidden");

    dom.modalQuiz.classList.remove("hidden");
    dom.modalQuiz.classList.add("flex");
  }

  function handleQuizAnswer(selectedIdx) {
    const ctx = gameState.quizContext;
    const card = ctx.card;
    const player = gameState.players[gameState.currentIdx];
    const isRight = selectedIdx === card.correta;

    const buttons = dom.quizOptionsList.querySelectorAll("button");
    buttons.forEach((btn, i) => {
      btn.disabled = true;
      if (i === card.correta) {
        btn.classList.remove("border-slate-300", "bg-white");
        btn.classList.add("bg-emerald-100", "border-emerald-600", "text-emerald-950");
      } else if (i === selectedIdx && !isRight) {
        btn.classList.remove("border-slate-300", "bg-white");
        btn.classList.add("bg-rose-100", "border-rose-600", "text-rose-950");
      }
    });

    dom.quizResultBanner.classList.remove("hidden");

    if (ctx.mode === "surprise") {
      const owner = gameState.players[ctx.ownerId];
      gameState.pendingBonusSteps = 0;

      if (isRight) {
        dom.quizResultBanner.className = "p-3.5 rounded-2xl text-xs sm:text-sm font-bold mb-4 bg-emerald-100 text-emerald-900 border-2 border-emerald-500";
        dom.quizResultBanner.textContent = `🎉 Você passou na Prova Surpresa! Ganhou +${ctx.rewardPC} PC e impediu ${owner.name} de pontuar!`;
        awardKnowledgePoints(player, ctx.rewardPC, `acertou Prova Surpresa em ${BOARD_TILES[ctx.tileId].name}`);
      } else {
        dom.quizResultBanner.className = "p-3.5 rounded-2xl text-xs sm:text-sm font-bold mb-4 bg-rose-100 text-rose-900 border-2 border-rose-500";
        dom.quizResultBanner.textContent = `❌ Você errou a Prova Surpresa! ${owner.name} (dono do campo) ganhou o dobro: +${ctx.penaltyDoublePC} PC!`;
        awardKnowledgePoints(owner, ctx.penaltyDoublePC, `Prova Surpresa errada por ${player.name}`);
      }
    } else {
      const bonusSteps = card.bonusCasas === 2 ? 2 : 1;
      if (isRight) {
        dom.quizResultBanner.className = "p-3.5 rounded-2xl text-xs sm:text-sm font-bold mb-4 bg-emerald-100 text-emerald-900 border-2 border-emerald-500";
        dom.quizResultBanner.textContent = `🎉 Resposta Correta! Você ganhou +${ctx.rewardPC} PC e avançará +${bonusSteps} ${bonusSteps === 1 ? "casa" : "casas"}!`;
        awardKnowledgePoints(player, ctx.rewardPC, `Carta Desafio (${card.disciplina})`);
        gameState.pendingBonusSteps = bonusSteps;
      } else {
        dom.quizResultBanner.className = "p-3.5 rounded-2xl text-xs sm:text-sm font-bold mb-4 bg-rose-100 text-rose-900 border-2 border-rose-500";
        dom.quizResultBanner.textContent = `❌ Resposta Incorreta! Nenhum PC ganho desta vez.`;
        addLog(`❌ ${player.name} errou a Carta Desafio de ${card.disciplina}.`, "text-rose-600");
        gameState.pendingBonusSteps = 0;
      }
    }

    dom.btnCloseQuiz.classList.remove("hidden");
    renderPlayersPanel();
  }

  function closeQuizModal() {
    dom.modalQuiz.classList.add("hidden");
    dom.modalQuiz.classList.remove("flex");

    if (gameState.gameOver) return;

    const player = gameState.players[gameState.currentIdx];
    if (gameState.pendingBonusSteps > 0) {
      const steps = gameState.pendingBonusSteps;
      gameState.pendingBonusSteps = 0;
      animateMove(player, steps);
    } else {
      renderAll();
    }
  }

  // --------------------------------------------------------------------------
  // 12. TURNOS E INICIALIZAÇÃO
  // --------------------------------------------------------------------------
  function nextTurn() {
    if (!gameState.started || gameState.isMoving || gameState.gameOver) return;

    gameState.hasRolled = false;
    gameState.doublesStreak = 0;
    resetDiceHighlight();
    dom.diceRuleHint.innerHTML = `Role 2 dados — avança apenas o <strong>maior resultado</strong>`;

    gameState.currentIdx = (gameState.currentIdx + 1) % gameState.players.length;
    renderAll();
  }

  dom.selectPlayerCount.addEventListener("change", renderPlayerInputs);
  dom.btnStartMatch.addEventListener("click", startMatch);
  dom.btnVictoryNewGame.addEventListener("click", () => {
    dom.modalVictory.classList.add("hidden");
    dom.modalVictory.classList.remove("flex");
    renderPlayerInputs();
    dom.modalSetup.classList.remove("hidden");
    dom.modalSetup.classList.add("flex");
  });
  dom.btnNewGame.addEventListener("click", () => {
    renderPlayerInputs();
    dom.modalSetup.classList.remove("hidden");
    dom.modalSetup.classList.add("flex");
  });

  dom.btnRollDice.addEventListener("click", rollDice);
  dom.btnUseJailPass.addEventListener("click", useJailPass);
  dom.btnEndTurn.addEventListener("click", nextTurn);
  dom.btnCloseQuiz.addEventListener("click", closeQuizModal);
  dom.jsonFileInput.addEventListener("change", handleJsonUpload);

  dom.btnOpenRules.addEventListener("click", () => {
    dom.modalRules.classList.remove("hidden");
    dom.modalRules.classList.add("flex");
  });
  dom.btnCloseRules.addEventListener("click", () => {
    dom.modalRules.classList.add("hidden");
    dom.modalRules.classList.remove("flex");
  });
  dom.btnClearLog.addEventListener("click", () => {
    dom.logContainer.innerHTML = "";
  });

  renderDieFace(dom.die1, 6);
  renderDieFace(dom.die2, 6);
  renderPlayerInputs();
  renderBoard();
  autoLoadProjectJson();
})();