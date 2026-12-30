(function () {
  "use strict";

  const SAVE_KEY = "gamepad_flickturf_v1", W = 680, PAD = 40, BOARD = 600;
  const GRID = 48, CELL = BOARD / GRID, PUCK_R = 22, MAX_TURNS = 6;
  const CORAL = 1, COBALT = 2, SWEEP_PCT = 60;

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
  function parseHash(raw) {
    const m = String(raw || "").match(/^#ft=(\d{1,8})$/);
    return m ? Number(m[1]) : null;
  }

  // Pure Bresenham trail painter + exterior-BFS loop enclosure (exported for Node tests)
  function paintLine(buf, x0, y0, x1, y1, team, radius) {
    let gx0 = Math.max(0, Math.min(GRID - 1, Math.floor((x0 - PAD) / CELL)));
    let gy0 = Math.max(0, Math.min(GRID - 1, Math.floor((y0 - PAD) / CELL)));
    const gx1 = Math.max(0, Math.min(GRID - 1, Math.floor((x1 - PAD) / CELL)));
    const gy1 = Math.max(0, Math.min(GRID - 1, Math.floor((y1 - PAD) / CELL)));
    const dx = Math.abs(gx1 - gx0), dy = Math.abs(gy1 - gy0);
    const sx = gx0 < gx1 ? 1 : -1, sy = gy0 < gy1 ? 1 : -1;
    let err = dx - dy;
    const rad = radius || 0;
    while (true) {
      for (let ry = -rad; ry <= rad; ry++) for (let rx = -rad; rx <= rad; rx++) {
        const nx = gx0 + rx, ny = gy0 + ry;
        if (nx >= 0 && nx < GRID && ny >= 0 && ny < GRID && rx * rx + ry * ry <= rad * rad + 0.5) {
          buf[ny * GRID + nx] = team;
        }
      }
      if (gx0 === gx1 && gy0 === gy1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; gx0 += sx; }
      if (e2 < dx) { err += dx; gy0 += sy; }
    }
  }

  function applyEnclosure(turf, trail, team) {
    // Copy trail directly into team turf, then flood-fill exterior neutral/enemy cells
    const barrier = new Uint8Array(GRID * GRID);
    for (let i = 0; i < turf.length; i++) {
      if (turf[i] === team || trail[i] === team) barrier[i] = 1;
    }
    const ext = new Uint8Array(GRID * GRID);
    const q = [];
    for (let x = 0; x < GRID; x++) {
      [x, (GRID - 1) * GRID + x].forEach((idx) => { if (!barrier[idx] && !ext[idx]) { ext[idx] = 1; q.push(idx); } });
    }
    for (let y = 0; y < GRID; y++) {
      [y * GRID, y * GRID + GRID - 1].forEach((idx) => { if (!barrier[idx] && !ext[idx]) { ext[idx] = 1; q.push(idx); } });
    }
    let head = 0;
    while (head < q.length) {
      const idx = q[head++], r = Math.floor(idx / GRID), c = idx % GRID;
      if (r > 0 && !barrier[idx - GRID] && !ext[idx - GRID]) { ext[idx - GRID] = 1; q.push(idx - GRID); }
      if (r < GRID - 1 && !barrier[idx + GRID] && !ext[idx + GRID]) { ext[idx + GRID] = 1; q.push(idx + GRID); }
      if (c > 0 && !barrier[idx - 1] && !ext[idx - 1]) { ext[idx - 1] = 1; q.push(idx - 1); }
      if (c < GRID - 1 && !barrier[idx + 1] && !ext[idx + 1]) { ext[idx + 1] = 1; q.push(idx + 1); }
    }
    let gained = 0;
    for (let i = 0; i < turf.length; i++) {
      if (trail[i] === team || !ext[i]) {
        if (turf[i] !== team) { turf[i] = team; gained++; }
      }
      if (trail[i] === team) trail[i] = 0;
    }
    return gained;
  }

  function countTurf(turf) {
    let coral = 0, cobalt = 0, neutral = 0;
    for (let i = 0; i < turf.length; i++) {
      if (turf[i] === CORAL) coral++;
      else if (turf[i] === COBALT) cobalt++;
      else neutral++;
    }
    const total = turf.length;
    return { coral, cobalt, neutral, coralPct: Math.round((coral / total) * 100), cobaltPct: Math.round((cobalt / total) * 100) };
  }

  function claimStarBurst(turf, sx, sy, team) {
    const gx = Math.floor((sx - PAD) / CELL), gy = Math.floor((sy - PAD) / CELL);
    const rad = 5;
    let gained = 0;
    for (let ry = -rad; ry <= rad; ry++) for (let rx = -rad; rx <= rad; rx++) {
      const nx = gx + rx, ny = gy + ry;
      if (nx >= 0 && nx < GRID && ny >= 0 && ny < GRID && rx * rx + ry * ry <= rad * rad) {
        if (turf[ny * GRID + nx] !== team) { turf[ny * GRID + nx] = team; gained++; }
      }
    }
    return gained;
  }

  if (typeof globalThis !== "undefined") {
    globalThis.__FT_CORE__ = { GRID, PAD, CELL, CORAL, COBALT, paintLine, applyEnclosure, countTurf, claimStarBurst };
  }
  if (typeof document === "undefined" || !document.getElementById("ft-canvas")) return;

  const $ = (id) => document.getElementById(id);
  const canvas = $("ft-canvas"), ctx = canvas.getContext("2d");
  const modeBearBtn = $("mode-bear-btn"), modeOwlBtn = $("mode-owl-btn"), mode2pBtn = $("mode-2p-btn"), modeDailyBtn = $("mode-daily-btn");
  const soundBtn = $("sound-btn"), restartBtn = $("restart-btn");
  const coralPctEl = $("coral-pct"), cobaltPctEl = $("cobalt-pct"), turnPill = $("turn-pill");
  const overlay = $("overlay"), ovBadge = $("ov-badge"), ovTitle = $("ov-title"), ovStars = $("ov-stars");
  const ovStats = $("ov-stats"), ovCard = $("ov-card"), ovShareBtn = $("ov-share-btn");
  const ovPrimaryBtn = $("ov-primary-btn"), ovFeedback = $("ov-feedback");

  // Colorblind-safe Canvas patterns (Coral /// stripes & Cobalt ••• polka dots)
  function makePattern(kind) {
    const c = document.createElement("canvas"); c.width = 16; c.height = 16;
    const p = c.getContext("2d");
    if (kind === CORAL) {
      p.fillStyle = "rgba(242,92,84,0.38)"; p.fillRect(0, 0, 16, 16);
      p.strokeStyle = "rgba(190,46,38,0.45)"; p.lineWidth = 3;
      p.beginPath(); p.moveTo(-4, 16); p.lineTo(16, -4); p.moveTo(4, 24); p.lineTo(24, 4); p.stroke();
    } else {
      p.fillStyle = "rgba(31,122,140,0.36)"; p.fillRect(0, 0, 16, 16);
      p.fillStyle = "rgba(12,58,68,0.45)";
      p.beginPath(); p.arc(4, 4, 2.3, 0, Math.PI * 2); p.arc(12, 12, 2.3, 0, Math.PI * 2); p.fill();
    }
    return ctx.createPattern(c, "repeat");
  }
  const coralPat = makePattern(CORAL), cobaltPat = makePattern(COBALT);

  let save = (() => {
    try { const r = window.localStorage.getItem(SAVE_KEY); return r ? Object.assign({ muted: false, wins: 0 }, JSON.parse(r)) : { muted: false, wins: 0 }; }
    catch (_e) { return { muted: false, wins: 0 }; }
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

  let mode = "owl", seed = todaySeed(), turf = new Uint8Array(GRID * GRID), trail = new Uint8Array(GRID * GRID);
  let pucks = [], stars = [], pegs = [], turnTeam = CORAL, turnsLeft = { 1: MAX_TURNS, 2: MAX_TURNS };
  let phase = "aim", simTimer = 0, aiTimer = 0, ended = false, popups = [], particles = [];
  let dragPuck = null, dragCur = null, activeStriker = null, aiPreview = null;

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const popup = (x, y, text, color) => popups.push({ x, y, text, color, life: 1.0, max: 1.0 });

  function resetMatch(newMode, customSeed) {
    mode = newMode || mode;
    seed = customSeed || (mode === "daily" ? todaySeed() : 1001 + (Date.now() % 90000));
    const rng = makeRng(seed);
    turf = new Uint8Array(GRID * GRID);
    trail = new Uint8Array(GRID * GRID);
    // Home wedges on opposing corners
    for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
      if (r + c <= 14) turf[r * GRID + c] = CORAL;
      else if ((GRID - 1 - r) + (GRID - 1 - c) <= 14) turf[r * GRID + c] = COBALT;
    }
    pucks = [
      { id: 0, team: CORAL, x: PAD + 95, y: PAD + 95, vx: 0, vy: 0 },
      { id: 1, team: CORAL, x: PAD + 165, y: PAD + 88, vx: 0, vy: 0 },
      { id: 2, team: CORAL, x: PAD + 88, y: PAD + 165, vx: 0, vy: 0 },
      { id: 3, team: COBALT, x: PAD + BOARD - 95, y: PAD + BOARD - 95, vx: 0, vy: 0 },
      { id: 4, team: COBALT, x: PAD + BOARD - 165, y: PAD + BOARD - 88, vx: 0, vy: 0 },
      { id: 5, team: COBALT, x: PAD + BOARD - 88, y: PAD + BOARD - 165, vx: 0, vy: 0 }
    ];
    stars = [
      { x: PAD + 250 + Math.round(rng() * 100), y: PAD + 185 + Math.round(rng() * 60), r: 18, active: true },
      { x: PAD + 250 + Math.round(rng() * 100), y: PAD + 365 + Math.round(rng() * 60), r: 18, active: true }
    ];
    pegs = [
      { x: PAD + 220 + Math.round(rng() * 40), y: PAD + 290 + Math.round(rng() * 30), r: 16 },
      { x: PAD + 380 - Math.round(rng() * 40), y: PAD + 310 - Math.round(rng() * 30), r: 16 }
    ];
    turnTeam = CORAL; turnsLeft = { 1: MAX_TURNS, 2: MAX_TURNS };
    phase = "aim"; simTimer = 0; aiTimer = 0; ended = false;
    dragPuck = null; dragCur = null; activeStriker = null; aiPreview = null;
    popups = []; particles = [];
    overlay.classList.add("hidden"); ovFeedback.textContent = "";
    updateUi();
  }

  function updateUi() {
    const cnt = countTurf(turf);
    coralPctEl.textContent = `${cnt.coralPct}%`;
    cobaltPctEl.textContent = `${cnt.cobaltPct}%`;
    turnPill.textContent = ended
      ? "Match Complete"
      : `${turnTeam === CORAL ? "Foxes" : "Penguins"} · ${turnsLeft[turnTeam]} left`;
    modeBearBtn.classList.toggle("active", mode === "bear");
    modeOwlBtn.classList.toggle("active", mode === "owl");
    mode2pBtn.classList.toggle("active", mode === "2p");
    modeDailyBtn.classList.toggle("active", mode === "daily");
    soundBtn.textContent = save.muted ? "Muted" : "Sound";
    soundBtn.classList.toggle("muted-off", save.muted);
    soundBtn.setAttribute("aria-pressed", String(!save.muted));
    window.__GAME_STATE__ = {
      mode, seed, phase, turnTeam, turnsCoral: turnsLeft[CORAL], turnsCobalt: turnsLeft[COBALT],
      coralPct: cnt.coralPct, cobaltPct: cnt.cobaltPct, ended
    };
  }

  function buildEmojiMap() {
    let out = "";
    for (let r = 0; r < 4; r++) {
      let row = "";
      for (let c = 0; c < 4; c++) {
        let co = 0, cb = 0;
        for (let y = r * 12; y < (r + 1) * 12; y++) for (let x = c * 12; x < (c + 1) * 12; x++) {
          if (turf[y * GRID + x] === CORAL) co++;
          else if (turf[y * GRID + x] === COBALT) cb++;
        }
        row += co > cb + 8 ? "🟥" : (cb > co + 8 ? "🟦" : "🟨");
      }
      out += row + (r < 3 ? "\n" : "");
    }
    return out;
  }

  function finishMatch() {
    ended = true; phase = "over";
    const cnt = countTurf(turf);
    const foxWin = cnt.coralPct >= cnt.cobaltPct;
    const draw = cnt.coralPct === cnt.cobaltPct;
    const margin = Math.abs(cnt.coralPct - cnt.cobaltPct);
    const starsEarned = draw ? 1 : (margin >= 20 || Math.max(cnt.coralPct, cnt.cobaltPct) >= SWEEP_PCT ? 3 : (Math.max(cnt.coralPct, cnt.cobaltPct) >= 50 ? 2 : 1));
    if (foxWin && !draw && mode !== "2p") {
      save.wins = (save.wins || 0) + 1; persist();
      if (window.GamePadGoals) window.GamePadGoals.unlock("flick-turf", "win_match");
    }
    [523, 659, 784, 1046].forEach((f, i) => window.setTimeout(() => tone(f, 0.22, "triangle", 0.08), i * 75));
    ovBadge.textContent = Math.max(cnt.coralPct, cnt.cobaltPct) >= SWEEP_PCT ? "60% SWEEP!" : (mode === "daily" ? `DAILY #${seed}` : "FINAL TURF");
    ovTitle.textContent = draw ? "Golden Tie!" : (foxWin ? "Foxes Win!" : "Penguins Win!");
    ovStars.textContent = "★".repeat(starsEarned) + "☆".repeat(3 - starsEarned);
    ovStats.innerHTML =
      `<div class="ostat"><span>Foxes</span><strong>${cnt.coralPct}%</strong></div>` +
      `<div class="ostat"><span>Penguins</span><strong>${cnt.cobaltPct}%</strong></div>`;
    ovCard.textContent = `Flick Turf · ${cnt.coralPct}% 🟥 vs ${cnt.cobaltPct}% 🟦\n${buildEmojiMap()}`;
    overlay.classList.remove("hidden");
    updateUi();
  }

  function launchPuck(puck, vx, vy) {
    puck.vx = vx; puck.vy = vy;
    activeStriker = puck;
    trail.fill(0);
    phase = "sim"; simTimer = 0;
    turnsLeft[turnTeam] = Math.max(0, turnsLeft[turnTeam] - 1);
    tone(290, 0.1, "triangle", 0.09, 180);
    updateUi();
  }

  function pickAiShot() {
    const mine = pucks.filter((p) => p.team === COBALT);
    const p = mine[Math.floor(Math.random() * mine.length)];
    // Target either active Gold Star Peg or open center diagonal sweep
    const star = stars.find((s) => s.active);
    const tx = star ? star.x : PAD + BOARD * (mode === "bear" ? 0.35 + Math.random() * 0.3 : 0.32);
    const ty = star ? star.y : PAD + BOARD * (mode === "bear" ? 0.35 + Math.random() * 0.3 : 0.32);
    let ang = Math.atan2(ty - p.y, tx - p.x);
    if (mode === "bear") ang += (Math.random() - 0.5) * 0.65;
    const pwr = mode === "owl" ? 640 : 480 + Math.random() * 200;
    return { puck: p, vx: Math.cos(ang) * pwr, vy: Math.sin(ang) * pwr };
  }

  function step(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i]; pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].life -= dt; popups[i].y -= 28 * dt;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }
    if (ended) return;

    if (phase === "aim" && mode !== "2p" && turnTeam === COBALT) {
      if (!aiPreview) { aiPreview = pickAiShot(); aiTimer = 0.45; }
      if ((aiTimer -= dt) <= 0) {
        const s = aiPreview; aiPreview = null;
        launchPuck(s.puck, s.vx, s.vy);
      }
      return;
    }

    if (phase !== "sim") return;
    simTimer += dt;
    const prev = pucks.map((p) => ({ x: p.x, y: p.y }));
    const friction = Math.pow(0.18, dt);

    pucks.forEach((p, idx) => {
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= friction; p.vy *= friction;
      if (Math.hypot(p.vx, p.vy) < 12) { p.vx = 0; p.vy = 0; }
      // Wall bounces
      if (p.x - PUCK_R < PAD) { p.x = PAD + PUCK_R; p.vx = Math.abs(p.vx) * 0.86; tone(420, 0.04, "sine", 0.04); }
      if (p.x + PUCK_R > PAD + BOARD) { p.x = PAD + BOARD - PUCK_R; p.vx = -Math.abs(p.vx) * 0.86; tone(420, 0.04, "sine", 0.04); }
      if (p.y - PUCK_R < PAD) { p.y = PAD + PUCK_R; p.vy = Math.abs(p.vy) * 0.86; tone(420, 0.04, "sine", 0.04); }
      if (p.y + PUCK_R > PAD + BOARD) { p.y = PAD + BOARD - PUCK_R; p.vy = -Math.abs(p.vy) * 0.86; tone(420, 0.04, "sine", 0.04); }
      // Peg bounces
      pegs.forEach((g) => {
        const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy) || 1, md = PUCK_R + g.r;
        if (d < md) {
          const nx = dx / d, ny = dy / d; p.x = g.x + nx * md; p.y = g.y + ny * md;
          const vn = p.vx * nx + p.vy * ny;
          if (vn < 0) { p.vx -= 1.9 * vn * nx; p.vy -= 1.9 * vn * ny; tone(640, 0.06, "triangle", 0.07); }
        }
      });
      // Gold Star burst strictly rewards striker's team!
      stars.forEach((st) => {
        if (!st.active) return;
        if (Math.hypot(p.x - st.x, p.y - st.y) < PUCK_R + st.r) {
          st.active = false;
          claimStarBurst(turf, st.x, st.y, p.team);
          if (window.GamePadGoals && p.team === CORAL) window.GamePadGoals.unlock("flick-turf", "claim_star");
          popup(st.x, st.y - 20, "+STAR!", "#b45309");
          tone(880, 0.2, "triangle", 0.1, 1175);
        }
      });
      if (activeStriker === p) paintLine(trail, prev[idx].x, prev[idx].y, p.x, p.y, p.team, 1);
    });

    // Elastic puck collisions
    for (let i = 0; i < pucks.length; i++) for (let j = i + 1; j < pucks.length; j++) {
      const a = pucks[i], b = pucks[j];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, md = PUCK_R * 2;
      if (d < md) {
        const nx = dx / d, ny = dy / d, ov = (md - d) / 2;
        a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
        const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (vn < 0) {
          const imp = -0.94 * vn;
          a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny;
          tone(220, 0.06, "sine", 0.08, 120);
        }
      }
    }

    const moving = pucks.some((p) => p.vx !== 0 || p.vy !== 0);
    if (!moving || simTimer >= 3.2) {
      pucks.forEach((p) => { p.vx = 0; p.vy = 0; });
      if (activeStriker) {
        const gained = applyEnclosure(turf, trail, activeStriker.team);
        const pctGain = Math.max(1, Math.round((gained / (GRID * GRID)) * 100));
        if (window.GamePadGoals && activeStriker.team === CORAL && pctGain >= 8) {
          window.GamePadGoals.unlock("flick-turf", "big_loop");
        }
        if (gained > 0) {
          popup(activeStriker.x, activeStriker.y - 26, `+${pctGain}%`, activeStriker.team === CORAL ? "#b91c1c" : "#0e7490");
          tone(440 + Math.min(400, pctGain * 18), 0.16, "triangle", 0.09);
        }
        activeStriker = null;
      }
      const cnt = countTurf(turf);
      if (cnt.coralPct >= SWEEP_PCT || cnt.cobaltPct >= SWEEP_PCT || (turnsLeft[CORAL] === 0 && turnsLeft[COBALT] === 0)) {
        finishMatch(); return;
      }
      turnTeam = turnTeam === CORAL ? COBALT : CORAL;
      phase = "aim";
      updateUi();
    }
  }

  function render() {
    ctx.clearRect(0, 0, W, W);
    ctx.fillStyle = "#c8965d"; ctx.fillRect(0, 0, W, W);
    ctx.fillStyle = "#f3efe6"; ctx.strokeStyle = "#6e4522"; ctx.lineWidth = 6;
    ctx.fillRect(PAD, PAD, BOARD, BOARD); ctx.strokeRect(PAD, PAD, BOARD, BOARD);

    // Draw turf & trail grid using colorblind-safe patterns
    for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
      const i = r * GRID + c, t = turf[i];
      if (t === CORAL) { ctx.fillStyle = coralPat; ctx.fillRect(PAD + c * CELL, PAD + r * CELL, CELL + 0.5, CELL + 0.5); }
      else if (t === COBALT) { ctx.fillStyle = cobaltPat; ctx.fillRect(PAD + c * CELL, PAD + r * CELL, CELL + 0.5, CELL + 0.5); }
      if (trail[i]) {
        ctx.fillStyle = trail[i] === CORAL ? "rgba(242,92,84,0.72)" : "rgba(31,122,140,0.72)";
        ctx.fillRect(PAD + c * CELL, PAD + r * CELL, CELL, CELL);
      }
    }

    // Center brass pegs & Gold Star pegs
    pegs.forEach((g) => {
      ctx.fillStyle = "#d99b52"; ctx.strokeStyle = "#6e4522"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    stars.forEach((st) => {
      if (!st.active) return;
      ctx.fillStyle = "#fef08a"; ctx.strokeStyle = "#b45309"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f59e0b"; ctx.font = "900 18px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("★", st.x, st.y + 6); ctx.textAlign = "left";
    });

    // Aim dotted preview
    if (dragPuck && dragCur && phase === "aim") {
      const dx = dragPuck.x - dragCur.x, dy = dragPuck.y - dragCur.y;
      const dist = Math.hypot(dx, dy);
      if (dist >= 12) {
        const pwr = Math.min(180, dist);
        const nx = dx / dist, ny = dy / dist;
        ctx.strokeStyle = dragPuck.team === CORAL ? "#b91c1c" : "#0c4a6e";
        ctx.lineWidth = 5; ctx.setLineDash([8, 8]);
        ctx.beginPath(); ctx.moveTo(dragPuck.x, dragPuck.y);
        ctx.lineTo(dragPuck.x + nx * pwr * 1.4, dragPuck.y + ny * pwr * 1.4); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    if (aiPreview) {
      ctx.strokeStyle = "#0e7490"; ctx.lineWidth = 4; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.arc(aiPreview.puck.x, aiPreview.puck.y, PUCK_R + 9, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }

    // Pucks (distinct Fox ears vs Penguin silhouette!)
    pucks.forEach((p) => {
      const active = phase === "aim" && p.team === turnTeam && (mode === "2p" || turnTeam === CORAL);
      if (active) {
        ctx.strokeStyle = p.team === CORAL ? "#f25c54" : "#1f7a8c";
        ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, PUCK_R + 6, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.save(); ctx.translate(p.x, p.y);
      if (p.team === CORAL) {
        ctx.fillStyle = "#f25c54"; ctx.strokeStyle = "#7f1d1d"; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, PUCK_R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.moveTo(-11, -6); ctx.lineTo(-10, -18); ctx.lineTo(-2, -10); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(11, -6); ctx.lineTo(10, -18); ctx.lineTo(2, -10); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(-6, 0, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(6, 0, 2.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = "#1f7a8c"; ctx.strokeStyle = "#0c3a44"; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, PUCK_R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#e0f2fe"; ctx.beginPath(); ctx.ellipse(0, 4, 12, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(4, 0); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(-6, -5, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(6, -5, 2.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    });

    popups.forEach((pop) => {
      ctx.save(); ctx.globalAlpha = Math.max(0, pop.life / pop.max);
      ctx.font = "900 22px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.strokeStyle = "#fffdf8"; ctx.lineWidth = 5; ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y); ctx.restore();
    });
  }

  function toBoardPt(e) {
    const rect = canvas.getBoundingClientRect();
    const s = Math.min(rect.width / W, rect.height / W);
    return {
      x: (e.clientX - (rect.left + (rect.width - W * s) / 2)) / s,
      y: (e.clientY - (rect.top + (rect.height - W * s) / 2)) / s
    };
  }
  canvas.addEventListener("pointerdown", (e) => {
    if (ended || phase !== "aim" || (mode !== "2p" && turnTeam !== CORAL)) return;
    const pt = toBoardPt(e);
    const mine = pucks.filter((p) => p.team === turnTeam);
    const hit = mine.find((p) => Math.hypot(pt.x - p.x, pt.y - p.y) <= PUCK_R + 18);
    if (hit) { dragPuck = hit; dragCur = pt; }
  });
  canvas.addEventListener("pointermove", (e) => { if (dragPuck) dragCur = toBoardPt(e); });
  window.addEventListener("pointerup", () => {
    if (!dragPuck || !dragCur) { dragPuck = null; return; }
    const dx = dragPuck.x - dragCur.x, dy = dragPuck.y - dragCur.y, d = Math.hypot(dx, dy);
    if (d >= 12) {
      const spd = Math.min(820, d * 5.2);
      launchPuck(dragPuck, (dx / d) * spd, (dy / d) * spd);
    }
    dragPuck = null; dragCur = null;
  });

  modeBearBtn.addEventListener("click", () => resetMatch("bear"));
  modeOwlBtn.addEventListener("click", () => resetMatch("owl"));
  mode2pBtn.addEventListener("click", () => resetMatch("2p"));
  modeDailyBtn.addEventListener("click", () => resetMatch("daily"));
  soundBtn.addEventListener("click", () => { save.muted = !save.muted; persist(); updateUi(); });
  restartBtn.addEventListener("click", () => resetMatch(mode, mode === "daily" ? seed : undefined));
  ovPrimaryBtn.addEventListener("click", () => resetMatch(mode));
  ovShareBtn.addEventListener("click", async () => {
    const url = buildShareUrl("flick-turf", `#ft=${seed}`);
    const text = `${ovCard.textContent}\n${url}`;
    try { await navigator.clipboard.writeText(text); ovFeedback.textContent = "Copied map + link!"; }
    catch (_e) { ovCard.textContent = text; ovFeedback.textContent = "Select & copy map above!"; }
  });
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(k)) e.preventDefault();
    if (k === "r") resetMatch(mode, mode === "daily" ? seed : undefined);
    else if (k === "m") { save.muted = !save.muted; persist(); updateUi(); }
  });

  let lastAt = 0;
  function frame(now) {
    if (!lastAt) lastAt = now;
    const dt = Math.min(0.033, (now - lastAt) / 1000); lastAt = now;
    step(dt); render(); window.requestAnimationFrame(frame);
  }
  if (window.GamePadGoals) window.GamePadGoals.mount("flick-turf");
  const boot = parseHash(window.location.hash);
  if (boot) resetMatch("daily", boot);
  else resetMatch("owl");
  window.requestAnimationFrame(frame);
})();
