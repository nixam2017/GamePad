(function () {
  "use strict";

  const BEST_KEY = "gamepad_astro_2048_best_v1";
  const SIZE = 4;

  const boardEl = document.getElementById("grid-board");
  const scoreEl = document.getElementById("score-val");
  const bestEl = document.getElementById("best-val");
  const undoBtn = document.getElementById("undo-btn");
  const newBtn = document.getElementById("new-btn");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlaySub = document.getElementById("overlay-sub");
  const keepPlayingBtn = document.getElementById("keep-playing-btn");
  const retryBtn = document.getElementById("retry-btn");

  let grid = [];
  let score = 0;
  let bestScore = readBest();
  let undoStack = [];
  let won2048 = false;
  let keepPlaying = false;
  let gameOver = false;
  let lastSpawnPos = null;
  let touchStart = null;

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

  function cloneGrid(g) {
    return g.map((row) => row.slice());
  }

  function emptyGrid() {
    return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  }

  function spawnTile(targetGrid) {
    const empties = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (targetGrid[r][c] === 0) empties.push({ r, c });
      }
    }
    if (empties.length === 0) return null;
    const spot = empties[Math.floor(Math.random() * empties.length)];
    targetGrid[spot.r][spot.c] = Math.random() < 0.9 ? 2 : 4;
    return spot;
  }

  function slideLineLeft(line) {
    const nonZero = line.filter((v) => v !== 0);
    const out = [];
    let gained = 0;
    for (let i = 0; i < nonZero.length; i++) {
      if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
        const merged = nonZero[i] * 2;
        out.push(merged);
        gained += merged;
        i += 1;
      } else {
        out.push(nonZero[i]);
      }
    }
    while (out.length < SIZE) out.push(0);
    return { out, gained };
  }

  function rotateClockwise(src) {
    const next = emptyGrid();
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        next[c][SIZE - 1 - r] = src[r][c];
      }
    }
    return next;
  }

  function gridsEqual(a, b) {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (a[r][c] !== b[r][c]) return false;
      }
    }
    return true;
  }

  function hasMovesLeft(g) {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (g[r][c] === 0) return true;
        if (r + 1 < SIZE && g[r][c] === g[r + 1][c]) return true;
        if (c + 1 < SIZE && g[r][c] === g[r][c + 1]) return true;
      }
    }
    return false;
  }

  function has2048Tile(g) {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (g[r][c] >= 2048) return true;
      }
    }
    return false;
  }

  function move(direction) {
    if (gameOver) return;
    if (!overlay.classList.contains("hidden")) return;

    // Normalize all 4 directions to "left" slide via rotations:
    // left = 0, down = 1, right = 2, up = 3 clockwise rotations
    const rotCount = { left: 0, down: 1, right: 2, up: 3 }[direction];
    if (rotCount === undefined) return;

    let work = cloneGrid(grid);
    for (let i = 0; i < rotCount; i++) {
      work = rotateClockwise(work);
    }

    let gainedTotal = 0;
    const slid = work.map((row) => {
      const res = slideLineLeft(row);
      gainedTotal += res.gained;
      return res.out;
    });

    let restored = slid;
    for (let i = 0; i < (4 - rotCount) % 4; i++) {
      restored = rotateClockwise(restored);
    }

    if (gridsEqual(grid, restored)) {
      return;
    }

    undoStack.push({
      grid: cloneGrid(grid),
      score,
      won2048,
      keepPlaying
    });
    if (undoStack.length > 25) undoStack.shift();

    grid = restored;
    score += gainedTotal;
    if (score > bestScore) {
      bestScore = score;
      writeBest(bestScore);
    }

    lastSpawnPos = spawnTile(grid);

    if (!won2048 && !keepPlaying && has2048Tile(grid)) {
      won2048 = true;
      overlayTitle.textContent = "2048 Achieved!";
      overlaySub.textContent = "Singularity unlocked. Continue into endless mode or start a fresh board.";
      keepPlayingBtn.classList.remove("hidden");
      overlay.classList.remove("hidden");
    } else if (!hasMovesLeft(grid)) {
      gameOver = true;
      overlayTitle.textContent = "No Moves Left";
      overlaySub.textContent = `Final Score: ${score}  •  Personal Best: ${bestScore}`;
      keepPlayingBtn.classList.add("hidden");
      overlay.classList.remove("hidden");
    }

    render();
  }

  function undo() {
    if (undoStack.length === 0) return;
    const prev = undoStack.pop();
    grid = prev.grid;
    score = prev.score;
    won2048 = prev.won2048;
    keepPlaying = prev.keepPlaying;
    gameOver = false;
    lastSpawnPos = null;
    overlay.classList.add("hidden");
    render();
  }

  function startNewGame() {
    grid = emptyGrid();
    score = 0;
    undoStack = [];
    won2048 = false;
    keepPlaying = false;
    gameOver = false;
    overlay.classList.add("hidden");
    spawnTile(grid);
    lastSpawnPos = spawnTile(grid);
    render();
  }

  function render() {
    scoreEl.textContent = String(score);
    bestEl.textContent = String(bestScore);
    undoBtn.disabled = undoStack.length === 0;

    boardEl.innerHTML = "";
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const val = grid[r][c];
        const cell = document.createElement("div");
        cell.setAttribute("role", "gridcell");

        if (val === 0) {
          cell.className = "tile-cell";
        } else {
          const tileClass = val <= 2048 ? `tile-${val}` : "tile-super";
          const isNew = lastSpawnPos && lastSpawnPos.r === r && lastSpawnPos.c === c;
          cell.className = `tile-cell ${tileClass}` + (isNew ? " pop" : "");
          cell.textContent = String(val);
        }
        boardEl.appendChild(cell);
      }
    }
  }

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
      e.preventDefault();
    }
    if (k === "arrowleft" || k === "a") move("left");
    else if (k === "arrowright" || k === "d") move("right");
    else if (k === "arrowup" || k === "w") move("up");
    else if (k === "arrowdown" || k === "s") move("down");
    else if (k === "z") undo();
    else if (k === "r") startNewGame();
  });

  boardEl.addEventListener("pointerdown", (e) => {
    touchStart = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener("pointerup", (e) => {
    if (!touchStart) return;
    const dx = e.clientX - touchStart.x;
    const dy = e.clientY - touchStart.y;
    touchStart = null;
    if (Math.hypot(dx, dy) < 28) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      move(dx > 0 ? "right" : "left");
    } else {
      move(dy > 0 ? "down" : "up");
    }
  });

  undoBtn.addEventListener("click", undo);
  newBtn.addEventListener("click", startNewGame);
  retryBtn.addEventListener("click", startNewGame);
  keepPlayingBtn.addEventListener("click", () => {
    keepPlaying = true;
    overlay.classList.add("hidden");
  });

  startNewGame();
})();
