(function () {
  "use strict";

  const SAVE_KEY = "gamepad_bentobelt_v1", W = 960, H = 600;
  const BELT_Y = 266, BELT_H = 148, TRAY_W = 224, TRAY_H = 112;
  const BELL_X0 = 330, BELL_X1 = 630, SHIFT_SECONDS = 60;

  // 4 silhouette-distinct snacks (100% colorblind-legible!)
  const SNACKS = [
    { id: 0, name: "Onigiri", svg: '<svg viewBox="0 0 40 40"><polygon points="20,5 4,34 36,34" fill="#fff" stroke="#334155" stroke-width="2.6" stroke-linejoin="round"/><rect x="14" y="25" width="12" height="9" rx="2" fill="#1e293b"/><circle cx="16" cy="20" r="1.8" fill="#1e293b"/><circle cx="24" cy="20" r="1.8" fill="#1e293b"/></svg>' },
    { id: 1, name: "Octo", svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="17" r="12" fill="#fb7185" stroke="#881337" stroke-width="2.6"/><path d="M10 27c0 6 4 8 6 4M17 28c1 6 5 6 6 0M24 27c2 4 6 2 6-4" fill="none" stroke="#881337" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="16" r="1.8" fill="#500724"/><circle cx="24" cy="16" r="1.8" fill="#500724"/></svg>' },
    { id: 2, name: "Tamago", svg: '<svg viewBox="0 0 40 40"><polygon points="20,4 24.5,14 35.5,15.5 27.5,23 29.5,34 20,28.5 10.5,34 12.5,23 4.5,15.5 15.5,14" fill="#ffbe0b" stroke="#92400e" stroke-width="2.4" stroke-linejoin="round"/><circle cx="17" cy="20" r="1.6" fill="#451a03"/><circle cx="23" cy="20" r="1.6" fill="#451a03"/></svg>' },
    { id: 3, name: "Mochi", svg: '<svg viewBox="0 0 40 40"><path d="M20 33C8 26 5 18 9 12c4-5 10-3 11 1 1-4 7-6 11-1 4 6 1 14-11 21z" fill="#e879f9" stroke="#701a75" stroke-width="2.6"/><circle cx="16" cy="19" r="1.8" fill="#4a044e"/><circle cx="24" cy="19" r="1.8" fill="#4a044e"/></svg>' }
  ];
  const GUESTS = [
    { col: "#fbbf24", rim: "#78350f", ear: "tri" },
    { col: "#fb923c", rim: "#7c2d12", ear: "fox" },
    { col: "#a78bfa", rim: "#4c1d95", ear: "round" }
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
    const m = String(raw || "").match(/^#bb=(\d{1,8})$/);
    return m ? Number(m[1]) : null;
  }

  // Pure tray logic helpers (verified in Node!)
  function createOrder(rng, waveNum) {
    const slotCount = waveNum < 2 ? 2 : (waveNum < 5 ? (rng() < 0.55 ? 2 : 3) : 3);
    const need = [];
    for (let i = 0; i < slotCount; i++) need.push(Math.floor(rng() * 4));
    return {
      need,
      filled: Array(slotCount).fill(null),
      guest: Math.floor(rng() * GUESTS.length)
    };
  }

  function evalStamp(tray, inBellZone) {
    if (!tray || tray.stamped) return { accepted: false, bell: false, pts: 0, wrongSlots: [] };
    const wrongSlots = [];
    for (let i = 0; i < tray.need.length; i++) {
      if (tray.filled[i] !== tray.need[i]) wrongSlots.push(i);
    }
    if (wrongSlots.length > 0) return { accepted: false, bell: false, pts: 0, wrongSlots };
    return { accepted: true, bell: inBellZone, pts: inBellZone ? 200 : 100, wrongSlots: [] };
  }

  if (typeof globalThis !== "undefined") {
    globalThis.__BB_CORE__ = { createOrder, evalStamp, todaySeed, BELL_X0, BELL_X1 };
  }
  if (typeof document === "undefined" || !document.getElementById("bb-canvas")) return;

  const $ = (id) => document.getElementById(id);
  const canvas = $("bb-canvas"), ctx = canvas.getContext("2d");
  const mode1pBtn = $("mode-1p-btn"), mode2pBtn = $("mode-2p-btn"), modeDailyBtn = $("mode-daily-btn");
  const soundBtn = $("sound-btn"), restartBtn = $("restart-btn");
  const flipBtn = $("flip-btn"), stampBtn = $("stamp-btn");
  const binBtns = [0, 1, 2, 3].map((i) => $("bin-" + i));
  const overlay = $("overlay"), ovBadge = $("ov-badge"), ovTitle = $("ov-title"), ovStars = $("ov-stars");
  const ovStats = $("ov-stats"), ovCard = $("ov-card"), ovShareBtn = $("ov-share-btn");
  const ovPrimaryBtn = $("ov-primary-btn"), ovFeedback = $("ov-feedback");

  const defaultSave = () => ({ muted: false, bestScore: 0, bestBoxes: 0 });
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

  let mode = "1p", seed = todaySeed(), rng = makeRng(seed);
  let trays = [], score = 0, boxes = 0, bells = 0, streak = 0, maxStreak = 0, hearts = 3;
  let timeLeft = SHIFT_SECONDS, beltDir = 1, beltOffset = 0, spawnTimer = 0.2, waveNum = 0;
  let ended = false, stampAnim = 0, hamsterChomp = 0, popups = [], flyers = [], particles = [];
  let nextTrayId = 1;

  function burst(x, y, colors, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, spd = 90 + Math.random() * 220;
      particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 90, c: colors[i % colors.length], life: 0.55, max: 0.55 });
    }
  }
  const popup = (x, y, text, color) => popups.push({ x, y, text, color, life: 0.9, max: 0.9 });

  function slotRects(tray) {
    const n = tray.need.length, pad = 12, gap = 8;
    const sw = (TRAY_W - pad * 2 - gap * (n - 1)) / n;
    return tray.need.map((_, i) => ({ x: tray.x + pad + i * (sw + gap), y: BELT_Y + 34, w: sw, h: 78 }));
  }

  function spawnTray() {
    const ord = createOrder(rng, waveNum++);
    trays.push({
      id: nextTrayId++, x: -TRAY_W + 24, need: ord.need, filled: ord.filled, guest: ord.guest,
      bounces: 0, stamped: false, errFlash: 0, errSlots: [], scale: 1
    });
  }

  function startShift(newMode, customSeed) {
    mode = newMode || mode;
    seed = customSeed || (mode === "daily" ? todaySeed() : (Date.now() % 89999999) + 10000000);
    rng = makeRng(seed);
    trays = []; score = 0; boxes = 0; bells = 0; streak = 0; maxStreak = 0; hearts = 3;
    timeLeft = SHIFT_SECONDS; beltDir = 1; spawnTimer = 0; waveNum = 0;
    ended = false; stampAnim = 0; hamsterChomp = 0; popups = []; flyers = []; particles = [];
    overlay.classList.add("hidden"); ovFeedback.textContent = "";
    spawnTray();
    trays[0].x = 135; // Instant frame-1 readable first tray!
    bbActAt = Date.now();
    if (window.GamePadTelemetry) window.GamePadTelemetry.startSession("bento-belt", mode);
    updateUi();
  }

  function updateUi() {
    mode1pBtn.classList.toggle("active", mode === "1p");
    mode2pBtn.classList.toggle("active", mode === "2p");
    modeDailyBtn.classList.toggle("active", mode === "daily");
    flipBtn.classList.toggle("rev", beltDir < 0);
    flipBtn.textContent = beltDir > 0 ? "⇄ Flip" : "⇆ Back";
    const keyLabels = mode === "2p" ? ["Q", "W", "O", "P"] : ["1", "2", "3", "4"];
    binBtns.forEach((b, i) => {
      b.innerHTML = `${SNACKS[i].svg}<span class="bin-key">${keyLabels[i]}</span>`;
    });
    soundBtn.textContent = save.muted ? "Muted" : "Sound";
    soundBtn.classList.toggle("muted-off", save.muted);
    soundBtn.setAttribute("aria-pressed", String(!save.muted));
    window.__GAME_STATE__ = {
      mode, seed, score, boxes, bells, streak, maxStreak, hearts, timeLeft: Math.round(timeLeft),
      beltDir, ended, trayCount: trays.length
    };
  }

  function targetTray() {
    const active = trays.filter((t) => !t.stamped);
    if (active.length === 0) return null;
    // Prefer tray overlapping Golden Bell zone, else furthest-right unfinished tray
    const inZone = active.find((t) => t.x + TRAY_W / 2 >= BELL_X0 && t.x + TRAY_W / 2 <= BELL_X1);
    return inZone || active.sort((a, b) => b.x - a.x)[0];
  }

  function packSnack(snackId) {
    if (ended) return;
    const t = targetTray();
    if (!t) return;
    // First look for exact matching empty slot; else put in first empty slot
    let slotIdx = t.need.findIndex((n, i) => n === snackId && t.filled[i] === null);
    if (slotIdx < 0) slotIdx = t.filled.findIndex((f) => f === null);
    if (slotIdx < 0) { popup(t.x + TRAY_W / 2, BELT_Y + 20, "FULL!", "#d97706"); return; }
    t.filled[slotIdx] = snackId;
    const sr = slotRects(t)[slotIdx];
    const match = t.need[slotIdx] === snackId;
    if (window.GamePadTelemetry) {
      window.GamePadTelemetry.inc(match ? "packsOk" : "packsErr");
      window.GamePadTelemetry.recordRt(Date.now() - bbActAt);
    }
    bbActAt = Date.now();
    const bx = [140, 260, 700, 820][snackId];
    flyers.push({ snack: snackId, x: bx, y: H - 20, tx: sr.x + sr.w / 2, ty: sr.y + sr.h / 2, t: 0 });
    tone(match ? 440 + slotIdx * 95 : 220, 0.09, "triangle", 0.07, match ? 580 + slotIdx * 95 : 160);
    if (!match) popup(sr.x + sr.w / 2, sr.y, "TAP TO TOSS", "#b45309");
  }

  function flipBelt() {
    if (ended) return;
    beltDir *= -1;
    if (window.GamePadTelemetry) window.GamePadTelemetry.inc("flips");
    tone(beltDir > 0 ? 320 : 250, 0.08, "sine", 0.06);
    updateUi();
  }

  function stampTray() {
    if (ended) return;
    const t = targetTray();
    if (!t) return;
    stampAnim = 1;
    const cx = t.x + TRAY_W / 2;
    const inBell = cx >= BELL_X0 && cx <= BELL_X1;
    const res = evalStamp(t, inBell);
    if (!res.accepted) {
      t.errFlash = 0.55;
      t.errSlots = res.wrongSlots;
      streak = 0;
      tone(180, 0.14, "triangle", 0.08, 120);
      popup(cx, BELT_Y - 12, "CHECK SLOTS!", "#d97706");
      return;
    }
    t.stamped = true;
    boxes += 1;
    streak += 1;
    if (streak > maxStreak) maxStreak = streak;
    if (res.bell) bells += 1;
    if (window.GamePadTelemetry) {
      window.GamePadTelemetry.inc("boxes");
      if (res.bell) window.GamePadTelemetry.inc("bells");
      window.GamePadTelemetry.maxMetric("maxStreak", streak);
      window.GamePadTelemetry.maxMetric("score", score + res.pts);
    }
    if (window.GamePadGoals) {
      if (res.bell) window.GamePadGoals.unlock("bento-belt", "bell_stamp");
      if (boxes >= 6) window.GamePadGoals.unlock("bento-belt", "six_boxes");
    }
    score += res.pts + Math.min(5, streak - 1) * 25;
    if (score > save.bestScore) { save.bestScore = score; persist(); }
    if (boxes > save.bestBoxes) { save.bestBoxes = boxes; persist(); }
    burst(cx, BELT_Y + 60, res.bell ? ["#ffbe0b", "#34d399", "#fb7185"] : ["#34d399", "#fff"], res.bell ? 20 : 12);
    popup(cx, BELT_Y - 16, res.bell ? `2× BELL! +${res.pts}` : `NICE! +${res.pts}`, res.bell ? "#b45309" : "#15803d");
    tone(res.bell ? 880 : 587, 0.18, "triangle", 0.1, res.bell ? 1175 : 784);
    updateUi();
  }

  function endShift() {
    if (ended) return;
    ended = true;
    const stars = boxes >= 12 && hearts >= 2 ? 3 : (boxes >= 8 ? 2 : (boxes >= 4 ? 1 : 0));
    [523, 659, 784].forEach((f, i) => window.setTimeout(() => tone(f, 0.2, "triangle", 0.08), i * 80));
    ovBadge.textContent = mode === "daily" ? `DAILY #${seed}` : (hearts === 0 ? "OUT OF HEARTS" : "SHIFT COMPLETE");
    ovTitle.textContent = stars === 3 ? "Master Chef!" : (stars >= 1 ? "Tasty Shift!" : "Try Again!");
    ovStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    ovStats.innerHTML =
      `<div class="ostat"><span>Score</span><strong>${score}</strong></div>` +
      `<div class="ostat"><span>Boxes</span><strong>${boxes}</strong></div>` +
      `<div class="ostat"><span>2× Bells</span><strong>${bells}</strong></div>`;
    ovCard.textContent = `Bento Belt! · ${boxes} Boxes · ${score} pts\n${"🍱".repeat(Math.min(8, boxes || 1))} · 🔥×${maxStreak} · ${"❤️".repeat(hearts)}`;
    if (window.GamePadTelemetry) window.GamePadTelemetry.endSession(hearts === 0 ? "hearts" : "complete");
    overlay.classList.remove("hidden");
    updateUi();
  }

  function step(dt) {
    if (stampAnim > 0) stampAnim = Math.max(0, stampAnim - dt * 5);
    if (hamsterChomp > 0) hamsterChomp = Math.max(0, hamsterChomp - dt * 2.2);
    for (let i = flyers.length - 1; i >= 0; i--) {
      if ((flyers[i].t += dt * 7) >= 1) flyers.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].life -= dt; popups[i].y -= 36 * dt;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }
    if (ended) return;

    timeLeft = Math.max(0, timeLeft - dt);
    if (timeLeft <= 0) { endShift(); return; }

    const speed = (68 + Math.min(48, boxes * 3.5)) * beltDir;
    beltOffset = (beltOffset + speed * dt + 64) % 64;

    if (trays.length < 2) {
      spawnTimer -= dt;
      const leftMost = trays.reduce((m, t) => Math.min(m, t.x), 999);
      if (spawnTimer <= 0 && leftMost > 150) { spawnTray(); spawnTimer = Math.max(2.6, 4.4 - boxes * 0.14); }
    }

    for (let i = trays.length - 1; i >= 0; i--) {
      const t = trays[i];
      t.x += speed * (t.stamped ? 2.4 : 1) * dt;
      if (t.errFlash > 0) t.errFlash = Math.max(0, t.errFlash - dt);
      if (t.x < -TRAY_W && beltDir < 0) t.x = -TRAY_W;
      if (t.stamped && t.x > W + 40) { trays.splice(i, 1); continue; }
      if (!t.stamped && t.x + TRAY_W > W - 18) {
        if (t.bounces === 0) {
          t.bounces = 1;
          t.x = W - TRAY_W - 28;
          beltDir = -1;
          updateUi();
          popup(W - 140, BELT_Y - 12, "! HURRY BACK !", "#e84855");
          tone(300, 0.14, "sine", 0.08, 190);
        } else {
          hearts -= 1; streak = 0;
          trays.splice(i, 1);
          burst(W - 40, BELT_Y + 60, ["#ef4444", "#fde047"], 12);
          popup(W - 140, BELT_Y - 10, "-1 HEART", "#dc2626");
          tone(170, 0.22, "sawtooth", 0.07, 100);
          updateUi();
          if (hearts <= 0) { endShift(); return; }
        }
      }
    }
    window.__GAME_STATE__.timeLeft = Math.round(timeLeft);
    window.__GAME_STATE__.trayCount = trays.length;
  }

  function drawSnackCanvas(id, cx, cy, r) {
    ctx.save(); ctx.translate(cx, cy);
    if (id === 0) {
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "#334155"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(-r, r * 0.85); ctx.lineTo(r, r * 0.85); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#1e293b"; ctx.fillRect(-r * 0.38, r * 0.3, r * 0.76, r * 0.54);
    } else if (id === 1) {
      ctx.fillStyle = "#fb7185"; ctx.strokeStyle = "#881337"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -r * 0.15, r * 0.76, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.5, r * 0.45); ctx.lineTo(-r * 0.65, r * 0.85); ctx.moveTo(0, r * 0.5); ctx.lineTo(0, r * 0.88); ctx.moveTo(r * 0.5, r * 0.45); ctx.lineTo(r * 0.65, r * 0.85); ctx.stroke();
    } else if (id === 2) {
      ctx.fillStyle = "#ffbe0b"; ctx.strokeStyle = "#92400e"; ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r * 0.96 : r * 0.44;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = "#e879f9"; ctx.strokeStyle = "#701a75"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-r * 0.34, -r * 0.1, r * 0.48, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(r * 0.34, -r * 0.1, r * 0.48, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-r * 0.78, 0); ctx.lineTo(0, r * 0.86); ctx.lineTo(r * 0.78, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = "#2b1b0e";
    ctx.beginPath(); ctx.arc(-r * 0.24, -r * 0.08, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.24, -r * 0.08, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#e7f6e3"); bg.addColorStop(1, "#f7ecd2");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Top HUD bar inside canvas
    ctx.fillStyle = "rgba(255,253,248,0.92)"; ctx.strokeStyle = "#6e4522"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(18, 16, 290, 56, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3a2513"; ctx.font = "900 24px ui-monospace, monospace";
    ctx.fillText(`${score} pts`, 34, 52);
    ctx.fillStyle = "#2e6b3a"; ctx.font = "800 15px system-ui, sans-serif";
    ctx.fillText(`${boxes} boxes · 🔥${streak}`, 172, 50);

    ctx.fillStyle = timeLeft < 10 ? "#ffe4e6" : "rgba(255,253,248,0.92)";
    ctx.strokeStyle = timeLeft < 10 ? "#be123c" : "#6e4522";
    ctx.beginPath(); ctx.roundRect(W - 246, 16, 228, 56, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = timeLeft < 10 ? "#be123c" : "#3a2513"; ctx.font = "900 22px ui-monospace, monospace";
    ctx.fillText(`${Math.ceil(timeLeft)}s`, W - 228, 52);
    ctx.font = "900 20px system-ui, sans-serif";
    ctx.fillText("❤️".repeat(hearts) + "🤍".repeat(Math.max(0, 3 - hearts)), W - 150, 50);

    // Golden Bell Zone
    ctx.fillStyle = "rgba(255,190,11,0.22)"; ctx.strokeStyle = "#d97706"; ctx.lineWidth = 4;
    ctx.setLineDash([10, 7]);
    ctx.beginPath(); ctx.roundRect(BELL_X0, 148, BELL_X1 - BELL_X0, 300, 18); ctx.fill(); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#92400e"; ctx.font = "900 15px ui-monospace, monospace"; ctx.textAlign = "center";
    ctx.fillText("★ 2× BELL ZONE ★", (BELL_X0 + BELL_X1) / 2, 174); ctx.textAlign = "left";

    // Bamboo conveyor belt
    ctx.fillStyle = "#d6ab72"; ctx.strokeStyle = "#6e4522"; ctx.lineWidth = 5;
    ctx.fillRect(0, BELT_Y + 18, W, BELT_H); ctx.strokeRect(-4, BELT_Y + 18, W + 8, BELT_H);
    ctx.fillStyle = "rgba(110,69,34,0.2)";
    for (let x = beltOffset - 64; x < W + 64; x += 64) ctx.fillRect(x, BELT_Y + 22, 8, BELT_H - 8);

    // Exit rubber bumper
    ctx.fillStyle = "#e84855"; ctx.strokeStyle = "#7f1d28"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(W - 22, BELT_Y + 12, 22, BELT_H + 12, 8); ctx.fill(); ctx.stroke();

    // Sleepy counter hamster (mistake eater!)
    const hCheek = hamsterChomp > 0 ? 1 + Math.sin(hamsterChomp * 18) * 0.25 : 1;
    ctx.save(); ctx.translate(92, 514); ctx.scale(hCheek, 1 / Math.sqrt(hCheek));
    ctx.fillStyle = "#fbbf24"; ctx.strokeStyle = "#92400e"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(-26, -24, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(26, -24, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fde68a";
    ctx.beginPath(); ctx.ellipse(0, 0, 42, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#451a03";
    ctx.beginPath(); ctx.arc(-12, -4, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -4, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#92400e"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(0, 4, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.font = "800 12px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillStyle = "#92400e"; ctx.fillText(hamsterChomp > 0 ? "NOM NOM!" : "HAMSTER", 0, 46); ctx.textAlign = "left";
    ctx.restore();

    // Bento trays + picture bubbles + cute customers
    trays.forEach((t) => {
      const g = GUESTS[t.guest];
      const cx = t.x + TRAY_W / 2;
      // Guest head peeking behind belt
      ctx.fillStyle = g.col; ctx.strokeStyle = g.rim; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(cx - 72, BELT_Y - 38, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#2b1b0e";
      ctx.beginPath(); ctx.arc(cx - 79, BELT_Y - 40, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx - 65, BELT_Y - 40, 2.5, 0, Math.PI * 2); ctx.fill();

      // Zero-text picture bubble
      ctx.fillStyle = "#fffdf8"; ctx.strokeStyle = t.errFlash > 0 ? "#d97706" : "#6e4522"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(cx - 38, BELT_Y - 64, 146, 48, 14); ctx.fill(); ctx.stroke();
      t.need.forEach((nid, i) => drawSnackCanvas(nid, cx - 10 + i * 44, BELT_Y - 40, 14));

      // Tray body
      ctx.fillStyle = t.stamped ? "#59b56c" : "#e84855"; ctx.strokeStyle = t.stamped ? "#1f542b" : "#7f1d28"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(t.x, BELT_Y + 20, TRAY_W, TRAY_H, 18); ctx.fill(); ctx.stroke();

      if (t.bounces > 0 && !t.stamped) {
        ctx.fillStyle = "#fef08a"; ctx.strokeStyle = "#b91c1c"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(t.x + TRAY_W - 8, BELT_Y + 18, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#b91c1c"; ctx.font = "900 18px system-ui, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("!", t.x + TRAY_W - 8, BELT_Y + 24); ctx.textAlign = "left";
      }

      if (t.stamped) {
        ctx.fillStyle = "#fef08a"; ctx.font = "900 28px system-ui, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("★ OK! ★", cx, BELT_Y + 86); ctx.textAlign = "left";
        return;
      }

      const slots = slotRects(t);
      slots.forEach((sr, i) => {
        const ok = t.filled[i] === t.need[i];
        const wrong = t.filled[i] !== null && !ok;
        ctx.fillStyle = t.errFlash > 0 && t.errSlots.includes(i) ? "#fef3c7" : "#fffdf8";
        ctx.strokeStyle = ok ? "#0284c7" : (wrong ? "#d97706" : "#b93844");
        ctx.lineWidth = ok || wrong ? 3.5 : 2.5;
        ctx.beginPath(); ctx.roundRect(sr.x, sr.y, sr.w, sr.h, 11); ctx.fill(); ctx.stroke();
        if (t.filled[i] === null) {
          ctx.globalAlpha = 0.28; drawSnackCanvas(t.need[i], sr.x + sr.w / 2, sr.y + sr.h / 2, 18); ctx.globalAlpha = 1;
        } else {
          drawSnackCanvas(t.filled[i], sr.x + sr.w / 2, sr.y + sr.h / 2, 22);
          ctx.fillStyle = ok ? "#0284c7" : "#d97706";
          ctx.beginPath(); ctx.arc(sr.x + sr.w - 11, sr.y + 11, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff"; ctx.font = "900 12px system-ui, sans-serif"; ctx.textAlign = "center";
          ctx.fillText(ok ? "✓" : "×", sr.x + sr.w - 11, sr.y + 15); ctx.textAlign = "left";
        }
      });
    });

    // Flying snacks & confetti
    flyers.forEach((f) => drawSnackCanvas(f.snack, f.x + (f.tx - f.x) * f.t, f.y + (f.ty - f.y) * f.t - Math.sin(f.t * Math.PI) * 55, 19));
    particles.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;
    popups.forEach((pop) => {
      ctx.save(); ctx.globalAlpha = Math.max(0, pop.life / pop.max);
      ctx.font = "900 24px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.strokeStyle = "#fffdf8"; ctx.lineWidth = 5; ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y); ctx.restore();
    });

    // Stamp bounce bar visual
    if (stampAnim > 0) {
      ctx.fillStyle = `rgba(255,190,11,${stampAnim * 0.28})`; ctx.fillRect(0, 0, W, H);
    }
  }

  // Click wrong filled slot directly on canvas -> toss to hamster!
  canvas.addEventListener("pointerdown", (e) => {
    if (ended) return;
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / W, rect.height / H);
    const x = (e.clientX - (rect.left + (rect.width - W * scale) / 2)) / scale;
    const y = (e.clientY - (rect.top + (rect.height - H * scale) / 2)) / scale;
    for (const t of trays) {
      if (t.stamped) continue;
      const slots = slotRects(t);
      for (let i = 0; i < slots.length; i++) {
        const sr = slots[i];
        if (x >= sr.x && x <= sr.x + sr.w && y >= sr.y && y <= sr.y + sr.h && t.filled[i] !== null) {
          flyers.push({ snack: t.filled[i], x: sr.x + sr.w / 2, y: sr.y + sr.h / 2, tx: 92, ty: 514, t: 0 });
          t.filled[i] = null; hamsterChomp = 1;
          if (window.GamePadTelemetry) window.GamePadTelemetry.inc("hamsterTosses");
          if (window.GamePadGoals) window.GamePadGoals.unlock("bento-belt", "hamster_feed");
          tone(340, 0.08, "sine", 0.07, 480);
          return;
        }
      }
    }
  });

  // Bind buttons with multi-touch pointerdown support
  binBtns.forEach((btn, idx) => {
    btn.addEventListener("pointerdown", (e) => { e.preventDefault(); btn.classList.add("is-down"); packSnack(idx); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => btn.addEventListener(ev, () => btn.classList.remove("is-down")));
  });
  flipBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); flipBelt(); });
  stampBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); stampTray(); });

  mode1pBtn.addEventListener("click", () => startShift("1p"));
  mode2pBtn.addEventListener("click", () => startShift("2p"));
  modeDailyBtn.addEventListener("click", () => startShift("daily"));
  soundBtn.addEventListener("click", () => { save.muted = !save.muted; persist(); updateUi(); });
  restartBtn.addEventListener("click", () => startShift(mode, mode === "daily" ? seed : undefined));
  ovPrimaryBtn.addEventListener("click", () => startShift(mode));
  ovShareBtn.addEventListener("click", async () => {
    const url = buildShareUrl("bento-belt", `#bb=${seed}`);
    const text = `${ovCard.textContent}\n${url}`;
    try { await navigator.clipboard.writeText(text); ovFeedback.textContent = "Copied receipt + link!"; }
    catch (_e) { ovCard.textContent = text; ovFeedback.textContent = "Select & copy receipt above!"; }
  });

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " ", "enter"].includes(k)) e.preventDefault();
    if (mode === "2p") {
      if (k === "q") packSnack(0);
      else if (k === "w") packSnack(1);
      else if (k === "o") packSnack(2);
      else if (k === "p") packSnack(3);
      else if (k === "a") flipBelt();
      else if (k === "enter" || k === " ") stampTray();
    } else {
      if (k === "1") packSnack(0);
      else if (k === "2") packSnack(1);
      else if (k === "3") packSnack(2);
      else if (k === "4") packSnack(3);
      else if (k === "f" || k === "shift") flipBelt();
      else if (k === " " || k === "enter") stampTray();
    }
    if (k === "r") startShift(mode, mode === "daily" ? seed : undefined);
    else if (k === "m") { save.muted = !save.muted; persist(); updateUi(); }
  });

  let bbActAt = Date.now();
  let lastAt = 0;
  function frame(now) {
    if (!lastAt) lastAt = now;
    const dt = Math.min(0.033, (now - lastAt) / 1000); lastAt = now;
    step(dt); render(); window.requestAnimationFrame(frame);
  }
  if (window.GamePadGoals) window.GamePadGoals.mount("bento-belt");
  const boot = parseHash(window.location.hash);
  if (boot) startShift("daily", boot);
  else startShift("1p");
  window.requestAnimationFrame(frame);
})();
