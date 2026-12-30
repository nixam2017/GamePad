(function () {
  "use strict";

  const SAVE_KEY = "gamepad_tiarabandit_v1", W = 960, H = 600;
  const COLS = 12, ROWS = 7, TILE = 68, OX = 72, OY = 62;
  // 5 compact museum rooms (pivot Wave 2: 2 verbs Move + Box Disguise, clean tile LOS!)
  // Map legend: # wall, F fern (safe auto-cover), S start, T snack loot, C cookie coin, E exit
  const ROOMS = [
    { name: "Pretzel Pedestal", snack: "🥨",
      grid: ["############","#S..F......#","#...#..##..#","#...#...T..#","#...F......#","#..##.....E#","############"],
      guards: [{ r: 3, c: 6, axis: "h", min: 5, max: 9, spd: 1.6 }] },
    { name: "Fern Corridor", snack: "🧁",
      grid: ["############","#S..#...C..#","#...#..F...#","#..F...#...#","#......#..T#","#..C..F...E#","############"],
      guards: [{ r: 1, c: 6, axis: "v", min: 1, max: 4, spd: 1.8 }, { r: 4, c: 4, axis: "h", min: 1, max: 5, spd: 1.5 }] },
    { name: "Cupcake Crossing", snack: "🍩",
      grid: ["############","#S..F..C..T#","#..##..##..#","#..C...F...#","#..##..##..#","#...F..C..E#","############"],
      guards: [{ r: 1, c: 5, axis: "h", min: 5, max: 9, spd: 2.0 }, { r: 3, c: 2, axis: "h", min: 1, max: 10, spd: 1.9 }] },
    { name: "Disco Pickle Hall", snack: "🥒",
      grid: ["############","#S..C..F..C#","#..#...#...#","#..F..T...F#","#..#...#...#","#...F..C..E#","############"],
      guards: [{ r: 1, c: 5, axis: "v", min: 1, max: 5, spd: 2.0 }, { r: 3, c: 8, axis: "h", min: 5, max: 10, spd: 2.1 }, { r: 5, c: 2, axis: "h", min: 1, max: 6, spd: 1.8 }] },
    { name: "Cheese Tiara", snack: "👑",
      grid: ["############","#S..F..C..T#","#.##...##..#","#.C..F...C.#","#.##...##..#","#..F...C..E#","############"],
      guards: [{ r: 1, c: 6, axis: "h", min: 4, max: 9, spd: 2.3 }, { r: 3, c: 4, axis: "v", min: 1, max: 5, spd: 2.1 }, { r: 3, c: 9, axis: "v", min: 1, max: 5, spd: 2.2 }] }
  ];

  function todaySeed() {
    const d = new Date();
    return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  }
  function parseHash(raw) {
    const m = String(raw || "").match(/^#tb=(\d{1,8})$/);
    return m ? Number(m[1]) : null;
  }

  function guardCanSee(grid, gr, gc, dirR, dirC, pr, pc, inBox, inFern) {
    if (inBox || inFern) return false;
    for (let step = 1; step <= 3; step++) {
      const nr = gr + dirR * step, nc = gc + dirC * step;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) break;
      if (grid[nr][nc] === "#") break;
      if (nr === pr && nc === pc) return true;
    }
    return false;
  }

  if (typeof globalThis !== "undefined") {
    globalThis.__TB_CORE__ = { ROOMS, guardCanSee, todaySeed };
  }
  if (typeof document === "undefined" || !document.getElementById("tb-canvas")) return;

  const $ = (id) => document.getElementById(id);
  const canvas = $("tb-canvas"), ctx = canvas.getContext("2d");
  const modeTourBtn = $("mode-tour-btn"), modeDailyBtn = $("mode-daily-btn");
  const hudRoom = $("hud-room"), soundBtn = $("sound-btn"), retryBtn = $("retry-btn"), boxBtn = $("box-btn");
  const overlay = $("overlay"), ovBadge = $("ov-badge"), ovTitle = $("ov-title"), ovStars = $("ov-stars");
  const ovStats = $("ov-stats"), ovCard = $("ov-card"), ovShareBtn = $("ov-share-btn");
  const ovPrimaryBtn = $("ov-primary-btn"), ovFeedback = $("ov-feedback");

  let save = (() => {
    try { const r = window.localStorage.getItem(SAVE_KEY); return r ? Object.assign({ muted: false, ghosts: {} }, JSON.parse(r)) : { muted: false, ghosts: {} }; }
    catch (_e) { return { muted: false, ghosts: {} }; }
  })();
  const persist = () => { try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_e) {} };
  const goal = (id) => { if (window.GamePadGoals) window.GamePadGoals.unlock("tiara-bandit", id); };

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

  let mode = "tour", seed = todaySeed(), roomIdx = 0;
  let px = 1.5, py = 1.5, startX = 1.5, startY = 1.5, inBox = false, hasLoot = false;
  let coins = [], totalCoins = 0, alerts = 0, bonkTimer = 0, roomTime = 0, won = false;
  let guards = [], targetPt = null, keys = { l: false, r: false, u: false, d: false }, popups = [];

  function loadRoom(idx) {
    roomIdx = Math.max(0, Math.min(ROOMS.length - 1, idx));
    const rm = ROOMS[roomIdx];
    coins = []; hasLoot = false; alerts = 0; bonkTimer = 0; roomTime = 0; won = false; inBox = false; targetPt = null; popups = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const ch = rm.grid[r][c];
      if (ch === "S") { px = startX = c + 0.5; py = startY = r + 0.5; }
      else if (ch === "C") coins.push({ r, c, got: false });
    }
    totalCoins = coins.length;
    guards = rm.guards.map((g) => ({ r: g.r + 0.5, c: g.c + 0.5, axis: g.axis, min: g.min + 0.5, max: g.max + 0.5, spd: g.spd, dir: 1 }));
    overlay.classList.add("hidden"); ovFeedback.textContent = "";
    updateUi();
  }

  function startMode(m, customSeed) {
    mode = m;
    if (m === "daily") { seed = customSeed || todaySeed(); loadRoom(seed % ROOMS.length); }
    else loadRoom(0);
  }

  function updateUi() {
    hudRoom.textContent = mode === "daily" ? `Daily Vault` : `Room ${roomIdx + 1}/${ROOMS.length}`;
    modeTourBtn.classList.toggle("active", mode === "tour");
    modeDailyBtn.classList.toggle("active", mode === "daily");
    boxBtn.classList.toggle("active", inBox);
    soundBtn.textContent = save.muted ? "Muted" : "Sound";
    soundBtn.classList.toggle("muted-off", save.muted);
    soundBtn.setAttribute("aria-pressed", String(!save.muted));
    window.__GAME_STATE__ = {
      mode, seed, roomIdx, px: Math.round(px * 10) / 10, py: Math.round(py * 10) / 10,
      inBox, hasLoot, coinsGot: coins.filter((c) => c.got).length, alerts, won
    };
  }

  function setBox(state) {
    if (won) return;
    inBox = Boolean(state);
    if (inBox) { goal("box_hide"); tone(240, 0.08, "triangle", 0.07, 160); }
    updateUi();
  }

  function isWall(c, r) {
    const rm = ROOMS[roomIdx];
    const ic = Math.floor(c), ir = Math.floor(r);
    if (ir < 0 || ir >= ROWS || ic < 0 || ic >= COLS) return true;
    return rm.grid[ir][ic] === "#";
  }

  function step(dt) {
    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].life -= dt; popups[i].y -= 32 * dt;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }
    if (won) return;
    if (bonkTimer > 0) { bonkTimer = Math.max(0, bonkTimer - dt); return; }
    roomTime += dt;

    // Move Barnaby (disabled while hiding in Cardboard Box!)
    if (!inBox) {
      let mx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), my = (keys.d ? 1 : 0) - (keys.u ? 1 : 0);
      if (targetPt && !mx && !my) {
        const dx = targetPt.x - px, dy = targetPt.y - py, d = Math.hypot(dx, dy);
        if (d > 0.14) { mx = dx / d; my = dy / d; } else targetPt = null;
      } else if (mx || my) targetPt = null;
      const len = Math.hypot(mx, my) || 1, spd = 3.5;
      const nx = px + (mx / len) * spd * dt, ny = py + (my / len) * spd * dt;
      if (!isWall(nx, py)) px = nx;
      if (!isWall(px, ny)) py = ny;
    }

    const rm = ROOMS[roomIdx], pr = Math.floor(py), pc = Math.floor(px);
    const inFern = rm.grid[pr][pc] === "F";

    // Coin & Snack loot pickup
    coins.forEach((cn) => {
      if (!cn.got && Math.hypot(px - (cn.c + 0.5), py - (cn.r + 0.5)) < 0.58) {
        cn.got = true; goal("grab_coin"); tone(784, 0.1, "sine", 0.08, 1046);
        popups.push({ x: OX + (cn.c + 0.5) * TILE, y: OY + cn.r * TILE, text: "+🍪", color: "#b45309", life: 0.7 });
      }
    });
    if (!hasLoot && rm.grid[pr][pc] === "T") {
      hasLoot = true; tone(587, 0.14, "triangle", 0.1, 880);
      popups.push({ x: OX + px * TILE, y: OY + (py - 0.5) * TILE, text: "GOT IT!", color: "#d97706", life: 0.9 });
    }
    // Exit skylight check
    if (hasLoot && rm.grid[pr][pc] === "E") {
      won = true;
      const gotAll = coins.every((c) => c.got);
      const stars = alerts === 0 && gotAll ? 3 : (alerts === 0 ? 2 : 1);
      if (alerts === 0) { goal("ghost_room"); save.ghosts[String(roomIdx)] = true; persist(); }
      [523, 659, 784, 1046].forEach((f, i) => window.setTimeout(() => tone(f, 0.2, "triangle", 0.09), i * 75));
      ovBadge.textContent = alerts === 0 ? "GHOST RIBBON!" : "ESCAPED!";
      ovTitle.textContent = alerts === 0 ? "Sneaky Legend!" : "Snatched!";
      ovStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
      ovStats.innerHTML =
        `<div class="ostat"><span>Time</span><strong>${roomTime.toFixed(1)}s</strong></div>` +
        `<div class="ostat"><span>Alerts</span><strong>${alerts}</strong></div>` +
        `<div class="ostat"><span>Cookies</span><strong>${coins.filter((c) => c.got).length}/${totalCoins}</strong></div>`;
      ovCard.textContent = `Tiara Bandit · Room ${roomIdx + 1}\n${rm.snack} ${alerts === 0 ? "🙈 GHOST!" : "📦"} · ${roomTime.toFixed(1)}s · ${"🍪".repeat(coins.filter((c) => c.got).length) || "—"}`;
      ovPrimaryBtn.textContent = mode === "daily" ? "Play Again" : (roomIdx + 1 < ROOMS.length ? "Next Room" : "Play Again");
      overlay.classList.remove("hidden"); updateUi(); return;
    }

    // Patrol guards & tile-grid LOS cones
    guards.forEach((g) => {
      if (g.axis === "h") {
        g.c += g.spd * g.dir * dt;
        if (g.c >= g.max) { g.c = g.max; g.dir = -1; }
        if (g.c <= g.min) { g.c = g.min; g.dir = 1; }
      } else {
        g.r += g.spd * g.dir * dt;
        if (g.r >= g.max) { g.r = g.max; g.dir = -1; }
        if (g.r <= g.min) { g.r = g.min; g.dir = 1; }
      }
      const dr = g.axis === "v" ? g.dir : 0, dc = g.axis === "h" ? g.dir : 0;
      if (guardCanSee(rm.grid, Math.floor(g.r), Math.floor(g.c), dr, dc, pr, pc, inBox, inFern)) {
        alerts += 1; bonkTimer = 0.42; px = startX; py = startY; targetPt = null;
        tone(380, 0.16, "sawtooth", 0.08, 160);
        popups.push({ x: OX + g.c * TILE, y: OY + (g.r - 0.5) * TILE, text: "HONK!", color: "#e11d48", life: 0.85 });
      }
    });
    updateUi();
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#5d4a6a"; ctx.fillRect(0, 0, W, H);
    const rm = ROOMS[roomIdx];

    // Marble gallery floor
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const x = OX + c * TILE, y = OY + r * TILE, ch = rm.grid[r][c];
      ctx.fillStyle = ch === "#" ? "#42334f" : ((r + c) % 2 === 0 ? "#f4e4dc" : "#e8d0c5");
      ctx.fillRect(x, y, TILE, TILE);
      if (ch === "#") { ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4); }
      else if (ch === "F") {
        ctx.fillStyle = "#4a9d7c"; ctx.strokeStyle = "#1e4d3a"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (ch === "E") {
        ctx.fillStyle = hasLoot ? "#bbf7d0" : "#cbd5e1"; ctx.strokeStyle = hasLoot ? "#15803d" : "#64748b"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(x + 8, y + 8, TILE - 16, TILE - 16, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#14532d"; ctx.font = "900 13px ui-monospace, monospace"; ctx.textAlign = "center";
        ctx.fillText(hasLoot ? "EXIT" : "LOCK", x + TILE / 2, y + TILE / 2 + 5); ctx.textAlign = "left";
      } else if (ch === "T" && !hasLoot) {
        ctx.fillStyle = "#c84b60"; ctx.beginPath(); ctx.roundRect(x + 14, y + 18, TILE - 28, TILE - 28, 8); ctx.fill();
        ctx.font = "30px system-ui, sans-serif"; ctx.textAlign = "center";
        ctx.fillText(rm.snack, x + TILE / 2, y + TILE / 2 + 8); ctx.textAlign = "left";
      }
    }

    // Tile-grid sightline cones
    guards.forEach((g) => {
      const dr = g.axis === "v" ? g.dir : 0, dc = g.axis === "h" ? g.dir : 0;
      const gr = Math.floor(g.r), gc = Math.floor(g.c);
      for (let st = 1; st <= 3; st++) {
        const nr = gr + dr * st, nc = gc + dc * st;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || rm.grid[nr][nc] === "#") break;
        ctx.fillStyle = "rgba(245,158,11,0.34)";
        ctx.fillRect(OX + nc * TILE + 2, OY + nr * TILE + 2, TILE - 4, TILE - 4);
      }
      ctx.fillStyle = "#94a3b8"; ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(OX + g.c * TILE, OY + g.r * TILE, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.arc(OX + (g.c + dc * 0.25) * TILE, OY + (g.r + dr * 0.25) * TILE, 6, 0, Math.PI * 2); ctx.fill();
    });

    // Cookie coins
    coins.forEach((cn) => {
      if (cn.got) return;
      ctx.fillStyle = "#fbbf24"; ctx.strokeStyle = "#78350f"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(OX + (cn.c + 0.5) * TILE, OY + (cn.r + 0.5) * TILE, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    // Barnaby or Cardboard Box Disguise
    const bx = OX + px * TILE, by = OY + py * TILE;
    if (inBox) {
      ctx.fillStyle = "#d99b52"; ctx.strokeStyle = "#6e4522"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(bx - 22, by - 20, 44, 40, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#1e293b";
      ctx.beginPath(); ctx.arc(bx - 7, by - 2, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(bx + 7, by - 2, 3, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = "#e9c46a"; ctx.strokeStyle = "#42334f"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(bx, by, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#2b1e36"; ctx.fillRect(bx - 12, by - 6, 24, 7);
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(bx - 6, by - 3, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(bx + 6, by - 3, 2.5, 0, Math.PI * 2); ctx.fill();
      if (hasLoot) { ctx.font = "20px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(rm.snack, bx, by - 26); ctx.textAlign = "left"; }
    }

    popups.forEach((pop) => {
      ctx.save(); ctx.globalAlpha = Math.max(0, pop.life);
      ctx.font = "900 22px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.strokeStyle = "#fffdf8"; ctx.lineWidth = 5; ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y); ctx.restore();
    });
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (won || inBox) return;
    const r = canvas.getBoundingClientRect(), s = Math.min(r.width / W, r.height / H);
    const x = (e.clientX - (r.left + (r.width - W * s) / 2)) / s;
    const y = (e.clientY - (r.top + (r.height - H * s) / 2)) / s;
    targetPt = { x: (x - OX) / TILE, y: (y - OY) / TILE };
  });
  boxBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); setBox(!inBox); });

  modeTourBtn.addEventListener("click", () => startMode("tour"));
  modeDailyBtn.addEventListener("click", () => startMode("daily"));
  soundBtn.addEventListener("click", () => { save.muted = !save.muted; persist(); updateUi(); });
  retryBtn.addEventListener("click", () => loadRoom(roomIdx));
  ovPrimaryBtn.addEventListener("click", () => {
    if (mode === "daily") loadRoom(roomIdx);
    else loadRoom((roomIdx + 1) % ROOMS.length);
  });
  ovShareBtn.addEventListener("click", async () => {
    const text = `${ovCard.textContent}\n${buildShareUrl("tiara-bandit", `#tb=${seed}`)}`;
    try { await navigator.clipboard.writeText(text); ovFeedback.textContent = "Copied badge + link!"; }
    catch (_e) { ovCard.textContent = text; ovFeedback.textContent = "Select & copy above!"; }
  });
  const map = { arrowleft: "l", a: "l", arrowright: "r", d: "r", arrowup: "u", w: "u", arrowdown: "d", s: "d" };
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(k)) e.preventDefault();
    if (map[k]) keys[map[k]] = true;
    else if (k === " ") setBox(true);
    else if (k === "r") loadRoom(roomIdx);
    else if (k === "m") { save.muted = !save.muted; persist(); updateUi(); }
  });
  window.addEventListener("keyup", (e) => {
    const k = e.key.toLowerCase();
    if (map[k]) keys[map[k]] = false;
    else if (k === " ") setBox(false);
  });

  let lastAt = 0;
  function frame(now) {
    if (!lastAt) lastAt = now;
    step(Math.min(0.033, (now - lastAt) / 1000)); lastAt = now;
    render(); window.requestAnimationFrame(frame);
  }
  if (window.GamePadGoals) window.GamePadGoals.mount("tiara-bandit");
  const boot = parseHash(window.location.hash);
  startMode(boot ? "daily" : "tour", boot || undefined);
  window.requestAnimationFrame(frame);
})();
