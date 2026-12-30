(function () {
  "use strict";

  const SAVE_KEY = "gamepad_snapjar_v1";
  const LOGICAL_W = 800;
  const LOGICAL_H = 600;

  // Jar geometry
  const JAR_LEFT = 212;
  const JAR_RIGHT = 588;
  const JAR_W = JAR_RIGHT - JAR_LEFT; // 376
  const JAR_TOP = 114;
  const JAR_BOTTOM = 552;
  const DROP_Y = 82;
  const DANGER_Y = 148;
  const MAX_ORBS = 65;
  const GRAVITY = 880;
  const FIXED_DT = 1 / 60;
  const SUB_STEPS = 4;
  const GRACE_SECONDS = 3.0;
  const BUMP_COOLDOWN = 12.0;

  // Pentatonic scale semitones from C5
  const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19];

  const ORBS = [
    { name: "Pip", shape: "dot", r: 18, color: "#f43f5e", rim: "#be123c", pts: 10 },
    { name: "Minty", shape: "tri", r: 24, color: "#10b981", rim: "#047857", pts: 25 },
    { name: "Sunny", shape: "star", r: 30, color: "#f59e0b", rim: "#b45309", pts: 50 },
    { name: "Peachy", shape: "heart", r: 37, color: "#fb7185", rim: "#e11d48", pts: 90 },
    { name: "Ube", shape: "moon", r: 44, color: "#8b5cf6", rim: "#5b21b6", pts: 140 },
    { name: "Kiwi", shape: "ring", r: 52, color: "#84cc16", rim: "#4d7c0f", pts: 210 },
    { name: "Mochi", shape: "cloud", r: 60, color: "#38bdf8", rim: "#0284c7", pts: 300 },
    { name: "Prism", shape: "crown", r: 68, color: "#f472b6", rim: "#9d174d", pts: 500 }
  ];

  const THEMES = [
    { id: "honey", name: "Honey Workshop", req: 0, bgTop: "#fef3c7", bgBot: "#fed7aa", wood: "#78350f", woodDark: "#451a03", glass: "rgba(255,255,255,0.68)", glassEdge: "#92400e", card: "rgba(255,251,235,0.88)", swatch: "linear-gradient(135deg,#fef3c7,#f59e0b)" },
    { id: "berry", name: "Berry Soda Shop", req: 8, bgTop: "#ffe4e6", bgBot: "#fce7f3", wood: "#9d174d", woodDark: "#500724", glass: "rgba(255,255,255,0.72)", glassEdge: "#be185d", card: "rgba(255,241,242,0.9)", swatch: "linear-gradient(135deg,#ffe4e6,#f43f5e)" },
    { id: "mint", name: "Mint Greenhouse", req: 18, bgTop: "#d1fae5", bgBot: "#cffafe", wood: "#065f46", woodDark: "#022c22", glass: "rgba(255,255,255,0.7)", glassEdge: "#047857", card: "rgba(236,253,245,0.9)", swatch: "linear-gradient(135deg,#d1fae5,#10b981)" },
    { id: "sunset", name: "Sunset Bakery", req: 30, bgTop: "#ffedd5", bgBot: "#ede9fe", wood: "#6d28d9", woodDark: "#2e1065", glass: "rgba(255,255,255,0.68)", glassEdge: "#7c3aed", card: "rgba(245,243,255,0.9)", swatch: "linear-gradient(135deg,#ffedd5,#8b5cf6)" }
  ];

  const BADGE_DEFS = [
    { id: "avalanche", label: "Avalanche Pro (Pop 3 Shelves)" },
    { id: "rim_saver", label: "Rim Saver (Merge Rescue)" },
    { id: "combo4", label: "Fizz Streak (4x Combo)" },
    { id: "wrench_wiz", label: "Wrench Wiz (Direct Unbolt)" },
    { id: "prism", label: "Prism Master (Reach Tier 8)" }
  ];

  // 16 handcrafted Blueprint Jars
  const BLUEPRINTS = [
    { name: "First Unlatch", maxDrops: 10, targetTier: 1, label: "Pop shelf & Minty", ledges: [{ x: 350, y: 315, len: 190, angle: 0.08, stars: 1, bolts: [{ off: 0, tier: 0 }] }], orbs: [{ x: 315, y: 278, t: 0 }] },
    { name: "Twin Berries", maxDrops: 12, targetTier: 2, label: "Make Sunny Lemon", ledges: [{ x: 430, y: 330, len: 185, angle: -0.09, stars: 1, bolts: [{ off: -38, tier: 0 }] }], orbs: [{ x: 405, y: 295, t: 0 }, { x: 310, y: 520, t: 1 }] },
    { name: "Double Drop", maxDrops: 13, targetTier: 2, label: "Pop 2 shelves", ledges: [{ x: 315, y: 295, len: 160, angle: 0.12, stars: 1, bolts: [{ off: 28, tier: 0 }] }, { x: 475, y: 405, len: 165, angle: -0.1, stars: 1, bolts: [{ off: -28, tier: 1 }] }], orbs: [{ x: 310, y: 256, t: 0 }, { x: 470, y: 368, t: 1 }] },
    { name: "Lemon Latch", maxDrops: 14, targetTier: 2, label: "Pop Lemon bolt", ledges: [{ x: 400, y: 340, len: 220, angle: 0, stars: 2, bolts: [{ off: -55, tier: 0 }, { off: 55, tier: 1 }] }], orbs: [{ x: 355, y: 306, t: 0 }, { x: 445, y: 306, t: 1 }] },
    { name: "Funnel Glide", maxDrops: 14, targetTier: 3, label: "Make Peachy Heart", ledges: [{ x: 300, y: 335, len: 145, angle: 0.24, stars: 1, bolts: [{ off: 30, tier: 0 }] }, { x: 500, y: 335, len: 145, angle: -0.24, stars: 1, bolts: [{ off: -30, tier: 1 }] }], orbs: [{ x: 290, y: 292, t: 1 }, { x: 510, y: 292, t: 1 }] },
    { name: "Stair Cascade", maxDrops: 15, targetTier: 3, label: "Clear 2 stairs", ledges: [{ x: 320, y: 285, len: 160, angle: 0.14, stars: 1, bolts: [{ off: 24, tier: 0 }] }, { x: 468, y: 390, len: 170, angle: -0.12, stars: 2, bolts: [{ off: -30, tier: 0 }] }], orbs: [{ x: 315, y: 246, t: 1 }, { x: 360, y: 520, t: 2 }] },
    { name: "Wrench Warmup", maxDrops: 13, targetTier: 3, label: "Pop 2 bolts", ledges: [{ x: 400, y: 310, len: 230, angle: 0.03, stars: 2, bolts: [{ off: -65, tier: 2 }, { off: 65, tier: 1 }] }], orbs: [{ x: 340, y: 274, t: 2 }, { x: 460, y: 274, t: 1 }] },
    { name: "Berry Cradle", maxDrops: 16, targetTier: 3, label: "Unbolt cradle", ledges: [{ x: 330, y: 370, len: 145, angle: 0.2, stars: 1, bolts: [{ off: -25, tier: 0 }] }, { x: 470, y: 370, len: 145, angle: -0.2, stars: 1, bolts: [{ off: 25, tier: 2 }] }], orbs: [{ x: 400, y: 515, t: 2 }, { x: 328, y: 326, t: 0 }] },
    { name: "Sky Bridge", maxDrops: 16, targetTier: 4, label: "Make Ube Moon", ledges: [{ x: 400, y: 295, len: 240, angle: 0, stars: 2, bolts: [{ off: -70, tier: 1 }, { off: 70, tier: 0 }] }], orbs: [{ x: 350, y: 250, t: 2 }, { x: 445, y: 250, t: 2 }, { x: 400, y: 510, t: 3 }] },
    { name: "Zigzag Lab", maxDrops: 17, targetTier: 4, label: "Pop 3 ledges", ledges: [{ x: 308, y: 265, len: 145, angle: 0.16, stars: 1, bolts: [{ off: 20, tier: 0 }] }, { x: 492, y: 335, len: 145, angle: -0.16, stars: 1, bolts: [{ off: -20, tier: 1 }] }, { x: 350, y: 425, len: 160, angle: 0.1, stars: 1, bolts: [{ off: 30, tier: 0 }] }], orbs: [{ x: 305, y: 226, t: 1 }, { x: 490, y: 294, t: 2 }] },
    { name: "Moon Pantry", maxDrops: 16, targetTier: 4, label: "Drop the vault", ledges: [{ x: 400, y: 360, len: 250, angle: 0.04, stars: 2, bolts: [{ off: -70, tier: 2 }, { off: 0, tier: 0 }, { off: 70, tier: 1 }] }], orbs: [{ x: 320, y: 315, t: 3 }, { x: 465, y: 510, t: 3 }] },
    { name: "Tipping Shelf", maxDrops: 17, targetTier: 4, label: "Pop & cascade", ledges: [{ x: 390, y: 300, len: 210, angle: -0.14, stars: 2, bolts: [{ off: -55, tier: 1 }, { off: 55, tier: 2 }] }, { x: 400, y: 435, len: 185, angle: 0.08, stars: 1, bolts: [{ off: 0, tier: 0 }] }], orbs: [{ x: 430, y: 256, t: 2 }, { x: 345, y: 392, t: 2 }] },
    { name: "Kiwi Drop", maxDrops: 19, targetTier: 5, label: "Make Kiwi Swirl", ledges: [{ x: 320, y: 305, len: 155, angle: 0.18, stars: 1, bolts: [{ off: 20, tier: 1 }] }, { x: 485, y: 305, len: 155, angle: -0.18, stars: 1, bolts: [{ off: -20, tier: 2 }] }], orbs: [{ x: 330, y: 500, t: 4 }, { x: 470, y: 500, t: 3 }, { x: 395, y: 455, t: 3 }] },
    { name: "Vault Trio", maxDrops: 19, targetTier: 4, label: "Pop all 3", ledges: [{ x: 312, y: 280, len: 140, angle: 0.12, stars: 1, bolts: [{ off: 0, tier: 0 }] }, { x: 488, y: 280, len: 140, angle: -0.12, stars: 1, bolts: [{ off: 0, tier: 1 }] }, { x: 400, y: 405, len: 220, angle: 0, stars: 2, bolts: [{ off: -60, tier: 2 }, { off: 60, tier: 0 }] }], orbs: [{ x: 312, y: 244, t: 2 }, { x: 488, y: 244, t: 2 }, { x: 400, y: 365, t: 3 }] },
    { name: "Honey Tower", maxDrops: 21, targetTier: 5, label: "Kiwi Avalanche", ledges: [{ x: 400, y: 295, len: 235, angle: 0.05, stars: 2, bolts: [{ off: -65, tier: 0 }, { off: 65, tier: 1 }] }, { x: 400, y: 425, len: 220, angle: -0.05, stars: 2, bolts: [{ off: -55, tier: 2 }, { off: 55, tier: 1 }] }], orbs: [{ x: 345, y: 250, t: 3 }, { x: 450, y: 250, t: 3 }, { x: 400, y: 380, t: 4 }] },
    { name: "Grand Tinker", maxDrops: 24, targetTier: 5, label: "Master Jar!", ledges: [{ x: 318, y: 270, len: 150, angle: 0.2, stars: 2, bolts: [{ off: 20, tier: 2 }] }, { x: 482, y: 270, len: 150, angle: -0.2, stars: 2, bolts: [{ off: -20, tier: 1 }] }, { x: 400, y: 398, len: 240, angle: 0, stars: 2, bolts: [{ off: -70, tier: 0 }, { off: 70, tier: 2 }] }], orbs: [{ x: 315, y: 228, t: 3 }, { x: 485, y: 228, t: 3 }, { x: 400, y: 500, t: 4 }, { x: 400, y: 360, t: 3 }] }
  ];

  // DOM Elements
  const canvas = document.getElementById("snapjar-canvas");
  const ctx = canvas.getContext("2d");
  const modeEndlessBtn = document.getElementById("mode-endless-btn");
  const modeDailyBtn = document.getElementById("mode-daily-btn");
  const openLevelsBtn = document.getElementById("open-levels-btn");
  const openShelfBtn = document.getElementById("open-shelf-btn");
  const starPill = document.getElementById("star-pill");
  const soundBtn = document.getElementById("sound-btn");
  const pauseBtn = document.getElementById("pause-btn");
  const restartBtn = document.getElementById("restart-btn");
  const swapBtn = document.getElementById("swap-btn");
  const undoBtn = document.getElementById("undo-btn");
  const bumpBtn = document.getElementById("bump-btn");

  const overlay = document.getElementById("overlay");
  const overlayBadge = document.getElementById("overlay-badge");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayStars = document.getElementById("overlay-stars");
  const overlaySub = document.getElementById("overlay-sub");
  const overlayStats = document.getElementById("overlay-stats");
  const overlayEmojiCard = document.getElementById("overlay-emoji-card");
  const overlayPrimaryBtn = document.getElementById("overlay-primary-btn");
  const overlayShareBtn = document.getElementById("overlay-share-btn");
  const overlaySecondaryBtn = document.getElementById("overlay-secondary-btn");
  const overlayShareFeedback = document.getElementById("overlay-share-feedback");

  const levelsDrawer = document.getElementById("levels-drawer");
  const closeLevelsBtn = document.getElementById("close-levels-btn");
  const levelsGrid = document.getElementById("levels-grid");

  const shelfDrawer = document.getElementById("shelf-drawer");
  const closeShelfBtn = document.getElementById("close-shelf-btn");
  const themesGrid = document.getElementById("themes-grid");
  const orbsGrid = document.getElementById("orbs-grid");
  const badgesGrid = document.getElementById("badges-grid");

  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Persistence
  let saveData = loadSave();

  function defaultSave() {
    return {
      bestScore: 0,
      maxCombo: 1,
      bonusStars: 0,
      blueprintStars: {},
      discoveredTiers: [0, 1],
      badges: [],
      activeTheme: "honey",
      muted: false,
      dailyBest: 0,
      dailyBestDate: "",
      dailyLastDate: "",
      dailyStreak: 0
    };
  }

  // Deterministic PRNG & Daily / Challenge Helpers
  const ORB_EMOJIS = ["🍓", "🍏", "🍋", "🍑", "🍇", "🥝", "☁️", "👑"];

  function makeRng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function todayUtcSeed() {
    const d = new Date();
    return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  }

  function seedToDateStr(seed) {
    const s = String(seed);
    if (s.length === 8) return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
    return `#${s}`;
  }

  function prevUtcDateStr(dateStr) {
    const parts = dateStr.split("-").map(Number);
    if (parts.length !== 3) return "";
    const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] - 1));
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function parseChallengeHash(rawHash) {
    const m = String(rawHash || "").match(/^#s=(\d{6,8})-(\d{1,7})-(\d{1,3})$/);
    if (!m) return null;
    const seed = Number(m[1]);
    const targetScore = Number(m[2]);
    const targetCombo = Number(m[3]);
    if (!Number.isFinite(seed) || seed <= 0) return null;
    return { seed, targetScore, targetCombo };
  }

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

  function loadSave() {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultSave(), parsed);
    } catch (_err) {
      return defaultSave();
    }
  }

  function persistSave() {
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch (_err) {
      // Ignore storage failures
    }
  }

  function totalStars() {
    const bpSum = Object.values(saveData.blueprintStars || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
    return bpSum + (Number(saveData.bonusStars) || 0);
  }

  function activeTheme() {
    const t = THEMES.find((x) => x.id === saveData.activeTheme);
    return t && totalStars() >= t.req ? t : THEMES[0];
  }

  function unlockTier(tier) {
    if (!saveData.discoveredTiers.includes(tier)) {
      saveData.discoveredTiers.push(tier);
      if (tier === 7) awardBadge("prism");
      persistSave();
    }
  }

  function awardBadge(id) {
    if (!saveData.badges.includes(id)) {
      saveData.badges.push(id);
      persistSave();
      spawnPopup(400, 175, "BADGE UNLOCKED!", "#8b5cf6", 1.15);
    }
  }

  // Audio Synthesizer (Zero MP3s)
  let audioCtx = null;

  function ensureAudio() {
    if (saveData.muted) return null;
    try {
      if (!audioCtx) {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return null;
        audioCtx = new Ctor();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      return audioCtx;
    } catch (_err) {
      return null;
    }
  }

  function tone(freq, dur, type, vol, freqEnd) {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);
      if (freqEnd) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + dur);
      }
      g.gain.setValueAtTime(vol || 0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    } catch (_err) {
      // Ignore Web Audio errors
    }
  }

  function playPlop(tier) {
    const base = 360 - tier * 35;
    tone(base, 0.09, "sine", 0.09, base * 0.55);
  }

  function playMergeChime(comboStep, tier) {
    const semi = PENTATONIC[Math.min(PENTATONIC.length - 1, Math.max(0, comboStep - 1 + Math.floor(tier / 3)))];
    const freq = 523.25 * Math.pow(2, semi / 12);
    tone(freq, 0.19, "triangle", 0.11, freq * 1.03);
    if (tier >= 4) {
      tone(freq * 1.5, 0.25, "sine", 0.07);
    }
  }

  function playBoltPop() {
    tone(880, 0.06, "square", 0.05, 1320);
    window.setTimeout(() => tone(1240, 0.12, "triangle", 0.09, 1760), 45);
  }

  function playLedgeDrop() {
    tone(220, 0.14, "sawtooth", 0.06, 110);
    tone(330, 0.22, "triangle", 0.07, 190);
  }

  function playFanfare() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      window.setTimeout(() => tone(f, 0.26, "triangle", 0.09), idx * 75);
    });
  }

  function playBump() {
    tone(180, 0.12, "sine", 0.11, 95);
  }

  function playSaved() {
    tone(587.33, 0.15, "triangle", 0.09);
    window.setTimeout(() => tone(880, 0.22, "triangle", 0.1), 70);
  }

  // Runtime State
  let mode = "endless"; // "endless" | "daily" | "blueprint"
  let blueprintIdx = 0;
  let activeSeed = todayUtcSeed();
  let activeRng = null;
  let activeChallenge = null; // { seed, targetScore, targetCombo }
  let beatChallengeFired = false;
  let runMaxCombo = 1;
  let runPeakTier = 1;
  let status = "playing"; // "playing" | "paused" | "gameover" | "won"
  let orbs = [];
  let ledges = [];
  let nextOrbId = 1;
  let score = 0;
  let dropsUsed = 0;
  let totalMerges = 0;
  let shelvesPopped = 0;
  let starsCollected = 0;
  let highestTier = 1;
  let wrenchProgress = 0;
  let wrenchCharges = 0;
  let comboCount = 0;
  let comboTimer = 0;
  let dangerTimer = 0;
  let bumpCooldown = 0;
  let dropCooldown = 0;
  let shakeMag = 0;
  let hitStop = 0;
  let simTime = 0;
  let endlessShelfNextMerge = 18;
  let firstDropHint = true;

  // Fair Shuffled Bag RNG
  let bag = [];
  let currentTier = 0;
  let nextQueue = [0, 1];
  let pocketTier = null;
  let undoSnapshot = null;

  // Aim & Controls
  let aimX = 400;
  let keys = { left: false, right: false, shift: false };
  let touchPointerActive = false;
  let wrenchFx = null; // { x, y, tx, ty, t }

  // Pre-allocated particle pool + popups
  const MAX_PARTICLES = 180;
  const particles = Array.from({ length: MAX_PARTICLES }, () => ({
    active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, r: 4, color: "#fff", kind: "dot"
  }));
  let popups = [];
  let starFlyers = [];

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function rand() {
    return activeRng ? activeRng() : Math.random();
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function refillBag() {
    const items = [0, 0, 0, 1, 1, 1, 2, 2];
    if (highestTier >= 4 && (mode === "endless" || mode === "daily")) {
      items.push(3);
    }
    bag = shuffle(items);
  }

  function drawFromBag() {
    if (bag.length === 0) refillBag();
    return bag.pop();
  }

  function createOrb(x, y, tier, ageVal) {
    unlockTier(tier);
    if (tier > highestTier) highestTier = tier;
    if (tier > runPeakTier) runPeakTier = tier;
    return {
      id: nextOrbId++,
      x,
      y,
      vx: 0,
      vy: 0,
      r: ORBS[tier].r,
      tier,
      age: ageVal || 0,
      squash: 0,
      winkTimer: 0,
      mergeCooldown: 0
    };
  }

  function cloneLedges(src) {
    return src.map((l) => ({
      x: l.x,
      y: l.y,
      len: l.len,
      angle: l.angle,
      thickness: l.thickness,
      state: l.state,
      vy: l.vy,
      spin: l.spin,
      alpha: l.alpha,
      stars: l.stars,
      bolts: l.bolts.map((b) => ({ off: b.off, tier: b.tier, popped: b.popped, popAnim: b.popAnim }))
    }));
  }

  function makeLedge(cfg) {
    return {
      x: cfg.x,
      y: cfg.y,
      len: cfg.len,
      angle: cfg.angle || 0,
      thickness: 14,
      state: "pinned",
      vy: 0,
      spin: 0,
      alpha: 1,
      stars: cfg.stars || 1,
      bolts: cfg.bolts.map((b) => ({ off: b.off, tier: b.tier, popped: false, popAnim: 0 }))
    };
  }

  function boltWorldPos(ledge, bolt) {
    return {
      x: ledge.x + Math.cos(ledge.angle) * bolt.off,
      y: ledge.y + Math.sin(ledge.angle) * bolt.off
    };
  }

  function saveUndoSnapshot() {
    undoSnapshot = {
      orbs: orbs.map((o) => ({ ...o })),
      ledges: cloneLedges(ledges),
      score,
      dropsUsed,
      totalMerges,
      shelvesPopped,
      starsCollected,
      highestTier,
      wrenchProgress,
      wrenchCharges,
      bag: bag.slice(),
      currentTier,
      nextQueue: nextQueue.slice(),
      pocketTier,
      dangerTimer: 0
    };
    undoBtn.disabled = false;
  }

  function applyUndo() {
    if (!undoSnapshot || status !== "playing") return;
    orbs = undoSnapshot.orbs.map((o) => ({ ...o }));
    ledges = cloneLedges(undoSnapshot.ledges);
    score = undoSnapshot.score;
    dropsUsed = undoSnapshot.dropsUsed;
    totalMerges = undoSnapshot.totalMerges;
    shelvesPopped = undoSnapshot.shelvesPopped;
    starsCollected = undoSnapshot.starsCollected;
    highestTier = undoSnapshot.highestTier;
    wrenchProgress = undoSnapshot.wrenchProgress;
    wrenchCharges = undoSnapshot.wrenchCharges;
    bag = undoSnapshot.bag.slice();
    currentTier = undoSnapshot.currentTier;
    nextQueue = undoSnapshot.nextQueue.slice();
    pocketTier = undoSnapshot.pocketTier;
    dangerTimer = 0;
    undoSnapshot = null;
    undoBtn.disabled = true;
    dropCooldown = 0.08;
    spawnPopup(400, 210, "UNDONE!", "#0284c7", 1.0);
    tone(440, 0.08, "sine", 0.07, 560);
  }

  function spawnParticle(x, y, vx, vy, color, r, life, kind) {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particles[i];
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = vx;
        p.vy = vy;
        p.color = color;
        p.r = r;
        p.life = life;
        p.maxLife = life;
        p.kind = kind || "dot";
        return;
      }
    }
  }

  function burstConfetti(x, y, color, count) {
    const palette = [color, "#fef08a", "#ffffff", "#38bdf8", "#f43f5e", "#10b981"];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 210;
      const c = i < Math.ceil(count * 0.55) ? color : palette[i % palette.length];
      spawnParticle(x, y, Math.cos(ang) * spd, Math.sin(ang) * spd - 40, c, 3 + Math.random() * 4, 0.45 + Math.random() * 0.35, i % 3 === 0 ? "star" : "dot");
    }
  }

  function spawnPopup(x, y, text, color, scale) {
    popups.push({ x, y, text, color, scale: scale || 1, life: 0.95, maxLife: 0.95 });
  }

  function startRound(newMode, bpIndex, customChallenge) {
    mode = newMode || mode;
    if (typeof bpIndex === "number") blueprintIdx = clamp(bpIndex, 0, BLUEPRINTS.length - 1);
    if (customChallenge !== undefined) activeChallenge = customChallenge;

    if (mode === "daily") {
      activeSeed = activeChallenge ? activeChallenge.seed : todayUtcSeed();
      activeRng = makeRng(activeSeed);
    } else if (mode === "endless") {
      activeSeed = (Date.now() % 80000000) + 10000000;
      activeRng = makeRng(activeSeed);
      if (customChallenge === undefined) activeChallenge = null;
    } else {
      activeRng = null;
    }

    status = "playing";
    orbs = [];
    ledges = [];
    popups = [];
    starFlyers = [];
    score = 0;
    dropsUsed = 0;
    totalMerges = 0;
    shelvesPopped = 0;
    starsCollected = 0;
    highestTier = 1;
    runPeakTier = 1;
    runMaxCombo = 1;
    beatChallengeFired = false;
    wrenchProgress = 0;
    wrenchCharges = 0;
    comboCount = 0;
    comboTimer = 0;
    dangerTimer = 0;
    bumpCooldown = 0;
    dropCooldown = 0;
    shakeMag = 0;
    hitStop = 0;
    pocketTier = null;
    undoSnapshot = null;
    undoBtn.disabled = true;
    bag = [];
    endlessShelfNextMerge = 18;
    firstDropHint = mode === "endless" || mode === "daily";
    overlay.classList.add("hidden");
    overlayEmojiCard.classList.add("hidden");
    overlayShareBtn.classList.add("hidden");
    overlayShareFeedback.textContent = "";
    levelsDrawer.classList.add("hidden");
    shelfDrawer.classList.add("hidden");

    if (mode === "endless") {
      // Immediate first-5-seconds delight: pinned sunlit ledge with 2 giggling Pip berries!
      ledges.push(makeLedge({ x: 356, y: 318, len: 196, angle: 0.08, stars: 1, bolts: [{ off: 12, tier: 0 }] }));
      orbs.push(createOrb(332, 282, 0, 2.0));
      orbs.push(createOrb(472, 520, 1, 2.0));
      currentTier = 0; // Guaranteed first-click merge + bolt pop!
      nextQueue = [1, 0];
      aimX = 332;
      refillBag();
    } else if (mode === "daily") {
      // Seeded Daily Jar layout (deterministic across all players for the same seed!)
      const side = rand() < 0.5 ? -1 : 1;
      const ledgeX = 400 + side * Math.round(18 + rand() * 34);
      const ledgeY = 306 + Math.round(rand() * 30);
      const angle = -side * (0.06 + rand() * 0.08);
      const boltTier = Math.floor(rand() * 2); // 0 or 1 so click-1 feels great
      const orbX = ledgeX - side * 24;
      ledges.push(makeLedge({ x: ledgeX, y: ledgeY, len: 192, angle, stars: 1, bolts: [{ off: side * 14, tier: boltTier }] }));
      orbs.push(createOrb(orbX, ledgeY - 36, 0, 2.0));
      orbs.push(createOrb(400 - side * 78, 520, 1, 2.0));
      refillBag();
      currentTier = 0;
      nextQueue = [drawFromBag(), drawFromBag()];
      aimX = orbX;
    } else {
      const bp = BLUEPRINTS[blueprintIdx];
      ledges = bp.ledges.map(makeLedge);
      bp.orbs.forEach((o) => orbs.push(createOrb(o.x, o.y, o.t, 2.0)));
      refillBag();
      currentTier = bp.orbs.length > 0 && bp.orbs[0].t <= 2 ? bp.orbs[0].t : drawFromBag();
      nextQueue = [drawFromBag(), drawFromBag()];
      aimX = 400;
    }

    updateUiChrome();
  }

  function updateUiChrome() {
    modeEndlessBtn.classList.toggle("active", mode === "endless");
    modeEndlessBtn.setAttribute("aria-selected", String(mode === "endless"));
    modeDailyBtn.classList.toggle("active", mode === "daily");
    modeDailyBtn.setAttribute("aria-selected", String(mode === "daily"));
    openLevelsBtn.classList.toggle("active", mode === "blueprint");
    openLevelsBtn.setAttribute("aria-selected", String(mode === "blueprint"));
    starPill.textContent = `${totalStars()}★`;
    soundBtn.textContent = saveData.muted ? "Muted" : "Sound";
    soundBtn.classList.toggle("muted-off", saveData.muted);
    soundBtn.setAttribute("aria-pressed", String(!saveData.muted));
    pauseBtn.textContent = status === "paused" ? "Resume" : "Pause";
    undoBtn.disabled = !undoSnapshot || status !== "playing";
    bumpBtn.disabled = bumpCooldown > 0 || status !== "playing";
    bumpBtn.textContent = bumpCooldown > 0 ? `Bump (${Math.ceil(bumpCooldown)}s)` : "Bump";
  }

  function maybeSpawnEndlessLedge() {
    if (mode !== "endless" && mode !== "daily") return;
    const pinnedCount = ledges.filter((l) => l.state === "pinned").length;
    if (pinnedCount > 0 || totalMerges < endlessShelfNextMerge) return;

    // Only spawn when jar isn't overcrowded near the top
    let minY = JAR_BOTTOM;
    orbs.forEach((o) => { minY = Math.min(minY, o.y - o.r); });
    if (minY < 340) return;

    const side = rand() < 0.5 ? -1 : 1;
    const angle = side * (0.06 + rand() * 0.09);
    const x = 400 + side * (22 + rand() * 24);
    const twoBolts = totalMerges >= 34;
    const bolts = twoBolts
      ? [{ off: -52, tier: Math.floor(rand() * 3) }, { off: 52, tier: Math.floor(rand() * 3) }]
      : [{ off: side * 20, tier: Math.floor(rand() * 3) }];

    ledges.push(makeLedge({ x, y: 272, len: twoBolts ? 210 : 178, angle, stars: twoBolts ? 2 : 1, bolts }));
    endlessShelfNextMerge = totalMerges + 18;
    spawnPopup(x, 232, "NEW LEDGE!", "#0284c7", 1.0);
  }

  function popBolt(ledge, bolt, byWrench) {
    if (bolt.popped) return;
    bolt.popped = true;
    bolt.popAnim = 1;
    const pos = boltWorldPos(ledge, bolt);
    burstConfetti(pos.x, pos.y, ORBS[bolt.tier].color, 12);
    playBoltPop();
    score += byWrench ? 60 : 75;
    spawnPopup(pos.x, pos.y - 16, byWrench ? "UNBOLTED!" : "POP!", ORBS[bolt.tier].color, 0.95);
    if (byWrench) awardBadge("wrench_wiz");

    if (ledge.bolts.every((b) => b.popped) && ledge.state === "pinned") {
      ledge.state = "falling";
      ledge.vy = 60;
      ledge.spin = (Math.random() < 0.5 ? -1 : 1) * 1.4;
      shelvesPopped += 1;
      shakeMag = Math.max(shakeMag, 4.5);
      playLedgeDrop();
      if (window.GamePadGoals) window.GamePadGoals.unlock("snap-jar", "pop_bolt");
      spawnPopup(ledge.x, ledge.y - 18, "UNLATCHED!", "#f59e0b", 1.2);
      burstConfetti(ledge.x, ledge.y, "#38bdf8", 16);
      score += 120;

      if (shelvesPopped >= 3) awardBadge("avalanche");

      for (let i = 0; i < ledge.stars; i++) {
        starsCollected += 1;
        score += 100;
        starFlyers.push({ x: ledge.x + (i - (ledge.stars - 1) / 2) * 32, y: ledge.y - 14, tx: 102, ty: 170, t: 0 });
      }
      ledge.stars = 0;
    }
  }

  function dropOrb() {
    if (status !== "playing" || dropCooldown > 0) return;
    if (orbs.length >= MAX_ORBS) return;
    if (mode === "blueprint" && dropsUsed >= BLUEPRINTS[blueprintIdx].maxDrops) return;

    saveUndoSnapshot();
    const r = ORBS[currentTier].r;
    const x = clamp(aimX, JAR_LEFT + r + 4, JAR_RIGHT - r - 4);
    const orb = createOrb(x, DROP_Y, currentTier, 0);
    orb.vy = 65;
    orbs.push(orb);
    dropsUsed += 1;
    firstDropHint = false;
    dropCooldown = 0.28;
    playPlop(currentTier);

    currentTier = nextQueue.shift();
    nextQueue.push(drawFromBag());
    aimX = clamp(aimX, JAR_LEFT + ORBS[currentTier].r + 4, JAR_RIGHT - ORBS[currentTier].r - 4);
    updateUiChrome();
  }

  function swapPocket() {
    if (status !== "playing") return;
    const oldCurrent = currentTier;
    if (pocketTier === null) {
      pocketTier = oldCurrent;
      currentTier = nextQueue.shift();
      nextQueue.push(drawFromBag());
    } else {
      currentTier = pocketTier;
      pocketTier = oldCurrent;
    }
    aimX = clamp(aimX, JAR_LEFT + ORBS[currentTier].r + 4, JAR_RIGHT - ORBS[currentTier].r - 4);
    tone(660, 0.08, "triangle", 0.08, 820);
  }

  function triggerJarBump() {
    if (status !== "playing" || bumpCooldown > 0) return;
    bumpCooldown = BUMP_COOLDOWN;
    shakeMag = 6.5;
    playBump();
    const dir = Math.random() < 0.5 ? -1 : 1;
    orbs.forEach((o) => {
      o.vx += dir * (95 + Math.random() * 65);
      o.vy -= 140 + Math.random() * 90;
      o.squash = 0.35;
    });
    spawnPopup(400, 210, "BUMP!", "#f59e0b", 1.15);
    updateUiChrome();
  }

  function resolveOrbLedge(orb, ledge) {
    const halfL = ledge.len / 2;
    const halfT = ledge.thickness / 2;
    const cos = Math.cos(-ledge.angle);
    const sin = Math.sin(-ledge.angle);
    const dx = orb.x - ledge.x;
    const dy = orb.y - ledge.y;
    const lx = dx * cos - dy * sin;
    const ly = dx * sin + dy * cos;

    const cx = clamp(lx, -halfL, halfL);
    const cy = clamp(ly, -halfT, halfT);
    const diffX = lx - cx;
    const diffY = ly - cy;
    const distSq = diffX * diffX + diffY * diffY;

    if (distSq >= orb.r * orb.r) return;

    let nxLocal = 0;
    let nyLocal = -1;
    let pen = 0;

    if (distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      nxLocal = diffX / dist;
      nyLocal = diffY / dist;
      pen = orb.r - dist;
    } else {
      pen = orb.r + halfT - Math.abs(ly);
      nyLocal = ly >= 0 ? 1 : -1;
    }

    const wCos = Math.cos(ledge.angle);
    const wSin = Math.sin(ledge.angle);
    const nx = nxLocal * wCos - nyLocal * wSin;
    const ny = nxLocal * wSin + nyLocal * wCos;

    orb.x += nx * pen * 0.92;
    orb.y += ny * pen * 0.92;

    const vn = orb.vx * nx + orb.vy * ny;
    if (vn < 0) {
      if (Math.abs(vn) > 180) orb.squash = Math.min(0.42, Math.abs(vn) * 0.0014);
      const bounce = Math.abs(vn) > 110 ? 0.24 : 0.02;
      orb.vx -= (1 + bounce) * vn * nx;
      orb.vy -= (1 + bounce) * vn * ny;
      // Tangential friction
      const tx = -ny;
      const ty = nx;
      const vt = orb.vx * tx + orb.vy * ty;
      orb.vx -= vt * 0.08 * tx;
      orb.vy -= vt * 0.08 * ty;
    }
  }

  function handleMerges() {
    const removed = new Set();
    const spawned = [];

    for (let i = 0; i < orbs.length; i++) {
      const a = orbs[i];
      if (removed.has(a.id) || a.mergeCooldown > 0) continue;
      for (let j = i + 1; j < orbs.length; j++) {
        const b = orbs[j];
        if (removed.has(b.id) || b.mergeCooldown > 0 || a.tier !== b.tier) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.r + b.r;
        if (dx * dx + dy * dy <= (minDist + 2.5) * (minDist + 2.5)) {
          removed.add(a.id);
          removed.add(b.id);

          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;

          totalMerges += 1;
          comboCount = comboTimer > 0 ? comboCount + 1 : 1;
          comboTimer = 2.4;
          if (comboCount > runMaxCombo) runMaxCombo = comboCount;
          if (comboCount > saveData.maxCombo) {
            saveData.maxCombo = comboCount;
            persistSave();
          }
          if (comboCount >= 3 && window.GamePadGoals) window.GamePadGoals.unlock("snap-jar", "combo_3");
          if (comboCount >= 4) awardBadge("combo4");

          // Overflow Grace rescue!
          if (dangerTimer > 0.35) {
            dangerTimer = 0;
            awardBadge("rim_saver");
            playSaved();
            spawnPopup(400, DANGER_Y - 12, "SAVED!", "#10b981", 1.25);
            burstConfetti(mx, my, "#10b981", 18);
          }

          // Charge Wrench Meter every 3 merges
          wrenchProgress += 1;
          if (wrenchProgress >= 3) {
            wrenchProgress = 0;
            if (wrenchCharges < 2) {
              wrenchCharges += 1;
              spawnPopup(104, 240, "+1 WRENCH!", "#f59e0b", 0.92);
            }
          }

          if (a.tier === ORBS.length - 1) {
            // MEGA FIZZ CLEAR!
            score += 2500 * Math.max(1, comboCount);
            shakeMag = 8;
            hitStop = 0.05;
            burstConfetti(mx, my, "#f472b6", 36);
            spawnPopup(mx, my - 20, "MEGA FIZZ! +2500", "#db2777", 1.35);
            playFanfare();
            // Clear nearby tiny orbs gently
            orbs.forEach((other) => {
              if (!removed.has(other.id) && other.tier <= 2 && Math.hypot(other.x - mx, other.y - my) < 210) {
                removed.add(other.id);
                burstConfetti(other.x, other.y, ORBS[other.tier].color, 8);
              }
            });
          } else {
            const newTier = a.tier + 1;
            const child = createOrb(mx, my, newTier, 0.3);
            child.vx = (a.vx + b.vx) * 0.3;
            child.vy = -125;
            child.squash = 0.42;
            child.mergeCooldown = 0.06;
            spawned.push(child);

            const pts = ORBS[newTier].pts * Math.min(8, comboCount);
            score += pts;
            burstConfetti(mx, my, ORBS[newTier].color, 12 + newTier * 2);
            playMergeChime(comboCount, newTier);
            if (newTier >= 4) {
              hitStop = 0.028;
              shakeMag = Math.max(shakeMag, 3.2);
            }

            if (comboCount >= 2) {
              const label = comboCount >= 4 ? `FIZZ x${comboCount}!` : `${comboCount}x COMBO!`;
              spawnPopup(mx, my - child.r, label, ORBS[newTier].rim, 1 + Math.min(0.35, comboCount * 0.06));
            }

            // Proximity Star-Bolt pop check
            ledges.forEach((ledge) => {
              if (ledge.state !== "pinned") return;
              ledge.bolts.forEach((bolt) => {
                if (bolt.popped) return;
                const bp = boltWorldPos(ledge, bolt);
                const d = Math.hypot(mx - bp.x, my - bp.y);
                if (d <= child.r + 74 && (a.tier === bolt.tier || newTier >= 3)) {
                  popBolt(ledge, bolt, false);
                }
              });
            });
          }

          if (mode === "endless" && score > saveData.bestScore) {
            saveData.bestScore = score;
            persistSave();
          }
          if (mode === "daily") {
            if (score > 0 && window.GamePadGoals) window.GamePadGoals.unlock("snap-jar", "daily_play");
            const todayStr = seedToDateStr(todayUtcSeed());
            if (!activeChallenge && activeSeed === todayUtcSeed()) {
              if (saveData.dailyBestDate !== todayStr || score > saveData.dailyBest) {
                saveData.dailyBest = score;
                saveData.dailyBestDate = todayStr;
                persistSave();
              }
            }
            if (activeChallenge && !beatChallengeFired && score > activeChallenge.targetScore) {
              beatChallengeFired = true;
              burstConfetti(400, 220, "#fbbf24", 28);
              playFanfare();
              spawnPopup(400, 200, "YOU BEAT IT!", "#047857", 1.35);
            }
          }
          break;
        }
      }
    }

    if (removed.size > 0) {
      orbs = orbs.filter((o) => !removed.has(o.id)).concat(spawned);
    }
  }

  function checkEndConditions(dt) {
    if (status !== "playing") return;

    // Blueprint Win Check
    if (mode === "blueprint") {
      const bp = BLUEPRINTS[blueprintIdx];
      const allShelvesPopped = ledges.every((l) => l.state !== "pinned");
      const hasTargetOrb = orbs.some((o) => o.tier >= bp.targetTier);
      if (allShelvesPopped && hasTargetOrb) {
        const dropsLeft = bp.maxDrops - dropsUsed;
        const starsEarned = dropsLeft >= 3 ? 3 : dropsLeft >= 1 ? 2 : 1;
        const prev = saveData.blueprintStars[String(blueprintIdx)] || 0;
        if (starsEarned > prev) {
          saveData.blueprintStars[String(blueprintIdx)] = starsEarned;
          persistSave();
        }
        status = "won";
        playFanfare();
        showResultModal(true, starsEarned, bp.name, dropsLeft);
        return;
      }

      // Out of drops & physics settled
      if (dropsUsed >= bp.maxDrops) {
        const maxSpeed = orbs.reduce((m, o) => Math.max(m, Math.hypot(o.vx, o.vy)), 0);
        if (maxSpeed < 22 && dropCooldown <= 0 && comboTimer < 1.2) {
          status = "gameover";
          showResultModal(false, 0, bp.name, 0);
          return;
        }
      }
    }

    // Overflow Grace Ring check
    let offending = false;
    for (let i = 0; i < orbs.length; i++) {
      const o = orbs[i];
      if (o.age >= 1.25 && o.y - o.r < DANGER_Y) {
        offending = true;
        break;
      }
    }

    if (offending) {
      dangerTimer += dt;
      if (dangerTimer >= GRACE_SECONDS) {
        status = "gameover";
        tone(290, 0.22, "sine", 0.08, 155);
        showResultModal(false, 0, mode === "blueprint" ? BLUEPRINTS[blueprintIdx].name : "Jar Full!", 0);
      }
    } else {
      dangerTimer = Math.max(0, dangerTimer - dt * 1.4);
    }
  }

  function recordDailyStreakIfPlayed() {
    if (mode !== "daily" || score <= 0) return;
    const todayStr = seedToDateStr(todayUtcSeed());
    if (!activeChallenge && activeSeed === todayUtcSeed()) {
      if (saveData.dailyLastDate !== todayStr) {
        const yesterday = prevUtcDateStr(todayStr);
        saveData.dailyStreak = saveData.dailyLastDate === yesterday ? (saveData.dailyStreak || 0) + 1 : 1;
        saveData.dailyLastDate = todayStr;
      }
      if (saveData.dailyBestDate !== todayStr || score > saveData.dailyBest) {
        saveData.dailyBest = score;
        saveData.dailyBestDate = todayStr;
      }
      persistSave();
    }
  }

  function buildChallengeHash() {
    return `#s=${activeSeed}-${Math.max(0, Math.round(score))}-${clamp(runMaxCombo, 1, 999)}`;
  }

  function buildEmojiCard() {
    const label = mode === "daily" ? `Daily ${seedToDateStr(activeSeed)}` : "Endless Fizz";
    const crown = activeChallenge && score > activeChallenge.targetScore ? " 👑" : "";
    const tierIcons = [];
    for (let t = 0; t <= Math.min(ORBS.length - 1, runPeakTier); t++) {
      tierIcons.push(ORB_EMOJIS[t]);
    }
    const burstRow = shelvesPopped > 0 ? "💥".repeat(Math.min(6, shelvesPopped)) : "🫧";
    return `SnapJar · ${label}${crown}\n${score} pts · ${runMaxCombo}x Fizz · ${burstRow}\n${tierIcons.join("")}`;
  }

  function showResultModal(won, starsEarned, titleText, dropsLeft) {
    recordDailyStreakIfPlayed();
    const isChallenge = mode === "daily" && Boolean(activeChallenge);
    const beatTarget = isChallenge && score > activeChallenge.targetScore;
    overlayShareFeedback.textContent = "";

    if (mode === "daily") {
      overlayBadge.textContent = isChallenge ? "FRIEND CHALLENGE" : `DAILY ${seedToDateStr(activeSeed)}`;
    } else {
      overlayBadge.textContent = mode === "endless" ? "ENDLESS FIZZ" : `BLUEPRINT ${blueprintIdx + 1}/16`;
    }

    if (beatTarget) {
      overlayTitle.textContent = "YOU BEAT IT!";
    } else if (won) {
      overlayTitle.textContent = "Jar Cleared!";
    } else {
      overlayTitle.textContent = mode === "blueprint" ? "Out of Drops!" : "Jar Full!";
    }

    if (won) {
      overlayStars.classList.remove("hidden");
      overlayStars.textContent = "★".repeat(starsEarned) + "☆".repeat(3 - starsEarned);
      overlaySub.textContent = `${titleText} complete with ${dropsLeft} ${dropsLeft === 1 ? "drop" : "drops"} left!`;
      overlayPrimaryBtn.textContent = blueprintIdx + 1 < BLUEPRINTS.length ? "Next Jar" : "Play Again";
      overlaySecondaryBtn.classList.remove("hidden");
      overlaySecondaryBtn.textContent = "Jars Menu";
      overlayEmojiCard.classList.add("hidden");
      overlayShareBtn.classList.add("hidden");
    } else {
      overlayStars.classList.add("hidden");
      if (isChallenge) {
        overlaySub.textContent = beatTarget
          ? `You topped ${activeChallenge.targetScore} pts! Send your new score right back!`
          : `Target was ${activeChallenge.targetScore} pts. Hit Retry to chase it on the exact same jar!`;
      } else if (mode === "daily") {
        overlaySub.textContent = `Today's streak: ${saveData.dailyStreak || 1} day${saveData.dailyStreak === 1 ? "" : "s"}. Share your cascade card!`;
      } else {
        overlaySub.textContent = mode === "endless"
          ? "So close! Use Swap Pocket, Wrench bolts, or Undo to push your cascade even higher."
          : "No worries—try a different drop angle or pop the bolt with a Wrench charge!";
      }
      overlayPrimaryBtn.textContent = "Retry Instant";
      if (mode === "blueprint") {
        overlaySecondaryBtn.classList.remove("hidden");
        overlaySecondaryBtn.textContent = "Jars Menu";
        overlayEmojiCard.classList.add("hidden");
        overlayShareBtn.classList.add("hidden");
      } else {
        overlaySecondaryBtn.classList.add("hidden");
        overlayEmojiCard.textContent = buildEmojiCard();
        overlayEmojiCard.classList.remove("hidden");
        overlayShareBtn.textContent = "Copy Challenge";
        overlayShareBtn.classList.remove("hidden");
      }
    }

    const midLabel = mode === "blueprint"
      ? "Shelves"
      : isChallenge
        ? "Target"
        : mode === "daily"
          ? "Daily Best"
          : "Best";
    const midVal = mode === "blueprint"
      ? `${shelvesPopped}/${ledges.length}`
      : isChallenge
        ? activeChallenge.targetScore
        : mode === "daily"
          ? (saveData.dailyBestDate === seedToDateStr(todayUtcSeed()) ? saveData.dailyBest : score)
          : saveData.bestScore;

    overlayStats.innerHTML =
      `<div class="ostat"><span>Score</span><strong>${score}</strong></div>` +
      `<div class="ostat"><span>${midLabel}</span><strong>${midVal}</strong></div>` +
      `<div class="ostat"><span>Run Combo</span><strong>${runMaxCombo}x</strong></div>`;

    overlay.classList.remove("hidden");
    updateUiChrome();
  }

  function stepPhysics(dt) {
    if (status !== "playing") return;

    simTime += dt;
    if (dropCooldown > 0) dropCooldown = Math.max(0, dropCooldown - dt);
    if (bumpCooldown > 0) {
      const prevSec = Math.ceil(bumpCooldown);
      bumpCooldown = Math.max(0, bumpCooldown - dt);
      if (Math.ceil(bumpCooldown) !== prevSec) updateUiChrome();
    }
    if (comboTimer > 0) {
      comboTimer = Math.max(0, comboTimer - dt);
      if (comboTimer === 0) comboCount = 0;
    }
    shakeMag = Math.max(0, shakeMag - dt * 18);

    // Keyboard aim
    const aimSpeed = keys.shift ? 150 : 350;
    if (keys.left) aimX -= aimSpeed * dt;
    if (keys.right) aimX += aimSpeed * dt;
    const curR = ORBS[currentTier].r;
    aimX = clamp(aimX, JAR_LEFT + curR + 4, JAR_RIGHT - curR - 4);

    if (wrenchFx) {
      wrenchFx.t += dt * 4.2;
      if (wrenchFx.t >= 1) wrenchFx = null;
    }

    if (hitStop > 0) {
      hitStop = Math.max(0, hitStop - dt);
      return;
    }

    // Update falling ledges
    ledges.forEach((l) => {
      if (l.state === "falling") {
        l.vy += GRAVITY * 0.85 * dt;
        l.y += l.vy * dt;
        l.angle += l.spin * dt;
        l.alpha = Math.max(0, l.alpha - dt * 1.1);
        if (l.alpha <= 0) l.state = "gone";
      }
      l.bolts.forEach((b) => {
        if (b.popAnim > 0) b.popAnim = Math.max(0, b.popAnim - dt * 3);
      });
    });

    const subDt = dt / SUB_STEPS;
    for (let s = 0; s < SUB_STEPS; s++) {
      orbs.forEach((o) => {
        o.vy += GRAVITY * subDt;
        o.vx *= 0.996;
        o.vy *= 0.996;
        o.x += o.vx * subDt;
        o.y += o.vy * subDt;
        o.age += subDt;
        if (o.mergeCooldown > 0) o.mergeCooldown = Math.max(0, o.mergeCooldown - subDt);
        o.squash = Math.max(0, o.squash - subDt * 2.2);

        // Walls
        if (o.x - o.r < JAR_LEFT + 3) {
          o.x = JAR_LEFT + 3 + o.r;
          o.vx = Math.abs(o.vx) * 0.25;
        } else if (o.x + o.r > JAR_RIGHT - 3) {
          o.x = JAR_RIGHT - 3 - o.r;
          o.vx = -Math.abs(o.vx) * 0.25;
        }
        if (o.y + o.r > JAR_BOTTOM - 3) {
          o.y = JAR_BOTTOM - 3 - o.r;
          if (Math.abs(o.vy) > 170) o.squash = Math.min(0.42, Math.abs(o.vy) * 0.0014);
          o.vy = Math.abs(o.vy) > 90 ? -Math.abs(o.vy) * 0.22 : 0;
          o.vx *= 0.93;
        }

        // Pinned ledges
        for (let k = 0; k < ledges.length; k++) {
          if (ledges[k].state === "pinned") {
            resolveOrbLedge(o, ledges[k]);
          }
        }
      });

      // Circle vs Circle
      for (let i = 0; i < orbs.length; i++) {
        const a = orbs[i];
        for (let j = i + 1; j < orbs.length; j++) {
          const b = orbs[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDist = a.r + b.r;
          const dSq = dx * dx + dy * dy;
          if (dSq >= minDist * minDist) continue;

          const dist = Math.sqrt(Math.max(0.0001, dSq));
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;
          if (overlap > 0.25) {
            const totalMass = a.r * a.r + b.r * b.r;
            const ratioA = (b.r * b.r) / totalMass;
            const ratioB = (a.r * a.r) / totalMass;
            a.x -= nx * overlap * ratioA * 0.85;
            a.y -= ny * overlap * ratioA * 0.85;
            b.x += nx * overlap * ratioB * 0.85;
            b.y += ny * overlap * ratioB * 0.85;
          }

          const rvx = b.vx - a.vx;
          const rvy = b.vy - a.vy;
          const vn = rvx * nx + rvy * ny;
          if (vn < 0) {
            const bounce = Math.abs(vn) > 100 ? 0.16 : 0.02;
            const imp = -(1 + bounce) * vn * 0.5;
            a.vx -= imp * nx;
            a.vy -= imp * ny;
            b.vx += imp * nx;
            b.vy += imp * ny;
          }
        }
      }

      handleMerges();
    }

    // Particles & popups
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) { p.active = false; continue; }
      p.vy += 260 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.life -= dt;
      pop.y -= 34 * dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    for (let i = starFlyers.length - 1; i >= 0; i--) {
      const sf = starFlyers[i];
      sf.t += dt * 1.9;
      if (sf.t >= 1) {
        saveData.bonusStars = (saveData.bonusStars || 0) + 1;
        persistSave();
        updateUiChrome();
        starFlyers.splice(i, 1);
      }
    }

    maybeSpawnEndlessLedge();
    checkEndConditions(dt);
  }

  // Exact downward sweep preview for dropper line
  function computeDropPreviewY(x, r) {
    for (let y = DROP_Y; y <= JAR_BOTTOM - r - 3; y += 4) {
      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];
        const dx = x - o.x;
        const dy = y - o.y;
        const lim = r + o.r;
        if (dx * dx + dy * dy <= lim * lim) {
          return y;
        }
      }
      for (let k = 0; k < ledges.length; k++) {
        const l = ledges[k];
        if (l.state !== "pinned") continue;
        const halfL = l.len / 2;
        const halfT = l.thickness / 2;
        const cos = Math.cos(-l.angle);
        const sin = Math.sin(-l.angle);
        const dx = x - l.x;
        const dy = y - l.y;
        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;
        const cx = clamp(lx, -halfL, halfL);
        const cy = clamp(ly, -halfT, halfT);
        const ddx = lx - cx;
        const ddy = ly - cy;
        if (ddx * ddx + ddy * ddy <= r * r) {
          return y;
        }
      }
    }
    return JAR_BOTTOM - r - 3;
  }

  // Shape drawing helpers (colorblind emblems + expressive faces)
  function drawStarPath(cx, cy, outerR, innerR, pts) {
    ctx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / pts;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawOrbGraphic(x, y, tier, r, opts) {
    const def = ORBS[tier];
    const sq = (opts && opts.squash) || 0;
    const lookX = (opts && opts.lookX) || 0;
    const lookY = (opts && opts.lookY) || 0;
    const danger = Boolean(opts && opts.danger);
    const halo = Boolean(opts && opts.halo);

    ctx.save();
    ctx.translate(x, y);

    if (halo) {
      ctx.beginPath();
      ctx.arc(0, 0, r + 7 + Math.sin(simTime * 8) * 2.5, 0, Math.PI * 2);
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    ctx.scale(1 + sq * 0.45, 1 - sq * 0.35);

    // Body
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    if (tier === 7) {
      const grad = ctx.createLinearGradient(-r, -r, r, r);
      grad.addColorStop(0, "#fb7185");
      grad.addColorStop(0.35, "#fbbf24");
      grad.addColorStop(0.68, "#34d399");
      grad.addColorStop(1, "#38bdf8");
      ctx.fillStyle = grad;
    } else {
      const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.24, def.color);
      grad.addColorStop(1, def.rim);
      ctx.fillStyle = grad;
    }
    ctx.fill();
    ctx.strokeStyle = "#3b2314";
    ctx.lineWidth = Math.max(2, r * 0.085);
    ctx.stroke();

    // Gloss highlight
    ctx.beginPath();
    ctx.ellipse(-r * 0.32, -r * 0.38, r * 0.24, r * 0.13, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.48)";
    ctx.fill();

    // Colorblind emblem badge (bottom center of orb)
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    const ey = r * 0.56;
    const er = Math.max(3, r * 0.14);
    if (def.shape === "dot") {
      ctx.beginPath(); ctx.arc(0, ey, er * 0.85, 0, Math.PI * 2); ctx.fill();
    } else if (def.shape === "tri") {
      ctx.beginPath(); ctx.moveTo(0, ey - er); ctx.lineTo(er, ey + er * 0.8); ctx.lineTo(-er, ey + er * 0.8); ctx.closePath(); ctx.fill();
    } else if (def.shape === "star" || def.shape === "crown") {
      drawStarPath(0, ey, er * 1.15, er * 0.5, 5); ctx.fill();
    } else if (def.shape === "heart") {
      ctx.beginPath(); ctx.moveTo(0, ey + er); ctx.lineTo(-er, ey); ctx.lineTo(0, ey - er); ctx.lineTo(er, ey); ctx.closePath(); ctx.fill();
    } else if (def.shape === "ring") {
      ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, ey, er * 0.8, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.fillRect(-er, ey - er * 0.45, er * 2, er * 0.9);
    }

    // Expressive face
    const eyeSep = r * 0.3;
    const eyeY = -r * 0.04;
    const eyeR = Math.max(2.2, r * 0.115);

    ctx.fillStyle = "#3b2314";
    if (sq > 0.25) {
      // Squinted happy eyes on bounce
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = "#3b2314";
      ctx.beginPath();
      ctx.moveTo(-eyeSep - 3, eyeY - 2); ctx.lineTo(-eyeSep + 3, eyeY + 1); ctx.lineTo(-eyeSep - 3, eyeY + 3);
      ctx.moveTo(eyeSep + 3, eyeY - 2); ctx.lineTo(eyeSep - 3, eyeY + 1); ctx.lineTo(eyeSep + 3, eyeY + 3);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-eyeSep + lookX, eyeY + lookY, eyeR, 0, Math.PI * 2);
      ctx.arc(eyeSep + lookX, eyeY + lookY, eyeR, 0, Math.PI * 2);
      ctx.fill();
      // Tiny eye sparkle
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-eyeSep + lookX - eyeR * 0.3, eyeY + lookY - eyeR * 0.3, eyeR * 0.35, 0, Math.PI * 2);
      ctx.arc(eyeSep + lookX - eyeR * 0.3, eyeY + lookY - eyeR * 0.3, eyeR * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // Smile or nervous O
    ctx.strokeStyle = "#3b2314";
    ctx.lineWidth = Math.max(1.8, r * 0.075);
    ctx.lineCap = "round";
    if (danger) {
      ctx.beginPath(); ctx.arc(0, r * 0.24, eyeR * 1.15, 0, Math.PI * 2); ctx.stroke();
      // Sweat drop
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.arc(r * 0.52, -r * 0.26, Math.max(2.5, r * 0.1), 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, r * 0.1, r * (halo ? 0.22 : 0.16), 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawPanelCard(x, y, w, h, theme) {
    ctx.fillStyle = theme.card;
    ctx.strokeStyle = "rgba(120,53,15,0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 16);
    ctx.fill();
    ctx.stroke();
  }

  function drawScene() {
    const theme = activeTheme();
    ctx.save();

    if (shakeMag > 0.2 && !prefersReducedMotion) {
      ctx.translate((Math.random() - 0.5) * shakeMag * 2, (Math.random() - 0.5) * shakeMag * 2);
    }

    // Sunlit workshop background
    const bgGrad = ctx.createLinearGradient(0, 0, LOGICAL_W, LOGICAL_H);
    bgGrad.addColorStop(0, theme.bgTop);
    bgGrad.addColorStop(1, theme.bgBot);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Soft sunbeams
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath(); ctx.moveTo(100, 0); ctx.lineTo(290, 0); ctx.lineTo(130, 600); ctx.lineTo(0, 600); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.beginPath(); ctx.moveTo(520, 0); ctx.lineTo(690, 0); ctx.lineTo(540, 600); ctx.lineTo(400, 600); ctx.closePath(); ctx.fill();

    // Wooden shelf table base
    ctx.fillStyle = theme.wood;
    ctx.fillRect(0, JAR_BOTTOM + 4, LOGICAL_W, LOGICAL_H - JAR_BOTTOM);
    ctx.fillStyle = theme.woodDark;
    ctx.fillRect(0, JAR_BOTTOM + 4, LOGICAL_W, 5);

    // --- LEFT WING HUD ---
    drawPanelCard(20, 26, 168, 128, theme);
    ctx.fillStyle = mode === "daily" ? "#047857" : theme.wood;
    ctx.font = "800 11px ui-monospace, monospace";
    ctx.textAlign = "left";
    const hudModeText = mode === "endless"
      ? "ENDLESS FIZZ"
      : mode === "daily"
        ? (activeChallenge ? "CHALLENGE JAR" : `DAILY ${seedToDateStr(activeSeed).slice(5)}`)
        : `BLUEPRINT ${blueprintIdx + 1}/16`;
    ctx.fillText(hudModeText, 34, 48);
    ctx.fillStyle = theme.woodDark;
    ctx.font = "900 28px ui-monospace, monospace";
    ctx.fillText(String(score), 34, 80);
    ctx.fillStyle = activeChallenge && score > activeChallenge.targetScore ? "#047857" : theme.wood;
    ctx.font = "700 12px system-ui, sans-serif";
    const hudLine1 = mode === "blueprint"
      ? `Shelves: ${shelvesPopped}/${ledges.length}`
      : activeChallenge
        ? (score > activeChallenge.targetScore ? `BEAT ${activeChallenge.targetScore}!` : `Beat ${activeChallenge.targetScore}!`)
        : mode === "daily"
          ? `Day Best: ${saveData.dailyBestDate === seedToDateStr(todayUtcSeed()) ? saveData.dailyBest : 0}`
          : `Best: ${saveData.bestScore}`;
    ctx.fillText(hudLine1, 34, 108);
    ctx.fillStyle = theme.wood;
    ctx.fillText(mode === "daily" && !activeChallenge ? `Streak: ${saveData.dailyStreak || 0}d` : `Stars: ${totalStars()}★`, 34, 130);

    // Wrench Charge Card
    drawPanelCard(20, 170, 168, 106, theme);
    ctx.fillStyle = wrenchCharges > 0 ? "#b45309" : theme.wood;
    ctx.font = "800 11px ui-monospace, monospace";
    ctx.fillText("WRENCH CHARGE", 34, 192);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < wrenchProgress || wrenchCharges > 0 ? "#f59e0b" : "rgba(120,53,15,0.16)";
      ctx.beginPath();
      ctx.roundRect(34 + i * 48, 204, 40, 12, 6);
      ctx.fill();
    }
    ctx.fillStyle = theme.woodDark;
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.fillText(wrenchCharges > 0 ? `${wrenchCharges} Ready! Tap Bolt` : `Merge ${3 - wrenchProgress} more`, 34, 240);
    ctx.fillStyle = theme.wood;
    ctx.font = "600 10px system-ui, sans-serif";
    ctx.fillText("Pops any Star-Bolt!", 34, 258);

    // Swap Pocket Card
    drawPanelCard(20, 294, 168, 134, theme);
    ctx.fillStyle = theme.wood;
    ctx.font = "800 11px ui-monospace, monospace";
    ctx.fillText("SWAP POCKET (C)", 34, 316);
    ctx.beginPath();
    ctx.arc(104, 372, 39, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(120,53,15,0.08)";
    ctx.fill();
    ctx.strokeStyle = "rgba(120,53,15,0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (pocketTier !== null) {
      drawOrbGraphic(104, 372, pocketTier, Math.min(31, ORBS[pocketTier].r), {});
    } else {
      ctx.fillStyle = "rgba(120,53,15,0.4)";
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Hold Orb", 104, 376);
      ctx.textAlign = "left";
    }

    // --- RIGHT WING HUD ---
    drawPanelCard(612, 26, 168, 178, theme);
    ctx.fillStyle = theme.wood;
    ctx.font = "800 11px ui-monospace, monospace";
    ctx.fillText("NEXT-2 CHUTE", 626, 48);
    ctx.fillStyle = "rgba(120,53,15,0.08)";
    ctx.beginPath(); ctx.roundRect(654, 62, 84, 126, 42); ctx.fill();
    drawOrbGraphic(696, 98, nextQueue[0], Math.min(27, ORBS[nextQueue[0]].r), {});
    drawOrbGraphic(696, 152, nextQueue[1], Math.min(22, ORBS[nextQueue[1]].r), {});

    // Goal / Evolution Ring Card
    drawPanelCard(612, 222, 168, 224, theme);
    if (mode === "blueprint") {
      const bp = BLUEPRINTS[blueprintIdx];
      const hasTarget = orbs.some((o) => o.tier >= bp.targetTier);
      const allPopped = ledges.every((l) => l.state !== "pinned");
      ctx.fillStyle = theme.wood;
      ctx.font = "800 11px ui-monospace, monospace";
      ctx.fillText("JAR GOAL", 626, 244);
      ctx.fillStyle = theme.woodDark;
      ctx.font = "800 14px system-ui, sans-serif";
      ctx.fillText(bp.name, 626, 266);

      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillStyle = allPopped ? "#047857" : theme.woodDark;
      ctx.fillText(`${allPopped ? "✓" : "○"} Pop all shelves`, 626, 296);

      ctx.fillStyle = hasTarget ? "#047857" : theme.woodDark;
      ctx.fillText(`${hasTarget ? "✓" : "○"} Make ${ORBS[bp.targetTier].name}`, 626, 322);
      drawOrbGraphic(696, 366, bp.targetTier, Math.min(28, ORBS[bp.targetTier].r), {});

      const dropsLeft = Math.max(0, bp.maxDrops - dropsUsed);
      ctx.fillStyle = dropsLeft <= 3 ? "#e11d48" : theme.woodDark;
      ctx.font = "800 16px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`DROPS: ${dropsLeft}`, 696, 424);
      ctx.textAlign = "left";
    } else {
      ctx.fillStyle = theme.wood;
      ctx.font = "800 11px ui-monospace, monospace";
      ctx.fillText("CRITTER TIERS", 626, 244);
      for (let t = 0; t < ORBS.length; t++) {
        const col = t % 2;
        const row = Math.floor(t / 2);
        const cx = 656 + col * 76;
        const cy = 282 + row * 40;
        const unlocked = saveData.discoveredTiers.includes(t);
        ctx.globalAlpha = unlocked ? 1 : 0.3;
        drawOrbGraphic(cx - 12, cy, t, 14, {});
        ctx.fillStyle = theme.woodDark;
        ctx.font = "700 10px system-ui, sans-serif";
        ctx.fillText(ORBS[t].name, cx + 6, cy + 4);
        ctx.globalAlpha = 1;
      }
    }

    // --- GLASS JAR ---
    ctx.fillStyle = "rgba(69,26,3,0.16)";
    ctx.beginPath(); ctx.ellipse(400, JAR_BOTTOM + 12, JAR_W * 0.48, 12, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = theme.glass;
    ctx.beginPath();
    ctx.roundRect(JAR_LEFT, JAR_TOP, JAR_W, JAR_BOTTOM - JAR_TOP, [18, 18, 34, 34]);
    ctx.fill();

    // Overflow danger line
    ctx.save();
    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = dangerTimer > 0.1
      ? `rgba(225, 29, 72, ${0.55 + Math.sin(simTime * 14) * 0.35})`
      : "rgba(180, 83, 9, 0.35)";
    ctx.lineWidth = dangerTimer > 0.1 ? 3.5 : 2;
    ctx.beginPath(); ctx.moveTo(JAR_LEFT + 12, DANGER_Y); ctx.lineTo(JAR_RIGHT - 12, DANGER_Y); ctx.stroke();
    ctx.restore();

    // Dropper preview guide & magnetic match-highlight detection
    const curR = ORBS[currentTier].r;
    const dropX = clamp(aimX, JAR_LEFT + curR + 4, JAR_RIGHT - curR - 4);
    const previewY = computeDropPreviewY(dropX, curR);

    if (status === "playing") {
      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = "rgba(120,53,15,0.34)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(dropX, DROP_Y + curR); ctx.lineTo(dropX, previewY); ctx.stroke();
      ctx.restore();

      // Ghost resting outline
      ctx.beginPath();
      ctx.arc(dropX, previewY, curR, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(120,53,15,0.22)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Overhead dropper claw
      ctx.strokeStyle = theme.woodDark;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(dropX, 18); ctx.lineTo(dropX, DROP_Y - curR - 4); ctx.stroke();
      ctx.fillStyle = "#b45309";
      ctx.beginPath(); ctx.roundRect(dropX - 18, 12, 36, 12, 6); ctx.fill();

      drawOrbGraphic(dropX, DROP_Y, currentTier, curR, {});

      if (firstDropHint) {
        ctx.fillStyle = "rgba(69,26,3,0.84)";
        ctx.beginPath(); ctx.roundRect(dropX - 66, 30, 132, 24, 12); ctx.fill();
        ctx.fillStyle = "#fef3c7";
        ctx.font = "800 11px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Click to Drop & Pop!", dropX, 46);
        ctx.textAlign = "left";
      }
    }

    // Ledges & Star-Bolts
    ledges.forEach((l) => {
      if (l.state === "gone") return;
      ctx.save();
      ctx.globalAlpha = l.alpha;
      ctx.translate(l.x, l.y);
      ctx.rotate(l.angle);
      ctx.fillStyle = "rgba(186,230,253,0.88)";
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-l.len / 2, -l.thickness / 2, l.len, l.thickness, 7);
      ctx.fill();
      ctx.stroke();

      // Sugar Stars perched on top of pinned ledge
      for (let i = 0; i < l.stars; i++) {
        const sx = (i - (l.stars - 1) / 2) * 32;
        ctx.fillStyle = "#fbbf24";
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 1.6;
        drawStarPath(sx, -18 + Math.sin(simTime * 4 + i) * 2.5, 9, 4.5, 5);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // Star-Bolts
      l.bolts.forEach((b) => {
        if (b.popped) return;
        const bp = boltWorldPos(l, b);
        const def = ORBS[b.tier];
        ctx.save();
        if (wrenchCharges > 0) {
          ctx.beginPath();
          ctx.arc(bp.x, bp.y, 17 + Math.sin(simTime * 9) * 2.5, 0, Math.PI * 2);
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
        ctx.fillStyle = def.color;
        ctx.strokeStyle = "#3b2314";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(bp.x, bp.y, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fef9c3";
        drawStarPath(bp.x, bp.y, 6.5, 3, 5);
        ctx.fill();
        ctx.restore();
      });
    });

    // Render Orbs (with matching halo & gaze toward nearest matching buddy!)
    orbs.forEach((o) => {
      const inDanger = o.age >= 1.25 && o.y - o.r < DANGER_Y;
      const halo = status === "playing" && o.tier === currentTier &&
        Math.hypot(o.x - dropX, o.y - previewY) <= o.r + curR + 40;

      let lookX = 0;
      let lookY = 0;
      let nearestD = 180;
      for (let j = 0; j < orbs.length; j++) {
        const other = orbs[j];
        if (other.id === o.id || other.tier !== o.tier) continue;
        const d = Math.hypot(other.x - o.x, other.y - o.y);
        if (d < nearestD) {
          nearestD = d;
          lookX = ((other.x - o.x) / Math.max(1, d)) * Math.min(3, o.r * 0.08);
          lookY = ((other.y - o.y) / Math.max(1, d)) * Math.min(3, o.r * 0.08);
        }
      }
      drawOrbGraphic(o.x, o.y, o.tier, o.r, { squash: o.squash, lookX, lookY, danger: inDanger, halo });
    });

    // Jar border & glossy rim
    ctx.strokeStyle = theme.glassEdge;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(JAR_LEFT, JAR_TOP, JAR_W, JAR_BOTTOM - JAR_TOP, [18, 18, 34, 34]);
    ctx.stroke();

    // Wooden mouth collar
    ctx.fillStyle = theme.wood;
    ctx.strokeStyle = theme.woodDark;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(JAR_LEFT + 10, JAR_TOP - 10, JAR_W - 20, 16, 8); ctx.fill(); ctx.stroke();

    // Specular glass glare
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath(); ctx.roundRect(JAR_LEFT + 12, JAR_TOP + 22, 10, 290, 5); ctx.fill();

    // Radial 3.0s Overflow Grace Ring
    if (dangerTimer > 0.1) {
      const pct = clamp(dangerTimer / GRACE_SECONDS, 0, 1);
      ctx.save();
      ctx.fillStyle = "rgba(255,251,235,0.92)";
      ctx.beginPath(); ctx.arc(400, DANGER_Y - 22, 20, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#e11d48";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(400, DANGER_Y - 22, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - pct));
      ctx.stroke();
      ctx.fillStyle = "#be123c";
      ctx.font = "900 13px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(Math.ceil(GRACE_SECONDS - dangerTimer).toString(), 400, DANGER_Y - 22);
      ctx.restore();
    }

    // Flying Wrench animation
    if (wrenchFx) {
      const wx = wrenchFx.x + (wrenchFx.tx - wrenchFx.x) * wrenchFx.t;
      const wy = wrenchFx.y + (wrenchFx.ty - wrenchFx.y) * wrenchFx.t;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(wrenchFx.t * Math.PI * 4);
      ctx.fillStyle = "#f59e0b";
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 2;
      ctx.fillRect(-12, -4, 24, 8);
      ctx.strokeRect(-12, -4, 24, 8);
      ctx.restore();
    }

    // Flying Sugar Stars
    starFlyers.forEach((sf) => {
      const x = sf.x + (sf.tx - sf.x) * sf.t;
      const y = sf.y + (sf.ty - sf.y) * sf.t - Math.sin(sf.t * Math.PI) * 50;
      ctx.fillStyle = "#fbbf24";
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2;
      drawStarPath(x, y, 12, 5.5, 5);
      ctx.fill();
      ctx.stroke();
    });

    // Particles
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particles[i];
      if (!p.active) continue;
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      if (p.kind === "star") {
        drawStarPath(p.x, p.y, p.r * 1.3, p.r * 0.55, 5);
        ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // Floating Popups
    popups.forEach((pop) => {
      ctx.save();
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      ctx.font = `900 ${Math.round(18 * pop.scale)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.strokeStyle = "#fffbeb";
      ctx.lineWidth = 4;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    });

    ctx.restore();
  }

  // Coordinate mapping accounting for object-fit: contain
  function clientToCanvas(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / LOGICAL_W, rect.height / LOGICAL_H);
    const drawW = LOGICAL_W * scale;
    const drawH = LOGICAL_H * scale;
    const offX = rect.left + (rect.width - drawW) / 2;
    const offY = rect.top + (rect.height - drawH) / 2;
    return {
      x: (clientX - offX) / scale,
      y: (clientY - offY) / scale
    };
  }

  function tryClickBolt(px, py) {
    if (wrenchCharges <= 0 || status !== "playing") return false;
    for (let k = 0; k < ledges.length; k++) {
      const l = ledges[k];
      if (l.state !== "pinned") continue;
      for (let i = 0; i < l.bolts.length; i++) {
        const b = l.bolts[i];
        if (b.popped) continue;
        const bp = boltWorldPos(l, b);
        if (Math.hypot(px - bp.x, py - bp.y) <= 28) {
          wrenchCharges -= 1;
          wrenchFx = { x: 104, y: 215, tx: bp.x, ty: bp.y, t: 0 };
          popBolt(l, b, true);
          return true;
        }
      }
    }
    return false;
  }

  function renderLevelsDrawer() {
    levelsGrid.innerHTML = "";
    BLUEPRINTS.forEach((bp, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lvl-btn" + (mode === "blueprint" && blueprintIdx === idx ? " active" : "");
      const earned = saveData.blueprintStars[String(idx)] || 0;
      btn.innerHTML =
        `<strong>Jar ${idx + 1}</strong>` +
        `<span class="lvl-goal">${bp.name}</span>` +
        `<span class="lvl-stars">${"★".repeat(earned)}${"☆".repeat(3 - earned)}</span>`;
      btn.addEventListener("click", () => startRound("blueprint", idx));
      levelsGrid.appendChild(btn);
    });
  }

  function renderShelfDrawer() {
    const stars = totalStars();
    themesGrid.innerHTML = "";
    THEMES.forEach((t) => {
      const unlocked = stars >= t.req;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "theme-btn" + (saveData.activeTheme === t.id ? " active" : "") + (!unlocked ? " locked" : "");
      btn.disabled = !unlocked;
      const label = document.createElement("span");
      label.textContent = unlocked ? t.name : `${t.name} (${t.req}★)`;
      const swatch = document.createElement("span");
      swatch.className = "theme-swatch";
      swatch.style.background = t.swatch;
      btn.append(label, swatch);
      btn.addEventListener("click", () => {
        saveData.activeTheme = t.id;
        persistSave();
        renderShelfDrawer();
      });
      themesGrid.appendChild(btn);
    });

    orbsGrid.innerHTML = "";
    ORBS.forEach((o, t) => {
      const unlocked = saveData.discoveredTiers.includes(t);
      const chip = document.createElement("div");
      chip.className = "orb-chip" + (!unlocked ? " locked" : "");
      const dot = document.createElement("div");
      dot.className = "orb-dot";
      dot.style.background = o.color;
      const name = document.createElement("span");
      name.textContent = unlocked ? `${o.name}` : "???";
      chip.append(dot, name);
      orbsGrid.appendChild(chip);
    });

    badgesGrid.innerHTML = "";
    BADGE_DEFS.forEach((b) => {
      const earned = saveData.badges.includes(b.id);
      const chip = document.createElement("span");
      chip.className = "badge-chip" + (!earned ? " locked" : "");
      chip.textContent = (earned ? "🏅 " : "🔒 ") + b.label;
      badgesGrid.appendChild(chip);
    });
  }

  function togglePause() {
    if (status === "playing") {
      status = "paused";
      overlayBadge.textContent = "PAUSED";
      overlayTitle.textContent = "Take a Breather!";
      overlayStars.classList.add("hidden");
      overlaySub.textContent = "Tap Resume or press P to jump right back into SnapJar.";
      overlayStats.innerHTML = "";
      overlayEmojiCard.classList.add("hidden");
      overlayShareBtn.classList.add("hidden");
      overlayShareFeedback.textContent = "";
      overlayPrimaryBtn.textContent = "Resume";
      overlaySecondaryBtn.classList.add("hidden");
      overlay.classList.remove("hidden");
      updateUiChrome();
    } else if (status === "paused") {
      status = "playing";
      overlay.classList.add("hidden");
      updateUiChrome();
    }
  }

  // Event Bindings
  canvas.addEventListener("pointermove", (e) => {
    const pt = clientToCanvas(e.clientX, e.clientY);
    if (pt.x >= JAR_LEFT - 20 && pt.x <= JAR_RIGHT + 20) {
      const r = ORBS[currentTier].r;
      aimX = clamp(pt.x, JAR_LEFT + r + 4, JAR_RIGHT - r - 4);
    }
  });

  canvas.addEventListener("pointerdown", (e) => {
    ensureAudio();
    const pt = clientToCanvas(e.clientX, e.clientY);
    touchPointerActive = e.pointerType === "touch";

    // Click Swap Pocket circle directly on canvas!
    if (Math.hypot(pt.x - 104, pt.y - 372) <= 44) {
      swapPocket();
      return;
    }

    // Try clicking a Star-Bolt when Wrench Charge is available
    if (tryClickBolt(pt.x, pt.y)) {
      return;
    }

    if (pt.x >= JAR_LEFT - 14 && pt.x <= JAR_RIGHT + 14) {
      const r = ORBS[currentTier].r;
      aimX = clamp(pt.x, JAR_LEFT + r + 4, JAR_RIGHT - r - 4);
      if (!touchPointerActive) {
        dropOrb();
      }
    }
  });

  canvas.addEventListener("pointerup", (e) => {
    if (touchPointerActive && e.pointerType === "touch") {
      const pt = clientToCanvas(e.clientX, e.clientY);
      if (pt.x >= JAR_LEFT - 14 && pt.x <= JAR_RIGHT + 14 && pt.y >= JAR_TOP - 40) {
        dropOrb();
      }
    }
    touchPointerActive = false;
  });

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowdown", "arrowup", " "].includes(k)) {
      e.preventDefault();
    }
    ensureAudio();
    if (k === "arrowleft" || k === "a") keys.left = true;
    else if (k === "arrowright" || k === "d") keys.right = true;
    else if (k === "shift") keys.shift = true;
    else if ((k === " " || k === "arrowdown" || k === "s") && status === "playing") dropOrb();
    else if (k === "c") swapPocket();
    else if (k === "z") applyUndo();
    else if (k === "b") triggerJarBump();
    else if (k === "p") togglePause();
    else if (k === "r") startRound(mode, blueprintIdx);
    else if (k === "m") {
      saveData.muted = !saveData.muted;
      persistSave();
      updateUiChrome();
    }
  });

  window.addEventListener("keyup", (e) => {
    const k = e.key.toLowerCase();
    if (k === "arrowleft" || k === "a") keys.left = false;
    else if (k === "arrowright" || k === "d") keys.right = false;
    else if (k === "shift") keys.shift = false;
  });

  modeEndlessBtn.addEventListener("click", () => startRound("endless", undefined, null));
  modeDailyBtn.addEventListener("click", () => startRound("daily", undefined, null));
  openLevelsBtn.addEventListener("click", () => {
    renderLevelsDrawer();
    levelsDrawer.classList.remove("hidden");
  });
  closeLevelsBtn.addEventListener("click", () => levelsDrawer.classList.add("hidden"));
  openShelfBtn.addEventListener("click", () => {
    renderShelfDrawer();
    shelfDrawer.classList.remove("hidden");
  });
  closeShelfBtn.addEventListener("click", () => shelfDrawer.classList.add("hidden"));

  soundBtn.addEventListener("click", () => {
    saveData.muted = !saveData.muted;
    persistSave();
    updateUiChrome();
  });
  pauseBtn.addEventListener("click", togglePause);
  restartBtn.addEventListener("click", () => startRound(mode, blueprintIdx));
  swapBtn.addEventListener("click", swapPocket);
  undoBtn.addEventListener("click", applyUndo);
  bumpBtn.addEventListener("click", triggerJarBump);

  overlayPrimaryBtn.addEventListener("click", () => {
    if (status === "paused") togglePause();
    else if (status === "won" && mode === "blueprint" && blueprintIdx + 1 < BLUEPRINTS.length) {
      startRound("blueprint", blueprintIdx + 1);
    } else {
      startRound(mode, blueprintIdx);
    }
  });

  overlayShareBtn.addEventListener("click", async () => {
    const shareUrl = buildShareUrl("snap-jar", buildChallengeHash());
    const text = `${buildEmojiCard()}\n${shareUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      overlayShareFeedback.textContent = "Copied challenge card + link!";
    } catch (_err) {
      overlayEmojiCard.textContent = text;
      overlayShareFeedback.textContent = "Select & copy the card above!";
    }
  });

  overlaySecondaryBtn.addEventListener("click", () => {
    overlay.classList.add("hidden");
    renderLevelsDrawer();
    levelsDrawer.classList.remove("hidden");
  });

  // Main fixed-timestep loop
  let lastAt = 0;
  let acc = 0;

  function frame(now) {
    if (!lastAt) lastAt = now;
    const rawDt = Math.min(0.033, (now - lastAt) / 1000);
    lastAt = now;
    acc += rawDt;

    while (acc >= FIXED_DT) {
      acc -= FIXED_DT;
      stepPhysics(FIXED_DT);
    }
    drawScene();
    window.requestAnimationFrame(frame);
  }

  if (window.GamePadGoals) window.GamePadGoals.mount("snap-jar");
  const bootChallenge = parseChallengeHash(window.location.hash);
  if (bootChallenge) {
    startRound("daily", undefined, bootChallenge);
  } else {
    startRound("endless", undefined, null);
  }
  window.requestAnimationFrame(frame);
})();
