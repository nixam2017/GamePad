/* Owlbeam! — Future-View Twilight Skyflight (Static HTML5, Zero CDNs)
 * Mascot: Fenn (distinct from SproutLab's Ollie).
 * Dual-Axis Adaptive Engine (Rule Depth 1-4 decoupled from Pace 0.68-1.38, Calm <= 1.00).
 * Silent Shute Stealth Telemetry -> GamePadTelemetry (Admin-only, zero kid-facing metrics).
 */
(function () {
  "use strict";

  const W = 960, H = 600, SAVE_KEY = "gamepad_owlbeam_v1";
  const OWL_X = 188, WAVE_DUR = [46, 48, 48, 50, 50]; // ~242s (4.0 min) Goldilocks chapter!
  const SHAPES = ["star", "moon", "bell"];
  const PATTERNS = ["gold", "teal", "coral"];
  const SCARVES = [
    { id: "berry", label: "Berry", color: "#ef476f", color2: "#c2255c", need: 0 },
    { id: "mint", label: "Mint Breeze", color: "#2ec4b6", color2: "#0f766e", need: 3 },
    { id: "sun", label: "Sunbeam", color: "#f59e0b", color2: "#b45309", need: 6 }
  ];
  const PAL = {
    std: {
      sky: ["#2c3560", "#6f78a8", "#f4b68a"], hill1: "#4b5582", hill2: "#303960",
      cloud: "rgba(255,242,226,0.78)", beam0: "rgba(255,244,180,0.58)", beam1: "rgba(255,209,102,0)",
      lBase: ["#f5a623", "#2aa89b", "#e86f68"], lEdge: ["#78350f", "#0b4f4a", "#7f1d1d"],
      firefly: "rgba(255,244,194,0.68)"
    },
    calm: {
      sky: ["#4a5a63", "#7b8d92", "#c5cfc2"], hill1: "#586870", hill2: "#425057",
      cloud: "rgba(235,241,237,0.65)", beam0: "rgba(247,241,210,0.42)", beam1: "rgba(247,241,210,0)",
      // Keep bold luminance contrast on lanterns even in Calm Mode!
      lBase: ["#e3a63b", "#2a8c82", "#cf635d"], lEdge: ["#452605", "#093632", "#591614"],
      firefly: "rgba(235,242,238,0.28)"
    }
  };

  const $ = (id) => document.getElementById(id);
  const canvas = $("ob-canvas"), ctx = canvas.getContext("2d");
  const modeFlightBtn = $("mode-flight-btn"), modeDailyBtn = $("mode-daily-btn");
  const calmBtn = $("calm-btn"), soundBtn = $("sound-btn"), pauseBtn = $("pause-btn"), resetBtn = $("reset-btn");
  const bellBtn = $("bell-btn"), overlay = $("overlay");
  const ovBadge = $("ov-badge"), ovTitle = $("ov-title"), ovStars = $("ov-stars");
  const ovBreather = $("ov-breather"), ovStats = $("ov-stats"), ovScarves = $("ov-scarves");
  const ovPostcard = $("ov-postcard"), ovNudge = $("ov-nudge");
  const ovShareBtn = $("ov-share-btn"), ovRestBtn = $("ov-rest-btn"), ovPrimaryBtn = $("ov-primary-btn"), ovFeedback = $("ov-feedback");

  function loadSave() {
    try {
      const r = window.localStorage.getItem(SAVE_KEY);
      if (r) return Object.assign({ stars: 0, scarf: "berry", muted: false, calm: false, recentFlights: [] }, JSON.parse(r));
    } catch (_e) {}
    return { stars: 0, scarf: "berry", muted: false, calm: false, recentFlights: [] };
  }
  function persist() { try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_e) {} }
  const save = loadSave();

  function makeRng(seed) {
    let a = seed >>> 0;
    return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function todaySeed() {
    const d = new Date();
    return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  }
  function parseHash(raw) {
    const m = /#ob=(\d+)/.exec(raw || "");
    return m ? Number(m[1]) : null;
  }
  function buildShareUrl(gameId, hashStr) {
    try {
      if (window.parent && window.parent !== window && window.parent.location && window.parent.location.origin === window.location.origin) {
        return window.parent.location.origin + window.parent.location.pathname + "?game=" + gameId + hashStr;
      }
    } catch (_e) {}
    return window.location.href.split("#")[0] + hashStr;
  }

  // Procedural Web Audio (Crisp marimba / Calm wood-flute)
  let actx = null;
  const PENT = [392, 440, 523.25, 587.33, 659.25, 783.99, 880];
  function ensureAudio() {
    if (!actx && typeof window !== "undefined") {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) actx = new AC();
    }
    if (actx && actx.state === "suspended") actx.resume().catch(() => {});
  }
  function tone(freq, dur, type, vol, endFreq) {
    if (save.muted || !actx) return;
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = save.calm ? "sine" : (type || "triangle");
    o.frequency.setValueAtTime(freq, t);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
    const amp = save.calm ? (vol || 0.08) * 0.55 : (vol || 0.08);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
  }

  // State
  let mode = "flight", seed = 1042, rng = makeRng(1042);
  let phase = "title"; // title | play | pause | nest | rest
  let owlY = 300, owlTargetY = 300, owlVy = 0, owlBank = 0, scarfFlipT = 0, blinkT = 2.6;
  let waveIdx = 0, waveElapsed = 0, totalTime = 0, idleTimer = 0, breatherT = 0, hitStop = 0, shakeT = 0;
  let tier = 1, maxTier = 1, pace = 0.90, blockHits = 0, blockGo = 0, blockFA = 0, blockNoGo = 0, blocksAtTier = 0, consecGood = 0, consecBad = 0;
  let rule = { kind: "shape", shape: 0, pattern: 0, exclude: false };
  let wave2Flipped = false, flipTelegraph = 0, pendingRule = null, switchRtWindow = 0, bonkDemoT = 0;
  let score = 0, streak = 0, maxStreak = 0, catches = 0, hoopsHit = 0, hoopsTotal = 0, faCount = 0, missCount = 0, blankTaps = 0;
  let switchRtSum = 0, switchRtN = 0, steadyRtSum = 0, steadyRtN = 0;
  let snatchBuffer = 0, spawnTimer = 0.8, hoopTimer = 1.6, cometBoost = 0, simT = 0;
  let lanterns = [], hoops = [], particles = [], fireflies = [], popups = [], lassos = [];
  let keys = { up: false, down: false }, touchOffsetActive = false;

  function activeScarf() { return SCARVES.find((s) => s.id === save.scarf) || SCARVES[0]; }
  function beamSpan() {
    const t = (pace - 0.68) / 0.70;
    return { x0: OWL_X + 68, x1: OWL_X + (268 - t * 52), halfY: 112 - t * 14 };
  }
  function isMatch(lt) {
    if (rule.kind === "shape") return lt.shape === rule.shape;
    if (rule.kind === "pattern") return lt.pattern === rule.pattern;
    if (rule.kind === "conj") return lt.shape === rule.shape && lt.pattern === rule.pattern;
    if (rule.kind === "exclude") return lt.shape !== rule.shape;
    return lt.shape === rule.shape;
  }
  function pickNextRule(newTier, forceFlip) {
    const s = Math.floor(rng() * 3), p = Math.floor(rng() * 3);
    if (newTier === 1) return { kind: forceFlip ? (rule.kind === "shape" ? "pattern" : "shape") : "shape", shape: s, pattern: p, exclude: false };
    if (newTier === 2) return { kind: rule.kind === "shape" ? "pattern" : "shape", shape: s, pattern: p, exclude: false };
    if (newTier === 3) return { kind: "conj", shape: s, pattern: p, exclude: false };
    return { kind: "exclude", shape: s, pattern: p, exclude: true };
  }
  function scheduleRuleFlip(nextRule, showBonk) {
    pendingRule = nextRule;
    flipTelegraph = save.calm ? 2.6 : 1.8;
    if (showBonk) bonkDemoT = 2.0;
    // Mark in-flight lanterns so pre-flip items never unfairly penalize!
    lanterns.forEach((lt) => { lt.grace = true; });
    tone(523, 0.14, "sine", 0.08, 784);
    popups.push({ x: W / 2, y: 120, text: showBonk ? "⊘ SKIP!" : "↻ NEW!", color: "#fff5cc", life: flipTelegraph });
  }

  function evaluateBlock() {
    if (blockGo + blockNoGo < 6) return;
    const goAcc = blockGo > 0 ? blockHits / blockGo : 1;
    const faRate = blockNoGo > 0 ? blockFA / blockNoGo : 0;
    const combined = 0.6 * goAcc + 0.4 * (1 - faRate);
    blocksAtTier += 1;
    if (combined >= 0.88) { consecGood += 1; consecBad = 0; }
    else if (combined < 0.56) { consecBad += 1; consecGood = 0; }
    else { consecGood = 0; consecBad = 0; }

    let waveCap = [2, 3, 3, 4, 4][waveIdx] || 4;
    if (consecGood >= 2) waveCap = Math.min(4, waveCap + 1);

    const prevTier = tier;
    if (goAcc >= 0.83 && faRate <= 0.15 && blocksAtTier >= (tier <= 2 ? 1 : 2)) {
      if (tier < waveCap) {
        tier += 1; maxTier = Math.max(maxTier, tier); blocksAtTier = 0;
        if (window.GamePadTelemetry) window.GamePadTelemetry.maxMetric("maxTier", tier);
        scheduleRuleFlip(pickNextRule(tier, false), tier === 4);
      }
    } else if (consecBad >= 2 && tier > 1) {
      tier -= 1; blocksAtTier = 0; consecBad = 0;
      scheduleRuleFlip(pickNextRule(tier, false), false);
    }

    const paceCap = save.calm ? 1.00 : 1.38;
    if (goAcc >= 0.88 && faRate <= 0.12 && tier === prevTier) pace = Math.min(paceCap, pace + 0.08);
    else if (combined < 0.62 || faRate >= 0.30) pace = Math.max(0.68, pace - 0.10);
    pace = Math.min(paceCap, Math.max(0.68, pace));

    if (window.GamePadTelemetry) {
      window.GamePadTelemetry.setMetric("endTier", tier);
      window.GamePadTelemetry.setMetric("endPace", Math.round(pace * 100) / 100);
    }
    blockHits = 0; blockGo = 0; blockFA = 0; blockNoGo = 0;
  }

  function initFireflies() {
    fireflies = [];
    for (let i = 0; i < 16; i++) {
      fireflies.push({ x: rng() * W, y: 60 + rng() * (H - 160), r: 2 + rng() * 3, spd: 28 + rng() * 34, ph: rng() * Math.PI * 2 });
    }
  }

  function startFlight(newMode, customSeed, startNow) {
    mode = newMode || mode;
    seed = customSeed || (mode === "daily" ? todaySeed() : 1000 + (Date.now() % 899999));
    rng = makeRng(seed);
    owlY = 300; owlTargetY = 300; owlVy = 0; owlBank = 0; scarfFlipT = 0;
    waveIdx = 0; waveElapsed = 0; totalTime = 0; idleTimer = 0; breatherT = 0; hitStop = 0; shakeT = 0;
    tier = 1; maxTier = 1; pace = save.calm ? 0.82 : 0.90;
    blockHits = 0; blockGo = 0; blockFA = 0; blockNoGo = 0; blocksAtTier = 0; consecGood = 0; consecBad = 0;
    rule = { kind: "shape", shape: Math.floor(rng() * 3), pattern: Math.floor(rng() * 3), exclude: false };
    wave2Flipped = false; flipTelegraph = 0; pendingRule = null; switchRtWindow = 0; bonkDemoT = 0;
    score = 0; streak = 0; maxStreak = 0; catches = 0; hoopsHit = 0; hoopsTotal = 0; faCount = 0; missCount = 0; blankTaps = 0;
    switchRtSum = 0; switchRtN = 0; steadyRtSum = 0; steadyRtN = 0;
    snatchBuffer = 0; spawnTimer = 0.6; hoopTimer = 1.5; cometBoost = 0;
    lanterns = []; hoops = []; particles = []; popups = []; lassos = [];
    initFireflies();

    if (startNow) {
      phase = "play";
      overlay.classList.add("hidden");
      spawnLantern(true, 620, 290); // Frame-1 guaranteed readable target!
      if (window.GamePadTelemetry) {
        window.GamePadTelemetry.startSession("owlbeam", mode, { calmMode: !!save.calm });
        window.GamePadTelemetry.maxMetric("maxTier", 1);
      }
    } else {
      phase = "title";
      showTitleCard();
    }
    syncUi();
  }

  function recentCount20m() {
    const cut = Date.now() - 20 * 60000;
    save.recentFlights = (save.recentFlights || []).filter((t) => t >= cut);
    return save.recentFlights.length;
  }

  function showTitleCard() {
    ovBadge.textContent = mode === "daily" ? `DAILY FLIGHT #${seed}` : "TWILIGHT FLIGHT";
    ovTitle.textContent = "Owlbeam!";
    ovStars.textContent = `★ ${save.stars || 0}`;
    ovBreather.classList.add("hidden");
    ovPostcard.classList.add("hidden");
    ovShareBtn.classList.add("hidden");
    ovRestBtn.classList.add("hidden");
    ovScarves.classList.remove("hidden");
    renderScarves();
    ovStats.innerHTML =
      `<div class="ob-stat"><span>Mode</span><strong>${mode === "daily" ? "Daily" : "5 Waves"}</strong></div>` +
      `<div class="ob-stat"><span>Length</span><strong>~4 Min</strong></div>` +
      `<div class="ob-stat"><span>Calm</span><strong>${save.calm ? "ON" : "Std"}</strong></div>`;
    ovNudge.classList.toggle("hidden", recentCount20m() < 2);
    ovPrimaryBtn.textContent = "▶ Fly";
    ovFeedback.textContent = "";
    overlay.classList.remove("hidden");
  }

  function renderScarves() {
    ovScarves.innerHTML = "";
    SCARVES.forEach((sc) => {
      const unlocked = (save.stars || 0) >= sc.need;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ob-swatch" + (save.scarf === sc.id ? " active" : "") + (unlocked ? "" : " locked");
      b.style.background = `linear-gradient(135deg, ${sc.color}, ${sc.color2})`;
      b.title = unlocked ? `${sc.label} scarf` : `Unlock at ${sc.need}★`;
      b.setAttribute("aria-label", unlocked ? `Select ${sc.label} scarf` : `${sc.label} scarf locked until ${sc.need} stars`);
      if (unlocked) b.addEventListener("click", () => { save.scarf = sc.id; persist(); renderScarves(); });
      ovScarves.appendChild(b);
    });
  }

  function syncUi() {
    modeFlightBtn.classList.toggle("active", mode === "flight");
    modeFlightBtn.setAttribute("aria-selected", String(mode === "flight"));
    modeDailyBtn.classList.toggle("active", mode === "daily");
    modeDailyBtn.setAttribute("aria-selected", String(mode === "daily"));
    calmBtn.classList.toggle("active-calm", !!save.calm);
    calmBtn.setAttribute("aria-pressed", String(!!save.calm));
    document.body.classList.toggle("calm-mode", !!save.calm);
    soundBtn.textContent = save.muted ? "Muted" : "Sound";
    soundBtn.classList.toggle("muted-off", !!save.muted);
    soundBtn.setAttribute("aria-pressed", String(!save.muted));
    pauseBtn.textContent = phase === "pause" ? "Resume" : "Pause";
    pauseBtn.setAttribute("aria-pressed", String(phase === "pause"));
    window.__GAME_STATE__ = {
      mode, seed, phase, waveIdx, tier, maxTier, pace: Math.round(pace * 100) / 100,
      calm: !!save.calm, score, streak, maxStreak, catches, hoopsHit, faCount, missCount,
      blankTaps, owlY: Math.round(owlY), shakeT, hitStop
    };
  }

  function spawnLantern(forceMatch, customX, customY) {
    let wantMatch = forceMatch !== undefined ? forceMatch : rng() < (tier === 1 ? 0.58 : 0.52);
    let shape = Math.floor(rng() * 3), pattern = Math.floor(rng() * 3);
    if (wantMatch) {
      if (rule.kind === "shape") shape = rule.shape;
      else if (rule.kind === "pattern") pattern = rule.pattern;
      else if (rule.kind === "conj") { shape = rule.shape; pattern = rule.pattern; }
      else if (rule.kind === "exclude") { shape = (rule.shape + 1 + Math.floor(rng() * 2)) % 3; }
    } else {
      if (rule.kind === "shape") shape = (rule.shape + 1 + Math.floor(rng() * 2)) % 3;
      else if (rule.kind === "pattern") pattern = (rule.pattern + 1 + Math.floor(rng() * 2)) % 3;
      else if (rule.kind === "conj") {
        // 50% near-miss lure sharing 1 trait!
        if (rng() < 0.5) { shape = rule.shape; pattern = (rule.pattern + 1 + Math.floor(rng() * 2)) % 3; }
        else { shape = (rule.shape + 1 + Math.floor(rng() * 2)) % 3; pattern = rule.pattern; }
      } else { shape = rule.shape; }
    }
    const y = customY !== undefined ? customY : (130 + rng() * 340);
    lanterns.push({
      x: customX !== undefined ? customX : W + 54,
      y, baseY: y, ph: rng() * Math.PI * 2, shape, pattern,
      match: wantMatch, enteredBeamAt: null, resolved: false, grace: flipTelegraph > 0, soot: !wantMatch && rng() < 0.35
    });
  }

  function spawnHoop(targetY) {
    // Reachable corridor around nearest active target lantern (PM AC-1!)
    const clamped = Math.max(125, Math.min(475, targetY + (rng() - 0.5) * 90));
    hoops.push({ x: W + 80, y: clamped, r: 58, hit: false });
    hoopsTotal += 1;
    if (window.GamePadTelemetry) window.GamePadTelemetry.inc("hoopsTotal");
  }

  function burst(x, y, colors, n) {
    const count = save.calm ? Math.min(5, n) : n;
    for (let i = 0; i < count; i++) {
      const a = rng() * Math.PI * 2, sp = (save.calm ? 42 : 115) * (0.4 + rng() * 0.7);
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: save.calm ? 0.85 : 0.55, maxLife: save.calm ? 0.85 : 0.55, c: colors[i % colors.length], r: save.calm ? 4 : 5 });
    }
  }

  function triggerSnatch() {
    ensureAudio();
    if (phase === "title") { startFlight(mode, seed, true); return; }
    if (phase !== "play") return;
    snatchBuffer = 0.14; // 140ms generous input buffer
  }

  function consumeSnatch() {
    const b = beamSpan();
    // Pick closest unresolved lantern inside Owl-Beam
    let pick = null, bestD = 1e9;
    lanterns.forEach((lt) => {
      if (lt.resolved) return;
      if (lt.x >= b.x0 - 24 && lt.x <= b.x1 + 26 && Math.abs(lt.y - owlY) <= b.halfY + 28) {
        const d = Math.hypot(lt.x - (OWL_X + 140), lt.y - owlY);
        if (d < bestD) { bestD = d; pick = lt; }
      }
    });
    if (!pick) {
      blankTaps += 1;
      if (window.GamePadTelemetry) window.GamePadTelemetry.inc("blankTaps");
      tone(290, 0.06, "sine", 0.03, 350);
      return;
    }

    pick.resolved = true;
    idleTimer = 0;
    const rt = pick.enteredBeamAt ? Math.max(120, Math.min(3000, Date.now() - pick.enteredBeamAt)) : null;
    const matchNow = isMatch(pick);
    lassos.push({ x1: OWL_X + 36, y1: owlY - 4, x2: pick.x, y2: pick.y, life: 0.22, ok: matchNow });

    if (matchNow) {
      catches += 1; streak += 1; maxStreak = Math.max(maxStreak, streak);
      score += 100 + Math.min(5, streak - 1) * 25;
      if (!pick.grace) { blockHits += 1; blockGo += 1; }
      if (rt && window.GamePadTelemetry) {
        window.GamePadTelemetry.recordRt(rt);
        if (switchRtWindow > 0) {
          switchRtSum += rt; switchRtN += 1; switchRtWindow -= 1;
          window.GamePadTelemetry.setMetric("switchLatencyMs", Math.round(switchRtSum / switchRtN));
        } else {
          steadyRtSum += rt; steadyRtN += 1;
        }
        if (switchRtN > 0 && steadyRtN > 0) {
          window.GamePadTelemetry.setMetric("switchCostMs", Math.round(switchRtSum / switchRtN - steadyRtSum / steadyRtN));
        }
      }
      if (window.GamePadTelemetry) {
        window.GamePadTelemetry.inc("goHits");
        window.GamePadTelemetry.inc("goTotal");
      }
      if (window.GamePadGoals) {
        if (catches >= 5) window.GamePadGoals.unlock("owlbeam", "catch_5");
        if (wave2Flipped && streak >= 3) window.GamePadGoals.unlock("owlbeam", "weathervane_streak");
      }
      if (!save.calm) hitStop = 0.028;
      burst(pick.x, pick.y, ["#ffe694", "#ffd166", "#fff8e7"], 12);
      popups.push({ x: pick.x, y: pick.y - 26, text: streak >= 3 ? `×${streak}!` : "+100", color: "#fff8cf", life: 0.75 });
      tone(PENT[Math.min(PENT.length - 1, streak - 1)], 0.16, "triangle", 0.09);
      evaluateBlock();
    } else if (!pick.grace) {
      // Zero-shame slapstick bubble-toot! Scarf flips briefly, resets streak only.
      faCount += 1; blockFA += 1; blockNoGo += 1; streak = 0; scarfFlipT = 0.28;
      if (!save.calm) shakeT = 0.12;
      if (window.GamePadTelemetry) {
        window.GamePadTelemetry.inc("noGoFalseAlarms");
        window.GamePadTelemetry.inc("noGoTotal");
      }
      burst(pick.x, pick.y, ["#c4b5fd", "#bae6fd", "#fbcfe8"], 9);
      popups.push({ x: pick.x, y: pick.y - 24, text: "POOT!", color: "#f5d0fe", life: 0.72 });
      tone(220, 0.18, "sine", 0.08, 120);
      evaluateBlock();
    } else {
      popups.push({ x: pick.x, y: pick.y - 24, text: "WHOOSH", color: "#dbeafe", life: 0.55 });
    }
    syncUi();
  }

  function finishChapter() {
    phase = "nest";
    const starsEarned = (faCount <= 2 && catches >= 10) ? 3 : (catches >= 6 ? 2 : 1);
    save.stars = (save.stars || 0) + starsEarned;
    save.recentFlights = (save.recentFlights || []).concat([Date.now()]).slice(-10);
    persist();
    if (window.GamePadGoals && (catches >= 3 || hoopsHit >= 3)) {
      window.GamePadGoals.unlock("owlbeam", "reach_nest");
    }
    if (window.GamePadTelemetry) {
      window.GamePadTelemetry.setMetric("chapterCompleted", 1);
      window.GamePadTelemetry.setMetric("wavesCompleted", 5);
      window.GamePadTelemetry.endSession("nest_complete");
    }
    [392, 493.88, 587.33, 783.99].forEach((f, i) => window.setTimeout(() => tone(f, 0.28, "sine", 0.08), i * 110));
    const url = buildShareUrl("owlbeam", `#ob=${seed}`);
    const card = `Owlbeam! · ${mode === "daily" ? "Daily #" + seed : "Flight"}\n✉ ${catches} · ◌ ${hoopsHit} · 🔥×${maxStreak}\n${"★".repeat(starsEarned)}${"☆".repeat(3 - starsEarned)} · Starlight Nest`;
    ovBadge.textContent = mode === "daily" ? `DAILY #${seed} COMPLETE` : "STARLIGHT NEST";
    ovTitle.textContent = starsEarned === 3 ? "Grand Flight!" : "Safe Landing!";
    ovStars.textContent = "★".repeat(starsEarned) + "☆".repeat(3 - starsEarned);
    ovBreather.classList.remove("hidden");
    ovScarves.classList.remove("hidden");
    renderScarves();
    ovStats.innerHTML =
      `<div class="ob-stat"><span>Score</span><strong>${score}</strong></div>` +
      `<div class="ob-stat"><span>Caught</span><strong>${catches}</strong></div>` +
      `<div class="ob-stat"><span>Hoops</span><strong>${hoopsHit}</strong></div>`;
    ovPostcard.textContent = `${card}\n${url}`;
    ovPostcard.classList.remove("hidden");
    ovShareBtn.classList.remove("hidden");
    ovRestBtn.classList.remove("hidden");
    ovNudge.classList.toggle("hidden", recentCount20m() < 2);
    ovPrimaryBtn.textContent = "↻ New Flight";
    ovFeedback.textContent = "";
    overlay.classList.remove("hidden");
    syncUi();
  }

  function step(rawDt) {
    const dt = Math.min(0.033, rawDt);
    simT += dt;
    if (phase === "title" || phase === "rest") {
      owlY = 290 + Math.sin(simT * 1.4) * (save.calm ? 8 : 22);
      return;
    }
    if (phase !== "play") return;
    if (hitStop > 0) { hitStop = Math.max(0, hitStop - dt); return; }
    if (shakeT > 0) shakeT = Math.max(0, shakeT - dt);
    if (scarfFlipT > 0) scarfFlipT = Math.max(0, scarfFlipT - dt);
    if (cometBoost > 0) cometBoost = Math.max(0, cometBoost - dt);
    if (bonkDemoT > 0) bonkDemoT = Math.max(0, bonkDemoT - dt);
    blinkT -= dt; if (blinkT < -0.14) blinkT = 2.4 + rng() * 2.5;

    // Keyboard steering
    const dir = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    if (dir !== 0) { owlTargetY += dir * 340 * dt; idleTimer = 0; }
    owlTargetY = Math.max(95, Math.min(505, owlTargetY));
    const dy = owlTargetY - owlY;
    owlVy = dy * 8.5;
    owlY += owlVy * dt;
    owlBank = Math.max(-0.34, Math.min(0.34, owlVy * 0.0012));

    // Snatch buffer
    if (snatchBuffer > 0) {
      snatchBuffer = Math.max(0, snatchBuffer - dt);
      consumeSnatch();
      snatchBuffer = 0;
    }

    // Rule-flip telegraph countdown
    if (flipTelegraph > 0) {
      flipTelegraph = Math.max(0, flipTelegraph - dt);
      if (flipTelegraph === 0 && pendingRule) {
        rule = pendingRule; pendingRule = null; switchRtWindow = 3;
        wave2Flipped = true;
      }
    }

    // Mid-wave breather glide between waves
    if (breatherT > 0) { breatherT = Math.max(0, breatherT - dt); }
    else {
      // Anti-AFK gentle wind slowdown (never kills player!)
      idleTimer += dt;
      const engaged = catches >= 3 || hoopsHit >= 3 || idleTimer < 16;
      const stepTime = engaged ? dt : dt * 0.15;
      waveElapsed += stepTime;
      totalTime += stepTime;
      // Guarantee Wave-2 Weathervane flip even at Pace 0.68 / Calm Mode!
      if (waveIdx === 1 && !wave2Flipped && flipTelegraph === 0 && waveElapsed >= 6) {
        scheduleRuleFlip(pickNextRule(Math.max(2, tier), true), false);
      }
      if (waveElapsed >= WAVE_DUR[waveIdx]) {
        if (waveIdx < WAVE_DUR.length - 1) {
          waveIdx += 1; waveElapsed = 0; breatherT = 2.8;
          popups.push({ x: W / 2, y: 150, text: waveIdx === 4 ? "COMET FINALE!" : `WAVE ${waveIdx + 1}/5`, color: "#fff8cf", life: 2.2 });
          tone(659.25, 0.22, "sine", 0.07, 880);
        } else if (catches >= 3 || hoopsHit >= 3) {
          finishChapter(); return;
        }
      }
    }

    const scroll = (172 * pace) + (cometBoost > 0 ? 55 : 0);
    const b = beamSpan();

    // Spawners
    spawnTimer -= dt;
    if (spawnTimer <= 0 && breatherT <= 0.4) {
      spawnLantern();
      spawnTimer = Math.max(1.32, Math.min(2.9, 2.25 / Math.pow(pace, 0.68)));
    }
    hoopTimer -= dt;
    if (hoopTimer <= 0 && breatherT <= 0.4) {
      const nearest = lanterns.find((l) => !l.resolved && l.x > OWL_X + 200);
      spawnHoop(nearest ? nearest.baseY : owlY);
      hoopTimer = 4.6 / Math.max(0.75, pace);
    }

    // Update lanterns
    for (let i = lanterns.length - 1; i >= 0; i--) {
      const lt = lanterns[i];
      lt.x -= scroll * dt;
      lt.y = lt.baseY + Math.sin(simT * 2.2 + lt.ph) * (save.calm ? 5 : 14);
      if (!lt.resolved && lt.enteredBeamAt === null && lt.x <= b.x1 && lt.x >= b.x0 && Math.abs(lt.y - owlY) <= b.halfY + 24) {
        lt.enteredBeamAt = Date.now();
      }
      if (!lt.resolved && lt.x < b.x0 - 38) {
        lt.resolved = true;
        if (!lt.grace) {
          if (isMatch(lt)) {
            missCount += 1; blockGo += 1; streak = 0;
            if (window.GamePadTelemetry) window.GamePadTelemetry.inc("goTotal");
            evaluateBlock();
          } else {
            blockNoGo += 1;
            if (window.GamePadTelemetry) {
              window.GamePadTelemetry.inc("noGoCorrectReject");
              window.GamePadTelemetry.inc("noGoTotal");
            }
            popups.push({ x: OWL_X + 60, y: owlY - 46, text: "✨", color: "#fde68a", life: 0.45 });
            evaluateBlock();
          }
        }
      }
      if (lt.x < -70) lanterns.splice(i, 1);
    }

    // Update hoops
    for (let i = hoops.length - 1; i >= 0; i--) {
      const hp = hoops[i];
      hp.x -= scroll * dt;
      if (!hp.hit && hp.x <= OWL_X + 20 && hp.x >= OWL_X - 24 && Math.abs(hp.y - owlY) <= hp.r + 12) {
        hp.hit = true; hoopsHit += 1; idleTimer = 0; cometBoost = 1.4; score += 40;
        if (window.GamePadTelemetry) window.GamePadTelemetry.inc("hoopsCleared");
        burst(OWL_X, owlY, ["#fff3be", "#ffd166"], 8);
        tone(784, 0.14, "sine", 0.06, 1046);
      }
      if (hp.x < -90) hoops.splice(i, 1);
    }

    // Fireflies (ambient distractors in tier >= 2)
    fireflies.forEach((f) => {
      f.x -= f.spd * dt; if (f.x < -12) { f.x = W + 12; f.y = 60 + rng() * (H - 160); }
    });
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].y -= 28 * dt; popups[i].life -= dt;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }
    for (let i = lassos.length - 1; i >= 0; i--) {
      lassos[i].life -= dt; if (lassos[i].life <= 0) lassos.splice(i, 1);
    }
  }

  function drawShapeIcon(cx, cy, r, shape, color) {
    ctx.fillStyle = color; ctx.beginPath();
    if (shape === 0) {
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 === 0 ? r : r * 0.48;
        if (i === 0) ctx.moveTo(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
        else ctx.lineTo(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
      }
      ctx.closePath(); ctx.fill();
    } else if (shape === 1) {
      ctx.arc(cx, cy, r * 0.88, 0.35, Math.PI * 1.75);
      ctx.quadraticCurveTo(cx + r * 0.15, cy - r * 0.15, cx + Math.cos(0.35) * r * 0.88, cy + Math.sin(0.35) * r * 0.88);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.moveTo(cx, cy - r * 0.85);
      ctx.quadraticCurveTo(cx + r * 0.8, cy - r * 0.65, cx + r * 0.82, cy + r * 0.42);
      ctx.lineTo(cx - r * 0.82, cy + r * 0.42);
      ctx.quadraticCurveTo(cx - r * 0.8, cy - r * 0.65, cx, cy - r * 0.85);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy + r * 0.56, r * 0.25, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawLantern(lt, pal, x, y, r, previewOnly) {
    const col = pal.lBase[lt.pattern], edge = pal.lEdge[lt.pattern];
    ctx.save(); ctx.translate(x, y);
    if (!previewOnly) {
      ctx.strokeStyle = "rgba(255,246,204,0.45)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -r - 22); ctx.lineTo(0, -r); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    // Colorblind-safe dual-coded pattern clipped inside disc
    ctx.save(); ctx.clip();
    if (lt.pattern === 1) {
      ctx.strokeStyle = "rgba(255,255,255,0.68)"; ctx.lineWidth = 4;
      for (let d = -r * 2; d <= r * 2; d += 12) { ctx.beginPath(); ctx.moveTo(d - 16, -r); ctx.lineTo(d + 16, r); ctx.stroke(); }
    } else if (lt.pattern === 2) {
      ctx.fillStyle = "rgba(255,252,235,0.72)";
      [[-14, -10], [13, -11], [-12, 12], [14, 11], [0, -16]].forEach(([dx, dy]) => {
        ctx.beginPath(); ctx.arc(dx, dy, 4, 0, Math.PI * 2); ctx.fill();
      });
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.lineWidth = 3.5; ctx.strokeStyle = edge; ctx.stroke();
    drawShapeIcon(0, 0, r * 0.54, lt.shape, "#fffbeb");
    if (!previewOnly && lt.soot && !isMatch(lt)) {
      ctx.fillStyle = edge;
      ctx.beginPath(); ctx.arc(-7, -r * 0.62, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(7, -r * 0.62, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function render() {
    const pal = save.calm ? PAL.calm : PAL.std;
    ctx.save();
    if (shakeT > 0 && !save.calm) ctx.translate((rng() - 0.5) * 6, (rng() - 0.5) * 6);

    // Sky gradient
    const sg = ctx.createLinearGradient(0, 0, 0, H);
    sg.addColorStop(0, pal.sky[0]); sg.addColorStop(0.55, pal.sky[1]); sg.addColorStop(1, pal.sky[2]);
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);

    // True crescent moon cutout (no sky-color mismatch!)
    ctx.save(); ctx.translate(822, 90); ctx.rotate(-0.35);
    ctx.fillStyle = "rgba(255,248,214,0.9)";
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0.55, Math.PI * 2 - 0.55, false);
    ctx.quadraticCurveTo(-8, 0, Math.cos(0.55) * 32, Math.sin(0.55) * 32);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // Parallax paper hills
    ctx.fillStyle = pal.hill1; ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 48) ctx.lineTo(x, 470 + Math.sin((x + simT * 26) * 0.008) * 26);
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = pal.hill2; ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 48) ctx.lineTo(x, 520 + Math.cos((x + simT * 48) * 0.011) * 18);
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

    // Ambient clouds
    ctx.fillStyle = pal.cloud;
    for (let i = 0; i < 4; i++) {
      const cx = ((W + 180) - ((simT * (22 + i * 7) + i * 280) % (W + 300)));
      const cy = 175 + i * 72;
      ctx.beginPath(); ctx.ellipse(cx, cy, 62, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 30, cy - 8, 34, 15, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Fireflies (Tier >= 2 selective attention crowding)
    if (tier >= 2) {
      fireflies.forEach((f) => {
        ctx.fillStyle = pal.firefly;
        ctx.beginPath(); ctx.arc(f.x, f.y + (save.calm ? 0 : Math.sin(simT * 3 + f.ph) * 6), f.r, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Owl headlamp cone (auto-ahead!)
    const b = beamSpan();
    const bg = ctx.createLinearGradient(OWL_X + 30, owlY, b.x1 + 110, owlY);
    bg.addColorStop(0, pal.beam0); bg.addColorStop(1, pal.beam1);
    ctx.fillStyle = bg; ctx.beginPath();
    ctx.moveTo(OWL_X + 34, owlY - 14);
    ctx.lineTo(b.x1 + 110, owlY - b.halfY - 26);
    ctx.lineTo(b.x1 + 110, owlY + b.halfY + 26);
    ctx.lineTo(OWL_X + 34, owlY + 12);
    ctx.closePath(); ctx.fill();

    // Breeze Hoops
    hoops.forEach((hp) => {
      if (hp.hit) return;
      ctx.strokeStyle = "rgba(255,246,196,0.9)"; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(hp.x, hp.y, 18, hp.r, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = pal.lBase[0]; ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.ellipse(hp.x, hp.y, 18, hp.r, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    });

    // Lassos
    lassos.forEach((ls) => {
      ctx.strokeStyle = ls.ok ? "#fff6cc" : "#f5d0fe"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(ls.x1, ls.y1); ctx.lineTo(ls.x2, ls.y2); ctx.stroke();
    });

    // Lanterns
    lanterns.forEach((lt) => {
      if (lt.resolved) return;
      const inBeam = lt.x >= b.x0 - 16 && lt.x <= b.x1 + 18 && Math.abs(lt.y - owlY) <= b.halfY + 18;
      if (inBeam && isMatch(lt) && tier === 1 && catches < 3) {
        ctx.strokeStyle = "rgba(255,248,180,0.85)"; ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(lt.x, lt.y, 35, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      }
      drawLantern(lt, pal, lt.x, lt.y, 26, false);
    });

    // Fenn the owl
    const sc = activeScarf();
    ctx.save(); ctx.translate(OWL_X, owlY); ctx.rotate(owlBank);
    const wave = save.calm ? 4 : Math.sin(simT * 9) * 9;
    ctx.fillStyle = sc.color; ctx.beginPath();
    ctx.moveTo(-20, 4); ctx.quadraticCurveTo(-56, -8 + wave, -88, 12 + wave); ctx.lineTo(-76, 22 + wave); ctx.quadraticCurveTo(-48, 14, -18, 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#a8643a"; ctx.beginPath();
    ctx.ellipse(-6, -12 + Math.sin(simT * 7) * 5, 28, 12, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f7ead6"; ctx.strokeStyle = "#5b341b"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(0, 6, 36, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(20, -6, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Ear tufts
    ctx.fillStyle = "#c98249";
    ctx.beginPath(); ctx.moveTo(6, -22); ctx.lineTo(13, -35); ctx.lineTo(19, -23); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(26, -22); ctx.lineTo(35, -34); ctx.lineTo(37, -19); ctx.closePath(); ctx.fill();
    // Goggles + blinking eyes
    ctx.fillStyle = "#5c3a21"; ctx.fillRect(6, -14, 30, 13);
    ctx.fillStyle = "#fff6cc"; ctx.strokeStyle = "#d97706"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(16, -7, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(30, -7, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (blinkT > 0) {
      ctx.fillStyle = "#1e293b";
      ctx.beginPath(); ctx.arc(18, -7, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(32, -7, 3, 0, Math.PI * 2); ctx.fill();
    }
    if (scarfFlipT > 0) {
      ctx.fillStyle = sc.color; ctx.fillRect(0, -18, 42, 16);
    }
    // Beak & headlamp
    ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.moveTo(36, -4); ctx.lineTo(48, 0); ctx.lineTo(36, 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(32, -16, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(33, -17, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Particles & popups
    particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    popups.forEach((pp) => {
      ctx.globalAlpha = Math.min(1, pp.life * 2);
      ctx.font = "900 22px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.strokeStyle = "rgba(30,36,68,0.85)"; ctx.lineWidth = 5; ctx.strokeText(pp.text, pp.x, pp.y);
      ctx.fillStyle = pp.color; ctx.fillText(pp.text, pp.x, pp.y);
    });
    ctx.globalAlpha = 1;

    // Top-center zero-text HUD (leaves top-right clear for .gpg-chip!)
    if (phase === "play" || phase === "pause") {
      // 5-node Dusk Sky Progress Arc
      const prog = Math.min(1, (waveIdx + waveElapsed / WAVE_DUR[waveIdx]) / 5);
      ctx.strokeStyle = "rgba(255,248,220,0.38)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(290, 28); ctx.lineTo(570, 28); ctx.stroke();
      ctx.strokeStyle = "#ffd166"; ctx.beginPath(); ctx.moveTo(290, 28); ctx.lineTo(290 + prog * 280, 28); ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const nx = 290 + i * 70;
        ctx.fillStyle = i <= waveIdx ? "#ffd166" : "rgba(255,255,255,0.45)";
        ctx.beginPath(); ctx.arc(nx, 28, i === 4 ? 7 : 5, 0, Math.PI * 2); ctx.fill();
      }
      // Wooden Target Rule Emblem Badge (zero text!)
      const shownRule = (flipTelegraph > 0 && pendingRule) ? pendingRule : rule;
      ctx.fillStyle = flipTelegraph > 0 ? "#fde68a" : "#fff8e7";
      ctx.strokeStyle = "#7c4a0d"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(384, 48, 92, 56, 16) : ctx.rect(384, 48, 92, 56);
      ctx.fill(); ctx.stroke();
      if (shownRule.kind === "shape" || shownRule.kind === "exclude") {
        drawShapeIcon(430, 76, 18, shownRule.shape, "#2c3560");
        if (shownRule.kind === "exclude") {
          ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(430, 76, 22, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(414, 92); ctx.lineTo(446, 60); ctx.stroke();
        }
      } else if (shownRule.kind === "pattern") {
        drawLantern({ shape: 0, pattern: shownRule.pattern, soot: false }, pal, 430, 76, 20, true);
        ctx.fillStyle = pal.lBase[shownRule.pattern]; ctx.beginPath(); ctx.arc(430, 76, 10, 0, Math.PI * 2); ctx.fill();
      } else {
        drawLantern({ shape: shownRule.shape, pattern: shownRule.pattern, soot: false }, pal, 430, 76, 21, true);
      }
      // Catch count badge (top-left, clear of .gpg-chip!)
      ctx.fillStyle = "rgba(24,30,56,0.72)"; ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(16, 14, 152, 34, 10) : ctx.rect(16, 14, 152, 34); ctx.fill();
      ctx.fillStyle = "#fff8e7"; ctx.font = "800 16px system-ui, sans-serif"; ctx.textAlign = "left";
      ctx.fillText(`✉ ${catches}  ·  ${score}`, 28, 37);
      if (bonkDemoT > 0) {
        ctx.fillStyle = "#fee2e2"; ctx.font = "900 14px system-ui, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("⊘ ≠", 430, 124);
      }
    }
    ctx.restore();
  }

  function pointerToY(e) {
    const r = canvas.getBoundingClientRect();
    const scale = Math.min(r.width / W, r.height / H);
    const oy = r.top + (r.height - H * scale) / 2;
    return (e.clientY - oy) / scale;
  }

  let downAt = 0, downX = 0, downY = 0;
  canvas.addEventListener("pointermove", (e) => {
    if (phase !== "play") return;
    if (e.pointerType === "touch") {
      if (!touchOffsetActive) return;
      owlTargetY = pointerToY(e) - 52; // ≥50px touch offset above thumb!
    } else {
      owlTargetY = pointerToY(e); // Smooth hover glide on desktop (zero hold required!)
    }
    idleTimer = 0;
  });
  canvas.addEventListener("pointerdown", (e) => {
    ensureAudio();
    downAt = Date.now(); downX = e.clientX; downY = e.clientY;
    if (e.pointerType === "touch") { touchOffsetActive = true; owlTargetY = pointerToY(e) - 52; }
    else if (phase === "play") triggerSnatch();
  });
  canvas.addEventListener("pointerup", (e) => {
    if (e.pointerType === "touch") {
      touchOffsetActive = false;
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist <= 18 && Date.now() - downAt <= 220) triggerSnatch();
    }
  });
  bellBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); bellBtn.classList.add("is-down"); triggerSnatch(); });
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => bellBtn.addEventListener(ev, () => bellBtn.classList.remove("is-down")));

  modeFlightBtn.addEventListener("click", () => startFlight("flight", undefined, false));
  modeDailyBtn.addEventListener("click", () => startFlight("daily", todaySeed(), false));
  calmBtn.addEventListener("click", () => {
    save.calm = !save.calm; persist();
    if (save.calm) pace = Math.min(1.00, pace);
    if (window.GamePadTelemetry) window.GamePadTelemetry.setCalmMode(save.calm);
    syncUi();
  });
  soundBtn.addEventListener("click", () => { save.muted = !save.muted; persist(); syncUi(); });
  pauseBtn.addEventListener("click", () => {
    if (phase === "play") phase = "pause";
    else if (phase === "pause") phase = "play";
    syncUi();
  });
  resetBtn.addEventListener("click", () => startFlight(mode, mode === "daily" ? seed : undefined, true));
  ovPrimaryBtn.addEventListener("click", () => startFlight(mode, mode === "daily" ? seed : undefined, true));
  ovRestBtn.addEventListener("click", () => {
    phase = "rest";
    ovBadge.textContent = "COZY REST"; ovTitle.textContent = "Sweet Dreams, Fenn";
    ovShareBtn.classList.add("hidden"); ovRestBtn.classList.add("hidden"); ovPostcard.classList.add("hidden");
    ovPrimaryBtn.textContent = "↻ Fly Later";
    syncUi();
  });
  ovShareBtn.addEventListener("click", async () => {
    const text = ovPostcard.textContent;
    try { await navigator.clipboard.writeText(text); ovFeedback.textContent = "Copied postcard + #ob= link!"; }
    catch (_e) { ovFeedback.textContent = "Select & copy postcard above!"; }
  });

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
    if (k === "arrowup" || k === "w") keys.up = true;
    else if (k === "arrowdown" || k === "s") keys.down = true;
    else if ((k === " " || k === "enter" || k === "j") && !e.repeat) triggerSnatch();
    else if (k === "c" && !e.repeat) calmBtn.click();
    else if (k === "m" && !e.repeat) soundBtn.click();
    else if ((k === "p" || k === "escape") && !e.repeat) pauseBtn.click();
    else if (k === "r" && !e.repeat) resetBtn.click();
  });
  window.addEventListener("keyup", (e) => {
    const k = e.key.toLowerCase();
    if (k === "arrowup" || k === "w") keys.up = false;
    else if (k === "arrowdown" || k === "s") keys.down = false;
  });

  let lastAt = 0;
  function frame(now) {
    if (!lastAt) lastAt = now;
    const dt = (now - lastAt) / 1000; lastAt = now;
    step(dt); render();
    window.requestAnimationFrame(frame);
  }

  if (window.GamePadGoals) window.GamePadGoals.mount("owlbeam");
  const boot = parseHash(window.location.hash);
  if (boot) startFlight("daily", boot, false);
  else startFlight("flight", undefined, false);
  window.requestAnimationFrame(frame);
})();
