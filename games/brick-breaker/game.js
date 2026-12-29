(function () {
  "use strict";

  const BEST_KEY = "gamepad_prism_breaker_best_v1";
  const LOGICAL_W = 800;
  const LOGICAL_H = 500;

  const canvas = document.getElementById("breaker-canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = LOGICAL_W;
  canvas.height = LOGICAL_H;

  const scoreEl = document.getElementById("score-val");
  const stageEl = document.getElementById("stage-val");
  const livesEl = document.getElementById("lives-val");
  const bestEl = document.getElementById("best-val");
  const soundBtn = document.getElementById("sound-btn");
  const pauseBtn = document.getElementById("pause-btn");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlaySub = document.getElementById("overlay-sub");
  const startBtn = document.getElementById("start-btn");

  const PALETTE = ["#f472b6", "#fb7185", "#fbbf24", "#34d399", "#38bdf8", "#818cf8"];

  let audioCtx = null;
  let soundEnabled = true;

  let status = "idle"; // "idle" | "ready" | "running" | "paused" | "gameover"
  let score = 0;
  let stage = 1;
  let lives = 3;
  let bestScore = readBest();

  const paddle = {
    x: LOGICAL_W / 2 - 58,
    y: LOGICAL_H - 34,
    baseW: 116,
    w: 116,
    h: 14,
    wideTimer: 0
  };

  let balls = [];
  let bricks = [];
  let capsules = [];
  let particles = [];
  let shieldActive = false;

  const keys = { left: false, right: false };
  let lastFrameAt = 0;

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
      // Ignore storage failures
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
      gain.gain.setValueAtTime(gainVal || 0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_err) {
      // Ignore audio errors
    }
  }

  function updateHud() {
    scoreEl.textContent = String(score);
    stageEl.textContent = String(stage);
    livesEl.textContent = String(lives);
    bestEl.textContent = String(bestScore);
    pauseBtn.textContent = status === "paused" ? "Resume" : "Pause";
  }

  function buildStage(stageNum) {
    bricks = [];
    capsules = [];
    const cols = 10;
    const rows = 5 + Math.min(2, Math.floor((stageNum - 1) / 2));
    const padX = 44;
    const gap = 8;
    const brickW = Math.floor((LOGICAL_W - padX * 2 - gap * (cols - 1)) / cols);
    const brickH = 22;
    const startY = 58;
    const pattern = (stageNum - 1) % 3;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (pattern === 1 && (r + c) % 2 === 1 && r > 0) continue;
        if (pattern === 2 && (c === 2 || c === 7) && r > 0 && r < rows - 1) continue;

        const armored = r === 0 || (stageNum >= 2 && r === 1 && c % 2 === 0);
        bricks.push({
          x: padX + c * (brickW + gap),
          y: startY + r * (brickH + gap),
          w: brickW,
          h: brickH,
          hp: armored ? 2 : 1,
          maxHp: armored ? 2 : 1,
          color: PALETTE[r % PALETTE.length]
        });
      }
    }
  }

  function resetBallToPaddle() {
    paddle.w = paddle.baseW;
    paddle.wideTimer = 0;
    paddle.x = Math.max(10, Math.min(LOGICAL_W - paddle.w - 10, paddle.x));
    const speed = 340 + Math.min(120, (stage - 1) * 24);
    balls = [
      {
        x: paddle.x + paddle.w / 2,
        y: paddle.y - 9,
        r: 8,
        vx: speed * 0.45 * (Math.random() < 0.5 ? 1 : -1),
        vy: -speed * 0.89,
        speed,
        stuck: true,
        trail: []
      }
    ];
    status = "ready";
  }

  function startNewGame() {
    score = 0;
    stage = 1;
    lives = 3;
    shieldActive = false;
    particles = [];
    paddle.x = LOGICAL_W / 2 - paddle.baseW / 2;
    buildStage(stage);
    resetBallToPaddle();
    overlay.classList.add("hidden");
    updateHud();
    launchStuckBalls();
  }

  function launchStuckBalls() {
    let launched = false;
    balls.forEach((b) => {
      if (b.stuck) {
        b.stuck = false;
        launched = true;
      }
    });
    if (status === "ready") {
      status = "running";
      if (launched) playTone(480, 0.08, "triangle", 0.07);
    }
  }

  function togglePause() {
    if (status === "running" || status === "ready") {
      status = "paused";
      overlayTitle.textContent = "Paused";
      overlaySub.textContent = "Press Space or Resume to continue shattering prisms.";
      startBtn.textContent = "Resume";
      overlay.classList.remove("hidden");
      updateHud();
    } else if (status === "paused") {
      status = balls.some((b) => b.stuck) ? "ready" : "running";
      overlay.classList.add("hidden");
      updateHud();
    } else {
      startNewGame();
    }
  }

  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 180;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.38 + Math.random() * 0.25,
        maxLife: 0.6,
        color
      });
    }
  }

  function maybeDropCapsule(brick) {
    if (Math.random() > 0.2) return;
    const types = ["WIDE", "MULTI", "SHIELD"];
    const type = types[Math.floor(Math.random() * types.length)];
    capsules.push({
      x: brick.x + brick.w / 2,
      y: brick.y + brick.h / 2,
      vy: 145,
      r: 12,
      type
    });
  }

  function applyCapsule(type) {
    playTone(690, 0.14, "triangle", 0.08);
    if (type === "WIDE") {
      paddle.w = 166;
      paddle.wideTimer = 11;
      paddle.x = Math.min(LOGICAL_W - paddle.w - 8, paddle.x);
    } else if (type === "MULTI") {
      const src = balls[0];
      if (src && balls.length < 6) {
        [-0.35, 0.35].forEach((offset) => {
          const angle = Math.atan2(src.vy, src.vx) + offset;
          balls.push({
            x: src.x,
            y: src.y,
            r: src.r,
            vx: Math.cos(angle) * src.speed,
            vy: Math.sin(angle) * src.speed,
            speed: src.speed,
            stuck: false,
            trail: []
          });
        });
      }
    } else if (type === "SHIELD") {
      shieldActive = true;
    }
  }

  function update(dt) {
    if (status === "paused" || status === "idle" || status === "gameover") return;

    const paddleSpeed = 560;
    if (keys.left) paddle.x -= paddleSpeed * dt;
    if (keys.right) paddle.x += paddleSpeed * dt;
    paddle.x = Math.max(8, Math.min(LOGICAL_W - paddle.w - 8, paddle.x));

    if (paddle.wideTimer > 0) {
      paddle.wideTimer -= dt;
      if (paddle.wideTimer <= 0) {
        paddle.w = paddle.baseW;
        paddle.x = Math.min(LOGICAL_W - paddle.w - 8, paddle.x);
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Update power-up capsules
    for (let i = capsules.length - 1; i >= 0; i--) {
      const cap = capsules[i];
      cap.y += cap.vy * dt;
      if (
        cap.y + cap.r >= paddle.y &&
        cap.y - cap.r <= paddle.y + paddle.h &&
        cap.x >= paddle.x - 8 &&
        cap.x <= paddle.x + paddle.w + 8
      ) {
        applyCapsule(cap.type);
        capsules.splice(i, 1);
        continue;
      }
      if (cap.y - cap.r > LOGICAL_H) {
        capsules.splice(i, 1);
      }
    }

    // Update balls
    for (let bIdx = balls.length - 1; bIdx >= 0; bIdx--) {
      const b = balls[bIdx];
      if (b.stuck) {
        b.x = paddle.x + paddle.w / 2;
        b.y = paddle.y - b.r - 1;
        continue;
      }

      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 7) b.trail.shift();

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Wall bounce
      if (b.x - b.r < 6) {
        b.x = 6 + b.r;
        b.vx = Math.abs(b.vx);
        playTone(300, 0.04, "sine", 0.04);
      } else if (b.x + b.r > LOGICAL_W - 6) {
        b.x = LOGICAL_W - 6 - b.r;
        b.vx = -Math.abs(b.vx);
        playTone(300, 0.04, "sine", 0.04);
      }

      if (b.y - b.r < 6) {
        b.y = 6 + b.r;
        b.vy = Math.abs(b.vy);
        playTone(320, 0.04, "sine", 0.04);
      }

      // Bottom shield bounce
      if (shieldActive && b.vy > 0 && b.y + b.r >= LOGICAL_H - 8) {
        b.y = LOGICAL_H - 8 - b.r;
        b.vy = -Math.abs(b.vy);
        shieldActive = false;
        playTone(540, 0.12, "triangle", 0.07);
      }

      // Paddle bounce
      if (
        b.vy > 0 &&
        b.y + b.r >= paddle.y &&
        b.y - b.r <= paddle.y + paddle.h &&
        b.x + b.r >= paddle.x &&
        b.x - b.r <= paddle.x + paddle.w
      ) {
        const hitRel = ((b.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2));
        const clamped = Math.max(-0.92, Math.min(0.92, hitRel));
        const bounceAngle = clamped * (Math.PI * 0.38);
        b.vx = Math.sin(bounceAngle) * b.speed;
        b.vy = -Math.cos(bounceAngle) * b.speed;
        b.y = paddle.y - b.r - 0.5;
        playTone(390, 0.06, "triangle", 0.06);
      }

      // Brick collisions
      for (let i = bricks.length - 1; i >= 0; i--) {
        const br = bricks[i];
        const closestX = Math.max(br.x, Math.min(b.x, br.x + br.w));
        const closestY = Math.max(br.y, Math.min(b.y, br.y + br.h));
        const dx = b.x - closestX;
        const dy = b.y - closestY;

        if (dx * dx + dy * dy <= b.r * b.r) {
          const overlapLeft = b.x + b.r - br.x;
          const overlapRight = br.x + br.w - (b.x - b.r);
          const overlapTop = b.y + b.r - br.y;
          const overlapBottom = br.y + br.h - (b.y - b.r);
          const minX = Math.min(overlapLeft, overlapRight);
          const minY = Math.min(overlapTop, overlapBottom);

          if (minX < minY) {
            b.vx = -b.vx;
          } else {
            b.vy = -b.vy;
          }

          br.hp -= 1;
          if (br.hp <= 0) {
            score += 25 * stage;
            spawnBurst(br.x + br.w / 2, br.y + br.h / 2, br.color, 10);
            maybeDropCapsule(br);
            bricks.splice(i, 1);
            playTone(520 + (i % 5) * 45, 0.06, "sine", 0.06);
          } else {
            score += 10;
            playTone(260, 0.05, "square", 0.04);
          }

          if (score > bestScore) {
            bestScore = score;
            writeBest(bestScore);
          }
          updateHud();
          break;
        }
      }

      // Missed ball
      if (b.y - b.r > LOGICAL_H + 10) {
        balls.splice(bIdx, 1);
      }
    }

    if (balls.length === 0) {
      lives -= 1;
      updateHud();
      playTone(160, 0.22, "sawtooth", 0.08);
      if (lives <= 0) {
        status = "gameover";
        overlayTitle.textContent = "Game Over";
        overlaySub.textContent = `Stage ${stage}  •  Score: ${score}  •  Best: ${bestScore}`;
        startBtn.textContent = "Play Again";
        overlay.classList.remove("hidden");
      } else {
        resetBallToPaddle();
      }
    } else if (bricks.length === 0) {
      stage += 1;
      score += 150;
      if (score > bestScore) {
        bestScore = score;
        writeBest(bestScore);
      }
      playTone(740, 0.2, "triangle", 0.09);
      buildStage(stage);
      resetBallToPaddle();
      updateHud();
    }
  }

  function draw() {
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle border frame
    ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, LOGICAL_W - 8, LOGICAL_H - 8);

    // Shield line
    if (shieldActive) {
      ctx.save();
      ctx.strokeStyle = "#34d399";
      ctx.shadowColor = "#34d399";
      ctx.shadowBlur = 12;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(10, LOGICAL_H - 8);
      ctx.lineTo(LOGICAL_W - 10, LOGICAL_H - 8);
      ctx.stroke();
      ctx.restore();
    }

    // Bricks
    bricks.forEach((br) => {
      ctx.fillStyle = br.color;
      ctx.globalAlpha = br.hp === 1 && br.maxHp === 2 ? 0.65 : 1;
      ctx.beginPath();
      ctx.roundRect(br.x, br.y, br.w, br.h, 6);
      ctx.fill();
      ctx.globalAlpha = 1;

      if (br.hp > 1) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(br.x + 1, br.y + 1, br.w - 2, br.h - 2, 5);
        ctx.stroke();
      }
    });

    // Capsules
    capsules.forEach((cap) => {
      const color =
        cap.type === "WIDE" ? "#38bdf8" : cap.type === "MULTI" ? "#fbbf24" : "#34d399";
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(cap.x - 18, cap.y - 10, 36, 20, 10);
      ctx.fill();
      ctx.fillStyle = "#06101d";
      ctx.font = "bold 10px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(cap.type[0], cap.x, cap.y + 0.5);
    });

    // Particles
    particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    });
    ctx.globalAlpha = 1;

    // Paddle
    const grad = ctx.createLinearGradient(paddle.x, paddle.y, paddle.x + paddle.w, paddle.y);
    grad.addColorStop(0, "#38bdf8");
    grad.addColorStop(1, "#818cf8");
    ctx.save();
    ctx.shadowColor = "rgba(56, 189, 248, 0.5)";
    ctx.shadowBlur = 12;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(paddle.x, paddle.y, paddle.w, paddle.h, 7);
    ctx.fill();
    ctx.restore();

    // Balls + trails
    balls.forEach((b) => {
      b.trail.forEach((pt, idx) => {
        ctx.globalAlpha = ((idx + 1) / b.trail.length) * 0.25;
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, b.r * 0.75, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    if (status === "ready") {
      ctx.fillStyle = "rgba(226, 232, 240, 0.75)";
      ctx.font = "600 13px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Click or press Space to launch", LOGICAL_W / 2, LOGICAL_H - 64);
    }
  }

  function loop(now) {
    if (!lastFrameAt) lastFrameAt = now;
    const dt = Math.min(0.028, (now - lastFrameAt) / 1000);
    lastFrameAt = now;

    update(dt);
    draw();
    window.requestAnimationFrame(loop);
  }

  function movePaddleToClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    // Account for object-fit: contain letterboxing
    const scale = Math.min(rect.width / LOGICAL_W, rect.height / LOGICAL_H);
    const drawW = LOGICAL_W * scale;
    const leftOffset = rect.left + (rect.width - drawW) / 2;
    const localX = ((clientX - leftOffset) / drawW) * LOGICAL_W;
    paddle.x = Math.max(8, Math.min(LOGICAL_W - paddle.w - 8, localX - paddle.w / 2));
  }

  canvas.addEventListener("pointermove", (e) => {
    movePaddleToClientX(e.clientX);
  });

  canvas.addEventListener("pointerdown", (e) => {
    movePaddleToClientX(e.clientX);
    if (status === "ready") launchStuckBalls();
  });

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", " "].includes(k)) {
      e.preventDefault();
    }
    if (k === "arrowleft" || k === "a") keys.left = true;
    else if (k === "arrowright" || k === "d") keys.right = true;
    else if (k === " ") {
      if (status === "ready") launchStuckBalls();
      else togglePause();
    } else if (k === "p") {
      togglePause();
    } else if (k === "m") {
      soundEnabled = !soundEnabled;
      soundBtn.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
      soundBtn.setAttribute("aria-pressed", String(soundEnabled));
    }
  });

  window.addEventListener("keyup", (e) => {
    const k = e.key.toLowerCase();
    if (k === "arrowleft" || k === "a") keys.left = false;
    else if (k === "arrowright" || k === "d") keys.right = false;
  });

  startBtn.addEventListener("click", () => {
    if (status === "paused") togglePause();
    else startNewGame();
  });

  pauseBtn.addEventListener("click", togglePause);

  soundBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundBtn.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
    soundBtn.setAttribute("aria-pressed", String(soundEnabled));
  });

  buildStage(stage);
  resetBallToPaddle();
  status = "idle";
  updateHud();
  window.requestAnimationFrame(loop);
})();
