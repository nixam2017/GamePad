(function () {
  "use strict";

  const BEST_KEY = "gamepad_template_best_v1";
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const actionBtn = document.getElementById("action-btn");

  let score = 0;
  let best = 0;

  try {
    best = Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch (_err) {
    best = 0;
  }

  function render() {
    scoreEl.textContent = String(score);
    bestEl.textContent = String(best);
  }

  function increment() {
    score += 1;
    if (score > best) {
      best = score;
      try {
        window.localStorage.setItem(BEST_KEY, String(best));
      } catch (_err) {
        // Ignore storage errors
      }
    }
    render();
  }

  actionBtn.addEventListener("click", increment);
  window.addEventListener("keydown", (e) => {
    if (e.key === " ") {
      e.preventDefault();
      increment();
    }
  });

  render();
})();
