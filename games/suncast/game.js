/* SUNCAST — Dual-Shadow 3D Maple Sculpting Studio (Static HTML5, Zero CDNs)
 * 2 orthogonal walls (Left z×y, Right x×y) -> exact minimal cover sum_y max(|L_y|, |R_y|).
 * Zero-occlusion 2D Layer Slice editor synced live at 60 FPS with isometric 3D tower + ray beams.
 * Silent Shute Stealth Telemetry -> GamePadTelemetry (Admin-only, zero kid-facing metrics).
 */
(function () {
  "use strict";

  const SAVE_KEY = "gamepad_suncast_v1";

  // 14 iconic 5x5 silhouettes (every row has >=1 lit cell -> ALL 182 pairs are 100% realizable!)
  const SHAPES5 = {
    duck:     { name: "Duck",     icon: "🦆", rows: [".##..", "###..", ".#...", ".###.", ".####"] },
    rocket:   { name: "Rocket",   icon: "🚀", rows: ["..#..", ".###.", ".###.", "#####", ".#.#."] },
    heart:    { name: "Heart",    icon: "❤️", rows: [".#.#.", "#####", "#####", ".###.", "..#.."] },
    crown:    { name: "Crown",    icon: "👑", rows: ["#.#.#", "#.#.#", "#####", "#####", ".###."] },
    house:    { name: "House",    icon: "🏠", rows: ["..#..", ".###.", "#####", ".###.", ".#.#."] },
    tree:     { name: "Tree",     icon: "🌲", rows: ["..#..", ".###.", "#####", ".###.", "..#.."] },
    boat:     { name: "Boat",     icon: "⛵", rows: ["..#..", "..##.", "..###", "#####", ".###."] },
    cat:      { name: "Cat",      icon: "🐱", rows: ["#...#", "#####", "#####", ".###.", ".#.#."] },
    cup:      { name: "Cup",      icon: "☕", rows: [".#.#.", "####.", "#####", "####.", ".###."] },
    key:      { name: "Key",      icon: "🔑", rows: [".###.", ".#.#.", "..#..", "..##.", "..##."] },
    ghost:    { name: "Ghost",    icon: "👻", rows: [".###.", "#####", "#####", "#####", "#.#.#"] },
    star:     { name: "Star",     icon: "⭐", rows: ["..#..", "#####", ".###.", ".#.#.", "#...#"] },
    umbrella: { name: "Umbrella", icon: "☂️", rows: [".###.", "#####", "..#..", "..#..", ".##.."] },
    bolt:     { name: "Bolt",     icon: "⚡", rows: ["..##.", ".##..", "#####", "..##.", ".##.."] }
  };
  const SHAPE_KEYS = Object.keys(SHAPES5);

  const CAMPAIGN = [
    { id: "c1", n: 3, title: "Corner + Arch",   leftName: "Arch",   rightName: "Tower",    leftIcon: "🏛", rightIcon: "🗼",
      left: [".#.", "#.#", "###"], right: [".#.", ".#.", "###"],
      preset: [[0,0,0],[1,0,1],[2,0,2],[1,1,0],[1,1,2]] }, // 1 single tap at Layer 3 (1,2,1) wins 6/6 Minimal!
    { id: "c2", n: 3, title: "Steps + Bridge",  leftName: "Steps",  rightName: "Bridge",   leftIcon: "🪜", rightIcon: "🌉",
      left: ["#..", "##.", "###"], right: ["###", "#.#", "#.#"],
      preset: [[0,0,0],[2,0,2]] },
    { id: "c3", n: 5, pair: ["duck", "rocket"] },
    { id: "c4", n: 5, pair: ["heart", "house"] },
    { id: "c5", n: 5, pair: ["cat", "crown"] },
    { id: "c6", n: 5, pair: ["boat", "tree"] },
    { id: "c7", n: 5, pair: ["ghost", "key"] },
    { id: "c8", n: 5, pair: ["star", "umbrella"] }
  ];

  // Parse rows (row 0 = top -> y = N-1) into grid[y][idx]
  function parseMask(rows) {
    const n = rows.length;
    const m = Array.from({ length: n }, () => Array(n).fill(0));
    for (let r = 0; r < n; r++) {
      const y = n - 1 - r;
      for (let c = 0; c < n; c++) m[y][c] = rows[r][c] === "#" ? 1 : 0;
    }
    return m;
  }

  function maskToHex(m) {
    const n = m.length;
    let bits = "";
    for (let y = 0; y < n; y++) for (let c = 0; c < n; c++) bits += m[y][c] ? "1" : "0";
    return BigInt("0b" + bits).toString(16);
  }
  function hexToMask(hex, n) {
    if (!/^[0-9a-f]+$/i.test(hex)) return null;
    const total = n * n;
    const bin = BigInt("0x" + hex).toString(2).padStart(total, "0");
    if (bin.length > total) return null;
    const m = Array.from({ length: n }, () => Array(n).fill(0));
    let k = 0;
    for (let y = 0; y < n; y++) for (let c = 0; c < n; c++) m[y][c] = bin[k++] === "1" ? 1 : 0;
    return m;
  }

  function isRealizable(L, R) {
    if (!L || !R || L.length !== R.length) return false;
    for (let y = 0; y < L.length; y++) {
      const ha = L[y].some(Boolean), hb = R[y].some(Boolean);
      if (ha !== hb) return false;
    }
    return true;
  }

  // Exact bipartite minimum block count: sum_y max(|L_y|, |R_y|)
  function calcMinBlocks(L, R) {
    let sum = 0;
    for (let y = 0; y < L.length; y++) {
      const a = L[y].reduce((s, v) => s + v, 0);
      const b = R[y].reduce((s, v) => s + v, 0);
      sum += Math.max(a, b);
    }
    return sum;
  }

  function makeRng(seed) {
    let a = seed >>> 0;
    return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function todayUtcSeed() {
    const d = new Date();
    return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  }
  function dailyPairFor(seed) {
    const rng = makeRng(seed * 7919 + 13);
    const i = Math.floor(rng() * SHAPE_KEYS.length);
    let j = Math.floor(rng() * (SHAPE_KEYS.length - 1));
    if (j >= i) j += 1;
    return [SHAPE_KEYS[i], SHAPE_KEYS[j]];
  }
  function buildShareUrl(gameId, hashStr) {
    try {
      if (window.parent && window.parent !== window && window.parent.location && window.parent.location.origin === window.location.origin) {
        return window.parent.location.origin + window.parent.location.pathname + "?game=" + gameId + hashStr;
      }
    } catch (_e) {}
    return window.location.href.split("#")[0] + hashStr;
  }

  // Persistence
  function loadSave() {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (raw) return Object.assign({ solved: {}, crowns: {}, muted: false, dailyDone: {} }, JSON.parse(raw));
    } catch (_e) {}
    return { solved: {}, crowns: {}, muted: false, dailyDone: {} };
  }
  function persist() { try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_e) {} }
  const save = loadSave();

  // Audio (Warm wooden marimba knocks + harp victory arpeggio)
  let actx = null;
  const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
  function ensureAudio() {
    if (!actx && typeof window !== "undefined") {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) actx = new AC();
    }
    if (actx && actx.state === "suspended") actx.resume().catch(() => {});
  }
  function knock(y, placed) {
    if (save.muted || !actx) return;
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    const base = SCALE[Math.min(SCALE.length - 1, y)];
    o.type = placed ? "triangle" : "sine";
    o.frequency.setValueAtTime(placed ? base * 1.15 : base * 0.85, t);
    o.frequency.exponentialRampToValueAtTime(placed ? base : base * 0.55, t + 0.08);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(placed ? 0.14 : 0.09, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.14);
  }
  function chime(notes, gap) {
    if (save.muted || !actx) return;
    notes.forEach((f, i) => {
      const t = actx.currentTime + i * (gap || 0.07);
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.11, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.45);
    });
  }

  // DOM refs
  const $ = (id) => document.getElementById(id);
  const canvas = $("sc-canvas"), ctx = canvas.getContext("2d");
  const modePlayBtn = $("mode-play-btn"), modeDailyBtn = $("mode-daily-btn"), modeStudioBtn = $("mode-studio-btn");
  const pairChip = $("pair-chip"), stagesBtn = $("stages-btn"), undoBtn = $("undo-btn");
  const hintBtn = $("hint-btn"), helpBtn = $("help-btn"), soundBtn = $("sound-btn"), resetBtn = $("reset-btn");
  const blocksPill = $("blocks-pill"), xrayBtn = $("xray-btn"), spinBtn = $("spin-btn"), clearLayerBtn = $("clear-layer-btn");
  const wallHoverChip = $("wall-hover-chip");
  const starterTip = $("starter-tip"), starterTipText = $("starter-tip-text"), starterTipClose = $("starter-tip-close");
  const leftLabel = $("left-label"), rightLabel = $("right-label"), matchPill = $("match-pill");
  const topAxisTag = $("top-axis-tag"), sideAxisTag = $("side-axis-tag");
  const layerBtns = $("layer-btns"), topMarkers = $("top-markers"), sideMarkers = $("side-markers"), sliceGrid = $("slice-grid");
  const studioBar = $("studio-bar"), studioShareBtn = $("studio-share-btn"), studioClearBtn = $("studio-clear-btn");
  const stagesDrawer = $("stages-drawer"), stagesCloseBtn = $("stages-close-btn"), stagesList = $("stages-list");
  const helpDrawer = $("help-drawer"), helpCloseBtn = $("help-close-btn");
  const winOverlay = $("win-overlay"), winBadge = $("win-badge"), winTitle = $("win-title"), winCrown = $("win-crown");
  const winStats = $("win-stats"), winCard = $("win-card"), winShareBtn = $("win-share-btn"), winPngBtn = $("win-png-btn");
  const winTrimBtn = $("win-trim-btn"), winNextBtn = $("win-next-btn"), winFeedback = $("win-feedback");

  // Game state
  let mode = "play", stageIdx = 0, dailySeed = todayUtcSeed(), customMeta = null;
  let N = 5, grid = [], targetL = [], targetR = [], minBlocks = 0;
  let leftKey = null, rightKey = null, leftName = "Left", rightName = "Right", leftIcon = "L", rightIcon = "R";
  let activeY = 0, hoverCell = null, hoverWallY = null, hintCell = null, guideCell = null, undoStack = [];
  let xray = false, tipDismissed = false, nextPulseY = -1, editsThisStage = 0, lastWheelAt = 0;
  let won = false, spinAngle = 0, targetSpin = 0, autoSpin = false, prevWallL = false, prevWallR = false;
  let popMap = new Map(), particles = [], wallHits = [];
  let lastEditAt = Date.now(), lastCellKey = "", sameCellRun = 0, simT = 0;

  function makeEmptyGrid(n) {
    return Array.from({ length: n }, () => Array.from({ length: n }, () => Array(n).fill(0)));
  }
  function cloneGrid(g) { return g.map((ly) => ly.map((row) => row.slice())); }

  function computeCast(g) {
    const n = g.length;
    const L = Array.from({ length: n }, () => Array(n).fill(0));
    const R = Array.from({ length: n }, () => Array(n).fill(0));
    let count = 0;
    for (let y = 0; y < n; y++) {
      for (let z = 0; z < n; z++) {
        for (let x = 0; x < n; x++) {
          if (g[y][z][x]) { L[y][z] = 1; R[y][x] = 1; count += 1; }
        }
      }
    }
    return { L, R, count };
  }

  function wallStats(cast, target) {
    let need = 0, matched = 0, extra = 0;
    for (let y = 0; y < N; y++) {
      for (let c = 0; c < N; c++) {
        if (target[y][c]) { need += 1; if (cast[y][c]) matched += 1; }
        else if (cast[y][c]) extra += 1;
      }
    }
    return { need, matched, extra, ok: matched === need && extra === 0 };
  }

  function loadPuzzle(cfg) {
    N = cfg.n;
    targetL = cfg.L;
    targetR = cfg.R;
    leftKey = cfg.leftKey || null;
    rightKey = cfg.rightKey || null;
    leftName = cfg.leftName || "Left";
    rightName = cfg.rightName || "Right";
    leftIcon = cfg.leftIcon || "◧";
    rightIcon = cfg.rightIcon || "◨";
    grid = makeEmptyGrid(N);
    if (cfg.preset) {
      cfg.preset.forEach(([x, y, z]) => { if (grid[y] && grid[y][z]) grid[y][z][x] = 1; });
    }
    minBlocks = calcMinBlocks(targetL, targetR);
    activeY = cfg.startY !== undefined ? cfg.startY : 0;
    undoStack = []; hoverCell = null; hoverWallY = null; hintCell = null; won = false;
    guideCell = cfg.guideCell || null;
    nextPulseY = -1; editsThisStage = 0;
    autoSpin = false; spinAngle = 0; targetSpin = 0; popMap.clear(); particles = [];
    prevWallL = false; prevWallR = false; lastCellKey = ""; sameCellRun = 0;
    lastEditAt = Date.now();
    winOverlay.classList.add("hidden"); winFeedback.textContent = "";

    if (window.GamePadTelemetry && mode !== "studio") {
      window.GamePadTelemetry.startSession("suncast", mode);
      window.GamePadTelemetry.maxMetric("maxSize", N);
    }
    renderEditor();
    syncHud();
  }

  function openCampaign(idx) {
    mode = "play";
    stageIdx = ((idx % CAMPAIGN.length) + CAMPAIGN.length) % CAMPAIGN.length;
    const st = CAMPAIGN[stageIdx];
    if (st.pair) {
      const a = SHAPES5[st.pair[0]], b = SHAPES5[st.pair[1]];
      loadPuzzle({ n: 5, L: parseMask(a.rows), R: parseMask(b.rows), leftKey: st.pair[0], rightKey: st.pair[1], leftName: a.name, rightName: b.name, leftIcon: a.icon, rightIcon: b.icon, startY: 0 });
    } else {
      const startY = st.id === "c1" ? 2 : 0;
      const gCell = st.id === "c1" ? { x: 1, y: 2, z: 1 } : null;
      loadPuzzle({ n: st.n, L: parseMask(st.left), R: parseMask(st.right), leftName: st.leftName, rightName: st.rightName, leftIcon: st.leftIcon, rightIcon: st.rightIcon, preset: st.preset, startY, guideCell: gCell });
    }
  }

  function openDaily(seed) {
    mode = "daily";
    dailySeed = seed || todayUtcSeed();
    const [k1, k2] = dailyPairFor(dailySeed);
    const a = SHAPES5[k1], b = SHAPES5[k2];
    loadPuzzle({ n: 5, L: parseMask(a.rows), R: parseMask(b.rows), leftKey: k1, rightKey: k2, leftName: a.name, rightName: b.name, leftIcon: a.icon, rightIcon: b.icon, startY: 0 });
  }

  function openStudio() {
    mode = "studio";
    const blank = Array.from({ length: 5 }, () => Array(5).fill(0));
    loadPuzzle({ n: 5, L: blank, R: blank, leftName: "Left Live", rightName: "Right Live", leftIcon: "◧", rightIcon: "◨", preset: [[2,0,2],[2,1,2],[1,0,2],[3,0,2],[2,0,1],[2,0,3]], startY: 0 });
  }

  function parseBootHash(raw) {
    const mC = /#sc=c:([345]):([0-9a-f]+):([0-9a-f]+)/i.exec(raw || "");
    if (mC) {
      const n = Number(mC[1]);
      const L = hexToMask(mC[2], n), R = hexToMask(mC[3], n);
      if (isRealizable(L, R) && calcMinBlocks(L, R) > 0) {
        mode = "custom"; customMeta = { n, L, R };
        loadPuzzle({ n, L, R, leftName: "Mystery L", rightName: "Mystery R", leftIcon: "?", rightIcon: "?" });
        return true;
      }
    }
    const mD = /#sc=d:(\d{8})/.exec(raw || "");
    if (mD) { openDaily(Number(mD[1])); return true; }
    return false;
  }

  function toggleCell(x, z) {
    if (won && mode !== "studio") return;
    ensureAudio();
    const before = computeCast(grid);
    const bL = wallStats(before.L, targetL), bR = wallStats(before.R, targetR);
    const hadConflictL = before.L[activeY][z] !== targetL[activeY][z];
    const hadConflictR = before.R[activeY][x] !== targetR[activeY][x];
    const wasMatchedL = before.L[activeY][z] === targetL[activeY][z];
    const wasMatchedR = before.R[activeY][x] === targetR[activeY][x];

    undoStack.push(cloneGrid(grid));
    if (undoStack.length > 40) undoStack.shift();

    const wasLayerOk = before.L[activeY].every((v, zi) => v === targetL[activeY][zi]) && before.R[activeY].every((v, xi) => v === targetR[activeY][xi]);
    const next = grid[activeY][z][x] ? 0 : 1;
    grid[activeY][z][x] = next;
    popMap.set(`${x},${activeY},${z}`, 1);
    hintCell = null;
    guideCell = null;
    editsThisStage += 1;

    const after = computeCast(grid);
    const nowMatchedL = after.L[activeY][z] === targetL[activeY][z];
    const nowMatchedR = after.R[activeY][x] === targetR[activeY][x];

    // Honest silent telemetry (idle-capped RT <= 15s, zero UI shown to kids!)
    if (mode !== "studio" && window.GamePadTelemetry) {
      const now = Date.now();
      const dtEdit = Math.min(15000, now - lastEditAt);
      lastEditAt = now;
      if (dtEdit >= 120) window.GamePadTelemetry.recordRt(dtEdit);
      window.GamePadTelemetry.inc("edits");
      window.GamePadTelemetry.inc(next ? "placeCount" : "removeCount");
      if (hadConflictL || hadConflictR) window.GamePadTelemetry.inc("conflictResolutions");
      if ((wasMatchedL && !nowMatchedL) || (wasMatchedR && !nowMatchedR)) window.GamePadTelemetry.inc("crossAxisBreaks");
      const ck = `${x},${activeY},${z}`;
      if (ck === lastCellKey) sameCellRun += 1; else { lastCellKey = ck; sameCellRun = 1; }
      window.GamePadTelemetry.maxMetric("sameCellFlips", sameCellRun);
    }

    knock(activeY, next === 1);
    const aL = wallStats(after.L, targetL), aR = wallStats(after.R, targetR);
    const nowLayerOk = after.L[activeY].every((v, zi) => v === targetL[activeY][zi]) && after.R[activeY].every((v, xi) => v === targetR[activeY][xi]);
    if (mode !== "studio") {
      if (nowLayerOk && !wasLayerOk && !(aL.ok && aR.ok)) {
        // Softly pulse the next unfinished floor (never yank activeY unexpectedly!)
        nextPulseY = -1;
        for (let yy = 0; yy < N; yy++) {
          if (yy === activeY) continue;
          const okY = after.L[yy].every((v, zi) => v === targetL[yy][zi]) && after.R[yy].every((v, xi) => v === targetR[yy][xi]);
          if (!okY) { nextPulseY = yy; break; }
        }
      } else if (activeY === nextPulseY) {
        nextPulseY = -1;
      }
      if (aL.ok && !bL.ok) chime([392, 493.88, 587.33], 0.06);
      if (aR.ok && !bR.ok) chime([440, 554.37, 659.25], 0.06);
      if (aL.ok && aR.ok) onSolved(after.count);
    }
    prevWallL = aL.ok; prevWallR = aR.ok;
    renderEditor();
    syncHud();
  }

  function onSolved(blockCount) {
    won = true; autoSpin = true; targetSpin = Math.PI * 2;
    const isMin = blockCount <= minBlocks;
    chime([261.63, 329.63, 392.0, 493.88, 523.25, 659.25], 0.065);
    for (let i = 0; i < 32; i++) {
      particles.push({
        x: 380 + (Math.random() - 0.5) * 140, y: 270 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 200, vy: -90 - Math.random() * 140,
        life: 1.4, c: ["#f59e0b", "#2563eb", "#fde68a", "#10b981"][i % 4], r: 4 + Math.random() * 3
      });
    }
    if (window.GamePadGoals) {
      window.GamePadGoals.unlock("suncast", "first_cast");
      if (isMin) window.GamePadGoals.unlock("suncast", "sun_crown");
      if (mode === "daily") window.GamePadGoals.unlock("suncast", "daily_pair");
    }
    if (window.GamePadTelemetry) {
      window.GamePadTelemetry.inc("solved");
      if (isMin) window.GamePadTelemetry.inc("minimalWins");
      window.GamePadTelemetry.inc("blocksUsed", blockCount);
      window.GamePadTelemetry.inc("minBlocksSum", minBlocks);
      window.GamePadTelemetry.endSession(isMin ? "minimal_win" : "solved");
    }
    if (mode === "play") {
      const id = CAMPAIGN[stageIdx].id;
      save.solved[id] = true;
      if (isMin) save.crowns[id] = true;
      persist();
    } else if (mode === "daily") {
      save.dailyDone[String(dailySeed)] = isMin ? 2 : 1;
      persist();
    }

    const hash = mode === "daily" ? `#sc=d:${dailySeed}` : (mode === "custom" ? `#sc=c:${N}:${maskToHex(targetL)}:${maskToHex(targetR)}` : "");
    const url = hash ? buildShareUrl("suncast", hash) : buildShareUrl("suncast", "");
    const card = `☀️ SUNCAST ${mode === "daily" ? "#" + dailySeed : "· " + leftName + " + " + rightName}\n${leftIcon} + ${rightIcon} · ${blockCount}/${minBlocks} blocks ${isMin ? "☀️ Minimal!" : "✓"}\n${url}`;
    winBadge.textContent = isMin ? "MINIMAL-BLOCK MASTER!" : "DUAL SHADOW MATCH!";
    winTitle.textContent = `${leftIcon} ${leftName} + ${rightIcon} ${rightName}`;
    winCrown.textContent = isMin ? "☀️" : "✨";
    winStats.innerHTML =
      `<div class="sc-stat"><span>Blocks</span><strong>${blockCount}</strong></div>` +
      `<div class="sc-stat"><span>Minimal</span><strong>${minBlocks}</strong></div>` +
      `<div class="sc-stat"><span>Crown</span><strong>${isMin ? "Gold" : "Open"}</strong></div>`;
    winCard.textContent = card;
    winTrimBtn.classList.toggle("hidden", isMin);
    winNextBtn.textContent = mode === "play" ? (stageIdx + 1 < CAMPAIGN.length ? "Next Sculpture" : "Replay Gallery") : "Try Campaign";
    window.setTimeout(() => { if (won) winOverlay.classList.remove("hidden"); }, 650);
  }

  function findRayHint() {
    if (won || mode === "studio") return;
    const { L, R } = computeCast(grid);
    // Find first layer with missing shadow cell, suggest intersection or removal
    for (let y = 0; y < N; y++) {
      const missZ = []; const missX = [];
      for (let z = 0; z < N; z++) if (targetL[y][z] && !L[y][z]) missZ.push(z);
      for (let x = 0; x < N; x++) if (targetR[y][x] && !R[y][x]) missX.push(x);
      if (missZ.length || missX.length) {
        const z = missZ.length ? missZ[0] : Math.max(0, targetL[y].indexOf(1));
        const x = missX.length ? missX[0] : Math.max(0, targetR[y].indexOf(1));
        activeY = y; hintCell = { x, y, z };
        if (window.GamePadTelemetry) window.GamePadTelemetry.inc("sliceSwitches");
        renderEditor(); syncHud(); return;
      }
      for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
        if (grid[y][z][x] && (!targetL[y][z] || !targetR[y][x])) {
          activeY = y; hintCell = { x, y, z };
          renderEditor(); syncHud(); return;
        }
      }
    }
  }

  function renderEditor() {
    const { L, R, count } = computeCast(grid);
    const sL = wallStats(L, targetL), sR = wallStats(R, targetR);

    leftLabel.textContent = `${leftIcon} ${leftName}`;
    rightLabel.textContent = `${rightIcon} ${rightName}`;
    if (topAxisTag) topAxisTag.textContent = `▲ ${rightIcon} ${rightName}`;
    if (sideAxisTag) sideAxisTag.textContent = "◄";
    if (starterTip && starterTipText) {
      const showTip = !tipDismissed && mode === "play" && stageIdx <= 1 && !won;
      starterTip.classList.toggle("hidden", !showTip);
      if (showTip) {
        starterTipText.innerHTML = stageIdx === 0
          ? `One block casts <strong>both</strong> walls — tap the glowing square!`
          : `Ride the <strong>5→1 floor stack</strong> (or ↑/↓ &amp; wall clicks) to match every row.`;
      }
    }
    matchPill.textContent = mode === "studio" ? `${count} blocks live` : `${sL.matched}/${sL.need} · ${sR.matched}/${sR.need}`;
    blocksPill.textContent = mode === "studio" ? `Studio · ${count} blocks` : `${count} / ${minBlocks} min`;
    undoBtn.disabled = undoStack.length === 0 || (won && mode !== "studio");
    hintBtn.classList.toggle("hidden", mode === "studio");
    studioBar.classList.toggle("hidden", mode !== "studio");

    // Vertical elevator stack (TOP = N down to BASE = 1, matching 3D tower height!)
    layerBtns.innerHTML = "";
    for (let y = N - 1; y >= 0; y--) {
      const btn = document.createElement("button");
      btn.type = "button";
      const lExtra = L[y].some((v, z) => !targetL[y][z] && v);
      const lMiss = L[y].some((v, z) => targetL[y][z] && !v);
      const rExtra = R[y].some((v, x) => !targetR[y][x] && v);
      const rMiss = R[y].some((v, x) => targetR[y][x] && !v);
      const lState = mode === "studio" ? (L[y].some(Boolean) ? "ok" : "idle") : (lExtra ? "extra" : (lMiss ? "miss" : "ok"));
      const rState = mode === "studio" ? (R[y].some(Boolean) ? "ok" : "idle") : (rExtra ? "extra" : (rMiss ? "miss" : "ok"));
      const ok = mode !== "studio" && lState === "ok" && rState === "ok";
      btn.className = "sc-layer-btn" + (y === activeY ? " active" : "") + (ok ? " layer-ok" : "") +
        (hintCell && hintCell.y === y ? " hint-pulse" : "") + (nextPulseY === y && y !== activeY ? " next-pulse" : "");
      btn.innerHTML = `<span class="ev-dot l ${lState}" aria-hidden="true"></span><span class="ev-num">${y + 1}</span><span class="ev-dot r ${rState}" aria-hidden="true"></span>`;
      btn.setAttribute("aria-label", `Height layer ${y + 1}, left ${lState}, right ${rState}`);
      btn.addEventListener("click", () => {
        if (activeY !== y) {
          activeY = y;
          if (nextPulseY === y) nextPulseY = -1;
          if (window.GamePadTelemetry && mode !== "studio") window.GamePadTelemetry.inc("sliceSwitches");
          renderEditor(); syncHud();
        }
      });
      layerBtns.appendChild(btn);
    }

    const cellPx = N === 5 ? 46 : 58;
    // Top axis markers (Right wall X)
    topMarkers.style.gridTemplateColumns = `repeat(${N}, ${cellPx}px)`;
    topMarkers.innerHTML = "";
    for (let x = 0; x < N; x++) {
      const m = document.createElement("div");
      const need = targetR[activeY][x], got = R[activeY][x];
      if (mode === "studio") { m.className = "sc-marker r-axis " + (got ? "ok-on" : "ok-off"); m.textContent = got ? "■" : "·"; }
      else if (need && got) { m.className = "sc-marker r-axis ok-on"; m.textContent = "✓"; }
      else if (need && !got) { m.className = "sc-marker r-axis miss"; m.textContent = "○"; }
      else if (!need && got) { m.className = "sc-marker extra"; m.textContent = "✕"; }
      else { m.className = "sc-marker ok-off"; m.textContent = "·"; }
      topMarkers.appendChild(m);
    }

    // Side axis markers (Left wall Z)
    sideMarkers.style.gridTemplateRows = `repeat(${N}, ${cellPx}px)`;
    sideMarkers.innerHTML = "";
    for (let z = 0; z < N; z++) {
      const m = document.createElement("div");
      const need = targetL[activeY][z], got = L[activeY][z];
      if (mode === "studio") { m.className = "sc-marker " + (got ? "ok-on" : "ok-off"); m.textContent = got ? "■" : "·"; }
      else if (need && got) { m.className = "sc-marker ok-on"; m.textContent = "✓"; }
      else if (need && !got) { m.className = "sc-marker miss"; m.textContent = "○"; }
      else if (!need && got) { m.className = "sc-marker extra"; m.textContent = "✕"; }
      else { m.className = "sc-marker ok-off"; m.textContent = "·"; }
      sideMarkers.appendChild(m);
    }

    // 2D Zero-Occlusion Slice Grid
    sliceGrid.style.gridTemplateColumns = `repeat(${N}, ${cellPx}px)`;
    sliceGrid.innerHTML = "";
    for (let z = 0; z < N; z++) {
      for (let x = 0; x < N; x++) {
        const b = document.createElement("button");
        b.type = "button";
        const filled = grid[activeY][z][x] === 1;
        const below = activeY > 0 && grid[activeY - 1][z][x] === 1;
        const conflict = mode !== "studio" && filled && (!targetL[activeY][z] || !targetR[activeY][x]);
        const isHi = hoverCell && (hoverCell.x === x || hoverCell.z === z);
        const isHint = hintCell && hintCell.y === activeY && hintCell.x === x && hintCell.z === z;
        const isGuide = guideCell && guideCell.y === activeY && editsThisStage === 0;
        const isGuideTgt = isGuide && guideCell.x === x && guideCell.z === z;
        const isGuideRow = isGuide && guideCell.z === z && !isGuideTgt;
        const isGuideCol = isGuide && guideCell.x === x && !isGuideTgt;
        b.style.width = `${cellPx}px`; b.style.height = `${cellPx}px`;
        b.className = "sc-cell" + (filled ? " filled" : "") + (below ? " below-ghost" : "") +
          (conflict ? " conflict" : "") + (isHi ? " ray-hi" : "") + (isHint ? " hint-hi" : "") +
          (isGuideTgt ? " guide-target" : (isGuideRow ? " guide-row" : (isGuideCol ? " guide-col" : "")));
        b.setAttribute("role", "gridcell");
        b.setAttribute("aria-label", `Layer ${activeY + 1}, row ${z + 1}, column ${x + 1}, ${filled ? "block placed" : "empty"}`);
        b.addEventListener("pointerenter", () => { hoverCell = { x, y: activeY, z }; Array.from(sliceGrid.children).forEach((el, idx) => el.classList.toggle("ray-hi", (idx % N) === x || Math.floor(idx / N) === z)); });
        b.addEventListener("pointerleave", () => { if (hoverCell && hoverCell.x === x && hoverCell.z === z) { hoverCell = null; Array.from(sliceGrid.children).forEach((el) => el.classList.remove("ray-hi")); } });
        b.addEventListener("click", () => toggleCell(x, z));
        sliceGrid.appendChild(b);
      }
    }
  }

  function syncHud() {
    modePlayBtn.classList.toggle("active", mode === "play");
    modeDailyBtn.classList.toggle("active", mode === "daily");
    modeStudioBtn.classList.toggle("active", mode === "studio");
    pairChip.textContent = mode === "play" ? `${stageIdx + 1}/${CAMPAIGN.length}` : (mode === "daily" ? "DAILY" : (mode === "custom" ? "CUSTOM" : "STUDIO"));
    soundBtn.textContent = save.muted ? "Muted" : "Sound";
    soundBtn.classList.toggle("muted-off", !!save.muted);
    soundBtn.setAttribute("aria-pressed", String(!save.muted));
    spinBtn.classList.toggle("active", autoSpin || Math.abs(targetSpin) > 0.01);
    if (xrayBtn) { xrayBtn.classList.toggle("active", xray); xrayBtn.setAttribute("aria-pressed", String(xray)); }
    const { L, R, count } = computeCast(grid);
    const sL = wallStats(L, targetL), sR = wallStats(R, targetR);
    window.__GAME_STATE__ = {
      mode, stageIdx, n: N, activeY, xray, blocks: count, minBlocks,
      leftMatched: sL.matched, leftNeed: sL.need, rightMatched: sR.matched, rightNeed: sR.need,
      leftOk: sL.ok, rightOk: sR.ok, won
    };
  }

  // ---- Isometric 3D Gallery Renderer (Painter's Algorithm + Pattern-Coded Shadow Walls) ----
  const CW = 760, CH = 580;
  function iso(x, y, z, angle, cx, cy, ux, uy, uz) {
    const mid = (N - 1) / 2;
    const rx = (x - mid) * Math.cos(angle) - (z - mid) * Math.sin(angle);
    const rz = (x - mid) * Math.sin(angle) + (z - mid) * Math.cos(angle);
    return [cx + (rx - rz) * ux, cy + (rx + rz) * uy - y * uz];
  }

  function drawPoly(pts, fill, stroke, lw) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.4; ctx.stroke(); }
  }

  function drawWallPixel(pts, need, got, isRight, isHi) {
    const baseOk = isRight ? "#2563eb" : "#d97706";
    const baseEdge = isRight ? "#1e3a8a" : "#78350f";
    if (mode === "studio") {
      drawPoly(pts, got ? baseOk : "rgba(255,255,255,0.45)", got ? baseEdge : "rgba(180,155,120,0.4)", 1.3);
      return;
    }
    if (need && got) {
      drawPoly(pts, baseOk, baseEdge, isHi ? 2.8 : 1.5);
    } else if (need && !got) {
      drawPoly(pts, isRight ? "rgba(219,234,254,0.68)" : "rgba(254,243,199,0.72)", baseOk, 2);
      const cx = (pts[0][0] + pts[2][0]) / 2, cy = (pts[0][1] + pts[2][1]) / 2;
      ctx.save();
      ctx.strokeStyle = baseEdge; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.arc(cx, cy, 4.4, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    } else if (!need && got) {
      drawPoly(pts, "#fee2dc", "#b91c1c", 1.8);
      const lx = (a, b, t) => a[0] + (b[0] - a[0]) * t;
      const ly = (a, b, t) => a[1] + (b[1] - a[1]) * t;
      ctx.save(); ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(lx(pts[0], pts[2], 0.22), ly(pts[0], pts[2], 0.22));
      ctx.lineTo(lx(pts[0], pts[2], 0.78), ly(pts[0], pts[2], 0.78));
      ctx.moveTo(lx(pts[1], pts[3], 0.22), ly(pts[1], pts[3], 0.22));
      ctx.lineTo(lx(pts[1], pts[3], 0.78), ly(pts[1], pts[3], 0.78));
      ctx.stroke();
      ctx.restore();
    } else {
      drawPoly(pts, "rgba(255,255,255,0.28)", "rgba(180,158,128,0.28)", 1);
    }
    if (isHi) drawPoly(pts, "rgba(255,255,255,0.25)", "#1e293b", 2.5);
  }

  function drawShapeFlair(wallKey, wallOriginFn) {
    // Charming illustrated micro-detail inside ALL 14 solved shadow silhouettes!
    const mid = 0.46;
    const dot = (c, r, rad, col) => {
      const [px, py] = wallOriginFn(c, r);
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
    };
    if (wallKey === "duck") { dot(1 + mid, 4 + mid, 4.5, "#fff8ea"); dot(0.35, 3.45, 2.8, "#f59e0b"); }
    else if (wallKey === "rocket") { dot(2 + mid, 2.3 + mid, 5.5, "#eef5fc"); dot(2 + mid, 0.25, 5 + Math.sin(simT * 10) * 1.4, "#f59e0b"); }
    else if (wallKey === "heart") { dot(1.3, 3.45, 3.2, "#ffe4e6"); dot(3.6, 3.3, 2.2, "#ffe4e6"); }
    else if (wallKey === "crown") { dot(0.5, 2.1, 3.0, "#fef08a"); dot(2.5, 2.1, 3.4, "#fde047"); dot(4.5, 2.1, 3.0, "#fef08a"); }
    else if (wallKey === "house") { dot(2.46, 0.65, 4.6, "#fef3c7"); dot(3.45, 2.45, 3.0, "#fef3c7"); }
    else if (wallKey === "tree") { dot(2.46, 4.46, 4.2, "#fde047"); dot(1.6, 2.5, 2.6, "#fef3c7"); dot(3.3, 1.5, 2.6, "#fca5a5"); }
    else if (wallKey === "boat") { dot(2.9, 2.7, 3.0, "#fff8ea"); dot(2.46, 0.55, 2.8, "#bae6fd"); }
    else if (wallKey === "cat") { dot(1.5, 3.2, 3.8, "#fffaf1"); dot(3.5, 3.2, 3.8, "#fffaf1"); dot(2.5, 2.45, 2.3, "#fecdd3"); }
    else if (wallKey === "cup") { dot(1.46, 4.45, 2.4, "#fffaf1"); dot(3.46, 4.45, 2.4, "#fffaf1"); dot(2.0, 2.45, 3.2, "#fef3c7"); }
    else if (wallKey === "key") { dot(2.46, 3.46, 3.8, "#fef3c7"); }
    else if (wallKey === "ghost") { dot(1.5, 3.2, 3.8, "#fffaf1"); dot(3.5, 3.2, 3.8, "#fffaf1"); dot(1.0, 2.3, 2.1, "#fecdd3"); dot(4.0, 2.3, 2.1, "#fecdd3"); }
    else if (wallKey === "star") { dot(2.46, 2.7, 4.2, "#fffbeb"); }
    else if (wallKey === "umbrella") { dot(1.3, 3.5, 2.6, "#e0f2fe"); dot(2.5, 3.8, 2.8, "#e0f2fe"); dot(3.7, 3.5, 2.6, "#e0f2fe"); }
    else if (wallKey === "bolt") { dot(2.5, 2.46, 3.8, "#fef9c3"); }
  }

  function render3D() {
    ctx.clearRect(0, 0, CW, CH);
    // Warm sunlit gallery backdrop
    const bg = ctx.createLinearGradient(0, 0, CW, CH);
    bg.addColorStop(0, "#fdf8ef"); bg.addColorStop(1, "#f0e1c6");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, CW, CH);

    const ux = N === 5 ? 40 : 54, uy = ux * 0.48, uz = N === 5 ? 44 : 58;
    const cx = CW / 2, cy = N === 5 ? 365 : 345;
    const { L, R } = computeCast(grid);
    const sL = wallStats(L, targetL), sR = wallStats(R, targetR);
    wallHits = [];

    // Keep BOTH glowing shadow walls visible during Victory autoSpin reveal!
    const wallsInteractive = !won && Math.abs(Math.sin(spinAngle)) < 0.25 && !autoSpin;
    const showWalls = won || wallsInteractive;
    const wallDist = N + 0.35;
    if (showWalls) {
      // Back-Left Wall (x = -0.9, z = 0..N, y = 0..N)
      const wl = [
        iso(-0.9, 0, 0, 0, cx, cy, ux, uy, uz),
        iso(-0.9, 0, N - 0.04, 0, cx, cy, ux, uy, uz),
        iso(-0.9, N, N - 0.04, 0, cx, cy, ux, uy, uz),
        iso(-0.9, N, 0, 0, cx, cy, ux, uy, uz)
      ];
      drawPoly(wl, sL.ok && mode !== "studio" ? "#fef3c7" : "#f9eedb", "#c5a97e", 2.5);

      // Back-Right Wall (z = -0.9, x = 0..N, y = 0..N)
      const wr = [
        iso(0, 0, -0.9, 0, cx, cy, ux, uy, uz),
        iso(N - 0.04, 0, -0.9, 0, cx, cy, ux, uy, uz),
        iso(N - 0.04, N, -0.9, 0, cx, cy, ux, uy, uz),
        iso(0, N, -0.9, 0, cx, cy, ux, uy, uz)
      ];
      drawPoly(wr, sR.ok && mode !== "studio" ? "#dbeafe" : "#e8f0f9", "#9ab4d2", 2.5);

      // Subtle glowing victory projection beams connecting rotating tower -> both solved walls!
      if (won) {
        const ctr = iso((N - 1) / 2, N * 0.48, (N - 1) / 2, 0, cx, cy, ux, uy, uz);
        drawPoly([ctr, wl[1], wl[2]], "rgba(245, 158, 11, 0.14)", null, 0);
        drawPoly([ctr, wr[1], wr[2]], "rgba(37, 99, 235, 0.12)", null, 0);
      }

      // Draw pixel cells on Left Wall (clickable to jump to Layer y when editing!)
      for (let y = 0; y < N; y++) {
        for (let z = 0; z < N; z++) {
          const pts = [
            iso(-0.88, y, z, 0, cx, cy, ux, uy, uz),
            iso(-0.88, y, z + 0.92, 0, cx, cy, ux, uy, uz),
            iso(-0.88, y + 0.92, z + 0.92, 0, cx, cy, ux, uy, uz),
            iso(-0.88, y + 0.92, z, 0, cx, cy, ux, uy, uz)
          ];
          const isHi = hoverCell && hoverCell.y === y && hoverCell.z === z;
          drawWallPixel(pts, targetL[y][z], L[y][z], false, isHi);
          if (wallsInteractive) wallHits.push({ wall: "L", y, c: z, pts });
        }
      }
      // Draw pixel cells on Right Wall
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          const pts = [
            iso(x, y, -0.88, 0, cx, cy, ux, uy, uz),
            iso(x + 0.92, y, -0.88, 0, cx, cy, ux, uy, uz),
            iso(x + 0.92, y + 0.92, -0.88, 0, cx, cy, ux, uy, uz),
            iso(x, y + 0.92, -0.88, 0, cx, cy, ux, uy, uz)
          ];
          const isHi = hoverCell && hoverCell.y === y && hoverCell.x === x;
          drawWallPixel(pts, targetR[y][x], R[y][x], true, isHi);
          if (wallsInteractive) wallHits.push({ wall: "R", y, c: x, pts });
        }
      }

      if (sL.ok && mode !== "studio" && leftKey) {
        drawShapeFlair(leftKey, (z, y) => iso(-0.85, y, z, 0, cx, cy, ux, uy, uz));
      }
      if (sR.ok && mode !== "studio" && rightKey) {
        drawShapeFlair(rightKey, (x, y) => iso(x, y, -0.85, 0, cx, cy, ux, uy, uz));
      }

      // Glowing horizontal Layer Scanner band across BOTH 3D shadow walls!
      if (!won) {
        const drawBand = (yRow, strokeCol, fillCol, lw) => {
          const bL = [
            iso(-0.86, yRow, -0.02, 0, cx, cy, ux, uy, uz),
            iso(-0.86, yRow, N - 0.04, 0, cx, cy, ux, uy, uz),
            iso(-0.86, yRow + 0.94, N - 0.04, 0, cx, cy, ux, uy, uz),
            iso(-0.86, yRow + 0.94, -0.02, 0, cx, cy, ux, uy, uz)
          ];
          const bR = [
            iso(-0.02, yRow, -0.86, 0, cx, cy, ux, uy, uz),
            iso(N - 0.04, yRow, -0.86, 0, cx, cy, ux, uy, uz),
            iso(N - 0.04, yRow + 0.94, -0.86, 0, cx, cy, ux, uy, uz),
            iso(-0.02, yRow + 0.94, -0.86, 0, cx, cy, ux, uy, uz)
          ];
          drawPoly(bL, fillCol, strokeCol, lw);
          drawPoly(bR, fillCol, strokeCol, lw);
        };
        drawBand(activeY, "#2c2419", "rgba(254, 243, 199, 0.14)", 2.8);
        if (hoverWallY !== null && hoverWallY !== activeY) {
          drawBand(hoverWallY, "rgba(217, 119, 6, 0.85)", "rgba(254, 240, 138, 0.22)", 2.2);
        }
      }
      void wallDist;
    }

    // Pedestal base floor diamond
    const fl = [
      iso(-0.5, 0, -0.5, spinAngle, cx, cy, ux, uy, uz),
      iso(N - 0.5, 0, -0.5, spinAngle, cx, cy, ux, uy, uz),
      iso(N - 0.5, 0, N - 0.5, spinAngle, cx, cy, ux, uy, uz),
      iso(-0.5, 0, N - 0.5, spinAngle, cx, cy, ux, uy, uz)
    ];
    drawPoly(fl, "#e7d2ae", "#b7996e", 2.2);

    // Subtle floor grid + active layer plane outline!
    ctx.strokeStyle = "rgba(133,88,40,0.22)"; ctx.lineWidth = 1;
    for (let i = 0; i <= N; i++) {
      const a = iso(i - 0.5, 0, -0.5, spinAngle, cx, cy, ux, uy, uz);
      const b = iso(i - 0.5, 0, N - 0.5, spinAngle, cx, cy, ux, uy, uz);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      const c = iso(-0.5, 0, i - 0.5, spinAngle, cx, cy, ux, uy, uz);
      const d = iso(N - 0.5, 0, i - 0.5, spinAngle, cx, cy, ux, uy, uz);
      ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke();
    }

    // Depth-sorted voxels (painter's algorithm around active spin angle)
    const cubes = [];
    for (let y = 0; y < N; y++) {
      for (let z = 0; z < N; z++) {
        for (let x = 0; x < N; x++) {
          if (!grid[y][z][x]) continue;
          const mid = (N - 1) / 2;
          const rx = (x - mid) * Math.cos(spinAngle) - (z - mid) * Math.sin(spinAngle);
          const rz = (x - mid) * Math.sin(spinAngle) + (z - mid) * Math.cos(spinAngle);
          cubes.push({ x, y, z, depth: rx + rz + y * 0.01 });
        }
      }
    }
    cubes.sort((a, b) => a.depth - b.depth);

    const drawSlicePlane = () => {
      if (won) return;
      const ly = [
        iso(-0.5, activeY + 0.03, -0.5, spinAngle, cx, cy, ux, uy, uz),
        iso(N - 0.5, activeY + 0.03, -0.5, spinAngle, cx, cy, ux, uy, uz),
        iso(N - 0.5, activeY + 0.03, N - 0.5, spinAngle, cx, cy, ux, uy, uz),
        iso(-0.5, activeY + 0.03, N - 0.5, spinAngle, cx, cy, ux, uy, uz)
      ];
      ctx.save();
      drawPoly(ly, "rgba(254, 240, 138, 0.22)", "rgba(180, 83, 9, 0.72)", 2);
      ctx.restore();
    };

    const lowerCubes = cubes.filter((c) => c.y < activeY);
    const upperCubes = cubes.filter((c) => c.y >= activeY);

    const drawOneCube = (cb) => {
      const k = `${cb.x},${cb.y},${cb.z}`;
      const pop = popMap.get(k) || 0;
      const sc = 1 + Math.sin(pop * Math.PI) * 0.14;
      const isAct = cb.y === activeY && !won;
      const isAbove = xray && !won && cb.y > activeY;
      const isHover = hoverCell && hoverCell.x === cb.x && hoverCell.y === cb.y && hoverCell.z === cb.z;
      const x0 = cb.x - 0.44 * sc, x1 = cb.x + 0.44 * sc;
      const z0 = cb.z - 0.44 * sc, z1 = cb.z + 0.44 * sc;
      const y0 = cb.y, y1 = cb.y + 0.9 * sc;
      const p000 = iso(x0, y0, z0, spinAngle, cx, cy, ux, uy, uz);
      const p100 = iso(x1, y0, z0, spinAngle, cx, cy, ux, uy, uz);
      const p101 = iso(x1, y0, z1, spinAngle, cx, cy, ux, uy, uz);
      const p001 = iso(x0, y0, z1, spinAngle, cx, cy, ux, uy, uz);
      const p010 = iso(x0, y1, z0, spinAngle, cx, cy, ux, uy, uz);
      const p110 = iso(x1, y1, z0, spinAngle, cx, cy, ux, uy, uz);
      const p111 = iso(x1, y1, z1, spinAngle, cx, cy, ux, uy, uz);
      const p011 = iso(x0, y1, z1, spinAngle, cx, cy, ux, uy, uz);

      // Draw all 3 camera-facing faces cleanly across full 360° turntable rotation!
      ctx.save();
      if (isAbove) ctx.globalAlpha = 0.22;
      const cTop = isHover ? "#ffe596" : (isAct ? "#fde68a" : "#ebd09c");
      const cSideA = isHover ? "#f5b841" : (isAct ? "#e6a94e" : "#cf9a5a");
      const cSideB = isHover ? "#d98c1e" : (isAct ? "#c78228" : "#ad783d");
      const edge = isHover ? "#78350f" : (isAct ? "#78350f" : "#7c5224");
      const sideFaces = [
        { pts: [p001, p101, p111, p011], fill: cSideA, d: p001[1] + p101[1] },
        { pts: [p100, p101, p111, p110], fill: cSideB, d: p100[1] + p101[1] },
        { pts: [p000, p001, p011, p010], fill: cSideB, d: p000[1] + p001[1] },
        { pts: [p000, p100, p110, p010], fill: cSideA, d: p000[1] + p100[1] }
      ].sort((a, b) => a.d - b.d).slice(2);
      sideFaces.forEach((f) => drawPoly(f.pts, f.fill, edge, isAbove ? 1 : 1.4));
      drawPoly([p010, p110, p111, p011], cTop, edge, isAbove ? 1 : 1.4);
      ctx.restore();
    };

    lowerCubes.forEach(drawOneCube);
    drawSlicePlane();
    upperCubes.forEach(drawOneCube);

    // Stage 1 / hover guide rays in 3D space!
    const focusCell = hoverCell || (guideCell && guideCell.y === activeY && editsThisStage === 0 ? guideCell : null);
    if (focusCell && showWalls) {
      const hp = iso(focusCell.x, focusCell.y + 0.45, focusCell.z, 0, cx, cy, ux, uy, uz);
      const lp = iso(-0.85, focusCell.y + 0.45, focusCell.z + 0.45, 0, cx, cy, ux, uy, uz);
      const rp = iso(focusCell.x + 0.45, focusCell.y + 0.45, -0.85, 0, cx, cy, ux, uy, uz);
      ctx.save(); ctx.setLineDash([4, 4]); ctx.lineWidth = 2.4;
      ctx.strokeStyle = "rgba(217,119,6,0.85)";
      ctx.beginPath(); ctx.moveTo(hp[0], hp[1]); ctx.lineTo(lp[0], lp[1]); ctx.stroke();
      ctx.strokeStyle = "rgba(37,99,235,0.82)";
      ctx.beginPath(); ctx.moveTo(hp[0], hp[1]); ctx.lineTo(rp[0], rp[1]); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "rgba(255,229,140,0.72)"; ctx.strokeStyle = "#92400e"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(hp[0], hp[1], 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Wall headings & confetti
    if (showWalls) {
      ctx.font = "800 13px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = "#92400e";
      ctx.fillText(`${leftIcon} ${leftName}${sL.ok && mode !== "studio" ? " ✓" : ""}`, 195, 58);
      ctx.fillStyle = "#1e40af";
      ctx.fillText(`${rightIcon} ${rightName}${sR.ok && mode !== "studio" ? " ✓" : ""}`, CW - 195, 58);
    }
    particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function pointInPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  }

  function stepLayer(delta) {
    const next = Math.max(0, Math.min(N - 1, activeY + delta));
    if (next !== activeY) {
      activeY = next;
      if (nextPulseY === next) nextPulseY = -1;
      if (window.GamePadTelemetry && mode !== "studio") window.GamePadTelemetry.inc("sliceSwitches");
      renderEditor(); syncHud();
    }
  }

  function wallHitAt(e) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / CW, rect.height / CH);
    const ox = rect.left + (rect.width - CW * scale) / 2;
    const oy = rect.top + (rect.height - CH * scale) / 2;
    const px = (e.clientX - ox) / scale, py = (e.clientY - oy) / scale;
    for (let i = wallHits.length - 1; i >= 0; i--) {
      if (pointInPoly(px, py, wallHits[i].pts)) return wallHits[i];
    }
    return null;
  }

  canvas.addEventListener("pointermove", (e) => {
    const wh = wallHitAt(e);
    hoverWallY = wh ? wh.y : null;
    if (wallHoverChip) {
      if (wh && !won) {
        wallHoverChip.textContent = wh.y === activeY ? `Layer ${wh.y + 1} (active)` : `Jump to Layer ${wh.y + 1}`;
        wallHoverChip.classList.remove("hidden");
      } else {
        wallHoverChip.classList.add("hidden");
      }
    }
  });
  canvas.addEventListener("pointerleave", () => {
    hoverWallY = null;
    if (wallHoverChip) wallHoverChip.classList.add("hidden");
  });
  canvas.addEventListener("pointerdown", (e) => {
    const wh = wallHitAt(e);
    if (!wh) return;
    activeY = wh.y;
    hoverCell = wh.wall === "L" ? { x: 0, y: wh.y, z: wh.c } : { x: wh.c, y: wh.y, z: 0 };
    if (nextPulseY === wh.y) nextPulseY = -1;
    if (window.GamePadTelemetry && mode !== "studio") window.GamePadTelemetry.inc("sliceSwitches");
    renderEditor(); syncHud();
  });
  const onWheelLayer = (e) => {
    const now = Date.now();
    if (now - lastWheelAt < 110 || Math.abs(e.deltaY) < 6) return;
    e.preventDefault();
    lastWheelAt = now;
    stepLayer(e.deltaY < 0 ? 1 : -1);
  };
  canvas.addEventListener("wheel", onWheelLayer, { passive: false });
  sliceGrid.addEventListener("wheel", onWheelLayer, { passive: false });

  function renderStagesDrawer() {
    stagesList.innerHTML = "";
    CAMPAIGN.forEach((st, i) => {
      const b = document.createElement("button");
      b.type = "button";
      const icon = st.pair ? `${SHAPES5[st.pair[0]].icon}${SHAPES5[st.pair[1]].icon}` : `${st.leftIcon}${st.rightIcon}`;
      const label = st.pair ? `${SHAPES5[st.pair[0]].name} + ${SHAPES5[st.pair[1]].name}` : st.title;
      const crown = save.crowns[st.id] ? "☀️ Minimal" : (save.solved[st.id] ? "✓ Solved" : `${st.n}×${st.n}`);
      b.className = "sc-stage-tile" + (mode === "play" && stageIdx === i ? " active" : "");
      b.innerHTML = `<span class="st-ico">${icon}</span>${label}<span class="st-stars">${crown}</span>`;
      b.addEventListener("click", () => { stagesDrawer.classList.add("hidden"); openCampaign(i); });
      stagesList.appendChild(b);
    });
  }

  // Bindings
  modePlayBtn.addEventListener("click", () => openCampaign(stageIdx));
  modeDailyBtn.addEventListener("click", () => openDaily(todayUtcSeed()));
  modeStudioBtn.addEventListener("click", openStudio);
  stagesBtn.addEventListener("click", () => { renderStagesDrawer(); stagesDrawer.classList.remove("hidden"); });
  stagesCloseBtn.addEventListener("click", () => stagesDrawer.classList.add("hidden"));
  undoBtn.addEventListener("click", () => {
    const snap = undoStack.pop(); if (!snap || (won && mode !== "studio")) return;
    grid = snap; hintCell = null;
    if (window.GamePadTelemetry && mode !== "studio") window.GamePadTelemetry.inc("undos");
    renderEditor(); syncHud();
  });
  hintBtn.addEventListener("click", findRayHint);
  if (helpBtn) helpBtn.addEventListener("click", () => helpDrawer.classList.remove("hidden"));
  if (helpCloseBtn) helpCloseBtn.addEventListener("click", () => helpDrawer.classList.add("hidden"));
  if (starterTipClose) starterTipClose.addEventListener("click", () => { tipDismissed = true; starterTip.classList.add("hidden"); });
  if (xrayBtn) xrayBtn.addEventListener("click", () => { xray = !xray; syncHud(); });
  soundBtn.addEventListener("click", () => { save.muted = !save.muted; persist(); syncHud(); });
  resetBtn.addEventListener("click", () => {
    if (mode === "play") openCampaign(stageIdx);
    else if (mode === "daily") openDaily(dailySeed);
    else if (mode === "custom" && customMeta) loadPuzzle(customMeta);
    else openStudio();
  });
  clearLayerBtn.addEventListener("click", () => {
    if (won && mode !== "studio") return;
    undoStack.push(cloneGrid(grid));
    for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) grid[activeY][z][x] = 0;
    renderEditor(); syncHud();
  });
  spinBtn.addEventListener("click", () => {
    autoSpin = !autoSpin;
    if (!autoSpin) targetSpin = 0;
    if (window.GamePadTelemetry && mode !== "studio") window.GamePadTelemetry.inc("peekTurns");
    syncHud();
  });
  studioClearBtn.addEventListener("click", () => { grid = makeEmptyGrid(N); renderEditor(); syncHud(); });
  studioShareBtn.addEventListener("click", async () => {
    const { L, R, count } = computeCast(grid);
    if (count === 0) return;
    const hash = `#sc=c:${N}:${maskToHex(L)}:${maskToHex(R)}`;
    const url = buildShareUrl("suncast", hash);
    const txt = `☀️ Try my SUNCAST Mystery Sculpture (${calcMinBlocks(L, R)} min blocks)!\n${url}`;
    try { await navigator.clipboard.writeText(txt); studioShareBtn.textContent = "Copied Link!"; }
    catch (_e) { window.prompt("Copy challenge link:", txt); }
    window.setTimeout(() => { studioShareBtn.textContent = "Share Mystery #sc="; }, 1800);
  });
  winShareBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(winCard.textContent); winFeedback.textContent = "Copied postcard + #sc= link!"; }
    catch (_e) { winFeedback.textContent = "Select & copy postcard above!"; }
  });
  if (winPngBtn) winPngBtn.addEventListener("click", () => {
    try {
      const snap = document.createElement("canvas");
      snap.width = CW; snap.height = CH + 44;
      const sx = snap.getContext("2d");
      sx.drawImage(canvas, 0, 0);
      sx.fillStyle = "#2c2419"; sx.fillRect(0, CH, CW, 44);
      sx.fillStyle = "#fff8ea"; sx.font = "800 18px system-ui, sans-serif"; sx.textAlign = "center";
      const { count } = computeCast(grid);
      const crownTxt = count <= minBlocks ? " ☀️ Minimal!" : "";
      sx.fillText(`SUNCAST · ${leftName} + ${rightName} · ${count}/${minBlocks} blocks${crownTxt}`, CW / 2, CH + 28);
      const a = document.createElement("a");
      a.href = snap.toDataURL("image/png");
      a.download = `suncast-${leftName.toLowerCase()}-${rightName.toLowerCase()}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      winFeedback.textContent = "Saved dual-shadow PNG snapshot!";
    } catch (_e) { winFeedback.textContent = "Snapshot unavailable in this browser."; }
  });
  winTrimBtn.addEventListener("click", () => {
    won = false; autoSpin = false; targetSpin = 0; spinAngle = 0;
    winOverlay.classList.add("hidden"); syncHud();
  });
  winNextBtn.addEventListener("click", () => {
    if (mode === "play") openCampaign(stageIdx + 1);
    else openCampaign(0);
  });

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
    if (k >= "1" && k <= String(N)) { activeY = Number(k) - 1; renderEditor(); syncHud(); }
    else if (k === "arrowup" || k === "w") stepLayer(1);
    else if (k === "arrowdown" || k === "s") stepLayer(-1);
    else if (k === "x" && xrayBtn) xrayBtn.click();
    else if (k === "?" && helpDrawer) helpDrawer.classList.toggle("hidden");
    else if (k === "escape") { stagesDrawer.classList.add("hidden"); if (helpDrawer) helpDrawer.classList.add("hidden"); }
    else if (k === "q" || k === "e") { targetSpin += k === "e" ? Math.PI / 2 : -Math.PI / 2; autoSpin = false; if (window.GamePadTelemetry && mode !== "studio") window.GamePadTelemetry.inc("peekTurns"); }
    else if (k === "z") undoBtn.click();
    else if (k === "h") hintBtn.click();
    else if (k === "r") resetBtn.click();
    else if (k === "m") soundBtn.click();
  });

  let lastAt = 0;
  function frame(now) {
    if (!lastAt) lastAt = now;
    const dt = Math.min(0.033, (now - lastAt) / 1000); lastAt = now; simT += dt;
    if (autoSpin) spinAngle += dt * 0.72;
    else spinAngle += (targetSpin - spinAngle) * Math.min(1, dt * 8);
    popMap.forEach((v, k) => { if (v - dt * 4 <= 0) popMap.delete(k); else popMap.set(k, v - dt * 4); });
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    render3D();
    window.requestAnimationFrame(frame);
  }

  if (window.GamePadGoals) window.GamePadGoals.mount("suncast");
  if (!parseBootHash(window.location.hash)) openCampaign(0);
  window.requestAnimationFrame(frame);
})();
