(function () {
  "use strict";

  const SAVE_KEY = "gamepad_pebbleisle_v1", W = 960, H = 600, CX = 480, CY = 286;
  const HEX_R = 44, RADIUS = 3, STARTER_TILES = 24;
  // 3 silhouette-distinct biomes (Meadow daisies, Pine evergreens, Village clay roofs)
  const BIOMES = [
    { id: 0, name: "Meadow", col: "#8fd694", edge: "#2d5a34", emoji: "🌼" },
    { id: 1, name: "Pine", col: "#2d6a4f", edge: "#163829", emoji: "🌲" },
    { id: 2, name: "Village", col: "#f2d3ab", edge: "#78350f", emoji: "🏠" }
  ];
  const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
  const keyOf = (q, r) => `${q},${r}`;

  // Fixed radius-3 axial board (exactly 37 hex slots!)
  function buildCoords() {
    const out = [];
    for (let q = -RADIUS; q <= RADIUS; q++) {
      for (let r = -RADIUS; r <= RADIUS; r++) {
        if (Math.abs(q + r) <= RADIUS) out.push({ q, r });
      }
    }
    return out;
  }
  const ALL_COORDS = buildCoords();

  function makeRng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function todaySeed() {
    const d = new Date();
    return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  }
  function axialToPixel(q, r) {
    return { x: CX + HEX_R * 1.5 * q, y: CY + HEX_R * Math.sqrt(3) * (r + q / 2) * 0.88 };
  }
  function edgeBiome(tile, dir) { return tile.edges[(dir - tile.rot + 60) % 6]; }

  function countMatches(placedMap, q, r, tile) {
    let touched = 0, matched = 0;
    for (let d = 0; d < 6; d++) {
      const nb = placedMap.get(keyOf(q + DIRS[d][0], r + DIRS[d][1]));
      if (!nb) continue;
      touched++;
      if (edgeBiome(tile, d) === edgeBiome(nb, (d + 3) % 6)) matched++;
    }
    return { touched, matched };
  }

  function maxClusterSize(placedMap, biome) {
    const seen = new Set();
    let best = 0;
    for (const [k, tile] of placedMap) {
      if (seen.has(k) || tile.center !== biome) continue;
      const q = [k]; seen.add(k); let sz = 0;
      while (q.length > 0) {
        const cur = q.pop(); sz++;
        const [cq, cr] = cur.split(",").map(Number);
        for (const [dq, dr] of DIRS) {
          const nk = keyOf(cq + dq, cr + dr), nt = placedMap.get(nk);
          if (nt && !seen.has(nk) && nt.center === biome) { seen.add(nk); q.push(nk); }
        }
      }
      if (sz > best) best = sz;
    }
    return best;
  }

  function encodeIsland(placedMap) {
    const parts = [];
    for (const [k, t] of placedMap) {
      parts.push(`${k},${t.center},${t.rot},${t.edges.join("")}`);
    }
    return parts.join(";");
  }
  function decodeIsland(raw) {
    const m = String(raw || "").match(/^#pi=([0-9,\-;]+)$/);
    if (!m || m[1].length > 2600) return null;
    const map = new Map();
    for (const seg of m[1].split(";")) {
      const p = seg.split(",");
      if (p.length !== 5) return null;
      const q = Number(p[0]), r = Number(p[1]), center = Number(p[2]), rot = Number(p[3]);
      if (!Number.isInteger(q) || !Number.isInteger(r) || Math.abs(q) > RADIUS || Math.abs(r) > RADIUS || Math.abs(q + r) > RADIUS) return null;
      if (![0, 1, 2].includes(center) || !/^[012]{6}$/.test(p[4])) return null;
      map.set(keyOf(q, r), { q, r, center, rot: ((rot % 6) + 6) % 6, edges: p[4].split("").map(Number), perfect: false });
    }
    return map.size > 0 ? map : null;
  }

  if (typeof globalThis !== "undefined") {
    globalThis.__PI_CORE__ = { ALL_COORDS, countMatches, maxClusterSize, encodeIsland, decodeIsland, edgeBiome };
  }
  if (typeof document === "undefined" || !document.getElementById("pi-canvas")) return;

  const $ = (id) => document.getElementById(id);
  const canvas = $("pi-canvas"), ctx = canvas.getContext("2d");
  const modeStackBtn = $("mode-stack-btn"), modeEndlessBtn = $("mode-endless-btn"), modeDailyBtn = $("mode-daily-btn");
  const hudScore = $("hud-score"), undoBtn = $("undo-btn"), soundBtn = $("sound-btn"), resetBtn = $("reset-btn");
  const rotBtn = $("rot-btn"), tilesPill = $("tiles-pill"), placeBtn = $("place-btn");
  const overlay = $("overlay"), ovBadge = $("ov-badge"), ovTitle = $("ov-title"), ovStars = $("ov-stars");
  const ovStats = $("ov-stats"), ovCard = $("ov-card"), ovShareBtn = $("ov-share-btn");
  const ovPrimaryBtn = $("ov-primary-btn"), ovFeedback = $("ov-feedback");

  let save = (() => {
    try { const r = window.localStorage.getItem(SAVE_KEY); return r ? Object.assign({ muted: false, best: 0 }, JSON.parse(r)) : { muted: false, best: 0 }; }
    catch (_e) { return { muted: false, best: 0 }; }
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
  const PENT = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3];
  function playChime(notes) {
    if (save.muted) return;
    try {
      if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); }
      if (!ac) return;
      if (ac.state === "suspended") ac.resume();
      notes.forEach((f, i) => {
        const now = ac.currentTime + i * 0.055, o = ac.createOscillator(), g = ac.createGain();
        o.type = "triangle"; o.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.08, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        o.connect(g); g.connect(ac.destination); o.start(now); o.stop(now + 0.37);
      });
    } catch (_e) {}
  }

  let mode = "stack", seed = todaySeed(), rng = makeRng(seed);
  let placed = new Map(), undoStack = [], curTile = null, selectedSlot = null;
  let score = 0, tilesLeft = STARTER_TILES, perfects = 0, questsDone = 0;
  let quest = { biome: 1, target: 3 }, ripples = [], popups = [], ended = false, simTime = 0;

  function drawNextTile() {
    const c = Math.floor(rng() * 3);
    const other = (c + 1 + Math.floor(rng() * 2)) % 3;
    const mono = rng() < 0.45;
    const edges = Array.from({ length: 6 }, (_, i) => mono || i < 4 ? c : other);
    return { center: c, edges, rot: 0, perfect: false };
  }

  function newQuest() {
    const biome = Math.floor(rng() * 3);
    const cur = maxClusterSize(placed, biome);
    quest = { biome, target: Math.min(8, Math.max(3, cur + 2)) };
  }

  function startGame(newMode, customMap) {
    mode = newMode || mode;
    seed = mode === "daily" ? todaySeed() : 100 + (Date.now() % 899999);
    rng = makeRng(seed);
    placed = customMap ? new Map(customMap) : new Map();
    if (!customMap) {
      placed.set("0,0", { q: 0, r: 0, center: 0, rot: 0, edges: [0, 0, 0, 0, 0, 0], perfect: true });
    }
    undoStack = []; score = 0; tilesLeft = STARTER_TILES; perfects = 0; questsDone = 0;
    ended = false; ripples = []; popups = [];
    curTile = drawNextTile();
    selectedSlot = { q: 1, r: 0 };
    if (placed.has("1,0")) {
      const open = ALL_COORDS.find((c) => !placed.has(keyOf(c.q, c.r)));
      selectedSlot = open || null;
    }
    newQuest();
    overlay.classList.add("hidden"); ovFeedback.textContent = "";
    piActAt = Date.now();
    if (window.GamePadTelemetry) window.GamePadTelemetry.startSession("pebble-isle", mode, { calmMode: true });
    updateUi();
  }

  function updateUi() {
    hudScore.textContent = `${score} pts`;
    tilesPill.textContent = mode === "endless" ? `Placed: ${placed.size}/37` : `${tilesLeft} tiles left`;
    undoBtn.disabled = undoStack.length === 0 || ended;
    modeStackBtn.classList.toggle("active", mode === "stack");
    modeEndlessBtn.classList.toggle("active", mode === "endless");
    modeDailyBtn.classList.toggle("active", mode === "daily");
    soundBtn.textContent = save.muted ? "Muted" : "Sound";
    soundBtn.classList.toggle("muted-off", save.muted);
    soundBtn.setAttribute("aria-pressed", String(!save.muted));
    window.__GAME_STATE__ = {
      mode, seed, score, tilesLeft, placedCount: placed.size, perfects, questsDone,
      questBiome: quest.biome, questTarget: quest.target, ended
    };
  }

  function isAdjacentOpen(q, r) {
    if (placed.has(keyOf(q, r))) return false;
    return DIRS.some(([dq, dr]) => placed.has(keyOf(q + dq, r + dr)));
  }

  function placeSelected() {
    if (ended || !selectedSlot || !isAdjacentOpen(selectedSlot.q, selectedSlot.r)) return;
    undoStack.push({ placed: new Map([...placed].map(([k, v]) => [k, Object.assign({}, v)])), score, tilesLeft, perfects, questsDone, curTile: Object.assign({}, curTile), quest: Object.assign({}, quest) });
    const { q, r } = selectedSlot;
    const { touched, matched } = countMatches(placed, q, r, curTile);
    const isPerf = touched >= 3 && matched === touched;
    if (window.GamePadTelemetry) {
      window.GamePadTelemetry.inc("tilesPlaced");
      window.GamePadTelemetry.inc("touchedSum", touched);
      window.GamePadTelemetry.inc("matchedSum", matched);
      if (isPerf) window.GamePadTelemetry.inc("perfectTiles");
      window.GamePadTelemetry.recordRt(Date.now() - piActAt);
    }
    piActAt = Date.now();
    if (window.GamePadGoals) {
      if (matched >= 3) window.GamePadGoals.unlock("pebble-isle", "match_3");
      if (isPerf) window.GamePadGoals.unlock("pebble-isle", "perfect_tile");
    }
    placed.set(keyOf(q, r), { q, r, center: curTile.center, rot: curTile.rot, edges: curTile.edges.slice(), perfect: isPerf });
    const pt = axialToPixel(q, r);
    ripples.push({ x: pt.x, y: pt.y, r: HEX_R * 0.8, life: 0.7 });
    const gained = 20 + matched * 35 + (isPerf ? 120 : 0);
    score += gained;
    if (mode !== "endless") tilesLeft -= 1;
    if (isPerf) {
      perfects += 1;
      if (mode !== "endless") tilesLeft += 1;
      popups.push({ x: pt.x, y: pt.y - 24, text: `PERFECT! +${gained}`, color: "#b45309", life: 1.0 });
    } else {
      popups.push({ x: pt.x, y: pt.y - 16, text: `+${gained}`, color: "#1b4332", life: 0.85 });
    }
    playChime(PENT.slice(0, Math.min(6, Math.max(1, matched + 1))));

    // Quest check (>= target, never exact ==!)
    if (maxClusterSize(placed, quest.biome) >= quest.target) {
      questsDone += 1; score += 200;
      if (window.GamePadTelemetry) window.GamePadTelemetry.inc("questsCleared");
      if (window.GamePadGoals) window.GamePadGoals.unlock("pebble-isle", "quest_clear");
      if (mode !== "endless") tilesLeft += 3;
      popups.push({ x: CX, y: 80, text: `QUEST DONE! +3 TILES`, color: "#047857", life: 1.25 });
      playChime([523.3, 659.3, 784.0, 1046.5]);
      newQuest();
    }

    if (score > save.best) { save.best = score; persist(); }
    curTile = drawNextTile();
    selectedSlot = ALL_COORDS.find((c) => isAdjacentOpen(c.q, c.r)) || null;

    if (placed.size >= ALL_COORDS.length || (mode !== "endless" && tilesLeft <= 0)) {
      finishIsland();
    }
    updateUi();
  }

  function finishIsland() {
    ended = true;
    const stars = (score >= 1400 || perfects >= 2) ? 3 : ((score >= 800 || questsDone >= 1) ? 2 : (score >= 400 ? 1 : 0));
    ovBadge.textContent = mode === "daily" ? `DAILY #${seed}` : "ISLAND COMPLETE";
    ovTitle.textContent = stars === 3 ? "Grand Archipelago!" : (stars >= 1 ? "Cozy Island!" : "Try Again!");
    ovStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    ovStats.innerHTML =
      `<div class="ostat"><span>Score</span><strong>${score}</strong></div>` +
      `<div class="ostat"><span>Perfects</span><strong>${perfects}</strong></div>` +
      `<div class="ostat"><span>Quests</span><strong>${questsDone}</strong></div>`;
    ovCard.textContent = `Pebble Isle · ${score} pts · ${placed.size}/37 hexes\n${"🌼🌲🏠"} · ${perfects}✨ · ${questsDone} Quests`;
    if (window.GamePadTelemetry) window.GamePadTelemetry.endSession("complete");
    overlay.classList.remove("hidden");
    updateUi();
  }

  function drawHexPath(cx, cy, r) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const px = cx + r * Math.cos(a), py = cy + r * Math.sin(a) * 0.88;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawTileArt(cx, cy, tile, ghost) {
    const b = BIOMES[tile.center];
    if (!ghost) {
      drawHexPath(cx, cy + 8, HEX_R);
      ctx.fillStyle = "rgba(39,64,70,0.28)"; ctx.fill();
      drawHexPath(cx, cy + 4, HEX_R);
      ctx.fillStyle = "#8b6f4e"; ctx.fill();
    }
    drawHexPath(cx, cy, HEX_R - 1);
    ctx.fillStyle = b.col; ctx.globalAlpha = ghost ? 0.82 : 1; ctx.fill();
    ctx.strokeStyle = ghost ? "#fef08a" : b.edge; ctx.lineWidth = ghost ? 4 : 2.8; ctx.stroke();

    // Silhouette-distinct biome props
    if (tile.center === 0) {
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(cx - 12, cy - 8, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 12, cy + 6, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath(); ctx.arc(cx - 2, cy + 10, 3.6, 0, Math.PI * 2); ctx.fill();
    } else if (tile.center === 1) {
      ctx.fillStyle = "#52b788";
      ctx.beginPath(); ctx.moveTo(cx, cy - 20); ctx.lineTo(cx - 12, cy + 2); ctx.lineTo(cx + 12, cy + 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#74c69d";
      ctx.beginPath(); ctx.moveTo(cx - 12, cy - 6); ctx.lineTo(cx - 22, cy + 12); ctx.lineTo(cx - 2, cy + 12); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = "#fffdf8"; ctx.strokeStyle = "#6e4522"; ctx.lineWidth = 2;
      ctx.fillRect(cx - 10, cy - 2, 20, 14); ctx.strokeRect(cx - 10, cy - 2, 20, 14);
      ctx.fillStyle = "#e07a5f";
      ctx.beginPath(); ctx.moveTo(cx - 14, cy - 2); ctx.lineTo(cx, cy - 16); ctx.lineTo(cx + 14, cy - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (tile.perfect && !ghost) {
      ctx.save(); ctx.translate(cx + 14, cy - 14); ctx.rotate(simTime * 2.2);
      ctx.strokeStyle = "#fffdf8"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.stroke();
      ctx.restore();
    }
    // Edge color pips
    for (let d = 0; d < 6; d++) {
      const a = (Math.PI / 3) * d + Math.PI / 6;
      const ex = cx + Math.cos(a) * (HEX_R * 0.68), ey = cy + Math.sin(a) * (HEX_R * 0.6);
      ctx.fillStyle = BIOMES[edgeBiome(tile, d)].col;
      ctx.strokeStyle = "#fffdf8"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(ex, ey, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#38a3c4"); bg.addColorStop(1, "#68c5cf");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Expanding lagoon ripples
    ripples.forEach((rp) => {
      ctx.strokeStyle = `rgba(224,242,254,${rp.life * 0.6})`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.8, 0, 0, Math.PI * 2); ctx.stroke();
    });

    // Empty seafoam slots (adjacent playable slots pulse brighter)
    ALL_COORDS.forEach(({ q, r }) => {
      if (placed.has(keyOf(q, r))) return;
      const pt = axialToPixel(q, r);
      const open = isAdjacentOpen(q, r);
      drawHexPath(pt.x, pt.y, HEX_R - 3);
      ctx.fillStyle = open ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.08)";
      ctx.strokeStyle = open ? "rgba(255,253,248,0.68)" : "rgba(255,255,255,0.2)";
      ctx.lineWidth = open ? 2.5 : 1.5;
      ctx.fill(); ctx.stroke();
    });

    // Placed hexes sorted top-to-bottom for 2.5D overlap
    const tiles = [...placed.values()].sort((a, b) => axialToPixel(a.q, a.r).y - axialToPixel(b.q, b.r).y);
    tiles.forEach((t) => { const pt = axialToPixel(t.q, t.r); drawTileArt(pt.x, pt.y, t, false); });

    // Selected ghost preview + golden seam match dots!
    if (!ended && selectedSlot && curTile && isAdjacentOpen(selectedSlot.q, selectedSlot.r)) {
      const pt = axialToPixel(selectedSlot.q, selectedSlot.r);
      drawTileArt(pt.x, pt.y, curTile, true);
      for (let d = 0; d < 6; d++) {
        const nb = placed.get(keyOf(selectedSlot.q + DIRS[d][0], selectedSlot.r + DIRS[d][1]));
        if (nb && edgeBiome(curTile, d) === edgeBiome(nb, (d + 3) % 6)) {
          const npt = axialToPixel(nb.q, nb.r);
          ctx.fillStyle = "#fde047"; ctx.strokeStyle = "#78350f"; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc((pt.x + npt.x) / 2, (pt.y + npt.y) / 2, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
    }

    // Quest Bubble HUD card (top-left)
    const qb = BIOMES[quest.biome], curSz = maxClusterSize(placed, quest.biome);
    ctx.fillStyle = "rgba(246,235,212,0.94)"; ctx.strokeStyle = "#6e4522"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(18, 16, 178, 60, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#6e4522"; ctx.font = "800 11px ui-monospace, monospace";
    ctx.fillText("QUEST (≥)", 32, 36);
    ctx.fillStyle = "#1b4332"; ctx.font = "900 19px system-ui, sans-serif";
    ctx.fillText(`${qb.emoji} ${curSz}/${quest.target} ${qb.name}`, 32, 61);

    popups.forEach((pop) => {
      ctx.save(); ctx.globalAlpha = Math.max(0, pop.life);
      ctx.font = "900 22px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.strokeStyle = "#f6ebd4"; ctx.lineWidth = 5; ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y); ctx.restore();
    });
  }

  function toSlot(e) {
    const rect = canvas.getBoundingClientRect(), s = Math.min(rect.width / W, rect.height / H);
    const x = (e.clientX - (rect.left + (rect.width - W * s) / 2)) / s;
    const y = (e.clientY - (rect.top + (rect.height - H * s) / 2)) / s;
    let best = null, bestD = HEX_R * 0.96;
    ALL_COORDS.forEach((c) => {
      const pt = axialToPixel(c.q, c.r), d = Math.hypot(x - pt.x, y - pt.y);
      if (d < bestD) { bestD = d; best = c; }
    });
    return best;
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (ended) return;
    if (e.button === 2) { curTile.rot = (curTile.rot + 1) % 6; playChime([392]); return; }
    const slot = toSlot(e);
    if (!slot || !isAdjacentOpen(slot.q, slot.r)) return;
    if (selectedSlot && selectedSlot.q === slot.q && selectedSlot.r === slot.r) {
      curTile.rot = (curTile.rot + 1) % 6;
      if (window.GamePadTelemetry) window.GamePadTelemetry.inc("rotations");
      playChime([392]);
    } else {
      selectedSlot = slot;
    }
  });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  rotBtn.addEventListener("click", () => { if (curTile && !ended) { curTile.rot = (curTile.rot + 1) % 6; if (window.GamePadTelemetry) window.GamePadTelemetry.inc("rotations"); playChime([392]); } });
  placeBtn.addEventListener("click", placeSelected);
  undoBtn.addEventListener("click", () => {
    const snap = undoStack.pop(); if (!snap || ended) return;
    if (window.GamePadTelemetry) window.GamePadTelemetry.inc("undos");
    placed = snap.placed; score = snap.score; tilesLeft = snap.tilesLeft;
    perfects = snap.perfects; questsDone = snap.questsDone; curTile = snap.curTile; quest = snap.quest;
    updateUi();
  });
  modeStackBtn.addEventListener("click", () => startGame("stack"));
  modeEndlessBtn.addEventListener("click", () => startGame("endless"));
  modeDailyBtn.addEventListener("click", () => startGame("daily"));
  soundBtn.addEventListener("click", () => { save.muted = !save.muted; persist(); updateUi(); });
  resetBtn.addEventListener("click", () => startGame(mode));
  ovPrimaryBtn.addEventListener("click", () => startGame(mode));
  ovShareBtn.addEventListener("click", async () => {
    const url = buildShareUrl("pebble-isle", `#pi=${encodeIsland(placed)}`);
    const text = `${ovCard.textContent}\n${url}`;
    try { await navigator.clipboard.writeText(text); ovFeedback.textContent = "Copied island link!"; }
    catch (_e) { ovCard.textContent = text; ovFeedback.textContent = "Select & copy above!"; }
  });
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(k)) e.preventDefault();
    if (k === "q" || k === "e") { curTile.rot = (curTile.rot + (k === "e" ? 1 : 5)) % 6; playChime([392]); }
    else if (k === " " || k === "enter") placeSelected();
    else if (k === "z") undoBtn.click();
    else if (k === "r") startGame(mode);
    else if (k === "m") { save.muted = !save.muted; persist(); updateUi(); }
  });

  let piActAt = Date.now();
  let lastAt = 0;
  function frame(now) {
    if (!lastAt) lastAt = now;
    const dt = Math.min(0.033, (now - lastAt) / 1000); lastAt = now; simTime += dt;
    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].r += 60 * dt; ripples[i].life -= dt; if (ripples[i].life <= 0) ripples.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].y -= 28 * dt; popups[i].life -= dt; if (popups[i].life <= 0) popups.splice(i, 1);
    }
    render(); window.requestAnimationFrame(frame);
  }
  if (window.GamePadGoals) window.GamePadGoals.mount("pebble-isle");
  const bootMap = decodeIsland(window.location.hash);
  startGame(bootMap ? "endless" : "stack", bootMap || undefined);
  window.requestAnimationFrame(frame);
})();
