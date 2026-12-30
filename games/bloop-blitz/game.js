(function () {
  "use strict";

  const SAVE_KEY = "gamepad_bloopblitz_v1", W = 800, H = 600;
  // 6 razor-tight kid-safe microgames (pivoted Wave 2 scope cap, giant gesture icons!)
  const GAGS = [
    { id: "pop", verb: "POP!", gesture: "👆 TAP", dur: 4.5, boss: false },
    { id: "catch", verb: "CATCH!", gesture: "↔ SLIDE", dur: 4.8, boss: false },
    { id: "boop", verb: "BOOP!", gesture: "👆 TAP", dur: 4.0, boss: false },
    { id: "hold", verb: "HOLD!", gesture: "● HOLD → GO", dur: 4.8, boss: false },
    { id: "pump", verb: "PUMP!", gesture: "⚡ MASH", dur: 4.5, boss: false },
    { id: "boss", verb: "UMBRELLA!", gesture: "↔ SLIDE (BOSS)", dur: 7.0, boss: true }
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
  function buildDeck(seed) {
    const rng = makeRng(seed), base = [0, 1, 2, 3, 4];
    for (let i = base.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = base[i]; base[i] = base[j]; base[j] = tmp;
    }
    base.push(5); // Boss finale on round 6!
    return base;
  }
  function parseHash(raw) {
    const m = String(raw || "").match(/^#bl=(\d{1,8})$/);
    return m ? Number(m[1]) : null;
  }

  if (typeof globalThis !== "undefined") {
    globalThis.__BBZ_CORE__ = { GAGS, buildDeck, todaySeed };
  }
  if (typeof document === "undefined" || !document.getElementById("bbz-canvas")) return;

  const $ = (id) => document.getElementById(id);
  const canvas = $("bbz-canvas"), ctx = canvas.getContext("2d");
  const modeEndBtn = $("mode-endless-btn"), modeDailyBtn = $("mode-daily-btn");
  const hudBpm = $("hud-bpm"), soundBtn = $("sound-btn"), restartBtn = $("restart-btn");
  const overlay = $("overlay"), ovBadge = $("ov-badge"), ovTitle = $("ov-title"), ovStars = $("ov-stars");
  const ovStats = $("ov-stats"), ovCard = $("ov-card"), ovShareBtn = $("ov-share-btn");
  const ovPrimaryBtn = $("ov-primary-btn"), ovFeedback = $("ov-feedback");

  let save = (() => {
    try { const r = window.localStorage.getItem(SAVE_KEY); return r ? Object.assign({ muted: false, best: 0 }, JSON.parse(r)) : { muted: false, best: 0 }; }
    catch (_e) { return { muted: false, best: 0 }; }
  })();
  const persist = () => { try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_e) {} };
  const goal = (id) => { if (window.GamePadGoals) window.GamePadGoals.unlock("bloop-blitz", id); };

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

  let mode = "endless", seed = todaySeed(), deck = buildDeck(seed), deckPos = 0;
  let score = 0, cleared = 0, hearts = 3, bpm = 96, reel = [], phase = "intro", ended = false;
  let phaseTimer = 0, gagIdx = 0, gagWon = false, gagData = {}, ptrX = 400, ptrY = 320, ptrDown = false;
  let simTime = 0, beatPulse = 0, beatTimer = 0, lastResult = "", particles = [];

  function burst(x, y, colors, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 120 + Math.random() * 240;
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, c: colors[i % colors.length], life: 0.55 });
    }
  }

  function setupGag(idx) {
    gagIdx = idx; gagWon = false;
    const g = GAGS[idx];
    if (g.id === "pop") {
      gagData = { items: [0, 1, 2, 3].map((i) => ({ x: 180 + i * 145, y: 310 + (i % 2) * 80, r: 44, popped: false })) };
    } else if (g.id === "catch") {
      gagData = { plateX: ptrX, caught: 0, target: 3, dropX: 200 + Math.random() * 400, dropY: 90 };
    } else if (g.id === "boop") {
      gagData = { sx: 260 + Math.random() * 280, sy: 330, r: 58, booped: false };
    } else if (g.id === "hold") {
      gagData = { meter: 0, holding: false, zoneLo: 0.55, zoneHi: 0.88 };
    } else if (g.id === "pump") {
      gagData = { fills: 0, need: 6, r: 46 };
    } else if (g.id === "boss") {
      gagData = { umbX: ptrX, blocks: 0, need: 4, bx: 240 + Math.random() * 320, by: 95, bvx: 190, bvy: 230 };
    }
    phase = "intro"; phaseTimer = 0.72;
    tone(320 + bpm, 0.1, "square", 0.04);
  }

  function startRun(newMode, customSeed) {
    mode = newMode || mode;
    seed = customSeed || (mode === "daily" ? todaySeed() : (Date.now() % 89999999) + 10000000);
    deck = buildDeck(seed); deckPos = 0;
    score = 0; cleared = 0; hearts = 3; bpm = 96; reel = []; ended = false;
    particles = []; overlay.classList.add("hidden"); ovFeedback.textContent = "";
    setupGag(deck[0]);
    updateUi();
  }

  function updateUi() {
    hudBpm.textContent = `${bpm} BPM`;
    modeEndBtn.classList.toggle("active", mode === "endless");
    modeDailyBtn.classList.toggle("active", mode === "daily");
    soundBtn.textContent = save.muted ? "Muted" : "Sound";
    soundBtn.classList.toggle("muted-off", save.muted);
    soundBtn.setAttribute("aria-pressed", String(!save.muted));
    window.__GAME_STATE__ = { mode, seed, score, cleared, hearts, bpm, phase, gagId: GAGS[gagIdx].id, gagWon, ended };
  }

  function finishGag(ok) {
    if (phase === "result" || ended) return;
    phase = "result"; phaseTimer = 0.75;
    const g = GAGS[gagIdx];
    if (ok) {
      cleared += 1; score += g.boss ? 250 : 100;
      if (cleared >= 3) goal("clear_3");
      if (g.boss) { hearts = Math.min(3, hearts + 1); goal("boss_win"); }
      reel.push(g.boss ? "⭐" : "🟢"); lastResult = g.boss ? "BOSS CLEAR! +1♥" : "NICE!";
      burst(W / 2, H / 2, ["#70e000", "#ff4d8d", "#38bdf8", "#fff"], 24);
      tone(587, 0.14, "triangle", 0.09, 880);
    } else {
      hearts -= 1; reel.push("🔴"); lastResult = "PIE SPLAT!";
      tone(220, 0.18, "sawtooth", 0.07, 110);
    }
    if (score > save.best) { save.best = score; persist(); }
    updateUi();
  }

  function endRun() {
    ended = true; phase = "over";
    if (mode === "daily" && deckPos >= 6) goal("daily_run");
    const stars = cleared >= 6 ? 3 : (cleared >= 3 ? 2 : (cleared >= 1 ? 1 : 0));
    ovBadge.textContent = mode === "daily" ? `DAILY #${seed}` : "BLITZ OVER";
    ovTitle.textContent = hearts > 0 ? "Daily Cleared!" : "Pie Splat!";
    ovStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    ovStats.innerHTML =
      `<div class="ostat"><span>Cleared</span><strong>${cleared}</strong></div>` +
      `<div class="ostat"><span>Score</span><strong>${score}</strong></div>` +
      `<div class="ostat"><span>Peak BPM</span><strong>${bpm}</strong></div>`;
    ovCard.textContent = `Bloop Blitz! · ${bpm} BPM\n${reel.join("") || "🔴"}`;
    overlay.classList.remove("hidden");
    updateUi();
  }

  function step(dt) {
    simTime += dt;
    beatTimer += dt;
    if (beatTimer >= 60 / bpm) { beatTimer = 0; beatPulse = 1; }
    beatPulse = Math.max(0, beatPulse - dt * 4);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 380 * dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    if (ended) return;

    const g = GAGS[gagIdx];
    const speedScale = bpm / 96;
    phaseTimer -= dt;

    if (phase === "intro") {
      if (phaseTimer <= 0) { phase = "play"; phaseTimer = g.dur / Math.min(1.5, speedScale); }
      return;
    }
    if (phase === "result") {
      if (phaseTimer <= 0) {
        deckPos += 1;
        if (hearts <= 0 || (mode === "daily" && deckPos >= 6)) { endRun(); return; }
        if (deckPos % 6 === 0) deck = buildDeck(seed + deckPos);
        if (deckPos % 2 === 0) bpm = Math.min(168, bpm + 12);
        setupGag(deck[deckPos % 6]);
        updateUi();
      }
      return;
    }

    // Active microgame simulation
    if (g.id === "catch") {
      gagData.plateX = ptrX;
      gagData.dropY += 290 * speedScale * dt;
      if (gagData.dropY >= 460 && Math.abs(gagData.dropX - gagData.plateX) <= 82) {
        gagData.caught += 1; tone(520 + gagData.caught * 90, 0.08, "triangle", 0.08);
        gagData.dropY = 90; gagData.dropX = 160 + Math.random() * 480;
        if (gagData.caught >= gagData.target) { gagWon = true; finishGag(true); return; }
      } else if (gagData.dropY > 560) {
        gagData.dropY = 90; gagData.dropX = 160 + Math.random() * 480;
      }
    } else if (g.id === "hold") {
      if (ptrDown) { gagData.holding = true; gagData.meter = Math.min(1.05, gagData.meter + dt * 0.72 * speedScale); }
      else if (gagData.holding) {
        if (gagData.meter >= gagData.zoneLo && gagData.meter <= gagData.zoneHi) { gagWon = true; finishGag(true); return; }
        else { gagData.meter = 0; gagData.holding = false; tone(190, 0.1, "triangle", 0.06); }
      }
    } else if (g.id === "boss") {
      gagData.umbX = ptrX;
      gagData.bx += gagData.bvx * speedScale * dt;
      gagData.by += gagData.bvy * speedScale * dt;
      if (gagData.bx < 80 || gagData.bx > W - 80) gagData.bvx *= -1;
      if (gagData.by < 90) gagData.bvy = Math.abs(gagData.bvy);
      if (gagData.by >= 455 && gagData.by <= 495 && gagData.bvy > 0 && Math.abs(gagData.bx - gagData.umbX) <= 95) {
        gagData.bvy = -Math.abs(gagData.bvy); gagData.blocks += 1;
        tone(620 + gagData.blocks * 70, 0.1, "triangle", 0.09);
        if (gagData.blocks >= gagData.need) { gagWon = true; finishGag(true); return; }
      }
      if (gagData.by > 580) { finishGag(false); return; }
    }

    if (phaseTimer <= 0) finishGag(gagWon);
  }

  function handleTap(x, y) {
    if (ended || phase !== "play") return;
    const g = GAGS[gagIdx];
    if (g.id === "pop") {
      gagData.items.forEach((b) => {
        if (!b.popped && Math.hypot(x - b.x, y - b.y) <= b.r + 22) {
          b.popped = true; tone(640, 0.08, "sine", 0.09, 980); burst(b.x, b.y, ["#38bdf8", "#ff4d8d", "#fff"], 8);
        }
      });
      if (gagData.items.every((b) => b.popped)) { gagWon = true; finishGag(true); }
    } else if (g.id === "boop") {
      if (Math.hypot(x - gagData.sx, y - gagData.sy) <= gagData.r + 28) {
        gagData.booped = true; gagWon = true; tone(780, 0.12, "triangle", 0.1, 1080); finishGag(true);
      }
    } else if (g.id === "pump") {
      gagData.fills += 1; gagData.r += 14; tone(280 + gagData.fills * 60, 0.07, "triangle", 0.08);
      if (gagData.fills >= gagData.need) { gagWon = true; finishGag(true); }
    }
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#ffe047"; ctx.fillRect(0, 0, W, H);
    // Beat-pulsing comic frame (muted play cue!)
    ctx.strokeStyle = beatPulse > 0.3 ? "#ff4d8d" : "#1d2b53";
    ctx.lineWidth = 10 + beatPulse * 10; ctx.strokeRect(5, 5, W - 10, H - 10);

    // Top Hearts & Score
    ctx.fillStyle = "#1d2b53"; ctx.font = "900 26px system-ui, sans-serif";
    ctx.fillText("❤️".repeat(Math.max(0, hearts)) + "🤍".repeat(Math.max(0, 3 - hearts)), 26, 48);
    ctx.textAlign = "right"; ctx.fillText(`${score} pts`, W - 26, 48); ctx.textAlign = "left";

    const g = GAGS[gagIdx];
    // Timer fuse bar
    if (phase === "play") {
      const pct = Math.max(0, phaseTimer / (g.dur / Math.min(1.5, bpm / 96)));
      ctx.fillStyle = "#fffdf5"; ctx.strokeStyle = "#1d2b53"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(120, 62, 560, 22, 11); ctx.fill(); ctx.stroke();
      ctx.fillStyle = pct < 0.3 ? "#ff4d8d" : "#70e000";
      ctx.beginPath(); ctx.roundRect(123, 65, Math.max(0, 554 * pct), 16, 8); ctx.fill();
    }

    if (phase === "intro") {
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(1 + beatPulse * 0.08, 1 + beatPulse * 0.08);
      ctx.fillStyle = "#fffdf5"; ctx.strokeStyle = "#1d2b53"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.roundRect(-210, -86, 420, 172, 28); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ff4d8d"; ctx.font = "900 58px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(g.verb, 0, -4);
      ctx.fillStyle = "#1d2b53"; ctx.font = "900 26px ui-monospace, monospace";
      ctx.fillText(g.gesture, 0, 52); ctx.restore();
      return;
    }

    if (phase === "result") {
      ctx.fillStyle = "#fffdf5"; ctx.strokeStyle = "#1d2b53"; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.roundRect(W / 2 - 190, H / 2 - 64, 380, 128, 26); ctx.fill(); ctx.stroke();
      ctx.fillStyle = lastResult.includes("PIE") ? "#ff4d8d" : "#15803d";
      ctx.font = "900 40px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(lastResult, W / 2, H / 2 + 14); ctx.textAlign = "left";
    } else if (phase === "play") {
      // Microgame art
      if (g.id === "pop") {
        gagData.items.forEach((b) => {
          if (b.popped) return;
          ctx.fillStyle = "#38bdf8"; ctx.strokeStyle = "#1d2b53"; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(b.x, b.y + Math.sin(simTime * 5 + b.x) * 14, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
      } else if (g.id === "catch") {
        ctx.fillStyle = "#f59e0b"; ctx.strokeStyle = "#78350f"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(gagData.dropX, gagData.dropY, 34, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fffdf5"; ctx.strokeStyle = "#1d2b53";
        ctx.beginPath(); ctx.ellipse(gagData.plateX, 476, 76, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#1d2b53"; ctx.font = "900 28px system-ui, sans-serif"; ctx.textAlign = "center";
        ctx.fillText(`${gagData.caught}/${gagData.target}`, W / 2, 130); ctx.textAlign = "left";
      } else if (g.id === "boop") {
        ctx.fillStyle = "#fffdf5"; ctx.strokeStyle = "#1d2b53"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(gagData.sx, gagData.sy, 86, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ff4d8d"; ctx.beginPath(); ctx.arc(gagData.sx, gagData.sy + 6, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#1d2b53"; ctx.font = "900 26px system-ui, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("BOOP!", gagData.sx, gagData.sy - 108); ctx.textAlign = "left";
      } else if (g.id === "hold") {
        ctx.fillStyle = "#fffdf5"; ctx.strokeStyle = "#1d2b53"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.roundRect(140, 270, 520, 64, 32); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#70e000"; ctx.fillRect(140 + 520 * gagData.zoneLo, 276, 520 * (gagData.zoneHi - gagData.zoneLo), 52);
        ctx.fillStyle = "#ff4d8d"; ctx.fillRect(146, 282, 508 * Math.min(1, gagData.meter), 40);
        ctx.fillStyle = "#1d2b53"; ctx.font = "900 24px ui-monospace, monospace"; ctx.textAlign = "center";
        ctx.fillText("HOLD & RELEASE IN GREEN!", W / 2, 232); ctx.textAlign = "left";
      } else if (g.id === "pump") {
        ctx.fillStyle = "#ff4d8d"; ctx.strokeStyle = "#1d2b53"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(W / 2, 310, gagData.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.font = "900 32px system-ui, sans-serif"; ctx.textAlign = "center";
        ctx.fillText(`${gagData.fills}/${gagData.need}`, W / 2, 322); ctx.textAlign = "left";
      } else if (g.id === "boss") {
        ctx.fillStyle = "#64748b"; ctx.strokeStyle = "#1d2b53"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(gagData.bx, gagData.by, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath(); ctx.arc(gagData.umbX, 490, 90, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#1d2b53"; ctx.font = "900 28px system-ui, sans-serif"; ctx.textAlign = "center";
        ctx.fillText(`BOSS ${gagData.blocks}/${gagData.need}`, W / 2, 130); ctx.textAlign = "left";
      }
    }

    particles.forEach((p) => { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fill(); });
  }

  function toPt(e) {
    const r = canvas.getBoundingClientRect(), s = Math.min(r.width / W, r.height / H);
    return { x: (e.clientX - (r.left + (r.width - W * s) / 2)) / s, y: (e.clientY - (r.top + (r.height - H * s) / 2)) / s };
  }
  canvas.addEventListener("pointermove", (e) => { const pt = toPt(e); ptrX = pt.x; ptrY = pt.y; });
  canvas.addEventListener("pointerdown", (e) => { const pt = toPt(e); ptrX = pt.x; ptrY = pt.y; ptrDown = true; handleTap(pt.x, pt.y); });
  window.addEventListener("pointerup", () => { ptrDown = false; });

  modeEndBtn.addEventListener("click", () => startRun("endless"));
  modeDailyBtn.addEventListener("click", () => startRun("daily"));
  soundBtn.addEventListener("click", () => { save.muted = !save.muted; persist(); updateUi(); });
  restartBtn.addEventListener("click", () => startRun(mode, mode === "daily" ? seed : undefined));
  ovPrimaryBtn.addEventListener("click", () => startRun(mode));
  ovShareBtn.addEventListener("click", async () => {
    const text = `${ovCard.textContent}\n${buildShareUrl("bloop-blitz", `#bl=${seed}`)}`;
    try { await navigator.clipboard.writeText(text); ovFeedback.textContent = "Copied reel + link!"; }
    catch (_e) { ovCard.textContent = text; ovFeedback.textContent = "Select & copy above!"; }
  });
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(k)) e.preventDefault();
    if (k === "arrowleft" || k === "a") ptrX = Math.max(80, ptrX - 52);
    else if (k === "arrowright" || k === "d") ptrX = Math.min(W - 80, ptrX + 52);
    else if (k === " ") { ptrDown = true; handleTap(W / 2, 310); }
    else if (k === "r") startRun(mode);
    else if (k === "m") { save.muted = !save.muted; persist(); updateUi(); }
  });
  window.addEventListener("keyup", (e) => { if (e.key === " ") ptrDown = false; });

  let lastAt = 0;
  function frame(now) {
    if (!lastAt) lastAt = now;
    const dt = Math.min(0.033, (now - lastAt) / 1000); lastAt = now;
    step(dt); render(); window.requestAnimationFrame(frame);
  }
  if (window.GamePadGoals) window.GamePadGoals.mount("bloop-blitz");
  const boot = parseHash(window.location.hash);
  startRun(boot ? "daily" : "endless", boot || undefined);
  window.requestAnimationFrame(frame);
})();
