(function () {
  "use strict";

  const SAVE_KEY = "gamepad_boingputt_v1", W = 960, H = 600;
  const BX = 48, BY = 68, BW = 864, BH = 484, BALL_R = 16, CUP_R = 27;

  // 6 handcrafted Greenhouse holes (all inside bounds, zero blind shots!)
  const HOLES = [
    { name: "First Boing", par: 2, start: [148, 360], cup: [804, 300],
      walls: [], bumpers: [{ x: 470, y: 205, r: 34 }], rings: [], water: [] },
    { name: "Dewdrop Hop", par: 2, start: [140, 420], cup: [808, 185],
      walls: [{ x: 430, y: 280, w: 34, h: 272 }],
      bumpers: [{ x: 640, y: 380, r: 32 }],
      rings: [{ x: 350, y: 200, r: 28 }], water: [] },
    { name: "Twin Caps", par: 3, start: [130, 310], cup: [824, 310],
      walls: [{ x: 460, y: 245, w: 40, h: 130 }],
      bumpers: [{ x: 320, y: 185, r: 32 }, { x: 620, y: 425, r: 32 }],
      rings: [{ x: 480, y: 150, r: 26 }], water: [] },
    { name: "Lagoon Bridge", par: 3, start: [136, 405], cup: [820, 225],
      walls: [], bumpers: [{ x: 480, y: 155, r: 32 }, { x: 700, y: 405, r: 30 }],
      rings: [{ x: 440, y: 315, r: 28 }],
      water: [{ x: 360, y: 350, w: 220, h: 140 }] },
    { name: "Pinball Pot", par: 3, start: [128, 456], cup: [818, 152],
      walls: [{ x: 290, y: 240, w: 180, h: 28 }, { x: 560, y: 340, w: 30, h: 170 }],
      bumpers: [{ x: 230, y: 165, r: 30 }, { x: 540, y: 210, r: 34 }, { x: 745, y: 380, r: 30 }],
      rings: [{ x: 410, y: 390, r: 26 }], water: [] },
    { name: "Grand Finale", par: 4, start: [124, 312], cup: [834, 312],
      walls: [{ x: 370, y: 68, w: 28, h: 190 }, { x: 590, y: 340, w: 28, h: 212 }],
      bumpers: [{ x: 260, y: 420, r: 32 }, { x: 495, y: 305, r: 34 }, { x: 720, y: 165, r: 30 }],
      rings: [{ x: 325, y: 285, r: 26 }, { x: 645, y: 215, r: 26 }],
      water: [{ x: 430, y: 430, w: 140, h: 100 }] }
  ];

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
    const m = String(raw || "").match(/^#bp=(\d{1,8})$/);
    return m ? Number(m[1]) : null;
  }
  function getDailyOrder(seed) {
    const rng = makeRng(seed), pool = [0, 1, 2, 3, 4, 5];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    return pool.slice(0, 3);
  }

  // Export geometry/bounds sanity check for Node tests
  if (typeof globalThis !== "undefined") {
    globalThis.__BP_CORE__ = { HOLES, BX, BY, BW, BH, BALL_R, CUP_R, getDailyOrder, todaySeed };
  }
  if (typeof document === "undefined" || !document.getElementById("bp-canvas")) return;

  const $ = (id) => document.getElementById(id);
  const canvas = $("bp-canvas"), ctx = canvas.getContext("2d");
  const modeTourBtn = $("mode-tour-btn"), modeDailyBtn = $("mode-daily-btn"), holesBtn = $("holes-btn");
  const hudInfo = $("hud-info"), soundBtn = $("sound-btn"), retryBtn = $("retry-btn");
  const overlay = $("overlay"), ovBadge = $("ov-badge"), ovTitle = $("ov-title"), ovStars = $("ov-stars");
  const ovStats = $("ov-stats"), ovCard = $("ov-card"), ovShareBtn = $("ov-share-btn");
  const ovPrimaryBtn = $("ov-primary-btn"), ovFeedback = $("ov-feedback");
  const holesDrawer = $("holes-drawer"), holesGrid = $("holes-grid"), closeHolesBtn = $("close-holes-btn");

  let save = (() => {
    try { const r = window.localStorage.getItem(SAVE_KEY); return r ? Object.assign({ stars: {}, muted: false }, JSON.parse(r)) : { stars: {}, muted: false }; }
    catch (_e) { return { stars: {}, muted: false }; }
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

  let mode = "tour", seed = todaySeed(), dailyOrder = getDailyOrder(seed), dailyStep = 0;
  let holeIdx = 0, strokes = 0, cupScores = [], bankCount = 0, reSlings = 1, slowTimer = 0;
  let lastLaunch = [148, 360], ghostArc = [], curArc = [], particles = [], popups = [];
  let ball = { x: 148, y: 360, vx: 0, vy: 0, moving: false, sunk: false };
  let dragging = false, dragStart = null, dragNow = null, keysAimAng = 0, ringCool = [];
  const popup = (x, y, text, color) => popups.push({ x, y, text, color, life: 0.95, max: 0.95 });

  function burst(x, y, colors, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, spd = 80 + Math.random() * 200;
      particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, c: colors[i % colors.length], life: 0.55, max: 0.55 });
    }
  }

  function loadHole(idx, keepGhost) {
    holeIdx = Math.max(0, Math.min(HOLES.length - 1, idx));
    const h = HOLES[holeIdx];
    ball = { x: h.start[0], y: h.start[1], vx: 0, vy: 0, moving: false, sunk: false };
    lastLaunch = h.start.slice();
    strokes = 0; bankCount = 0; reSlings = 1; slowTimer = 0;
    dragging = false; dragStart = null; dragNow = null;
    ringCool = h.rings.map(() => 0);
    if (!keepGhost) ghostArc = [];
    curArc = []; particles = []; popups = [];
    keysAimAng = Math.atan2(h.cup[1] - h.start[1], h.cup[0] - h.start[0]);
    overlay.classList.add("hidden"); holesDrawer.classList.add("hidden"); ovFeedback.textContent = "";
    updateUi();
  }

  function startMode(m, customSeed) {
    mode = m;
    if (m === "daily") {
      seed = customSeed || todaySeed();
      dailyOrder = getDailyOrder(seed);
      dailyStep = 0; cupScores = [];
      if (window.GamePadTelemetry) window.GamePadTelemetry.startSession("boing-putt", "daily");
      loadHole(dailyOrder[0], false);
    } else {
      if (window.GamePadTelemetry) window.GamePadTelemetry.startSession("boing-putt", "tour");
      loadHole(0, false);
    }
    bpActAt = Date.now();
  }

  function updateUi() {
    const h = HOLES[holeIdx];
    hudInfo.textContent = mode === "daily"
      ? `Cup ${dailyStep + 1}/3 · ${strokes}/${h.par}`
      : `Hole ${holeIdx + 1}/6 · ${strokes}/${h.par}`;
    modeTourBtn.classList.toggle("active", mode === "tour");
    modeDailyBtn.classList.toggle("active", mode === "daily");
    soundBtn.textContent = save.muted ? "Muted" : "Sound";
    soundBtn.classList.toggle("muted-off", save.muted);
    soundBtn.setAttribute("aria-pressed", String(!save.muted));
    window.__GAME_STATE__ = {
      mode, seed, holeIdx, strokes, par: h.par, bankCount, reSlings,
      slowMo: slowTimer > 0, moving: ball.moving, sunk: ball.sunk
    };
  }

  function fireShot(vx, vy, isResling) {
    if (!isResling) {
      lastLaunch = [ball.x, ball.y];
      ghostArc = curArc.slice(); curArc = [[ball.x, ball.y]];
      strokes += 1;
    } else {
      reSlings = Math.max(0, reSlings - 1);
      slowTimer = 0;
      if (window.GamePadGoals) window.GamePadGoals.unlock("boing-putt", "resling");
      popup(ball.x, ball.y - 26, "RE-SLING!", "#0284c7");
    }
    ball.vx = vx; ball.vy = vy; ball.moving = true;
    if (window.GamePadTelemetry) {
      window.GamePadTelemetry.inc("shots");
      if (isResling) window.GamePadTelemetry.inc("reSlings");
      window.GamePadTelemetry.recordRt(Date.now() - bpActAt);
    }
    bpActAt = Date.now();
    tone(isResling ? 540 : 280, 0.12, "triangle", 0.09, isResling ? 880 : 160);
    updateUi();
  }

  function sinkHole() {
    ball.sunk = true; ball.moving = false; ball.vx = 0; ball.vy = 0;
    const h = HOLES[holeIdx];
    const starsEarned = (strokes <= h.par - 1 || bankCount >= 3) ? 3 : (strokes <= h.par ? 2 : 1);
    const prev = save.stars[String(holeIdx)] || 0;
    if (starsEarned > prev) { save.stars[String(holeIdx)] = starsEarned; persist(); }
    if (starsEarned === 3 && window.GamePadGoals) window.GamePadGoals.unlock("boing-putt", "three_star");
    if (window.GamePadTelemetry) {
      window.GamePadTelemetry.inc("holesCleared");
      window.GamePadTelemetry.inc("parSum", h.par);
      if (starsEarned === 3) window.GamePadTelemetry.inc("threeStars");
    }
    bpActAt = Date.now();
    burst(h.cup[0], h.cup[1], ["#f5c542", "#70e000", "#ef4444", "#fff"], 26);
    [523, 659, 784, 1046].forEach((f, i) => window.setTimeout(() => tone(f, 0.2, "triangle", 0.09), i * 75));

    if (mode === "daily") {
      cupScores.push({ strokes, par: h.par, banks: bankCount });
      const cupDone = dailyStep >= 2;
      ovBadge.textContent = cupDone ? `DAILY CUP #${seed}` : `CUP HOLE ${dailyStep + 1}/3`;
      ovTitle.textContent = cupDone ? "Cup Complete!" : "Sunk!";
      ovStars.textContent = "★".repeat(starsEarned) + "☆".repeat(3 - starsEarned);
      const diff = strokes - h.par;
      ovStats.innerHTML =
        `<div class="ostat"><span>Strokes</span><strong>${strokes}</strong></div>` +
        `<div class="ostat"><span>Par</span><strong>${diff <= 0 ? diff : "+" + diff}</strong></div>` +
        `<div class="ostat"><span>Banks</span><strong>×${Math.max(1, bankCount)}</strong></div>`;
      if (cupDone) {
        const tot = cupScores.reduce((a, b) => a + b.strokes, 0);
        const totPar = cupScores.reduce((a, b) => a + b.par, 0);
        const badges = cupScores.map((c) => c.strokes <= c.par - 1 ? "🟢" : (c.strokes <= c.par ? "🟡" : "🟠")).join("");
        ovCard.textContent = `Boing Putt! #${seed}\n${badges} · ${tot}/${totPar} · Max ×${Math.max(...cupScores.map((c) => c.banks), 1)}`;
        ovCard.classList.remove("hidden"); ovShareBtn.classList.remove("hidden");
        ovPrimaryBtn.textContent = "Play Again";
        if (window.GamePadTelemetry) window.GamePadTelemetry.endSession("cup_complete");
      } else {
        ovCard.classList.add("hidden"); ovShareBtn.classList.add("hidden");
        ovPrimaryBtn.textContent = "Next Cup Hole";
      }
    } else {
      ovBadge.textContent = `HOLE ${holeIdx + 1}/6`;
      ovTitle.textContent = strokes <= 1 ? "HOLE IN ONE!" : (bankCount >= 2 ? `×${bankCount} BANK SINK!` : "Sunk!");
      ovStars.textContent = "★".repeat(starsEarned) + "☆".repeat(3 - starsEarned);
      ovStats.innerHTML =
        `<div class="ostat"><span>Strokes</span><strong>${strokes}</strong></div>` +
        `<div class="ostat"><span>Par</span><strong>${h.par}</strong></div>` +
        `<div class="ostat"><span>Banks</span><strong>×${Math.max(1, bankCount)}</strong></div>`;
      ovCard.classList.add("hidden"); ovShareBtn.classList.add("hidden");
      ovPrimaryBtn.textContent = holeIdx + 1 < HOLES.length ? "Next Hole" : "Replay Course";
    }
    overlay.classList.remove("hidden");
    updateUi();
  }

  function step(rawDt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.life -= rawDt; p.x += p.vx * rawDt; p.y += p.vy * rawDt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].life -= rawDt; popups[i].y -= 30 * rawDt;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }
    if (ball.sunk) return;

    let dt = rawDt;
    if (slowTimer > 0) {
      slowTimer = Math.max(0, slowTimer - rawDt);
      dt = rawDt * 0.22;
      if (slowTimer === 0 && dragging && ball.moving) { dragging = false; }
    }
    ringCool = ringCool.map((c) => Math.max(0, c - rawDt));
    if (!ball.moving) return;

    const h = HOLES[holeIdx];
    const sub = 3, sdt = dt / sub;
    for (let s = 0; s < sub; s++) {
      ball.x += ball.vx * sdt; ball.y += ball.vy * sdt;
      ball.vx *= Math.pow(0.42, sdt); ball.vy *= Math.pow(0.42, sdt);

      // Outer terracotta walls
      if (ball.x - BALL_R < BX) { ball.x = BX + BALL_R; ball.vx = Math.abs(ball.vx) * 0.86; bankCount += 1; tone(320, 0.05, "sine", 0.06); }
      if (ball.x + BALL_R > BX + BW) { ball.x = BX + BW - BALL_R; ball.vx = -Math.abs(ball.vx) * 0.86; bankCount += 1; tone(320, 0.05, "sine", 0.06); }
      if (ball.y - BALL_R < BY) { ball.y = BY + BALL_R; ball.vy = Math.abs(ball.vy) * 0.86; bankCount += 1; tone(320, 0.05, "sine", 0.06); }
      if (ball.y + BALL_R > BY + BH) { ball.y = BY + BH - BALL_R; ball.vy = -Math.abs(ball.vy) * 0.86; bankCount += 1; tone(320, 0.05, "sine", 0.06); }

      // Rect walls
      h.walls.forEach((wl) => {
        const cx = Math.max(wl.x, Math.min(wl.x + wl.w, ball.x));
        const cy = Math.max(wl.y, Math.min(wl.y + wl.h, ball.y));
        const dx = ball.x - cx, dy = ball.y - cy, dSq = dx * dx + dy * dy;
        if (dSq < BALL_R * BALL_R) {
          const d = Math.sqrt(Math.max(0.001, dSq)), nx = dx / d, ny = dy / d;
          ball.x = cx + nx * BALL_R; ball.y = cy + ny * BALL_R;
          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) { ball.vx -= 1.85 * vn * nx; ball.vy -= 1.85 * vn * ny; bankCount += 1; tone(280, 0.05, "sine", 0.06); }
        }
      });

      // White-polka-dot Toadstool Bumpers (boing + refresh Re-Sling!)
      h.bumpers.forEach((b) => {
        const dx = ball.x - b.x, dy = ball.y - b.y, d = Math.hypot(dx, dy) || 1, md = BALL_R + b.r;
        if (d < md) {
          const nx = dx / d, ny = dy / d; ball.x = b.x + nx * md; ball.y = b.y + ny * md;
          const spd = Math.max(360, Math.hypot(ball.vx, ball.vy) * 1.12);
          ball.vx = nx * spd; ball.vy = ny * spd;
          bankCount += 1; reSlings = 1;
          if (window.GamePadTelemetry) window.GamePadTelemetry.inc("bankHits");
          if (window.GamePadGoals) window.GamePadGoals.unlock("boing-putt", "bank_hit");
          popup(b.x, b.y - b.r - 12, `×${bankCount} BOING!`, "#92400e");
          burst(ball.x, ball.y, ["#ef4444", "#fff", "#f5c542"], 8);
          tone(440 + Math.min(360, bankCount * 70), 0.12, "triangle", 0.09, 640);
        }
      });

      // Dewdrop Rings refresh mid-air Re-Sling!
      h.rings.forEach((rg, idx) => {
        if (ringCool[idx] <= 0 && Math.hypot(ball.x - rg.x, ball.y - rg.y) < rg.r + BALL_R) {
          ringCool[idx] = 0.8; reSlings = 1;
          popup(rg.x, rg.y - 32, "RE-SLING READY!", "#0284c7");
          tone(784, 0.14, "sine", 0.08, 1046);
        }
      });

      // Water trough recovery (+1 stroke cap, no infinite loop!)
      for (const wt of h.water) {
        if (ball.x > wt.x && ball.x < wt.x + wt.w && ball.y > wt.y && ball.y < wt.y + wt.h) {
          burst(ball.x, ball.y, ["#38bdf8", "#fff"], 12);
          popup(ball.x, ball.y - 16, "SPLASH +1", "#0369a1");
          tone(220, 0.18, "sine", 0.09, 100);
          ball.x = lastLaunch[0]; ball.y = lastLaunch[1];
          ball.vx = 0; ball.vy = 0; ball.moving = false;
          strokes += 1; reSlings = 1;
          if (window.GamePadTelemetry) window.GamePadTelemetry.inc("waterResets");
          bpActAt = Date.now();
          updateUi(); return;
        }
      }

      // Magnetic cup lip
      const cdx = h.cup[0] - ball.x, cdy = h.cup[1] - ball.y, cd = Math.hypot(cdx, cdy);
      if (cd < CUP_R + 12) {
        ball.vx += (cdx / Math.max(1, cd)) * 420 * sdt;
        ball.vy += (cdy / Math.max(1, cd)) * 420 * sdt;
        if (cd < CUP_R * 0.85) { sinkHole(); return; }
      }
    }

    if (curArc.length === 0 || Math.hypot(ball.x - curArc[curArc.length - 1][0], ball.y - curArc[curArc.length - 1][1]) > 14) {
      curArc.push([ball.x, ball.y]);
    }
    if (Math.hypot(ball.vx, ball.vy) < 18) {
      ball.vx = 0; ball.vy = 0; ball.moving = false; reSlings = 1; slowTimer = 0; updateUi();
    }
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#e1f5e9"; ctx.fillRect(0, 0, W, H);
    const h = HOLES[holeIdx];

    // Felt green + terracotta border
    ctx.fillStyle = "#5ec28d"; ctx.strokeStyle = "#d96b43"; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.roundRect(BX, BY, BW, BH, 26); ctx.fill(); ctx.stroke();

    // Subtle felt stripe mowing texture
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    for (let x = BX + 12; x < BX + BW - 12; x += 72) ctx.fillRect(x, BY + 8, 36, BH - 16);

    // Water troughs
    h.water.forEach((wt) => {
      ctx.fillStyle = "#38bdf8"; ctx.strokeStyle = "#0369a1"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(wt.x, wt.y, wt.w, wt.h, 18); ctx.fill(); ctx.stroke();
    });
    // Dewdrop Rings
    h.rings.forEach((rg) => {
      ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 5; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    });
    // Ghost arc of previous attempt
    if (ghostArc.length > 1) {
      ctx.strokeStyle = "rgba(30,61,48,0.28)"; ctx.lineWidth = 4; ctx.setLineDash([6, 8]);
      ctx.beginPath(); ctx.moveTo(ghostArc[0][0], ghostArc[0][1]);
      ghostArc.forEach((pt) => ctx.lineTo(pt[0], pt[1])); ctx.stroke(); ctx.setLineDash([]);
    }
    // Terracotta inner walls
    h.walls.forEach((wl) => {
      ctx.fillStyle = "#d96b43"; ctx.strokeStyle = "#6e2c14"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(wl.x, wl.y, wl.w, wl.h, 10); ctx.fill(); ctx.stroke();
    });
    // Cup & golden flag
    ctx.fillStyle = "#1e3d30"; ctx.strokeStyle = "#fbf7ee"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(h.cup[0], h.cup[1], CUP_R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#78350f"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(h.cup[0], h.cup[1]); ctx.lineTo(h.cup[0], h.cup[1] - 58); ctx.stroke();
    ctx.fillStyle = "#f5c542"; ctx.beginPath(); ctx.moveTo(h.cup[0], h.cup[1] - 58); ctx.lineTo(h.cup[0] + 34, h.cup[1] - 46); ctx.lineTo(h.cup[0], h.cup[1] - 32); ctx.closePath(); ctx.fill();

    // Polka-dot Toadstool Bumpers (high contrast vs mint felt!)
    h.bumpers.forEach((b) => {
      ctx.fillStyle = "#ef4444"; ctx.strokeStyle = "#3b1d12"; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(b.x - 10, b.y - 8, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(b.x + 11, b.y - 5, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(b.x, b.y + 11, 7, 0, Math.PI * 2); ctx.fill();
    });

    // Dark-outlined slingshot aim preview dots
    if (dragging && dragStart && dragNow) {
      const dx = dragStart.x - dragNow.x, dy = dragStart.y - dragNow.y, d = Math.hypot(dx, dy);
      if (d >= 10) {
        const nx = dx / d, ny = dy / d, pwr = Math.min(220, d);
        for (let i = 1; i <= 7; i++) {
          const px = ball.x + nx * pwr * i * 0.14, py = ball.y + ny * pwr * i * 0.14;
          ctx.fillStyle = "#f5c542"; ctx.strokeStyle = "#1e3d30"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(px, py, 6.5 - i * 0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
    }

    // Slow-mo Re-Sling radial timer halo (works muted!)
    if (slowTimer > 0) {
      ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(ball.x, ball.y, BALL_R + 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (slowTimer / 1.4)); ctx.stroke();
    }
    // Squishy Foam Frog Ball
    if (!ball.sunk) {
      ctx.save(); ctx.translate(ball.x, ball.y);
      ctx.fillStyle = "#70e000"; ctx.strokeStyle = "#1f4d14"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 0, BALL_R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-7, -12, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(7, -12, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#14290d";
      ctx.beginPath(); ctx.arc(-7, -12, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, -12, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#1f4d14"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(0, 1, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.restore();
    }

    // First-shot micro hint
    if (holeIdx === 0 && strokes === 0 && !ball.moving) {
      ctx.fillStyle = "rgba(30,61,48,0.84)";
      ctx.beginPath(); ctx.roundRect(W / 2 - 140, 14, 280, 34, 17); ctx.fill();
      ctx.fillStyle = "#fbf7ee"; ctx.font = "800 14px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Drag anywhere & release to putt!", W / 2, 36); ctx.textAlign = "left";
    }
    particles.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;
    popups.forEach((pop) => {
      ctx.save(); ctx.globalAlpha = Math.max(0, pop.life / pop.max);
      ctx.font = "900 22px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.strokeStyle = "#fbf7ee"; ctx.lineWidth = 5; ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y); ctx.restore();
    });
  }

  function toPt(e) {
    const r = canvas.getBoundingClientRect(), s = Math.min(r.width / W, r.height / H);
    return { x: (e.clientX - (r.left + (r.width - W * s) / 2)) / s, y: (e.clientY - (r.top + (r.height - H * s) / 2)) / s };
  }
  canvas.addEventListener("pointerdown", (e) => {
    if (ball.sunk) return;
    if (ball.moving && reSlings <= 0) return;
    dragging = true; dragStart = toPt(e); dragNow = dragStart;
    if (ball.moving) slowTimer = 1.4;
  });
  canvas.addEventListener("pointermove", (e) => { if (dragging) dragNow = toPt(e); });
  window.addEventListener("pointerup", () => {
    if (!dragging || !dragStart || !dragNow) { dragging = false; return; }
    const dx = dragStart.x - dragNow.x, dy = dragStart.y - dragNow.y, d = Math.hypot(dx, dy);
    const wasMoving = ball.moving;
    dragging = false;
    if (d >= 10) {
      const spd = Math.min(820, d * 4.5);
      fireShot((dx / d) * spd, (dy / d) * spd, wasMoving);
    } else if (wasMoving) slowTimer = 0;
  });

  function renderHolesDrawer() {
    holesGrid.innerHTML = "";
    HOLES.forEach((h, i) => {
      const b = document.createElement("button"); b.type = "button";
      b.className = "hole-btn" + (i === holeIdx ? " active" : "");
      const st = save.stars[String(i)] || 0;
      b.innerHTML = `<strong>Hole ${i + 1}</strong><br>${h.name}<span class="hole-stars">${"★".repeat(st)}${"☆".repeat(3 - st)}</span>`;
      b.addEventListener("click", () => { mode = "tour"; loadHole(i, false); });
      holesGrid.appendChild(b);
    });
  }

  modeTourBtn.addEventListener("click", () => startMode("tour"));
  modeDailyBtn.addEventListener("click", () => startMode("daily"));
  holesBtn.addEventListener("click", () => { renderHolesDrawer(); holesDrawer.classList.remove("hidden"); });
  closeHolesBtn.addEventListener("click", () => holesDrawer.classList.add("hidden"));
  soundBtn.addEventListener("click", () => { save.muted = !save.muted; persist(); updateUi(); });
  retryBtn.addEventListener("click", () => loadHole(holeIdx, true));
  ovPrimaryBtn.addEventListener("click", () => {
    if (mode === "daily") {
      if (dailyStep < 2) { dailyStep += 1; loadHole(dailyOrder[dailyStep], false); }
      else startMode("daily", seed);
    } else {
      loadHole((holeIdx + 1) % HOLES.length, false);
    }
  });
  ovShareBtn.addEventListener("click", async () => {
    const url = buildShareUrl("boing-putt", `#bp=${seed}`);
    const text = `${ovCard.textContent}\n${url}`;
    try { await navigator.clipboard.writeText(text); ovFeedback.textContent = "Copied cup card + link!"; }
    catch (_e) { ovCard.textContent = text; ovFeedback.textContent = "Select & copy card above!"; }
  });
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(k)) e.preventDefault();
    if (k === "r") loadHole(holeIdx, true);
    else if (k === "m") { save.muted = !save.muted; persist(); updateUi(); }
    else if (k === "arrowleft" || k === "a") keysAimAng -= 0.14;
    else if (k === "arrowright" || k === "d") keysAimAng += 0.14;
    else if (k === " " && !ball.sunk && (!ball.moving || reSlings > 0)) {
      fireShot(Math.cos(keysAimAng) * 620, Math.sin(keysAimAng) * 620, ball.moving);
    }
  });

  let bpActAt = Date.now();
  let lastAt = 0;
  function frame(now) {
    if (!lastAt) lastAt = now;
    const dt = Math.min(0.033, (now - lastAt) / 1000); lastAt = now;
    step(dt); render(); window.requestAnimationFrame(frame);
  }
  if (window.GamePadGoals) window.GamePadGoals.mount("boing-putt");
  const boot = parseHash(window.location.hash);
  if (boot) startMode("daily", boot);
  else startMode("tour");
  window.requestAnimationFrame(frame);
})();
