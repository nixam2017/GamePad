(function () {
  "use strict";

  const BEST_KEY = "gamepad_neon_snake_best_v1";
  const COLS = 26;
  const ROWS = 16;

  const canvas = document.getElementById("snake-canvas");
  const ctx = canvas.getContext("2d");

  const scoreEl = document.getElementById("score-val");
  const bestEl = document.getElementById("best-val");
  const comboEl = document.getElementById("combo-val");
  const modeBtn = document.getElementById("mode-btn");
  const soundBtn = document.getElementById("sound-btn");
  const pauseBtn = document.getElementById("pause-btn");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlaySub = document.getElementById("overlay-sub");
  const startBtn = document.getElementById("start-btn");

  const DIRS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  let audioCtx = null;
  let soundEnabled = true;
  let wrapWalls = false;

  let snake = [];
  let dir = DIRS.right;
  let dirQueue = [];
  let food = { x: 18, y: 8 };
  let bonus = null; // { x, y, expiresAt }
  let score = 0;
  let bestScore = readBest();
  let combo = 1;
  let lastEatAt = 0;

  let status = "idle"; // "idle" | "running" | "paused" | "gameover"
  let tickMs = 125;
  let lastFrameAt = 0;
  let accMs = 0;
  let pulsePhase = 0;
  let touchStart = null;

  bestEl.textContent = String(bestScore);

  function readBest() {
    try {
      const val = Number(window.localStorage.getItem(BEST_KEY));
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch (_err) {
      return 0;
    }
  }

  function writeBest(val) {
    try {
      window.localStorage.setItem(BEST_KEY, String(val));
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function playTone(freq, duration, type, gainVal) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return;
        audioCtx = new Ctor();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal || 0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_err) {
      // Ignore audio errors
    }
  }

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    canvas.height = Math.max(200, Math.floor(rect.height * dpr));
  }

  function randomFreeCell() {
    const occupied = new Set(snake.map((s) => `${s.x},${s.y}`));
    if (food) occupied.add(`${food.x},${food.y}`);
    if (bonus) occupied.add(`${bonus.x},${bonus.y}`);

    const free = [];
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!occupied.has(`${x},${y}`)) {
          free.push({ x, y });
        }
      }
    }
    if (free.length === 0) return null;
    return free[Math.floor(Math.random() * free.length)];
  }

  function initRound() {
    snake = [
      { x: 8, y: 8 },
      { x: 7, y: 8 },
      { x: 6, y: 8 },
      { x: 5, y: 8 }
    ];
    dir = DIRS.right;
    dirQueue = [];
    score = 0;
    combo = 1;
    lastEatAt = 0;
    tickMs = 124;
    accMs = 0;
    bonus = null;
    food = randomFreeCell() || { x: 18, y: 8 };
    updateHud();
  }

  function updateHud() {
    scoreEl.textContent = String(score);
    bestEl.textContent = String(bestScore);
    comboEl.textContent = `${combo}x`;
    pauseBtn.textContent = status === "paused" ? "Resume" : "Pause";
  }

  function queueDirection(name) {
    const next = DIRS[name];
    if (!next) return;
    const latest = dirQueue.length > 0 ? dirQueue[dirQueue.length - 1] : dir;
    if (next.x === -latest.x && next.y === -latest.y) return;
    if (next.x === latest.x && next.y === latest.y) return;
    if (dirQueue.length < 2) {
      dirQueue.push(next);
    }
  }

  function startGame() {
    initRound();
    status = "running";
    overlay.classList.add("hidden");
    updateHud();
    playTone(520, 0.08, "triangle", 0.07);
  }

  function togglePause() {
    if (status === "running") {
      status = "paused";
      overlayTitle.textContent = "Paused";
      overlaySub.textContent = "Press Space or Resume to jump back into the grid.";
      startBtn.textContent = "Resume";
      overlay.classList.remove("hidden");
      updateHud();
    } else if (status === "paused") {
      status = "running";
      overlay.classList.add("hidden");
      updateHud();
    } else {
      startGame();
    }
  }

  function triggerGameOver(won) {
    status = "gameover";
    if (score > bestScore) {
      bestScore = score;
      writeBest(bestScore);
    }
    updateHud();
    overlayTitle.textContent = won ? "Grid Cleared!" : "Signal Lost";
    overlaySub.textContent = `Final Score: ${score}  •  Personal Best: ${bestScore}`;
    startBtn.textContent = "Play Again";
    overlay.classList.remove("hidden");
    playTone(won ? 760 : 170, 0.24, won ? "triangle" : "sawtooth", 0.09);
  }

  function step(now) {
    if (dirQueue.length > 0) {
      dir = dirQueue.shift();
    }

    const head = snake[0];
    let nx = head.x + dir.x;
    let ny = head.y + dir.y;

    if (wrapWalls) {
      nx = (nx + COLS) % COLS;
      ny = (ny + ROWS) % ROWS;
    } else if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
      triggerGameOver(false);
      return;
    }

    const willEatFood = nx === food.x && ny === food.y;
    const willEatBonus = bonus && nx === bonus.x && ny === bonus.y;

    // Tail vacates unless growing on this tick
    const checkLimit = willEatFood || willEatBonus ? snake.length : snake.length - 1;
    for (let i = 0; i < checkLimit; i++) {
      if (snake[i].x === nx && snake[i].y === ny) {
        triggerGameOver(false);
        return;
      }
    }

    snake.unshift({ x: nx, y: ny });

    if (willEatFood) {
      if (lastEatAt > 0 && now - lastEatAt < 4500) {
        combo = Math.min(8, combo + 1);
      } else {
        combo = 1;
      }
      lastEatAt = now;
      score += 10 * combo;
      if (score > bestScore) {
        bestScore = score;
        writeBest(bestScore);
      }
      tickMs = Math.max(66, 124 - Math.floor(snake.length * 1.4));
      playTone(440 + combo * 55, 0.09, "sine", 0.08);

      const nextFood = randomFreeCell();
      if (!nextFood) {
        triggerGameOver(true);
        return;
      }
      food = nextFood;

      if (!bonus && Math.random() < 0.24) {
        const bPos = randomFreeCell();
        if (bPos) {
          bonus = { x: bPos.x, y: bPos.y, expiresAt: now + 6500 };
        }
      }
    } else if (willEatBonus) {
      score += 50 * combo;
      if (score > bestScore) {
        bestScore = score;
        writeBest(bestScore);
      }
      bonus = null;
      playTone(880, 0.14, "triangle", 0.09);
    } else {
      snake.pop();
    }

    if (bonus && now >= bonus.expiresAt) {
      bonus = null;
    }

    if (combo > 1 && lastEatAt > 0 && now - lastEatAt >= 4500) {
      combo = 1;
    }

    updateHud();
  }

  function draw(now) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cellSize = Math.floor(Math.min((w - 24) / COLS, (h - 24) / ROWS));
    const boardW = cellSize * COLS;
    const boardH = cellSize * ROWS;
    const ox = Math.floor((w - boardW) / 2);
    const oy = Math.floor((h - boardH) / 2);

    // Subtle grid backdrop
    ctx.fillStyle = "rgba(11, 17, 32, 0.9)";
    ctx.fillRect(ox, oy, boardW, boardH);

    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= COLS; x++) {
      const px = ox + x * cellSize + 0.5;
      ctx.moveTo(px, oy);
      ctx.lineTo(px, oy + boardH);
    }
    for (let y = 0; y <= ROWS; y++) {
      const py = oy + y * cellSize + 0.5;
      ctx.moveTo(ox, py);
      ctx.lineTo(ox + boardW, py);
    }
    ctx.stroke();

    // Outer boundary indicator
    ctx.strokeStyle = wrapWalls ? "rgba(129, 140, 248, 0.45)" : "rgba(56, 189, 248, 0.5)";
    ctx.lineWidth = 2;
    ctx.setLineDash(wrapWalls ? [8, 6] : []);
    ctx.strokeRect(ox, oy, boardW, boardH);
    ctx.setLineDash([]);

    const pulse = 0.85 + Math.sin(pulsePhase * 0.008) * 0.15;

    // Food orb
    if (food) {
      const fx = ox + (food.x + 0.5) * cellSize;
      const fy = oy + (food.y + 0.5) * cellSize;
      ctx.save();
      ctx.shadowColor = "#34d399";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#34d399";
      ctx.beginPath();
      ctx.arc(fx, fy, cellSize * 0.34 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Bonus core
    if (bonus) {
      const bx = ox + (bonus.x + 0.5) * cellSize;
      const by = oy + (bonus.y + 0.5) * cellSize;
      const remaining = Math.max(0, (bonus.expiresAt - now) / 6500);
      ctx.save();
      ctx.shadowColor = "#fbbf24";
      ctx.shadowBlur = 18;
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(bx, by, cellSize * 0.36 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(251, 191, 36, 0.8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, cellSize * 0.46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remaining);
      ctx.stroke();
      ctx.restore();
    }

    // Snake body (draw tail to head)
    for (let i = snake.length - 1; i >= 0; i--) {
      const seg = snake[i];
      const t = i / Math.max(1, snake.length - 1);
      const pad = i === 0 ? 1.5 : 2.5;
      const sx = ox + seg.x * cellSize + pad;
      const sy = oy + seg.y * cellSize + pad;
      const sw = cellSize - pad * 2;
      const radius = Math.max(4, sw * 0.28);

      ctx.fillStyle = i === 0
        ? "#67e8f9"
        : `hsl(${192 + t * 50}, 88%, ${62 - t * 14}%)`;

      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sw, radius);
      ctx.fill();

      if (i === 0) {
        // Eyes
        const cx = ox + (seg.x + 0.5) * cellSize;
        const cy = oy + (seg.y + 0.5) * cellSize;
        const eyeOffset = cellSize * 0.16;
        const forward = cellSize * 0.15;
        ctx.fillStyle = "#06101d";
        const ex1 = cx + dir.x * forward - dir.y * eyeOffset;
        const ey1 = cy + dir.y * forward + dir.x * eyeOffset;
        const ex2 = cx + dir.x * forward + dir.y * eyeOffset;
        const ey2 = cy + dir.y * forward - dir.x * eyeOffset;
        ctx.beginPath();
        ctx.arc(ex1, ey1, Math.max(1.8, cellSize * 0.08), 0, Math.PI * 2);
        ctx.arc(ex2, ey2, Math.max(1.8, cellSize * 0.08), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function loop(now) {
    if (!lastFrameAt) lastFrameAt = now;
    const dt = Math.min(50, now - lastFrameAt);
    lastFrameAt = now;
    pulsePhase += dt;

    if (status === "running") {
      accMs += dt;
      while (accMs >= tickMs && status === "running") {
        accMs -= tickMs;
        step(now);
      }
    }

    draw(now);
    window.requestAnimationFrame(loop);
  }

  window.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
      e.preventDefault();
    }

    if (key === "arrowup" || key === "w") queueDirection("up");
    else if (key === "arrowdown" || key === "s") queueDirection("down");
    else if (key === "arrowleft" || key === "a") queueDirection("left");
    else if (key === "arrowright" || key === "d") queueDirection("right");
    else if (key === " " || key === "p") togglePause();
    else if (key === "m") {
      soundEnabled = !soundEnabled;
      soundBtn.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
      soundBtn.setAttribute("aria-pressed", String(soundEnabled));
    }
  });

  startBtn.addEventListener("click", () => {
    if (status === "paused") togglePause();
    else startGame();
  });

  pauseBtn.addEventListener("click", togglePause);

  modeBtn.addEventListener("click", () => {
    wrapWalls = !wrapWalls;
    modeBtn.textContent = wrapWalls ? "Walls: Wrap" : "Walls: Solid";
  });

  soundBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundBtn.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
    soundBtn.setAttribute("aria-pressed", String(soundEnabled));
  });

  document.querySelectorAll(".dpad-btn").forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (status === "idle") startGame();
      queueDirection(btn.dataset.dir);
    });
  });

  canvas.addEventListener("pointerdown", (e) => {
    touchStart = { x: e.clientX, y: e.clientY };
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!touchStart || status !== "running") return;
    const dx = e.clientX - touchStart.x;
    const dy = e.clientY - touchStart.y;
    if (Math.hypot(dx, dy) < 22) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      queueDirection(dx > 0 ? "right" : "left");
    } else {
      queueDirection(dy > 0 ? "down" : "up");
    }
    touchStart = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener("pointerup", () => {
    touchStart = null;
  });

  window.addEventListener("resize", resizeCanvas);

  initRound();
  resizeCanvas();
  window.requestAnimationFrame(loop);
})();
