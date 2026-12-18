/**
 * ============================================================================
 * КОНТРОЛЛЕР ДВИЖКА STOCKFISH И РАЗБОРА ПАРТИИ (chess-engine.js)
 * ============================================================================
 * Запускает Stockfish (pure-JS asm.js, GPLv3) в Web Worker с сериализованной
 * очередью UCI-команд:
 * - работает и на HTTPS (GitHub Pages), и локально по `file://` (через Blob-fallback);
 * - защищён от служебных объектных сообщений Emscripten (`setImmediate`);
 * - мгновенно обрабатывает терминальные позиции (мат / пат / ничья) без зависаний;
 * - переводит оценку из perspective ходящей стороны в perspective белых;
 * - включает 6 профилей сложности бота и полный пошаговый Game Review.
 * ============================================================================
 */
(function () {
  'use strict';

  /* ── Профили сложности бота ── */
  const BOT_PROFILES = {
    beginner: {
      id: 'beginner',
      elo: '~450',
      label: { ru: 'Новичок', en: 'Beginner' },
      skill: 0,
      multiPv: 4,
      goCmd: 'go depth 1',
      blunderPick: true
    },
    casual: {
      id: 'casual',
      elo: '~850',
      label: { ru: 'Любитель', en: 'Casual' },
      skill: 2,
      multiPv: 1,
      goCmd: 'go depth 2'
    },
    club: {
      id: 'club',
      elo: '~1300',
      label: { ru: 'Клубный', en: 'Club' },
      skill: 6,
      multiPv: 1,
      goCmd: 'go depth 5'
    },
    advanced: {
      id: 'advanced',
      elo: '~1750',
      label: { ru: 'Продвинутый', en: 'Advanced' },
      skill: 11,
      multiPv: 1,
      goCmd: 'go depth 9'
    },
    master: {
      id: 'master',
      elo: '~2200',
      label: { ru: 'Мастер', en: 'Master' },
      skill: 16,
      multiPv: 1,
      goCmd: 'go depth 13'
    },
    maximum: {
      id: 'maximum',
      elo: '~3000',
      label: { ru: 'Максимум', en: 'Maximum' },
      skill: 20,
      multiPv: 1,
      goCmd: 'go movetime 850'
    }
  };

  /* ── Оригинальные категории оценки ходов Evenyou Studio ── */
  const MOVE_CLASSES = {
    great: {
      key: 'great',
      symbol: '!',
      color: '#8b5cf6',
      label: { ru: 'Сильный ход', en: 'Great Move' }
    },
    best: {
      key: 'best',
      symbol: '★',
      color: '#16a34a',
      label: { ru: 'Лучший', en: 'Best' }
    },
    excellent: {
      key: 'excellent',
      symbol: '●',
      color: '#22c55e',
      label: { ru: 'Отличный', en: 'Excellent' }
    },
    good: {
      key: 'good',
      symbol: '✓',
      color: '#65a30d',
      label: { ru: 'Хороший', en: 'Good' }
    },
    inaccuracy: {
      key: 'inaccuracy',
      symbol: '?!',
      color: '#d97706',
      label: { ru: 'Неточность', en: 'Inaccuracy' }
    },
    mistake: {
      key: 'mistake',
      symbol: '?',
      color: '#ea580c',
      label: { ru: 'Ошибка', en: 'Mistake' }
    },
    blunder: {
      key: 'blunder',
      symbol: '??',
      color: '#dc2626',
      label: { ru: 'Зевок', en: 'Blunder' }
    }
  };

  const MOVE_CLASS_ORDER = ['great', 'best', 'excellent', 'good', 'inaccuracy', 'mistake', 'blunder'];

  /* ── Математика вероятности победы и точности (открытая формула) ── */
  function winPctWhite(cpWhite, mateWhite) {
    if (mateWhite !== null && mateWhite !== undefined) {
      if (mateWhite > 0) return 100;
      if (mateWhite < 0) return 0;
      // mateWhite === 0 (или -0) определяем по cpWhite
      return Object.is(mateWhite, -0) || cpWhite < 0 ? 0 : 100;
    }
    const clamped = Math.max(-1500, Math.min(1500, cpWhite || 0));
    return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
  }

  function accuracyFromWinLoss(winLoss) {
    const raw = 103.1668 * Math.exp(-0.04354 * Math.max(0, winLoss)) - 3.1669;
    return Math.max(0, Math.min(100, raw));
  }

  function scoreToWhite(scoreType, scoreVal, fenTurn) {
    const sign = fenTurn === 'w' ? 1 : -1;
    if (scoreType === 'mate') {
      const m = Number(scoreVal);
      const mateWhite = m * sign;
      const equiv = m > 0 ? (10000 - Math.abs(m) * 10) : (-10000 + Math.abs(m) * 10);
      return {
        cpWhite: equiv * sign,
        mateWhite: mateWhite
      };
    }
    return {
      cpWhite: Number(scoreVal) * sign,
      mateWhite: null
    };
  }

  function formatEval(cpWhite, mateWhite) {
    if (mateWhite !== null && mateWhite !== undefined) {
      const isNeg = mateWhite < 0 || Object.is(mateWhite, -0);
      const absM = Math.abs(mateWhite);
      if (absM === 0) return isNeg ? '-M0' : '+M0';
      return (isNeg ? '-M' : '+M') + absM;
    }
    const pawns = (cpWhite || 0) / 100;
    if (Math.abs(pawns) < 0.05) return '0.0';
    return (pawns > 0 ? '+' : '') + pawns.toFixed(1);
  }

  function evalBarPercentWhite(cpWhite, mateWhite) {
    if (mateWhite !== null && mateWhite !== undefined) {
      const isNeg = mateWhite < 0 || Object.is(mateWhite, -0);
      return isNeg ? 0 : 100;
    }
    const pct = winPctWhite(cpWhite, null);
    return Math.max(2, Math.min(98, pct));
  }

  function getTerminalEval(fen) {
    if (typeof Chess === 'undefined') return null;
    let g;
    try {
      g = new Chess(fen);
    } catch (e) {
      return null;
    }
    if (g.in_checkmate()) {
      const turn = g.turn();
      return {
        cpWhite: turn === 'w' ? -10000 : 10000,
        mateWhite: turn === 'w' ? -0 : 0,
        bestUci: null,
        lines: [],
        terminal: 'checkmate'
      };
    }
    if (g.in_stalemate() || g.insufficient_material() || g.in_threefold_repetition() || g.in_draw()) {
      return {
        cpWhite: 0,
        mateWhite: null,
        bestUci: null,
        lines: [],
        terminal: 'draw'
      };
    }
    return null;
  }

  function uciToSan(fen, uci) {
    if (!uci || uci.length < 4 || typeof Chess === 'undefined') return uci || '';
    try {
      const g = new Chess(fen);
      const from = uci.slice(0, 2);
      const to = uci.slice(2, 4);
      const promotion = uci.length > 4 ? uci[4] : undefined;
      const move = g.move({ from: from, to: to, promotion: promotion });
      return move ? move.san : uci;
    } catch (e) {
      return uci;
    }
  }

  function pvToSan(fen, pvMoves, maxPlies) {
    if (!Array.isArray(pvMoves) || pvMoves.length === 0 || typeof Chess === 'undefined') return [];
    const out = [];
    try {
      const g = new Chess(fen);
      const limit = Math.min(pvMoves.length, maxPlies || 8);
      for (let i = 0; i < limit; i++) {
        const u = pvMoves[i];
        if (!u || u.length < 4) break;
        const m = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
        if (!m) break;
        out.push(m.san);
      }
    } catch (e) {}
    return out;
  }

  /* ── Загрузка Worker (HTTPS + fallback через Blob для file://) ── */
  function loadScriptOnce(src) {
    return new Promise(function (resolve, reject) {
      const existing = document.querySelector('script[data-evenyou-src="' + src + '"]');
      if (existing) {
        if (existing.dataset.loaded === '1') {
          resolve();
        } else {
          existing.addEventListener('load', resolve, { once: true });
          existing.addEventListener('error', reject, { once: true });
        }
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.dataset.evenyouSrc = src;
      s.onload = function () {
        s.dataset.loaded = '1';
        resolve();
      };
      s.onerror = function (err) {
        reject(err || new Error('Failed to load ' + src));
      };
      document.head.appendChild(s);
    });
  }

  function createStockfishWorker() {
    if (typeof window !== 'undefined' && typeof window.__createMockStockfishWorker === 'function') {
      return Promise.resolve(window.__createMockStockfishWorker());
    }
    const isFile = typeof window !== 'undefined' && window.location && window.location.protocol === 'file:';
    if (!isFile) {
      try {
        const w = new Worker('chess/vendor/stockfish.js');
        return Promise.resolve(w);
      } catch (e) {
        // Fallback на Blob Worker ниже
      }
    }
    return loadScriptOnce('chess/vendor/stockfish-inline.js').then(function () {
      const src = window.__STOCKFISH_SRC;
      if (!src) throw new Error('Stockfish inline source missing');
      const blob = new Blob([src], { type: 'application/javascript' });
      const blobUrl = URL.createObjectURL(blob);
      const w = new Worker(blobUrl);
      try {
        delete window.__STOCKFISH_SRC;
      } catch (e) {
        window.__STOCKFISH_SRC = undefined;
      }
      return w;
    });
  }

  /* ── Парсер строки UCI info ── */
  function parseInfoLine(line, fenTurn) {
    if (!line || line.indexOf('info ') !== 0 || line.indexOf('score ') === -1) return null;
    if (line.indexOf('upperbound') !== -1 || line.indexOf('lowerbound') !== -1) return null;

    const depthMatch = line.match(/\bdepth\s+(\d+)/);
    const mpvMatch = line.match(/\bmultipv\s+(\d+)/);
    const scoreMatch = line.match(/\bscore\s+(cp|mate)\s+(-?\d+)/);
    const pvMatch = line.match(/\bpv\s+(.+)$/);
    if (!scoreMatch) return null;

    const converted = scoreToWhite(scoreMatch[1], Number(scoreMatch[2]), fenTurn);
    const pv = pvMatch ? pvMatch[1].trim().split(/\s+/).filter(Boolean) : [];

    return {
      depth: depthMatch ? Number(depthMatch[1]) : 0,
      multipv: mpvMatch ? Number(mpvMatch[1]) : 1,
      cpWhite: converted.cpWhite,
      mateWhite: converted.mateWhite,
      pv: pv,
      bestUci: pv[0] || null
    };
  }

  /* ── Сериализованный контроллер движка ── */
  let worker = null;
  let workerPromise = null;
  let isReady = false;
  let readyWaiters = [];
  let activeSearch = null;
  let currentSkill = null;
  let currentMultiPv = null;
  let analysisToken = 0;

  function ensureWorker() {
    if (worker && isReady) return Promise.resolve(worker);
    if (workerPromise) return workerPromise;

    workerPromise = createStockfishWorker().then(function (w) {
      worker = w;
      worker.onmessage = handleWorkerMessage;
      worker.onerror = function (err) {
        if (activeSearch) {
          const s = activeSearch;
          activeSearch = null;
          s.reject(err || new Error('Stockfish worker error'));
        }
      };
      return new Promise(function (resolve, reject) {
        let uciOk = false;
        const timeout = setTimeout(function () {
          if (!isReady) {
            workerPromise = null;
            reject(new Error('Stockfish init timeout'));
          }
        }, 20000);

        readyWaiters.push(function (msg) {
          if (msg === 'uciok') {
            uciOk = true;
            worker.postMessage('isready');
          } else if (uciOk && msg === 'readyok') {
            clearTimeout(timeout);
            isReady = true;
            resolve(worker);
            return true;
          }
          return false;
        });

        worker.postMessage('uci');
      });
    });

    return workerPromise;
  }

  function handleWorkerMessage(e) {
    // Защита от служебных сообщений Emscripten setImmediate ({ target: ... })
    if (!e || typeof e.data !== 'string') return;
    const line = e.data.trim();
    if (!line) return;

    if (readyWaiters.length > 0 && (line === 'uciok' || line === 'readyok')) {
      const remaining = [];
      for (let i = 0; i < readyWaiters.length; i++) {
        const done = readyWaiters[i](line);
        if (!done) remaining.push(readyWaiters[i]);
      }
      readyWaiters = remaining;
      if (line === 'uciok') return;
    }

    if (!activeSearch) return;
    const s = activeSearch;

    if (line.indexOf('info ') === 0) {
      const parsed = parseInfoLine(line, s.fenTurn);
      if (parsed) {
        const prev = s.linesByPv[parsed.multipv];
        if (!prev || parsed.depth >= prev.depth) {
          s.linesByPv[parsed.multipv] = parsed;
          if (s.onInfo) s.onInfo(buildResultFromSearch(s, null));
        }
      }
      return;
    }

    if (line.indexOf('bestmove ') === 0) {
      const bmMatch = line.match(/^bestmove\s+(\S+)/);
      const bestUci = bmMatch && bmMatch[1] !== '(none)' ? bmMatch[1] : null;
      activeSearch = null;
      if (s.cancelled) {
        s.resolve({ cancelled: true, bestUci: bestUci, lines: [] });
      } else {
        s.resolve(buildResultFromSearch(s, bestUci));
      }
    }
  }

  function buildResultFromSearch(s, bestUci) {
    const keys = Object.keys(s.linesByPv).map(Number).sort(function (a, b) { return a - b; });
    const lines = keys.map(function (k) { return s.linesByPv[k]; });
    const top = lines[0] || { cpWhite: 0, mateWhite: null, depth: 0, pv: [], bestUci: bestUci };
    const finalBest = bestUci || top.bestUci || null;
    return {
      cpWhite: top.cpWhite,
      mateWhite: top.mateWhite,
      depth: top.depth,
      bestUci: finalBest,
      lines: lines
    };
  }

  function stopActiveSearch() {
    if (!activeSearch || !worker) return Promise.resolve();
    const s = activeSearch;
    if (s.stoppingPromise) return s.stoppingPromise;
    s.cancelled = true;
    s.stoppingPromise = new Promise(function (resolve) {
      const origResolve = s.resolve;
      const origReject = s.reject;
      s.resolve = function (val) {
        origResolve(val);
        resolve();
      };
      s.reject = function (err) {
        origReject(err);
        resolve();
      };
      try {
        worker.postMessage('stop');
      } catch (e) {
        activeSearch = null;
        resolve();
      }
    });
    return s.stoppingPromise;
  }

  let commandChain = Promise.resolve();

  function enqueueSearch(fen, opts) {
    const terminal = getTerminalEval(fen);
    if (terminal) {
      return Promise.resolve(terminal);
    }

    const fenParts = String(fen).split(' ');
    const fenTurn = fenParts[1] === 'b' ? 'b' : 'w';
    const options = opts || {};

    const task = commandChain.then(function () {
      return stopActiveSearch();
    }).then(function () {
      return ensureWorker();
    }).then(function (w) {
      return new Promise(function (resolve, reject) {
        const skill = options.skill !== undefined ? options.skill : 20;
        const multiPv = options.multiPv !== undefined ? options.multiPv : 1;

        if (currentSkill !== skill) {
          w.postMessage('setoption name Skill Level value ' + skill);
          currentSkill = skill;
        }
        if (currentMultiPv !== multiPv) {
          w.postMessage('setoption name MultiPV value ' + multiPv);
          currentMultiPv = multiPv;
        }

        activeSearch = {
          fen: fen,
          fenTurn: fenTurn,
          linesByPv: {},
          onInfo: options.onInfo || null,
          cancelled: false,
          stoppingPromise: null,
          resolve: resolve,
          reject: reject
        };

        w.postMessage('position fen ' + fen);
        w.postMessage(options.goCmd || 'go depth 12');
      });
    });

    commandChain = task.then(function () {}, function () {});
    return task;
  }

  /* ── Выбор хода бота по профилю ── */
  function getBotMove(fen, levelId) {
    const profile = BOT_PROFILES[levelId] || BOT_PROFILES.club;
    return enqueueSearch(fen, {
      skill: profile.skill,
      multiPv: profile.multiPv,
      goCmd: profile.goCmd
    }).then(function (res) {
      if (!res || res.cancelled || res.terminal) return null;
      if (profile.blunderPick && res.lines && res.lines.length > 1) {
        const candidates = res.lines.filter(function (l) { return Boolean(l.bestUci); });
        if (candidates.length > 1) {
          // С вероятностью ~35% выбираем слабейший вариант из MultiPV-4, иначе случайный из 4
          if (Math.random() < 0.35) {
            return candidates[candidates.length - 1].bestUci;
          }
          const idx = Math.floor(Math.random() * candidates.length);
          return candidates[idx].bestUci;
        }
      }
      return res.bestUci;
    });
  }

  function analyzePosition(fen, multiPv, depth, movetime, onInfo) {
    const goCmd = movetime ? ('go depth ' + (depth || 14) + ' movetime ' + movetime) : ('go depth ' + (depth || 12));
    return enqueueSearch(fen, {
      skill: 20,
      multiPv: multiPv || 2,
      goCmd: goCmd,
      onInfo: onInfo
    });
  }

  function getHint(fen) {
    return enqueueSearch(fen, {
      skill: 20,
      multiPv: 1,
      goCmd: 'go depth 12 movetime 350'
    }).then(function (res) {
      if (!res || res.cancelled || !res.bestUci) return null;
      return {
        bestUci: res.bestUci,
        bestSan: uciToSan(fen, res.bestUci),
        cpWhite: res.cpWhite,
        mateWhite: res.mateWhite
      };
    });
  }

  function cancelAnalysis() {
    analysisToken++;
    return stopActiveSearch();
  }

  /* ── Полный пошаговый разбор партии (Game Review) ── */
  function classifyMove(isBest, winLoss, secondGap, winBefore) {
    if (isBest && winLoss <= 1.5 && secondGap >= 15 && winBefore >= 20 && winBefore <= 92) {
      return 'great';
    }
    if (isBest || winLoss <= 1.0) return 'best';
    if (winLoss <= 3.0) return 'excellent';
    if (winLoss <= 7.0) return 'good';
    if (winLoss <= 14.0) return 'inaccuracy';
    if (winLoss <= 26.0) return 'mistake';
    return 'blunder';
  }

  function emptyCounts() {
    return {
      great: 0,
      best: 0,
      excellent: 0,
      good: 0,
      inaccuracy: 0,
      mistake: 0,
      blunder: 0
    };
  }

  function analyzeGame(fens, movesVerbose, onProgress) {
    const myToken = ++analysisToken;
    const totalPositions = fens.length;
    const positions = new Array(totalPositions);

    let chain = Promise.resolve();
    for (let i = 0; i < totalPositions; i++) {
      (function (idx) {
        chain = chain.then(function () {
          if (myToken !== analysisToken) {
            return { cancelled: true };
          }
          if (onProgress) onProgress(idx, totalPositions);
          return enqueueSearch(fens[idx], {
            skill: 20,
            multiPv: 2,
            goCmd: 'go depth 12 movetime 220'
          }).then(function (res) {
            if (myToken !== analysisToken || (res && res.cancelled)) {
              return { cancelled: true };
            }
            positions[idx] = res;
          });
        });
      })(i);
    }

    return chain.then(function () {
      if (myToken !== analysisToken) {
        return { cancelled: true };
      }
      if (onProgress) onProgress(totalPositions, totalPositions);

      const moveReviews = [];
      const whiteAccs = [];
      const blackAccs = [];
      const whiteCounts = emptyCounts();
      const blackCounts = emptyCounts();

      for (let k = 0; k < movesVerbose.length; k++) {
        const mv = movesVerbose[k];
        const before = positions[k] || { cpWhite: 0, mateWhite: null, bestUci: null, lines: [] };
        const after = positions[k + 1] || { cpWhite: 0, mateWhite: null, bestUci: null, lines: [] };
        const mover = mv.color === 'b' ? 'b' : 'w';
        const playedUci = mv.from + mv.to + (mv.promotion || '');

        const winBeforeWhite = winPctWhite(before.cpWhite, before.mateWhite);
        const winAfterWhite = winPctWhite(after.cpWhite, after.mateWhite);
        const winBefore = mover === 'w' ? winBeforeWhite : (100 - winBeforeWhite);
        const winAfter = mover === 'w' ? winAfterWhite : (100 - winAfterWhite);
        const winLoss = Math.max(0, winBefore - winAfter);
        const moveAcc = accuracyFromWinLoss(winLoss);

        const isBest = Boolean(before.bestUci && before.bestUci === playedUci);
        let secondGap = 0;
        if (before.lines && before.lines.length >= 2) {
          const l1 = before.lines[0];
          const l2 = before.lines[1];
          const w1White = winPctWhite(l1.cpWhite, l1.mateWhite);
          const w2White = winPctWhite(l2.cpWhite, l2.mateWhite);
          const w1 = mover === 'w' ? w1White : (100 - w1White);
          const w2 = mover === 'w' ? w2White : (100 - w2White);
          secondGap = Math.max(0, w1 - w2);
        }

        const cls = classifyMove(isBest, winLoss, secondGap, winBefore);
        const meta = MOVE_CLASSES[cls];
        const bestUci = before.bestUci || null;
        const bestSan = bestUci ? uciToSan(fens[k], bestUci) : null;

        if (mover === 'w') {
          whiteAccs.push(moveAcc);
          whiteCounts[cls]++;
        } else {
          blackAccs.push(moveAcc);
          blackCounts[cls]++;
        }

        moveReviews.push({
          plyIndex: k,
          moveNumber: Math.floor(k / 2) + 1,
          color: mover,
          san: mv.san,
          playedUci: playedUci,
          from: mv.from,
          to: mv.to,
          classification: cls,
          symbol: meta.symbol,
          classColor: meta.color,
          evalBeforeWhite: before.cpWhite,
          mateBeforeWhite: before.mateWhite,
          evalAfterWhite: after.cpWhite,
          mateAfterWhite: after.mateWhite,
          evalBeforeText: formatEval(before.cpWhite, before.mateWhite),
          evalAfterText: formatEval(after.cpWhite, after.mateWhite),
          winLoss: Number(winLoss.toFixed(1)),
          accuracy: Number(moveAcc.toFixed(1)),
          isBest: isBest,
          bestUci: bestUci,
          bestSan: bestSan
        });
      }

      const avg = function (arr) {
        if (!arr.length) return 100;
        let sum = 0;
        for (let i = 0; i < arr.length; i++) sum += arr[i];
        return Number((sum / arr.length).toFixed(1));
      };

      const evalCurve = positions.map(function (p, i) {
        const cp = p ? p.cpWhite : 0;
        const mate = p ? p.mateWhite : null;
        return {
          ply: i,
          cpWhite: cp,
          mateWhite: mate,
          winPctWhite: Number(winPctWhite(cp, mate).toFixed(1)),
          text: formatEval(cp, mate)
        };
      });

      return {
        cancelled: false,
        positions: positions,
        moves: moveReviews,
        evalCurve: evalCurve,
        whiteAccuracy: avg(whiteAccs),
        blackAccuracy: avg(blackAccs),
        whiteCounts: whiteCounts,
        blackCounts: blackCounts
      };
    });
  }

  window.EvenChessEngine = {
    BOT_PROFILES: BOT_PROFILES,
    MOVE_CLASSES: MOVE_CLASSES,
    MOVE_CLASS_ORDER: MOVE_CLASS_ORDER,
    createStockfishWorker: createStockfishWorker,
    ensureWorker: ensureWorker,
    getTerminalEval: getTerminalEval,
    winPctWhite: winPctWhite,
    accuracyFromWinLoss: accuracyFromWinLoss,
    formatEval: formatEval,
    evalBarPercentWhite: evalBarPercentWhite,
    uciToSan: uciToSan,
    pvToSan: pvToSan,
    getBotMove: getBotMove,
    analyzePosition: analyzePosition,
    getHint: getHint,
    analyzeGame: analyzeGame,
    cancelAnalysis: cancelAnalysis,
    stopActiveSearch: stopActiveSearch
  };
})();
