(function () {
  "use strict";

  const SAVE_KEY = "gamepad_song_tide_v2";
  const LOGICAL_W = 800;
  const LOGICAL_H = 500;
  const LANE_COUNT = 8;
  const TOP_Y = 92;        // lane 7 = 92 (C5)
  const LANE_STEP = 44;    // lane 0 = 400 (C4)
  const WHALE_X = 185;
  const PX_PER_BEAT = 132;
  const STUDIO_STEPS = 16;

  // Boomwhacker-inspired rainbow lanes (0=C4 .. 7=C5)
  const LANES = [
    { name: "C",  minName: "C",  color: "#f87171", majFreq: 261.63, minFreq: 261.63, bends: false },
    { name: "D",  minName: "D",  color: "#fb923c", majFreq: 293.66, minFreq: 293.66, bends: false },
    { name: "E",  minName: "E♭", color: "#facc15", majFreq: 329.63, minFreq: 311.13, bends: true  },
    { name: "F",  minName: "F",  color: "#4ade80", majFreq: 349.23, minFreq: 349.23, bends: false },
    { name: "G",  minName: "G",  color: "#2dd4bf", majFreq: 392.00, minFreq: 392.00, bends: false },
    { name: "A",  minName: "A♭", color: "#38bdf8", majFreq: 440.00, minFreq: 415.30, bends: true  },
    { name: "B",  minName: "B♭", color: "#818cf8", majFreq: 493.88, minFreq: 466.16, bends: true  },
    { name: "C'", minName: "C'", color: "#c084fc", majFreq: 523.25, minFreq: 523.25, bends: false }
  ];

  const COSMETICS = [
    { id: "none",   name: "Classic Pip",       req: 0,  desc: "Sunny reef whale" },
    { id: "pirate", name: "Pirate Hat",        req: 3,  desc: "Navy tricorn with note patch" },
    { id: "aurora", name: "Aurora Tail",       req: 8,  desc: "Rainbow shimmer tail & trail" },
    { id: "crown",  name: "Star Crown & Spout",req: 14, desc: "Golden crown + star fountain!" }
  ];

  const DISCOVERY_CARDS = [
    { id: "staccato", title: "Staccato (Short Pop)",    desc: "Pop! notes are short and bouncy—musicians call that staccato." },
    { id: "legato",   title: "Legato (Smooth Glide)",   desc: "Holding notes cleanly end-to-end creates connected singing called legato." },
    { id: "contour",  title: "Pitch Contour (Shape)",   desc: "The rising and falling line of your glowing ribbon is the pitch contour." },
    { id: "steps",    title: "Steps & Leaps",           desc: "Moving to a neighbor lane is a step; jumping across lanes is a leap." },
    { id: "mood",     title: "Major vs. Minor",         desc: "Lowering just E♭, A♭, and B♭ flips bright Major into mysterious Minor!" }
  ];

  const SONGS = [
    {
      id: "hot-cross-buns", title: "1. Hot Cross Buns", bpm: 76, leadInBeats: 4,
      activeLanes: [0, 1, 2], endBeat: 20,
      notes: [
        { beat: 4.0, lane: 2, type: "glide", durBeats: 1.0 }, { beat: 5.0, lane: 1, type: "glide", durBeats: 1.0 },
        { beat: 6.0, lane: 0, type: "glide", durBeats: 2.0 }, { beat: 8.0, lane: 2, type: "glide", durBeats: 1.0 },
        { beat: 9.0, lane: 1, type: "glide", durBeats: 1.0 }, { beat: 10.0, lane: 0, type: "glide", durBeats: 2.0 },
        { beat: 12.0, lane: 0, type: "pop", durBeats: 0.5 },  { beat: 12.5, lane: 0, type: "pop", durBeats: 0.5 },
        { beat: 13.0, lane: 0, type: "pop", durBeats: 0.5 },  { beat: 13.5, lane: 0, type: "pop", durBeats: 0.5 },
        { beat: 14.0, lane: 1, type: "pop", durBeats: 0.5 },  { beat: 14.5, lane: 1, type: "pop", durBeats: 0.5 },
        { beat: 15.0, lane: 1, type: "pop", durBeats: 0.5 },  { beat: 15.5, lane: 1, type: "pop", durBeats: 0.5 },
        { beat: 16.0, lane: 2, type: "glide", durBeats: 1.0 },{ beat: 17.0, lane: 1, type: "glide", durBeats: 1.0 },
        { beat: 18.0, lane: 0, type: "glide", durBeats: 2.0 }
      ]
    },
    {
      id: "mary-lamb", title: "2. Mary Had a Little Lamb", bpm: 90, leadInBeats: 4,
      activeLanes: [0, 1, 2, 4], endBeat: 35,
      notes: [
        { beat: 4.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 5.0, lane: 1, type: "pop", durBeats: 1.0 },
        { beat: 6.0, lane: 0, type: "pop", durBeats: 1.0 }, { beat: 7.0, lane: 1, type: "pop", durBeats: 1.0 },
        { beat: 8.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 9.0, lane: 2, type: "pop", durBeats: 1.0 },
        { beat: 10.0, lane: 2, type: "glide", durBeats: 2.0 },
        { beat: 12.0, lane: 1, type: "pop", durBeats: 1.0 }, { beat: 13.0, lane: 1, type: "pop", durBeats: 1.0 },
        { beat: 14.0, lane: 1, type: "glide", durBeats: 2.0 },
        { beat: 16.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 17.0, lane: 4, type: "pop", durBeats: 1.0 },
        { beat: 18.0, lane: 4, type: "glide", durBeats: 2.0 },
        { beat: 20.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 21.0, lane: 1, type: "pop", durBeats: 1.0 },
        { beat: 22.0, lane: 0, type: "pop", durBeats: 1.0 }, { beat: 23.0, lane: 1, type: "pop", durBeats: 1.0 },
        { beat: 24.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 25.0, lane: 2, type: "pop", durBeats: 1.0 },
        { beat: 26.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 27.0, lane: 2, type: "pop", durBeats: 1.0 },
        { beat: 28.0, lane: 1, type: "pop", durBeats: 1.0 }, { beat: 29.0, lane: 1, type: "pop", durBeats: 1.0 },
        { beat: 30.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 31.0, lane: 1, type: "pop", durBeats: 1.0 },
        { beat: 32.0, lane: 0, type: "glide", durBeats: 3.0 }
      ]
    },
    {
      id: "ode-to-joy", title: "3. Ode to Joy", bpm: 92, leadInBeats: 4,
      activeLanes: [0, 1, 2, 3, 4], endBeat: 36,
      notes: [
        { beat: 4.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 5.0, lane: 2, type: "pop", durBeats: 1.0 },
        { beat: 6.0, lane: 3, type: "pop", durBeats: 1.0 }, { beat: 7.0, lane: 4, type: "pop", durBeats: 1.0 },
        { beat: 8.0, lane: 4, type: "pop", durBeats: 1.0 }, { beat: 9.0, lane: 3, type: "pop", durBeats: 1.0 },
        { beat: 10.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 11.0, lane: 1, type: "pop", durBeats: 1.0 },
        { beat: 12.0, lane: 0, type: "pop", durBeats: 1.0 }, { beat: 13.0, lane: 0, type: "pop", durBeats: 1.0 },
        { beat: 14.0, lane: 1, type: "pop", durBeats: 1.0 }, { beat: 15.0, lane: 2, type: "pop", durBeats: 1.0 },
        { beat: 16.0, lane: 2, type: "glide", durBeats: 1.5 }, { beat: 17.5, lane: 1, type: "pop", durBeats: 0.5 },
        { beat: 18.0, lane: 1, type: "glide", durBeats: 2.0 },
        { beat: 20.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 21.0, lane: 2, type: "pop", durBeats: 1.0 },
        { beat: 22.0, lane: 3, type: "pop", durBeats: 1.0 }, { beat: 23.0, lane: 4, type: "pop", durBeats: 1.0 },
        { beat: 24.0, lane: 4, type: "pop", durBeats: 1.0 }, { beat: 25.0, lane: 3, type: "pop", durBeats: 1.0 },
        { beat: 26.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 27.0, lane: 1, type: "pop", durBeats: 1.0 },
        { beat: 28.0, lane: 0, type: "pop", durBeats: 1.0 }, { beat: 29.0, lane: 0, type: "pop", durBeats: 1.0 },
        { beat: 30.0, lane: 1, type: "pop", durBeats: 1.0 }, { beat: 31.0, lane: 2, type: "pop", durBeats: 1.0 },
        { beat: 32.0, lane: 1, type: "glide", durBeats: 1.5 }, { beat: 33.5, lane: 0, type: "pop", durBeats: 0.5 },
        { beat: 34.0, lane: 0, type: "glide", durBeats: 2.0 }
      ]
    },
    {
      id: "twinkle", title: "4. Twinkle, Twinkle", bpm: 92, leadInBeats: 4,
      activeLanes: [0, 1, 2, 3, 4, 5], endBeat: 52,
      notes: [
        { beat: 4.0, lane: 0, type: "pop", durBeats: 1.0 }, { beat: 5.0, lane: 0, type: "pop", durBeats: 1.0 },
        { beat: 6.0, lane: 4, type: "pop", durBeats: 1.0 }, { beat: 7.0, lane: 4, type: "pop", durBeats: 1.0 },
        { beat: 8.0, lane: 5, type: "pop", durBeats: 1.0 }, { beat: 9.0, lane: 5, type: "pop", durBeats: 1.0 },
        { beat: 10.0, lane: 4, type: "glide", durBeats: 2.0 },
        { beat: 12.0, lane: 3, type: "pop", durBeats: 1.0 }, { beat: 13.0, lane: 3, type: "pop", durBeats: 1.0 },
        { beat: 14.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 15.0, lane: 2, type: "pop", durBeats: 1.0 },
        { beat: 16.0, lane: 1, type: "pop", durBeats: 1.0 }, { beat: 17.0, lane: 1, type: "pop", durBeats: 1.0 },
        { beat: 18.0, lane: 0, type: "glide", durBeats: 2.0 },
        { beat: 20.0, lane: 4, type: "pop", durBeats: 1.0 }, { beat: 21.0, lane: 4, type: "pop", durBeats: 1.0 },
        { beat: 22.0, lane: 3, type: "pop", durBeats: 1.0 }, { beat: 23.0, lane: 3, type: "pop", durBeats: 1.0 },
        { beat: 24.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 25.0, lane: 2, type: "pop", durBeats: 1.0 },
        { beat: 26.0, lane: 1, type: "glide", durBeats: 2.0 },
        { beat: 28.0, lane: 4, type: "pop", durBeats: 1.0 }, { beat: 29.0, lane: 4, type: "pop", durBeats: 1.0 },
        { beat: 30.0, lane: 3, type: "pop", durBeats: 1.0 }, { beat: 31.0, lane: 3, type: "pop", durBeats: 1.0 },
        { beat: 32.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 33.0, lane: 2, type: "pop", durBeats: 1.0 },
        { beat: 34.0, lane: 1, type: "glide", durBeats: 2.0 },
        { beat: 36.0, lane: 0, type: "pop", durBeats: 1.0 }, { beat: 37.0, lane: 0, type: "pop", durBeats: 1.0 },
        { beat: 38.0, lane: 4, type: "pop", durBeats: 1.0 }, { beat: 39.0, lane: 4, type: "pop", durBeats: 1.0 },
        { beat: 40.0, lane: 5, type: "pop", durBeats: 1.0 }, { beat: 41.0, lane: 5, type: "pop", durBeats: 1.0 },
        { beat: 42.0, lane: 4, type: "glide", durBeats: 2.0 },
        { beat: 44.0, lane: 3, type: "pop", durBeats: 1.0 }, { beat: 45.0, lane: 3, type: "pop", durBeats: 1.0 },
        { beat: 46.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 47.0, lane: 2, type: "pop", durBeats: 1.0 },
        { beat: 48.0, lane: 1, type: "pop", durBeats: 1.0 }, { beat: 49.0, lane: 1, type: "pop", durBeats: 1.0 },
        { beat: 50.0, lane: 0, type: "glide", durBeats: 2.0 }
      ]
    },
    {
      id: "pop-reef-bounce", title: "5. Pop Reef Bounce", bpm: 92, leadInBeats: 4,
      activeLanes: [0, 1, 2, 4, 5, 7], endBeat: 29,
      notes: [
        { beat: 4.0, lane: 0, type: "pop", durBeats: 0.5 }, { beat: 4.5, lane: 2, type: "pop", durBeats: 0.5 },
        { beat: 5.0, lane: 4, type: "pop", durBeats: 0.5 }, { beat: 5.5, lane: 2, type: "pop", durBeats: 0.5 },
        { beat: 6.0, lane: 4, type: "glide", durBeats: 2.0 },
        { beat: 8.0, lane: 5, type: "pop", durBeats: 0.5 }, { beat: 8.5, lane: 4, type: "pop", durBeats: 0.5 },
        { beat: 9.0, lane: 2, type: "pop", durBeats: 0.5 }, { beat: 9.5, lane: 1, type: "pop", durBeats: 0.5 },
        { beat: 10.0, lane: 0, type: "glide", durBeats: 2.0 },
        { beat: 12.0, lane: 4, type: "pop", durBeats: 1.0 }, { beat: 13.0, lane: 4, type: "pop", durBeats: 1.0 },
        { beat: 14.0, lane: 5, type: "glide", durBeats: 2.0 },
        { beat: 16.0, lane: 2, type: "pop", durBeats: 1.0 }, { beat: 17.0, lane: 1, type: "pop", durBeats: 1.0 },
        { beat: 18.0, lane: 0, type: "glide", durBeats: 2.0 },
        { beat: 20.0, lane: 0, type: "pop", durBeats: 0.5 }, { beat: 20.5, lane: 2, type: "pop", durBeats: 0.5 },
        { beat: 21.0, lane: 4, type: "pop", durBeats: 0.5 }, { beat: 21.5, lane: 7, type: "pop", durBeats: 0.5 },
        { beat: 22.0, lane: 7, type: "glide", durBeats: 2.0 },
        { beat: 24.0, lane: 5, type: "glide", durBeats: 1.0 }, { beat: 25.0, lane: 4, type: "glide", durBeats: 1.0 },
        { beat: 26.0, lane: 2, type: "pop", durBeats: 0.5 }, { beat: 26.5, lane: 1, type: "pop", durBeats: 0.5 },
        { beat: 27.0, lane: 0, type: "glide", durBeats: 2.0 }
      ]
    },
    {
      id: "tide-finale", title: "6. Tide Finale", bpm: 92, leadInBeats: 4,
      activeLanes: [0, 1, 2, 3, 4, 5, 6, 7], endBeat: 36,
      notes: [
        { beat: 4.0, lane: 0, type: "glide", durBeats: 1.0 }, { beat: 5.0, lane: 1, type: "glide", durBeats: 1.0 },
        { beat: 6.0, lane: 2, type: "glide", durBeats: 1.0 }, { beat: 7.0, lane: 3, type: "glide", durBeats: 1.0 },
        { beat: 8.0, lane: 4, type: "pop", durBeats: 0.5 },   { beat: 8.5, lane: 4, type: "pop", durBeats: 0.5 },
        { beat: 9.0, lane: 5, type: "pop", durBeats: 1.0 },   { beat: 10.0, lane: 6, type: "glide", durBeats: 2.0 },
        { beat: 12.0, lane: 7, type: "pop", durBeats: 0.5 },  { beat: 12.5, lane: 6, type: "pop", durBeats: 0.5 },
        { beat: 13.0, lane: 5, type: "pop", durBeats: 0.5 },  { beat: 13.5, lane: 4, type: "pop", durBeats: 0.5 },
        { beat: 14.0, lane: 2, type: "glide", durBeats: 2.0 },
        { beat: 16.0, lane: 3, type: "pop", durBeats: 1.0 },  { beat: 17.0, lane: 1, type: "pop", durBeats: 1.0 },
        { beat: 18.0, lane: 0, type: "glide", durBeats: 2.0 },
        { beat: 20.0, lane: 0, type: "pop", durBeats: 0.5 },  { beat: 20.5, lane: 2, type: "pop", durBeats: 0.5 },
        { beat: 21.0, lane: 4, type: "pop", durBeats: 0.5 },  { beat: 21.5, lane: 6, type: "pop", durBeats: 0.5 },
        { beat: 22.0, lane: 7, type: "glide", durBeats: 2.0 },
        { beat: 24.0, lane: 6, type: "glide", durBeats: 1.0 },{ beat: 25.0, lane: 5, type: "glide", durBeats: 1.0 },
        { beat: 26.0, lane: 4, type: "pop", durBeats: 1.0 },  { beat: 27.0, lane: 2, type: "pop", durBeats: 1.0 },
        { beat: 28.0, lane: 3, type: "pop", durBeats: 0.5 },  { beat: 28.5, lane: 4, type: "pop", durBeats: 0.5 },
        { beat: 29.0, lane: 5, type: "pop", durBeats: 0.5 },  { beat: 29.5, lane: 6, type: "pop", durBeats: 0.5 },
        { beat: 30.0, lane: 7, type: "glide", durBeats: 1.0 },{ beat: 31.0, lane: 4, type: "pop", durBeats: 1.0 },
        { beat: 32.0, lane: 2, type: "glide", durBeats: 1.0 },{ beat: 33.0, lane: 1, type: "glide", durBeats: 1.0 },
        { beat: 34.0, lane: 0, type: "glide", durBeats: 2.0 }
      ]
    }
  ];

  const STUDIO_PRESETS = {
    hotcross: "80-0-0-cCbBaAAAcCbBaAAA",
    twinkle:  "92-0-1-0.0.4.4.5.5.eE..",
    spooky:   "88-1-2-0.2.4.cC2.5.4.aA"
  };

  // DOM references
  const canvas = document.getElementById("tide-canvas");
  const ctx = canvas.getContext("2d");
  const modeWaveBtn = document.getElementById("mode-wave-btn");
  const modeStudioBtn = document.getElementById("mode-studio-btn");
  const tideBtn = document.getElementById("tide-btn");
  const songsBtn = document.getElementById("songs-btn");
  const starPill = document.getElementById("star-pill");
  const soundBtn = document.getElementById("sound-btn");

  const skyPillBar = document.getElementById("sky-pill-bar");
  const prevSongBtn = document.getElementById("prev-song-btn");
  const playSongBtn = document.getElementById("play-song-btn");
  const nextSongBtn = document.getElementById("next-song-btn");
  const retryInlineBtn = document.getElementById("retry-inline-btn");
  const livePctChip = document.getElementById("live-pct-chip");

  const studioBar = document.getElementById("studio-bar");
  const stPlayBtn = document.getElementById("st-play-btn");
  const stBpmRange = document.getElementById("st-bpm-range");
  const stBpmVal = document.getElementById("st-bpm-val");
  const voicePills = Array.from(document.querySelectorAll(".st-pill"));
  const stPresetSel = document.getElementById("st-preset-sel");
  const stClearBtn = document.getElementById("st-clear-btn");
  const songCodeInput = document.getElementById("song-code-input");
  const stShareBtn = document.getElementById("st-share-btn");
  const stLoadBtn = document.getElementById("st-load-btn");
  const stFeedback = document.getElementById("st-feedback");

  const resultModal = document.getElementById("result-modal");
  const resBadge = document.getElementById("res-badge");
  const resTitle = document.getElementById("res-title");
  const resStars = document.getElementById("res-stars");
  const resSub = document.getElementById("res-sub");
  const resUnlocks = document.getElementById("res-unlocks");
  const resFlipBtn = document.getElementById("res-flip-btn");
  const resRetryBtn = document.getElementById("res-retry-btn");
  const resNextBtn = document.getElementById("res-next-btn");

  const songsModal = document.getElementById("songs-modal");
  const closeSongsBtn = document.getElementById("close-songs-btn");
  const songsGrid = document.getElementById("songs-grid");
  const cosmeticsGrid = document.getElementById("cosmetics-grid");
  const cardsGrid = document.getElementById("cards-grid");

  // Save data
  let saveData = loadSave();

  function defaultSave() {
    return {
      songStars: {},
      cards: [],
      cosmetic: "none",
      mood: "sunny",
      muted: false
    };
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
    } catch (_err) { /* ignore */ }
  }

  function totalStars() {
    return Object.values(saveData.songStars || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function yForLane(lane) {
    return TOP_Y + (LANE_COUNT - 1 - lane) * LANE_STEP;
  }

  function floatLaneForY(y) {
    return clamp(LANE_COUNT - 1 - (y - TOP_Y) / LANE_STEP, 0, LANE_COUNT - 1);
  }

  function laneFreq(floatLane, mood) {
    const key = mood === "spooky" ? "minFreq" : "majFreq";
    const nearest = Math.round(floatLane);
    // Honest pitch rule: only snap within +-0.45 lane; otherwise continuous log interpolation!
    if (Math.abs(floatLane - nearest) <= 0.45) {
      return LANES[clamp(nearest, 0, 7)][key];
    }
    const lo = clamp(Math.floor(floatLane), 0, 7);
    const hi = clamp(Math.ceil(floatLane), 0, 7);
    if (lo === hi) return LANES[lo][key];
    const t = floatLane - lo;
    return LANES[lo][key] * Math.pow(LANES[hi][key] / LANES[lo][key], t);
  }

  // --- Warm 3-Voice Web Audio Synthesizer + 4/4 Chord Bed ---
  let audioCtx = null;
  let compressor = null;
  let masterGain = null;
  let noiseBuf = null;
  let whale = null; // continuous singing voice
  let currentVoiceIdx = 0; // 0 Whale, 1 Marimba, 2 Jelly

  function ensureAudio() {
    if (saveData.muted) return null;
    try {
      if (!audioCtx) {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return null;
        audioCtx = new Ctor();
        compressor = audioCtx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-14, audioCtx.currentTime);
        compressor.ratio.setValueAtTime(3, audioCtx.currentTime);
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0.55, audioCtx.currentTime);
        compressor.connect(masterGain);
        masterGain.connect(audioCtx.destination);

        const len = Math.floor(audioCtx.sampleRate * 0.08);
        noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      if (!whale) {
        const o1 = audioCtx.createOscillator();
        const o2 = audioCtx.createOscillator();
        const lfo = audioCtx.createOscillator();
        const lfoGain = audioCtx.createGain();
        const g1 = audioCtx.createGain();
        const g2 = audioCtx.createGain();
        const lp = audioCtx.createBiquadFilter();
        const env = audioCtx.createGain();

        o1.type = "triangle"; o2.type = "sine";
        lfo.type = "sine"; lfo.frequency.setValueAtTime(5.2, audioCtx.currentTime);
        lfoGain.gain.setValueAtTime(0, audioCtx.currentTime);
        g1.gain.setValueAtTime(0.65, audioCtx.currentTime);
        g2.gain.setValueAtTime(0.25, audioCtx.currentTime); // true sub-octave warmth!
        lp.type = "lowpass"; lp.Q.setValueAtTime(2.2, audioCtx.currentTime);
        lp.frequency.setValueAtTime(1200, audioCtx.currentTime);
        env.gain.setValueAtTime(0, audioCtx.currentTime);

        lfo.connect(lfoGain);
        lfoGain.connect(o1.frequency);
        o1.connect(g1); g1.connect(lp);
        o2.connect(g2); g2.connect(lp);
        lp.connect(env); env.connect(compressor);

        o1.start(); o2.start(); lfo.start();
        whale = { o1, o2, lfoGain, lp, env, active: false };
      }
      return audioCtx;
    } catch (_err) {
      return null;
    }
  }

  function updateWhaleSynth(freq, singing, heldMs) {
    if (!audioCtx || !whale) return;
    const now = audioCtx.currentTime;
    if (saveData.muted || !singing) {
      whale.env.gain.setTargetAtTime(0, now, 0.03);
      whale.lfoGain.gain.setTargetAtTime(0, now, 0.03);
      whale.active = false;
      return;
    }
    whale.o1.frequency.setTargetAtTime(freq, now, 0.018);
    whale.o2.frequency.setTargetAtTime(freq * 0.5, now, 0.018); // true sub-octave!
    const cutoff = clamp(freq * 2.4 + 280, 600, 2600);
    whale.lp.frequency.setTargetAtTime(cutoff, now, 0.03);
    const vibDepth = heldMs > 180 ? freq * 0.005 : 0;
    whale.lfoGain.gain.setTargetAtTime(vibDepth, now, 0.08);
    if (!whale.active) {
      whale.env.gain.cancelScheduledValues(now);
      whale.env.gain.setValueAtTime(whale.env.gain.value, now);
      whale.env.gain.linearRampToValueAtTime(0.22, now + 0.018);
      whale.active = true;
    }
  }

  function playNoteVoice(voiceIdx, freq, durSec, gainVal) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const vol = gainVal || 0.2;
    try {
      if (voiceIdx === 1) {
        // Marimba
        const o1 = ac.createOscillator();
        const o2 = ac.createOscillator();
        const g1 = ac.createGain();
        const g2 = ac.createGain();
        o1.type = "sine"; o2.type = "triangle";
        o1.frequency.setValueAtTime(freq, now);
        o2.frequency.setValueAtTime(freq * 4, now);
        g1.gain.setValueAtTime(0.001, now);
        g1.gain.linearRampToValueAtTime(vol * 0.85, now + 0.006);
        g1.gain.exponentialRampToValueAtTime(0.001, now + Math.max(0.22, durSec));
        g2.gain.setValueAtTime(vol * 0.22, now);
        g2.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
        o1.connect(g1); g1.connect(compressor);
        o2.connect(g2); g2.connect(compressor);
        o1.start(now); o2.start(now);
        o1.stop(now + Math.max(0.26, durSec + 0.04));
        o2.stop(now + 0.06);
      } else if (voiceIdx === 2) {
        // Jelly shimmer bell
        const o1 = ac.createOscillator();
        const o2 = ac.createOscillator();
        const lp = ac.createBiquadFilter();
        const g = ac.createGain();
        o1.type = "sine"; o2.type = "sine";
        o1.frequency.setValueAtTime(freq, now);
        o2.frequency.setValueAtTime(freq * 2.004, now);
        lp.type = "lowpass"; lp.frequency.setValueAtTime(1600, now); lp.Q.setValueAtTime(1.5, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(vol * 0.5, now + 0.024);
        g.gain.exponentialRampToValueAtTime(0.001, now + Math.max(0.32, durSec + 0.14));
        o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(compressor);
        o1.start(now); o2.start(now);
        o1.stop(now + Math.max(0.36, durSec + 0.18));
        o2.stop(now + Math.max(0.36, durSec + 0.18));
      } else {
        // One-shot Whale pulse
        const o1 = ac.createOscillator();
        const o2 = ac.createOscillator();
        const lp = ac.createBiquadFilter();
        const g = ac.createGain();
        o1.type = "triangle"; o2.type = "sine";
        o1.frequency.setValueAtTime(freq, now);
        o2.frequency.setValueAtTime(freq * 0.5, now);
        lp.type = "lowpass"; lp.frequency.setValueAtTime(clamp(freq * 2.4 + 280, 600, 2600), now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(vol * 0.65, now + 0.018);
        g.gain.setTargetAtTime(0.001, now + Math.max(0.06, durSec - 0.04), 0.035);
        o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(compressor);
        o1.start(now); o2.start(now);
        o1.stop(now + durSec + 0.18);
        o2.stop(now + durSec + 0.18);
      }
    } catch (_err) { /* ignore */ }
  }

  function playBeatAccompaniment(beatInBar, mood, bpm) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const beatDur = 60 / bpm;
    try {
      // Soft woodblock/bubble tick
      const src = ac.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ac.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(beatInBar === 0 ? 880 : 620, now);
      bp.Q.setValueAtTime(4, now);
      const ng = ac.createGain();
      ng.gain.setValueAtTime(beatInBar === 0 ? 0.08 : 0.042, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
      src.connect(bp); bp.connect(ng); ng.connect(compressor);
      src.start(now); src.stop(now + 0.045);

      if (beatInBar === 0) {
        // Tonic bass C3
        const bass = ac.createOscillator();
        const bg = ac.createGain();
        bass.type = "sine";
        bass.frequency.setValueAtTime(130.81, now);
        bg.gain.setValueAtTime(0.001, now);
        bg.gain.linearRampToValueAtTime(0.095, now + 0.02);
        bg.gain.exponentialRampToValueAtTime(0.001, now + Math.min(0.65, beatDur * 1.4));
        bass.connect(bg); bg.connect(compressor);
        bass.start(now); bass.stop(now + Math.min(0.7, beatDur * 1.5));

        // Sustained C Maj / C Min pad chord
        const chord = mood === "spooky" ? [130.81, 155.56, 196.0] : [130.81, 164.81, 196.0];
        const lp = ac.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(mood === "spooky" ? 540 : 650, now);
        const cg = ac.createGain();
        cg.gain.setValueAtTime(0.001, now);
        cg.gain.linearRampToValueAtTime(0.044, now + 0.08);
        cg.gain.setTargetAtTime(0.001, now + beatDur * 3.5, 0.14);
        lp.connect(cg); cg.connect(compressor);
        chord.forEach((f) => {
          const o = ac.createOscillator();
          o.type = "triangle";
          o.frequency.setValueAtTime(f, now);
          o.connect(lp);
          o.start(now);
          o.stop(now + beatDur * 4.2);
        });
      }
    } catch (_err) { /* ignore */ }
  }

  function playResultChime(stars) {
    if (stars === 0) {
      playNoteVoice(0, 261.63, 0.2, 0.16);
      window.setTimeout(() => playNoteVoice(0, 196.0, 0.3, 0.14), 160);
      return;
    }
    const notes = saveData.mood === "spooky"
      ? (stars === 3 ? [261.63, 311.13, 392.0, 523.25] : [261.63, 311.13, 392.0])
      : (stars === 3 ? [261.63, 329.63, 392.0, 523.25] : [261.63, 329.63, 392.0]);
    notes.forEach((f, idx) => window.setTimeout(() => playNoteVoice(1, f, 0.25, 0.18), idx * 80));
  }

  function playMoodFlipChime(mood) {
    const notes = mood === "spooky" ? [261.63, 311.13, 392.0] : [261.63, 329.63, 392.0];
    notes.forEach((f, idx) => window.setTimeout(() => playNoteVoice(2, f, 0.22, 0.15), idx * 65));
  }

  // --- Single Source of Truth Input State Machine ---
  const input = {
    activePointerId: null,
    pointerSinging: false,
    keySinging: false,
    activePressId: 0,
    pressStartMs: 0,
    pressFloatLane: 3,
    latchedPopNote: null,
    targetY: yForLane(3),
    whaleY: yForLane(3),
    snapRemainingMs: 0,
    keyRepeatTimer: null,
    keyHeldDir: 0
  };

  function isSinging() {
    return input.pointerSinging || input.keySinging;
  }

  // --- App Mode & Runtime State ---
  let mode = "wave"; // "wave" | "studio"
  let waveState = "freeplay"; // "freeplay" | "playing" | "encore" | "result"
  let songIdx = 0;
  let activeNotes = [];
  let songTimeMs = 0;
  let lastBeatTriggered = -1;
  let score = 0;
  let lastClearInfo = null; // { songIdx, stars, mood }
  let simTime = 0;
  let ribbonTrail = []; // { x, y, color, singing }
  let particles = [];
  let popups = [];
  let bubbles = Array.from({ length: 22 }, () => ({
    x: Math.random() * LOGICAL_W, y: Math.random() * LOGICAL_H, r: 2 + Math.random() * 4.5, spd: 18 + Math.random() * 28
  }));
  let squash = 0;

  // Ribbon Studio state (16 steps = 2 bars of 4/4)
  const studio = {
    bpm: 92,
    playing: false,
    step: 0,
    accMs: 0,
    cells: Array.from({ length: STUDIO_STEPS }, () => null), // null | { lane, kind: "pop"|"start"|"cont" }
    dragging: false,
    dragPointerId: null,
    lastCol: -1
  };

  function loadStudioCode(code) {
    if (typeof code !== "string") return false;
    if (code.length > 64) return false;
    // Allow pasting raw "80-0-0-..." OR full "...#song=80-0-0-..."
    const stripped = (code.includes("#song=") ? code.slice(code.indexOf("#song=") + 6) : code).trim();
    const m = /^(\d{2,3})-([01])-([012])-([.0-7a-hA-H]{16})$/.exec(stripped);
    if (!m) return false;
    const bpm = Number(m[1]);
    if (!Number.isInteger(bpm) || bpm < 70 || bpm > 130) return false;
    const moodVal = m[2] === "1" ? "spooky" : "sunny";
    const voiceVal = Number(m[3]);
    const chars = m[4].split("");

    const parsed = [];
    for (let i = 0; i < STUDIO_STEPS; i++) {
      const ch = chars[i];
      if (ch === ".") {
        parsed.push(null);
      } else if (ch >= "0" && ch <= "7") {
        parsed.push({ lane: Number(ch), kind: "pop" });
      } else if (ch >= "a" && ch <= "h") {
        parsed.push({ lane: ch.charCodeAt(0) - 97, kind: "start" });
      } else {
        // Uppercase A-H continuation; safely normalize orphan continuations to lowercase start!
        const lane = ch.charCodeAt(0) - 65;
        const prev = i > 0 ? parsed[i - 1] : null;
        const kind = prev && (prev.kind === "start" || prev.kind === "cont") ? "cont" : "start";
        parsed.push({ lane, kind });
      }
    }

    studio.bpm = bpm;
    saveData.mood = moodVal;
    currentVoiceIdx = voiceVal;
    studio.cells = parsed;
    stBpmRange.value = String(bpm);
    stBpmVal.textContent = String(bpm);
    voicePills.forEach((b) => b.classList.toggle("active", Number(b.dataset.voice) === voiceVal));
    updateTopbarUi();
    return true;
  }

  function encodeStudioCode() {
    const seq = studio.cells.map((cell, i) => {
      if (!cell) return ".";
      if (cell.kind === "pop") return String(cell.lane);
      if (cell.kind === "start" || i === 0 || !studio.cells[i - 1] || studio.cells[i - 1].kind === "pop") {
        return String.fromCharCode(97 + cell.lane);
      }
      return String.fromCharCode(65 + cell.lane);
    }).join("");
    return `${studio.bpm}-${saveData.mood === "spooky" ? 1 : 0}-${currentVoiceIdx}-${seq}`;
  }

  function anyModalOpen() {
    return !songsModal.classList.contains("hidden") || !resultModal.classList.contains("hidden");
  }

  function blurActiveControl() {
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
  }

  function startSingPress() {
    const now = performance.now();
    input.activePressId += 1;
    input.pressStartMs = now;
    input.pressFloatLane = floatLaneForY(input.whaleY);
    squash = 0.28;
    ensureAudio();

    if (mode === "wave" && waveState === "playing") {
      // Anti-hold Bubble-Pop latching: ONLY a fresh press can latch a pending pop!
      let best = null;
      for (let i = 0; i < activeNotes.length; i++) {
        const n = activeNotes[i];
        if (n.type !== "pop" || n.state !== "pending") continue;
        if (Math.abs(songTimeMs - n.startMs) <= 180 && Math.abs(input.pressFloatLane - n.lane) <= 0.55) {
          if (!best || n.startMs < best.startMs) best = n;
        }
      }
      if (best) {
        best.state = "latched";
        best.latchPressId = input.activePressId;
        best.latchTimeMs = now;
        input.latchedPopNote = best;
      }
    }
  }

  function endSingPress() {
    const now = performance.now();
    if (input.latchedPopNote && input.latchedPopNote.state === "latched") {
      const n = input.latchedPopNote;
      const heldMs = now - n.latchTimeMs;
      if (heldMs <= n.maxReleaseMs) {
        finalizePop(n, "hit");
      } else {
        finalizePop(n, "partial");
      }
    }
    input.latchedPopNote = null;
  }

  function forceReleaseAll() {
    if (input.activePointerId !== null) {
      try { canvas.releasePointerCapture(input.activePointerId); } catch (_err) { /* ignore */ }
    }
    input.activePointerId = null;
    input.pointerSinging = false;
    input.keySinging = false;
    studio.dragging = false;
    studio.dragPointerId = null;
    if (input.keyRepeatTimer) {
      window.clearTimeout(input.keyRepeatTimer);
      window.clearInterval(input.keyRepeatTimer);
      input.keyRepeatTimer = null;
    }
    input.keyHeldDir = 0;
    endSingPress();
    updateWhaleSynth(261.63, false, 0);
  }

  function finalizePop(n, outcome) {
    if (n.scored) return;
    n.scored = true;
    n.state = outcome;
    const ny = yForLane(n.lane);
    if (outcome === "hit") {
      n.credit = 1.0;
      score += 100;
      spawnBurst(WHALE_X + 26, ny, LANES[n.lane].color, 10);
      popup(WHALE_X + 26, ny - 24, "POP!", "#fef08a");
    } else if (outcome === "partial") {
      n.credit = 0.25;
      score += 25;
      popup(WHALE_X + 26, ny - 24, "Too long!", "#cbd5e1");
    } else {
      n.credit = 0;
      popup(WHALE_X + 20, ny - 24, "Missed", "#fda4af");
    }
  }

  function finalizeGlide(n) {
    if (n.scored) return;
    n.scored = true;
    const cov = clamp(n.sungMs / Math.max(1, n.evalDurMs), 0, 1);
    n.hitRatio = cov;
    const ny = yForLane(n.lane);
    if (cov >= 0.75) {
      n.state = "hit";
      n.credit = 1.0;
      score += 120;
      spawnBurst(WHALE_X + 20, ny, "#fef08a", 12);
      popup(WHALE_X + 20, ny - 26, "SMOOTH!", "#6ee7b7");
    } else if (cov >= 0.40) {
      n.state = "partial";
      n.credit = cov;
      score += Math.round(90 * cov);
      popup(WHALE_X + 20, ny - 26, "Almost!", "#fde68a");
    } else {
      n.state = "missed";
      n.credit = 0;
    }
  }

  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 55 + Math.random() * 145;
      particles.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 15,
        life: 0.45 + Math.random() * 0.25, maxLife: 0.7, color
      });
    }
  }

  function popup(x, y, text, color) {
    popups.push({ x, y, text, color, life: 0.75, maxLife: 0.75 });
  }

  function buildActiveNotes(song) {
    const msPerBeat = 60000 / song.bpm;
    return song.notes.map((raw, idx) => {
      const next = song.notes[idx + 1];
      const startMs = raw.beat * msPerBeat;
      const durMs = raw.durBeats * msPerBeat;
      const endMs = startMs + durMs;
      const nextGapMs = next ? (next.beat * msPerBeat - startMs) : 1000;
      // PM Tweak #1: Breath tail if glide is immediately followed by a pop at endMs!
      const trimTail = raw.type === "glide" && next && next.type === "pop" && Math.abs(next.beat - (raw.beat + raw.durBeats)) <= 0.05;
      const tailTrimMs = trimTail ? Math.min(110, durMs * 0.12) : 0;
      return {
        id: idx,
        beat: raw.beat,
        lane: raw.lane,
        type: raw.type,
        durBeats: raw.durBeats,
        startMs,
        durMs,
        endMs,
        evalDurMs: durMs - tailTrimMs,
        trimPx: trimTail ? 18 : 0,
        // PM Tweak #3: Slightly kinder slow-song release cap while still catching holds
        maxReleaseMs: Math.min(340, Math.max(180, nextGapMs - 25)),
        state: "pending", // "pending" | "latched" | "hit" | "partial" | "missed"
        scored: false,
        sungMs: 0,
        gapGraceMs: 0,
        broken: false,
        credit: 0
      };
    });
  }

  function startSong(idx, isEncore) {
    songIdx = clamp(idx, 0, SONGS.length - 1);
    const song = SONGS[songIdx];
    activeNotes = buildActiveNotes(song);
    songTimeMs = 0;
    lastBeatTriggered = -1;
    score = 0;
    ribbonTrail = [];
    particles = [];
    popups = [];
    input.latchedPopNote = null;
    resultModal.classList.add("hidden");
    songsModal.classList.add("hidden");
    waveState = isEncore ? "encore" : "playing";
    // Start Pip gently near song's opening lane!
    input.targetY = yForLane(song.notes[0].lane);
    input.whaleY = input.targetY;
    ensureAudio();
    updateTopbarUi();
  }

  function finishSong() {
    if (window.GamePadGoals) window.GamePadGoals.unlock("song-tide", "finish_song");
    const wasEncore = waveState === "encore";
    waveState = "result";
    updateWhaleSynth(261.63, false, 0);

    if (wasEncore) {
      // Mood-flip Encore finished: unlock Major vs Minor if prior run had >= 1★!
      const unlocked = [];
      if (lastClearInfo && lastClearInfo.stars >= 1 && !saveData.cards.includes("mood")) {
        saveData.cards.push("mood");
        persistSave();
        unlocked.push("Major vs. Minor");
      }
      resBadge.textContent = `ENCORE REPLAY • ${saveData.mood === "spooky" ? "☾ SPOOKY" : "☀ SUNNY"}`;
      resTitle.textContent = saveData.mood === "spooky" ? "Spooky Version!" : "Sunny Version!";
      resStars.textContent = saveData.mood === "spooky" ? "☾ ☾ ☾" : "☀ ☀ ☀";
      resSub.textContent = "Notice how E♭, A♭, and B♭ flipped the whole song's mood!";
      if (unlocked.length) {
        resUnlocks.classList.remove("hidden");
        resUnlocks.textContent = `Discovery Card Unlocked: ${unlocked.join(", ")}`;
      } else {
        resUnlocks.classList.add("hidden");
      }
      const nextMoodLabel = saveData.mood === "spooky" ? "Hear it Sunny! ☀" : "Hear it Spooky! ☾";
      resFlipBtn.textContent = nextMoodLabel;
      resRetryBtn.textContent = "Play Song";
      resNextBtn.textContent = songIdx + 1 < SONGS.length ? "Next Song" : "Play Again";
      resultModal.classList.remove("hidden");
      updateTopbarUi();
      return;
    }

    // Standard graded run
    const total = Math.max(1, activeNotes.length);
    const totalCredit = activeNotes.reduce((sum, n) => sum + n.credit, 0);
    const pct = Math.round((totalCredit / total) * 100);
    const stars = pct >= 90 ? 3 : pct >= 75 ? 2 : pct >= 50 ? 1 : 0;

    const prevStars = saveData.songStars[SONGS[songIdx].id] || 0;
    const prevTotalStars = totalStars();
    const newUnlocks = [];

    if (stars >= 1) {
      if (stars > prevStars) saveData.songStars[SONGS[songIdx].id] = stars;

      // PM Tweak #2: Staccato card strictly counts "hit" pops only!
      const pops = activeNotes.filter((n) => n.type === "pop");
      const popHits = pops.filter((n) => n.state === "hit").length;
      if (pops.length > 0 && popHits / pops.length >= 0.80 && !saveData.cards.includes("staccato")) {
        saveData.cards.push("staccato");
        newUnlocks.push("Staccato (Short Pop)");
      }

      const glides = activeNotes.filter((n) => n.type === "glide");
      const avgGlideCov = glides.length > 0
        ? glides.reduce((s, n) => s + clamp(n.sungMs / Math.max(1, n.evalDurMs), 0, 1), 0) / glides.length
        : 0;
      if (glides.length > 0 && avgGlideCov >= 0.75 && !saveData.cards.includes("legato")) {
        saveData.cards.push("legato");
        newUnlocks.push("Legato (Smooth Glide)");
      }

      if ((songIdx === 0 || songIdx === 1) && stars >= 2 && !saveData.cards.includes("contour")) {
        saveData.cards.push("contour");
        newUnlocks.push("Pitch Contour");
      }
      if ((songIdx === 3 || songIdx === 5) && stars >= 2 && !saveData.cards.includes("steps")) {
        saveData.cards.push("Steps & Leaps");
      }
      if (saveData.mood === "spooky" && !saveData.cards.includes("mood")) {
        saveData.cards.push("mood");
        newUnlocks.push("Major vs. Minor");
      }

      const nextTotalStars = totalStars();
      COSMETICS.forEach((c) => {
        if (c.req > 0 && prevTotalStars < c.req && nextTotalStars >= c.req) {
          newUnlocks.push(`New Look: ${c.name}!`);
        }
      });
      persistSave();
    }

    lastClearInfo = { songIdx, stars, mood: saveData.mood };
    playResultChime(stars);
    if (stars >= 2) spawnBurst(400, 220, "#fef08a", 24);

    resBadge.textContent = SONGS[songIdx].title.toUpperCase();
    resTitle.textContent = stars === 3 ? "Wave Master!" : stars === 2 ? "Great Melody!" : stars === 1 ? "Nice Splash!" : "Try Again!";
    resStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    resSub.textContent = `${pct}% accuracy • ${score} pts` + (stars === 0 ? " — Sing actively on the glowing notes!" : "");
    if (newUnlocks.length) {
      resUnlocks.classList.remove("hidden");
      resUnlocks.textContent = `Unlocked: ${newUnlocks.join(" • ")}`;
    } else {
      resUnlocks.classList.add("hidden");
    }
    resFlipBtn.textContent = saveData.mood === "sunny" ? "Hear it Spooky! ☾" : "Hear it Sunny! ☀";
    resRetryBtn.textContent = stars === 0 ? "Retry Song" : "Retry";
    resNextBtn.textContent = songIdx + 1 < SONGS.length ? "Next Song" : "Song List";
    resultModal.classList.remove("hidden");
    updateTopbarUi();
  }

  function updateTopbarUi() {
    modeWaveBtn.classList.toggle("active", mode === "wave");
    modeWaveBtn.setAttribute("aria-selected", String(mode === "wave"));
    modeStudioBtn.classList.toggle("active", mode === "studio");
    modeStudioBtn.setAttribute("aria-selected", String(mode === "studio"));

    const isSpooky = saveData.mood === "spooky";
    tideBtn.textContent = isSpooky ? "☾ Spooky" : "☀ Sunny";
    tideBtn.className = "tb-btn " + (isSpooky ? "tide-moon" : "tide-sun");
    starPill.textContent = `${totalStars()}/18★`;
    soundBtn.textContent = saveData.muted ? "Muted" : "Sound";
    soundBtn.setAttribute("aria-pressed", String(!saveData.muted));

    skyPillBar.classList.toggle("hidden", mode !== "wave");
    studioBar.classList.toggle("hidden", mode !== "studio");

    const playingSong = waveState === "playing" || waveState === "encore";
    playSongBtn.textContent = playingSong
      ? (waveState === "encore" ? `♫ ${SONGS[songIdx].title}` : SONGS[songIdx].title)
      : `▶ Play: ${SONGS[songIdx].title}`;
    retryInlineBtn.classList.toggle("hidden", !playingSong);
    livePctChip.classList.toggle("hidden", waveState !== "playing");
  }

  function toggleMood() {
    if (window.GamePadGoals) window.GamePadGoals.unlock("song-tide", "flip_mood");
    saveData.mood = saveData.mood === "sunny" ? "spooky" : "sunny";
    persistSave();
    updateTopbarUi();
    playMoodFlipChime(saveData.mood);
  }

  // --- Simulation Step ---
  function step(dt) {
    const dtMs = dt * 1000;
    simTime += dt;
    squash = Math.max(0, squash - dt * 2.2);

    bubbles.forEach((b) => {
      b.y -= b.spd * dt;
      if (b.y < -8) { b.y = LOGICAL_H + 8; b.x = Math.random() * LOGICAL_W; }
    });
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt;
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.life -= dt; pop.y -= 28 * dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    // Fast <=80ms snap toward targetY
    if (input.snapRemainingMs > 0) {
      input.snapRemainingMs = Math.max(0, input.snapRemainingMs - dtMs);
      input.whaleY += (input.targetY - input.whaleY) * Math.min(1, dt * 36);
    } else {
      input.whaleY += (input.targetY - input.whaleY) * Math.min(1, dt * 18);
    }

    if (mode === "studio") {
      updateWhaleSynth(261.63, false, 0);
      if (studio.playing) {
        const stepMs = (60000 / studio.bpm) * 0.5;
        studio.accMs += dtMs;
        if (studio.accMs >= stepMs) {
          studio.accMs -= stepMs;
          const idx = studio.step;
          if (idx % 8 === 0) playBeatAccompaniment(0, saveData.mood, studio.bpm);
          else if (idx % 2 === 0) playBeatAccompaniment((idx / 2) % 4, saveData.mood, studio.bpm);

          const cell = studio.cells[idx];
          if (cell) {
            input.targetY = yForLane(cell.lane);
            input.whaleY = input.targetY;
            const freq = laneFreq(cell.lane, saveData.mood);
            if (cell.kind === "pop") {
              playNoteVoice(currentVoiceIdx, freq, stepMs / 1000 * 0.6, 0.22);
              spawnBurst(studioColX(idx), yForLane(cell.lane), LANES[cell.lane].color, 5);
            } else if (cell.kind === "start") {
              let span = 1;
              while (idx + span < STUDIO_STEPS && studio.cells[idx + span] && studio.cells[idx + span].kind === "cont") span += 1;
              playNoteVoice(currentVoiceIdx, freq, (stepMs / 1000) * span * 0.94, 0.22);
              spawnBurst(studioColX(idx), yForLane(cell.lane), "#fef08a", 6);
            }
            squash = 0.22;
          }
          studio.step = (studio.step + 1) % STUDIO_STEPS;
        }
      }
      return;
    }

    // --- Wave Run ---
    const floatLane = floatLaneForY(input.whaleY);
    const activeSing = isSinging() || waveState === "encore";

    if (waveState === "freeplay") {
      const f = laneFreq(floatLane, saveData.mood);
      updateWhaleSynth(f, activeSing, activeSing ? performance.now() - input.pressStartMs : 0);
      ribbonTrail.push({ x: WHALE_X - 38, y: input.whaleY, color: LANES[Math.round(floatLane)].color, singing: activeSing });
      ribbonTrail.forEach((pt) => { pt.x -= 170 * dt; });
      ribbonTrail = ribbonTrail.filter((pt) => pt.x > -20);
      return;
    }

    if (waveState === "playing" || waveState === "encore") {
      const song = SONGS[songIdx];
      songTimeMs += dtMs;
      const msPerBeat = 60000 / song.bpm;
      const curBeat = songTimeMs / msPerBeat;

      // 4/4 Chord Bed & Count-In Ticks
      const beatInt = Math.floor(curBeat);
      if (beatInt > lastBeatTriggered && beatInt < song.endBeat) {
        lastBeatTriggered = beatInt;
        playBeatAccompaniment(beatInt % 4, saveData.mood, song.bpm);
      }

      if (waveState === "encore") {
        // Auto-sing Pip perfectly through the melody in the chosen mood!
        let encSing = false;
        for (let i = 0; i < activeNotes.length; i++) {
          const n = activeNotes[i];
          if (songTimeMs >= n.startMs && songTimeMs <= n.startMs + (n.type === "pop" ? 180 : n.evalDurMs)) {
            input.targetY = yForLane(n.lane);
            encSing = true;
            if (!n.done) {
              n.done = true;
              n.state = "hit";
              spawnBurst(WHALE_X + 18, yForLane(n.lane), LANES[n.lane].color, 7);
            }
          }
        }
        const encFreq = laneFreq(floatLaneForY(input.whaleY), saveData.mood);
        updateWhaleSynth(encFreq, encSing, encSing ? 220 : 0);
        ribbonTrail.push({ x: WHALE_X - 38, y: input.whaleY, color: LANES[Math.round(floatLaneForY(input.whaleY))].color, singing: encSing });
        ribbonTrail.forEach((pt) => { pt.x -= (PX_PER_BEAT / msPerBeat) * 1000 * dt; });
        ribbonTrail = ribbonTrail.filter((pt) => pt.x > -20);
      } else {
        // Active graded play
        const f = laneFreq(floatLane, saveData.mood);
        updateWhaleSynth(f, isSinging(), isSinging() ? performance.now() - input.pressStartMs : 0);
        ribbonTrail.push({ x: WHALE_X - 38, y: input.whaleY, color: LANES[Math.round(floatLane)].color, singing: isSinging() });
        ribbonTrail.forEach((pt) => { pt.x -= (PX_PER_BEAT / msPerBeat) * 1000 * dt; });
        ribbonTrail = ribbonTrail.filter((pt) => pt.x > -20);

        const nowMs = performance.now();
        for (let i = 0; i < activeNotes.length; i++) {
          const n = activeNotes[i];
          if (n.scored) continue;

          if (n.type === "pop") {
            if (n.state === "latched") {
              if (nowMs - n.latchTimeMs > n.maxReleaseMs) {
                finalizePop(n, "partial");
                if (input.latchedPopNote === n) input.latchedPopNote = null;
              }
            } else if (songTimeMs > n.startMs + 180) {
              finalizePop(n, "missed");
            }
          } else {
            // Wave-Glide
            if (songTimeMs >= n.startMs && songTimeMs <= n.startMs + n.evalDurMs) {
              if (isSinging() && Math.abs(floatLane - n.lane) <= 0.55) {
                n.sungMs += dtMs;
                n.gapGraceMs = 0;
                n.broken = false;
              } else {
                n.gapGraceMs += dtMs;
                if (n.gapGraceMs > 75) {
                  n.broken = true;
                }
              }
            } else if (songTimeMs > n.endMs) {
              finalizeGlide(n);
            }
          }
        }

        const totalCredit = activeNotes.reduce((s, n) => s + n.credit, 0);
        const pct = Math.round((totalCredit / Math.max(1, activeNotes.length)) * 100);
        livePctChip.textContent = `${pct}%`;
      }

      if (curBeat >= song.endBeat + 0.8) {
        finishSong();
      }
    }
  }

  // --- Studio Canvas Helpers ---
  function studioGridRect() {
    return { x: 64, y: 80, w: LOGICAL_W - 84, h: LANE_COUNT * LANE_STEP };
  }

  function studioColX(col) {
    const r = studioGridRect();
    return r.x + (col + 0.5) * (r.w / STUDIO_STEPS);
  }

  function drawPip(x, y, laneColor, singing, isGhost) {
    ctx.save();
    ctx.translate(x, y);
    if (isGhost) ctx.globalAlpha = 0.36;

    const sq = isGhost ? 0 : squash;
    ctx.scale(1 + sq * 0.35, 1 - sq * 0.25);

    // Sonic sonar rings when singing
    if (singing && !isGhost) {
      for (let i = 0; i < 2; i++) {
        ctx.strokeStyle = i === 0 ? "rgba(254,240,138,0.8)" : laneColor;
        ctx.lineWidth = 3 - i;
        ctx.beginPath();
        ctx.arc(38, 0, 22 + i * 16 + ((simTime * 55) % 14), -0.65, 0.65);
        ctx.stroke();
      }
    }

    // Tail (Aurora cosmetic!)
    const wag = Math.sin(simTime * (singing ? 12 : 6)) * 4;
    if (saveData.cosmetic === "aurora" && !isGhost) {
      const tg = ctx.createLinearGradient(-72, -16, -34, 16);
      tg.addColorStop(0, "#f472b6"); tg.addColorStop(0.5, "#facc15"); tg.addColorStop(1, "#38bdf8");
      ctx.fillStyle = tg;
    } else {
      ctx.fillStyle = isGhost ? "#bae6fd" : "#0ea5e9";
    }
    ctx.strokeStyle = "#082f49"; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-36, 0); ctx.lineTo(-62, -15 + wag); ctx.lineTo(-62, 15 + wag); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Whale Body
    ctx.fillStyle = isGhost ? "#e0f2fe" : "#38bdf8";
    ctx.beginPath(); ctx.ellipse(0, 0, 40, 25, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath(); ctx.ellipse(3, 10, 25, 10, 0, 0, Math.PI); ctx.fill();

    // Eye & Blush
    ctx.fillStyle = "rgba(251,113,133,0.55)";
    ctx.beginPath(); ctx.arc(14, 5, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#082f49";
    ctx.beginPath(); ctx.arc(20, -5, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(18.5, -6.5, 1.5, 0, Math.PI * 2); ctx.fill();

    // Mouth
    if (singing) {
      ctx.fillStyle = "#881337";
      ctx.beginPath(); ctx.ellipse(31, 4, 7.5, 9, 0, 0, Math.PI * 2); ctx.fill();
      // Blowhole spout note
      ctx.fillStyle = saveData.cosmetic === "crown" ? "#fde047" : "#e0f2fe";
      ctx.font = "900 18px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(saveData.cosmetic === "crown" ? "★" : "♪", -4, -36 - (simTime * 18) % 10);
    } else {
      ctx.strokeStyle = "#082f49"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(27, 2, 6.5, 0.1 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }

    // Cosmetics
    if (!isGhost && saveData.cosmetic === "pirate") {
      ctx.fillStyle = "#1e293b"; ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-22, -20); ctx.lineTo(-4, -40); ctx.lineTo(18, -20); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fef08a"; ctx.font = "900 11px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("♪", -2, -24);
    } else if (!isGhost && saveData.cosmetic === "crown") {
      ctx.fillStyle = "#fbbf24"; ctx.strokeStyle = "#78350f"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, -20); ctx.lineTo(-10, -36); ctx.lineTo(0, -27); ctx.lineTo(10, -36); ctx.lineTo(14, -20);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  function render() {
    const isSpooky = saveData.mood === "spooky";
    const bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    if (isSpooky) {
      bg.addColorStop(0, "#312e81"); bg.addColorStop(0.55, "#4c1d95"); bg.addColorStop(1, "#1e1b4b");
    } else {
      bg.addColorStop(0, "#0ea5e9"); bg.addColorStop(0.55, "#0284c7"); bg.addColorStop(1, "#0f766e");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Sunbeams or lavender moonbeams
    ctx.fillStyle = isSpooky ? "rgba(196,181,253,0.1)" : "rgba(254,240,138,0.13)";
    for (let i = 0; i < 3; i++) {
      const rx = 80 + i * 250 + Math.sin(simTime * 0.6 + i) * 20;
      ctx.beginPath(); ctx.moveTo(rx, 0); ctx.lineTo(rx + 85, 0); ctx.lineTo(rx + 25, LOGICAL_H); ctx.lineTo(rx - 55, LOGICAL_H); ctx.closePath(); ctx.fill();
    }

    // 8 Boomwhacker Pitch Lanes + Moon-Tint on E/A/B!
    const floatLane = floatLaneForY(input.whaleY);
    const activeSet = (mode === "wave" && (waveState === "playing" || waveState === "encore"))
      ? new Set(SONGS[songIdx].activeLanes)
      : null;

    for (let l = 0; l < LANE_COUNT; l++) {
      const lane = LANES[l];
      const y = yForLane(l);
      const isDim = activeSet && !activeSet.has(l);
      const isHere = Math.round(floatLane) === l && (isSinging() || mode === "wave");

      ctx.save();
      ctx.globalAlpha = isDim ? 0.22 : 1;
      ctx.fillStyle = lane.color;
      ctx.globalAlpha *= isHere && isSinging() ? 0.34 : 0.14;
      ctx.fillRect(0, y - 18, LOGICAL_W, 36);

      if (isSpooky && lane.bends) {
        ctx.globalAlpha = isDim ? 0.18 : 0.28;
        ctx.fillStyle = "#a78bfa";
        ctx.fillRect(0, y - 18, LOGICAL_W, 36);
        ctx.strokeStyle = "#ddd6fe";
        ctx.setLineDash([6, 6]); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(46, y - 18); ctx.lineTo(LOGICAL_W, y - 18); ctx.moveTo(46, y + 18); ctx.lineTo(LOGICAL_W, y + 18); ctx.stroke();
        ctx.setLineDash([]);
      }

      // Left-edge compact pill label
      ctx.globalAlpha = isDim ? 0.32 : 1;
      ctx.fillStyle = isSpooky && lane.bends ? "#7c3aed" : lane.color;
      ctx.beginPath(); ctx.roundRect(8, y - 13, isSpooky && lane.bends ? 46 : 34, 26, 8); ctx.fill();
      ctx.fillStyle = isSpooky && lane.bends ? "#fef3c7" : "#082f49";
      ctx.font = "900 12px ui-monospace, monospace";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(isSpooky && lane.bends ? `${lane.minName}☾` : lane.name, isSpooky && lane.bends ? 31 : 25, y + 0.5);
      ctx.restore();
    }

    // Bubbles
    ctx.strokeStyle = "rgba(224,242,254,0.28)"; ctx.lineWidth = 1.5;
    bubbles.forEach((b) => { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke(); });

    // Sandy Floor + Cute Smiling/Spooky Reef Corals
    ctx.fillStyle = isSpooky ? "#3730a3" : "#fde68a";
    ctx.beginPath(); ctx.moveTo(0, LOGICAL_H);
    for (let x = 0; x <= LOGICAL_W; x += 40) ctx.lineTo(x, 444 + Math.sin(x * 0.025 + simTime) * 6);
    ctx.lineTo(LOGICAL_W, LOGICAL_H); ctx.closePath(); ctx.fill();

    // Cute goofy coral friends
    [95, 360, 665].forEach((cx, i) => {
      const sway = Math.sin(simTime * 2.4 + i) * 4;
      ctx.fillStyle = isSpooky ? "#a78bfa" : (i === 1 ? "#4ade80" : "#fb7185");
      ctx.beginPath(); ctx.arc(cx + sway, 446, 20, Math.PI, 0); ctx.fill();
      ctx.fillStyle = isSpooky ? "#fef08a" : "#082f49";
      ctx.beginPath(); ctx.arc(cx + sway - 6, 439, 3, 0, Math.PI * 2); ctx.arc(cx + sway + 6, 439, 3, 0, Math.PI * 2); ctx.fill();
    });

    if (mode === "studio") {
      renderStudioGrid();
      drawPip(studioColX(studio.step) - 34, input.whaleY, LANES[Math.round(floatLane)].color, studio.playing, false);
    } else {
      renderWaveRun(floatLane);
    }

    // Particles & Popups
    particles.forEach((p) => {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    popups.forEach((pop) => {
      ctx.save();
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      ctx.font = "900 17px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.strokeStyle = "#082f49"; ctx.lineWidth = 4;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    });
  }

  function renderStudioGrid() {
    const r = studioGridRect();
    const colW = r.w / STUDIO_STEPS;

    // Beat grid lines
    for (let c = 0; c <= STUDIO_STEPS; c++) {
      const x = r.x + c * colW;
      ctx.strokeStyle = c % 4 === 0 ? "rgba(255,255,255,0.42)" : "rgba(255,255,255,0.14)";
      ctx.lineWidth = c % 4 === 0 ? 2.5 : 1;
      ctx.beginPath(); ctx.moveTo(x, r.y - 18); ctx.lineTo(x, r.y + r.h - 24); ctx.stroke();
    }

    // Playhead beam
    if (studio.playing) {
      const px = r.x + studio.step * colW;
      ctx.fillStyle = "rgba(254, 240, 138, 0.2)";
      ctx.fillRect(px, r.y - 18, colW, r.h - 6);
    }

    // Painted Pops & Connected Glides
    for (let c = 0; c < STUDIO_STEPS; c++) {
      const cell = studio.cells[c];
      if (!cell) continue;
      const cx = studioColX(c);
      const cy = yForLane(cell.lane);
      const col = LANES[cell.lane].color;

      if (cell.kind === "cont" && c > 0 && studio.cells[c - 1]) {
        const prev = studio.cells[c - 1];
        ctx.strokeStyle = col;
        ctx.lineWidth = 22;
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(studioColX(c - 1), yForLane(prev.lane)); ctx.lineTo(cx, cy); ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(studioColX(c - 1), yForLane(prev.lane)); ctx.lineTo(cx, cy); ctx.stroke();
      }
      ctx.fillStyle = col;
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, cell.kind === "pop" ? 13 : 11, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
  }

  function renderWaveRun(floatLane) {
    // Live Singing Ribbon Trail behind Pip
    if (ribbonTrail.length > 1) {
      for (let i = 1; i < ribbonTrail.length; i++) {
        const a = ribbonTrail[i - 1], b = ribbonTrail[i];
        if (!a.singing || !b.singing) continue;
        ctx.strokeStyle = saveData.cosmetic === "aurora"
          ? `hsl(${(simTime * 120 + i * 10) % 360}, 95%, 70%)`
          : b.color;
        ctx.lineWidth = 10; ctx.lineCap = "round";
        ctx.globalAlpha = clamp(i / ribbonTrail.length, 0.2, 0.9);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    if (waveState === "playing" || waveState === "encore") {
      const song = SONGS[songIdx];
      const msPerBeat = 60000 / song.bpm;
      const curBeat = songTimeMs / msPerBeat;

      // Drifting 4/4 beat bars
      const firstBeat = Math.floor(curBeat - 2);
      const lastBeat = Math.ceil(curBeat + 6);
      for (let b = firstBeat; b <= lastBeat; b++) {
        const bx = WHALE_X + (b - curBeat) * PX_PER_BEAT;
        if (bx < 45 || bx > LOGICAL_W) continue;
        ctx.strokeStyle = b % 4 === 0 ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.12)";
        ctx.lineWidth = b % 4 === 0 ? 2.5 : 1;
        ctx.beginPath(); ctx.moveTo(bx, 66); ctx.lineTo(bx, 424); ctx.stroke();
      }

      // Upcoming count-in indicator (3... 2... 1...)
      if (curBeat < song.leadInBeats) {
        const count = Math.ceil(song.leadInBeats - curBeat);
        if (count >= 1 && count <= 3) {
          ctx.fillStyle = "rgba(254,240,138,0.92)";
          ctx.font = "900 42px ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.fillText(String(count), WHALE_X + 185, 252);
        }
      }

      // Draw notes + Ghost-Pip guide position
      let ghostY = input.whaleY;
      const ghostBeat = curBeat + 1.5;

      activeNotes.forEach((n) => {
        const xStart = WHALE_X + (n.beat - curBeat) * PX_PER_BEAT;
        const y = yForLane(n.lane);
        const col = LANES[n.lane].color;

        if (ghostBeat >= n.beat && ghostBeat <= n.beat + n.durBeats) {
          ghostY = y;
        }

        if (xStart > LOGICAL_W + 60 || xStart + n.durBeats * PX_PER_BEAT < 20) return;

        if (n.type === "pop") {
          const near = Math.abs(songTimeMs - n.startMs) <= 180 && n.state === "pending";
          if (near) {
            ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(xStart, y, 24 + Math.sin(simTime * 18) * 3, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.save();
          ctx.globalAlpha = n.state === "hit" ? 0.25 : n.state === "missed" ? 0.45 : 1;
          ctx.fillStyle = n.state === "partial" ? "#cbd5e1" : col;
          ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(xStart, y, n.state === "partial" ? 13 : 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,0.85)";
          ctx.beginPath(); ctx.arc(xStart - 5, y - 5, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else {
          // Wave-Glide tube (with breath-tail trim when followed by pop!)
          const w = Math.max(24, n.durBeats * PX_PER_BEAT - n.trimPx);
          const cov = clamp(n.sungMs / Math.max(1, n.evalDurMs), 0, 1);
          ctx.save();
          ctx.globalAlpha = n.state === "missed" ? 0.42 : n.broken ? 0.65 : 0.92;
          ctx.fillStyle = col;
          ctx.strokeStyle = n.broken ? "#fb7185" : "#ffffff";
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.roundRect(xStart, y - 15, w, 30, 15); ctx.fill(); ctx.stroke();

          // Live cream-gold fill progress bar inside tube
          if (cov > 0) {
            ctx.fillStyle = "rgba(254, 240, 138, 0.78)";
            ctx.beginPath(); ctx.roundRect(xStart + 3, y - 11, Math.max(8, (w - 6) * cov), 22, 11); ctx.fill();
          }

          // Subtle rightward chevrons
          ctx.fillStyle = "rgba(255,255,255,0.65)";
          ctx.font = "900 14px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("›  ›", xStart + w / 2, y);
          ctx.restore();
        }
      });

      // Ghost-Pip echo preview riding 1.5 beats ahead!
      drawPip(WHALE_X + 1.5 * PX_PER_BEAT, ghostY, "#bae6fd", curBeat >= 2.5, true);

      // Off-pitch ↑ / ↓ directional arrow cue (muted Chromebook support!)
      if (waveState === "playing") {
        const focus = activeNotes.find((n) => !n.scored && songTimeMs >= n.startMs - 320 && songTimeMs <= n.endMs);
        if (focus && Math.abs(floatLane - focus.lane) > 0.55) {
          const arrow = focus.lane > floatLane ? "↑" : "↓";
          const ay = focus.lane > floatLane ? input.whaleY - 46 : input.whaleY + 46;
          ctx.fillStyle = "#fef08a";
          ctx.strokeStyle = "#082f49"; ctx.lineWidth = 4;
          ctx.font = "900 28px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.strokeText(arrow, WHALE_X, ay);
          ctx.fillText(arrow, WHALE_X, ay);
        }
      }
    }

    // Playable Pip Hero
    drawPip(WHALE_X, input.whaleY, LANES[Math.round(floatLane)].color, isSinging() || (waveState === "encore"), false);

    // Subtle Frame-1 invite text above sand (never blocks lanes!)
    if (waveState === "freeplay" && !isSinging()) {
      ctx.fillStyle = "rgba(254, 249, 195, 0.9)";
      ctx.font = "800 14px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Tap & drag anywhere on the ocean to sing — or hit ▶ Play above!", LOGICAL_W / 2, 474);
    }
  }

  // --- Drawer Renderers ---
  function renderSongsDrawer() {
    songsGrid.innerHTML = "";
    SONGS.forEach((s, idx) => {
      const earned = saveData.songStars[s.id] || 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "song-btn" + (idx === songIdx ? " active" : "");
      btn.innerHTML = `<strong>${s.title}</strong><span>${"★".repeat(earned)}${"☆".repeat(3 - earned)}</span>`;
      btn.addEventListener("click", () => { btn.blur(); startSong(idx, false); });
      songsGrid.appendChild(btn);
    });

    const stars = totalStars();
    cosmeticsGrid.innerHTML = "";
    COSMETICS.filter((c) => c.id !== "none").forEach((c) => {
      const unlocked = stars >= c.req;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.disabled = !unlocked;
      btn.className = "cos-btn" + (saveData.cosmetic === c.id ? " active" : "");
      btn.innerHTML = `<strong>${unlocked ? c.name : `🔒 ${c.name}`}</strong><span>${unlocked ? (saveData.cosmetic === c.id ? "Equipped" : "Tap to wear") : `${c.req}★ needed`}</span>`;
      btn.addEventListener("click", () => {
        saveData.cosmetic = saveData.cosmetic === c.id ? "none" : c.id;
        persistSave();
        renderSongsDrawer();
        btn.blur();
      });
      cosmeticsGrid.appendChild(btn);
    });

    cardsGrid.innerHTML = "";
    DISCOVERY_CARDS.forEach((card) => {
      const got = saveData.cards.includes(card.id);
      const el = document.createElement("div");
      el.className = "dcard" + (got ? "" : " locked");
      el.innerHTML = `<strong>${got ? "🏅 " : "🔒 "}${card.title}</strong>${got ? card.desc : "Keep singing to discover!"}`;
      cardsGrid.appendChild(el);
    });
  }

  // --- Coordinate Mapping ---
  function clientToLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / LOGICAL_W, rect.height / LOGICAL_H);
    const drawW = LOGICAL_W * scale;
    const drawH = LOGICAL_H * scale;
    return {
      x: (clientX - (rect.left + (rect.width - drawW) / 2)) / scale,
      y: (clientY - (rect.top + (rect.height - drawH) / 2)) / scale
    };
  }

  function studioCellAt(lx, ly) {
    const r = studioGridRect();
    if (lx < r.x || lx > r.x + r.w || ly < TOP_Y - 24 || ly > yForLane(0) + 24) return null;
    const col = clamp(Math.floor(((lx - r.x) / r.w) * STUDIO_STEPS), 0, STUDIO_STEPS - 1);
    const lane = Math.round(floatLaneForY(ly));
    return { col, lane };
  }

  // --- Canvas Pointer Events (STRICT pointerId capture + NO unpressed hover!) ---
  canvas.addEventListener("pointerdown", (e) => {
    blurActiveControl();
    e.preventDefault();
    const pt = clientToLogical(e.clientX, e.clientY);

    if (mode === "studio") {
      const cell = studioCellAt(pt.x, pt.y);
      if (!cell) return;
      if (studio.dragPointerId !== null) return;
      try { canvas.setPointerCapture(e.pointerId); } catch (_err) { /* ignore */ }
      studio.dragPointerId = e.pointerId;
      studio.dragging = true;
      studio.lastCol = cell.col;

      const existing = studio.cells[cell.col];
      if (existing && existing.lane === cell.lane) {
        studio.cells[cell.col] = null;
      } else {
        studio.cells[cell.col] = { lane: cell.lane, kind: "pop" };
        playNoteVoice(currentVoiceIdx, laneFreq(cell.lane, saveData.mood), 0.25, 0.2);
      }
      input.targetY = yForLane(cell.lane);
      input.whaleY = input.targetY;
      return;
    }

    // Wave Run: ignore secondary fingers
    if (input.activePointerId !== null) return;
    try { canvas.setPointerCapture(e.pointerId); } catch (_err) { /* ignore */ }
    input.activePointerId = e.pointerId;
    input.pointerSinging = true;
    input.targetY = clamp(pt.y, yForLane(7), yForLane(0));
    input.snapRemainingMs = 80;
    startSingPress();
  });

  canvas.addEventListener("pointermove", (e) => {
    if (mode === "studio") {
      if (!studio.dragging || e.pointerId !== studio.dragPointerId) return;
      const pt = clientToLogical(e.clientX, e.clientY);
      const cell = studioCellAt(pt.x, pt.y);
      if (!cell || cell.col === studio.lastCol) return;
      // Convert previous cell to glide start & connect smoothly!
      if (studio.lastCol >= 0 && studio.cells[studio.lastCol]) {
        if (studio.cells[studio.lastCol].kind === "pop") studio.cells[studio.lastCol].kind = "start";
      }
      studio.cells[cell.col] = { lane: cell.lane, kind: "cont" };
      studio.lastCol = cell.col;
      playNoteVoice(currentVoiceIdx, laneFreq(cell.lane, saveData.mood), 0.22, 0.16);
      return;
    }

    // BLOCKER FIX: Unpressed mouse hover NEVER moves Pip!
    if (e.pointerId !== input.activePointerId || !input.pointerSinging) return;
    const pt = clientToLogical(e.clientX, e.clientY);
    input.targetY = clamp(pt.y, yForLane(7), yForLane(0));
  });

  function releasePointer(e) {
    if (mode === "studio" && e.pointerId === studio.dragPointerId) {
      try { canvas.releasePointerCapture(e.pointerId); } catch (_err) { /* ignore */ }
      studio.dragging = false;
      studio.dragPointerId = null;
      studio.lastCol = -1;
      return;
    }
    if (e.pointerId !== input.activePointerId) return;
    try { canvas.releasePointerCapture(e.pointerId); } catch (_err) { /* ignore */ }
    input.activePointerId = null;
    input.pointerSinging = false;
    if (!input.keySinging) endSingPress();
  }

  canvas.addEventListener("pointerup", releasePointer);
  canvas.addEventListener("pointercancel", releasePointer);
  canvas.addEventListener("lostpointercapture", releasePointer);

  // Global stuck-note failsafes
  window.addEventListener("blur", forceReleaseAll);
  document.addEventListener("visibilitychange", () => { if (document.hidden) forceReleaseAll(); });

  // Keyboard bindings
  function stepLaneBy(delta) {
    const cur = Math.round(floatLaneForY(input.targetY));
    input.targetY = yForLane(clamp(cur + delta, 0, 7));
    input.snapRemainingMs = 80;
  }

  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();

    if (k === "m") {
      saveData.muted = !saveData.muted;
      persistSave();
      updateTopbarUi();
      return;
    }
    if (k === "t") {
      toggleMood();
      return;
    }
    if (k === "r") {
      if (anyModalOpen() || mode !== "wave") return; // Modal R guard!
      startSong(songIdx, false);
      return;
    }
    if (anyModalOpen()) return;

    if (k === "arrowup" || k === "w") {
      if (!e.repeat) {
        stepLaneBy(1);
        input.keyHeldDir = 1;
        if (input.keyRepeatTimer) window.clearTimeout(input.keyRepeatTimer);
        input.keyRepeatTimer = window.setTimeout(() => {
          input.keyRepeatTimer = window.setInterval(() => stepLaneBy(1), 145);
        }, 220);
      }
    } else if (k === "arrowdown" || k === "s") {
      if (!e.repeat) {
        stepLaneBy(-1);
        input.keyHeldDir = -1;
        if (input.keyRepeatTimer) window.clearTimeout(input.keyRepeatTimer);
        input.keyRepeatTimer = window.setTimeout(() => {
          input.keyRepeatTimer = window.setInterval(() => stepLaneBy(-1), 145);
        }, 220);
      }
    } else if (k === " " && !e.repeat && !input.keySinging) {
      if (mode === "studio") {
        studio.playing = !studio.playing;
        studio.step = 0; studio.accMs = 0;
        stPlayBtn.textContent = studio.playing ? "■ Stop" : "▶ Play";
      } else {
        input.keySinging = true;
        startSingPress();
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    const k = e.key.toLowerCase();
    if ((k === "arrowup" || k === "w") && input.keyHeldDir === 1 || (k === "arrowdown" || k === "s") && input.keyHeldDir === -1) {
      input.keyHeldDir = 0;
      if (input.keyRepeatTimer) {
        window.clearTimeout(input.keyRepeatTimer);
        window.clearInterval(input.keyRepeatTimer);
        input.keyRepeatTimer = null;
      }
    } else if (k === " " && input.keySinging) {
      input.keySinging = false;
      if (!input.pointerSinging) endSingPress();
    }
  });

  // UI Button Listeners (every button blurs after click so Space never re-clicks it!)
  function onBtn(el, fn) {
    el.addEventListener("click", (ev) => { fn(ev); el.blur(); });
  }

  onBtn(modeWaveBtn, () => {
    mode = "wave"; studio.playing = false; stPlayBtn.textContent = "▶ Play";
    waveState = "freeplay"; updateTopbarUi();
  });
  onBtn(modeStudioBtn, () => {
    mode = "studio"; forceReleaseAll(); waveState = "freeplay";
    resultModal.classList.add("hidden"); updateTopbarUi();
  });
  onBtn(tideBtn, toggleMood);
  onBtn(songsBtn, () => { renderSongsDrawer(); songsModal.classList.remove("hidden"); });
  onBtn(closeSongsBtn, () => songsModal.classList.add("hidden"));
  onBtn(soundBtn, () => {
    saveData.muted = !saveData.muted;
    persistSave(); updateTopbarUi();
  });

  onBtn(prevSongBtn, () => { songIdx = (songIdx - 1 + SONGS.length) % SONGS.length; waveState = "freeplay"; updateTopbarUi(); });
  onBtn(nextSongBtn, () => { songIdx = (songIdx + 1) % SONGS.length; waveState = "freeplay"; updateTopbarUi(); });
  onBtn(playSongBtn, () => startSong(songIdx, false));
  onBtn(retryInlineBtn, () => startSong(songIdx, false));

  onBtn(resFlipBtn, () => {
    saveData.mood = saveData.mood === "sunny" ? "spooky" : "sunny";
    persistSave();
    startSong(songIdx, true);
  });
  onBtn(resRetryBtn, () => startSong(songIdx, false));
  onBtn(resNextBtn, () => {
    if (songIdx + 1 < SONGS.length) startSong(songIdx + 1, false);
    else { resultModal.classList.add("hidden"); renderSongsDrawer(); songsModal.classList.remove("hidden"); }
  });

  // Studio controls
  onBtn(stPlayBtn, () => {
    ensureAudio();
    studio.playing = !studio.playing;
    studio.step = 0; studio.accMs = 0;
    stPlayBtn.textContent = studio.playing ? "■ Stop" : "▶ Play";
  });
  stBpmRange.addEventListener("input", () => {
    studio.bpm = clamp(Number(stBpmRange.value) || 92, 70, 130);
    stBpmVal.textContent = String(studio.bpm);
  });
  voicePills.forEach((btn) => {
    onBtn(btn, () => {
      currentVoiceIdx = Number(btn.dataset.voice) || 0;
      voicePills.forEach((b) => b.classList.toggle("active", b === btn));
      playNoteVoice(currentVoiceIdx, laneFreq(4, saveData.mood), 0.25, 0.2);
    });
  });
  stPresetSel.addEventListener("change", () => {
    const code = STUDIO_PRESETS[stPresetSel.value];
    if (code && loadStudioCode(code)) stFeedback.textContent = "Preset loaded!";
    stPresetSel.value = "";
    stPresetSel.blur();
  });
  onBtn(stClearBtn, () => { studio.cells = Array.from({ length: STUDIO_STEPS }, () => null); stFeedback.textContent = ""; });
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

  onBtn(stShareBtn, async () => {
    const code = `#song=${encodeStudioCode()}`;
    songCodeInput.value = code;
    const shareUrl = buildShareUrl("song-tide", code);
    if (window.GamePadGoals) window.GamePadGoals.unlock("song-tide", "studio_share");
    try {
      await navigator.clipboard.writeText(shareUrl);
      stFeedback.textContent = "Link copied!";
    } catch (_err) {
      stFeedback.textContent = "Ready to copy!";
    }
  });
  onBtn(stLoadBtn, () => {
    stFeedback.textContent = loadStudioCode(songCodeInput.value) ? "Song loaded!" : "Invalid #song= code";
  });

  // Boot: Frame-1 live toy (or open #song= directly into Ribbon Studio!)
  if (window.GamePadGoals) window.GamePadGoals.mount("song-tide");
  if (window.location.hash && window.location.hash.startsWith("#song=")) {
    if (loadStudioCode(window.location.hash)) mode = "studio";
    else loadStudioCode(STUDIO_PRESETS.hotcross);
  } else {
    loadStudioCode(STUDIO_PRESETS.hotcross);
  }
  updateTopbarUi();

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
