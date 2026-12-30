(function () {
  "use strict";

  const STORE_KEY = "gamepad_goals_v1";

  const DEFS = {
    "snap-jar": [
      { id: "pop_bolt", icon: "🔩", label: "Pop a Star-Bolt shelf" },
      { id: "combo_3", icon: "⚡", label: "Hit a 3× Fizz combo" },
      { id: "daily_play", icon: "📅", label: "Score in Daily Jar" }
    ],
    "oops-express": [
      { id: "checkpoint", icon: "🚩", label: "Hit a Tape-Flag checkpoint" },
      { id: "clean_finish", icon: "🎂", label: "Finish with cake intact" },
      { id: "prank_buster", icon: "⭐", label: "Earn 3★ Prank Buster" }
    ],
    "critter-clues": [
      { id: "first_flip", icon: "🔎", label: "Flip your first proved card" },
      { id: "solve_warmup", icon: "🧩", label: "Solve the 3×3 Warmup" },
      { id: "solve_daily", icon: "🏆", label: "Solve a 4×4 case" }
    ],
    "bento-belt": [
      { id: "bell_stamp", icon: "🔔", label: "Hit a 2× Golden Bell stamp" },
      { id: "hamster_feed", icon: "🐹", label: "Toss a snack to Hamster" },
      { id: "six_boxes", icon: "🍱", label: "Stamp 6 boxes in 1 shift" }
    ],
    "flick-turf": [
      { id: "claim_star", icon: "★", label: "Claim a Gold Star peg" },
      { id: "big_loop", icon: "🎯", label: "Capture +8% in one flick" },
      { id: "win_match", icon: "🏆", label: "Win a match" }
    ],
    "boing-putt": [
      { id: "bank_hit", icon: "🍄", label: "Bounce off a Toadstool" },
      { id: "resling", icon: "💧", label: "Trigger a mid-air Re-Sling" },
      { id: "three_star", icon: "⭐", label: "Earn 3★ on any hole" }
    ],
    "pebble-isle": [
      { id: "match_3", icon: "🌼", label: "Match 3+ seams on 1 tile" },
      { id: "quest_clear", icon: "🌲", label: "Clear a ≥N Quest Bubble" },
      { id: "perfect_tile", icon: "🌀", label: "Bloom a Perfect Windmill" }
    ],
    "beatbox-barn": [
      { id: "play_all_4", icon: "🎤", label: "Play all 4 choir critters" },
      { id: "studio_play", icon: "🎹", label: "Play a Jam Studio loop" },
      { id: "share_beat", icon: "🔗", label: "Copy a #beat= share link" }
    ],
    "sprout-lab": [
      { id: "secret_1", icon: "✨", label: "Discover a secret recipe" },
      { id: "sticker_3", icon: "🏷", label: "Collect 3 stickers" },
      { id: "visitor_1", icon: "🐸", label: "Fill 1 visitor order" }
    ],
    "song-tide": [
      { id: "flip_mood", icon: "☾", label: "Flip Sunny ↔ Spooky mood" },
      { id: "finish_song", icon: "♪", label: "Finish any song" },
      { id: "studio_share", icon: "🔗", label: "Copy a #song= share link" }
    ],
    "bloop-blitz": [
      { id: "clear_3", icon: "⚡", label: "Clear 3 gags in 1 run" },
      { id: "boss_win", icon: "☂", label: "Win a Boss Heart-Back" },
      { id: "daily_run", icon: "📅", label: "Finish a Daily 6-Gag sprint" }
    ],
    "tiara-bandit": [
      { id: "box_hide", icon: "📦", label: "Hide in the Cardboard Box" },
      { id: "grab_coin", icon: "🍪", label: "Collect a Cookie Coin" },
      { id: "ghost_room", icon: "🙈", label: "Clear a room with 0 alerts" }
    ],
    "owlbeam": [
      { id: "catch_5", icon: "✉", label: "Catch 5 matching lanterns" },
      { id: "weathervane_streak", icon: "🧭", label: "Pass a Weathervane flip with 3× streak" },
      { id: "reach_nest", icon: "☾", label: "Land at the Starlight Nest" }
    ]
  };

  function readAll() {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (_err) {
      return {};
    }
  }

  function writeAll(data) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function getDefs(gameId) {
    return DEFS[gameId] || [];
  }

  function getDone(gameId) {
    const all = readAll();
    const list = all[gameId];
    return Array.isArray(list) ? list.filter((x) => typeof x === "string") : [];
  }

  function getProgress(gameId) {
    const defs = getDefs(gameId);
    if (!defs.length) return { done: 0, total: 0, completedIds: [] };
    const doneSet = new Set(getDone(gameId));
    const completedIds = defs.filter((d) => doneSet.has(d.id)).map((d) => d.id);
    return { done: completedIds.length, total: defs.length, completedIds };
  }

  function getTotalProgress() {
    let done = 0, total = 0;
    Object.keys(DEFS).forEach((gid) => {
      const p = getProgress(gid);
      done += p.done;
      total += p.total;
    });
    return { done, total };
  }

  let mountedGameId = null;
  let chipEl = null;
  let drawerEl = null;
  let toastEl = null;
  let toastTimer = null;

  function renderWidget() {
    if (!mountedGameId || !chipEl || !drawerEl) return;
    const defs = getDefs(mountedGameId);
    const prog = getProgress(mountedGameId);
    const complete = prog.total > 0 && prog.done >= prog.total;
    chipEl.textContent = complete ? `🏆 ${prog.done}/${prog.total}` : `🎯 ${prog.done}/${prog.total}`;
    chipEl.classList.toggle("gpg-all-done", complete);
    chipEl.setAttribute("aria-label", `Objectives ${prog.done} of ${prog.total}`);

    const list = drawerEl.querySelector(".gpg-list");
    if (!list) return;
    list.innerHTML = "";
    const doneSet = new Set(prog.completedIds);
    defs.forEach((d) => {
      const row = document.createElement("div");
      const isDone = doneSet.has(d.id);
      row.className = "gpg-row" + (isDone ? " gpg-done" : "");
      const mark = document.createElement("span");
      mark.className = "gpg-check";
      mark.textContent = isDone ? "✓" : "○";
      const icon = document.createElement("span");
      icon.className = "gpg-icon";
      icon.textContent = d.icon;
      const text = document.createElement("span");
      text.className = "gpg-text";
      text.textContent = d.label;
      row.append(mark, icon, text);
      list.appendChild(row);
    });
  }

  function showToast(goalDef) {
    if (!toastEl) return;
    toastEl.textContent = `🎯 Goal Complete: ${goalDef.icon} ${goalDef.label}`;
    toastEl.classList.add("gpg-show");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      if (toastEl) toastEl.classList.remove("gpg-show");
    }, 2900);
  }

  function unlock(gameId, goalId) {
    const defs = getDefs(gameId);
    const def = defs.find((d) => d.id === goalId);
    if (!def) return false;
    const all = readAll();
    const cur = Array.isArray(all[gameId]) ? all[gameId].slice() : [];
    if (cur.includes(goalId)) return false;
    cur.push(goalId);
    all[gameId] = cur;
    writeAll(all);
    if (mountedGameId === gameId) {
      renderWidget();
      showToast(def);
    }
    return true;
  }

  function injectStyles() {
    if (typeof document === "undefined" || document.getElementById("gpg-styles")) return;
    const style = document.createElement("style");
    style.id = "gpg-styles";
    style.textContent =
      ".gpg-chip{position:fixed;top:48px;right:10px;z-index:40;min-height:30px;padding:4px 10px;" +
      "border-radius:999px;border:2px solid rgba(58,37,19,.35);background:rgba(255,253,248,.92);" +
      "color:#292524;font:900 12px/1 ui-monospace,SFMono-Regular,Menlo,monospace;cursor:pointer;" +
      "box-shadow:0 4px 12px rgba(0,0,0,.16);backdrop-filter:blur(4px);transition:transform .14s ease}" +
      ".gpg-chip:hover{transform:scale(1.05)}" +
      ".gpg-chip.gpg-all-done{background:linear-gradient(135deg,#fef08a,#f59e0b);border-color:#92400e;color:#451a03}" +
      ".gpg-drawer{position:fixed;top:84px;right:10px;z-index:41;width:min(264px,calc(100vw - 20px));" +
      "padding:12px 13px;border-radius:16px;border:2.5px solid #6e4522;background:#fffdf8;color:#292524;" +
      "box-shadow:0 16px 38px rgba(0,0,0,.28);font-family:system-ui,-apple-system,sans-serif}" +
      ".gpg-drawer.gpg-hidden{display:none}" +
      ".gpg-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font:900 12px/1 ui-monospace,monospace;letter-spacing:.05em;color:#78350f}" +
      ".gpg-close{border:none;background:rgba(120,53,15,.12);color:#451a03;width:24px;height:24px;border-radius:50%;font-size:15px;cursor:pointer;line-height:1}" +
      ".gpg-list{display:flex;flex-direction:column;gap:6px}" +
      ".gpg-row{display:flex;align-items:center;gap:7px;padding:6px 8px;border-radius:10px;background:#f5f0e6;font:700 12px/1.25 system-ui,sans-serif;color:#57534e}" +
      ".gpg-row.gpg-done{background:#dcfce7;color:#14532d;border:1px solid #86efac}" +
      ".gpg-check{font-weight:900;width:14px;text-align:center}" +
      ".gpg-toast{position:fixed;bottom:14px;left:50%;transform:translate(-50%,16px);opacity:0;pointer-events:none;" +
      "z-index:45;padding:9px 16px;border-radius:999px;background:#14532d;border:2px solid #86efac;color:#ecfdf5;" +
      "font:800 13px/1.2 system-ui,sans-serif;box-shadow:0 10px 26px rgba(0,0,0,.28);transition:opacity .22s ease,transform .22s ease;white-space:nowrap;max-width:calc(100vw - 24px);overflow:hidden;text-overflow:ellipsis}" +
      ".gpg-toast.gpg-show{opacity:1;transform:translate(-50%,0)}";
    document.head.appendChild(style);
  }

  function mount(gameId) {
    if (typeof document === "undefined" || !document.body || !DEFS[gameId]) return;
    mountedGameId = gameId;
    injectStyles();
    if (chipEl) { renderWidget(); return; }

    chipEl = document.createElement("button");
    chipEl.type = "button";
    chipEl.className = "gpg-chip";
    chipEl.title = "Game Objectives";

    drawerEl = document.createElement("div");
    drawerEl.className = "gpg-drawer gpg-hidden";
    drawerEl.setAttribute("role", "dialog");
    drawerEl.setAttribute("aria-label", "Game Objectives");
    drawerEl.innerHTML =
      '<div class="gpg-head"><span>OBJECTIVES</span><button type="button" class="gpg-close" aria-label="Close">&times;</button></div>' +
      '<div class="gpg-list"></div>';

    toastEl = document.createElement("div");
    toastEl.className = "gpg-toast";
    toastEl.setAttribute("aria-live", "polite");

    chipEl.addEventListener("click", () => drawerEl.classList.toggle("gpg-hidden"));
    drawerEl.querySelector(".gpg-close").addEventListener("click", () => drawerEl.classList.add("gpg-hidden"));

    document.body.append(chipEl, drawerEl, toastEl);
    renderWidget();
  }

  window.GamePadGoals = { DEFS, getDefs, getDone, getProgress, getTotalProgress, unlock, mount };
})();
