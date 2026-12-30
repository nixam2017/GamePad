(function () {
  "use strict";

  const SAVE_KEY = "gamepad_oopsexpress_v1", W = 1280, H = 800, SUB_DT = 1 / 120;
  const GRAVITY = 1080, WHEEL_SPAN = 32, WHEEL_R = 14, RIDE_H = 30;
  const MAX_PARTICLES = 96, FALL_Y = 980, CRASH_DELAY = 0.24;
  const BELL_FREEZE_DUR = 1.2, BELL_COOLDOWN = 6.0;
  const CRASH_LINES = ["WHOOPSIE-DOODLE!", "PANCAKE MODE!", "BOING-OOPS!", "CARDBOARD FLIP!"];

  // 6 handcrafted Cardboard Canyon tracks (strict 1-biome, 1-rig vertical slice)
  const TRACKS = [
    { name: "Tape Bridge Bounce", par: 11.0, finishX: 1780, checkpointX: 1020,
      pts: [[0,560],[420,560],[540,515],[680,560],[780,560],[780,999],[980,999],[980,560],[1260,550],[1460,505],[1620,545],[2040,545]],
      pegs: [], traps: [{ kind: "crumblePlank", x: 880, y: 560, w: 204 }] },
    { name: "Sneaky Mailbox", par: 13.0, finishX: 1920, checkpointX: 1060,
      pts: [[0,560],[360,560],[520,500],[720,565],[920,505],[1240,555],[1520,555],[1680,520],[2280,520]],
      pegs: [], traps: [{ kind: "rubberBumper", x: 760, y: 545, r: 28 }, { kind: "runawayFlag", x: 1920, y: 520, scoot: 120 }] },
    { name: "Brass Peg Canyon", par: 14.0, finishX: 2120, checkpointX: 1120,
      pts: [[0,555],[460,555],[460,999],[820,999],[820,555],[1280,555],[1280,999],[1660,999],[1660,540],[2360,540]],
      pegs: [{ x: 640, y: 315 }, { x: 1470, y: 305 }],
      traps: [{ kind: "crumblePlank", x: 640, y: 690, w: 320 }, { kind: "rubberBumper", x: 1040, y: 540, r: 26 }] },
    { name: "Seesaw Scramble", par: 15.0, finishX: 2180, checkpointX: 1140,
      pts: [[0,560],[380,560],[380,999],[700,999],[700,560],[1240,560],[1440,510],[1440,999],[1660,999],[1660,540],[2420,540]],
      pegs: [], traps: [
        { kind: "seesawBeam", x: 540, y: 558, half: 162, maxAng: 0.24 },
        { kind: "toasterVent", x: 970, y: 560, w: 86, h: 245 },
        { kind: "crumblePlank", x: 1550, y: 536, w: 224 },
        { kind: "rubberBumper", x: 1840, y: 528, r: 26 }
      ] },
    { name: "Double Swing Alley", par: 17.0, finishX: 2380, checkpointX: 1200,
      pts: [[0,560],[360,560],[360,999],[960,999],[960,545],[1280,545],[1280,999],[1620,999],[1620,545],[2040,545],[2680,545]],
      pegs: [{ x: 540, y: 310 }, { x: 800, y: 310 }],
      traps: [
        { kind: "toasterVent", x: 1120, y: 545, w: 88, h: 255 },
        { kind: "seesawBeam", x: 1450, y: 545, half: 172, maxAng: 0.24 },
        { kind: "runawayFlag", x: 2380, y: 545, scoot: 120 }
      ] },
    { name: "Canyon Finale", par: 19.0, finishX: 2640, checkpointX: 1380,
      pts: [[0,560],[360,560],[360,999],[570,999],[570,560],[840,540],[840,999],[1160,999],[1160,540],[1500,540],[1500,999],[2100,999],[2100,535],[2960,535]],
      pegs: [{ x: 1680, y: 300 }, { x: 1940, y: 295 }],
      traps: [
        { kind: "crumblePlank", x: 465, y: 560, w: 214 },
        { kind: "rubberBumper", x: 700, y: 536, r: 26 },
        { kind: "seesawBeam", x: 1000, y: 540, half: 162, maxAng: 0.24 },
        { kind: "toasterVent", x: 1330, y: 540, w: 88, h: 250 },
        { kind: "runawayFlag", x: 2640, y: 535, scoot: 120 }
      ] }
  ];

  // DOM helpers & references
  const $ = (id) => document.getElementById(id);
  const canvas = $("ox-canvas"), ctx = canvas.getContext("2d");
  const mode1pBtn = $("mode-1p-btn"), mode2pBtn = $("mode-2p-btn"), tracksBtn = $("tracks-btn");
  const starTotal = $("star-total"), soundBtn = $("sound-btn"), pauseBtn = $("pause-btn"), restartBtn = $("restart-btn");
  const padLeft = $("pad-left"), padRight = $("pad-right"), padHop = $("pad-hop"), padBell = $("pad-bell");
  const overlay = $("overlay"), ovBadge = $("ov-badge"), ovTitle = $("ov-title"), ovStars = $("ov-stars");
  const ovSub = $("ov-sub"), ovStats = $("ov-stats"), ovTracksBtn = $("ov-tracks-btn");
  const ovShareBtn = $("ov-share-btn"), ovPrimaryBtn = $("ov-primary-btn"), ovFeedback = $("ov-feedback");
  const tracksDrawer = $("tracks-drawer"), tracksGrid = $("tracks-grid"), closeTracksBtn = $("close-tracks-btn");
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // Tiny canvas draw primitives (keeps rendering concise & readable)
  function rr(x, y, w, h, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); }
  }
  function circ(x, y, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); }
  }

  // Offscreen kraft corrugated pattern (cached once for Chromebook 60 FPS)
  let kraftPattern = null;
  function getKraftPattern() {
    if (kraftPattern) return kraftPattern;
    const pCanvas = document.createElement("canvas");
    pCanvas.width = 48; pCanvas.height = 48;
    const pc = pCanvas.getContext("2d");
    pc.fillStyle = "#d99b52"; pc.fillRect(0, 0, 48, 48);
    pc.fillStyle = "rgba(120,53,15,0.12)";
    for (let x = 0; x < 48; x += 12) pc.fillRect(x, 0, 4, 48);
    pc.fillStyle = "rgba(255,251,235,0.12)";
    for (let y = 0; y < 48; y += 16) pc.fillRect(0, y, 48, 2);
    kraftPattern = ctx.createPattern(pCanvas, "repeat");
    return kraftPattern;
  }

  // Persistence
  const defaultSave = () => ({ stars: {}, bestTimes: {}, prankBusters: [], muted: false, mode: "1p" });
  let save = (() => {
    try { const raw = window.localStorage.getItem(SAVE_KEY); return raw ? Object.assign(defaultSave(), JSON.parse(raw)) : defaultSave(); }
    catch (_err) { return defaultSave(); }
  })();
  const persist = () => { try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_err) {} };
  const totalStars = () => Object.values(save.stars || {}).reduce((a, b) => a + (Number(b) || 0), 0);

  // Portal-aware share link helper
  function buildShareUrl(gameId, hashStr) {
    const cleanHash = hashStr.startsWith("#") ? hashStr : `#${hashStr}`;
    try {
      if (window.parent && window.parent !== window && window.parent.location && window.parent.location.origin === window.location.origin) {
        const u = new URL(window.parent.location.href);
        u.searchParams.set("game", gameId);
        u.hash = cleanHash;
        return u.toString();
      }
    } catch (_err) {}
    return `${window.location.href.split("#")[0]}${cleanHash}`;
  }
  const parseChallenge = (raw) => {
    const m = String(raw || "").match(/^#ox=([0-5])-(\d{3,6})$/);
    return m ? { trackIdx: Number(m[1]), targetMs: Number(m[2]) } : null;
  };

  // Procedural Web Audio (Zero MP3s)
  let ac = null;
  function ensureAudio() {
    if (save.muted) return null;
    try {
      if (!ac) { const Ctor = window.AudioContext || window.webkitAudioContext; if (Ctor) ac = new Ctor(); }
      if (ac && ac.state === "suspended") ac.resume();
      return ac;
    } catch (_err) { return null; }
  }
  function tone(f1, dur, type, vol, f2) {
    const a = ensureAudio(); if (!a) return;
    try {
      const now = a.currentTime, o = a.createOscillator(), g = a.createGain();
      o.type = type || "triangle"; o.frequency.setValueAtTime(f1, now);
      if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(40, f2), now + dur);
      g.gain.setValueAtTime(vol || 0.08, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      o.connect(g); g.connect(a.destination); o.start(now); o.stop(now + dur + 0.02);
    } catch (_err) {}
  }
  const sfx = {
    hop: () => tone(340, 0.12, "triangle", 0.09, 620),
    hook: () => tone(240, 0.16, "sawtooth", 0.06, 520),
    creak: () => tone(190, 0.09, "square", 0.03, 120),
    bounce: () => tone(220, 0.15, "sine", 0.1, 560),
    toast: () => tone(420, 0.11, "triangle", 0.07, 880),
    crash: () => { tone(310, 0.16, "sawtooth", 0.07, 130); tone(520, 0.09, "triangle", 0.06, 220); },
    check: () => { tone(523, 0.12, "triangle", 0.09); window.setTimeout(() => tone(784, 0.18, "triangle", 0.09), 70); },
    bell: () => { tone(1046, 0.25, "sine", 0.09); tone(1568, 0.18, "triangle", 0.05); },
    win: () => [523, 659, 784, 1046].forEach((f, i) => window.setTimeout(() => tone(f, 0.22, "triangle", 0.08), i * 75)),
    putt: () => tone(88 + Math.random() * 14, 0.04, "triangle", 0.025, 70)
  };

  // Runtime state
  let mode = save.mode === "2p" ? "2p" : "1p", trackIdx = 0, challenge = null, status = "playing";
  let traps = [], finishX = 0, finishY = 540, checkpointOn = false, cpX = 140;
  let runTime = 0, lastFinishMs = 0, crashes = 0, crashTimer = 0, camX = 0, shake = 0;
  let freezeTimer = 0, bellCd = 0, puttTimer = 0, simTime = 0, ghostSampleT = 0;
  let ghostRec = [], lastGhost = [], popups = [], hook = null, aimAngle = -Math.PI * 0.35;
  let hopPrev = false, hookPrev = false;

  const kart = {
    x: 140, y: 500, vx: 0, vy: 0, angle: 0, angVel: 0, grounded: false, coyote: 0, wheelSpin: 0,
    cargoAng: 0, cargoVel: 0, cargoFailT: 0, cargoLost: false, cakeX: 0, cakeY: 0, cakeVx: 0, cakeVy: 0
  };
  const keys = { a: false, d: false, w: false, left: false, right: false, up: false, down: false, space: false };
  const touch = { left: false, right: false, hop: false };
  const particles = Array.from({ length: MAX_PARTICLES }, () => ({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, r: 5, c: "#fff" }));

  function burst(x, y, colors, count) {
    let n = 0;
    for (let i = 0; i < MAX_PARTICLES && n < count; i++) {
      const p = particles[i]; if (p.active) continue;
      const a = Math.random() * Math.PI * 2, spd = 90 + Math.random() * 260;
      p.active = true; p.x = x; p.y = y; p.vx = Math.cos(a) * spd; p.vy = Math.sin(a) * spd - 90;
      p.life = p.max = 0.45 + Math.random() * 0.38; p.r = 4 + Math.random() * 5; p.c = colors[n % colors.length];
      n++;
    }
  }
  const popup = (x, y, text, color) => popups.push({ x, y, text, color, life: 1.0, max: 1.0 });

  function cloneTraps(list) {
    return list.map((t) => Object.assign({}, t, { state: "idle", timer: 0, ang: 0, angVel: 0, hitCd: 0, curX: t.x, baseX: t.x, moved: false, eyeBlink: 0 }));
  }

  function sampleStaticTerrain(x) {
    const pts = TRACKS[trackIdx].pts;
    if (x <= pts[0][0]) return pts[0][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      if (x >= a[0] && x <= b[0]) {
        if (a[1] > 900 || b[1] > 900) return 9999;
        return a[1] + (b[1] - a[1]) * ((x - a[0]) / Math.max(1, b[0] - a[0]));
      }
    }
    return pts[pts.length - 1][1];
  }

  function sampleSurface(x) {
    let bestY = sampleStaticTerrain(x), hitTrap = null;
    for (let i = 0; i < traps.length; i++) {
      const t = traps[i];
      if (t.kind === "crumblePlank" && t.state !== "gone" && Math.abs(x - t.x) <= t.w / 2) {
        const py = t.state === "active" ? t.y + (0.45 - t.timer) * 260 : t.y;
        if (py < bestY) { bestY = py; hitTrap = t; }
      } else if (t.kind === "seesawBeam" && Math.abs(x - t.x) <= t.half) {
        const sy = t.y + (x - t.x) * Math.sin(t.ang);
        if (sy < bestY) { bestY = sy; hitTrap = t; }
      }
    }
    return { y: bestY, trap: hitTrap };
  }

  function findBestPeg() {
    const pegs = TRACKS[trackIdx].pegs;
    let best = null, bestDist = mode === "2p" ? 310 : 275;
    for (let i = 0; i < pegs.length; i++) {
      const p = pegs[i], dx = p.x - kart.x, dy = p.y - kart.y, d = Math.hypot(dx, dy);
      if (d > bestDist || dy > 45) continue;
      if (mode === "2p") {
        const diff = Math.abs(Math.atan2(dy, dx) - aimAngle);
        if ((diff > Math.PI ? Math.PI * 2 - diff : diff) > 0.78) continue;
      }
      bestDist = d; best = p;
    }
    return best;
  }

  function loadTrack(idx, keepCp, keepChallenge) {
    trackIdx = clamp(idx, 0, TRACKS.length - 1);
    const t = TRACKS[trackIdx];
    if (!keepChallenge && challenge && challenge.trackIdx !== trackIdx) challenge = null;
    if (!keepCp) {
      checkpointOn = false; cpX = 140; runTime = 0; crashes = 0; ghostRec = []; ghostSampleT = 0;
    }
    traps = cloneTraps(t.traps);
    finishX = t.finishX;
    finishY = sampleStaticTerrain(t.finishX);
    if (finishY > 900) finishY = 540;
    kart.x = keepCp ? cpX : 140;
    kart.y = sampleStaticTerrain(kart.x) - RIDE_H - WHEEL_R - 4;
    kart.vx = kart.vy = kart.angle = kart.angVel = kart.cargoAng = kart.cargoVel = kart.cargoFailT = 0;
    kart.grounded = kart.cargoLost = false; kart.coyote = 0.14;
    hook = null; freezeTimer = bellCd = shake = crashTimer = 0;
    status = "playing"; camX = Math.max(0, kart.x - 360); popups = [];
    overlay.classList.add("hidden"); tracksDrawer.classList.add("hidden");
    updateUi();
  }

  function updateUi() {
    mode1pBtn.classList.toggle("active", mode === "1p");
    mode1pBtn.setAttribute("aria-selected", String(mode === "1p"));
    mode2pBtn.classList.toggle("active", mode === "2p");
    mode2pBtn.setAttribute("aria-selected", String(mode === "2p"));
    padBell.classList.toggle("hidden", mode !== "2p");
    padHop.textContent = mode === "2p" ? "HOOK" : (findBestPeg() ? "HOOK" : "HOP");
    starTotal.textContent = `${totalStars()}/18★`;
    soundBtn.textContent = save.muted ? "Muted" : "Sound";
    soundBtn.classList.toggle("muted-off", save.muted);
    soundBtn.setAttribute("aria-pressed", String(!save.muted));
    pauseBtn.textContent = status === "paused" ? "Resume" : "Pause";
  }

  const inputDrive = () => mode === "2p"
    ? (keys.d || touch.right ? 1 : 0) - (keys.a || touch.left ? 1 : 0)
    : (keys.d || keys.right || touch.right ? 1 : 0) - (keys.a || keys.left || touch.left ? 1 : 0);
  const inputHopHeld = () => mode === "2p" ? (keys.w || touch.hop) : (keys.space || keys.w || keys.up || touch.hop);
  const inputHookHeld = () => mode === "2p" ? (keys.up || touch.hop) : (keys.space || keys.w || keys.up || touch.hop);

  function triggerBell() {
    if (mode !== "2p" || bellCd > 0 || status !== "playing") return;
    bellCd = BELL_COOLDOWN; freezeTimer = BELL_FREEZE_DUR; sfx.bell();
    popup(kart.x, kart.y - 84, "FREEZE BELL!", "#0284c7");
    burst(kart.x, kart.y - 45, ["#38bdf8", "#fef08a", "#ffffff"], 12);
  }

  function triggerCrash(reason) {
    if (status !== "playing") return;
    status = "crashed"; crashes += 1; crashTimer = CRASH_DELAY; lastGhost = ghostRec.slice(); shake = 10;
    const line = reason || CRASH_LINES[Math.floor(Math.random() * CRASH_LINES.length)];
    sfx.crash(); burst(kart.x, kart.y, ["#d99b52", "#ef4444", "#fde047", "#ffffff"], 22);
    popup(kart.x, kart.y - 54, line, "#dc2626");
  }

  function finishTrack() {
    if (status !== "playing") return;
    status = "won"; lastFinishMs = Math.max(500, Math.round(runTime * 1000)); lastGhost = ghostRec.slice();
    const tr = TRACKS[trackIdx], beatPar = runTime <= tr.par, prankBuster = crashes === 0;
    const earned = kart.cargoLost ? 1 : (beatPar || prankBuster ? 3 : 2);
    const k = String(trackIdx);
    if (earned > (save.stars[k] || 0)) save.stars[k] = earned;
    if (!save.bestTimes[k] || lastFinishMs < save.bestTimes[k]) save.bestTimes[k] = lastFinishMs;
    if (prankBuster && !save.prankBusters.includes(trackIdx)) save.prankBusters.push(trackIdx);
    if (window.GamePadGoals) {
      if (!kart.cargoLost) window.GamePadGoals.unlock("oops-express", "clean_finish");
      if (earned === 3 && prankBuster) window.GamePadGoals.unlock("oops-express", "prank_buster");
    }
    persist(); sfx.win();
    burst(finishX, finishY - 50, ["#fbbf24", "#ef4444", "#10b981", "#38bdf8"], 30);

    const beatFriend = challenge && challenge.trackIdx === trackIdx && lastFinishMs < challenge.targetMs;
    ovBadge.textContent = beatFriend ? "CHALLENGE BEATEN!" : `TRACK ${trackIdx + 1}/6`;
    ovTitle.textContent = beatFriend ? "YOU BEAT IT!" : (prankBuster && !kart.cargoLost ? "PRANK BUSTER!" : "Delivered!");
    ovStars.textContent = "★".repeat(earned) + "☆".repeat(3 - earned);
    ovStars.classList.remove("hidden");
    ovSub.textContent = kart.cargoLost
      ? "Made it! Keep the birthday cake upright next time for 2–3★."
      : beatPar ? `Zoomed under par (${tr.par.toFixed(1)}s)!` : "Sweet delivery with cake intact!";
    ovStats.innerHTML =
      `<div class="ostat"><span>Time</span><strong>${(lastFinishMs / 1000).toFixed(2)}s</strong></div>` +
      `<div class="ostat"><span>Par</span><strong>${tr.par.toFixed(1)}s</strong></div>` +
      `<div class="ostat"><span>Crashes</span><strong>${crashes}</strong></div>`;
    ovShareBtn.classList.remove("hidden"); ovTracksBtn.classList.remove("hidden");
    ovPrimaryBtn.textContent = trackIdx + 1 < TRACKS.length ? "Next Track" : "Play Again";
    ovFeedback.textContent = ""; overlay.classList.remove("hidden");
    updateUi();
  }

  function stepTraps(dt) {
    if (freezeTimer > 0) { freezeTimer = Math.max(0, freezeTimer - dt); return; }
    traps.forEach((t) => {
      if (t.hitCd > 0) t.hitCd = Math.max(0, t.hitCd - dt);
      t.eyeBlink = (t.eyeBlink + dt) % 3.2;
      if (t.kind === "crumblePlank") {
        if (t.state === "idle" && Math.abs(kart.x - t.x) < t.w * 0.5 + 145 && kart.y < t.y + 80) { t.state = "telegraph"; t.timer = 0.65; sfx.creak(); }
        else if (t.state !== "idle" && (t.timer -= dt) <= 0) {
          if (t.state === "telegraph") { t.state = "active"; t.timer = 0.45; }
          else if (t.state === "active") { t.state = "gone"; t.timer = 2.2; }
          else t.state = "idle";
        }
      } else if (t.kind === "seesawBeam") {
        const inside = Math.abs(kart.x - t.x) < t.half && Math.abs(kart.y - t.y) < 120;
        const target = inside ? clamp((kart.x - t.x) / t.half, -1, 1) * t.maxAng : 0;
        t.angVel = (t.angVel + (target - t.ang) * 28 * dt) * 0.88;
        t.ang = clamp(t.ang + t.angVel * dt, -t.maxAng, t.maxAng);
      } else if (t.kind === "toasterVent") {
        if (t.state === "idle" && Math.abs(kart.x - t.x) < 230) { t.state = "telegraph"; t.timer = 0.6; sfx.creak(); }
        else if (t.state === "telegraph" && (t.timer -= dt) <= 0) { t.state = "active"; t.timer = 1.4; sfx.toast(); }
        else if (t.state === "active") {
          if (Math.abs(kart.x - t.x) < t.w * 0.65 && kart.y < t.y + 12 && kart.y > t.y - t.h) {
            kart.vy -= 1750 * dt; kart.cargoVel += (Math.random() - 0.5) * 4 * dt;
          }
          if ((t.timer -= dt) <= 0) { t.state = "reset"; t.timer = 1.1; }
        } else if (t.state === "reset" && (t.timer -= dt) <= 0) t.state = "idle";
      } else if (t.kind === "rubberBumper") {
        const d = Math.hypot(kart.x - t.x, kart.y - t.y);
        if (t.state === "idle" && d < 210) { t.state = "telegraph"; t.timer = 0.55; }
        else if (t.state === "telegraph" && (t.timer -= dt) <= 0) t.state = "active";
        if (d < t.r + 36 && t.hitCd <= 0) {
          t.hitCd = 0.45; t.state = "active"; t.timer = 0.35; kart.vy = -510; kart.vx = Math.max(kart.vx, 290);
          sfx.bounce(); burst(t.x, t.y - t.r, ["#fde047", "#f43f5e", "#fff"], 10); popup(t.x, t.y - 46, "BOING!", "#ea580c");
        }
        if (t.state === "active" && t.timer > 0 && (t.timer -= dt) <= 0) t.state = "idle";
      } else if (t.kind === "runawayFlag" && !t.moved) {
        if (t.state === "idle" && kart.x > t.x - 190) { t.state = "telegraph"; t.timer = 0.55; sfx.creak(); popup(finishX, finishY - 102, "WAIT A SEC!", "#db2777"); }
        else if (t.state === "telegraph" && (t.timer -= dt) <= 0) t.state = "active";
        else if (t.state === "active") {
          t.curX = Math.min(t.baseX + t.scoot, t.curX + 260 * dt); finishX = t.curX;
          if (t.curX >= t.baseX + t.scoot) { t.moved = true; t.state = "idle"; }
        }
      }
    });
  }

  function stepPhysics(dt) {
    simTime += dt;
    if (bellCd > 0) bellCd = Math.max(0, bellCd - dt);
    if (shake > 0) shake = Math.max(0, shake - dt * 28);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particles[i]; if (!p.active) continue;
      if ((p.life -= dt) <= 0) { p.active = false; continue; }
      p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].life -= dt; popups[i].y -= 42 * dt;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }
    if (status === "crashed") { if ((crashTimer -= dt) <= 0) loadTrack(trackIdx, checkpointOn, true); return; }
    if (status !== "playing") return;

    runTime += dt;
    if ((ghostSampleT += dt) >= 0.1) {
      ghostSampleT = 0;
      ghostRec.push({ x: Math.round(kart.x), y: Math.round(kart.y), a: Math.round(kart.angle * 100) / 100, t: runTime });
    }
    if (mode === "2p") {
      if (keys.left) aimAngle -= 2.4 * dt;
      if (keys.right) aimAngle += 2.4 * dt;
      aimAngle = clamp(aimAngle, -Math.PI + 0.35, -0.2);
    }

    const drive = inputDrive(), hopNow = inputHopHeld(), hookNow = inputHookHeld();
    const hopEdge = hopNow && !hopPrev, hookEdge = hookNow && !hookPrev;
    hopPrev = hopNow; hookPrev = hookNow;

    const nearPeg = findBestPeg();
    if ((hookEdge || (hookNow && !hook && !kart.grounded)) && nearPeg && !hook) {
      hook = { pegX: nearPeg.x, pegY: nearPeg.y, len: clamp(Math.hypot(kart.x - nearPeg.x, kart.y - nearPeg.y), 95, 225) };
      sfx.hook();
    } else if (!hookNow && hook) hook = null;

    if (hopEdge && kart.coyote > 0 && !hook) {
      kart.vy = -495; kart.vx += drive * 45; kart.grounded = false; kart.coyote = 0;
      kart.cargoVel -= drive * 2.2; sfx.hop(); burst(kart.x, kart.y + 30, ["#fef9c3", "#d99b52"], 6);
    }

    kart.grounded = false; kart.vy += GRAVITY * dt;
    const cos = Math.cos(kart.angle), sin = Math.sin(kart.angle), prevVx = kart.vx;
    [-WHEEL_SPAN, WHEEL_SPAN].forEach((off) => {
      const wx = kart.x + cos * off, wy = kart.y + sin * off + RIDE_H + WHEEL_R;
      const pen = wy - sampleSurface(wx).y;
      if (pen > 0 && pen < 92) {
        kart.grounded = true;
        const up = Math.max(0, pen * 42 - (kart.vy + kart.angVel * off) * 7.2);
        kart.vy -= up * dt * 1.45;
        kart.angVel -= (off * up) * 0.00028 * dt * 60;
        if (pen > 6) kart.y -= (pen - 6) * 0.25;
      }
    });

    if (kart.grounded) {
      kart.coyote = 0.14; kart.vx = (kart.vx + drive * 640 * dt) * Math.pow(0.28, dt); kart.angVel *= Math.pow(0.06, dt);
      if (Math.abs(drive) > 0 && (puttTimer -= dt) <= 0) { puttTimer = 0.13; sfx.putt(); }
    } else {
      kart.coyote = Math.max(0, kart.coyote - dt);
      kart.vx += drive * 220 * dt; kart.angVel = (kart.angVel - drive * 2.8 * dt) * Math.pow(0.3, dt);
    }

    if (hook) {
      const dx = kart.x - hook.pegX, dy = kart.y - hook.pegY, d = Math.hypot(dx, dy) || 1;
      if (d > hook.len) {
        const nx = dx / d, ny = dy / d;
        kart.x = hook.pegX + nx * hook.len; kart.y = hook.pegY + ny * hook.len;
        const vn = kart.vx * nx + kart.vy * ny;
        if (vn > 0) { kart.vx -= vn * nx * 1.05; kart.vy -= vn * ny * 1.05; }
        kart.vx += (-ny * (drive || 1)) * 420 * dt;
        kart.vy -= Math.max(0, nx * 240) * dt;
        kart.angVel += -kart.angle * 5 * dt;
      }
    }

    kart.vx = clamp(kart.vx, -360, 490); kart.vy = clamp(kart.vy, -760, 880);
    kart.x = Math.max(60, kart.x + kart.vx * dt); kart.y += kart.vy * dt;
    kart.angle = clamp(kart.angle + kart.angVel * dt, -2.5, 2.5);
    if (kart.grounded && Math.abs(kart.angle) < 1.35) kart.angle += -kart.angle * 2.2 * dt;
    kart.wheelSpin += kart.vx * dt * 0.06;

    // Secondary Birthday Cake pendulum physics
    if (!kart.cargoLost) {
      const accelX = (kart.vx - prevVx) / Math.max(dt, 0.001);
      kart.cargoVel += (-kart.cargoAng * 26 - kart.cargoVel * 5.2 - accelX * 0.0075 - kart.angle * 16) * dt;
      kart.cargoAng = clamp(kart.cargoAng + kart.cargoVel * dt, -1.75, 1.75);
      if (Math.abs(kart.cargoAng) > 1.36) {
        if ((kart.cargoFailT += dt) > 0.28) {
          kart.cargoLost = true; kart.cakeX = kart.x + 18; kart.cakeY = kart.y - 34;
          kart.cakeVx = kart.vx * 0.5 + 60; kart.cakeVy = -260;
          popup(kart.x, kart.y - 80, "CAKE DOWN!", "#e11d48"); sfx.crash();
          burst(kart.cakeX, kart.cakeY, ["#fbcfe8", "#fde047", "#ffffff"], 14);
        }
      } else kart.cargoFailT = Math.max(0, kart.cargoFailT - dt * 1.6);
    } else { kart.cakeVy += GRAVITY * dt; kart.cakeX += kart.cakeVx * dt; kart.cakeY += kart.cakeVy * dt; }

    stepTraps(dt);

    const cpTarget = TRACKS[trackIdx].checkpointX;
    if (!checkpointOn && kart.x >= cpTarget && kart.y < 760) {
      checkpointOn = true; cpX = cpTarget; sfx.check();
      if (window.GamePadGoals) window.GamePadGoals.unlock("oops-express", "checkpoint");
      popup(cpTarget, kart.y - 76, "CHECKPOINT!", "#10b981"); burst(cpTarget, kart.y - 30, ["#10b981", "#fef08a", "#ffffff"], 12);
    }
    const surfHere = sampleSurface(kart.x);
    if (kart.y > FALL_Y) { triggerCrash("WHOOPSIE-DOODLE!"); return; }
    if (Math.abs(kart.angle) > 1.98 && kart.y > surfHere.y - 46) { triggerCrash("PANCAKE MODE!"); return; }
    if (kart.x >= finishX - 38 && Math.abs(kart.y - finishY) < 150) { finishTrack(); return; }

    camX += (Math.max(0, kart.x - 390) - camX) * 6 * dt;
    padHop.textContent = mode === "2p" ? "HOOK" : (nearPeg ? "HOOK" : "HOP");
  }

  // Rendering
  function drawBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#38bdf8"); g.addColorStop(0.66, "#bae6fd"); g.addColorStop(1, "#fef3c7");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    circ(1080, 120, 56, "#fef08a", "#f59e0b", 6);
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 310 - camX * 0.14) % (W + 300) + (W + 300)) % (W + 300) - 120;
      const cy = 96 + (i % 3) * 62;
      ctx.beginPath(); ctx.ellipse(cx, cy, 62, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 34, cy - 12, 38, 22, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#86efac"; ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W + 80; x += 80) {
      const wx = x + camX * 0.25;
      ctx.lineTo(x, 515 - Math.sin(wx * 0.004) * 58 - Math.cos(wx * 0.009) * 26);
    }
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  function drawTerrain() {
    const pts = TRACKS[trackIdx].pts;
    ctx.fillStyle = getKraftPattern(); ctx.strokeStyle = "#78350f"; ctx.lineWidth = 6;
    for (let i = 0; i < pts.length - 1; i++) {
      if (pts[i][1] > 900 || pts[i + 1][1] > 900) continue;
      ctx.beginPath(); ctx.moveTo(pts[i][0], H + 80); ctx.lineTo(pts[i][0], pts[i][1]);
      while (i < pts.length - 1 && pts[i][1] <= 900 && pts[i + 1][1] <= 900) { i++; ctx.lineTo(pts[i][0], pts[i][1]); }
      ctx.lineTo(pts[i][0], H + 80); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(254,240,138,0.35)"; ctx.fillRect(pts[Math.max(0, i - 1)][0], pts[Math.max(0, i - 1)][1], 18, 8);
      ctx.fillStyle = getKraftPattern();
    }
  }

  function drawPegsAndTraps() {
    const nearPeg = findBestPeg();
    TRACKS[trackIdx].pegs.forEach((p) => {
      ctx.strokeStyle = "#78350f"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(p.x, 0); ctx.lineTo(p.x, p.y); ctx.stroke();
      if (nearPeg === p || (hook && hook.pegX === p.x)) {
        ctx.setLineDash([8, 6]); circ(p.x, p.y, 40 + Math.sin(simTime * 10) * 4, null, "#f97316", 4); ctx.setLineDash([]);
      }
      circ(p.x, p.y, 24, "#fbbf24", "#92400e", 5); circ(p.x, p.y, 8, "#78350f");
    });
    traps.forEach((t) => {
      if (t.kind === "crumblePlank" && t.state !== "gone") {
        const jx = t.state === "telegraph" ? Math.sin(simTime * 55) * 5 : 0;
        const dropY = t.state === "active" ? (0.45 - t.timer) * 260 : 0;
        ctx.save(); ctx.translate(t.x + jx, t.y + dropY + 14);
        rr(-t.w / 2, -14, t.w, 28, 7, t.state === "telegraph" ? "#fdba74" : "#d99b52", "#78350f", 4);
        circ(-22, -1, 8, "#fff", "#451a03", 2); circ(22, -1, 8, "#fff", "#451a03", 2);
        if (t.eyeBlink < 0.14 && t.state !== "telegraph") { ctx.fillStyle = "#451a03"; ctx.fillRect(-28, -2, 12, 3); ctx.fillRect(16, -2, 12, 3); }
        else { const er = t.state === "telegraph" ? 5 : 3.2; circ(-22, -1, er, "#451a03"); circ(22, -1, er, "#451a03"); }
        ctx.restore();
      } else if (t.kind === "seesawBeam") {
        ctx.save(); ctx.fillStyle = "#92400e";
        ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(t.x - 28, t.y + 42); ctx.lineTo(t.x + 28, t.y + 42); ctx.closePath(); ctx.fill();
        ctx.translate(t.x, t.y); ctx.rotate(t.ang);
        rr(-t.half, -10, t.half * 2, 20, 8, "#eab370", "#78350f", 4); ctx.restore();
      } else if (t.kind === "toasterVent") {
        const wobble = t.state === "telegraph" ? Math.sin(simTime * 50) * 3 : 0;
        if (t.state === "active") {
          ctx.fillStyle = "rgba(254,240,138,0.34)"; ctx.fillRect(t.x - t.w * 0.48, t.y - t.h, t.w * 0.96, t.h);
          rr(t.x - 16, t.y - 60 - ((simTime * 340) % (t.h - 40)), 32, 24, 6, "#fff7ed", "#92400e", 2.5);
        }
        rr(t.x - t.w / 2 + wobble, t.y - 34, t.w, 38, 8, t.state === "telegraph" ? "#fb923c" : "#cbd5e1", "#475569", 4);
      } else if (t.kind === "rubberBumper") {
        const s = t.state === "active" ? 1.24 : (t.state === "telegraph" ? 1.06 + Math.sin(simTime * 35) * 0.05 : 1);
        ctx.save(); ctx.translate(t.x, t.y); ctx.scale(s, s);
        circ(0, 0, t.r, t.state === "telegraph" ? "#f43f5e" : "#fb7185", "#881337", 4); circ(0, 0, t.r * 0.48, "#fef08a");
        ctx.restore();
      }
    });
  }

  function drawFlags() {
    const tr = TRACKS[trackIdx], cy = sampleStaticTerrain(tr.checkpointX);
    if (cy < 900) {
      ctx.strokeStyle = "#78350f"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(tr.checkpointX, cy); ctx.lineTo(tr.checkpointX, cy - 84); ctx.stroke();
      ctx.fillStyle = checkpointOn ? "#10b981" : "#facc15"; ctx.strokeStyle = "#064e3b"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(tr.checkpointX, cy - 82); ctx.lineTo(tr.checkpointX + 46, cy - 66); ctx.lineTo(tr.checkpointX, cy - 48); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    const fTrap = traps.find((t) => t.kind === "runawayFlag");
    const wiggle = fTrap && fTrap.state === "telegraph" ? Math.sin(simTime * 48) * 5 : 0;
    const step = fTrap && fTrap.state === "active" ? Math.sin(simTime * 28) * 10 : 0;
    ctx.save(); ctx.translate(finishX + wiggle, finishY);
    ctx.fillStyle = "#38bdf8"; ctx.strokeStyle = "#0c4a6e"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(-12 + step, 0, 14, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(12 - step, 0, 14, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#78350f"; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -60); ctx.stroke();
    rr(-34, -104, 68, 48, 12, "#ef4444", "#7f1d1d", 4);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? "#fff" : "#1e293b"; ctx.fillRect(-26 + c * 13, -94 + r * 13, 13, 13);
    }
    ctx.restore();
  }

  function drawCake(cx, cy, rot) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-18, -22, 36, 22, 5, "#fbcfe8", "#9d174d", 3);
    rr(-18, -22, 36, 8, 4, "#ffffff");
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(-3, -36, 6, 14);
    ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.ellipse(0, -41, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawKart() {
    if (lastGhost.length > 1) {
      let gPt = lastGhost[lastGhost.length - 1];
      for (let i = 0; i < lastGhost.length; i++) if (lastGhost[i].t >= runTime) { gPt = lastGhost[i]; break; }
      ctx.save(); ctx.globalAlpha = 0.26; ctx.translate(gPt.x, gPt.y); ctx.rotate(gPt.a);
      rr(-42, -16, 84, 30, 8, "#38bdf8"); ctx.restore();
    }
    if (hook) {
      ctx.strokeStyle = "#f97316"; ctx.lineWidth = 5; ctx.setLineDash([10, 6]);
      ctx.beginPath(); ctx.moveTo(kart.x, kart.y - 14); ctx.lineTo(hook.pegX, hook.pegY); ctx.stroke(); ctx.setLineDash([]);
    } else if (mode === "2p") {
      ctx.strokeStyle = "rgba(249,115,22,0.55)"; ctx.lineWidth = 4; ctx.setLineDash([6, 8]);
      ctx.beginPath(); ctx.moveTo(kart.x, kart.y - 16);
      ctx.lineTo(kart.x + Math.cos(aimAngle) * 140, kart.y - 16 + Math.sin(aimAngle) * 140);
      ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.save(); ctx.translate(kart.x, kart.y); ctx.rotate(kart.angle);
    ctx.strokeStyle = "#475569"; ctx.lineWidth = 5;
    [-WHEEL_SPAN, WHEEL_SPAN].forEach((ox) => {
      ctx.beginPath(); ctx.moveTo(ox, 8); ctx.lineTo(ox, RIDE_H); ctx.stroke();
      ctx.save(); ctx.translate(ox, RIDE_H); ctx.rotate(kart.wheelSpin);
      circ(0, 0, WHEEL_R, "#0f766e", "#134e4a", 4);
      ctx.fillStyle = "#fef08a"; ctx.fillRect(-3, -WHEEL_R + 3, 6, (WHEEL_R - 3) * 2); ctx.restore();
    });
    rr(-48, -14, 96, 32, 9, "#ef4444", "#7f1d1d", 4);
    ctx.fillStyle = "#fde047"; ctx.fillRect(-42, 0, 84, 8);
    circ(-16, -28, 15, "#fde68a", "#92400e", 3.5);
    ctx.fillStyle = "#0ea5e9"; ctx.beginPath(); ctx.arc(-16, -32, 15, Math.PI, 0); ctx.fill(); ctx.stroke();
    circ(-10, -28, 2.8, "#451a03");
    ctx.strokeStyle = "#451a03"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(-16, -24, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    if (!kart.cargoLost) drawCake(20, -14, kart.cargoAng);
    ctx.restore();
    if (kart.cargoLost) drawCake(kart.cakeX, kart.cakeY, simTime * 4);
  }

  function drawHud() {
    rr(18, 16, 260, 74, 16, "rgba(255,251,235,0.9)", "#78350f", 3);
    ctx.fillStyle = "#78350f"; ctx.font = "800 13px ui-monospace, monospace";
    ctx.fillText(`TRACK ${trackIdx + 1}/6 · ${TRACKS[trackIdx].name.toUpperCase()}`, 32, 39);
    ctx.fillStyle = "#451a03"; ctx.font = "900 28px ui-monospace, monospace"; ctx.fillText(`${runTime.toFixed(1)}s`, 32, 74);
    ctx.fillStyle = kart.cargoLost ? "#e11d48" : "#047857"; ctx.font = "800 15px system-ui, sans-serif";
    ctx.fillText(kart.cargoLost ? "Cake Lost (1★)" : "Cake Safe!", 156, 70);
    if (challenge && challenge.trackIdx === trackIdx) {
      rr(294, 16, 178, 42, 12, "#047857");
      ctx.fillStyle = "#ecfdf5"; ctx.font = "900 15px ui-monospace, monospace";
      ctx.fillText(`BEAT ${(challenge.targetMs / 1000).toFixed(2)}s!`, 312, 42);
    }
    if (mode === "2p") {
      rr(W - 216, 16, 198, 48, 12, freezeTimer > 0 ? "#0284c7" : "rgba(255,251,235,0.9)", "#0369a1", 3);
      ctx.fillStyle = freezeTimer > 0 ? "#fff" : "#0369a1"; ctx.font = "900 15px ui-monospace, monospace";
      ctx.fillText(freezeTimer > 0 ? `FROZEN ${freezeTimer.toFixed(1)}s!` : (bellCd > 0 ? `BELL: ${Math.ceil(bellCd)}s` : "BELL READY (↓)"), W - 196, 46);
    }
    if (trackIdx === 0 && runTime < 4 && kart.x < 260) {
      rr(W / 2 - 155, 18, 310, 40, 20, "rgba(69,26,3,0.82)");
      ctx.fillStyle = "#fef08a"; ctx.font = "800 17px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("◀ ▶ Drive · Space Hop / Hook", W / 2, 44); ctx.textAlign = "left";
    }
  }

  function render() {
    ctx.save();
    if (shake > 0.2 && !reducedMotion) ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake * 2);
    drawBackground(); ctx.save(); ctx.translate(-camX, 0);
    drawTerrain(); drawPegsAndTraps(); drawFlags(); drawKart();
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particles[i]; if (!p.active) continue;
      ctx.globalAlpha = clamp(p.life / p.max, 0, 1); circ(p.x, p.y, p.r, p.c);
    }
    ctx.globalAlpha = 1;
    popups.forEach((pop) => {
      ctx.save(); ctx.globalAlpha = clamp(pop.life / pop.max, 0, 1);
      ctx.font = "900 28px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.strokeStyle = "#fffbeb"; ctx.lineWidth = 6; ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y); ctx.restore();
    });
    ctx.restore(); drawHud(); ctx.restore();
  }

  function renderTracksDrawer() {
    tracksGrid.innerHTML = "";
    TRACKS.forEach((tr, i) => {
      const btn = document.createElement("button"); btn.type = "button";
      btn.className = "trk-btn" + (i === trackIdx ? " active" : "");
      const st = save.stars[String(i)] || 0, best = save.bestTimes[String(i)];
      btn.innerHTML = `<strong>Track ${i + 1}</strong><span class="trk-name">${tr.name}</span><span class="trk-stars">${"★".repeat(st)}${"☆".repeat(3 - st)}</span><span class="trk-time">${best ? (best / 1000).toFixed(2) + "s" : "Par " + tr.par + "s"}</span>`;
      btn.addEventListener("click", () => loadTrack(i, false, false));
      tracksGrid.appendChild(btn);
    });
  }

  function togglePause() {
    if (status === "playing") {
      status = "paused"; ovBadge.textContent = "PAUSED"; ovTitle.textContent = "Pit Stop!";
      ovStars.classList.add("hidden"); ovSub.textContent = "Tap Resume or press P to roll back out.";
      ovStats.innerHTML = ""; ovShareBtn.classList.add("hidden"); ovPrimaryBtn.textContent = "Resume";
      ovFeedback.textContent = ""; overlay.classList.remove("hidden");
    } else if (status === "paused") { status = "playing"; overlay.classList.add("hidden"); }
    updateUi();
  }

  // Controls & bindings
  function bindPad(el, keyName) {
    const down = (e) => { e.preventDefault(); ensureAudio(); touch[keyName] = true; el.classList.add("is-down"); };
    const up = (e) => { e.preventDefault(); touch[keyName] = false; el.classList.remove("is-down"); };
    ["pointerdown"].forEach((ev) => el.addEventListener(ev, down));
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => el.addEventListener(ev, up));
  }
  bindPad(padLeft, "left"); bindPad(padRight, "right"); bindPad(padHop, "hop");
  padBell.addEventListener("pointerdown", (e) => { e.preventDefault(); ensureAudio(); triggerBell(); });

  const keyMap = { a: "a", d: "d", w: "w", arrowleft: "left", arrowright: "right", arrowup: "up", arrowdown: "down", " ": "space" };
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(k)) e.preventDefault();
    ensureAudio();
    if (keyMap[k]) { keys[keyMap[k]] = true; if (k === "arrowdown") triggerBell(); }
    else if (k === "r") loadTrack(trackIdx, false, true);
    else if (k === "p") togglePause();
    else if (k === "m") { save.muted = !save.muted; persist(); updateUi(); }
  });
  window.addEventListener("keyup", (e) => { const k = e.key.toLowerCase(); if (keyMap[k]) keys[keyMap[k]] = false; });

  mode1pBtn.addEventListener("click", () => { mode = "1p"; save.mode = "1p"; persist(); updateUi(); });
  mode2pBtn.addEventListener("click", () => { mode = "2p"; save.mode = "2p"; persist(); updateUi(); });
  tracksBtn.addEventListener("click", () => { renderTracksDrawer(); tracksDrawer.classList.remove("hidden"); });
  ovTracksBtn.addEventListener("click", () => { overlay.classList.add("hidden"); renderTracksDrawer(); tracksDrawer.classList.remove("hidden"); });
  closeTracksBtn.addEventListener("click", () => tracksDrawer.classList.add("hidden"));
  soundBtn.addEventListener("click", () => { save.muted = !save.muted; persist(); updateUi(); });
  pauseBtn.addEventListener("click", togglePause);
  restartBtn.addEventListener("click", () => loadTrack(trackIdx, false, true));
  ovPrimaryBtn.addEventListener("click", () => {
    if (status === "paused") togglePause();
    else if (status === "won" && trackIdx + 1 < TRACKS.length) loadTrack(trackIdx + 1, false, false);
    else loadTrack(trackIdx, false, true);
  });
  ovShareBtn.addEventListener("click", async () => {
    const url = buildShareUrl("oops-express", `#ox=${trackIdx}-${lastFinishMs}`);
    try { await navigator.clipboard.writeText(`Oops Express! Track ${trackIdx + 1} (${TRACKS[trackIdx].name}) in ${(lastFinishMs / 1000).toFixed(2)}s — beat my time!\n${url}`); ovFeedback.textContent = "Copied challenge link!"; }
    catch (_err) { ovFeedback.textContent = `Share link: ${url}`; }
  });

  // Fixed-timestep loop
  let lastAt = 0, acc = 0;
  function frame(now) {
    if (!lastAt) lastAt = now;
    acc += Math.min(0.033, (now - lastAt) / 1000); lastAt = now;
    while (acc >= SUB_DT) { acc -= SUB_DT; stepPhysics(SUB_DT); }
    render(); window.requestAnimationFrame(frame);
  }
  if (window.GamePadGoals) window.GamePadGoals.mount("oops-express");
  challenge = parseChallenge(window.location.hash);
  loadTrack(challenge ? challenge.trackIdx : 0, false, Boolean(challenge));
  window.requestAnimationFrame(frame);
})();
