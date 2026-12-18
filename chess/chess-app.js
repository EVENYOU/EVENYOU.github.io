/**
 * ============================================================================
 * ГЛАВНАЯ ЛОГИКА ШАХМАТНОГО ПРИЛОЖЕНИЯ — EVENYOU STUDIO (chess/chess-app.js)
 * ============================================================================
 * Поддерживает 4 режима:
 *  - bot      : игра против Stockfish (6 уровней сложности)
 *  - local    : вдвоём на одном экране с опциональным автоповоротом
 *  - online   : прямое соединение WebRTC P2P через PeerJS (подгружается лениво)
 *  - analysis : свободная доска, импорт PGN/FEN и живые линии Stockfish
 * А также полный пошаговый разбор партии (Game Review) с точностью, графиком
 * оценки, категориями ходов и подсказками.
 * ============================================================================
 */
(function () {
  'use strict';

  const STARTING_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const CAPTURE_ORDER = ['q', 'r', 'b', 'n', 'p'];

  /* ── Локализация интерфейса ── */
  const I18N = {
    ru: {
      pageTitle: 'Шахматы · Evenyou Studio',
      you: 'Вы',
      white: 'Белые',
      black: 'Чёрные',
      playerWhite: 'Игрок · Белые',
      playerBlack: 'Игрок · Чёрные',
      botPrefix: 'Бот',
      friend: 'Друг',
      host: 'Хост',
      guest: 'Гость',
      onlineTag: 'Онлайн',
      localTag: 'Экран',
      thinking: 'думает...',
      noMoves: 'Сделайте первый ход',
      gameOver: 'Партия окончена',
      whiteWon: 'Победа белых',
      blackWon: 'Победа чёрных',
      draw: 'Ничья',
      reasonMate: 'Мат',
      reasonStalemate: 'Пат',
      reasonThreefold: 'Троекратное повторение',
      reasonInsufficient: 'Недостаточно фигур',
      reasonDraw50: 'Ничья по правилу 50 ходов',
      reasonTimeout: 'Время вышло',
      reasonResign: 'Сдача партии',
      reasonAgreedDraw: 'По согласию игроков',
      reasonDisconnect: 'Соперник отключился',
      copiedLink: 'Ссылка скопирована',
      copiedPgn: 'PGN скопирован',
      copyFailed: 'Не удалось скопировать',
      pgnLoaded: 'Позиция загружена',
      pgnInvalid: 'Не удалось распознать PGN или FEN',
      noMovesToReview: 'Сначала сделайте хотя бы один ход или загрузите PGN',
      analyzingPos: 'Анализ позиции…',
      analysisCancelled: 'Анализ отменён',
      analysisDone: 'Разбор завершён',
      hintUnavailable: 'Подсказка недоступна в онлайн-партии',
      hintLabel: 'Подсказка',
      notConnected: 'Не подключено',
      loadingPeer: 'Загрузка модуля P2P…',
      creatingRoom: 'Создание комнаты…',
      waitingFriend: 'Ожидание друга по ссылке…',
      connectingRoom: 'Подключение к комнате…',
      connected: 'Соперник подключён · партия началась',
      peerDisconnected: 'Соединение с соперником прервано',
      peerError: 'Ошибка подключения P2P',
      enterCode: 'Введите код комнаты',
      drawOfferSent: 'Предложение ничьей отправлено',
      drawDeclined: 'Соперник отклонил ничью',
      drawIncoming: 'Соперник предлагает ничью.',
      drawLocalConfirm: 'Зафиксировать ничью по согласию?',
      startPosHint: 'Выберите ход в списке или на графике, чтобы увидеть разбор.',
      colWhite: 'Белые',
      colBlack: 'Чёрные',
      colClass: 'Оценка',
      betterWas: 'Лучше было:',
      playedBest: 'Это лучший ход по версии Stockfish.',
      winLossText: 'Потеря вероятности победы:',
      noMistakes: 'Неточностей и ошибок не найдено!',
      opponentMoved: 'Ход соперника',
      moveNumPrefix: 'Ход',
      botLevels: {
        beginner: 'Новичок (~450)',
        casual: 'Любитель (~850)',
        club: 'Клубный (~1300)',
        advanced: 'Продвинутый (~1750)',
        master: 'Мастер (~2200)',
        maximum: 'Максимум (~3000)'
      },
      coachLines: {
        great: 'Отличная находка! Это заметно сильнейший ход в сложной позиции.',
        best: 'Блестяще — самый точный ход по версии движка.',
        excellent: 'Очень хорошо, почти не уступает первой линии.',
        good: 'Надёжный, спокойный ход — позиция остаётся под контролем.',
        inaccuracy: 'Нормальный ход, но можно было сыграть чуть точнее.',
        mistake: 'Тут вы немного отдали инициативу сопернику — давайте глянем альтернативу.',
        blunder: 'Неприятный зевок, позиция резко изменилась. Ничего страшного — разберём!'
      },
      tipPrefix: 'Совет:'
    },
    en: {
      pageTitle: 'Chess · Evenyou Studio',
      you: 'You',
      white: 'White',
      black: 'Black',
      playerWhite: 'Player · White',
      playerBlack: 'Player · Black',
      botPrefix: 'Bot',
      friend: 'Friend',
      host: 'Host',
      guest: 'Guest',
      onlineTag: 'Online',
      localTag: 'Local',
      thinking: 'thinking...',
      noMoves: 'Make the first move',
      gameOver: 'Game Over',
      whiteWon: 'White wins',
      blackWon: 'Black wins',
      draw: 'Draw',
      reasonMate: 'Checkmate',
      reasonStalemate: 'Stalemate',
      reasonThreefold: 'Threefold repetition',
      reasonInsufficient: 'Insufficient material',
      reasonDraw50: '50-move draw',
      reasonTimeout: 'Timeout',
      reasonResign: 'Resignation',
      reasonAgreedDraw: 'Mutual agreement',
      reasonDisconnect: 'Opponent disconnected',
      copiedLink: 'Link copied',
      copiedPgn: 'PGN copied',
      copyFailed: 'Copy failed',
      pgnLoaded: 'Position loaded',
      pgnInvalid: 'Could not parse PGN or FEN',
      noMovesToReview: 'Make at least one move or load a PGN first',
      analyzingPos: 'Analyzing position…',
      analysisCancelled: 'Analysis cancelled',
      analysisDone: 'Review complete',
      hintUnavailable: 'Hints are disabled during online games',
      hintLabel: 'Hint',
      notConnected: 'Not connected',
      loadingPeer: 'Loading P2P module…',
      creatingRoom: 'Creating room…',
      waitingFriend: 'Waiting for your friend to join…',
      connectingRoom: 'Connecting to room…',
      connected: 'Opponent connected · game started',
      peerDisconnected: 'Opponent disconnected',
      peerError: 'P2P connection error',
      enterCode: 'Enter a room code',
      drawOfferSent: 'Draw offer sent',
      drawDeclined: 'Opponent declined the draw',
      drawIncoming: 'Opponent offers a draw.',
      drawLocalConfirm: 'Accept a draw by mutual agreement?',
      startPosHint: 'Pick a move from the list or click the chart to inspect.',
      colWhite: 'White',
      colBlack: 'Black',
      colClass: 'Category',
      betterWas: 'Best was:',
      playedBest: 'This is Stockfish’s top choice.',
      winLossText: 'Win chance lost:',
      noMistakes: 'No inaccuracies or mistakes found!',
      opponentMoved: 'Opponent moved',
      moveNumPrefix: 'Move',
      botLevels: {
        beginner: 'Beginner (~450)',
        casual: 'Casual (~850)',
        club: 'Club (~1300)',
        advanced: 'Advanced (~1750)',
        master: 'Master (~2200)',
        maximum: 'Maximum (~3000)'
      },
      coachLines: {
        great: 'Awesome find! That is by far the strongest move in a tricky spot.',
        best: 'Spot on — the engine’s number one choice.',
        excellent: 'Very strong, almost identical to the top line.',
        good: 'A solid, calm move that keeps things under control.',
        inaccuracy: 'Playable, though a slightly sharper option was available.',
        mistake: 'This hands some initiative to your opponent — worth checking the alternative.',
        blunder: 'Tough break — this swings the position heavily. Let’s see how to improve it!'
      },
      tipPrefix: 'Tip:'
    }
  };

  /* ── Состояние приложения ── */
  const state = {
    lang: 'ru',
    mode: 'bot',              // 'bot' | 'local' | 'online' | 'analysis'
    activeTab: 'play',        // 'play' | 'review'
    orientation: 'w',         // 'w' | 'b'
    showEvalPref: true,
    boardTheme: 'slate',

    game: new Chess(),
    startFen: STARTING_FEN,
    fens: [STARTING_FEN],     // fens[0] = стартовая, fens[k] = после k-го полухода
    moves: [],                // verbose-объекты chess.js
    viewPly: 0,               // отображаемый полуход (0 .. moves.length)
    gameActive: true,
    gameResult: null,         // { winner: 'w'|'b'|'draw', reasonKey, dismissed }

    // Режим с ботом
    botLevel: 'club',
    botHumanColor: 'w',
    botCoachEnabled: false,
    botThinking: false,

    // Имена и Elo из импортированного PGN
    pgnPlayers: null,

    // Режим вдвоём
    localAutoFlip: true,

    // Режим онлайн P2P
    peer: null,
    conn: null,
    peerLoaded: false,
    onlineRole: null,         // 'host' | 'guest'
    onlineMyColor: 'w',
    onlineRoomCode: '',
    onlineConnected: false,
    onlineDrawIncoming: false,

    // Часы
    clockBaseSec: 300,
    clockIncSec: 0,
    timeLeft: { w: 300000, b: 300000 },
    clockInterval: null,
    lastTickMs: 0,

    // Выделение, drag-and-drop, стрелки
    selectedSq: null,
    legalTargets: [],
    pendingPromo: null,       // { from, to, color }
    userArrows: [],           // [{ from, to, color }]
    engineArrows: [],         // [{ from, to, color }]
    rightMarks: {},           // { e4: true }
    dragState: null,
    rightDragStart: null,

    // Движок и разбор
    lastEval: { cpWhite: 0, mateWhite: null, lines: [] },
    reviewData: null,
    reviewRunning: false,
    liveAnalysisToken: 0,
    toastTimer: null
  };

  function tr() {
    return I18N[state.lang] || I18N.ru;
  }

  function $(id) {
    return document.getElementById(id);
  }

  function isEvalAllowed() {
    if (state.mode === 'online' && state.onlineConnected && !state.gameResult) {
      return false;
    }
    return true;
  }

  function showToast(msg, ms) {
    const el = $('status-toast');
    if (!el) return;
    el.textContent = msg || '';
    if (state.toastTimer) clearTimeout(state.toastTimer);
    if (msg) {
      state.toastTimer = setTimeout(function () {
        if (el.textContent === msg) el.textContent = '';
      }, ms || 2600);
    }
  }

  /* ── Тема, язык, звук ── */
  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    const moon = $('theme-icon-moon');
    const sun = $('theme-icon-sun');
    if (moon && sun) {
      moon.style.display = theme === 'dark' ? 'none' : 'block';
      sun.style.display = theme === 'dark' ? 'block' : 'none';
    }
  }

  function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    try { localStorage.setItem('evenyou-theme', next); } catch (e) {}
    applyTheme(next);
  }

  function updateSoundUI() {
    const muted = window.ChessSound ? window.ChessSound.isMuted() : false;
    const onIcon = $('sound-icon-on');
    const offIcon = $('sound-icon-off');
    const barBtn = $('btn-sound-bar');
    if (onIcon && offIcon) {
      onIcon.style.display = muted ? 'none' : 'block';
      offIcon.style.display = muted ? 'block' : 'none';
    }
    if (barBtn) {
      barBtn.textContent = muted ? '🔇' : '🔊';
    }
  }

  function toggleSound() {
    if (window.ChessSound) {
      window.ChessSound.toggleMute();
      updateSoundUI();
    }
  }

  function setLang(lang) {
    state.lang = lang === 'en' ? 'en' : 'ru';
    try { localStorage.setItem('evenyou-lang', state.lang); } catch (e) {}
    document.documentElement.setAttribute('lang', state.lang);
    document.title = tr().pageTitle;

    const btnRu = $('btn-lang-ru');
    const btnEn = $('btn-lang-en');
    if (btnRu) btnRu.classList.toggle('active', state.lang === 'ru');
    if (btnEn) btnEn.classList.toggle('active', state.lang === 'en');

    document.querySelectorAll('[data-' + state.lang + ']').forEach(function (el) {
      if (el.tagName === 'OPTION') {
        el.textContent = el.getAttribute('data-' + state.lang);
      } else {
        el.textContent = el.getAttribute('data-' + state.lang);
      }
    });

    // Обновляем названия уровней бота
    const botSel = $('bot-level');
    if (botSel) {
      Array.prototype.forEach.call(botSel.options, function (opt) {
        if (tr().botLevels[opt.value]) opt.textContent = tr().botLevels[opt.value];
      });
    }

    renderAll();
  }

  /* ── Утилиты доски и позиции ── */
  function squareToCoords(sq, orientation) {
    const fileIdx = FILES.indexOf(sq[0]);
    const rankNum = Number(sq[1]);
    if (orientation === 'w') {
      return { col: fileIdx, row: 8 - rankNum };
    }
    return { col: 7 - fileIdx, row: rankNum - 1 };
  }

  function coordsToSquare(col, row, orientation) {
    if (col < 0 || col > 7 || row < 0 || row > 7) return null;
    if (orientation === 'w') {
      return FILES[col] + (8 - row);
    }
    return FILES[7 - col] + (row + 1);
  }

  function getViewChess() {
    const fen = state.fens[state.viewPly] || state.startFen;
    return new Chess(fen);
  }

  function getCapturedAndMaterial(g) {
    const counts = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
    const startCounts = { p: 8, n: 2, b: 2, r: 2, q: 1 };
    const board = g.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece && piece.type !== 'k') {
          counts[piece.color][piece.type]++;
        }
      }
    }
    const whiteMat = counts.w.p + counts.w.n * 3 + counts.w.b * 3 + counts.w.r * 5 + counts.w.q * 9;
    const blackMat = counts.b.p + counts.b.n * 3 + counts.b.b * 3 + counts.b.r * 5 + counts.b.q * 9;

    const capturedByWhite = [];
    const capturedByBlack = [];
    CAPTURE_ORDER.forEach(function (pt) {
      const lostBlack = Math.max(0, startCounts[pt] - counts.b[pt]);
      for (let i = 0; i < lostBlack; i++) capturedByWhite.push('b' + pt.toUpperCase());
      const lostWhite = Math.max(0, startCounts[pt] - counts.w[pt]);
      for (let i = 0; i < lostWhite; i++) capturedByBlack.push('w' + pt.toUpperCase());
    });

    return {
      capturedByWhite: capturedByWhite,
      capturedByBlack: capturedByBlack,
      advWhite: whiteMat - blackMat
    };
  }

  function findKingSquare(g, color) {
    const board = g.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type === 'k' && p.color === color) {
          return FILES[c] + (8 - r);
        }
      }
    }
    return null;
  }

  function parseTimeControl(val) {
    const parts = String(val || '0|0').split('|');
    return {
      baseSec: Math.max(0, Number(parts[0]) || 0),
      incSec: Math.max(0, Number(parts[1]) || 0)
    };
  }

  function formatClock(ms) {
    if (state.clockBaseSec <= 0) return '∞';
    const clamped = Math.max(0, ms);
    const totalSec = Math.ceil(clamped / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    if (clamped < 10000 && clamped > 0) {
      const tenths = Math.floor((clamped % 1000) / 100);
      return mins + ':' + (secs < 10 ? '0' : '') + secs + '.' + tenths;
    }
    return (mins < 10 ? '0' : '') + mins + ':' + (secs < 10 ? '0' : '') + secs;
  }

  /* ── Часы ── */
  function stopClock() {
    if (state.clockInterval) {
      clearInterval(state.clockInterval);
      state.clockInterval = null;
    }
  }

  function startClock() {
    stopClock();
    if (state.clockBaseSec <= 0 || state.mode === 'analysis' || !state.gameActive || state.gameResult) {
      renderClocks();
      return;
    }
    if (state.moves.length === 0) {
      renderClocks();
      return;
    }
    state.lastTickMs = Date.now();
    state.clockInterval = setInterval(function () {
      if (!state.gameActive || state.gameResult || state.clockBaseSec <= 0) {
        stopClock();
        return;
      }
      const now = Date.now();
      const dt = now - state.lastTickMs;
      state.lastTickMs = now;
      const turn = state.game.turn();
      state.timeLeft[turn] = Math.max(0, state.timeLeft[turn] - dt);
      if (state.timeLeft[turn] <= 0) {
        const winner = turn === 'w' ? 'b' : 'w';
        finishGame(winner, 'reasonTimeout', false);
        if (state.mode === 'online' && state.onlineConnected) {
          sendPeer({ type: 'timeout', loser: turn });
        }
      }
      renderClocks();
    }, 100);
  }

  function resetClocks(baseSec, incSec) {
    stopClock();
    state.clockBaseSec = baseSec;
    state.clockIncSec = incSec;
    state.timeLeft = { w: baseSec * 1000, b: baseSec * 1000 };
    renderClocks();
  }

  /* ── Сброс / новая партия ── */
  function resetBoardToFen(fen, clearReview) {
    stopClock();
    if (window.EvenChessEngine) {
      window.EvenChessEngine.stopActiveSearch();
      if (clearReview) window.EvenChessEngine.cancelAnalysis();
    }
    state.game = new Chess(fen || STARTING_FEN);
    state.startFen = state.game.fen();
    state.fens = [state.startFen];
    state.moves = [];
    state.viewPly = 0;
    state.gameActive = true;
    state.gameResult = null;
    state.botThinking = false;
    state.selectedSq = null;
    state.legalTargets = [];
    state.pendingPromo = null;
    state.userArrows = [];
    state.engineArrows = [];
    state.rightMarks = {};
    state.onlineDrawIncoming = false;
    state.lastEval = { cpWhite: 0, mateWhite: null, lines: [] };
    if (clearReview) {
      state.reviewData = null;
      state.reviewRunning = false;
      state.pgnPlayers = null;
    }
    updateLiveCoachBanner(null);
    hideDrawBanner();
    hidePromotionOverlay();
    hideGameOverOverlay();
  }

  function startBotGame() {
    state.mode = 'bot';
    state.botLevel = $('bot-level').value;
    state.botCoachEnabled = Boolean($('bot-coach-enabled') && $('bot-coach-enabled').checked);
    const picked = $('bot-color').value;
    state.botHumanColor = picked === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : picked;
    state.orientation = state.botHumanColor;
    const tc = parseTimeControl($('bot-time').value);
    resetBoardToFen(STARTING_FEN, true);
    resetClocks(tc.baseSec, tc.incSec);
    if (state.botCoachEnabled) {
      updateLiveCoachBanner({
        sym: '🎓',
        color: '#0071e3',
        title: state.lang === 'ru' ? 'Тренер готов' : 'Coach ready',
        text: state.lang === 'ru' ? 'Сделайте ход, и я прокомментирую его.' : 'Make a move and I’ll comment on it.'
      });
    }
    setActiveTab('play');
    renderAll();
    if (state.botHumanColor === 'b') {
      maybeTriggerBotMove();
    }
  }

  function startLocalGame() {
    state.mode = 'local';
    state.localAutoFlip = $('local-autoflip').checked;
    state.orientation = 'w';
    const tc = parseTimeControl($('local-time').value);
    resetBoardToFen(STARTING_FEN, true);
    resetClocks(tc.baseSec, tc.incSec);
    setActiveTab('play');
    renderAll();
  }

  function resetAnalysisBoard() {
    state.mode = 'analysis';
    state.orientation = 'w';
    resetBoardToFen(STARTING_FEN, true);
    resetClocks(0, 0);
    renderAll();
    scheduleLiveEval();
  }

  function loadPgnOrFen() {
    const raw = ($('pgn-import-input').value || '').trim();
    if (!raw) {
      showToast(tr().pgnInvalid);
      return;
    }

    // Пробуем сначала как FEN
    const fenCheck = new Chess();
    if (fenCheck.load(raw)) {
      state.mode = 'analysis';
      resetBoardToFen(fenCheck.fen(), true);
      resetClocks(0, 0);
      showToast(tr().pgnLoaded);
      renderAll();
      scheduleLiveEval();
      return;
    }

    // Затем как PGN
    const pgnGame = new Chess();
    if (pgnGame.load_pgn(raw, { sloppy: true })) {
      const history = pgnGame.history({ verbose: true });
      const header = pgnGame.header();
      const startFen = header && header.FEN ? header.FEN : STARTING_FEN;
      const replay = new Chess(startFen);

      stopClock();
      if (window.EvenChessEngine) window.EvenChessEngine.cancelAnalysis();

      state.mode = 'analysis';
      state.pgnPlayers = {
        w: {
          name: (header && header.White && header.White !== '?') ? header.White : '',
          elo: (header && header.WhiteElo && header.WhiteElo !== '?') ? header.WhiteElo : ''
        },
        b: {
          name: (header && header.Black && header.Black !== '?') ? header.Black : '',
          elo: (header && header.BlackElo && header.BlackElo !== '?') ? header.BlackElo : ''
        }
      };
      state.game = new Chess(startFen);
      state.startFen = state.game.fen();
      state.fens = [state.startFen];
      state.moves = [];
      for (let i = 0; i < history.length; i++) {
        const mv = state.game.move({
          from: history[i].from,
          to: history[i].to,
          promotion: history[i].promotion || undefined
        });
        if (!mv) break;
        state.moves.push(mv);
        state.fens.push(state.game.fen());
      }
      state.viewPly = state.moves.length;
      state.gameActive = !state.game.game_over();
      state.gameResult = null;
      state.reviewData = null;
      state.reviewRunning = false;
      state.selectedSq = null;
      state.legalTargets = [];
      state.userArrows = [];
      state.engineArrows = [];
      state.rightMarks = {};
      resetClocks(0, 0);
      hideGameOverOverlay();
      showToast(tr().pgnLoaded);
      renderAll();
      scheduleLiveEval();
      return;
    }

    showToast(tr().pgnInvalid);
  }

  /* ── Проверка, может ли человек сейчас сделать ход ── */
  function canHumanMoveNow() {
    if (state.gameResult || state.pendingPromo) return false;
    if (state.mode === 'analysis') return true;
    if (state.viewPly !== state.moves.length) return false;
    if (!state.gameActive) return false;
    if (state.mode === 'bot') {
      return !state.botThinking && state.game.turn() === state.botHumanColor;
    }
    if (state.mode === 'local') {
      return true;
    }
    if (state.mode === 'online') {
      return state.onlineConnected && state.game.turn() === state.onlineMyColor;
    }
    return false;
  }

  /* ── Выполнение хода ── */
  function commitMove(from, to, promotion, fromRemote) {
    // В режиме анализа разрешаем ветвиться от текущей просматриваемой позиции
    if (state.mode === 'analysis' && state.viewPly < state.moves.length) {
      state.fens = state.fens.slice(0, state.viewPly + 1);
      state.moves = state.moves.slice(0, state.viewPly);
      state.game = new Chess(state.fens[state.viewPly]);
      state.reviewData = null;
    }

    const fenBefore = state.fens[state.fens.length - 1];
    const mv = state.game.move({ from: from, to: to, promotion: promotion || undefined });
    if (!mv) return null;

    const mover = mv.color;
    // Добавляем инкремент часов
    if (state.clockBaseSec > 0 && state.clockIncSec > 0 && state.mode !== 'analysis' && !fromRemote) {
      state.timeLeft[mover] += state.clockIncSec * 1000;
    } else if (state.clockBaseSec > 0 && state.clockIncSec > 0 && fromRemote) {
      // Для удалённого хода тоже учитываем инкремент, если не пришло явное время
    }

    state.moves.push(mv);
    state.fens.push(state.game.fen());
    state.viewPly = state.moves.length;
    state.selectedSq = null;
    state.legalTargets = [];
    state.userArrows = [];
    state.engineArrows = [];
    state.rightMarks = {};

    // Звук
    if (window.ChessSound) {
      if (state.game.in_checkmate() || state.game.in_draw()) {
        window.ChessSound.play('gameEnd');
      } else if (state.game.in_check()) {
        window.ChessSound.play('check');
      } else if (mv.promotion) {
        window.ChessSound.play('promote');
      } else if (mv.flags.indexOf('k') !== -1 || mv.flags.indexOf('q') !== -1) {
        window.ChessSound.play('castle');
      } else if (mv.captured) {
        window.ChessSound.play('capture');
      } else {
        window.ChessSound.play('move');
      }
    }

    // Проверка конца партии
    checkNaturalGameOver();

    // Автоповорот в режиме вдвоём
    if (state.mode === 'local' && state.localAutoFlip && !state.gameResult) {
      state.orientation = state.game.turn();
    }

    // Отправляем ход другу в онлайне
    if (state.mode === 'online' && state.onlineConnected && !fromRemote) {
      sendPeer({
        type: 'move',
        from: from,
        to: to,
        promotion: mv.promotion || null,
        timeLeft: { w: Math.round(state.timeLeft.w), b: Math.round(state.timeLeft.b) }
      });
    }

    // Запуск часов после первого хода
    if (state.clockBaseSec > 0 && !state.gameResult && state.mode !== 'analysis') {
      startClock();
    }

    renderAll();

    // Ответ бота, комментарий тренера или живой анализ
    if (state.mode === 'bot' && state.botCoachEnabled && mover === state.botHumanColor && !state.gameResult) {
      runLiveCoachComment(fenBefore, state.game.fen(), mv);
    }
    if (state.mode === 'bot' && !state.gameResult) {
      maybeTriggerBotMove();
    } else if (state.mode === 'analysis') {
      scheduleLiveEval();
    }

    return mv;
  }

  function tryMoveOrPromote(from, to) {
    const g = state.mode === 'analysis' ? getViewChess() : state.game;
    const moves = g.moves({ square: from, verbose: true });
    const matching = moves.filter(function (m) { return m.to === to; });
    if (matching.length === 0) return false;
    const needsPromo = matching.some(function (m) { return Boolean(m.promotion); });
    if (needsPromo) {
      state.pendingPromo = { from: from, to: to, color: g.turn() };
      showPromotionOverlay(g.turn());
      return true;
    }
    commitMove(from, to, null, false);
    return true;
  }

  function showPromotionOverlay(color) {
    const overlay = $('promotion-overlay');
    const choices = $('promotion-choices');
    if (!overlay || !choices) return;
    choices.innerHTML = '';
    ['q', 'r', 'b', 'n'].forEach(function (pt) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'promotion-btn';
      btn.innerHTML = window.CHESS_PIECES_SVG[color + pt.toUpperCase()];
      btn.onclick = function () {
        const pending = state.pendingPromo;
        hidePromotionOverlay();
        if (pending) {
          commitMove(pending.from, pending.to, pt, false);
        }
      };
      choices.appendChild(btn);
    });
    overlay.classList.add('active');
  }

  function hidePromotionOverlay() {
    state.pendingPromo = null;
    const overlay = $('promotion-overlay');
    if (overlay) overlay.classList.remove('active');
  }

  function checkNaturalGameOver() {
    if (state.game.in_checkmate()) {
      const winner = state.game.turn() === 'w' ? 'b' : 'w';
      finishGame(winner, 'reasonMate', false);
      return true;
    }
    if (state.game.in_stalemate()) {
      finishGame('draw', 'reasonStalemate', false);
      return true;
    }
    if (state.game.in_threefold_repetition()) {
      finishGame('draw', 'reasonThreefold', false);
      return true;
    }
    if (state.game.insufficient_material()) {
      finishGame('draw', 'reasonInsufficient', false);
      return true;
    }
    if (state.game.in_draw()) {
      finishGame('draw', 'reasonDraw50', false);
      return true;
    }
    return false;
  }

  function finishGame(winner, reasonKey, silent) {
    stopClock();
    state.gameActive = false;
    state.botThinking = false;
    state.gameResult = { winner: winner, reasonKey: reasonKey, dismissed: false };
    hideDrawBanner();
    if (!silent && window.ChessSound) {
      window.ChessSound.play('gameEnd');
    }
    renderGameOverOverlay();
    renderBoard();
    renderEvalBar();
    renderPlayers();
    renderActions();
  }

  function renderGameOverOverlay() {
    // Плашка окончания партии отключена: результат показывается бейджами на углах королей.
    const overlay = $('game-over-overlay');
    if (overlay) overlay.classList.remove('active');
  }

  function hideGameOverOverlay() {
    const overlay = $('game-over-overlay');
    if (overlay) overlay.classList.remove('active');
  }

  /* ── Ход бота и живая оценка Stockfish ── */
  function maybeTriggerBotMove() {
    if (state.mode !== 'bot' || state.gameResult || !state.gameActive) return;
    if (state.game.turn() === state.botHumanColor) return;
    if (!window.EvenChessEngine) return;

    const targetFen = state.game.fen();
    state.botThinking = true;
    renderPlayers();

    window.EvenChessEngine.getBotMove(targetFen, state.botLevel).then(function (bestUci) {
      state.botThinking = false;
      if (state.mode !== 'bot' || state.gameResult || state.game.fen() !== targetFen) {
        renderPlayers();
        return;
      }
      if (!bestUci || bestUci.length < 4) {
        renderPlayers();
        return;
      }
      const delay = state.botLevel === 'beginner' ? 320 : 180;
      setTimeout(function () {
        if (state.mode !== 'bot' || state.gameResult || state.game.fen() !== targetFen) return;
        commitMove(bestUci.slice(0, 2), bestUci.slice(2, 4), bestUci[4] || null, false);
        scheduleLiveEval();
      }, delay);
    }).catch(function () {
      state.botThinking = false;
      renderPlayers();
    });
  }

  function updateLiveCoachBanner(info) {
    const banner = $('live-coach-banner');
    if (!banner) return;
    if (!info || state.mode !== 'bot' || !state.botCoachEnabled) {
      banner.classList.remove('active');
      return;
    }
    const badgeEl = $('live-coach-badge');
    const titleEl = $('live-coach-title');
    const textEl = $('live-coach-text');
    if (badgeEl) {
      badgeEl.textContent = info.sym || '🎓';
      badgeEl.style.background = info.color || '#0071e3';
    }
    if (titleEl) titleEl.textContent = info.title || '';
    if (textEl) textEl.textContent = info.text || '';
    banner.classList.add('active');
  }

  function runLiveCoachComment(fenBefore, fenAfter, mv) {
    if (!window.EvenChessEngine) return;
    const isRu = state.lang === 'ru';
    const playedUci = mv.from + mv.to + (mv.promotion || '');
    const moverColor = mv.color;

    updateLiveCoachBanner({
      sym: '…',
      color: '#6b7280',
      title: isRu ? 'Тренер оценивает ход…' : 'Coach is checking your move…',
      text: mv.san
    });

    Promise.all([
      window.EvenChessEngine.analyzePosition(fenBefore, 1, 9, 180),
      window.EvenChessEngine.analyzePosition(fenAfter, 1, 9, 180)
    ]).then(function (results) {
      if (state.mode !== 'bot' || !state.botCoachEnabled) return;
      const before = results[0];
      const after = results[1];
      if (!before || !after || before.cancelled || after.cancelled) return;

      const winBeforeW = window.EvenChessEngine.evalBarPercentWhite(before.cpWhite, before.mateWhite);
      const winAfterW = window.EvenChessEngine.evalBarPercentWhite(after.cpWhite, after.mateWhite);
      const winBefore = moverColor === 'w' ? winBeforeW : 100 - winBeforeW;
      const winAfter = moverColor === 'w' ? winAfterW : 100 - winAfterW;
      const loss = Math.max(0, winBefore - winAfter);

      const bestUci = (before.lines && before.lines[0] && before.lines[0].pv && before.lines[0].pv[0]) || '';
      const bestSanList = bestUci ? window.EvenChessEngine.pvToSan(fenBefore, [bestUci], 1) : [];
      const bestSan = bestSanList[0] || '';

      let cls = 'good';
      if (bestUci && bestUci === playedUci) cls = 'best';
      else if (loss <= 2.5) cls = 'excellent';
      else if (loss <= 6) cls = 'good';
      else if (loss <= 13) cls = 'inaccuracy';
      else if (loss <= 24) cls = 'mistake';
      else cls = 'blunder';

      const meta = window.EvenChessEngine.MOVE_CLASSES[cls];
      let text = tr().coachLines[cls] || '';
      if ((cls === 'inaccuracy' || cls === 'mistake' || cls === 'blunder') && bestSan && bestUci !== playedUci) {
        text += ' ' + tr().betterWas + ' ' + bestSan;
        state.engineArrows = [{
          from: bestUci.slice(0, 2),
          to: bestUci.slice(2, 4),
          color: 'rgba(22, 163, 74, 0.85)'
        }];
        renderArrows();
      }
      updateLiveCoachBanner({
        sym: meta ? meta.symbol : '•',
        color: meta ? meta.color : '#0071e3',
        title: mv.san + ' · ' + (meta ? meta.label[state.lang] : ''),
        text: text
      });
    }).catch(function () {});
  }

  function scheduleLiveEval() {
    if (state.reviewRunning || !window.EvenChessEngine) return;
    if (!isEvalAllowed()) return;
    if (state.mode === 'bot' && state.botThinking) return;

    const myToken = ++state.liveAnalysisToken;
    const fen = state.fens[state.viewPly];
    if (!fen) return;

    // Если уже есть готовый разбор партии — показываем точную оценку из него
    if (state.reviewData && state.reviewData.positions && state.reviewData.positions[state.viewPly]) {
      const p = state.reviewData.positions[state.viewPly];
      state.lastEval = { cpWhite: p.cpWhite, mateWhite: p.mateWhite, lines: p.lines || [] };
      renderEvalBar();
      renderLiveLines(fen, state.lastEval.lines);
      return;
    }

    const multiPv = state.mode === 'analysis' ? 2 : 1;
    const depth = state.mode === 'analysis' ? 12 : 9;
    window.EvenChessEngine.analyzePosition(fen, multiPv, depth, 260, function (partial) {
      if (myToken !== state.liveAnalysisToken || state.reviewRunning) return;
      state.lastEval = partial;
      renderEvalBar();
      if (state.mode === 'analysis') renderLiveLines(fen, partial.lines);
    }).then(function (finalRes) {
      if (myToken !== state.liveAnalysisToken || !finalRes || finalRes.cancelled || state.reviewRunning) return;
      state.lastEval = finalRes;
      renderEvalBar();
      if (state.mode === 'analysis') renderLiveLines(fen, finalRes.lines);
    }).catch(function () {});
  }

  function renderLiveLines(fen, lines) {
    const box = $('live-lines-box');
    const content = $('live-lines-content');
    if (!box || !content) return;
    if (state.mode !== 'analysis' || !lines || lines.length === 0) {
      box.classList.remove('active');
      return;
    }
    box.classList.add('active');
    content.innerHTML = '';
    lines.slice(0, 2).forEach(function (ln) {
      const row = document.createElement('div');
      row.className = 'live-line-row';
      const ev = document.createElement('span');
      ev.className = 'live-line-eval';
      ev.textContent = window.EvenChessEngine.formatEval(ln.cpWhite, ln.mateWhite);
      const pv = document.createElement('span');
      pv.className = 'live-line-pv';
      pv.textContent = window.EvenChessEngine.pvToSan(fen, ln.pv, 6).join(' ');
      row.appendChild(ev);
      row.appendChild(pv);
      content.appendChild(row);
    });
  }

  /* ── Разбор партии (Game Review) ── */
  function startGameReview() {
    if (!window.EvenChessEngine) return;
    if (state.moves.length === 0) {
      showToast(tr().noMovesToReview);
      return;
    }
    if (state.mode === 'online' && state.onlineConnected && !state.gameResult) {
      showToast(tr().hintUnavailable);
      return;
    }

    setActiveTab('review');
    state.reviewRunning = true;
    state.liveAnalysisToken++;

    const progCard = $('review-progress-card');
    const emptyCard = $('review-empty-card');
    const resDiv = $('review-results');
    const progFill = $('review-progress-fill');
    const progCount = $('review-progress-count');
    const progLabel = $('review-progress-label');

    emptyCard.style.display = 'none';
    resDiv.style.display = 'none';
    progCard.classList.add('active');
    progLabel.textContent = tr().analyzingPos;
    progFill.style.width = '0%';
    progCount.textContent = '0 / ' + state.fens.length;

    const fensSnap = state.fens.slice();
    const movesSnap = state.moves.slice();

    window.EvenChessEngine.analyzeGame(fensSnap, movesSnap, function (done, total) {
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      progFill.style.width = pct + '%';
      progCount.textContent = done + ' / ' + total;
    }).then(function (review) {
      state.reviewRunning = false;
      progCard.classList.remove('active');
      if (!review || review.cancelled) {
        showToast(tr().analysisCancelled);
        if (!state.reviewData) emptyCard.style.display = 'flex';
        else resDiv.style.display = 'flex';
        return;
      }
      state.reviewData = review;
      state.gameResult && (state.gameResult.dismissed = true);
      hideGameOverOverlay();
      showToast(tr().analysisDone);
      if (state.viewPly === 0 && state.moves.length > 0) {
        state.viewPly = 1;
      }
      renderAll();
      renderReviewPanel();
      updateArrowForReviewedMove();
    }).catch(function () {
      state.reviewRunning = false;
      progCard.classList.remove('active');
      emptyCard.style.display = 'flex';
    });
  }

  function cancelGameReview() {
    if (window.EvenChessEngine) window.EvenChessEngine.cancelAnalysis();
    state.reviewRunning = false;
    $('review-progress-card').classList.remove('active');
    if (state.reviewData) {
      $('review-results').style.display = 'flex';
    } else {
      $('review-empty-card').style.display = 'flex';
    }
  }

  function updateArrowForReviewedMove() {
    state.engineArrows = [];
    if (!state.reviewData || state.viewPly <= 0) return;
    const mvRev = state.reviewData.moves[state.viewPly - 1];
    if (mvRev && mvRev.bestUci && mvRev.bestUci !== mvRev.playedUci) {
      if (mvRev.classification === 'inaccuracy' || mvRev.classification === 'mistake' || mvRev.classification === 'blunder') {
        state.engineArrows.push({
          from: mvRev.bestUci.slice(0, 2),
          to: mvRev.bestUci.slice(2, 4),
          color: 'rgba(22, 163, 74, 0.85)'
        });
      }
    }
    renderArrows();
  }

  function renderReviewPanel() {
    const emptyCard = $('review-empty-card');
    const resDiv = $('review-results');
    if (state.reviewRunning) return;
    if (!state.reviewData) {
      emptyCard.style.display = 'flex';
      resDiv.style.display = 'none';
      return;
    }
    emptyCard.style.display = 'none';
    resDiv.style.display = 'flex';

    const rev = state.reviewData;
    $('review-acc-white').textContent = rev.whiteAccuracy.toFixed(1) + '%';
    $('review-acc-black').textContent = rev.blackAccuracy.toFixed(1) + '%';

    renderTipsCard(rev);
    renderEvalChart(rev);
    renderReviewMovesStrip(rev);
    renderCoachCard(rev);
    renderBreakdownTable(rev);
  }

  function renderReviewMovesStrip(rev) {
    const strip = $('review-moves-strip');
    const counter = $('review-ply-counter');
    const moves = rev.moves || [];
    if (counter) {
      counter.textContent = state.viewPly + ' / ' + moves.length;
    }
    if (!strip) return;

    const frag = document.createDocumentFragment();
    moves.forEach(function (mv, idx) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'review-move-chip' + (state.viewPly === idx + 1 ? ' active' : '');
      const numText = mv.moveNumber + (mv.color === 'w' ? '.' : '…');
      btn.innerHTML =
        '<span class="chip-dot" style="background:' + mv.classColor + '"></span>' +
        '<span>' + numText + ' ' + mv.san + '</span>';
      btn.onclick = function () { goToPly(idx + 1); };
      frag.appendChild(btn);
    });

    strip.innerHTML = '';
    strip.appendChild(frag);
    const activeChip = strip.querySelector('.review-move-chip.active');
    if (activeChip && typeof activeChip.scrollIntoView === 'function') {
      activeChip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }

    const firstBtn = $('btn-rev-first');
    const prevBtn = $('btn-rev-prev');
    const nextBtn = $('btn-rev-next');
    const lastBtn = $('btn-rev-last');
    if (firstBtn) firstBtn.disabled = state.viewPly <= 0;
    if (prevBtn) prevBtn.disabled = state.viewPly <= 0;
    if (nextBtn) nextBtn.disabled = state.viewPly >= moves.length;
    if (lastBtn) lastBtn.disabled = state.viewPly >= moves.length;
  }

  function buildGameTips(rev) {
    const isRu = state.lang === 'ru';
    const wAcc = rev.whiteAccuracy;
    const bAcc = rev.blackAccuracy;
    const totalBlunders = rev.whiteCounts.blunder + rev.blackCounts.blunder;
    const totalMistakes = rev.whiteCounts.mistake + rev.blackCounts.mistake;
    const totalInacc = rev.whiteCounts.inaccuracy + rev.blackCounts.inaccuracy;
    const totalGreat = rev.whiteCounts.great + rev.blackCounts.great;

    // Определяем сторону пользователя (если игра с ботом или онлайн)
    const userSide = state.mode === 'bot'
      ? state.botHumanColor
      : (state.mode === 'online' ? state.onlineMyColor : null);
    const focusAcc = userSide === 'w' ? wAcc : (userSide === 'b' ? bAcc : Math.max(wAcc, bAcc));
    const focusCounts = userSide === 'w' ? rev.whiteCounts : (userSide === 'b' ? rev.blackCounts : {
      great: totalGreat,
      blunder: totalBlunders,
      mistake: totalMistakes,
      inaccuracy: totalInacc
    });

    let summary = '';
    if (focusAcc >= 85) {
      summary = isRu
        ? 'Отличная партия! Ходы были очень точными и продуманными.'
        : 'Great game! Your moves were remarkably accurate and composed.';
    } else if (focusAcc >= 70) {
      summary = isRu
        ? 'Хорошая игра с крепкой основой. Есть пара моментов, которые помогут стать ещё сильнее.'
        : 'Solid game with a good foundation. A couple of moments are worth a closer look.';
    } else {
      summary = isRu
        ? 'Боевая партия! Ошибки — лучший способ вырасти. Посмотрите ключевые повороты ниже.'
        : 'Fighting game! Reviewing the turning points below is the fastest way to level up.';
    }

    const tips = [];
    if (focusCounts.great > 0) {
      tips.push(isRu
        ? 'Вы нашли ' + focusCounts.great + ' сильных ход(а) — так держать!'
        : 'You spotted ' + focusCounts.great + ' great move(s) — keep trusting your calculation!');
    }
    if (focusCounts.blunder > 0) {
      tips.push(isRu
        ? 'Перед каждым ходом делайте короткую проверку «шахи — взятия — нападения», чтобы избежать зевков (' + focusCounts.blunder + ').'
        : 'Before moving, run a quick “checks, captures, threats” scan to cut down on blunders (' + focusCounts.blunder + ').');
    } else if (focusCounts.mistake > 0) {
      tips.push(isRu
        ? 'Зевков не было — отличный плюс! Разберите ' + focusCounts.mistake + ' ошиб., нажав «Следующая ошибка →».'
        : 'Zero blunders — nice! Step through your ' + focusCounts.mistake + ' mistake(s) with “Next mistake →”.');
    }

    const openingErrors = rev.moves.filter(function (m) {
      const sideOk = !userSide || m.color === userSide;
      return sideOk && m.moveNumber <= 10 && (m.classification === 'mistake' || m.classification === 'blunder');
    }).length;
    if (openingErrors > 0) {
      tips.push(isRu
        ? 'В дебюте (ходы 1–10) старайтесь быстрее выводить коней и слонов, бороться за центр и делать рокировку.'
        : 'In the opening (moves 1–10), prioritize developing knights and bishops, fighting for the center, and castling early.');
    }

    const hadMateSwing = rev.moves.some(function (m) {
      const sideOk = !userSide || m.color === userSide;
      return sideOk && (m.classification === 'blunder' || m.classification === 'mistake') &&
        (String(m.evalAfterText).indexOf('M') !== -1 || String(m.evalBeforeText).indexOf('M') !== -1);
    });
    if (hadMateSwing) {
      tips.push(isRu
        ? 'В партии встретились матовые угрозы — уделяйте особое внимание безопасности короля.'
        : 'There were mating threats in this game — keep an extra eye on king safety.');
    }

    if (tips.length === 0) {
      tips.push(isRu
        ? 'Почти безошибочная игра! Попробуйте сыграть против более сильного уровня Stockfish.'
        : 'Nearly flawless play! Try stepping up to a stronger Stockfish level next.');
    }

    return { summary: summary, tips: tips.slice(0, 3) };
  }

  function renderTipsCard(rev) {
    const summaryEl = $('review-tips-summary');
    const listEl = $('review-tips-list');
    if (!summaryEl || !listEl) return;
    const data = buildGameTips(rev);
    summaryEl.textContent = data.summary;
    listEl.innerHTML = data.tips.map(function (item) {
      return '<li>' + item + '</li>';
    }).join('');
  }

  function buildMoveTip(mv) {
    const isRu = state.lang === 'ru';
    const san = mv.san || '';
    const bestSan = mv.bestSan || '';
    const evalAfter = String(mv.evalAfterText || '');
    const evalBefore = String(mv.evalBeforeText || '');

    if (san.indexOf('#') !== -1) {
      return isRu
        ? 'Мат! Красивое завершение партии.'
        : 'Checkmate! A clean finish to the game.';
    }
    if (mv.classification === 'blunder' || mv.classification === 'mistake') {
      if (evalAfter.indexOf('M') !== -1 && evalBefore.indexOf('M') === -1) {
        return isRu
          ? 'Этот ход открыл дорогу к матовой атаке. Защитите короля' + (bestSan ? ' — например, через ' + bestSan : '') + '.'
          : 'This allowed a mating attack. Prioritize king safety' + (bestSan ? ' — e.g. ' + bestSan : '') + '.';
      }
      if (mv.moveNumber <= 8 && (san[0] === 'Q' || san[0] === 'K')) {
        return isRu
          ? 'В начале партии ранняя активность ферзя или короля часто опасна — лучше развивать лёгкие фигуры' + (bestSan ? ' (' + bestSan + ')' : '') + '.'
          : 'Moving the queen or king early can be risky — developing minor pieces first' + (bestSan ? ' (' + bestSan + ')' : '') + ' is safer.';
      }
      if (bestSan && mv.bestUci !== mv.playedUci) {
        return isRu
          ? 'Проверьте зелёную стрелку: ход ' + bestSan + ' лучше защищает позицию и сохраняет инициативу.'
          : 'Follow the green arrow: ' + bestSan + ' keeps your pieces safer and holds the initiative.';
      }
    }
    if (mv.classification === 'inaccuracy' && bestSan && mv.bestUci !== mv.playedUci) {
      return isRu
        ? 'Позиция остаётся играбельной, но ' + bestSan + ' давал более активную игру.'
        : 'Still playable, though ' + bestSan + ' would give you more active play.';
    }
    if (mv.classification === 'great') {
      return isRu
        ? 'Именно такие точные решения выигрывают партии!'
        : 'Finding critical moves like this wins games!';
    }
    return '';
  }

  function renderEvalChart(rev) {
    const svg = $('review-chart-svg');
    if (!svg) return;
    const curve = rev.evalCurve || [];
    const n = curve.length;
    if (n < 2) {
      svg.innerHTML = '';
      return;
    }

    const W = 400;
    const H = 100;
    const xOf = function (i) { return (i / (n - 1)) * W; };
    const yOf = function (wp) { return H - (Math.max(0, Math.min(100, wp)) / 100) * H; };

    let linePts = [];
    for (let i = 0; i < n; i++) {
      linePts.push(xOf(i).toFixed(1) + ',' + yOf(curve[i].winPctWhite).toFixed(1));
    }

    const whitePoly = '0,' + H + ' ' + linePts.join(' ') + ' ' + W + ',' + H;
    const curX = xOf(Math.min(state.viewPly, n - 1)).toFixed(1);

    let markers = '';
    for (let k = 0; k < rev.moves.length; k++) {
      const m = rev.moves[k];
      if (m.classification === 'blunder' || m.classification === 'mistake' || m.classification === 'great') {
        const pt = curve[k + 1];
        if (!pt) continue;
        markers += '<circle cx="' + xOf(k + 1).toFixed(1) + '" cy="' + yOf(pt.winPctWhite).toFixed(1) + '" r="3.4" fill="' + m.classColor + '" stroke="#ffffff" stroke-width="0.9"/>';
      }
    }

    svg.innerHTML =
      '<rect x="0" y="0" width="400" height="100" fill="#23252d" rx="6"/>' +
      '<polygon points="' + whitePoly + '" fill="#f4f4f6" opacity="0.92"/>' +
      '<line x1="0" y1="50" x2="400" y2="50" stroke="rgba(128,128,140,0.55)" stroke-dasharray="4 3" stroke-width="1"/>' +
      '<polyline points="' + linePts.join(' ') + '" fill="none" stroke="#0071e3" stroke-width="2" stroke-linejoin="round"/>' +
      '<line x1="' + curX + '" y1="0" x2="' + curX + '" y2="100" stroke="#f59e0b" stroke-width="2"/>' +
      markers;

    svg.onclick = function (e) {
      const rect = svg.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const idx = Math.round(frac * (n - 1));
      goToPly(idx);
    };
  }

  function renderCoachCard(rev) {
    const titleEl = $('coach-move-title');
    const shiftEl = $('coach-eval-shift');
    const descEl = $('coach-desc');
    const tipEl = $('coach-tip');
    const bestEl = $('coach-best-line');
    const showArrowBtn = $('btn-show-best-arrow');

    if (state.viewPly <= 0 || !rev.moves[state.viewPly - 1]) {
      titleEl.textContent = tr().startPosHint;
      shiftEl.textContent = rev.evalCurve[0] ? rev.evalCurve[0].text : '0.0';
      descEl.textContent = '';
      if (tipEl) tipEl.style.display = 'none';
      bestEl.style.display = 'none';
      if (showArrowBtn) showArrowBtn.disabled = true;
      return;
    }

    const mv = rev.moves[state.viewPly - 1];
    const clsMeta = window.EvenChessEngine.MOVE_CLASSES[mv.classification];
    titleEl.innerHTML =
      '<span class="breakdown-sym" style="background:' + mv.classColor + '">' + mv.symbol + '</span>' +
      '<span>' + mv.moveNumber + (mv.color === 'w' ? '. ' : '... ') + mv.san + ' · ' + clsMeta.label[state.lang] + '</span>';
    shiftEl.textContent = mv.evalBeforeText + ' → ' + mv.evalAfterText;
    descEl.textContent = tr().coachLines[mv.classification];

    const tipText = buildMoveTip(mv);
    if (tipEl) {
      if (tipText) {
        tipEl.style.display = 'block';
        tipEl.textContent = tr().tipPrefix + ' ' + tipText;
      } else {
        tipEl.style.display = 'none';
      }
    }

    if (mv.bestSan && mv.bestUci !== mv.playedUci) {
      bestEl.style.display = 'block';
      bestEl.textContent = tr().betterWas + ' ' + mv.bestSan;
      if (showArrowBtn) showArrowBtn.disabled = false;
    } else {
      bestEl.style.display = 'block';
      bestEl.textContent = tr().playedBest;
      if (showArrowBtn) showArrowBtn.disabled = true;
    }
  }

  function renderBreakdownTable(rev) {
    const container = $('review-breakdown');
    if (!container) return;
    let html =
      '<div class="breakdown-row head">' +
      '<div>' + tr().colClass + '</div>' +
      '<div style="text-align:center">' + tr().colWhite + '</div>' +
      '<div style="text-align:center">' + tr().colBlack + '</div>' +
      '</div>';
    window.EvenChessEngine.MOVE_CLASS_ORDER.forEach(function (key) {
      const meta = window.EvenChessEngine.MOVE_CLASSES[key];
      html +=
        '<div class="breakdown-row">' +
        '<div class="breakdown-name"><span class="breakdown-sym" style="background:' + meta.color + '">' + meta.symbol + '</span><span>' + meta.label[state.lang] + '</span></div>' +
        '<div class="breakdown-num">' + rev.whiteCounts[key] + '</div>' +
        '<div class="breakdown-num">' + rev.blackCounts[key] + '</div>' +
        '</div>';
    });
    container.innerHTML = html;
  }

  function jumpToNextMistake() {
    if (!state.reviewData) return;
    const moves = state.reviewData.moves;
    const interesting = function (m) {
      return m.classification === 'inaccuracy' || m.classification === 'mistake' || m.classification === 'blunder';
    };
    for (let i = state.viewPly; i < moves.length; i++) {
      if (interesting(moves[i])) {
        goToPly(i + 1);
        return;
      }
    }
    for (let i = 0; i < Math.min(state.viewPly, moves.length); i++) {
      if (interesting(moves[i])) {
        goToPly(i + 1);
        return;
      }
    }
    showToast(tr().noMistakes);
  }

  /* ── Навигация по ходам ── */
  function goToPly(ply) {
    const clamped = Math.max(0, Math.min(state.moves.length, ply));
    state.viewPly = clamped;
    state.selectedSq = null;
    state.legalTargets = [];
    state.userArrows = [];
    state.rightMarks = {};
    if (state.reviewData) {
      const p = state.reviewData.positions[clamped];
      if (p) state.lastEval = p;
      updateArrowForReviewedMove();
    } else {
      state.engineArrows = [];
      if (isEvalAllowed()) scheduleLiveEval();
    }
    renderBoard();
    renderPlayers();
    renderEvalBar();
    renderMoveList();
    if (state.reviewData) renderReviewPanel();
  }

  function undoMove() {
    if (state.mode === 'online' || state.moves.length === 0) return;
    stopClock();
    if (state.gameResult) {
      state.gameResult = null;
      state.gameActive = true;
      hideGameOverOverlay();
    }
    if (state.mode === 'bot' && state.moves.length >= 2 && state.game.turn() === state.botHumanColor) {
      state.game.undo();
      state.game.undo();
      state.moves.pop();
      state.moves.pop();
      state.fens.pop();
      state.fens.pop();
    } else {
      state.game.undo();
      state.moves.pop();
      state.fens.pop();
    }
    state.viewPly = state.moves.length;
    state.selectedSq = null;
    state.legalTargets = [];
    state.reviewData = null;
    state.engineArrows = [];
    state.userArrows = [];
    state.rightMarks = {};
    renderAll();
    scheduleLiveEval();
  }

  /* ── Онлайн P2P через PeerJS (ленивая загрузка) ── */
  function loadPeerJs() {
    if (typeof Peer !== 'undefined') {
      state.peerLoaded = true;
      return Promise.resolve();
    }
    return new Promise(function (resolve, reject) {
      const existing = document.querySelector('script[data-evenyou-peerjs="1"]');
      if (existing) {
        existing.addEventListener('load', resolve, { once: true });
        existing.addEventListener('error', reject, { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = 'chess/vendor/peerjs.min.js';
      s.async = true;
      s.dataset.evenyouPeerjs = '1';
      s.onload = function () {
        state.peerLoaded = true;
        resolve();
      };
      s.onerror = function () {
        reject(new Error('Failed to load peerjs'));
      };
      document.head.appendChild(s);
    });
  }

  function setOnlineStatus(statusKind, text) {
    const dot = $('online-dot');
    const txt = $('online-status-text');
    if (dot) dot.className = 'online-dot ' + (statusKind || '');
    if (txt) txt.textContent = text;
  }

  function cleanupPeer() {
    if (state.conn) {
      try { state.conn.close(); } catch (e) {}
      state.conn = null;
    }
    if (state.peer) {
      try { state.peer.destroy(); } catch (e) {}
      state.peer = null;
    }
    state.onlineConnected = false;
  }

  function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return 'EVN-' + code;
  }

  function normalizeRoomCode(raw) {
    const s = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (!s) return '';
    return s.indexOf('EVN-') === 0 ? s : 'EVN-' + s;
  }

  function peerIdFromCode(code) {
    return 'evenyou-chess-' + code.toLowerCase();
  }

  function buildShareUrl(code) {
    const base = window.location.href.split('#')[0];
    return base + '#room=' + code;
  }

  function sendPeer(payload) {
    if (state.conn && state.conn.open) {
      try { state.conn.send(payload); } catch (e) {}
    }
  }

  function createOnlineRoom() {
    cleanupPeer();
    state.mode = 'online';
    state.onlineRole = 'host';
    setOnlineStatus('waiting', tr().loadingPeer);

    loadPeerJs().then(function () {
      const code = generateRoomCode();
      state.onlineRoomCode = code;
      setOnlineStatus('waiting', tr().creatingRoom);

      const peer = new Peer(peerIdFromCode(code));
      state.peer = peer;

      peer.on('open', function () {
        const shareBox = $('online-share-box');
        const codeEl = $('online-room-code');
        const urlEl = $('online-share-url');
        const shareUrl = buildShareUrl(code);
        if (shareBox) shareBox.style.display = 'flex';
        if (codeEl) codeEl.textContent = code;
        if (urlEl) urlEl.value = shareUrl;
        setOnlineStatus('waiting', tr().waitingFriend);
      });

      peer.on('connection', function (conn) {
        if (state.conn && state.conn.open) {
          conn.close();
          return;
        }
        state.conn = conn;
        wireConnection(conn, true);
      });

      peer.on('error', function (err) {
        setOnlineStatus('error', tr().peerError + ': ' + (err && err.type ? err.type : ''));
      });
    }).catch(function () {
      setOnlineStatus('error', tr().peerError);
    });
  }

  function joinOnlineRoom(codeRaw) {
    const code = normalizeRoomCode(codeRaw);
    if (!code) {
      showToast(tr().enterCode);
      return;
    }
    cleanupPeer();
    state.mode = 'online';
    state.onlineRole = 'guest';
    state.onlineRoomCode = code;
    $('online-join-input').value = code;
    setOnlineStatus('waiting', tr().loadingPeer);

    loadPeerJs().then(function () {
      setOnlineStatus('waiting', tr().connectingRoom);
      const peer = new Peer();
      state.peer = peer;

      peer.on('open', function () {
        const conn = peer.connect(peerIdFromCode(code), { reliable: true });
        state.conn = conn;
        wireConnection(conn, false);
      });

      peer.on('error', function (err) {
        setOnlineStatus('error', tr().peerError + ': ' + (err && err.type ? err.type : ''));
      });
    }).catch(function () {
      setOnlineStatus('error', tr().peerError);
    });
  }

  function wireConnection(conn, isHost) {
    conn.on('open', function () {
      state.onlineConnected = true;
      setOnlineStatus('connected', tr().connected);

      if (isHost) {
        const hostPick = $('online-color').value;
        const hostColor = hostPick === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : hostPick;
        const tc = parseTimeControl($('online-time').value);
        state.onlineMyColor = hostColor;
        state.orientation = hostColor;
        resetBoardToFen(STARTING_FEN, true);
        resetClocks(tc.baseSec, tc.incSec);
        sendPeer({
          type: 'init',
          guestColor: hostColor === 'w' ? 'b' : 'w',
          baseSec: tc.baseSec,
          incSec: tc.incSec
        });
        renderAll();
      }
    });

    conn.on('data', function (msg) {
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'init') {
        state.onlineMyColor = msg.guestColor === 'b' ? 'b' : 'w';
        state.orientation = state.onlineMyColor;
        resetBoardToFen(STARTING_FEN, true);
        resetClocks(msg.baseSec || 0, msg.incSec || 0);
        renderAll();
        return;
      }
      if (msg.type === 'move') {
        if (msg.timeLeft) {
          state.timeLeft = { w: msg.timeLeft.w, b: msg.timeLeft.b };
        }
        commitMove(msg.from, msg.to, msg.promotion || null, true);
        return;
      }
      if (msg.type === 'timeout') {
        const winner = msg.loser === 'w' ? 'b' : 'w';
        finishGame(winner, 'reasonTimeout', false);
        return;
      }
      if (msg.type === 'resign') {
        const winner = msg.loser === 'w' ? 'b' : 'w';
        finishGame(winner, 'reasonResign', false);
        return;
      }
      if (msg.type === 'drawOffer') {
        state.onlineDrawIncoming = true;
        showDrawBanner();
        return;
      }
      if (msg.type === 'drawAccept') {
        finishGame('draw', 'reasonAgreedDraw', false);
        return;
      }
      if (msg.type === 'drawDecline') {
        showToast(tr().drawDeclined);
        return;
      }
      if (msg.type === 'rematch') {
        state.onlineMyColor = state.onlineMyColor === 'w' ? 'b' : 'w';
        state.orientation = state.onlineMyColor;
        resetBoardToFen(STARTING_FEN, true);
        resetClocks(state.clockBaseSec, state.clockIncSec);
        renderAll();
      }
    });

    conn.on('close', function () {
      state.onlineConnected = false;
      setOnlineStatus('error', tr().peerDisconnected);
      if (state.gameActive && !state.gameResult && state.moves.length > 0) {
        finishGame(state.onlineMyColor, 'reasonDisconnect', false);
      } else {
        renderEvalBar();
      }
    });

    conn.on('error', function () {
      state.onlineConnected = false;
      setOnlineStatus('error', tr().peerError);
    });
  }

  function showDrawBanner() {
    const el = $('draw-offer-banner');
    if (el) el.classList.add('active');
  }

  function hideDrawBanner() {
    const el = $('draw-offer-banner');
    if (el) el.classList.remove('active');
  }

  /* ── Рендеринг доски, стрелок, игроков, часов, списка ходов ── */
  function renderBoard() {
    const boardEl = $('chess-board');
    if (!boardEl) return;
    const g = getViewChess();
    const board = g.board();
    const lastMv = state.viewPly > 0 ? state.moves[state.viewPly - 1] : null;
    const checkKing = g.in_check() ? findKingSquare(g, g.turn()) : null;
    const mvReview = (state.reviewData && state.viewPly > 0) ? state.reviewData.moves[state.viewPly - 1] : null;
    const isFinalView = state.viewPly === state.moves.length;
    const mateWinner = g.in_checkmate() ? (g.turn() === 'w' ? 'b' : 'w') : null;
    const endWinner = mateWinner || (isFinalView && state.gameResult && (state.gameResult.winner === 'w' || state.gameResult.winner === 'b') ? state.gameResult.winner : null);
    const endLoser = endWinner ? (endWinner === 'w' ? 'b' : 'w') : null;
    const winnerKingSq = endWinner ? findKingSquare(g, endWinner) : null;
    const loserKingSq = endLoser ? findKingSquare(g, endLoser) : null;
    const isMateEnd = Boolean(mateWinner) || (isFinalView && state.gameResult && state.gameResult.reasonKey === 'reasonMate');

    const legalMap = {};
    state.legalTargets.forEach(function (m) { legalMap[m.to] = m; });

    const frag = document.createDocumentFragment();
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const sq = coordsToSquare(col, row, state.orientation);
        const fileIdx = FILES.indexOf(sq[0]);
        const rankIdx = Number(sq[1]) - 1;
        const isLight = (fileIdx + rankIdx) % 2 === 1;

        const sqEl = document.createElement('div');
        sqEl.className = 'chess-square ' + (isLight ? 'light' : 'dark');
        sqEl.dataset.sq = sq;

        if (state.rightMarks[sq]) sqEl.classList.add('right-mark');
        else if (state.selectedSq === sq) sqEl.classList.add('selected');
        else if (lastMv && (lastMv.from === sq || lastMv.to === sq)) sqEl.classList.add('last-move');

        if (lastMv && lastMv.to === sq) sqEl.classList.add('piece-just-moved');
        if (checkKing === sq) {
          sqEl.classList.add('in-check');
          if (g.in_checkmate()) sqEl.classList.add('king-mated');
          else sqEl.classList.add('king-in-check');
        }
        if (state.dragState && state.dragState.from === sq) sqEl.classList.add('dragging');

        // Координаты
        if (col === 0) {
          const rSpan = document.createElement('span');
          rSpan.className = 'sq-coord rank';
          rSpan.textContent = sq[1];
          sqEl.appendChild(rSpan);
        }
        if (row === 7) {
          const fSpan = document.createElement('span');
          fSpan.className = 'sq-coord file';
          fSpan.textContent = sq[0];
          sqEl.appendChild(fSpan);
        }

        // Фигура
        const bRow = 8 - Number(sq[1]);
        const piece = board[bRow][fileIdx];
        if (piece) {
          const wrap = document.createElement('div');
          wrap.className = 'piece-wrap';
          const key = piece.color + piece.type.toUpperCase();
          wrap.innerHTML = window.CHESS_PIECES_SVG[key] || '';
          sqEl.appendChild(wrap);
        }

        // Индикатор допустимого хода
        if (legalMap[sq]) {
          const ind = document.createElement('div');
          ind.className = (piece || legalMap[sq].flags.indexOf('e') !== -1) ? 'legal-ring' : 'legal-dot';
          sqEl.appendChild(ind);
        }

        // Бейдж оценки хода после Game Review
        if (mvReview && mvReview.to === sq) {
          const badge = document.createElement('div');
          badge.className = 'move-badge-sq';
          badge.style.background = mvReview.classColor;
          badge.textContent = mvReview.symbol;
          sqEl.appendChild(badge);
        }

        // Бейджи окончания партии на углах королей
        if (winnerKingSq === sq) {
          const wBadge = document.createElement('div');
          wBadge.className = 'king-end-badge winner';
          wBadge.textContent = state.lang === 'ru' ? 'Победитель' : 'Winner';
          sqEl.appendChild(wBadge);
        } else if (loserKingSq === sq && isMateEnd) {
          const lBadge = document.createElement('div');
          lBadge.className = 'king-end-badge loser';
          lBadge.textContent = state.lang === 'ru' ? 'Мат' : 'Mate';
          sqEl.appendChild(lBadge);
        }

        frag.appendChild(sqEl);
      }
    }

    boardEl.innerHTML = '';
    boardEl.appendChild(frag);
    renderArrows();
  }

  function renderArrows() {
    const svg = $('chess-arrows-svg');
    if (!svg) return;
    const allArrows = state.engineArrows.concat(state.userArrows);
    if (allArrows.length === 0) {
      svg.innerHTML = '';
      return;
    }

    let defs = '<defs>';
    let body = '';
    allArrows.forEach(function (a, i) {
      const c1 = squareToCoords(a.from, state.orientation);
      const c2 = squareToCoords(a.to, state.orientation);
      const x1 = c1.col * 100 + 50;
      const y1 = c1.row * 100 + 50;
      const x2 = c2.col * 100 + 50;
      const y2 = c2.row * 100 + 50;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const ex = x2 - (dx / len) * 20;
      const ey = y2 - (dy / len) * 20;
      const mid = 'arrow-head-' + i;
      const col = a.color || 'rgba(245, 158, 11, 0.85)';
      defs += '<marker id="' + mid + '" markerWidth="4.2" markerHeight="4.2" refX="2.4" refY="2.1" orient="auto"><polygon points="0 0, 4.2 2.1, 0 4.2" fill="' + col + '"/></marker>';
      body += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + ex + '" y2="' + ey + '" stroke="' + col + '" stroke-width="14" stroke-linecap="round" marker-end="url(#' + mid + ')"/>';
    });
    defs += '</defs>';
    svg.innerHTML = defs + body;
  }

  function renderPlayers() {
    const topColor = state.orientation === 'w' ? 'b' : 'w';
    const bottomColor = state.orientation;
    const g = getViewChess();
    const mat = getCapturedAndMaterial(g);

    const getNameAndBadge = function (color) {
      if (state.mode === 'bot') {
        if (color === state.botHumanColor) {
          return { name: tr().you, badge: color === 'w' ? tr().white : tr().black };
        }
        const prof = window.EvenChessEngine.BOT_PROFILES[state.botLevel];
        const bLabel = prof ? prof.label[state.lang] : '';
        return {
          name: tr().botPrefix + ' · ' + bLabel + (state.botThinking ? ' (' + tr().thinking + ')' : ''),
          badge: prof ? prof.elo : ''
        };
      }
      if (state.mode === 'online') {
        if (color === state.onlineMyColor) {
          return { name: tr().you, badge: tr().onlineTag };
        }
        return { name: tr().friend, badge: state.onlineConnected ? tr().onlineTag : '…' };
      }
      if (state.mode === 'local') {
        return {
          name: color === 'w' ? tr().playerWhite : tr().playerBlack,
          badge: tr().localTag
        };
      }
      if (state.mode === 'analysis' && state.pgnPlayers) {
        const p = state.pgnPlayers[color];
        if (p && (p.name || p.elo)) {
          return {
            name: p.name || (color === 'w' ? tr().white : tr().black),
            badge: p.elo ? p.elo : 'PGN'
          };
        }
      }
      return {
        name: color === 'w' ? tr().white : tr().black,
        badge: 'PGN'
      };
    };

    const fillBar = function (prefix, color) {
      const avatar = $(prefix + '-avatar');
      const nameEl = $(prefix + '-name');
      const badgeEl = $(prefix + '-badge');
      const capEl = $(prefix + '-captured');
      const info = getNameAndBadge(color);

      if (avatar) {
        avatar.className = 'player-avatar ' + (color === 'w' ? 'white-piece' : 'black-piece');
        avatar.textContent = color === 'w' ? '♔' : '♚';
      }
      if (nameEl) nameEl.textContent = info.name;
      if (badgeEl) badgeEl.textContent = info.badge;
      if (capEl) {
        const list = color === 'w' ? mat.capturedByWhite : mat.capturedByBlack;
        const adv = color === 'w' ? mat.advWhite : -mat.advWhite;
        let html = '';
        list.forEach(function (pk) {
          html += '<span class="captured-mini">' + (window.CHESS_PIECES_SVG[pk] || '') + '</span>';
        });
        if (adv > 0) html += '<span class="material-adv">+' + adv + '</span>';
        capEl.innerHTML = html;
      }
    };

    fillBar('top', topColor);
    fillBar('bottom', bottomColor);
    renderClocks();
  }

  function renderClocks() {
    const topColor = state.orientation === 'w' ? 'b' : 'w';
    const bottomColor = state.orientation;
    const turn = state.game.turn();
    const isUnlimited = state.clockBaseSec <= 0 || state.mode === 'analysis';
    const showActive = !isUnlimited && state.gameActive && !state.gameResult && state.moves.length > 0;

    const applyClock = function (elId, color) {
      const el = $(elId);
      if (!el) return;
      el.textContent = isUnlimited ? '∞' : formatClock(state.timeLeft[color]);
      el.classList.toggle('unlimited', isUnlimited);
      el.classList.toggle('active', showActive && turn === color);
      el.classList.toggle('low', !isUnlimited && state.timeLeft[color] < 20000 && showActive && turn === color);
    };

    applyClock('top-clock', topColor);
    applyClock('bottom-clock', bottomColor);
  }

  function renderEvalBar() {
    const bar = $('eval-bar');
    const barTop = $('player-bar-top');
    const barBottom = $('player-bar-bottom');
    const coachBanner = $('live-coach-banner');
    const toolbar = $('board-toolbar');
    const toggleBtn = $('btn-toggle-eval');

    const visible = state.showEvalPref && isEvalAllowed();
    if (bar) bar.classList.toggle('hidden', !visible);
    if (barTop) barTop.classList.toggle('eval-hidden', !visible);
    if (barBottom) barBottom.classList.toggle('eval-hidden', !visible);
    if (coachBanner) coachBanner.classList.toggle('eval-hidden', !visible);
    if (toolbar) toolbar.classList.toggle('eval-hidden', !visible);
    if (toggleBtn) {
      toggleBtn.classList.toggle('active', visible);
      toggleBtn.disabled = !isEvalAllowed();
    }
    if (!visible || !window.EvenChessEngine) return;

    const ev = state.lastEval || { cpWhite: 0, mateWhite: null };
    const whitePct = window.EvenChessEngine.evalBarPercentWhite(ev.cpWhite, ev.mateWhite);
    const labelText = window.EvenChessEngine.formatEval(ev.cpWhite, ev.mateWhite);
    const flipped = state.orientation === 'b';

    bar.classList.toggle('flipped', flipped);
    $('eval-bar-white').style.height = whitePct + '%';

    const topLbl = $('eval-label-top');
    const botLbl = $('eval-label-bottom');
    const whiteAdvantage = (ev.mateWhite !== null && ev.mateWhite !== undefined)
      ? !(ev.mateWhite < 0 || Object.is(ev.mateWhite, -0))
      : (ev.cpWhite || 0) >= 0;

    if (!flipped) {
      topLbl.textContent = whiteAdvantage ? '' : labelText;
      botLbl.textContent = whiteAdvantage ? labelText : '';
    } else {
      topLbl.textContent = whiteAdvantage ? labelText : '';
      botLbl.textContent = whiteAdvantage ? '' : labelText;
    }
  }

  function renderMoveList() {
    const list = $('moves-list');
    const countEl = $('moves-count');
    if (!list) return;
    if (countEl) countEl.textContent = String(state.moves.length);

    if (state.moves.length === 0) {
      list.innerHTML = '<div class="moves-empty">' + tr().noMoves + '</div>';
      return;
    }

    const revMoves = state.reviewData ? state.reviewData.moves : null;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < state.moves.length; i += 2) {
      const row = document.createElement('div');
      row.className = 'move-row';

      const num = document.createElement('span');
      num.className = 'move-num';
      num.textContent = (Math.floor(i / 2) + 1) + '.';
      row.appendChild(num);

      [i, i + 1].forEach(function (plyIdx) {
        if (plyIdx >= state.moves.length) {
          row.appendChild(document.createElement('span'));
          return;
        }
        const mv = state.moves[plyIdx];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'move-cell' + (state.viewPly === plyIdx + 1 ? ' active' : '');
        const sanSpan = document.createElement('span');
        sanSpan.textContent = mv.san;
        btn.appendChild(sanSpan);

        if (revMoves && revMoves[plyIdx]) {
          const badge = document.createElement('span');
          badge.className = 'move-cell-badge';
          badge.style.background = revMoves[plyIdx].classColor;
          badge.textContent = revMoves[plyIdx].symbol;
          btn.appendChild(badge);
        }

        btn.onclick = function () { goToPly(plyIdx + 1); };
        row.appendChild(btn);
      });

      frag.appendChild(row);
    }

    list.innerHTML = '';
    list.appendChild(frag);
    const activeCell = list.querySelector('.move-cell.active');
    if (activeCell) {
      activeCell.scrollIntoView({ block: 'nearest' });
    }
  }

  function renderActions() {
    const undoBtn = $('btn-undo');
    const hintBtn = $('btn-hint');
    const resignBtn = $('btn-resign');
    const drawBtn = $('btn-draw-offer');
    const reviewBtn = $('btn-run-review');

    if (undoBtn) undoBtn.disabled = state.mode === 'online' || state.moves.length === 0;
    if (hintBtn) hintBtn.disabled = (state.mode === 'online' && state.onlineConnected && !state.gameResult) || Boolean(state.gameResult);
    if (resignBtn) resignBtn.disabled = state.mode === 'analysis' || !state.gameActive || Boolean(state.gameResult);
    if (drawBtn) drawBtn.disabled = state.mode === 'analysis' || state.mode === 'bot' || !state.gameActive || Boolean(state.gameResult);
    if (reviewBtn) reviewBtn.disabled = state.moves.length === 0 || (state.mode === 'online' && state.onlineConnected && !state.gameResult);
  }

  function renderAll() {
    renderBoard();
    renderPlayers();
    renderEvalBar();
    renderMoveList();
    renderActions();
    renderGameOverOverlay();
    if (state.reviewData) renderReviewPanel();
  }

  /* ── Единая панель и переключение режимов ── */
  function setActiveTab(tab) {
    state.activeTab = tab;
    if (tab === 'review') {
      const sec = $('review-section');
      if (sec && typeof sec.scrollIntoView === 'function') {
        sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function selectModeUI(mode) {
    ['bot', 'local', 'online', 'analysis'].forEach(function (m) {
      $('mode-btn-' + m).classList.toggle('active', m === mode);
      $('mode-sec-' + m).classList.toggle('active', m === mode);
    });
    if (mode === 'analysis') {
      state.mode = 'analysis';
      scheduleLiveEval();
    } else if (mode === 'online') {
      loadPeerJs().catch(function () {});
    }
    renderAll();
  }

  /* ── Обработка мыши и тач-ввода (клик, drag-and-drop, правые стрелки) ── */
  function getSquareAtClientPoint(x, y) {
    const el = document.elementFromPoint(x, y);
    if (!el) return null;
    const sqEl = el.closest ? el.closest('.chess-square') : null;
    return sqEl ? sqEl.dataset.sq : null;
  }

  function toggleUserArrow(from, to) {
    if (from === to) {
      if (state.rightMarks[from]) delete state.rightMarks[from];
      else state.rightMarks[from] = true;
      renderBoard();
      return;
    }
    const idx = state.userArrows.findIndex(function (a) { return a.from === from && a.to === to; });
    if (idx >= 0) state.userArrows.splice(idx, 1);
    else state.userArrows.push({ from: from, to: to, color: 'rgba(245, 158, 11, 0.85)' });
    renderArrows();
  }

  function bindBoardEvents() {
    const boardEl = $('chess-board');
    if (!boardEl) return;

    boardEl.addEventListener('contextmenu', function (e) {
      e.preventDefault();
    });

    boardEl.addEventListener('pointerdown', function (e) {
      const sq = getSquareAtClientPoint(e.clientX, e.clientY);
      if (!sq) return;

      // Правая кнопка — рисование стрелки / пометка клетки
      if (e.button === 2) {
        state.rightDragStart = sq;
        return;
      }

      // Любой левый клик очищает ручные пометки
      if (state.userArrows.length > 0 || Object.keys(state.rightMarks).length > 0) {
        state.userArrows = [];
        state.rightMarks = {};
        renderBoard();
      }

      if (!canHumanMoveNow()) return;

      const g = state.mode === 'analysis' ? getViewChess() : state.game;
      const piece = g.get(sq);

      // Если уже выбрана фигура и кликнули по допустимому полю — ходим
      if (state.selectedSq && state.legalTargets.some(function (m) { return m.to === sq; })) {
        tryMoveOrPromote(state.selectedSq, sq);
        return;
      }

      // Выбор своей фигуры и старт drag-and-drop
      if (piece && piece.color === g.turn()) {
        state.selectedSq = sq;
        state.legalTargets = g.moves({ square: sq, verbose: true });

        const ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        const boardRect = boardEl.getBoundingClientRect();
        const sqSize = boardRect.width / 8;
        ghost.style.width = sqSize + 'px';
        ghost.style.height = sqSize + 'px';
        ghost.style.left = e.clientX + 'px';
        ghost.style.top = e.clientY + 'px';
        ghost.innerHTML = window.CHESS_PIECES_SVG[piece.color + piece.type.toUpperCase()] || '';
        document.body.appendChild(ghost);

        state.dragState = {
          from: sq,
          startX: e.clientX,
          startY: e.clientY,
          ghost: ghost,
          moved: false
        };
        renderBoard();
      } else {
        state.selectedSq = null;
        state.legalTargets = [];
        renderBoard();
      }
    });

    window.addEventListener('pointermove', function (e) {
      if (!state.dragState) return;
      const ds = state.dragState;
      if (Math.hypot(e.clientX - ds.startX, e.clientY - ds.startY) > 5) {
        ds.moved = true;
      }
      ds.ghost.style.left = e.clientX + 'px';
      ds.ghost.style.top = e.clientY + 'px';
    });

    window.addEventListener('pointerup', function (e) {
      if (e.button === 2 && state.rightDragStart) {
        const endSq = getSquareAtClientPoint(e.clientX, e.clientY);
        if (endSq) toggleUserArrow(state.rightDragStart, endSq);
        state.rightDragStart = null;
        return;
      }
      if (!state.dragState) return;
      const ds = state.dragState;
      state.dragState = null;
      if (ds.ghost && ds.ghost.parentNode) ds.ghost.parentNode.removeChild(ds.ghost);

      if (ds.moved) {
        const dropSq = getSquareAtClientPoint(e.clientX, e.clientY);
        if (dropSq && dropSq !== ds.from) {
          if (tryMoveOrPromote(ds.from, dropSq)) {
            return;
          }
        }
      }
      renderBoard();
    });
  }

  /* ── Привязка кнопок интерфейса ── */
  function bindControls() {
    if ($('tab-btn-play')) $('tab-btn-play').onclick = function () { setActiveTab('play'); };
    if ($('tab-btn-review')) $('tab-btn-review').onclick = function () { setActiveTab('review'); };

    if ($('bot-coach-enabled')) {
      $('bot-coach-enabled').onchange = function () {
        state.botCoachEnabled = this.checked;
        if (!this.checked) {
          updateLiveCoachBanner(null);
        } else if (state.mode === 'bot') {
          updateLiveCoachBanner({
            sym: '🎓',
            color: '#0071e3',
            title: state.lang === 'ru' ? 'Тренер готов' : 'Coach ready',
            text: state.lang === 'ru' ? 'Сделайте ход, и я прокомментирую его.' : 'Make a move and I’ll comment on it.'
          });
        }
      };
    }

    ['bot', 'local', 'online', 'analysis'].forEach(function (m) {
      $('mode-btn-' + m).onclick = function () { selectModeUI(m); };
    });

    $('btn-start-bot').onclick = startBotGame;
    $('btn-start-local').onclick = startLocalGame;
    $('btn-create-room').onclick = createOnlineRoom;
    $('btn-join-room').onclick = function () { joinOnlineRoom($('online-join-input').value); };
    $('btn-copy-room-link').onclick = function () {
      const url = $('online-share-url').value;
      if (!url) return;
      copyText(url, tr().copiedLink);
    };

    $('btn-load-pgn').onclick = loadPgnOrFen;
    $('btn-reset-analysis').onclick = resetAnalysisBoard;

    $('btn-flip').onclick = function () {
      state.orientation = state.orientation === 'w' ? 'b' : 'w';
      renderBoard();
      renderPlayers();
      renderEvalBar();
    };
    $('btn-undo').onclick = undoMove;
    $('btn-toggle-eval').onclick = function () {
      if (!isEvalAllowed()) return;
      state.showEvalPref = !state.showEvalPref;
      renderEvalBar();
    };
    $('board-theme-select').onchange = function () {
      state.boardTheme = this.value;
      $('chess-page').setAttribute('data-board-theme', state.boardTheme);
      try { localStorage.setItem('evenyou-chess-board', state.boardTheme); } catch (e) {}
    };
    $('btn-sound-bar').onclick = toggleSound;

    $('btn-nav-first').onclick = function () { goToPly(0); };
    $('btn-nav-prev').onclick = function () { goToPly(state.viewPly - 1); };
    $('btn-nav-next').onclick = function () { goToPly(state.viewPly + 1); };
    $('btn-nav-last').onclick = function () { goToPly(state.moves.length); };

    if ($('btn-rev-first')) $('btn-rev-first').onclick = function () { goToPly(0); };
    if ($('btn-rev-prev')) $('btn-rev-prev').onclick = function () { goToPly(state.viewPly - 1); };
    if ($('btn-rev-next')) $('btn-rev-next').onclick = function () { goToPly(state.viewPly + 1); };
    if ($('btn-rev-last')) $('btn-rev-last').onclick = function () { goToPly(state.moves.length); };

    $('btn-hint').onclick = function () {
      if (state.mode === 'online' && state.onlineConnected && !state.gameResult) {
        showToast(tr().hintUnavailable);
        return;
      }
      if (!window.EvenChessEngine) return;
      const fen = state.fens[state.viewPly];
      window.EvenChessEngine.getHint(fen).then(function (h) {
        if (!h) return;
        state.engineArrows = [{
          from: h.bestUci.slice(0, 2),
          to: h.bestUci.slice(2, 4),
          color: 'rgba(0, 113, 227, 0.85)'
        }];
        renderArrows();
        showToast(tr().hintLabel + ': ' + h.bestSan, 3200);
      });
    };

    $('btn-copy-pgn').onclick = function () {
      copyText(state.game.pgn() || '', tr().copiedPgn);
    };

    $('btn-resign').onclick = function () {
      if (!state.gameActive || state.gameResult) return;
      let loser = state.game.turn();
      if (state.mode === 'bot') loser = state.botHumanColor;
      else if (state.mode === 'online') loser = state.onlineMyColor;
      const winner = loser === 'w' ? 'b' : 'w';
      finishGame(winner, 'reasonResign', false);
      if (state.mode === 'online' && state.onlineConnected) {
        sendPeer({ type: 'resign', loser: loser });
      }
    };

    $('btn-draw-offer').onclick = function () {
      if (!state.gameActive || state.gameResult) return;
      if (state.mode === 'online' && state.onlineConnected) {
        sendPeer({ type: 'drawOffer' });
        showToast(tr().drawOfferSent);
      } else if (state.mode === 'local') {
        if (confirm(tr().drawLocalConfirm)) {
          finishGame('draw', 'reasonAgreedDraw', false);
        }
      }
    };

    $('btn-draw-accept').onclick = function () {
      hideDrawBanner();
      state.onlineDrawIncoming = false;
      sendPeer({ type: 'drawAccept' });
      finishGame('draw', 'reasonAgreedDraw', false);
    };

    $('btn-draw-decline').onclick = function () {
      hideDrawBanner();
      state.onlineDrawIncoming = false;
      sendPeer({ type: 'drawDecline' });
    };

    $('btn-run-review').onclick = startGameReview;
    $('btn-run-review-tab').onclick = startGameReview;
    $('btn-cancel-review').onclick = cancelGameReview;
    $('btn-show-best-arrow').onclick = function () {
      if (!state.reviewData || state.viewPly <= 0) return;
      const mv = state.reviewData.moves[state.viewPly - 1];
      if (!mv || !mv.bestUci) return;
      state.engineArrows = [{
        from: mv.bestUci.slice(0, 2),
        to: mv.bestUci.slice(2, 4),
        color: 'rgba(22, 163, 74, 0.9)'
      }];
      renderArrows();
    };
    $('btn-next-mistake').onclick = jumpToNextMistake;

    if ($('btn-overlay-review')) $('btn-overlay-review').onclick = function () {
      if (state.gameResult) state.gameResult.dismissed = true;
      hideGameOverOverlay();
      startGameReview();
    };
    if ($('btn-overlay-rematch')) $('btn-overlay-rematch').onclick = function () {
      if (state.mode === 'online' && state.onlineConnected) {
        state.onlineMyColor = state.onlineMyColor === 'w' ? 'b' : 'w';
        state.orientation = state.onlineMyColor;
        resetBoardToFen(STARTING_FEN, true);
        resetClocks(state.clockBaseSec, state.clockIncSec);
        sendPeer({ type: 'rematch' });
        renderAll();
      } else if (state.mode === 'local') {
        startLocalGame();
      } else {
        startBotGame();
      }
    };
    if ($('btn-overlay-dismiss')) $('btn-overlay-dismiss').onclick = function () {
      if (state.gameResult) state.gameResult.dismissed = true;
      hideGameOverOverlay();
    };

    // Клавиатурные шорткаты
    window.addEventListener('keydown', function (e) {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); goToPly(state.viewPly - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); goToPly(state.viewPly + 1); }
      else if (e.key === 'Home') { e.preventDefault(); goToPly(0); }
      else if (e.key === 'End') { e.preventDefault(); goToPly(state.moves.length); }
      else if (e.key === 'f' || e.key === 'F') {
        state.orientation = state.orientation === 'w' ? 'b' : 'w';
        renderBoard();
        renderPlayers();
        renderEvalBar();
      }
    });
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      }).catch(function () {
        showToast(tr().copyFailed);
      });
      return;
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(successMsg);
    } catch (e) {
      showToast(tr().copyFailed);
    }
  }

  /* ── Инициализация страницы ── */
  function init() {
    // Тема
    let savedTheme = null;
    try { savedTheme = localStorage.getItem('evenyou-theme'); } catch (e) {}
    if (savedTheme === 'dark' || savedTheme === 'light') applyTheme(savedTheme);

    // Палитра доски
    let savedBoard = null;
    try { savedBoard = localStorage.getItem('evenyou-chess-board'); } catch (e) {}
    if (savedBoard && ['slate', 'wood', 'tournament'].indexOf(savedBoard) !== -1) {
      state.boardTheme = savedBoard;
      $('chess-page').setAttribute('data-board-theme', savedBoard);
      $('board-theme-select').value = savedBoard;
    }

    updateSoundUI();
    bindBoardEvents();
    bindControls();

    // Язык
    let savedLang = 'ru';
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('lang');
      if (q === 'en' || q === 'ru') savedLang = q;
      else savedLang = localStorage.getItem('evenyou-lang') || 'ru';
    } catch (e) {}
    setLang(savedLang);

    // Проверка ссылки приглашения #room=EVN-XXXXXX
    const hash = window.location.hash || '';
    const match = hash.match(/^#room=([A-Za-z0-9-]+)$/);
    if (match) {
      selectModeUI('online');
      joinOnlineRoom(match[1]);
    } else {
      resetClocks(300, 0);
      renderAll();
    }
  }

  window.EvenChessApp = {
    toggleTheme: toggleTheme,
    toggleSound: toggleSound,
    setLang: setLang,
    goToPly: goToPly
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
