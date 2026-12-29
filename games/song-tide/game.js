(function () {
  "use strict";

  const SAVE_KEY = "gamepad_song_tide_v1";
  const LOGICAL_W = 800;
  const LOGICAL_H = 500;
  const WHALE_X = 165;
  const LANE_COUNT = 8;
  const TOP_Y = 112;
  const LANE_STEP = 40; // lane 7 = 112 (C5), lane 0 = 392 (C4)

  const SCALE_MAJOR = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];
  const SCALE_MINOR = [261.63, 293.66, 311.13, 349.23, 392.00, 415.30, 466.16, 523.25];
  const NOTE_NAMES_MAJ = ["C", "D", "E", "F", "G", "A", "B", "C'"];
  const NOTE_NAMES_MIN = ["C", "D", "E♭", "F", "G", "A♭", "B♭", "C'"];

  const BADGES = [
    { id: "piano", stageIdx: 0, title: "piano (p)", desc: "Whisper softly past sleeping octopuses!" },
    { id: "forte", stageIdx: 1, title: "forte (f)", desc: "Sing loudly to crack bubble-rock gates!" },
    { id: "staccato", stageIdx: 2, title: "staccato (•)", desc: "Bounce short, playful notes on clam chimes!" },
    { id: "legato", stageIdx: 3, title: "legato (⌒)", desc: "Hold smooth, connected notes in tunnels!" },
    { id: "contour", stageIdx: 5, title: "Pitch Contour", desc: "Glide higher & lower with a melody shape!" },
    { id: "intervals", stageIdx: 7, title: "Steps & Leaps", desc: "Follow rising and jumping jellyfish songs!" },
    { id: "mood", stageIdx: 8, title: "Major vs. Minor", desc: "Flip a song between Sunny & Spooky!" },
    { id: "maestro", stageIdx: 12, title: "Song Tide Maestro", desc: "Mastered the Reef Encore Finale!" }
  ];

  // Compact declarative builders for all 13 stages (3 Chapters + Encore)
  function oOct(x, lane) { return { type: "octopus", x, lane, done: false, woke: false }; }
  function oRock(x) { return { type: "rock", x, lane: 3.5, done: false, broken: false }; }
  function oClam(x, lane) { return { type: "clam", x, lane, done: false }; }
  function oTun(x, lane, len) { return { type: "tunnel", x, lane, len, progress: 0, done: false }; }
  function oRing(x, lane) { return { type: "ring", x, lane, done: false }; }
  function oMood(x, mood) { return { type: "mood", x, lane: 3.5, mood, done: false }; }
  function oCrit(x, lane, mood) { return { type: "critter", x, lane, mood, done: false }; }

  const STAGES = [
    // Chapter 1: Quiet Caves (Dynamics & Articulation)
    { ch: 1, chName: "Quiet Caves", name: "1. Sleepy Octopus", speed: 128, mood: "sunny", badge: "piano",
      tip: "Hold Whisper (p) or drift gently past sleepy octopuses!",
      items: [oOct(560, 4), oOct(880, 2), oOct(1210, 5), oOct(1540, 3), oOct(1860, 4)] },
    { ch: 1, chName: "Quiet Caves", name: "2. Crack the Coral", speed: 132, mood: "sunny", badge: "forte",
      tip: "Hold Sing Loud (f) to crack shimmering bubble-rock gates!",
      items: [oRock(580), oRock(920), oOct(1240, 3), oRock(1560), oRock(1900)] },
    { ch: 1, chName: "Quiet Caves", name: "3. Clam Hoppers", speed: 136, mood: "sunny", badge: "staccato",
      tip: "Tap quick notes on Clams, then hold smooth inside Bubble Tunnels!",
      items: [oClam(560, 3), oClam(740, 4), oClam(920, 3), oTun(1160, 4, 260), oClam(1620, 5), oTun(1860, 3, 240)] },
    { ch: 1, chName: "Quiet Caves", name: "4. Echo Cavern", speed: 140, mood: "sunny", badge: "legato",
      tip: "Mix quiet octopuses, loud rocks, quick clams, and smooth tunnels!",
      items: [oOct(560, 4), oRock(880), oClam(1180, 2), oClam(1360, 4), oTun(1580, 5, 250), oOct(2020, 2), oRock(2320)] },

    // Chapter 2: Singing Currents (High vs Low Pitch)
    { ch: 2, chName: "Singing Currents", name: "5. Rising Tide", speed: 138, mood: "sunny",
      tip: "Swim up & down (↑↓ or drag) so Pip glides through matching high & low rings!",
      items: [oRing(540, 0), oRing(740, 1), oRing(940, 2), oRing(1140, 4), oRing(1340, 5), oRing(1540, 7), oRing(1780, 5), oRing(1980, 2)] },
    { ch: 2, chName: "Singing Currents", name: "6. Valley Song", speed: 142, mood: "sunny", badge: "contour",
      tip: "Follow the wave up into the high notes and dip down into the deep ones!",
      items: [oRing(540, 2), oRing(740, 4), oRing(940, 6), oRing(1140, 4), oRing(1340, 1), oRing(1540, 3), oRing(1740, 6), oRing(1940, 7), oRing(2160, 4)] },
    { ch: 2, chName: "Singing Currents", name: "7. Echo Jellyfish", speed: 146, mood: "sunny",
      tip: "Listen for big leaps and smooth steps through the jellyfish chorus!",
      items: [oRing(520, 2), oRing(710, 3), oRing(900, 4), oRing(1120, 7), oRing(1340, 0), oRing(1540, 2), oRing(1740, 4), oRing(1960, 7), oRing(2180, 4)] },
    { ch: 2, chName: "Singing Currents", name: "8. Currents Concert", speed: 148, mood: "sunny", badge: "intervals",
      tip: "Combine High/Low pitch rings with Whisper octopuses and Loud rocks!",
      items: [oRing(540, 1), oRing(740, 4), oOct(1020, 5), oRing(1320, 6), oRock(1620), oRing(1940, 2), oTun(2160, 4, 240), oRing(2560, 7)] },

    // Chapter 3: Mood Lagoon (Sunny Major vs Spooky Minor)
    { ch: 3, chName: "Mood Lagoon", name: "9. Sun & Moon", speed: 140, mood: "sunny", badge: "mood",
      tip: "Hit Sun (☀) for Sunny vibes and Moon (☾) for Spooky vibes—hear one note flip the whole ocean!",
      items: [oCrit(620, 3, "sunny"), oMood(880, "spooky"), oCrit(1180, 4, "spooky"), oRing(1420, 2), oMood(1680, "sunny"), oCrit(1980, 3, "sunny"), oRing(2220, 4)] },
    { ch: 3, chName: "Mood Lagoon", name: "10. Grumpy Crab's Song", speed: 146, mood: "spooky",
      tip: "Switch between Moon & Sun pearls in time to cheer up matching reef friends!",
      items: [oCrit(580, 2, "spooky"), oRing(820, 2), oMood(1060, "sunny"), oCrit(1360, 5, "sunny"), oMood(1620, "spooky"), oCrit(1920, 3, "spooky"), oRock(2220)] },
    { ch: 3, chName: "Mood Lagoon", name: "11. Harmony Reef", speed: 150, mood: "sunny",
      tip: "Weave melodies while flipping Sunny & Spooky reef moods!",
      items: [oRing(540, 2), oRing(720, 4), oMood(940, "spooky"), oRing(1200, 2), oCrit(1420, 5, "spooky"), oOct(1680, 3), oMood(1940, "sunny"), oRing(2200, 7), oCrit(2440, 4, "sunny")] },
    { ch: 3, chName: "Mood Lagoon", name: "12. Lagoon Festival", speed: 154, mood: "sunny",
      tip: "Celebrate with every critter across the shimmering lagoon!",
      items: [oClam(540, 2), oClam(700, 4), oMood(920, "spooky"), oTun(1160, 4, 240), oCrit(1560, 2, "spooky"), oRock(1840), oMood(2120, "sunny"), oCrit(2420, 5, "sunny"), oRing(2640, 7)] },

    // Encore Finale
    { ch: 4, chName: "Reef Encore", name: "13. Tide Maestro Encore", speed: 158, mood: "sunny", badge: "maestro",
      tip: "The grand underwater encore: Whisper, Sing Loud, Pitch Rings & Mood Pearls!",
      items: [
        oRing(540, 0), oRing(720, 2), oRing(900, 4), oOct(1180, 5), oRock(1480),
        oMood(1760, "spooky"), oRing(2020, 2), oCrit(2260, 4, "spooky"), oClam(2500, 2), oClam(2680, 5),
        oMood(2940, "sunny"), oTun(3180, 4, 280), oRock(3620), oCrit(3920, 6, "sunny"), oRing(4140, 7)
      ] }
  ];

  // DOM Elements
  const canvas = document.getElementById("tide-canvas");
  const ctx = canvas.getContext("2d");
  const chapterPill = document.getElementById("chapter-pill");
  const stageNameHud = document.getElementById("stage-name-hud");
  const moodHud = document.getElementById("mood-hud");
  const scoreHud = document.getElementById("score-hud");
  const progHud = document.getElementById("prog-hud");
  const badgeCountEl = document.getElementById("badge-count");

  const mapBtn = document.getElementById("map-btn");
  const badgesBtn = document.getElementById("badges-btn");
  const staffBtn = document.getElementById("staff-btn");
  const soundBtn = document.getElementById("sound-btn");
  const retryBtn = document.getElementById("retry-btn");
  const softBtn = document.getElementById("soft-btn");
  const loudBtn = document.getElementById("loud-btn");

  const overlay = document.getElementById("overlay");
  const overlayBadge = document.getElementById("overlay-badge");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayStars = document.getElementById("overlay-stars");
  const overlaySub = document.getElementById("overlay-sub");
  const overlayUnlock = document.getElementById("overlay-unlock");
  const overlayMapBtn = document.getElementById("overlay-map-btn");
  const overlayPlayBtn = document.getElementById("overlay-play-btn");

  const mapModal = document.getElementById("map-modal");
  const closeMapBtn = document.getElementById("close-map-btn");
  const mapContent = document.getElementById("map-content");
  const badgesModal = document.getElementById("badges-modal");
  const closeBadgesBtn = document.getElementById("close-badges-btn");
  const badgesGrid = document.getElementById("badges-grid");

  // Save data
  let saveData = loadSave();

  function defaultSave() {
    return { stageStars: {}, badges: [], showStaff: false, muted: false };
  }

  function loadSave() {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      return Object.assign(defaultSave(), JSON.parse(raw));
    } catch (_err) {
      return defaultSave();
    }
  }

  function persistSave() {
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch (_err) {
      // Ignore storage errors
    }
  }

  // Smooth Zero-Click Web Audio Synthesizer (zero MP3s)
  let audioCtx = null;
  let whaleOsc = null;
  let whaleSub = null;
  let whaleGain = null;
  let whaleFilter = null;

  function ensureAudio() {
    if (saveData.muted) return null;
    try {
      if (!audioCtx) {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return null;
        audioCtx = new Ctor();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      if (!whaleOsc) {
        whaleOsc = audioCtx.createOscillator();
        whaleSub = audioCtx.createOscillator();
        whaleFilter = audioCtx.createBiquadFilter();
        whaleGain = audioCtx.createGain();
        whaleOsc.type = "sine";
        whaleSub.type = "triangle";
        whaleFilter.type = "lowpass";
        whaleFilter.frequency.setValueAtTime(1400, audioCtx.currentTime);
        whaleGain.gain.setValueAtTime(0, audioCtx.currentTime);
        whaleOsc.connect(whaleFilter);
        whaleSub.connect(whaleFilter);
        whaleFilter.connect(whaleGain);
        whaleGain.connect(audioCtx.destination);
        whaleOsc.start();
        whaleSub.start();
      }
      return audioCtx;
    } catch (_err) {
      return null;
    }
  }

  function updateWhaleVoice(freq, voiceMode) {
    if (!audioCtx || !whaleGain || !whaleOsc) return;
    const now = audioCtx.currentTime;
    if (saveData.muted || state !== "playing") {
      whaleGain.gain.setTargetAtTime(0, now, 0.04);
      return;
    }
    whaleOsc.frequency.setTargetAtTime(freq, now, 0.04);
    whaleSub.frequency.setTargetAtTime(freq * 2, now, 0.04);
    if (voiceMode === "loud") {
      whaleFilter.frequency.setTargetAtTime(1900, now, 0.05);
      whaleGain.gain.setTargetAtTime(0.18, now, 0.035);
    } else if (voiceMode === "soft") {
      whaleFilter.frequency.setTargetAtTime(700, now, 0.05);
      whaleGain.gain.setTargetAtTime(0.06, now, 0.04);
    } else {
      whaleGain.gain.setTargetAtTime(0, now, 0.05);
    }
  }

  function playNote(freq, dur, type, vol) {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(vol || 0.1, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g); g.connect(ac.destination);
      osc.start(now); osc.stop(now + dur + 0.02);
    } catch (_err) { /* ignore */ }
  }

  function playMoodArpeggio(mood) {
    const notes = mood === "sunny" ? [261.63, 329.63, 392.00] : [261.63, 311.13, 392.00];
    notes.forEach((f, idx) => window.setTimeout(() => playNote(f, 0.24, "triangle", 0.11), idx * 75));
  }

  function playStageFanfare() {
    [392.0, 493.88, 587.33, 783.99].forEach((f, idx) => window.setTimeout(() => playNote(f, 0.28, "triangle", 0.11), idx * 80));
  }

  function yForLane(lane) {
    return TOP_Y + (LANE_COUNT - 1 - lane) * LANE_STEP;
  }

  function laneForY(y) {
    return clamp(Math.round(LANE_COUNT - 1 - (y - TOP_Y) / LANE_STEP), 0, LANE_COUNT - 1);
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  // Runtime state
  let stageIdx = 0;
  let state = "intro"; // "intro" | "playing" | "complete"
  let items = [];
  let stageLen = 2200;
  let scrollX = 0;
  let whaleY = yForLane(3);
  let targetY = whaleY;
  let currentMood = "sunny";
  let score = 0;
  let hits = 0;
  let totalGoals = 1;
  let simTime = 0;
  let bubbles = Array.from({ length: 24 }, () => ({
    x: Math.random() * LOGICAL_W, y: Math.random() * LOGICAL_H, r: 2 + Math.random() * 5, spd: 18 + Math.random() * 32
  }));
  let popups = [];
  let sparkles = [];

  // Input flags
  const keys = { up: false, down: false, soft: false, loud: false };
  let btnSoft = false;
  let btnLoud = false;
  let dragActive = false;

  function currentVoice() {
    if (keys.loud || btnLoud) return "loud";
    if (keys.soft || btnSoft) return "soft";
    return "drift";
  }

  function loadStage(idx, autoStart) {
    stageIdx = clamp(idx, 0, STAGES.length - 1);
    const st = STAGES[stageIdx];
    items = st.items.map((it) => ({ ...it, done: false, woke: false, broken: false, progress: 0 }));
    const maxX = items.reduce((m, it) => Math.max(m, it.x + (it.len || 0)), 1400);
    stageLen = maxX + 320;
    scrollX = 0;
    whaleY = yForLane(3);
    targetY = whaleY;
    currentMood = st.mood;
    score = 0;
    hits = 0;
    totalGoals = items.filter((it) => it.type !== "mood").length || 1;
    popups = [];
    sparkles = [];
    state = autoStart ? "playing" : "intro";

    chapterPill.textContent = st.ch === 4 ? "ENCORE FINALE" : `CH ${st.ch} • ${st.chName}`;
    stageNameHud.textContent = st.name;
    updateHud();

    if (autoStart) {
      overlay.classList.add("hidden");
      mapModal.classList.add("hidden");
      badgesModal.classList.add("hidden");
      ensureAudio();
    } else {
      overlayBadge.textContent = st.ch === 4 ? "ENCORE FINALE" : `CH ${st.ch} • STAGE ${stageIdx + 1}`;
      overlayTitle.textContent = st.name;
      overlayStars.classList.add("hidden");
      overlayUnlock.classList.add("hidden");
      overlaySub.textContent = st.tip;
      overlayPlayBtn.textContent = "Start Swimming";
      overlay.classList.remove("hidden");
    }
  }

  function updateHud() {
    const pct = clamp(Math.round((scrollX / Math.max(1, stageLen - WHALE_X)) * 100), 0, 100);
    scoreHud.textContent = `★ ${score}`;
    progHud.textContent = `${pct}%`;
    moodHud.textContent = currentMood === "sunny" ? "☀ Sunny" : "☾ Spooky";
    moodHud.className = "hud-chip " + (currentMood === "sunny" ? "mood-sun" : "mood-moon");
    badgeCountEl.textContent = `${saveData.badges.length}/${BADGES.length}`;
    staffBtn.textContent = saveData.showStaff ? "Staff: On" : "Staff: Off";
    staffBtn.setAttribute("aria-pressed", String(saveData.showStaff));
    soundBtn.textContent = saveData.muted ? "Sound: Off" : "Sound: On";
    soundBtn.setAttribute("aria-pressed", String(!saveData.muted));
    softBtn.classList.toggle("active", currentVoice() === "soft");
    loudBtn.classList.toggle("active", currentVoice() === "loud");
  }

  function burst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 140;
      sparkles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 0.55, maxLife: 0.55, color });
    }
  }

  function popup(x, y, text, color) {
    popups.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  }

  function finishStage() {
    state = "complete";
    updateWhaleVoice(261.63, "drift");
    const acc = hits / Math.max(1, totalGoals);
    const stars = acc >= 0.78 ? 3 : acc >= 0.48 ? 2 : 1;
    const prev = saveData.stageStars[String(stageIdx)] || 0;
    if (stars > prev) saveData.stageStars[String(stageIdx)] = stars;

    const st = STAGES[stageIdx];
    let unlockedBadge = null;
    if (st.badge && !saveData.badges.includes(st.badge)) {
      saveData.badges.push(st.badge);
      unlockedBadge = BADGES.find((b) => b.id === st.badge);
    }
    persistSave();
    playStageFanfare();
    updateHud();

    overlayBadge.textContent = "STAGE COMPLETE!";
    overlayTitle.textContent = st.name;
    overlayStars.classList.remove("hidden");
    overlayStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    overlaySub.textContent = `Score: ${score}  •  Harmony Hits: ${hits}/${totalGoals}`;
    if (unlockedBadge) {
      overlayUnlock.classList.remove("hidden");
      overlayUnlock.textContent = `Badge Unlocked: ${unlockedBadge.title} — ${unlockedBadge.desc}`;
    } else {
      overlayUnlock.classList.add("hidden");
    }
    overlayPlayBtn.textContent = stageIdx + 1 < STAGES.length ? "Next Stage" : "Play Again";
    overlay.classList.remove("hidden");
  }

  function step(dt) {
    simTime += dt;
    bubbles.forEach((b) => {
      b.y -= b.spd * dt;
      if (b.y < -10) { b.y = LOGICAL_H + 10; b.x = Math.random() * LOGICAL_W; }
    });

    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.life -= dt;
      if (s.life <= 0) { sparkles.splice(i, 1); continue; }
      s.x += s.vx * dt; s.y += s.vy * dt;
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.life -= dt;
      p.y -= 32 * dt;
      if (p.life <= 0) popups.splice(i, 1);
    }

    if (state !== "playing") {
      updateWhaleVoice(261.63, "drift");
      return;
    }

    const st = STAGES[stageIdx];
    scrollX += st.speed * dt;

    // Smooth vertical pitch steering
    if (keys.up) targetY -= 320 * dt;
    if (keys.down) targetY += 320 * dt;
    targetY = clamp(targetY, yForLane(7) - 10, yForLane(0) + 10);
    whaleY += (targetY - whaleY) * Math.min(1, dt * 12);

    const lane = laneForY(whaleY);
    const scale = currentMood === "sunny" ? SCALE_MAJOR : SCALE_MINOR;
    const voice = currentVoice();
    updateWhaleVoice(scale[lane], voice);
    updateHud();

    // Check entities
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const sx = it.x - scrollX;
      const sy = yForLane(it.lane);

      if (it.type === "octopus") {
        if (!it.done && Math.abs(sx - WHALE_X) < 58) {
          if (voice === "loud" && !it.woke) {
            it.woke = true;
            it.done = true;
            playNote(165, 0.25, "sawtooth", 0.08);
            popup(sx, sy - 42, "ACH-OO!", "#fb7185");
            burst(sx, sy, "#f472b6", 8);
          } else if (sx < WHALE_X - 42) {
            it.done = true;
            hits += 1;
            score += 100;
            playNote(scale[lane], 0.16, "sine", 0.07);
            popup(WHALE_X, whaleY - 38, "Quiet! (p)", "#34d399");
          }
        }
      } else if (it.type === "rock") {
        if (!it.done && sx <= WHALE_X + 145 && sx >= WHALE_X - 24) {
          if (voice === "loud") {
            it.broken = true;
            it.done = true;
            hits += 1;
            score += 120;
            playNote(scale[Math.min(7, lane + 2)], 0.18, "triangle", 0.11);
            burst(sx, LOGICAL_H * 0.5, "#fbbf24", 18);
            popup(sx, 190, "CRACK! (f)", "#fef08a");
          } else if (sx < WHALE_X + 16) {
            it.done = true;
            playNote(140, 0.15, "sine", 0.08);
            popup(sx, 210, "Bonk!", "#cbd5e1");
          }
        }
      } else if (it.type === "clam") {
        if (!it.done && Math.abs(sx - WHALE_X) < 52 && Math.abs(sy - whaleY) < 62) {
          if (voice !== "drift") {
            it.done = true;
            hits += 1;
            score += 90;
            playNote(scale[it.lane], 0.12, "triangle", 0.11);
            burst(sx, sy, "#fef08a", 10);
            popup(sx, sy - 28, "Hop! (•)", "#fde047");
          }
        }
      } else if (it.type === "tunnel") {
        if (!it.done && WHALE_X >= sx && WHALE_X <= sx + it.len) {
          if (Math.abs(sy - whaleY) < 56 && voice !== "drift") {
            it.progress += dt;
            score += Math.round(60 * dt);
            if (it.progress >= 0.55) {
              it.done = true;
              hits += 1;
              score += 100;
              burst(WHALE_X, whaleY, "#67e8f9", 10);
              popup(WHALE_X, whaleY - 36, "Smooth! (⌒)", "#67e8f9");
            }
          }
        }
      } else if (it.type === "ring") {
        if (!it.done && Math.abs(sx - WHALE_X) < 38 && Math.abs(sy - whaleY) < 46) {
          it.done = true;
          hits += 1;
          score += voice !== "drift" ? 130 : 100;
          playNote(scale[it.lane], 0.28, "triangle", 0.12);
          burst(sx, sy, "#67e8f9", 12);
          const names = currentMood === "sunny" ? NOTE_NAMES_MAJ : NOTE_NAMES_MIN;
          popup(sx, sy - 30, `♪ ${names[it.lane]}!`, "#fef08a");
        }
      } else if (it.type === "mood") {
        if (!it.done && Math.abs(sx - WHALE_X) < 62) {
          it.done = true;
          currentMood = it.mood;
          score += 50;
          playMoodArpeggio(it.mood);
          burst(sx, 250, it.mood === "sunny" ? "#fbbf24" : "#a78bfa", 18);
          popup(sx, 165, it.mood === "sunny" ? "☀ SUNNY!" : "☾ SPOOKY!", it.mood === "sunny" ? "#fef08a" : "#ddd6fe");
        }
      } else if (it.type === "critter") {
        if (!it.done && sx < WHALE_X + 26 && sx > WHALE_X - 40) {
          it.done = true;
          if (currentMood === it.mood) {
            hits += 1;
            score += 140;
            playMoodArpeggio(it.mood);
            burst(sx, sy, it.mood === "sunny" ? "#fbbf24" : "#c4b5fd", 14);
            popup(sx, sy - 34, "YAY! MATCH!", "#34d399");
          } else {
            popup(sx, sy - 34, `Wanted ${it.mood === "sunny" ? "☀" : "☾"}!`, "#fb7185");
          }
        }
      }
    }

    if (scrollX >= stageLen - WHALE_X) {
      finishStage();
    }
  }

  function drawWhale(voice, lane) {
    ctx.save();
    ctx.translate(WHALE_X, whaleY);

    // Visual sonic rings (critical for muted Chromebooks!)
    if (voice === "soft") {
      ctx.strokeStyle = "rgba(52, 211, 153, 0.85)";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(38, 2, 28 + Math.sin(simTime * 10) * 4, -0.7, 0.7);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (voice === "loud") {
      for (let i = 0; i < 3; i++) {
        const rad = 42 + i * 24 + ((simTime * 90) % 24);
        ctx.strokeStyle = `rgba(254, 240, 138, ${0.9 - i * 0.24})`;
        ctx.lineWidth = 5 - i;
        ctx.beginPath();
        ctx.arc(34, 0, rad, -0.75, 0.75);
        ctx.stroke();
      }
    }

    const tilt = clamp((targetY - whaleY) * 0.008, -0.25, 0.25);
    ctx.rotate(tilt);

    // Tail
    const tailWag = Math.sin(simTime * 9) * 5;
    ctx.fillStyle = "#0ea5e9";
    ctx.strokeStyle = "#082f49";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(-68, -18 + tailWag);
    ctx.lineTo(-68, 18 + tailWag);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Body
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.ellipse(0, 0, 46, 30, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Belly
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.ellipse(4, 13, 30, 12, 0, 0, Math.PI);
    ctx.fill();

    // Cheek
    ctx.fillStyle = "rgba(251, 113, 133, 0.6)";
    ctx.beginPath(); ctx.arc(16, 6, 5.5, 0, Math.PI * 2); ctx.fill();

    // Eye
    ctx.fillStyle = "#082f49";
    if (voice === "soft") {
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(22, -4, 4, Math.PI, 0); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(22, -5, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(20.5, -6.5, 1.8, 0, Math.PI * 2); ctx.fill();
    }

    // Mouth
    if (voice === "loud") {
      ctx.fillStyle = "#881337";
      ctx.beginPath(); ctx.ellipse(35, 5, 9, 10, 0, 0, Math.PI * 2); ctx.fill();
    } else if (voice === "soft") {
      ctx.fillStyle = "#082f49";
      ctx.beginPath(); ctx.arc(36, 4, 3.5, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = "#082f49";
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(31, 3, 8, 0.1 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }

    // Pitch note tag floating above Pip
    const names = currentMood === "sunny" ? NOTE_NAMES_MAJ : NOTE_NAMES_MIN;
    ctx.fillStyle = "rgba(8,47,73,0.72)";
    ctx.beginPath(); ctx.roundRect(-18, -52, 36, 18, 9); ctx.fill();
    ctx.fillStyle = "#fef08a";
    ctx.font = "800 11px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(names[lane], 0, -43);

    ctx.restore();
  }

  function render() {
    // Ocean background shifts smoothly between Sunny Aqua-Gold & Spooky Twilight-Lavender!
    const bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    if (currentMood === "sunny") {
      bg.addColorStop(0, "#0891b2");
      bg.addColorStop(0.55, "#0e7490");
      bg.addColorStop(1, "#155e75");
    } else {
      bg.addColorStop(0, "#312e81");
      bg.addColorStop(0.55, "#4c1d95");
      bg.addColorStop(1, "#1e1b4b");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle light shafts
    ctx.fillStyle = currentMood === "sunny" ? "rgba(254,240,138,0.12)" : "rgba(196,181,253,0.1)";
    for (let i = 0; i < 3; i++) {
      const rx = ((i * 310 - scrollX * 0.12) % 960 + 960) % 960 - 80;
      ctx.beginPath();
      ctx.moveTo(rx, 0); ctx.lineTo(rx + 90, 0); ctx.lineTo(rx + 30, LOGICAL_H); ctx.lineTo(rx - 60, LOGICAL_H);
      ctx.closePath(); ctx.fill();
    }

    // Subtle Pitch Current Lines (or full 5-Line Treble Staff if toggled!)
    for (let l = 0; l < LANE_COUNT; l++) {
      const y = yForLane(l);
      if (saveData.showStaff) {
        // Treble lines E4(2), G4(4), B4(6) + extended guide lines
        const isLine = l === 2 || l === 4 || l === 6 || l === 0 || l === 7;
        ctx.strokeStyle = isLine ? "rgba(255,255,255,0.42)" : "rgba(255,255,255,0.08)";
        ctx.lineWidth = isLine ? 2 : 1;
      } else {
        ctx.strokeStyle = "rgba(186,230,253,0.13)";
        ctx.lineWidth = 1.5;
      }
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(LOGICAL_W, y); ctx.stroke();
    }
    if (saveData.showStaff) {
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.font = "900 72px serif";
      ctx.fillText("𝄞", 16, 305);
    }

    // Bubbles
    ctx.strokeStyle = "rgba(224,242,254,0.35)";
    ctx.lineWidth = 1.5;
    bubbles.forEach((b) => {
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
    });

    // Sandy Reef Floor
    ctx.fillStyle = currentMood === "sunny" ? "#fde68a" : "#4338ca";
    ctx.beginPath();
    ctx.moveTo(0, LOGICAL_H);
    for (let x = 0; x <= LOGICAL_W; x += 40) {
      ctx.lineTo(x, 444 + Math.sin((x + scrollX * 0.6) * 0.025) * 10);
    }
    ctx.lineTo(LOGICAL_W, LOGICAL_H);
    ctx.closePath();
    ctx.fill();

    // Draw stage items
    items.forEach((it) => {
      const sx = it.x - scrollX;
      if (sx < -360 || sx > LOGICAL_W + 180) return;
      const sy = yForLane(it.lane);

      if (it.type === "octopus") {
        // Quiet whisper zone ring
        ctx.save();
        ctx.setLineDash([7, 6]);
        ctx.strokeStyle = it.woke ? "#fb7185" : "rgba(52, 211, 153, 0.72)";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sx, sy, 60, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = it.woke ? "#f43f5e" : "#c084fc";
        ctx.strokeStyle = "#3b0764";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sx, sy, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Eyes
        ctx.strokeStyle = "#3b0764"; ctx.lineWidth = 3;
        if (it.woke) {
          ctx.fillStyle = "#fff";
          ctx.beginPath(); ctx.arc(sx - 9, sy - 4, 6, 0, Math.PI * 2); ctx.arc(sx + 9, sy - 4, 6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#000";
          ctx.beginPath(); ctx.arc(sx - 9, sy - 4, 2.5, 0, Math.PI * 2); ctx.arc(sx + 9, sy - 4, 2.5, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(sx - 9, sy - 2, 5, 0, Math.PI); ctx.stroke();
          ctx.beginPath(); ctx.arc(sx + 9, sy - 2, 5, 0, Math.PI); ctx.stroke();
          ctx.fillStyle = "#fef08a";
          ctx.font = "900 13px ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.fillText("p • zZz", sx, sy - 38);
        }
        ctx.restore();
      } else if (it.type === "rock" && !it.broken) {
        ctx.save();
        ctx.fillStyle = "#64748b";
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(sx - 24, 68, 48, 372, 16); ctx.fill(); ctx.stroke();
        // Golden crack lines + (f) icon
        ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(sx - 12, 195); ctx.lineTo(sx + 4, 232); ctx.lineTo(sx - 8, 270); ctx.lineTo(sx + 10, 305); ctx.stroke();
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath(); ctx.arc(sx, 250, 18, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#451a03";
        ctx.font = "italic 900 20px serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("f", sx, 251);
        ctx.restore();
      } else if (it.type === "clam" && !it.done) {
        ctx.save();
        ctx.fillStyle = "#fda4af";
        ctx.strokeStyle = "#881337";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sx, sy, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fef9c3";
        ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#881337";
        ctx.font = "900 13px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("• TAP", sx, sy - 28);
        ctx.restore();
      } else if (it.type === "tunnel") {
        ctx.save();
        ctx.fillStyle = it.done ? "rgba(52,211,153,0.34)" : "rgba(103,232,249,0.28)";
        ctx.strokeStyle = it.done ? "#34d399" : "#67e8f9";
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(sx, sy - 26, it.len, 52, 26); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#e0f2fe";
        ctx.font = "800 13px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("⌒ HOLD", sx + it.len / 2, sy + 4);
        ctx.restore();
      } else if (it.type === "ring") {
        ctx.save();
        ctx.strokeStyle = it.done ? "#34d399" : "#fef08a";
        ctx.lineWidth = it.done ? 5 : 6;
        ctx.beginPath(); ctx.ellipse(sx, sy, 14, 34, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = "800 13px ui-monospace, monospace";
        ctx.textAlign = "center";
        const names = currentMood === "sunny" ? NOTE_NAMES_MAJ : NOTE_NAMES_MIN;
        ctx.fillText(names[it.lane], sx, sy - 42);
        ctx.restore();
      } else if (it.type === "mood" && !it.done) {
        ctx.save();
        ctx.fillStyle = it.mood === "sunny" ? "#fbbf24" : "#8b5cf6";
        ctx.strokeStyle = it.mood === "sunny" ? "#78350f" : "#ddd6fe";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(sx, 250, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = it.mood === "sunny" ? "#451a03" : "#fef3c7";
        ctx.font = "900 32px system-ui, sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(it.mood === "sunny" ? "☀" : "☾", sx, 251);
        ctx.restore();
      } else if (it.type === "critter") {
        ctx.save();
        ctx.fillStyle = it.mood === "sunny" ? "#fb923c" : "#a78bfa";
        ctx.strokeStyle = "#1e1b4b";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sx, sy, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = "900 22px system-ui, sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(it.mood === "sunny" ? "☀" : "☾", sx, sy + 1);
        ctx.restore();
      }
    });

    // Draw Whale Hero
    drawWhale(currentVoice(), laneForY(whaleY));

    // Sparkles & Popups
    sparkles.forEach((s) => {
      ctx.globalAlpha = clamp(s.life / s.maxLife, 0, 1);
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, 4.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    popups.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.font = "900 18px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#082f49";
      ctx.lineWidth = 4;
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    });
  }

  function renderMap() {
    mapContent.innerHTML = "";
    const groups = [
      { ch: 1, title: "Chapter 1 — Quiet Caves (Whisper p, Loud f, Short & Smooth)" },
      { ch: 2, title: "Chapter 2 — Singing Currents (High & Low Pitch)" },
      { ch: 3, title: "Chapter 3 — Mood Lagoon (Sunny Major & Spooky Minor)" },
      { ch: 4, title: "Finale — Reef Encore" }
    ];
    groups.forEach((g) => {
      const wrap = document.createElement("div");
      wrap.className = "chapter-group";
      const h3 = document.createElement("h3");
      h3.textContent = g.title;
      const grid = document.createElement("div");
      grid.className = "chapter-grid";

      STAGES.forEach((st, idx) => {
        if (st.ch !== g.ch) return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "lvl-btn" + (idx === stageIdx ? " active" : "") + (g.ch === 4 ? " encore" : "");
        const earned = saveData.stageStars[String(idx)] || 0;
        btn.innerHTML = `<strong>${st.name}</strong><span>${"★".repeat(earned)}${"☆".repeat(3 - earned)}</span>`;
        btn.addEventListener("click", () => loadStage(idx, true));
        grid.appendChild(btn);
      });

      wrap.append(h3, grid);
      mapContent.appendChild(wrap);
    });
  }

  function renderBadges() {
    badgesGrid.innerHTML = "";
    BADGES.forEach((b) => {
      const got = saveData.badges.includes(b.id);
      const card = document.createElement("div");
      card.className = "badge-card" + (got ? "" : " locked");
      card.innerHTML = `<strong>${got ? "🏅 " : "🔒 "}${b.title}</strong><span>${got ? b.desc : `Clear Stage ${b.stageIdx + 1} to unlock!`}</span>`;
      badgesGrid.appendChild(card);
    });
  }

  // Pointer steering on ocean canvas (accounting for object-fit: contain)
  function updateTargetFromClientY(clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / LOGICAL_W, rect.height / LOGICAL_H);
    const drawH = LOGICAL_H * scale;
    const offY = rect.top + (rect.height - drawH) / 2;
    targetY = clamp((clientY - offY) / scale, yForLane(7) - 10, yForLane(0) + 10);
  }

  canvas.addEventListener("pointerdown", (e) => { dragActive = true; ensureAudio(); updateTargetFromClientY(e.clientY); });
  canvas.addEventListener("pointermove", (e) => { if (dragActive || e.pointerType === "mouse") updateTargetFromClientY(e.clientY); });
  window.addEventListener("pointerup", () => { dragActive = false; });

  softBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); ensureAudio(); btnSoft = true; });
  window.addEventListener("pointerup", () => { btnSoft = false; btnLoud = false; });
  softBtn.addEventListener("pointerleave", () => { btnSoft = false; });

  loudBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); ensureAudio(); btnLoud = true; });
  loudBtn.addEventListener("pointerleave", () => { btnLoud = false; });

  // Keyboard
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
    ensureAudio();
    if (k === "arrowup" || k === "w") keys.up = true;
    else if (k === "arrowdown" || k === "s") keys.down = true;
    else if (k === "z" || k === "shift" || k === "j") keys.soft = true;
    else if (k === " " || k === "x" || k === "k") keys.loud = true;
    else if (k === "r") loadStage(stageIdx, true);
    else if (k === "m") {
      saveData.muted = !saveData.muted;
      persistSave();
      updateHud();
    }
  });

  window.addEventListener("keyup", (e) => {
    const k = e.key.toLowerCase();
    if (k === "arrowup" || k === "w") keys.up = false;
    else if (k === "arrowdown" || k === "s") keys.down = false;
    else if (k === "z" || k === "shift" || k === "j") keys.soft = false;
    else if (k === " " || k === "x" || k === "k") keys.loud = false;
  });

  overlayPlayBtn.addEventListener("click", () => {
    if (state === "complete" && stageIdx + 1 < STAGES.length) {
      loadStage(stageIdx + 1, true);
    } else {
      loadStage(stageIdx, true);
    }
  });
  overlayMapBtn.addEventListener("click", () => { renderMap(); mapModal.classList.remove("hidden"); });
  mapBtn.addEventListener("click", () => { renderMap(); mapModal.classList.remove("hidden"); });
  closeMapBtn.addEventListener("click", () => mapModal.classList.add("hidden"));
  badgesBtn.addEventListener("click", () => { renderBadges(); badgesModal.classList.remove("hidden"); });
  closeBadgesBtn.addEventListener("click", () => badgesModal.classList.add("hidden"));
  staffBtn.addEventListener("click", () => {
    saveData.showStaff = !saveData.showStaff;
    persistSave();
    updateHud();
  });
  soundBtn.addEventListener("click", () => {
    saveData.muted = !saveData.muted;
    persistSave();
    updateHud();
  });
  retryBtn.addEventListener("click", () => loadStage(stageIdx, true));

  // Boot
  loadStage(0, false);

  let lastAt = 0;
  function loop(now) {
    if (!lastAt) lastAt = now;
    const dt = Math.min(0.033, (now - lastAt) / 1000);
    lastAt = now;
    step(dt);
    render();
    window.requestAnimationFrame(loop);
  }
  window.requestAnimationFrame(loop);
})();
