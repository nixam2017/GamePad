(function () {
  "use strict";

  const SAVE_KEY = "gamepad_sproutlab_v1";
  const W = 160;
  const H = 100;
  const N = W * H;
  const DISP_SCALE = 4;
  const DISP_W = W * DISP_SCALE; // 640
  const DISP_H = H * DISP_SCALE; // 400
  const MAX_UNDO = 10;

  // Element IDs: 0 Empty, 1..24 Starter Brushes (4x6), 25..40 Secret Discoverables (16)
  const E = {
    EMPTY: 0,
    SAND: 1, SOIL: 2, SEED: 3, STONE: 4, ICE: 5, WOOD: 6,
    WATER: 7, LAVA: 8, HONEY: 9, OIL: 10, FIZZ: 11, SNOW: 12,
    FIRE: 13, ZAP: 14, BREEZE: 15, MAGNET: 16, POPSPARK: 17, GLOWBUG: 18,
    FISH: 19, FROG: 20, ANT: 21, BEE: 22, SLIME: 23, SPONGE: 24,
    // 16 Secret Discoverables
    STEAM: 25, CLOUD: 26, RAIN: 27, GLASS: 28, OBSIDIAN: 29, BRICK: 30,
    SPROUT: 31, FLOWER: 32, VINE: 33, HONEYCOMB: 34, FOAM: 35, RAINBOW: 36,
    CRYSTAL: 37, GLOWSHROOM: 38, POPCORN: 39, MUD: 40
  };

  // [name, tab, [r,g,b], hint/recipe]
  const META = {};
  function defEl(id, name, tab, rgb, hint) {
    META[id] = { id, name, tab, rgb, css: `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`, hint: hint || "" };
  }
  defEl(0, "Empty", "none", [15, 23, 42]);
  // Earth
  defEl(1, "Sand", "earth", [244, 198, 92]);
  defEl(2, "Soil", "earth", [112, 72, 46]);
  defEl(3, "Seed", "earth", [163, 230, 53]);
  defEl(4, "Stone", "earth", [118, 130, 148]);
  defEl(5, "Ice", "earth", [147, 219, 252]);
  defEl(6, "Wood", "earth", [156, 98, 52]);
  // Flow
  defEl(7, "Water", "flow", [38, 152, 245]);
  defEl(8, "Lava", "flow", [255, 106, 20]);
  defEl(9, "Honey", "flow", [245, 166, 25]);
  defEl(10, "Oil", "flow", [130, 92, 48]);
  defEl(11, "Fizz", "flow", [45, 212, 191]);
  defEl(12, "Snow", "flow", [235, 245, 255]);
  // Spark
  defEl(13, "Fire", "spark", [255, 140, 26]);
  defEl(14, "Zap", "spark", [56, 242, 255]);
  defEl(15, "Breeze", "spark", [186, 230, 253]);
  defEl(16, "Magnet", "spark", [244, 114, 182]);
  defEl(17, "PopSpark", "spark", [253, 224, 71]);
  defEl(18, "GlowBug", "spark", [190, 242, 100]);
  // Life
  defEl(19, "Fish", "life", [251, 146, 60]);
  defEl(20, "Frog", "life", [74, 222, 128]);
  defEl(21, "Ant", "life", [180, 83, 9]);
  defEl(22, "Bee", "life", [250, 204, 21]);
  defEl(23, "Slime", "life", [52, 211, 153]);
  defEl(24, "Sponge", "life", [234, 202, 74]);
  // 16 Secrets
  defEl(25, "Steam", "secret", [218, 228, 240], "Water + Fire");
  defEl(26, "Cloud", "secret", [238, 244, 252], "Rising Steam");
  defEl(27, "Rain", "secret", [96, 196, 255], "Cloud droplets");
  defEl(28, "Glass", "secret", [165, 243, 252], "Sand + Fire/Lava");
  defEl(29, "Obsidian", "secret", [76, 54, 122], "Lava + Water");
  defEl(30, "Brick", "secret", [198, 92, 62], "Mud + Fire");
  defEl(31, "Sprout", "secret", [74, 222, 88], "Seed + Water");
  defEl(32, "Flower", "secret", [244, 114, 182], "Sprout + Water");
  defEl(33, "Vine", "secret", [34, 168, 86], "Sprout near Wood");
  defEl(34, "Honeycomb", "secret", [251, 191, 36], "Bee + Flower");
  defEl(35, "Foam", "secret", [224, 252, 250], "Fizz + Water");
  defEl(36, "Rainbow", "secret", [251, 113, 133], "Rain + Breeze");
  defEl(37, "Crystal", "secret", [103, 232, 249], "Glass + Zap");
  defEl(38, "GlowShroom", "secret", [167, 139, 250], "Sprout + GlowBug");
  defEl(39, "Popcorn", "secret", [254, 243, 199], "Seed + Fire");
  defEl(40, "Mud", "secret", [92, 58, 36], "Soil + Water");

  const TABS = {
    earth: [1, 2, 3, 4, 5, 6],
    flow: [7, 8, 9, 10, 11, 12],
    spark: [13, 14, 15, 16, 17, 18],
    life: [19, 20, 21, 22, 23, 24]
  };

  const SECRET_IDS = [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40];

  const PHENOMENA = [
    { id: "ice_melt", name: "Ice Melt", hint: "Ice + Fire/Lava" },
    { id: "lava_fizz", name: "Lava Fizz", hint: "Lava + Fizz" },
    { id: "oil_lamp", name: "Cozy Flame", hint: "Oil + Fire" },
    { id: "ant_tunnel", name: "Ant Tunnel", hint: "Ant in Soil/Sand" },
    { id: "sponge_squeeze", name: "Sponge Soak", hint: "Sponge + Water" },
    { id: "fireworks_pop", name: "Fireworks Pop", hint: "Use PopSpark" },
    { id: "glow_frog", name: "Glowing Frog", hint: "Frog + Zap/GlowBug" },
    { id: "fish_swim", name: "Splashy Fish", hint: "Fish in Water" },
    { id: "bee_hive", name: "Buzzing Hive", hint: "Bee near Flower" },
    { id: "snow_melt", name: "Snow Melt", hint: "Snow + Fire/Water" },
    { id: "magnet_swirl", name: "Magnet Swirl", hint: "Magnet + Sand/Glass" },
    { id: "slime_bounce", name: "Rainbow Slime", hint: "Slime + Fizz/Breeze" },
    { id: "popcorn_party", name: "Popcorn Party", hint: "Seed + Fire/PopSpark" },
    { id: "crystal_spark", name: "Prism Zap", hint: "Crystal + Zap" }
  ];

  const VISITORS = [
    { avatar: "🦦", name: "Ollie", target: E.GLASS, label: "Glass", hint: "Sand + Fire" },
    { avatar: "☁️", name: "Nora", target: E.STEAM, label: "Steam", hint: "Water + Fire" },
    { avatar: "🐝", name: "Momo", target: E.FLOWER, label: "Flower", hint: "Sprout + Water" },
    { avatar: "🐸", name: "Pip", target: E.GLOWSHROOM, label: "GlowShroom", hint: "Sprout + GlowBug" },
    { avatar: "🐭", name: "Kiki", target: E.POPCORN, label: "Popcorn", hint: "Seed + Fire" },
    { avatar: "🦉", name: "Lux", target: E.CRYSTAL, label: "Crystal", hint: "Glass + Zap" },
    { avatar: "🐻", name: "Bram", target: E.HONEYCOMB, label: "Honeycomb", hint: "Bee + Flower" },
    { avatar: "🦊", name: "Rory", target: E.RAINBOW, label: "Rainbow", hint: "Rain + Breeze" },
    { avatar: "🐢", name: "Tilly", target: E.OBSIDIAN, label: "Obsidian", hint: "Lava + Water" },
    { avatar: "🐞", name: "Dot", target: E.FOAM, label: "Foam", hint: "Fizz + Water" },
    { avatar: "🦔", name: "Bramble", target: E.BRICK, label: "Brick", hint: "Mud + Fire" },
    { avatar: "🐌", name: "Sami", target: E.MUD, label: "Mud", hint: "Soil + Water" }
  ];

  const TOYS = [
    { id: "sprinkler", label: "Sprinkler", req: 4 },
    { id: "arch", label: "Arch Stamp", req: 8 },
    { id: "slowmo", label: "Slow-Mo Lens", req: 12 },
    { id: "rainbow_wand", label: "Rainbow Wand", req: 18 },
    { id: "critter_jar", label: "Critter Jar", req: 24 }
  ];

  // Flat typed-array simulation (~80 KB RAM!)
  const gridId = new Uint8Array(N);
  const gridLife = new Uint8Array(N);
  const gridVar = new Uint8Array(N);
  const gridStamp = new Uint8Array(N);

  const offCanvas = document.createElement("canvas");
  offCanvas.width = W;
  offCanvas.height = H;
  const offCtx = offCanvas.getContext("2d");
  const imgData = offCtx.createImageData(W, H);
  const px = imgData.data;

  // Display canvas
  const canvas = document.getElementById("lab-canvas");
  canvas.width = DISP_W;
  canvas.height = DISP_H;
  const ctx = canvas.getContext("2d");

  // UI refs
  const stickerCountEl = document.getElementById("sticker-count");
  const secretCountEl = document.getElementById("secret-count");
  const visitorStrip = document.getElementById("visitor-strip");
  const toastBanner = document.getElementById("toast-banner");
  const brushesRow = document.getElementById("brushes-row");
  const toysRow = document.getElementById("toys-row");
  const eraserBtn = document.getElementById("eraser-btn");
  const undoBtn = document.getElementById("undo-btn");
  const pauseBtn = document.getElementById("pause-btn");
  const stepBtn = document.getElementById("step-btn");
  const toysBtn = document.getElementById("toys-btn");
  const lampBtn = document.getElementById("lamp-btn");
  const soundBtn = document.getElementById("sound-btn");
  const resetBtn = document.getElementById("reset-btn");
  const stickersBtn = document.getElementById("stickers-btn");
  const stickersModal = document.getElementById("stickers-modal");
  const stickersTitle = document.getElementById("stickers-title");
  const closeStickersBtn = document.getElementById("close-stickers-btn");
  const secretStickersGrid = document.getElementById("secret-stickers-grid");
  const phenomStickersGrid = document.getElementById("phenom-stickers-grid");
  const shareBtn = document.getElementById("share-btn");
  const shareModal = document.getElementById("share-modal");
  const closeShareBtn = document.getElementById("close-share-btn");
  const shelfSlotsEl = document.getElementById("shelf-slots");
  const shareCodeInput = document.getElementById("share-code-input");
  const genCodeBtn = document.getElementById("gen-code-btn");
  const copyCodeBtn = document.getElementById("copy-code-btn");
  const loadCodeBtn = document.getElementById("load-code-btn");
  const shareFeedback = document.getElementById("share-feedback");

  // Save data
  let saveData = loadSave();

  function defaultSave() {
    return {
      secrets: [],
      phenomena: [],
      completedOrders: [],
      savedJars: ["", "", ""],
      lamp: "dusk", // "dusk" | "day"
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
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function totalStickers() {
    return saveData.secrets.length + saveData.phenomena.length;
  }

  // Audio synthesizer (throttled soothing micro-foley)
  let audioCtx = null;
  let lastFoleyAt = 0;

  function ensureAudio() {
    if (saveData.muted) return null;
    try {
      if (!audioCtx) {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return null;
        audioCtx = new Ctor();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    } catch (_err) {
      return null;
    }
  }

  function tone(freq, dur, type, vol, endFreq) {
    const ac = ensureAudio();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
      g.gain.setValueAtTime(vol || 0.05, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    } catch (_err) {
      // Ignore Web Audio errors
    }
  }

  function foleyForBrush(el) {
    const now = performance.now();
    if (now - lastFoleyAt < 95) return;
    lastFoleyAt = now;
    if (el === E.WATER || el === E.FIZZ || el === E.HONEY) tone(420 + Math.random() * 140, 0.05, "sine", 0.03, 560);
    else if (el === E.FIRE || el === E.LAVA || el === E.POPSPARK) tone(190 + Math.random() * 80, 0.05, "triangle", 0.03, 120);
    else if (el === E.SAND || el === E.SNOW || el === E.SEED) tone(680 + Math.random() * 200, 0.03, "sine", 0.018);
  }

  function playDiscoveryChime() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      window.setTimeout(() => tone(f, 0.24, "triangle", 0.07), i * 65);
    });
  }

  // Runtime state
  let activeTab = "earth";
  let activeBrush = E.SAND;
  let activeToy = null;
  let brushRadius = 3;
  let currentDiorama = "meadow";
  let paused = false;
  let slowMo = false;
  let tick = 1;
  let tickByte = 1;
  let undoStack = [];
  let toastTimer = null;
  let pointer = { down: false, x: 80, y: 50, inside: false, isTouch: false };
  let visibleVisitors = [0, 1, 2];
  let revealedHints = new Set();

  function showToast(msg) {
    toastBanner.textContent = msg;
    toastBanner.classList.remove("hidden");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastBanner.classList.add("hidden"), 2600);
  }

  function discoverSecret(id) {
    if (!SECRET_IDS.includes(id)) return;
    if (!saveData.secrets.includes(id)) {
      saveData.secrets.push(id);
      persistSave();
      if (window.GamePadTelemetry) window.GamePadTelemetry.inc("newSecrets");
      if (window.GamePadGoals) {
        window.GamePadGoals.unlock("sprout-lab", "secret_1");
        if (saveData.secrets.length + saveData.phenomena.length >= 3) window.GamePadGoals.unlock("sprout-lab", "sticker_3");
      }
      showToast(`✨ Sticker Found: ${META[id].name}!`);
      playDiscoveryChime();
      updateStickerUi();
      if (activeTab === "secret") renderBrushes();
      renderToys();
    }
  }

  function discoverPhenom(id) {
    if (!saveData.phenomena.includes(id)) {
      const meta = PHENOMENA.find((p) => p.id === id);
      if (!meta) return;
      saveData.phenomena.push(id);
      persistSave();
      if (window.GamePadTelemetry) window.GamePadTelemetry.inc("newPhenom");
      if (window.GamePadGoals && saveData.secrets.length + saveData.phenomena.length >= 3) {
        window.GamePadGoals.unlock("sprout-lab", "sticker_3");
      }
      showToast(`✨ Phenomenon: ${meta.name}!`);
      playDiscoveryChime();
      updateStickerUi();
      renderToys();
    }
  }

  function idxOf(x, y) {
    return y * W + x;
  }

  function inBounds(x, y) {
    return x >= 0 && x < W && y >= 0 && y < H;
  }

  function setCell(x, y, id, life, v) {
    if (!inBounds(x, y)) return;
    const i = idxOf(x, y);
    gridId[i] = id;
    gridLife[i] = life !== undefined ? life : (id === E.FIRE ? 36 + (Math.random() * 24) | 0 : 0);
    gridVar[i] = v !== undefined ? v : (Math.random() * 255) | 0;
    gridStamp[i] = tickByte;
    if (SECRET_IDS.includes(id)) {
      discoverSecret(id);
    }
  }

  function swapCells(i1, i2) {
    const tid = gridId[i1], tlife = gridLife[i1], tvar = gridVar[i1];
    gridId[i1] = gridId[i2]; gridLife[i1] = gridLife[i2]; gridVar[i1] = gridVar[i2];
    gridId[i2] = tid; gridLife[i2] = tlife; gridVar[i2] = tvar;
    gridStamp[i1] = tickByte;
    gridStamp[i2] = tickByte;
  }

  function pushUndo() {
    undoStack.push({
      id: new Uint8Array(gridId),
      life: new Uint8Array(gridLife),
      var: new Uint8Array(gridVar)
    });
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    undoBtn.disabled = false;
  }

  function popUndo() {
    if (undoStack.length === 0) return;
    const snap = undoStack.pop();
    gridId.set(snap.id);
    gridLife.set(snap.life);
    gridVar.set(snap.var);
    undoBtn.disabled = undoStack.length === 0;
    if (window.GamePadTelemetry) window.GamePadTelemetry.inc("undos");
    tone(420, 0.06, "sine", 0.04, 520);
  }

  // Starter Dioramas
  function clearTank() {
    gridId.fill(0);
    gridLife.fill(0);
    gridVar.fill(0);
    gridStamp.fill(0);
  }

  function loadDiorama(name) {
    currentDiorama = name;
    clearTank();
    undoStack = [];
    undoBtn.disabled = true;

    if (name === "meadow") {
      // Rolling soil hills, pond, sprouting flowers, bees, frog
      for (let x = 0; x < W; x++) {
        const ground = x >= 58 && x <= 104
          ? 84 + Math.round(Math.sin((x - 58) / 46 * Math.PI) * 7)
          : 74 + Math.round(Math.sin(x * 0.07) * 5);
        for (let y = ground; y < H; y++) {
          setCellSilent(x, y, y > 88 ? E.STONE : E.SOIL);
        }
        if (x >= 60 && x <= 102) {
          for (let y = 78; y < ground; y++) setCellSilent(x, y, E.WATER);
        }
      }
      // Wooden fence/tree trunk + flowers & sprouts
      for (let y = 55; y < 74; y++) { setCellSilent(26, y, E.WOOD); setCellSilent(27, y, E.WOOD); }
      for (let dx = -4; dx <= 4; dx++) {
        for (let dy = -4; dy <= 1; dy++) {
          if (dx * dx + dy * dy <= 16) setCellSilent(26 + dx, 54 + dy, E.VINE);
        }
      }
      [42, 46, 118, 126, 134].forEach((fx) => {
        for (let y = 66; y < 75; y++) setCellSilent(fx, y, E.SPROUT);
        setCellSilent(fx, 65, E.FLOWER); setCellSilent(fx - 1, 65, E.FLOWER); setCellSilent(fx + 1, 65, E.FLOWER);
      });
      setCellSilent(76, 82, E.FISH); setCellSilent(88, 84, E.FISH);
      setCellSilent(112, 70, E.FROG);
      setCellSilent(38, 46, E.BEE); setCellSilent(122, 44, E.BEE);
      setCellSilent(140, 62, E.HONEY); setCellSilent(141, 62, E.HONEY);
      // Warm sun cloud at top
      for (let x = 62; x < 94; x++) {
        for (let y = 12; y < 18; y++) {
          if (Math.random() < 0.78) setCellSilent(x, y, E.CLOUD);
        }
      }
    } else if (name === "volcano") {
      // Stone bowl, lava volcano peak, sand beach, water cove, fish
      for (let x = 0; x < W; x++) {
        const d = Math.abs(x - 108);
        let top = 76;
        if (d < 34) top = Math.max(46, 46 + Math.round(d * 0.9));
        if (x < 68) top = 84;
        for (let y = top; y < H; y++) {
          setCellSilent(x, y, y < top + 4 && x < 72 ? E.SAND : E.STONE);
        }
      }
      for (let x = 102; x <= 114; x++) {
        for (let y = 44; y < 58; y++) setCellSilent(x, y, E.LAVA);
      }
      for (let x = 8; x <= 68; x++) {
        for (let y = 74; y < 84; y++) setCellSilent(x, y, E.WATER);
      }
      setCellSilent(30, 78, E.FISH); setCellSilent(46, 80, E.FISH);
      for (let x = 22; x < 38; x++) setCellSilent(x, 70, E.ICE);
      for (let x = 96; x < 120; x++) {
        for (let y = 30; y < 38; y++) if (Math.random() < 0.5) setCellSilent(x, y, E.STEAM);
      }
    } else if (name === "cavern") {
      // Glowing crystal cavern
      for (let x = 0; x < W; x++) {
        for (let y = 0; y < H; y++) {
          const ceil = 14 + Math.round(Math.sin(x * 0.08) * 5);
          const floor = 82 + Math.round(Math.cos(x * 0.06) * 4);
          if (y < ceil || y > floor) setCellSilent(x, y, (x + y) % 5 === 0 ? E.OBSIDIAN : E.STONE);
        }
      }
      [26, 44, 118, 134].forEach((cx) => {
        for (let y = 66; y < 83; y++) setCellSilent(cx, y, E.CRYSTAL);
        setCellSilent(cx + 1, 72, E.CRYSTAL); setCellSilent(cx - 1, 74, E.CRYSTAL);
      });
      for (let x = 60; x < 98; x++) {
        for (let y = 78; y < 85; y++) setCellSilent(x, y, E.WATER);
      }
      [52, 106].forEach((sx) => {
        for (let y = 74; y < 82; y++) setCellSilent(sx, y, E.GLOWSHROOM);
        setCellSilent(sx - 1, 73, E.GLOWSHROOM); setCellSilent(sx + 1, 73, E.GLOWSHROOM);
      });
      for (let i = 0; i < 6; i++) setCellSilent(40 + i * 16, 36 + (i % 3) * 8, E.GLOWBUG);
      setCellSilent(78, 81, E.FISH);
    } else {
      // Empty Glass: starter seed & small soil mound so it's welcoming!
      for (let x = 62; x <= 98; x++) {
        const mound = 92 - Math.round(Math.sin((x - 62) / 36 * Math.PI) * 5);
        for (let y = mound; y < H; y++) setCellSilent(x, y, E.SOIL);
      }
      setCellSilent(80, 84, E.SEED);
      setCellSilent(80, 80, E.WATER);
    }
  }

  function setCellSilent(x, y, id) {
    if (!inBounds(x, y)) return;
    const i = idxOf(x, y);
    gridId[i] = id;
    gridLife[i] = 0;
    gridVar[i] = (Math.random() * 255) | 0;
  }

  // Paint tools
  function paintAt(cx, cy) {
    const r = brushRadius;
    if (activeToy === "arch") {
      for (let a = 0; a <= Math.PI; a += 0.08) {
        const px = Math.round(cx + Math.cos(a) * 14);
        const py = Math.round(cy - Math.sin(a) * 12);
        for (let d = 0; d < 2; d++) setCell(px, py + d, activeBrush === 0 ? E.STONE : activeBrush);
      }
      tone(380, 0.06, "triangle", 0.04);
      return;
    }

    if (activeToy === "rainbow_wand") {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r && Math.random() < 0.48) {
            const pick = Math.random() < 0.72 ? E.RAINBOW : (Math.random() < 0.6 ? E.FOAM : E.GLOWBUG);
            setCell(cx + dx, cy + dy, pick, 140, (tick * 8 + dx * 6 + dy * 6) & 255);
          }
        }
      }
      foleyForBrush(E.WATER);
      return;
    }

    if (activeToy === "critter_jar") {
      if (Math.random() < 0.35) {
        const list = [E.BEE, E.FROG, E.FISH, E.ANT, E.GLOWBUG];
        setCell(cx + ((Math.random() * 11 - 5) | 0), cy + ((Math.random() * 9 - 4) | 0), list[(Math.random() * list.length) | 0]);
        tone(760, 0.05, "sine", 0.03, 940);
      }
      return;
    }

    const sprRadius = activeToy === "sprinkler" ? r * 2 + 2 : r;
    const chance = activeToy === "sprinkler" ? 0.3 : (activeBrush === E.EMPTY ? 1 : (activeBrush >= E.FISH && activeBrush <= E.BEE ? 0.22 : 0.88));

    for (let dy = -sprRadius; dy <= sprRadius; dy++) {
      for (let dx = -sprRadius; dx <= sprRadius; dx++) {
        if (dx * dx + dy * dy > sprRadius * sprRadius) continue;
        if (Math.random() > chance) continue;
        const x = cx + dx;
        const y = cy + dy;
        if (!inBounds(x, y)) continue;
        const i = idxOf(x, y);
        if (activeBrush === E.EMPTY || gridId[i] === E.EMPTY || activeBrush === E.FIRE || activeBrush === E.ZAP || activeBrush === E.BREEZE || activeBrush === E.MAGNET || activeBrush === E.POPSPARK) {
          setCell(x, y, activeBrush);
        }
      }
    }
    if (activeBrush !== E.EMPTY) foleyForBrush(activeBrush);
  }

  // Cellular Automata Step
  function stepSim() {
    tick += 1;
    tickByte = (tick % 254) + 1;
    if (tickByte === 1) gridStamp.fill(0);

    const leftToRight = (tick & 1) === 0;

    for (let y = H - 1; y >= 0; y--) {
      const startX = leftToRight ? 0 : W - 1;
      const endX = leftToRight ? W : -1;
      const dir = leftToRight ? 1 : -1;

      for (let x = startX; x !== endX; x += dir) {
        const i = idxOf(x, y);
        if (gridStamp[i] === tickByte) continue;
        const id = gridId[i];
        if (id === E.EMPTY) continue;

        const dirRnd = Math.random() < 0.5 ? -1 : 1;

        // Helper checks
        const below = y + 1 < H ? idxOf(x, y + 1) : -1;
        const belowA = y + 1 < H && x + dirRnd >= 0 && x + dirRnd < W ? idxOf(x + dirRnd, y + 1) : -1;
        const belowB = y + 1 < H && x - dirRnd >= 0 && x - dirRnd < W ? idxOf(x - dirRnd, y + 1) : -1;
        const sideA = x + dirRnd >= 0 && x + dirRnd < W ? idxOf(x + dirRnd, y) : -1;
        const sideB = x - dirRnd >= 0 && x - dirRnd < W ? idxOf(x - dirRnd, y) : -1;
        const above = y - 1 >= 0 ? idxOf(x, y - 1) : -1;

        const isLiquid = (t) => t === E.WATER || t === E.LAVA || t === E.HONEY || t === E.OIL || t === E.FIZZ;

        if (id === E.SAND || id === E.SEED || id === E.SNOW || id === E.POPCORN || id === E.MUD) {
          // Reactions with neighbors
          if (id === E.SEED) {
            if (checkNeighbor(x, y, E.FIRE) || checkNeighbor(x, y, E.LAVA) || checkNeighbor(x, y, E.POPSPARK)) {
              setCell(x, y, E.POPCORN, 12);
              discoverPhenom("popcorn_party");
              continue;
            }
            if (checkNeighbor(x, y, E.WATER) || checkNeighbor(x, y, E.RAIN)) {
              setCell(x, y, E.SPROUT, 0);
              continue;
            }
          } else if (id === E.SNOW) {
            if (checkNeighbor(x, y, E.FIRE) || checkNeighbor(x, y, E.LAVA)) {
              setCell(x, y, E.WATER);
              discoverPhenom("snow_melt");
              continue;
            }
          } else if (id === E.MUD) {
            if (checkNeighbor(x, y, E.FIRE) || checkNeighbor(x, y, E.LAVA)) {
              setCell(x, y, E.BRICK);
              continue;
            }
          } else if (id === E.SAND) {
            if (checkNeighbor(x, y, E.FIRE) || checkNeighbor(x, y, E.LAVA)) {
              setCell(x, y, E.GLASS);
              continue;
            }
          }

          // Gravity / powder fall
          const slipChance = id === E.MUD ? 0.35 : 0.92;
          if (below !== -1 && (gridId[below] === E.EMPTY || (isLiquid(gridId[below]) && Math.random() < 0.72))) {
            swapCells(i, below);
          } else if (Math.random() < slipChance && belowA !== -1 && (gridId[belowA] === E.EMPTY || isLiquid(gridId[belowA]))) {
            swapCells(i, belowA);
          } else if (Math.random() < slipChance && belowB !== -1 && (gridId[belowB] === E.EMPTY || isLiquid(gridId[belowB]))) {
            swapCells(i, belowB);
          } else if (id === E.POPCORN && gridLife[i] > 0) {
            gridLife[i] -= 1;
            if (above !== -1 && gridId[above] === E.EMPTY) swapCells(i, above);
          }
        } else if (id === E.SOIL) {
          if (checkNeighbor(x, y, E.WATER) || checkNeighbor(x, y, E.RAIN)) {
            if (Math.random() < 0.08) setCell(x, y, E.MUD);
          }
        } else if (id === E.ICE) {
          if (checkNeighbor(x, y, E.FIRE) || checkNeighbor(x, y, E.LAVA)) {
            setCell(x, y, E.WATER);
            discoverPhenom("ice_melt");
          }
        } else if (id === E.WATER || id === E.RAIN) {
          if (checkNeighbor(x, y, E.FIRE)) {
            setCell(x, y, E.STEAM, 140);
            continue;
          }
          if (checkNeighbor(x, y, E.LAVA)) {
            setCell(x, y, E.STEAM, 140);
            continue;
          }
          if (id === E.RAIN && checkNeighbor(x, y, E.BREEZE)) {
            setCell(x, y, E.RAINBOW, 160, (tick * 6 + x * 4) & 255);
            continue;
          }
          if (below !== -1 && gridId[below] === E.EMPTY) {
            swapCells(i, below);
          } else if (belowA !== -1 && gridId[belowA] === E.EMPTY) {
            swapCells(i, belowA);
          } else if (belowB !== -1 && gridId[belowB] === E.EMPTY) {
            swapCells(i, belowB);
          } else if (sideA !== -1 && gridId[sideA] === E.EMPTY) {
            swapCells(i, sideA);
          } else if (sideB !== -1 && gridId[sideB] === E.EMPTY) {
            swapCells(i, sideB);
          } else if (id === E.RAIN && below !== -1 && gridId[below] === E.WATER) {
            setCell(x, y, E.WATER);
          }
        } else if (id === E.OIL) {
          if (checkNeighbor(x, y, E.FIRE) || checkNeighbor(x, y, E.LAVA)) {
            setCell(x, y, E.FIRE, 65);
            discoverPhenom("oil_lamp");
            continue;
          }
          // Oil floats above water
          if (below !== -1 && gridId[below] === E.EMPTY) swapCells(i, below);
          else if (above !== -1 && gridId[above] === E.WATER) swapCells(i, above);
          else if (belowA !== -1 && gridId[belowA] === E.EMPTY) swapCells(i, belowA);
          else if (sideA !== -1 && gridId[sideA] === E.EMPTY) swapCells(i, sideA);
          else if (sideB !== -1 && gridId[sideB] === E.EMPTY) swapCells(i, sideB);
        } else if (id === E.HONEY) {
          if (Math.random() < 0.25) {
            if (below !== -1 && gridId[below] === E.EMPTY) swapCells(i, below);
            else if (belowA !== -1 && gridId[belowA] === E.EMPTY) swapCells(i, belowA);
            else if (sideA !== -1 && gridId[sideA] === E.EMPTY) swapCells(i, sideA);
          }
        } else if (id === E.FIZZ) {
          if (checkNeighbor(x, y, E.LAVA)) {
            setCell(x, y, E.FOAM, 120);
            discoverPhenom("lava_fizz");
            continue;
          }
          if (checkNeighbor(x, y, E.WATER) || checkNeighbor(x, y, E.HONEY) || checkNeighbor(x, y, E.BREEZE)) {
            if (Math.random() < 0.2) { setCell(x, y, E.FOAM, 120); continue; }
          }
          if (below !== -1 && gridId[below] === E.EMPTY) swapCells(i, below);
          else if (belowA !== -1 && gridId[belowA] === E.EMPTY) swapCells(i, belowA);
          else if (sideA !== -1 && gridId[sideA] === E.EMPTY) swapCells(i, sideA);
        } else if (id === E.LAVA) {
          if (checkNeighbor(x, y, E.WATER) || checkNeighbor(x, y, E.RAIN)) {
            setCell(x, y, E.OBSIDIAN);
            continue;
          }
          if (checkNeighbor(x, y, E.FIZZ)) {
            setCell(x, y, E.FOAM, 100);
            discoverPhenom("lava_fizz");
            continue;
          }
          if (Math.random() < 0.35) {
            if (below !== -1 && gridId[below] === E.EMPTY) swapCells(i, below);
            else if (belowA !== -1 && gridId[belowA] === E.EMPTY) swapCells(i, belowA);
            else if (sideA !== -1 && gridId[sideA] === E.EMPTY) swapCells(i, sideA);
          }
        } else if (id === E.FIRE) {
          if (checkNeighbor(x, y, E.WOOD) && Math.random() < 0.04) {
            replaceNeighbor(x, y, E.WOOD, E.FIRE, 42);
          }
          if (gridLife[i] <= 1) {
            setCell(x, y, E.EMPTY);
          } else {
            gridLife[i] -= 1;
            const upTarget = Math.random() < 0.5 ? above : (Math.random() < 0.5 ? idxOf(clamp(x + dirRnd, 0, W - 1), Math.max(0, y - 1)) : sideA);
            if (upTarget !== -1 && gridId[upTarget] === E.EMPTY) swapCells(i, upTarget);
          }
        } else if (id === E.STEAM || id === E.FOAM) {
          if (id === E.STEAM && y <= 18) {
            setCell(x, y, E.CLOUD, 190);
            continue;
          }
          if (id === E.STEAM && checkNeighbor(x, y, E.GLOWBUG)) {
            setCell(x, y, E.RAINBOW, 150, (tick * 7) & 255);
            continue;
          }
          if (gridLife[i] > 0) gridLife[i] -= 1;
          if (gridLife[i] === 0 && Math.random() < 0.03) {
            setCell(x, y, E.EMPTY);
            continue;
          }
          if (above !== -1 && gridId[above] === E.EMPTY && Math.random() < 0.65) swapCells(i, above);
          else if (sideA !== -1 && gridId[sideA] === E.EMPTY) swapCells(i, sideA);
        } else if (id === E.CLOUD) {
          if (Math.random() < 0.015 && below !== -1 && gridId[below] === E.EMPTY) {
            setCell(x, y + 1, E.RAIN);
          }
          if (Math.random() < 0.14 && sideA !== -1 && gridId[sideA] === E.EMPTY) swapCells(i, sideA);
        } else if (id === E.RAINBOW) {
          gridVar[i] = (gridVar[i] + 3) & 255;
          if (gridLife[i] > 0) gridLife[i] -= 1;
          if (gridLife[i] === 0 && Math.random() < 0.08) setCell(x, y, E.EMPTY);
          else if (above !== -1 && gridId[above] === E.EMPTY && Math.random() < 0.2) swapCells(i, above);
        } else if (id === E.ZAP) {
          if (replaceNeighbor(x, y, E.GLASS, E.CRYSTAL) || replaceNeighbor(x, y, E.OBSIDIAN, E.CRYSTAL)) {
            discoverPhenom("crystal_spark");
          }
          if (checkNeighbor(x, y, E.CRYSTAL)) discoverPhenom("crystal_spark");
          if (checkNeighbor(x, y, E.FROG)) discoverPhenom("glow_frog");
          if (gridLife[i] === 0) gridLife[i] = 10;
          if (gridLife[i] <= 1) setCell(x, y, E.EMPTY);
          else {
            gridLife[i] -= 1;
            const nx = clamp(x + dirRnd, 0, W - 1);
            const ny = clamp(y + (Math.random() < 0.7 ? 1 : -1), 0, H - 1);
            if (gridId[idxOf(nx, ny)] === E.EMPTY) swapCells(i, idxOf(nx, ny));
          }
        } else if (id === E.BREEZE) {
          if (checkNeighbor(x, y, E.SLIME)) discoverPhenom("slime_bounce");
          if (sideA !== -1 && gridId[sideA] === E.EMPTY) swapCells(i, sideA);
          // Push nearby light particle rightward
          if (x + 1 < W && y > 0 && gridId[idxOf(x + 1, y)] === E.RAIN) {
            setCell(x + 1, y, E.RAINBOW, 150, (tick * 5) & 255);
          }
          if (x + 2 < W && [E.SAND, E.SNOW, E.STEAM, E.CLOUD, E.BEE, E.POPCORN].includes(gridId[idxOf(x + 1, y)]) && gridId[idxOf(x + 2, y)] === E.EMPTY) {
            swapCells(idxOf(x + 1, y), idxOf(x + 2, y));
          }
          if (Math.random() < 0.12) setCell(x, y, E.EMPTY);
        } else if (id === E.MAGNET) {
          // Pull nearby loose grains inward gently
          let pulled = false;
          for (let my = -6; my <= 6; my += 2) {
            for (let mx = -6; mx <= 6; mx += 2) {
              const tx = x + mx, ty = y + my;
              if (!inBounds(tx, ty)) continue;
              const ti = idxOf(tx, ty);
              if (gridId[ti] === E.SAND || gridId[ti] === E.GLASS || gridId[ti] === E.CRYSTAL || gridId[ti] === E.POPCORN) {
                const sx = tx - Math.sign(mx);
                const sy = ty - Math.sign(my);
                if (inBounds(sx, sy) && gridId[idxOf(sx, sy)] === E.EMPTY) {
                  swapCells(ti, idxOf(sx, sy));
                  pulled = true;
                }
              }
            }
          }
          if (pulled) discoverPhenom("magnet_swirl");
          if (Math.random() < 0.04) setCell(x, y, E.EMPTY);
        } else if (id === E.POPSPARK) {
          discoverPhenom("fireworks_pop");
          if (gridLife[i] === 0) gridLife[i] = 16;
          if (gridLife[i] > 1) {
            gridLife[i] -= 1;
            const nx = clamp(x + dirRnd, 0, W - 1);
            const ny = clamp(y + (Math.random() < 0.6 ? -1 : 1), 0, H - 1);
            if (gridId[idxOf(nx, ny)] === E.EMPTY) swapCells(i, idxOf(nx, ny));
          } else {
            // Burst into rainbow confetti pixels
            for (let k = 0; k < 6; k++) {
              const bx = clamp(x + ((Math.random() * 7 - 3) | 0), 0, W - 1);
              const by = clamp(y + ((Math.random() * 7 - 3) | 0), 0, H - 1);
              if (gridId[idxOf(bx, by)] === E.EMPTY) setCell(bx, by, E.FIRE, 18);
            }
            setCell(x, y, E.RAINBOW, 80, (tick * 9) & 255);
          }
        } else if (id === E.SPROUT) {
          if (checkNeighbor(x, y, E.GLOWBUG)) {
            setCell(x, y, E.GLOWSHROOM);
            continue;
          }
          if ((checkNeighbor(x, y, E.WOOD) || checkNeighbor(x, y, E.STONE)) && Math.random() < 0.025 && above !== -1 && gridId[above] === E.EMPTY) {
            setCell(x, y - 1, E.VINE);
          } else if ((checkNeighbor(x, y, E.WATER) || checkNeighbor(x, y, E.RAIN)) && Math.random() < 0.045 && above !== -1 && gridId[above] === E.EMPTY) {
            setCell(x, y - 1, Math.random() < 0.35 ? E.FLOWER : E.SPROUT);
          }
        } else if (id === E.SLIME) {
          if (checkNeighbor(x, y, E.FIZZ) || checkNeighbor(x, y, E.BREEZE)) discoverPhenom("slime_bounce");
          if (Math.random() < 0.45) {
            if (below !== -1 && gridId[below] === E.EMPTY) swapCells(i, below);
            else if (sideA !== -1 && gridId[sideA] === E.EMPTY && Math.random() < 0.4) swapCells(i, sideA);
          }
        } else if (id === E.SPONGE) {
          if (replaceNeighbor(x, y, E.WATER, E.EMPTY) || replaceNeighbor(x, y, E.FIZZ, E.EMPTY)) {
            discoverPhenom("sponge_squeeze");
          }
        } else if (id === E.FISH) {
          if (checkNeighbor(x, y, E.WATER)) {
            discoverPhenom("fish_swim");
            const dx = (gridVar[i] & 1) === 0 ? 1 : -1;
            const nx = x + dx;
            const ny = clamp(y + (Math.random() < 0.25 ? (Math.random() < 0.5 ? -1 : 1) : 0), 0, H - 1);
            if (inBounds(nx, ny) && gridId[idxOf(nx, ny)] === E.WATER && Math.random() < 0.35) {
              swapCells(i, idxOf(nx, ny));
            } else if (!inBounds(nx, y) || gridId[idxOf(nx, y)] !== E.WATER) {
              gridVar[i] ^= 1;
            }
          } else if (below !== -1 && gridId[below] === E.EMPTY) {
            swapCells(i, below);
          }
        } else if (id === E.FROG) {
          if (checkNeighbor(x, y, E.GLOWBUG) || checkNeighbor(x, y, E.ZAP)) discoverPhenom("glow_frog");
          if (below !== -1 && gridId[below] === E.EMPTY) {
            swapCells(i, below);
          } else if (Math.random() < 0.03) {
            const jx = clamp(x + dirRnd * 2, 0, W - 1);
            const jy = Math.max(0, y - 3);
            if (gridId[idxOf(jx, jy)] === E.EMPTY) swapCells(i, idxOf(jx, jy));
          }
        } else if (id === E.ANT) {
          const tx = clamp(x + dirRnd, 0, W - 1);
          const ty = clamp(y + (Math.random() < 0.4 ? 1 : (Math.random() < 0.3 ? -1 : 0)), 0, H - 1);
          const ti = idxOf(tx, ty);
          if (gridId[ti] === E.SOIL || gridId[ti] === E.SAND) {
            setCell(tx, ty, E.EMPTY);
            swapCells(i, ti);
            discoverPhenom("ant_tunnel");
          } else if (below !== -1 && gridId[below] === E.EMPTY) {
            swapCells(i, below);
          } else if (sideA !== -1 && gridId[sideA] === E.EMPTY && Math.random() < 0.4) {
            swapCells(i, sideA);
          }
        } else if (id === E.BEE) {
          if (checkNeighbor(x, y, E.FLOWER) || checkNeighbor(x, y, E.HONEY)) {
            discoverPhenom("bee_hive");
            if (Math.random() < 0.05 && sideA !== -1 && gridId[sideA] === E.EMPTY) {
              setCell(x + dirRnd, y, E.HONEYCOMB);
            }
          }
          if (Math.random() < 0.48) {
            const bx = clamp(x + ((Math.random() * 3 - 1) | 0), 0, W - 1);
            const by = clamp(y + ((Math.random() * 3 - 1) | 0), 2, H - 4);
            if (gridId[idxOf(bx, by)] === E.EMPTY) swapCells(i, idxOf(bx, by));
          }
        } else if (id === E.GLOWBUG) {
          if (checkNeighbor(x, y, E.SPROUT) || checkNeighbor(x, y, E.MUD)) {
            replaceNeighbor(x, y, E.SPROUT, E.GLOWSHROOM);
          }
          if (Math.random() < 0.35) {
            const bx = clamp(x + ((Math.random() * 3 - 1) | 0), 0, W - 1);
            const by = clamp(y + ((Math.random() * 3 - 1) | 0), 2, H - 4);
            if (gridId[idxOf(bx, by)] === E.EMPTY) swapCells(i, idxOf(bx, by));
          }
        }
      }
    }

    if (tick % 20 === 0) checkVisitorOrders();
  }

  function checkNeighbor(x, y, targetId) {
    if (x > 0 && gridId[idxOf(x - 1, y)] === targetId) return true;
    if (x + 1 < W && gridId[idxOf(x + 1, y)] === targetId) return true;
    if (y > 0 && gridId[idxOf(x, y - 1)] === targetId) return true;
    if (y + 1 < H && gridId[idxOf(x, y + 1)] === targetId) return true;
    return false;
  }

  function replaceNeighbor(x, y, fromId, toId, lifeVal) {
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (let k = 0; k < 4; k++) {
      const nx = x + dirs[k][0], ny = y + dirs[k][1];
      if (inBounds(nx, ny) && gridId[idxOf(nx, ny)] === fromId) {
        setCell(nx, ny, toId, lifeVal);
        return true;
      }
    }
    return false;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  // Render typed-array grid into ImageData and blit crisp pixels
  function renderTank() {
    const isDay = saveData.lamp === "day";
    const bgR = isDay ? 34 : 13;
    const bgG = isDay ? 48 : 19;
    const bgB = isDay ? 68 : 34;

    for (let i = 0; i < N; i++) {
      const id = gridId[i];
      const o = i * 4;
      if (id === E.EMPTY) {
        px[o] = bgR;
        px[o + 1] = bgG;
        px[o + 2] = bgB;
        px[o + 3] = 255;
        continue;
      }

      const v = gridVar[i];
      let r, g, b;
      if (id === E.RAINBOW) {
        const hue = ((v + tick * 4) % 256) / 256 * 6;
        const c = 240, m = 95, f = hue - Math.floor(hue);
        const q = Math.round(c - f * (c - m)), t = Math.round(m + f * (c - m));
        const sec = Math.floor(hue) % 6;
        if (sec === 0) { r = c; g = t; b = m; }
        else if (sec === 1) { r = q; g = c; b = m; }
        else if (sec === 2) { r = m; g = c; b = t; }
        else if (sec === 3) { r = m; g = q; b = c; }
        else if (sec === 4) { r = t; g = m; b = c; }
        else { r = c; g = m; b = q; }
      } else {
        const base = META[id].rgb;
        let delta = ((v & 15) - 7) * 2;
        if (id === E.WATER || id === E.LAVA || id === E.GLOWBUG || id === E.CRYSTAL || id === E.GLOWSHROOM) {
          delta += Math.round(Math.sin((tick * 0.14) + v) * (isDay ? 12 : 24));
        }
        r = clamp(base[0] + delta, 0, 255);
        g = clamp(base[1] + delta, 0, 255);
        b = clamp(base[2] + delta, 0, 255);
      }

      px[o] = r;
      px[o + 1] = g;
      px[o + 2] = b;
      px[o + 3] = 255;
    }

    offCtx.putImageData(imgData, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(offCanvas, 0, 0, DISP_W, DISP_H);

    // Draw crisp brush / touch-offset loupe reticle on top
    if (pointer.inside) {
      const rx = pointer.x * DISP_SCALE;
      const ry = pointer.y * DISP_SCALE;
      const rad = (activeToy === "sprinkler" ? brushRadius * 2 + 2 : brushRadius) * DISP_SCALE;
      ctx.save();
      ctx.strokeStyle = activeBrush === E.EMPTY ? "#fb7185" : "#fef08a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rx, ry, Math.max(4, rad), 0, Math.PI * 2);
      ctx.stroke();
      if (pointer.isTouch) {
        ctx.fillStyle = "rgba(254, 240, 138, 0.25)";
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Animal Visitor Quest Strip
  function checkVisitorOrders() {
    let changed = false;
    visibleVisitors.forEach((vIdx, slot) => {
      const v = VISITORS[vIdx];
      if (!v || saveData.completedOrders.includes(v.target)) return;
      // Check if discovered OR present inside tank
      let count = 0;
      if (saveData.secrets.includes(v.target)) {
        for (let i = 0; i < N; i += 2) {
          if (gridId[i] === v.target) {
            count += 1;
            if (count >= 1) break;
          }
        }
      }
      if (count >= 1) {
        saveData.completedOrders.push(v.target);
        persistSave();
        if (window.GamePadTelemetry) window.GamePadTelemetry.inc("visitorsDone");
        if (window.GamePadGoals) window.GamePadGoals.unlock("sprout-lab", "visitor_1");
        showToast(`${v.avatar} ${v.name} loved your ${v.label}!`);
        playDiscoveryChime();
        // Rotate next uncompleted visitor
        const nextIdx = VISITORS.findIndex((cand, ci) => !visibleVisitors.includes(ci) && !saveData.completedOrders.includes(cand.target));
        if (nextIdx !== -1) visibleVisitors[slot] = nextIdx;
        changed = true;
      }
    });
    if (changed) renderVisitors();
  }

  function renderVisitors() {
    visitorStrip.innerHTML = "";
    visibleVisitors.forEach((vIdx) => {
      const v = VISITORS[vIdx];
      if (!v) return;
      const done = saveData.completedOrders.includes(v.target);
      const card = document.createElement("div");
      card.className = "visitor-card" + (done ? " done" : "");

      const av = document.createElement("span");
      av.className = "visitor-avatar";
      av.textContent = v.avatar;

      const txt = document.createElement("span");
      txt.className = "visitor-goal";
      txt.textContent = done ? `${v.name}: Yay!` : `${v.name} wants ${v.label}`;

      card.append(av, txt);

      if (!done) {
        if (revealedHints.has(v.target)) {
          const h = document.createElement("span");
          h.className = "visitor-hint";
          h.textContent = v.hint;
          card.appendChild(h);
        } else {
          const hBtn = document.createElement("button");
          hBtn.type = "button";
          hBtn.className = "hint-toggle";
          hBtn.textContent = "Hint?";
          hBtn.addEventListener("click", () => {
            revealedHints.add(v.target);
            renderVisitors();
          });
          card.appendChild(hBtn);
        }
      }
      visitorStrip.appendChild(card);
    });
  }

  function updateStickerUi() {
    const count = totalStickers();
    stickerCountEl.textContent = `${count}/30`;
    secretCountEl.textContent = String(saveData.secrets.length);
    stickersTitle.textContent = `Discovery Sticker Book (${count}/30)`;
  }

  function renderBrushes() {
    brushesRow.innerHTML = "";
    const ids = activeTab === "secret" ? saveData.secrets : (TABS[activeTab] || []);
    if (ids.length === 0) {
      const empty = document.createElement("span");
      empty.className = "empty-hint";
      empty.textContent = "Mix elements inside the tank to unlock secret brushes here (try Sand + Fire)!";
      brushesRow.appendChild(empty);
      return;
    }
    ids.forEach((id) => {
      const m = META[id];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "brush-btn" + (activeBrush === id ? " active" : "");
      const sw = document.createElement("span");
      sw.className = "brush-swatch";
      sw.style.background = id === E.RAINBOW
        ? "linear-gradient(90deg,#f43f5e,#fbbf24,#34d399,#38bdf8)"
        : m.css;
      const lbl = document.createElement("span");
      lbl.textContent = m.name;
      btn.append(sw, lbl);
      btn.addEventListener("click", () => {
        activeBrush = id;
        if (activeToy === "rainbow_wand" || activeToy === "critter_jar") activeToy = null;
        eraserBtn.classList.remove("active");
        renderBrushes();
        renderToys();
      });
      brushesRow.appendChild(btn);
    });
  }

  function renderToys() {
    const count = totalStickers();
    toysRow.innerHTML = "";
    TOYS.forEach((toy) => {
      const unlocked = count >= toy.req;
      const btn = document.createElement("button");
      btn.type = "button";
      const isActive = toy.id === "slowmo" ? slowMo : activeToy === toy.id;
      btn.className = "toy-btn" + (isActive ? " active" : "");
      btn.disabled = !unlocked;
      btn.textContent = unlocked ? toy.label : `🔒 ${toy.label} (${toy.req})`;
      btn.addEventListener("click", () => {
        if (toy.id === "slowmo") {
          slowMo = !slowMo;
        } else {
          activeToy = activeToy === toy.id ? null : toy.id;
        }
        renderToys();
      });
      toysRow.appendChild(btn);
    });
  }

  function renderStickerBook() {
    secretStickersGrid.innerHTML = "";
    SECRET_IDS.forEach((id) => {
      const got = saveData.secrets.includes(id);
      const chip = document.createElement("div");
      chip.className = "sticker-chip" + (got ? "" : " locked");
      chip.innerHTML = `<span>${got ? "✨ " + META[id].name : "🔒 ???"}</span><span class="recipe">${got ? META[id].hint : "Try mixing!"}</span>`;
      secretStickersGrid.appendChild(chip);
    });

    phenomStickersGrid.innerHTML = "";
    PHENOMENA.forEach((p) => {
      const got = saveData.phenomena.includes(p.id);
      const chip = document.createElement("div");
      chip.className = "sticker-chip" + (got ? "" : " locked");
      chip.innerHTML = `<span>${got ? "🏅 " + p.name : "🔒 ???"}</span><span class="recipe">${got ? p.hint : "Experiment!"}</span>`;
      phenomStickersGrid.appendChild(chip);
    });
  }

  // Zero-Server RLE URL-Safe Base64 Codec
  function encodeGridRle() {
    const out = [];
    let cur = gridId[0];
    let run = 1;
    for (let i = 1; i < N; i++) {
      if (gridId[i] === cur && run < 255) {
        run += 1;
      } else {
        out.push(cur, run);
        cur = gridId[i];
        run = 1;
      }
    }
    out.push(cur, run);
    let bin = "";
    for (let i = 0; i < out.length; i++) bin += String.fromCharCode(out[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeGridRle(rawCode) {
    try {
      const cleaned = rawCode.trim().replace(/^.*#lab=/, "");
      if (!cleaned) return false;
      const b64 = cleaned.replace(/-/g, "+").replace(/_/g, "/");
      const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
      const bin = atob(padded);
      if (bin.length % 2 !== 0) return false;
      const next = new Uint8Array(N);
      let pos = 0;
      for (let i = 0; i < bin.length; i += 2) {
        const id = bin.charCodeAt(i);
        const count = bin.charCodeAt(i + 1);
        if (id > 40 || count === 0 || pos + count > N) return false;
        next.fill(id, pos, pos + count);
        pos += count;
      }
      if (pos !== N) return false;
      pushUndo();
      gridId.set(next);
      gridLife.fill(0);
      gridVar.forEach((_, idx) => { gridVar[idx] = (Math.random() * 255) | 0; });
      return true;
    } catch (_err) {
      return false;
    }
  }

  function renderShelfSlots() {
    shelfSlotsEl.innerHTML = "";
    [0, 1, 2].forEach((idx) => {
      const hasData = Boolean(saveData.savedJars[idx]);
      const card = document.createElement("div");
      card.className = "slot-card";
      const title = document.createElement("strong");
      title.textContent = `Shelf Jar #${idx + 1}`;
      const btns = document.createElement("div");
      btns.className = "slot-btns";

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "mini-btn";
      saveBtn.textContent = "Save";
      saveBtn.addEventListener("click", () => {
        saveData.savedJars[idx] = encodeGridRle();
        persistSave();
        shareFeedback.textContent = `Saved into Shelf Jar #${idx + 1}!`;
        renderShelfSlots();
      });

      const loadBtn = document.createElement("button");
      loadBtn.type = "button";
      loadBtn.className = "mini-btn";
      loadBtn.disabled = !hasData;
      loadBtn.textContent = "Load";
      loadBtn.addEventListener("click", () => {
        if (decodeGridRle(saveData.savedJars[idx])) {
          shareFeedback.textContent = `Loaded Shelf Jar #${idx + 1}!`;
          shareModal.classList.add("hidden");
        }
      });

      btns.append(saveBtn, loadBtn);
      card.append(title, btns);
      shelfSlotsEl.appendChild(card);
    });
  }

  // Coordinate mapping with 38px vertical touch offset!
  function pointerToGrid(e) {
    const rect = canvas.getBoundingClientRect();
    const isTouch = e.pointerType === "touch";
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top - (isTouch ? 38 : 0);
    return {
      x: clamp(Math.floor((rawX / rect.width) * W), 0, W - 1),
      y: clamp(Math.floor((rawY / rect.height) * H), 0, H - 1),
      isTouch
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    ensureAudio();
    const pt = pointerToGrid(e);
    pointer.down = true;
    pointer.inside = true;
    pointer.x = pt.x;
    pointer.y = pt.y;
    pointer.isTouch = pt.isTouch;
    pushUndo();
    if (window.GamePadTelemetry) {
      window.GamePadTelemetry.inc("strokes");
      window.GamePadTelemetry.addUnique("brushes", activeBrush, "uniqueBrushCount");
      window.GamePadTelemetry.recordRt(Date.now() - slActAt);
    }
    slActAt = Date.now();
    paintAt(pt.x, pt.y);
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener("pointermove", (e) => {
    const pt = pointerToGrid(e);
    pointer.inside = true;
    pointer.x = pt.x;
    pointer.y = pt.y;
    pointer.isTouch = pt.isTouch;
    if (pointer.down) paintAt(pt.x, pt.y);
  });

  window.addEventListener("pointerup", () => { pointer.down = false; });
  canvas.addEventListener("pointerleave", () => { pointer.inside = false; });

  // UI Listeners
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab;
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderBrushes();
    });
  });

  document.querySelectorAll("[data-dio]").forEach((btn) => {
    btn.addEventListener("click", () => loadDiorama(btn.dataset.dio));
  });

  document.querySelectorAll("[data-size]").forEach((btn) => {
    btn.addEventListener("click", () => {
      brushRadius = Number(btn.dataset.size) || 3;
      document.querySelectorAll("[data-size]").forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  eraserBtn.addEventListener("click", () => {
    activeBrush = E.EMPTY;
    activeToy = null;
    eraserBtn.classList.add("active");
    renderBrushes();
    renderToys();
  });

  undoBtn.addEventListener("click", popUndo);

  pauseBtn.addEventListener("click", () => {
    paused = !paused;
    pauseBtn.classList.toggle("active", paused);
    pauseBtn.textContent = paused ? "Resume" : "Pause";
  });

  stepBtn.addEventListener("click", () => {
    if (!paused) {
      paused = true;
      pauseBtn.classList.add("active");
      pauseBtn.textContent = "Resume";
    }
    stepSim();
  });

  toysBtn.addEventListener("click", () => {
    const show = toysRow.classList.contains("hidden");
    toysRow.classList.toggle("hidden", !show);
    toysBtn.classList.toggle("active", show);
    if (show) renderToys();
  });

  lampBtn.addEventListener("click", () => {
    saveData.lamp = saveData.lamp === "dusk" ? "day" : "dusk";
    lampBtn.textContent = saveData.lamp === "day" ? "Lamp: Day" : "Lamp: Dusk";
    persistSave();
  });

  soundBtn.addEventListener("click", () => {
    saveData.muted = !saveData.muted;
    soundBtn.textContent = saveData.muted ? "Muted" : "Sound";
    soundBtn.setAttribute("aria-pressed", String(!saveData.muted));
    persistSave();
  });

  resetBtn.addEventListener("click", () => loadDiorama(currentDiorama));

  stickersBtn.addEventListener("click", () => {
    renderStickerBook();
    stickersModal.classList.remove("hidden");
  });
  closeStickersBtn.addEventListener("click", () => stickersModal.classList.add("hidden"));

  shareBtn.addEventListener("click", () => {
    shareFeedback.textContent = "";
    renderShelfSlots();
    shareModal.classList.remove("hidden");
  });
  closeShareBtn.addEventListener("click", () => shareModal.classList.add("hidden"));

  genCodeBtn.addEventListener("click", () => {
    shareCodeInput.value = encodeGridRle();
    shareFeedback.textContent = `Code ready (${shareCodeInput.value.length} chars)!`;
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

  copyCodeBtn.addEventListener("click", async () => {
    const code = shareCodeInput.value.trim() || encodeGridRle();
    shareCodeInput.value = code;
    const shareUrl = buildShareUrl("sprout-lab", `#lab=${code}`);
    try {
      await navigator.clipboard.writeText(shareUrl);
      shareFeedback.textContent = "Share link copied!";
    } catch (_err) {
      shareFeedback.textContent = "Select & copy the code above.";
    }
  });

  loadCodeBtn.addEventListener("click", () => {
    if (decodeGridRle(shareCodeInput.value)) {
      shareFeedback.textContent = "Loaded diorama!";
      shareModal.classList.add("hidden");
    } else {
      shareFeedback.textContent = "Invalid share code — please check and try again.";
    }
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT")) return;
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
      e.preventDefault();
    }
    const tabOrder = ["earth", "flow", "spark", "life", "secret"];
    if (k >= "1" && k <= "6") {
      const ids = activeTab === "secret" ? saveData.secrets : (TABS[activeTab] || []);
      const idx = Number(k) - 1;
      if (ids[idx]) {
        activeBrush = ids[idx];
        eraserBtn.classList.remove("active");
        renderBrushes();
      }
    } else if (k === "q" || k === "e") {
      const cur = tabOrder.indexOf(activeTab);
      activeTab = tabOrder[(cur + (k === "e" ? 1 : tabOrder.length - 1)) % tabOrder.length];
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === activeTab));
      renderBrushes();
    } else if (k === "[") {
      brushRadius = Math.max(1, brushRadius - 2);
    } else if (k === "]") {
      brushRadius = Math.min(7, brushRadius + 2);
    } else if (k === " ") {
      paused = !paused;
      pauseBtn.classList.toggle("active", paused);
      pauseBtn.textContent = paused ? "Resume" : "Pause";
    } else if (k === "s") {
      if (paused) stepSim();
    } else if (k === "z") {
      popUndo();
    } else if (k === "g") {
      const open = stickersModal.classList.contains("hidden");
      if (open) renderStickerBook();
      stickersModal.classList.toggle("hidden", !open);
    } else if (k === "r") {
      loadDiorama(currentDiorama);
    } else if (k === "m") {
      saveData.muted = !saveData.muted;
      soundBtn.textContent = saveData.muted ? "Muted" : "Sound";
      persistSave();
    }
  });

  // Boot
  lampBtn.textContent = saveData.lamp === "day" ? "Lamp: Day" : "Lamp: Dusk";
  soundBtn.textContent = saveData.muted ? "Muted" : "Sound";
  updateStickerUi();
  renderBrushes();
  renderVisitors();
  renderToys();

  let slActAt = Date.now();
  if (window.GamePadGoals) window.GamePadGoals.mount("sprout-lab");
  if (window.GamePadTelemetry) window.GamePadTelemetry.startSession("sprout-lab", "meadow");
  if (window.location.hash && window.location.hash.startsWith("#lab=")) {
    if (!decodeGridRle(window.location.hash)) loadDiorama("meadow");
  } else {
    loadDiorama("meadow");
  }

  let frameCounter = 0;
  function loop() {
    frameCounter += 1;
    if (!paused && (!slowMo || frameCounter % 4 === 0)) {
      stepSim();
    }
    renderTank();
    window.requestAnimationFrame(loop);
  }

  window.requestAnimationFrame(loop);
})();
