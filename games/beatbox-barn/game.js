(function () {
  "use strict";

  const SAVE_KEY = "gamepad_beatbox_barn_v1";
  const LOGICAL_W = 800;
  const LOGICAL_H = 320;
  const STEPS = 16;

  const CRITTERS = [
    { id: 0, name: "Bass Frog", glyph: "●", color: "#10b981", dark: "#064e3b", x: 145 },
    { id: 1, name: "Clap Chick", glyph: "▲", color: "#fbbf24", dark: "#78350f", x: 315 },
    { id: 2, name: "Snare Cat", glyph: "■", color: "#fb7185", dark: "#881337", x: 485 },
    { id: 3, name: "Synth Duck", glyph: "★", color: "#38bdf8", dark: "#0c4a6e", x: 655 }
  ];

  const OUTFITS = [
    { id: "classic", name: "Classic Barn", req: 0, desc: "Original farmyard stage look" },
    { id: "bowtie", name: "Bowtie Showtime", req: 3, desc: "Fancy bowties for the whole choir" },
    { id: "shades", name: "Sunglasses Jam", req: 8, desc: "Cool shades for funky solos" },
    { id: "crown", name: "Disco Crowns", req: 15, desc: "Golden crowns + rainbow lights!" }
  ];

  const PRESETS = {
    bounce: {
      bpm: 112, swing: false,
      grid: [
        [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,1,0],
        [0,0,1,0, 0,0,1,0, 0,0,1,0, 0,0,1,0],
        [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1],
        [1,0,0,1, 0,0,1,0, 0,1,0,0, 1,0,0,0]
      ]
    },
    pond: {
      bpm: 102, swing: true,
      grid: [
        [1,0,0,1, 0,0,1,0, 1,0,0,0, 0,1,0,0],
        [0,1,0,0, 1,0,0,1, 0,1,0,0, 1,0,0,1],
        [0,0,0,0, 1,0,0,0, 0,0,1,0, 1,0,0,0],
        [1,0,1,0, 0,0,0,1, 0,0,1,0, 0,0,1,1]
      ]
    },
    quack: {
      bpm: 124, swing: true,
      grid: [
        [1,0,0,0, 1,0,1,0, 1,0,0,0, 1,0,0,0],
        [0,0,1,0, 0,1,1,0, 0,0,1,0, 0,1,1,1],
        [0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,1,0],
        [1,0,1,1, 0,0,1,0, 1,1,0,0, 1,0,0,1]
      ]
    }
  };

  const DUCK_NOTES = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99];

  // DOM refs
  const canvas = document.getElementById("stage-canvas");
  const ctx = canvas.getContext("2d");
  const turnBanner = document.getElementById("turn-banner");
  const soundBtn = document.getElementById("sound-btn");
  const outfitBtn = document.getElementById("outfit-btn");
  const starBadge = document.getElementById("star-badge");

  const soloDeck = document.getElementById("solo-deck");
  const duetDeck = document.getElementById("duet-deck");
  const studioDeck = document.getElementById("studio-deck");

  const soloRoundEl = document.getElementById("solo-round");
  const soloScoreEl = document.getElementById("solo-score");
  const soloBestEl = document.getElementById("solo-best");
  const soloHeartsEl = document.getElementById("solo-hearts");
  const soloBpmEl = document.getElementById("solo-bpm");
  const timelineBar = document.getElementById("timeline-bar");
  const soloStartBtn = document.getElementById("solo-start-btn");
  const soloReplayBtn = document.getElementById("solo-replay-btn");

  const p1ScoreEl = document.getElementById("p1-score");
  const p2ScoreEl = document.getElementById("p2-score");
  const duetLenEl = document.getElementById("duet-len");
  const duetTimeline = document.getElementById("duet-timeline");
  const duetStartBtn = document.getElementById("duet-start-btn");
  const duetPassBtn = document.getElementById("duet-pass-btn");

  const studioPlayBtn = document.getElementById("studio-play-btn");
  const studioBpmInput = document.getElementById("studio-bpm");
  const studioBpmVal = document.getElementById("studio-bpm-val");
  const swingBtn = document.getElementById("swing-btn");
  const presetSelect = document.getElementById("preset-select");
  const randBeatBtn = document.getElementById("rand-beat-btn");
  const clearBeatBtn = document.getElementById("clear-beat-btn");
  const shareBeatBtn = document.getElementById("share-beat-btn");
  const sequencerGrid = document.getElementById("sequencer-grid");
  const beatCodeInput = document.getElementById("beat-code-input");
  const loadBeatBtn = document.getElementById("load-beat-btn");
  const beatFeedback = document.getElementById("beat-feedback");

  const outfitsModal = document.getElementById("outfits-modal");
  const closeOutfitsBtn = document.getElementById("close-outfits-btn");
  const outfitsList = document.getElementById("outfits-list");

  const padBtns = Array.from(document.querySelectorAll(".choir-pad"));

  // Persistence
  let saveData = loadSave();

  function defaultSave() {
    return { bestScore: 0, stars: 0, outfit: "classic", muted: false };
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

  // Web Audio Synthesizer (zero MP3s)
  let audioCtx = null;
  let noiseBuf = null;
  let duckNoteStep = 0;

  function ensureAudio() {
    if (saveData.muted) return null;
    try {
      if (!audioCtx) {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return null;
        audioCtx = new Ctor();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      if (!noiseBuf) {
        const len = audioCtx.sampleRate * 0.25;
        noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      return audioCtx;
    } catch (_err) {
      return null;
    }
  }

  const goalPlayedSet = new Set();
  function playCritterSound(padId) {
    goalPlayedSet.add(padId);
    if (goalPlayedSet.size >= 4 && window.GamePadGoals) window.GamePadGoals.unlock("beatbox-barn", "play_all_4");
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    try {
      if (padId === 0) {
        // Bass Frog boomp!
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(44, now + 0.2);
        g.gain.setValueAtTime(0.32, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(g); g.connect(ac.destination);
        osc.start(now); osc.stop(now + 0.25);
      } else if (padId === 1) {
        // Clap Chick crisp layered handclap
        [0, 0.012, 0.026].forEach((delay, idx) => {
          const src = ac.createBufferSource();
          src.buffer = noiseBuf;
          const filter = ac.createBiquadFilter();
          filter.type = "bandpass";
          filter.frequency.setValueAtTime(1350 + idx * 140, now + delay);
          filter.Q.setValueAtTime(1.8, now + delay);
          const g = ac.createGain();
          g.gain.setValueAtTime(idx === 2 ? 0.22 : 0.14, now + delay);
          g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.11);
          src.connect(filter); filter.connect(g); g.connect(ac.destination);
          src.start(now + delay); src.stop(now + delay + 0.12);
        });
      } else if (padId === 2) {
        // Snare Cat punchy brush snare
        const nSrc = ac.createBufferSource();
        nSrc.buffer = noiseBuf;
        const hp = ac.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.setValueAtTime(1700, now);
        const ng = ac.createGain();
        ng.gain.setValueAtTime(0.18, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        nSrc.connect(hp); hp.connect(ng); ng.connect(ac.destination);
        nSrc.start(now); nSrc.stop(now + 0.15);

        const body = ac.createOscillator();
        const bg = ac.createGain();
        body.type = "triangle";
        body.frequency.setValueAtTime(215, now);
        body.frequency.exponentialRampToValueAtTime(92, now + 0.09);
        bg.gain.setValueAtTime(0.18, now);
        bg.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        body.connect(bg); bg.connect(ac.destination);
        body.start(now); body.stop(now + 0.11);
      } else {
        // Synth Duck funky quack-synth!
        const freq = DUCK_NOTES[duckNoteStep % DUCK_NOTES.length];
        duckNoteStep += 1;
        const osc = ac.createOscillator();
        const bp = ac.createBiquadFilter();
        const g = ac.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now);
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(480, now);
        bp.frequency.exponentialRampToValueAtTime(1450, now + 0.06);
        bp.frequency.exponentialRampToValueAtTime(640, now + 0.2);
        bp.Q.setValueAtTime(4.2, now);
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(bp); bp.connect(g); g.connect(ac.destination);
        osc.start(now); osc.stop(now + 0.24);
      }
    } catch (_err) {
      // Ignore Web Audio errors
    }
  }

  function playWobbleMiss() {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.25);
      g.gain.setValueAtTime(0.1, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(g); g.connect(ac.destination);
      osc.start(now); osc.stop(now + 0.28);
    } catch (_err) {
      // Ignore
    }
  }

  function playCrowdCheer() {
    const ac = ensureAudio();
    if (!ac) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      window.setTimeout(() => {
        try {
          const now = ac.currentTime;
          const osc = ac.createOscillator();
          const g = ac.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.09, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.connect(g); g.connect(ac.destination);
          osc.start(now); osc.stop(now + 0.25);
        } catch (_err) { /* ignore */ }
      }, idx * 65);
    });
  }

  // Stage animation state
  const energy = [0, 0, 0, 0];
  let particles = [];
  let stageTime = 0;
  let lastBeatPulse = 0;

  function burstNotes(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.2 - Math.random() * Math.PI * 0.6;
      const spd = 70 + Math.random() * 140;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.6 + Math.random() * 0.35,
        maxLife: 0.9,
        color,
        text: i % 2 === 0 ? "♪" : "★"
      });
    }
  }

  function fireCritter(padId, fromUser) {
    if (padId < 0 || padId > 3) return;
    energy[padId] = 1.0;
    lastBeatPulse = 1.0;
    playCritterSound(padId);
    const c = CRITTERS[padId];
    burstNotes(c.x, 168, c.color, 4);

    if (padBtns[padId]) {
      padBtns[padId].classList.add("hit");
      window.setTimeout(() => padBtns[padId].classList.remove("hit"), 110);
    }

    if (fromUser) {
      if (mode === "solo") handleSoloInput(padId);
      else if (mode === "duet") handleDuetInput(padId);
    }
  }

  // Global Mode State
  let mode = "solo"; // "solo" | "duet" | "studio"
  let demoTimers = [];

  function clearDemoTimers() {
    demoTimers.forEach((id) => window.clearTimeout(id));
    demoTimers = [];
  }

  // --- MODE 1: COPY-CAT SHOW (SOLO) ---
  const solo = {
    state: "idle", // "idle" | "demo" | "input" | "gameover"
    round: 1,
    score: 0,
    hearts: 3,
    bpm: 100,
    seq: [],
    inputIdx: 0,
    activeDemoIdx: -1
  };

  function updateSoloHud() {
    soloRoundEl.textContent = String(solo.round);
    soloScoreEl.textContent = String(solo.score);
    soloBestEl.textContent = String(saveData.bestScore);
    soloHeartsEl.textContent = "♥".repeat(Math.max(0, solo.hearts)) + "♡".repeat(Math.max(0, 3 - solo.hearts));
    soloBpmEl.textContent = `${solo.bpm} BPM`;
    soloReplayBtn.disabled = solo.seq.length === 0 || solo.state === "demo";
    starBadge.textContent = `${saveData.stars}★`;
  }

  function renderTimeline(container, seq, activeIdx, doneCount, hideUnplayed) {
    container.innerHTML = "";
    seq.forEach((padId, idx) => {
      const dot = document.createElement("span");
      const mystery = hideUnplayed && idx >= doneCount;
      dot.className = "tl-dot " + (mystery ? "mystery" : `pad-${padId}`) +
        (idx === activeIdx ? " active" : "") +
        (idx < doneCount ? " done" : "");
      dot.textContent = mystery ? "?" : CRITTERS[padId].glyph;
      container.appendChild(dot);
    });
  }

  function startSoloShow() {
    clearDemoTimers();
    solo.round = 1;
    solo.score = 0;
    solo.hearts = 3;
    solo.bpm = 100;
    solo.seq = [Math.floor(Math.random() * 4), Math.floor(Math.random() * 4), Math.floor(Math.random() * 4)];
    soloStartBtn.textContent = "Restart Show";
    updateSoloHud();
    playSoloDemo();
  }

  function playSoloDemo() {
    clearDemoTimers();
    solo.state = "demo";
    solo.inputIdx = 0;
    solo.activeDemoIdx = -1;
    turnBanner.textContent = `Watch & Listen! Round ${solo.round} (${solo.seq.length} beats)`;
    updateSoloHud();
    renderTimeline(timelineBar, solo.seq, -1, 0, false);

    const stepMs = Math.round(60000 / solo.bpm);
    solo.seq.forEach((padId, idx) => {
      demoTimers.push(window.setTimeout(() => {
        solo.activeDemoIdx = idx;
        renderTimeline(timelineBar, solo.seq, idx, 0, false);
        fireCritter(padId, false);
      }, 360 + idx * stepMs));
    });

    demoTimers.push(window.setTimeout(() => {
      solo.state = "input";
      solo.activeDemoIdx = -1;
      turnBanner.textContent = "Your Turn! Copy the groove (A / S / D / F)";
      renderTimeline(timelineBar, solo.seq, -1, 0, true);
      updateSoloHud();
    }, 450 + solo.seq.length * stepMs));
  }

  function handleSoloInput(padId) {
    if (solo.state !== "input") return;
    const expected = solo.seq[solo.inputIdx];
    if (padId === expected) {
      solo.inputIdx += 1;
      solo.score += 20;
      if (solo.score > saveData.bestScore) {
        saveData.bestScore = solo.score;
        persistSave();
      }
      renderTimeline(timelineBar, solo.seq, solo.inputIdx - 1, solo.inputIdx, true);
      updateSoloHud();

      if (solo.inputIdx >= solo.seq.length) {
        solo.state = "demo";
        solo.score += 50 * solo.round;
        saveData.stars += 1;
        if (solo.score > saveData.bestScore) saveData.bestScore = solo.score;
        persistSave();
        playCrowdCheer();
        CRITTERS.forEach((c) => burstNotes(c.x, 120, c.color, 5));
        turnBanner.textContent = `ENCORE! Round ${solo.round} Cleared! (+1★)`;
        solo.round += 1;
        solo.bpm = Math.min(138, 100 + (solo.round - 1) * 5);
        solo.seq.push(Math.floor(Math.random() * 4));
        updateSoloHud();
        demoTimers.push(window.setTimeout(playSoloDemo, 1150));
      }
    } else {
      solo.hearts -= 1;
      playWobbleMiss();
      updateSoloHud();
      if (solo.hearts <= 0) {
        solo.state = "gameover";
        turnBanner.textContent = `Show Over! Final Score: ${solo.score} — Hit Restart Show!`;
        renderTimeline(timelineBar, solo.seq, -1, 0, false);
      } else {
        turnBanner.textContent = `Oopsie wobble! ${solo.hearts} ♥ left — Watching again...`;
        demoTimers.push(window.setTimeout(playSoloDemo, 900));
      }
    }
  }

  // --- MODE 2: PASS-THE-MIC DUET (LOCAL 2P) ---
  const duet = {
    variant: "add", // "add" | "mirror"
    state: "idle", // "idle" | "add" | "echo" | "mirror_create" | "mirror_demo" | "mirror_echo"
    activePlayer: 1,
    scores: { 1: 0, 2: 0 },
    seq: [],
    echoIdx: 0,
    targetLen: 4
  };

  function updateDuetHud() {
    p1ScoreEl.textContent = String(duet.scores[1]);
    p2ScoreEl.textContent = String(duet.scores[2]);
    duetLenEl.textContent = `${duet.seq.length} ${duet.seq.length === 1 ? "beat" : "beats"}`;
  }

  function startDuet() {
    clearDemoTimers();
    duet.seq = [];
    duet.echoIdx = 0;
    duet.activePlayer = 1;
    duetPassBtn.classList.add("hidden");
    if (duet.variant === "add") {
      duet.state = "add";
      turnBanner.textContent = "P1: Play 1 starting beat!";
    } else {
      duet.state = "mirror_create";
      turnBanner.textContent = `P1: Compose a ${duet.targetLen}-beat riff!`;
    }
    renderTimeline(duetTimeline, duet.seq, -1, 0, false);
    updateDuetHud();
  }

  function playDuetRiff() {
    clearDemoTimers();
    duet.state = "mirror_demo";
    turnBanner.textContent = `P${duet.activePlayer}: Watch the Riff!`;
    renderTimeline(duetTimeline, duet.seq, -1, 0, false);
    duet.seq.forEach((padId, idx) => {
      demoTimers.push(window.setTimeout(() => {
        renderTimeline(duetTimeline, duet.seq, idx, 0, false);
        fireCritter(padId, false);
      }, 300 + idx * 460));
    });
    demoTimers.push(window.setTimeout(() => {
      duet.state = "mirror_echo";
      duet.echoIdx = 0;
      turnBanner.textContent = `P${duet.activePlayer}: Your Turn to Echo!`;
      renderTimeline(duetTimeline, duet.seq, -1, 0, true);
      duetPassBtn.classList.add("hidden");
    }, 350 + duet.seq.length * 460));
  }

  function handleDuetInput(padId) {
    if (duet.state === "add") {
      duet.seq.push(padId);
      duet.activePlayer = duet.activePlayer === 1 ? 2 : 1;
      duet.echoIdx = 0;
      duet.state = "echo";
      turnBanner.textContent = `P${duet.activePlayer}: Echo ${duet.seq.length} ${duet.seq.length === 1 ? "beat" : "beats"}!`;
      renderTimeline(duetTimeline, duet.seq, -1, 0, true);
      updateDuetHud();
    } else if (duet.state === "echo") {
      if (padId === duet.seq[duet.echoIdx]) {
        duet.echoIdx += 1;
        renderTimeline(duetTimeline, duet.seq, duet.echoIdx - 1, duet.echoIdx, true);
        if (duet.echoIdx >= duet.seq.length) {
          duet.state = "add";
          turnBanner.textContent = `Nailed it! P${duet.activePlayer}: Add 1 new beat!`;
          renderTimeline(duetTimeline, duet.seq, -1, duet.seq.length, false);
        }
      } else {
        const winner = duet.activePlayer === 1 ? 2 : 1;
        duet.scores[winner] += 1;
        saveData.stars += 1;
        persistSave();
        starBadge.textContent = `${saveData.stars}★`;
        playWobbleMiss();
        playCrowdCheer();
        turnBanner.textContent = `P${winner} wins the Mic! (+1★) Hit Start Duet!`;
        duet.state = "idle";
        renderTimeline(duetTimeline, duet.seq, -1, 0, false);
        updateDuetHud();
      }
    } else if (duet.state === "mirror_create") {
      duet.seq.push(padId);
      renderTimeline(duetTimeline, duet.seq, duet.seq.length - 1, 0, false);
      updateDuetHud();
      if (duet.seq.length >= duet.targetLen) {
        duet.activePlayer = duet.activePlayer === 1 ? 2 : 1;
        duet.state = "idle";
        turnBanner.textContent = `Pass the Mic to P${duet.activePlayer}! Tap Pass Mic!`;
        duetPassBtn.classList.remove("hidden");
      }
    } else if (duet.state === "mirror_echo") {
      if (padId === duet.seq[duet.echoIdx]) {
        duet.echoIdx += 1;
        renderTimeline(duetTimeline, duet.seq, duet.echoIdx - 1, duet.echoIdx, true);
        if (duet.echoIdx >= duet.seq.length) {
          duet.scores[duet.activePlayer] += 1;
          saveData.stars += 1;
          persistSave();
          starBadge.textContent = `${saveData.stars}★`;
          playCrowdCheer();
          duet.seq = [];
          duet.state = "mirror_create";
          turnBanner.textContent = `P${duet.activePlayer} NAILED IT! Now compose ${duet.targetLen} beats!`;
          updateDuetHud();
        }
      } else {
        const other = duet.activePlayer === 1 ? 2 : 1;
        duet.scores[other] += 1;
        playWobbleMiss();
        duet.seq = [];
        duet.state = "mirror_create";
        turnBanner.textContent = `Close! Point to P${other}! P${duet.activePlayer}: Compose ${duet.targetLen} beats!`;
        updateDuetHud();
      }
    }
  }

  // --- MODE 3: 16-STEP JAM STUDIO & #beat= CODEC ---
  const studio = {
    playing: false,
    bpm: 112,
    swing: false,
    step: 0,
    timer: null,
    grid: PRESETS.bounce.grid.map((r) => r.slice())
  };

  function encodeBeatCode() {
    const masks = studio.grid.map((row) => {
      let mask = 0;
      for (let i = 0; i < STEPS; i++) if (row[i]) mask |= (1 << i);
      return mask.toString(16).padStart(4, "0");
    });
    return `${studio.bpm}-${studio.swing ? 1 : 0}-${masks.join("-")}`;
  }

  function decodeBeatCode(raw) {
    const cleaned = String(raw || "").trim().replace(/^.*#beat=/, "");
    const m = /^(\d{2,3})-([01])-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})$/i.exec(cleaned);
    if (!m) return false;
    const bpm = Number(m[1]);
    if (bpm < 75 || bpm > 150) return false;
    studio.bpm = bpm;
    studio.swing = m[2] === "1";
    for (let r = 0; r < 4; r++) {
      const mask = parseInt(m[3 + r], 16);
      for (let c = 0; c < STEPS; c++) studio.grid[r][c] = (mask & (1 << c)) ? 1 : 0;
    }
    studioBpmInput.value = String(studio.bpm);
    studioBpmVal.textContent = String(studio.bpm);
    swingBtn.textContent = studio.swing ? "Swing: On" : "Swing: Off";
    swingBtn.setAttribute("aria-pressed", String(studio.swing));
    renderSequencer();
    return true;
  }

  function renderSequencer() {
    sequencerGrid.innerHTML = "";
    CRITTERS.forEach((c, r) => {
      const label = document.createElement("span");
      label.className = "seq-label";
      label.textContent = `${c.glyph} ${c.name.split(" ")[1]}`;
      sequencerGrid.appendChild(label);

      for (let col = 0; col < STEPS; col++) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = `seq-cell pad-${r}` +
          (col % 4 === 0 ? " bar-start" : "") +
          (studio.grid[r][col] ? " on" : "") +
          (studio.playing && studio.step === col ? " playhead" : "");
        cell.setAttribute("aria-label", `${c.name} step ${col + 1}`);
        cell.addEventListener("click", () => {
          studio.grid[r][col] = studio.grid[r][col] ? 0 : 1;
          cell.classList.toggle("on", Boolean(studio.grid[r][col]));
          if (studio.grid[r][col]) fireCritter(r, false);
        });
        sequencerGrid.appendChild(cell);
      }
    });
  }

  function stopStudio() {
    studio.playing = false;
    if (studio.timer) window.clearTimeout(studio.timer);
    studio.timer = null;
    studioPlayBtn.textContent = "Play (Space)";
    renderSequencer();
  }

  function tickStudio() {
    if (!studio.playing) return;
    const col = studio.step;
    for (let r = 0; r < 4; r++) {
      if (studio.grid[r][col]) fireCritter(r, false);
    }
    renderSequencer();
    const baseStepMs = 60000 / studio.bpm / 4; // 16th notes
    const delay = studio.swing
      ? baseStepMs * (col % 2 === 0 ? 1.24 : 0.76)
      : baseStepMs;
    studio.step = (studio.step + 1) % STEPS;
    studio.timer = window.setTimeout(tickStudio, delay);
  }

  function toggleStudioPlay() {
    if (studio.playing) {
      stopStudio();
    } else {
      ensureAudio();
      studio.playing = true;
      if (window.GamePadGoals) window.GamePadGoals.unlock("beatbox-barn", "studio_play");
      studio.step = 0;
      studioPlayBtn.textContent = "Stop (Space)";
      turnBanner.textContent = `Jam Studio Live • ${studio.bpm} BPM`;
      tickStudio();
    }
  }

  // Stage Canvas Renderer
  function drawCritter(c, i) {
    const e = energy[i];
    const idleBob = Math.sin(stageTime * 3.8 + i * 1.1) * 3;
    const jump = e * 24;
    const cx = c.x;
    const cy = 200 - jump + idleBob;
    const r = 36;

    // Overhead spotlight cone
    ctx.save();
    const coneAlpha = 0.09 + e * 0.28 + (saveData.outfit === "crown" ? 0.04 : 0);
    ctx.fillStyle = saveData.outfit === "crown" && e > 0.3
      ? `hsla(${(stageTime * 140 + i * 80) % 360}, 90%, 65%, ${coneAlpha})`
      : c.color;
    ctx.globalAlpha = coneAlpha;
    ctx.beginPath();
    ctx.moveTo(cx - 18, 0);
    ctx.lineTo(cx + 18, 0);
    ctx.lineTo(cx + 68, 258);
    ctx.lineTo(cx - 68, 258);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Floor beat ring & glyph (critical for silent/muted play!)
    ctx.save();
    ctx.fillStyle = e > 0.2 ? c.color : "rgba(255,255,255,0.22)";
    ctx.strokeStyle = e > 0.2 ? "#fef08a" : "rgba(255,255,255,0.45)";
    ctx.lineWidth = e > 0.2 ? 4 : 2;
    ctx.beginPath();
    ctx.ellipse(cx, 256, 46 + e * 10, 13 + e * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = c.dark;
    ctx.font = "900 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(c.glyph, cx, 256);
    ctx.restore();

    // Critter Body
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1 + e * 0.14, 1 - e * 0.08);

    // Silhouette ears/accents
    ctx.fillStyle = c.color;
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 4;
    if (i === 0) {
      // Frog eye bumps
      ctx.beginPath(); ctx.arc(-18, -32, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(18, -32, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (i === 2) {
      // Cat ears
      ctx.beginPath(); ctx.moveTo(-28, -20); ctx.lineTo(-24, -52); ctx.lineTo(-4, -30); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(28, -20); ctx.lineTo(24, -52); ctx.lineTo(4, -30); ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes or sunglasses
    if (saveData.outfit === "shades" || saveData.outfit === "crown") {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-24, -14, 20, 12);
      ctx.fillRect(4, -14, 20, 12);
      ctx.fillRect(-4, -11, 8, 4);
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.fillRect(-20, -12, 6, 3);
      ctx.fillRect(8, -12, 6, 3);
    } else {
      const eyeY = i === 0 ? -32 : -8;
      ctx.fillStyle = c.dark;
      ctx.beginPath(); ctx.arc(-14 + (i === 0 ? -4 : 0), eyeY, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(14 + (i === 0 ? 4 : 0), eyeY, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    // Mouth / Beak
    if (i === 1) {
      ctx.fillStyle = "#f97316";
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -2); ctx.lineTo(-11, 10 + e * 6); ctx.lineTo(11, 10 + e * 6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (i === 3) {
      ctx.fillStyle = "#fbbf24";
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(0, 10, 16, 7 + e * 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.strokeStyle = c.dark;
      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      if (e > 0.25) {
        ctx.fillStyle = c.dark;
        ctx.beginPath(); ctx.arc(0, 10, 11 * e + 3, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(0, 4, 14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    }

    // Outfits: Bowtie / Crown
    if (saveData.outfit === "bowtie") {
      ctx.fillStyle = i % 2 === 0 ? "#fef08a" : "#ffffff";
      ctx.strokeStyle = c.dark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 30); ctx.lineTo(-13, 22); ctx.lineTo(-13, 38); ctx.closePath();
      ctx.moveTo(0, 30); ctx.lineTo(13, 22); ctx.lineTo(13, 38); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (saveData.outfit === "crown") {
      ctx.fillStyle = "#fbbf24";
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, i === 0 ? -42 : -32);
      ctx.lineTo(-12, i === 0 ? -58 : -48);
      ctx.lineTo(0, i === 0 ? -48 : -38);
      ctx.lineTo(12, i === 0 ? -58 : -48);
      ctx.lineTo(16, i === 0 ? -42 : -32);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  function renderStage(dt) {
    stageTime += dt;
    lastBeatPulse = Math.max(0, lastBeatPulse - dt * 3.5);
    for (let i = 0; i < 4; i++) energy[i] = Math.max(0, energy[i] - dt * 3.8);

    // Backdrop gradient
    const bg = ctx.createLinearGradient(0, 0, LOGICAL_W, LOGICAL_H);
    bg.addColorStop(0, "#fff1f2");
    bg.addColorStop(0.55, "#ffe4e6");
    bg.addColorStop(1, "#ccfbf1");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Stage curtains
    ctx.fillStyle = "#be123c";
    ctx.fillRect(0, 0, 52, LOGICAL_H);
    ctx.fillRect(LOGICAL_W - 52, 0, 52, LOGICAL_H);
    ctx.fillStyle = "#881337";
    ctx.fillRect(46, 0, 6, LOGICAL_H);
    ctx.fillRect(LOGICAL_W - 52, 0, 6, LOGICAL_H);

    // Stage floor
    ctx.fillStyle = "#0f766e";
    ctx.fillRect(0, 244, LOGICAL_W, 76);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(0, 240, LOGICAL_W, 7);

    // Choir Critters
    CRITTERS.forEach((c, i) => drawCritter(c, i));

    // Bouncing crowd silhouettes along bottom edge
    ctx.fillStyle = "#115e59";
    for (let x = 70; x < LOGICAL_W - 60; x += 48) {
      const bob = Math.abs(Math.sin(stageTime * 4 + x * 0.05)) * (4 + lastBeatPulse * 8);
      ctx.beginPath(); ctx.arc(x, 316 - bob, 16, Math.PI, 0); ctx.fill();
    }

    // Floating musical note particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 180 * dt;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.font = "900 22px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  }

  // Optional Gamepad API buttons A/X/Y/B -> pads 0/1/2/3
  const prevGpButtons = [false, false, false, false];
  function pollGamepad() {
    if (!navigator.getGamepads) return;
    const pads = Array.from(navigator.getGamepads()).filter(Boolean);
    if (!pads.length) return;
    const p = pads[0];
    const map = [0, 2, 3, 1]; // A->0, X->1, Y->2, B->3
    map.forEach((btnIdx, padIdx) => {
      const pressed = Boolean(p.buttons[btnIdx] && p.buttons[btnIdx].pressed);
      if (pressed && !prevGpButtons[padIdx]) fireCritter(padIdx, true);
      prevGpButtons[padIdx] = pressed;
    });
  }

  function switchMode(nextMode) {
    mode = nextMode;
    clearDemoTimers();
    stopStudio();
    document.querySelectorAll(".mode-btn").forEach((b) => b.classList.toggle("active", b.dataset.mode === nextMode));
    soloDeck.classList.toggle("hidden", nextMode !== "solo");
    duetDeck.classList.toggle("hidden", nextMode !== "duet");
    studioDeck.classList.toggle("hidden", nextMode !== "studio");

    if (nextMode === "solo") {
      turnBanner.textContent = "Tap Start Show to test your groove!";
      updateSoloHud();
    } else if (nextMode === "duet") {
      turnBanner.textContent = "2P Pass-the-Mic! Tap Start Duet!";
      updateDuetHud();
    } else {
      turnBanner.textContent = "16-Step Jam Studio — Toggle beats & press Space!";
      renderSequencer();
    }
  }

  function renderOutfitsModal() {
    outfitsList.innerHTML = "";
    OUTFITS.forEach((o) => {
      const unlocked = saveData.stars >= o.req;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "outfit-card" + (saveData.outfit === o.id ? " active" : "");
      btn.disabled = !unlocked;
      btn.textContent = unlocked ? `${o.name}` : `🔒 ${o.name} (${o.req}★)`;
      btn.title = o.desc;
      btn.addEventListener("click", () => {
        saveData.outfit = o.id;
        persistSave();
        renderOutfitsModal();
      });
      outfitsList.appendChild(btn);
    });
  }

  // Event bindings
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchMode(btn.dataset.mode));
  });

  document.querySelectorAll(".sub-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      duet.variant = btn.dataset.duet;
      document.querySelectorAll(".sub-btn").forEach((b) => b.classList.toggle("active", b === btn));
      startDuet();
    });
  });

  padBtns.forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      fireCritter(Number(btn.dataset.pad), true);
    });
  });

  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
    let best = 0;
    let bestD = Infinity;
    CRITTERS.forEach((c, i) => {
      const d = Math.abs(lx - c.x);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (bestD < 110) fireCritter(best, true);
  });

  soloStartBtn.addEventListener("click", startSoloShow);
  soloReplayBtn.addEventListener("click", playSoloDemo);
  duetStartBtn.addEventListener("click", startDuet);
  duetPassBtn.addEventListener("click", playDuetRiff);

  studioPlayBtn.addEventListener("click", toggleStudioPlay);
  studioBpmInput.addEventListener("input", () => {
    studio.bpm = Number(studioBpmInput.value);
    studioBpmVal.textContent = String(studio.bpm);
    if (studio.playing) turnBanner.textContent = `Jam Studio Live • ${studio.bpm} BPM`;
  });
  swingBtn.addEventListener("click", () => {
    studio.swing = !studio.swing;
    swingBtn.textContent = studio.swing ? "Swing: On" : "Swing: Off";
    swingBtn.setAttribute("aria-pressed", String(studio.swing));
  });
  presetSelect.addEventListener("change", () => {
    const p = PRESETS[presetSelect.value];
    if (!p) return;
    studio.bpm = p.bpm;
    studio.swing = p.swing;
    studio.grid = p.grid.map((r) => r.slice());
    studioBpmInput.value = String(studio.bpm);
    studioBpmVal.textContent = String(studio.bpm);
    swingBtn.textContent = studio.swing ? "Swing: On" : "Swing: Off";
    renderSequencer();
  });
  randBeatBtn.addEventListener("click", () => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < STEPS; c++) {
        studio.grid[r][c] = Math.random() < (r === 0 ? 0.32 : 0.25) ? 1 : 0;
      }
    }
    renderSequencer();
  });
  clearBeatBtn.addEventListener("click", () => {
    studio.grid = Array.from({ length: 4 }, () => Array(STEPS).fill(0));
    renderSequencer();
  });
  function buildShareUrl(gameId, hashStr) {
    const cleanHash = hashStr.startsWith("#") ? hashStr : `#${hashStr}`;
    try {
      if (
        window.parent &&
        window.parent !== window &&
        window.parent.location &&
        window.parent.location.origin === window.location.origin
      ) {
        const u = new URL(window.parent.location.href);
        u.searchParams.set("game", gameId);
        u.hash = cleanHash;
        return u.toString();
      }
    } catch (_err) {
      // Cross-origin embed: fall back to standalone URL
    }
    return `${window.location.href.split("#")[0]}${cleanHash}`;
  }

  shareBeatBtn.addEventListener("click", async () => {
    const code = encodeBeatCode();
    beatCodeInput.value = code;
    const shareUrl = buildShareUrl("beatbox-barn", `#beat=${code}`);
    if (window.GamePadGoals) window.GamePadGoals.unlock("beatbox-barn", "share_beat");
    try {
      await navigator.clipboard.writeText(shareUrl);
      beatFeedback.textContent = "Copied share link!";
    } catch (_err) {
      beatFeedback.textContent = "Code ready to copy!";
    }
  });
  loadBeatBtn.addEventListener("click", () => {
    beatFeedback.textContent = decodeBeatCode(beatCodeInput.value)
      ? "Beat loaded!"
      : "Invalid code format.";
  });

  outfitBtn.addEventListener("click", () => {
    renderOutfitsModal();
    outfitsModal.classList.remove("hidden");
  });
  closeOutfitsBtn.addEventListener("click", () => outfitsModal.classList.add("hidden"));

  soundBtn.addEventListener("click", () => {
    saveData.muted = !saveData.muted;
    soundBtn.textContent = saveData.muted ? "Sound: Off (Visual)" : "Sound: On";
    soundBtn.setAttribute("aria-pressed", String(!saveData.muted));
    persistSave();
  });

  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
    if (k === "a" || k === "1") fireCritter(0, true);
    else if (k === "s" || k === "2") fireCritter(1, true);
    else if (k === "d" || k === "3") fireCritter(2, true);
    else if (k === "f" || k === "4") fireCritter(3, true);
    else if (k === " " && mode === "studio") toggleStudioPlay();
    else if (k === "m") {
      saveData.muted = !saveData.muted;
      soundBtn.textContent = saveData.muted ? "Sound: Off (Visual)" : "Sound: On";
      soundBtn.setAttribute("aria-pressed", String(!saveData.muted));
      persistSave();
    }
  });

  // Boot
  soundBtn.textContent = saveData.muted ? "Sound: Off (Visual)" : "Sound: On";
  updateSoloHud();
  updateDuetHud();
  renderSequencer();

  if (window.GamePadGoals) window.GamePadGoals.mount("beatbox-barn");
  if (window.location.hash && window.location.hash.startsWith("#beat=")) {
    if (decodeBeatCode(window.location.hash)) switchMode("studio");
  }

  let lastAt = 0;
  function frame(now) {
    if (!lastAt) lastAt = now;
    const dt = Math.min(0.033, (now - lastAt) / 1000);
    lastAt = now;
    pollGamepad();
    renderStage(dt);
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
})();
