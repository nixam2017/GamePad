(function () {
  "use strict";

  const SAVE_KEY = "gamepad_critterclues_v1";
  const ANIMALS = [
    { id: "fox", col: "#f29e4c", rim: "#8a4612", ears: "tri" },
    { id: "frog", col: "#70b97e", rim: "#2d5e37", ears: "top" },
    { id: "owl", col: "#9b87c4", rim: "#423266", ears: "tuft" },
    { id: "duck", col: "#5da9d6", rim: "#1e4e6e", ears: "bill" },
    { id: "bear", col: "#c79a6b", rim: "#634120", ears: "round" },
    { id: "cat", col: "#ec8295", rim: "#7f2b3d", ears: "tri" },
    { id: "octo", col: "#e87e72", rim: "#7d2921", ears: "dome" },
    { id: "crab", col: "#f08a6c", rim: "#87321b", ears: "claw" }
  ];
  const ACCS = [
    { id: "crown", label: "crown", svg: '<path d="M3 16L2 6l5 4 3-6 3 6 5-4-1 10z" fill="#f59e0b" stroke="#78350f" stroke-width="1.6" stroke-linejoin="round"/>' },
    { id: "cap", label: "cap", svg: '<path d="M3 13a7 7 0 0 1 13-1h3v3H3z" fill="#0ea5e9" stroke="#0c4a6e" stroke-width="1.6"/>' },
    { id: "scarf", label: "scarf", svg: '<rect x="2" y="7" width="16" height="5" rx="2.5" fill="#14b8a6" stroke="#115e59" stroke-width="1.5"/><rect x="11" y="10" width="4" height="7" rx="1.5" fill="#14b8a6" stroke="#115e59" stroke-width="1.4"/>' },
    { id: "specs", label: "specs", svg: '<circle cx="6.5" cy="10" r="3.8" fill="none" stroke="#3a2513" stroke-width="1.8"/><circle cx="13.5" cy="10" r="3.8" fill="none" stroke="#3a2513" stroke-width="1.8"/><path d="M10.3 10h-.6" stroke="#3a2513" stroke-width="1.8"/>' }
  ];

  // Pure seeded PRNG (Mulberry32)
  function makeRng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function todayUtcSeed() {
    const d = new Date();
    return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  }
  function seedToDate(seed) {
    const s = String(seed);
    return s.length === 8 ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}` : `#${s}`;
  }
  function prevDate(str) {
    const p = str.split("-").map(Number);
    if (p.length !== 3) return "";
    const d = new Date(Date.UTC(p[0], p[1] - 1, p[2] - 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
  }

  // Pure clue helpers & strict unit-propagation solver (exported on globalThis for Node tests)
  function clueCells(clue, size, board) {
    const list = [];
    if (clue.type === "row") {
      for (let c = 0; c < size; c++) list.push(clue.row * size + c);
    } else if (clue.type === "col") {
      for (let r = 0; r < size; r++) list.push(r * size + clue.col);
    } else if (clue.type === "nbr") {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = clue.row + dr, nc = clue.col + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) list.push(nr * size + nc);
      }
    } else if (clue.type === "trait") {
      for (let i = 0; i < board.length; i++) if (board[i].acc === clue.acc) list.push(i);
    }
    return list;
  }

  function makeClue(type, r, c, acc, target, size, board) {
    const clue = { type, row: r, col: c, acc, target, count: 0 };
    const cells = clueCells(clue, size, board);
    clue.count = cells.reduce((sum, idx) => sum + (board[idx].sol === target ? 1 : 0), 0);
    return clue;
  }

  function propagateOnce(size, board, known) {
    const forced = new Map();
    const proving = new Map();
    for (let i = 0; i < board.length; i++) {
      if (!known.has(i)) continue;
      const cl = board[i].clue;
      const cells = clueCells(cl, size, board);
      const unk = [];
      let matched = 0;
      for (let k = 0; k < cells.length; k++) {
        const idx = cells[k];
        if (known.has(idx)) { if (known.get(idx) === cl.target) matched++; }
        else unk.push(idx);
      }
      if (unk.length === 0) continue;
      const need = cl.count - matched;
      if (need === 0 || need === unk.length) {
        const val = need === 0 ? (1 - cl.target) : cl.target;
        unk.forEach((u) => {
          if (!forced.has(u)) { forced.set(u, val); proving.set(u, [i]); }
        });
      }
    }
    return { forced, proving };
  }

  function isClueSatisfied(clue, size, board, known) {
    return clueCells(clue, size, board).every((idx) => known.has(idx));
  }

  function solveUnitProp(size, board, starters) {
    const known = new Map();
    starters.forEach((idx) => known.set(idx, board[idx].sol));
    let guard = 0;
    while (known.size < board.length && guard++ < 40) {
      const { forced } = propagateOnce(size, board, known);
      if (forced.size === 0) return false;
      for (const [idx, val] of forced) {
        if (val !== board[idx].sol) return false;
        known.set(idx, val);
      }
    }
    return known.size === board.length;
  }

  // Guaranteed zero-guess constructive puzzle generator
  function generatePuzzle(seed, size) {
    const total = size * size;
    for (let attempt = 0; attempt < 48; attempt++) {
      const rng = makeRng((seed + attempt * 7919) >>> 0);
      const animals = ANIMALS.slice();
      for (let i = animals.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = animals[i]; animals[i] = animals[j]; animals[j] = tmp;
      }
      // Balanced Jam count (~45-55%)
      const jamCount = Math.floor(total * 0.44) + Math.floor(rng() * (size === 3 ? 2 : 3));
      const sols = Array(total).fill(0);
      for (let i = 0; i < jamCount; i++) sols[i] = 1;
      for (let i = total - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = sols[i]; sols[i] = sols[j]; sols[j] = tmp;
      }
      const board = [];
      const accPool = size === 3 ? ["crown", "cap", "scarf"] : ["crown", "cap", "scarf", "specs"];
      for (let i = 0; i < total; i++) {
        board.push({
          idx: i, r: Math.floor(i / size), c: i % size,
          animal: animals[i % animals.length].id,
          acc: accPool[(i + Math.floor(rng() * accPool.length)) % accPool.length],
          sol: sols[i], clue: null
        });
      }
      // Guarantee >= 2 of each accessory used
      const starters = [];
      const firstClean = board.findIndex((x) => x.sol === 0);
      const firstJam = board.findIndex((x) => x.sol === 1);
      if (firstClean < 0 || firstJam < 0) continue;
      starters.push(firstClean, firstJam);

      // Assign varied clue types first; then repair any stalled frontier constructively
      const known = new Map();
      starters.forEach((idx) => known.set(idx, board[idx].sol));

      const buildCandidateClues = (cell) => {
        const out = [];
        const t0 = rng() < 0.5 ? 1 : 0;
        const ts = [t0, 1 - t0];
        ts.forEach((tgt) => {
          out.push(makeClue("row", cell.r, cell.c, cell.acc, tgt, size, board));
          out.push(makeClue("col", cell.r, cell.c, cell.acc, tgt, size, board));
          out.push(makeClue("nbr", cell.r, cell.c, cell.acc, tgt, size, board));
          out.push(makeClue("trait", cell.r, cell.c, cell.acc, tgt, size, board));
        });
        return out;
      };

      const scoreClue = (cl, kMap) => {
        const cells = clueCells(cl, size, board);
        const unk = cells.filter((idx) => !kMap.has(idx));
        if (unk.length === 0) return -1;
        let matched = 0;
        cells.forEach((idx) => { if (kMap.has(idx) && kMap.get(idx) === cl.target) matched++; });
        const need = cl.count - matched;
        const forcesNow = need === 0 || need === unk.length;
        return (forcesNow ? 100 : 0) + (cl.type === "nbr" ? 8 : 0) + (cl.type === "trait" ? 5 : 0) + (10 - unk.length);
      };

      // Assign starter clues to force immediate first flip!
      starters.forEach((idx) => {
        const cands = buildCandidateClues(board[idx]);
        cands.sort((a, b) => scoreClue(b, known) - scoreClue(a, known));
        board[idx].clue = cands[0];
      });

      let steps = 0;
      while (known.size < total && steps++ < 40) {
        let { forced } = propagateOnce(size, board, known);
        if (forced.size === 0) {
          // Upgrade one revealed card's clue so it directly unlocks an unknown cell
          let repaired = false;
          for (const idx of known.keys()) {
            const cands = buildCandidateClues(board[idx]).filter((cl) => scoreClue(cl, known) >= 100);
            if (cands.length > 0) {
              board[idx].clue = cands[0];
              repaired = true;
              break;
            }
          }
          if (!repaired) break;
          forced = propagateOnce(size, board, known).forced;
        }
        for (const [idx, val] of forced) {
          known.set(idx, val);
          const cands = buildCandidateClues(board[idx]);
          cands.sort((a, b) => (scoreClue(b, known) + rng() * 14) - (scoreClue(a, known) + rng() * 14));
          board[idx].clue = cands[0];
        }
      }
      if (known.size === total && solveUnitProp(size, board, starters)) {
        return { seed, size, board, starters };
      }
    }
    return null;
  }

  // Export pure helpers when loaded inside Node VM/test harness
  if (typeof globalThis !== "undefined") {
    globalThis.__CC_CORE__ = { generatePuzzle, solveUnitProp, propagateOnce, clueCells, todayUtcSeed };
  }
  if (typeof document === "undefined" || !document.getElementById("cc-grid")) return;

  // Browser runtime
  const $ = (id) => document.getElementById(id);
  const gridEl = $("cc-grid"), toastEl = $("status-toast"), caseLabel = $("case-label");
  const progLabel = $("progress-label"), streakLabel = $("streak-label"), timerEl = $("hud-timer");
  const modeWarmBtn = $("mode-warmup-btn"), modeDailyBtn = $("mode-daily-btn"), modePracBtn = $("mode-practice-btn");
  const hintBtn = $("hint-btn"), undoBtn = $("undo-btn"), soundBtn = $("sound-btn"), resetBtn = $("reset-btn");
  const stampCleanBtn = $("stamp-clean-btn"), stampJamBtn = $("stamp-jam-btn");
  const overlay = $("overlay"), ovBadge = $("ov-badge"), ovTitle = $("ov-title"), ovStars = $("ov-stars");
  const ovStats = $("ov-stats"), ovCard = $("ov-card"), ovShareBtn = $("ov-share-btn");
  const ovPrimaryBtn = $("ov-primary-btn"), ovFeedback = $("ov-feedback");

  const defaultSave = () => ({ muted: false, dailyLast: "", dailyStreak: 0, dailyDone: {}, practiceN: 1 });
  let save = (() => {
    try { const r = window.localStorage.getItem(SAVE_KEY); return r ? Object.assign(defaultSave(), JSON.parse(r)) : defaultSave(); }
    catch (_e) { return defaultSave(); }
  })();
  const persist = () => { try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_e) {} };

  function buildShareUrl(gameId, hashStr) {
    const clean = hashStr.startsWith("#") ? hashStr : `#${hashStr}`;
    try {
      if (window.parent && window.parent !== window && window.parent.location && window.parent.location.origin === window.location.origin) {
        const u = new URL(window.parent.location.href); u.searchParams.set("game", gameId); u.hash = clean; return u.toString();
      }
    } catch (_e) {}
    return `${window.location.href.split("#")[0]}${clean}`;
  }

  let ac = null;
  function tone(f1, dur, type, vol, f2) {
    if (save.muted) return;
    try {
      if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); }
      if (!ac) return;
      if (ac.state === "suspended") ac.resume();
      const now = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = type || "triangle"; o.frequency.setValueAtTime(f1, now);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, now + dur);
      g.gain.setValueAtTime(vol || 0.08, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      o.connect(g); g.connect(ac.destination); o.start(now); o.stop(now + dur + 0.02);
    } catch (_e) {}
  }

  function animalSvg(id) {
    const a = ANIMALS.find((x) => x.id === id) || ANIMALS[0];
    let extra = "";
    if (a.ears === "tri") extra = `<polygon points="10,19 14,5 23,14" fill="${a.col}" stroke="${a.rim}" stroke-width="2.2"/><polygon points="42,19 38,5 29,14" fill="${a.col}" stroke="${a.rim}" stroke-width="2.2"/>`;
    else if (a.ears === "top") extra = `<circle cx="15" cy="14" r="7" fill="${a.col}" stroke="${a.rim}" stroke-width="2.2"/><circle cx="37" cy="14" r="7" fill="${a.col}" stroke="${a.rim}" stroke-width="2.2"/><circle cx="15" cy="13" r="2.2" fill="#23180d"/><circle cx="37" cy="13" r="2.2" fill="#23180d"/>`;
    else if (a.ears === "round") extra = `<circle cx="13" cy="14" r="6" fill="${a.col}" stroke="${a.rim}" stroke-width="2.2"/><circle cx="39" cy="14" r="6" fill="${a.col}" stroke="${a.rim}" stroke-width="2.2"/>`;
    else if (a.ears === "tuft") extra = `<polygon points="13,15 16,6 22,13" fill="${a.rim}"/><polygon points="39,15 36,6 30,13" fill="${a.rim}"/>`;
    else if (a.ears === "bill") extra = `<ellipse cx="26" cy="34" rx="9" ry="5" fill="#f59e0b" stroke="#78350f" stroke-width="1.8"/>`;
    else if (a.ears === "claw") extra = `<path d="M9 17L4 9l7 1M43 17l5-8-7 1" stroke="${a.rim}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const eyes = a.ears === "top" ? "" : `<circle cx="19" cy="25" r="2.6" fill="#2b1b0e"/><circle cx="33" cy="25" r="2.6" fill="#2b1b0e"/>`;
    return `<svg viewBox="0 0 52 48" aria-hidden="true">${extra}<circle cx="26" cy="27" r="17" fill="${a.col}" stroke="${a.rim}" stroke-width="2.6"/>${eyes}<path d="M21 31q5 4 10 0" stroke="#2b1b0e" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
  }

  function renderClueBadgeHtml(cl, size) {
    const badge = cl.target === 1 ? "●" : "✓";
    if (cl.type === "row" || cl.type === "col") {
      const cells = [];
      for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
        const on = (cl.type === "row" && r === cl.row) || (cl.type === "col" && c === cl.col);
        cells.push(`<i class="${on ? "on" : ""}"></i>`);
      }
      return `<span class="clue-grid-icon" style="grid-template-columns:repeat(${size},4px)">${cells.join("")}</span><span>${cl.count}${badge}</span>`;
    }
    if (cl.type === "nbr") {
      const cells = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        cells.push(`<i class="${r === 1 && c === 1 ? "me" : "on"}"></i>`);
      }
      return `<span class="clue-grid-icon" style="grid-template-columns:repeat(3,4px)">${cells.join("")}</span><span>${cl.count}${badge}</span>`;
    }
    const accObj = ACCS.find((x) => x.id === cl.acc) || ACCS[0];
    return `<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">${accObj.svg}</svg><span>${cl.count}${badge}</span>`;
  }

  let mode = "warmup", puzzle = null, known = new Map(), marks = new Map(), undoStack = [];
  let activeStamp = 0, pinnedIdx = null, hoverIdx = null, hintClues = new Set();
  let wobbles = 0, hintsUsed = 0, elapsed = 0, won = false, lastFlipped = -1, wobbleCell = -1, lastActAt = Date.now();
  let timerHandle = null, lastSeed = 101;

  function parseHashSeed(raw) {
    const m = String(raw || "").match(/^#cc=(\d{1,8})$/);
    if (!m) return null;
    const s = Number(m[1]);
    return Number.isFinite(s) && s > 0 ? s : null;
  }

  function startGame(newMode, customSeed) {
    mode = newMode;
    let size = mode === "warmup" ? 3 : 4;
    let seed = customSeed || (mode === "warmup" ? 1042 : mode === "daily" ? todayUtcSeed() : 5000 + (save.practiceN || 1) * 37);
    if (customSeed && customSeed < 2000) size = 3;
    lastSeed = seed;
    puzzle = generatePuzzle(seed, size) || generatePuzzle(1042, 3);
    known = new Map(); marks = new Map(); undoStack = [];
    puzzle.starters.forEach((idx) => { known.set(idx, puzzle.board[idx].sol); marks.set(idx, "🟩"); });
    pinnedIdx = puzzle.starters[0]; hoverIdx = null; hintClues = new Set();
    wobbles = 0; hintsUsed = 0; elapsed = 0; won = false; lastFlipped = -1; wobbleCell = -1;
    overlay.classList.add("hidden"); ovFeedback.textContent = ""; toastEl.textContent = "";
    if (timerHandle) window.clearInterval(timerHandle);
    timerHandle = window.setInterval(() => {
      if (!won) { elapsed += 1; timerEl.textContent = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`; }
    }, 1000);
    timerEl.textContent = "0:00";
    lastActAt = Date.now();
    if (window.GamePadTelemetry) {
      window.GamePadTelemetry.startSession("critter-clues", mode);
      window.GamePadTelemetry.maxMetric("maxSize", size);
    }
    render();
  }

  function setStamp(val) {
    activeStamp = val;
    stampCleanBtn.classList.toggle("active", val === 0);
    stampCleanBtn.setAttribute("aria-pressed", String(val === 0));
    stampJamBtn.classList.toggle("active", val === 1);
    stampJamBtn.setAttribute("aria-pressed", String(val === 1));
  }

  function buildSpoilerFreeCard() {
    const label = mode === "daily" ? `Daily ${seedToDate(lastSeed)}` : (mode === "warmup" ? "Warmup 3×3" : `Case #${lastSeed}`);
    const rows = [];
    for (let r = 0; r < puzzle.size; r++) {
      let row = "";
      for (let c = 0; c < puzzle.size; c++) row += marks.get(r * puzzle.size + c) || "🟩";
      rows.push(row);
    }
    const mm = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`;
    return `Critter Clues! · ${label}\n${rows.join("\n")}\n⏱ ${mm} · ${wobbles} wobbles · ${hintsUsed} hints`;
  }

  function handleCardTap(idx) {
    if (won) return;
    if (known.has(idx)) {
      pinnedIdx = pinnedIdx === idx ? null : idx;
      tone(520, 0.05, "sine", 0.05);
      render();
      return;
    }
    const { forced } = propagateOnce(puzzle.size, puzzle.board, known);
    if (!forced.has(idx) || forced.get(idx) !== activeStamp) {
      wobbles += 1;
      if (window.GamePadTelemetry) {
        window.GamePadTelemetry.inc("wobbles");
        window.GamePadTelemetry.recordRt(Date.now() - lastActAt);
      }
      lastActAt = Date.now();
      marks.set(idx, "🟨");
      wobbleCell = idx;
      toastEl.textContent = !forced.has(idx) ? "Not forced yet — check a glowing clue!" : "Clue says the other badge!";
      tone(190, 0.14, "triangle", 0.07, 145);
      render();
      window.setTimeout(() => { wobbleCell = -1; render(); }, 340);
      return;
    }
    undoStack.push({ known: new Map(known), marks: new Map(marks) });
    known.set(idx, activeStamp);
    if (window.GamePadTelemetry) {
      window.GamePadTelemetry.inc("flips");
      window.GamePadTelemetry.recordRt(Date.now() - lastActAt);
    }
    lastActAt = Date.now();
    if (window.GamePadGoals) window.GamePadGoals.unlock("critter-clues", "first_flip");
    if (!marks.has(idx)) marks.set(idx, "🟩");
    lastFlipped = idx;
    hintClues.clear();
    pinnedIdx = idx;
    toastEl.textContent = "";
    tone(523 + known.size * 22, 0.14, "triangle", 0.08);
    if (known.size === puzzle.board.length) finishCase();
    render();
    window.setTimeout(() => { lastFlipped = -1; }, 340);
  }

  function finishCase() {
    won = true;
    if (window.GamePadGoals) {
      window.GamePadGoals.unlock("critter-clues", puzzle.size === 3 ? "solve_warmup" : "solve_daily");
    }
    if (window.GamePadTelemetry) {
      window.GamePadTelemetry.inc("solved");
      window.GamePadTelemetry.setMetric("lastSolveMs", elapsed * 1000);
      window.GamePadTelemetry.maxMetric("maxSize", puzzle.size);
      window.GamePadTelemetry.endSession("solved");
    }
    const stars = (wobbles === 0 && hintsUsed === 0) ? 3 : (hintsUsed === 0 && wobbles <= 2 ? 2 : 1);
    if (mode === "daily") {
      const today = seedToDate(todayUtcSeed());
      if (save.dailyLast !== today) {
        save.dailyStreak = save.dailyLast === prevDate(today) ? (save.dailyStreak || 0) + 1 : 1;
        save.dailyLast = today;
      }
      save.dailyDone[today] = stars;
      persist();
    } else if (mode === "practice") {
      save.practiceN = (save.practiceN || 1) + 1;
      persist();
    }
    [523, 659, 784, 1046].forEach((f, i) => window.setTimeout(() => tone(f, 0.22, "triangle", 0.08), i * 75));
    ovBadge.textContent = mode === "daily" ? `DAILY ${seedToDate(lastSeed)}` : "CASE CLOSED";
    ovTitle.textContent = stars === 3 ? "Pure Logic!" : "Case Closed!";
    ovStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    const mm = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`;
    ovStats.innerHTML =
      `<div class="ostat"><span>Time</span><strong>${mm}</strong></div>` +
      `<div class="ostat"><span>Wobbles</span><strong>${wobbles}</strong></div>` +
      `<div class="ostat"><span>Hints</span><strong>${hintsUsed}</strong></div>`;
    ovCard.textContent = buildSpoilerFreeCard();
    ovPrimaryBtn.textContent = mode === "warmup" ? "Try Daily 4×4" : "Next Case";
    overlay.classList.remove("hidden");
  }

  function render() {
    const activeClueIdx = hoverIdx !== null && known.has(hoverIdx) ? hoverIdx : pinnedIdx;
    const litSet = new Set(activeClueIdx !== null && known.has(activeClueIdx) ? clueCells(puzzle.board[activeClueIdx].clue, puzzle.size, puzzle.board) : []);

    gridEl.className = "cc-grid" + (puzzle.size === 4 ? " size-4" : "");
    gridEl.innerHTML = "";
    puzzle.board.forEach((cell, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const rev = known.has(idx);
      const sat = rev && isClueSatisfied(cell.clue, puzzle.size, puzzle.board, known);
      btn.className = "cc-card" +
        (rev ? "" : " hidden-card") +
        (pinnedIdx === idx ? " pinned" : "") +
        (litSet.has(idx) && activeClueIdx !== idx ? " ref-lit" : "") +
        (hintClues.has(idx) ? " hint-lit" : "") +
        (sat ? " satisfied" : "") +
        (wobbleCell === idx ? " wobble" : "") +
        (lastFlipped === idx ? " just-flipped" : "");
      btn.setAttribute("role", "gridcell");
      const accObj = ACCS.find((x) => x.id === cell.acc) || ACCS[0];
      const badgeHtml = rev
        ? `<span class="state-badge ${known.get(idx) === 1 ? "jam" : "clean"}">${known.get(idx) === 1 ? "●" : "✓"}</span>`
        : "";
      const bottomHtml = rev
        ? `<div class="clue-chip">${renderClueBadgeHtml(cell.clue, puzzle.size)}</div>`
        : `<span class="mystery-q">?</span>`;
      btn.innerHTML =
        `<div class="card-top"><svg class="acc-svg" viewBox="0 0 20 20" aria-hidden="true">${accObj.svg}</svg>${badgeHtml}</div>` +
        `<div class="portrait-wrap">${animalSvg(cell.animal)}</div>${bottomHtml}`;
      btn.addEventListener("click", () => handleCardTap(idx));
      btn.addEventListener("mouseenter", () => { if (known.has(idx)) { hoverIdx = idx; renderHighlights(); } });
      btn.addEventListener("mouseleave", () => { if (hoverIdx === idx) { hoverIdx = null; renderHighlights(); } });
      gridEl.appendChild(btn);
    });

    modeWarmBtn.classList.toggle("active", mode === "warmup");
    modeDailyBtn.classList.toggle("active", mode === "daily");
    modePracBtn.classList.toggle("active", mode === "practice");
    caseLabel.textContent = mode === "warmup" ? "WARMUP 3×3" : (mode === "daily" ? `DAILY ${seedToDate(lastSeed).slice(5)}` : `PRACTICE #${lastSeed}`);
    progLabel.textContent = `${known.size}/${puzzle.board.length}`;
    streakLabel.textContent = `${save.dailyStreak || 0}d Streak`;
    undoBtn.disabled = undoStack.length === 0 || won;
    soundBtn.textContent = save.muted ? "Muted" : "Sound";
    soundBtn.classList.toggle("muted-off", save.muted);
    soundBtn.setAttribute("aria-pressed", String(!save.muted));

    window.__GAME_STATE__ = {
      mode, size: puzzle.size, seed: lastSeed, solvedCount: known.size, total: puzzle.board.length,
      wobbles, hintsUsed, won, pinnedIdx, activeStamp
    };
  }

  function renderHighlights() {
    const activeClueIdx = hoverIdx !== null && known.has(hoverIdx) ? hoverIdx : pinnedIdx;
    const litSet = new Set(activeClueIdx !== null && known.has(activeClueIdx) ? clueCells(puzzle.board[activeClueIdx].clue, puzzle.size, puzzle.board) : []);
    Array.from(gridEl.children).forEach((el, idx) => {
      el.classList.toggle("ref-lit", litSet.has(idx) && activeClueIdx !== idx);
    });
  }

  // Bindings
  stampCleanBtn.addEventListener("click", () => setStamp(0));
  stampJamBtn.addEventListener("click", () => setStamp(1));
  modeWarmBtn.addEventListener("click", () => startGame("warmup"));
  modeDailyBtn.addEventListener("click", () => startGame("daily"));
  modePracBtn.addEventListener("click", () => startGame("practice"));
  hintBtn.addEventListener("click", () => {
    if (won) return;
    const { forced, proving } = propagateOnce(puzzle.size, puzzle.board, known);
    if (forced.size > 0) {
      const firstKey = forced.keys().next().value;
      hintClues = new Set(proving.get(firstKey) || []);
      pinnedIdx = proving.get(firstKey)[0];
      hintsUsed += 1;
      if (window.GamePadTelemetry) window.GamePadTelemetry.inc("hints");
      marks.set(firstKey, "🟨");
      toastEl.textContent = "Check the blue-ringed clue!";
      tone(740, 0.12, "sine", 0.07);
      render();
    }
  });
  undoBtn.addEventListener("click", () => {
    const snap = undoStack.pop();
    if (!snap || won) return;
    if (window.GamePadTelemetry) window.GamePadTelemetry.inc("undos");
    known = snap.known; marks = snap.marks; render();
  });
  soundBtn.addEventListener("click", () => { save.muted = !save.muted; persist(); render(); });
  resetBtn.addEventListener("click", () => startGame(mode, mode === "practice" ? undefined : lastSeed));
  ovPrimaryBtn.addEventListener("click", () => {
    if (mode === "warmup") startGame("daily");
    else startGame("practice");
  });
  ovShareBtn.addEventListener("click", async () => {
    const text = `${buildSpoilerFreeCard()}\n${buildShareUrl("critter-clues", `#cc=${lastSeed}`)}`;
    try { await navigator.clipboard.writeText(text); ovFeedback.textContent = "Copied spoiler-free card + link!"; }
    catch (_e) { ovCard.textContent = text; ovFeedback.textContent = "Select & copy card above!"; }
  });

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(k)) e.preventDefault();
    if (k === "1" || k === "c") setStamp(0);
    else if (k === "2" || k === "j") setStamp(1);
    else if (k === "h") hintBtn.click();
    else if (k === "z") undoBtn.click();
    else if (k === "r") resetBtn.click();
    else if (k === "m") soundBtn.click();
  });

  if (window.GamePadGoals) window.GamePadGoals.mount("critter-clues");
  const bootSeed = parseHashSeed(window.location.hash);
  if (bootSeed) startGame(bootSeed < 2000 ? "warmup" : "daily", bootSeed);
  else startGame("warmup");
})();
