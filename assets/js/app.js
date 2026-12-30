(function () {
  "use strict";

  const STORAGE_KEYS = {
    favorites: "gamepad_portal_favorites_v1",
    history: "gamepad_portal_history_v1"
  };

  const MAX_RECENT_ITEMS = 8;

  const state = {
    portalTitle: "GamePad",
    portalTagline: "",
    games: [],
    filteredGames: [],
    collection: "all", // "all" | "favorites"
    category: "All",
    players: "all", // "all" | "1p" | "2p"
    search: "",
    sort: "featured",
    activeGameId: null,
    favorites: new Set(),
    history: {}, // { [gameId]: { plays: number, lastPlayed: number } }
    gpFocusedIndex: -1,
    gamepadRaf: null,
    lastGamepadNavAt: 0
  };

  const dom = {
    portalTitle: document.getElementById("portal-title"),
    footerTagline: document.getElementById("footer-tagline"),
    brandHome: document.getElementById("brand-home"),
    searchInput: document.getElementById("search-input"),
    clearSearch: document.getElementById("clear-search"),
    randomGameBtn: document.getElementById("random-game-btn"),
    openGuideBtn: document.getElementById("open-guide-btn"),

    browseView: document.getElementById("browse-view"),
    featuredBanner: document.getElementById("featured-banner"),
    recentSection: document.getElementById("recent-section"),
    recentStrip: document.getElementById("recent-strip"),
    clearRecentBtn: document.getElementById("clear-recent-btn"),
    tabButtons: Array.from(document.querySelectorAll(".tab-btn")),
    favCount: document.getElementById("fav-count"),
    categoryPills: document.getElementById("category-pills"),
    resultsCount: document.getElementById("results-count"),
    playersSelect: document.getElementById("players-select"),
    sortSelect: document.getElementById("sort-select"),
    errorState: document.getElementById("error-state"),
    emptyState: document.getElementById("empty-state"),
    emptyTitle: document.getElementById("empty-title"),
    emptySubtitle: document.getElementById("empty-subtitle"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    gamesGrid: document.getElementById("games-grid"),
    originalsHead: document.getElementById("originals-head"),
    originalsCount: document.getElementById("originals-count"),
    classicShelf: document.getElementById("classic-shelf"),
    classicSummary: document.getElementById("classic-summary"),
    classicGrid: document.getElementById("classic-grid"),

    playerView: document.getElementById("player-view"),
    backBtn: document.getElementById("back-btn"),
    playerTitle: document.getElementById("player-title"),
    playerCategory: document.getElementById("player-category"),
    playerPlayers: document.getElementById("player-players"),
    playerFavBtn: document.getElementById("player-fav-btn"),
    toggleControlsBtn: document.getElementById("toggle-controls-btn"),
    restartBtn: document.getElementById("restart-btn"),
    fullscreenBtn: document.getElementById("fullscreen-btn"),
    standaloneLink: document.getElementById("standalone-link"),
    controlsDrawer: document.getElementById("controls-drawer"),
    playerDescription: document.getElementById("player-description"),
    playerTags: document.getElementById("player-tags"),
    playerControls: document.getElementById("player-controls"),
    playerGoals: document.getElementById("player-goals"),
    stageContainer: document.getElementById("stage-container"),
    frameWrapper: document.getElementById("frame-wrapper"),
    frameLoader: document.getElementById("frame-loader"),
    gameFrame: document.getElementById("game-frame"),

    gamepadStatus: document.getElementById("gamepad-status"),
    gamepadStatusText: document.getElementById("gamepad-status-text"),

    addGameDialog: document.getElementById("add-game-dialog"),
    closeGuideBtn: document.getElementById("close-guide-btn"),
    copySnippetBtn: document.getElementById("copy-snippet-btn"),
    sampleJsonSnippet: document.getElementById("sample-json-snippet")
  };

  function safeReadStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function safeWriteStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_err) {
      // Ignore storage quota / privacy mode errors
    }
  }

  function loadPersistence() {
    const savedFavs = safeReadStorage(STORAGE_KEYS.favorites, []);
    if (Array.isArray(savedFavs)) {
      state.favorites = new Set(savedFavs.filter((id) => typeof id === "string"));
    }
    const savedHistory = safeReadStorage(STORAGE_KEYS.history, {});
    if (savedHistory && typeof savedHistory === "object" && !Array.isArray(savedHistory)) {
      state.history = savedHistory;
    }
  }

  function saveFavorites() {
    safeWriteStorage(STORAGE_KEYS.favorites, Array.from(state.favorites));
  }

  function saveHistory() {
    safeWriteStorage(STORAGE_KEYS.history, state.history);
  }

  function sanitizeAssetUrl(rawUrl, fallback) {
    if (typeof rawUrl !== "string") {
      return fallback || "";
    }
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      return fallback || "";
    }
    if (trimmed.startsWith("./") || trimmed.startsWith("games/") || trimmed.startsWith("assets/")) {
      if (trimmed.includes("..")) {
        return fallback || "";
      }
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed, window.location.href);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.href;
      }
    } catch (_err) {
      return fallback || "";
    }
    return fallback || "";
  }

  function createFallbackThumbnailDataUri(title) {
    const safeTitle = String(title || "Game").replace(/[<>&"']/g, "").slice(0, 28);
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#111827"/><stop offset="100%" stop-color="#1e1b4b"/>' +
      "</linearGradient></defs>" +
      '<rect width="640" height="400" fill="url(#g)"/>' +
      '<circle cx="520" cy="80" r="90" fill="#38bdf8" fill-opacity="0.14"/>' +
      '<circle cx="130" cy="310" r="110" fill="#818cf8" fill-opacity="0.14"/>' +
      '<text x="50%" y="52%" text-anchor="middle" fill="#e2e8f0" font-family="system-ui,sans-serif" font-size="32" font-weight="700">' +
      safeTitle +
      "</text></svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function getPlayCount(gameId) {
    const rec = state.history[gameId];
    return rec && typeof rec.plays === "number" ? rec.plays : 0;
  }

  function recordPlay(gameId) {
    const prev = state.history[gameId] || { plays: 0, lastPlayed: 0 };
    state.history[gameId] = {
      plays: (prev.plays || 0) + 1,
      lastPlayed: Date.now()
    };
    saveHistory();
  }

  function toggleFavorite(gameId) {
    if (state.favorites.has(gameId)) {
      state.favorites.delete(gameId);
    } else {
      state.favorites.add(gameId);
    }
    saveFavorites();
    updateFavoriteIndicators();
    if (state.collection === "favorites") {
      applyFiltersAndRender();
    }
  }

  function updateFavoriteIndicators() {
    dom.favCount.textContent = String(state.favorites.size);

    const cards = dom.browseView
      ? dom.browseView.querySelectorAll(".game-card")
      : dom.gamesGrid.querySelectorAll(".game-card");
    cards.forEach((card) => {
      const id = card.dataset.gameId;
      const btn = card.querySelector(".fav-card-btn");
      if (!btn || !id) return;
      const isFav = state.favorites.has(id);
      btn.classList.toggle("is-fav", isFav);
      btn.setAttribute("aria-pressed", String(isFav));
      btn.title = isFav ? "Remove from favorites" : "Add to favorites";
    });

    if (state.activeGameId) {
      const isFav = state.favorites.has(state.activeGameId);
      dom.playerFavBtn.classList.toggle("is-fav", isFav);
      dom.playerFavBtn.setAttribute("aria-pressed", String(isFav));
    }
  }

  function buildCategories() {
    const counts = new Map();
    counts.set("All", state.games.length);

    state.games.forEach((game) => {
      const cat = game.category || "Other";
      counts.set(cat, (counts.get(cat) || 0) + 1);
    });

    dom.categoryPills.innerHTML = "";
    counts.forEach((count, category) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-pill" + (state.category === category ? " active" : "");
      btn.textContent = `${category} (${count})`;
      btn.addEventListener("click", () => {
        state.category = category;
        buildCategories();
        applyFiltersAndRender();
      });
      dom.categoryPills.appendChild(btn);
    });
  }

  function renderFeaturedBanner() {
    const showFeatured =
      state.games.length > 0 &&
      !state.search.trim() &&
      state.collection === "all" &&
      state.category === "All" &&
      state.players === "all";

    if (!showFeatured) {
      dom.featuredBanner.classList.add("hidden");
      return;
    }

    const featured = state.games.find((g) => g.featured) || state.games[0];
    if (!featured) {
      dom.featuredBanner.classList.add("hidden");
      return;
    }

    dom.featuredBanner.innerHTML = "";

    const infoCol = document.createElement("div");

    const eyebrow = document.createElement("div");
    eyebrow.className = "featured-eyebrow";
    eyebrow.textContent = "Featured Spotlight";

    const title = document.createElement("h1");
    title.className = "featured-title";
    title.textContent = featured.title;

    const desc = document.createElement("p");
    desc.className = "featured-desc";
    desc.textContent = featured.description || featured.tagline || "";

    const actions = document.createElement("div");
    actions.className = "featured-actions";

    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "btn btn-primary";
    playBtn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>' +
      "<span>Play Now</span>";
    playBtn.addEventListener("click", () => openGame(featured.id));

    const catBadge = document.createElement("span");
    catBadge.className = "badge badge-accent";
    catBadge.textContent = featured.category || "Arcade";

    const playersBadge = document.createElement("span");
    playersBadge.className = "badge";
    playersBadge.textContent = featured.players || "1 Player";

    actions.append(playBtn, catBadge, playersBadge);

    const statsStrip = document.createElement("div");
    statsStrip.className = "featured-stats";
    const originalCount = state.games.filter((g) => g.tier !== "classic").length;
    const coopCount = state.games.filter((g) => String(g.players || "").includes("2")).length;
    const dailyCount = state.games.filter((g) => Array.isArray(g.tags) && g.tags.includes("daily")).length;
    const goalTotals = window.GamePadGoals ? window.GamePadGoals.getTotalProgress() : { done: 0, total: 0 };
    const statsItems = [
      [originalCount, "Originals"],
      [coopCount, "2P Ready"],
      [dailyCount, "Daily Seeds"]
    ];
    if (goalTotals.total > 0) statsItems.push([`${goalTotals.done}/${goalTotals.total}`, "Goals"]);
    statsItems.forEach(([val, label]) => {
      const chip = document.createElement("span");
      chip.className = "hero-stat";
      chip.innerHTML = `<strong>${val}</strong><span>${label}</span>`;
      statsStrip.appendChild(chip);
    });

    infoCol.append(eyebrow, title, desc, actions, statsStrip);

    const artWrap = document.createElement("div");
    artWrap.className = "featured-art";
    artWrap.setAttribute("role", "button");
    artWrap.setAttribute("tabindex", "0");
    artWrap.setAttribute("aria-label", `Launch ${featured.title}`);

    const img = document.createElement("img");
    img.src = sanitizeAssetUrl(featured.thumbnail, createFallbackThumbnailDataUri(featured.title));
    img.alt = `${featured.title} cover artwork`;
    img.addEventListener("error", () => {
      img.src = createFallbackThumbnailDataUri(featured.title);
    });

    artWrap.appendChild(img);
    artWrap.addEventListener("click", () => openGame(featured.id));
    artWrap.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openGame(featured.id);
      }
    });

    dom.featuredBanner.append(infoCol, artWrap);
    dom.featuredBanner.classList.remove("hidden");
  }

  function renderRecentStrip() {
    const entries = Object.entries(state.history)
      .filter(([id, rec]) => rec && rec.lastPlayed && state.games.some((g) => g.id === id))
      .sort((a, b) => b[1].lastPlayed - a[1].lastPlayed)
      .slice(0, MAX_RECENT_ITEMS);

    if (entries.length === 0 || state.collection === "favorites" || state.search.trim()) {
      dom.recentSection.classList.add("hidden");
      return;
    }

    dom.recentStrip.innerHTML = "";
    entries.forEach(([id, rec]) => {
      const game = state.games.find((g) => g.id === id);
      if (!game) return;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "recent-item";
      btn.addEventListener("click", () => openGame(game.id));

      const img = document.createElement("img");
      img.className = "recent-thumb";
      img.src = sanitizeAssetUrl(game.thumbnail, createFallbackThumbnailDataUri(game.title));
      img.alt = "";
      img.addEventListener("error", () => {
        img.src = createFallbackThumbnailDataUri(game.title);
      });

      const info = document.createElement("div");
      info.className = "recent-info";

      const title = document.createElement("span");
      title.className = "recent-title";
      title.textContent = game.title;

      const sub = document.createElement("span");
      sub.className = "recent-sub";
      const plays = rec.plays || 1;
      sub.textContent = `${game.category || "Game"} • ${plays} ${plays === 1 ? "play" : "plays"}`;

      info.append(title, sub);
      btn.append(img, info);
      dom.recentStrip.appendChild(btn);
    });

    dom.recentSection.classList.remove("hidden");
  }

  function getFilteredAndSortedGames() {
    const query = state.search.trim().toLowerCase();

    const filtered = state.games.filter((game) => {
      if (state.collection === "favorites" && !state.favorites.has(game.id)) {
        return false;
      }
      if (state.category !== "All" && (game.category || "Other") !== state.category) {
        return false;
      }
      if (state.players !== "all") {
        const pText = String(game.players || "1 Player").toLowerCase();
        const supportsTwo = pText.includes("2") || pText.includes("multi");
        if (state.players === "2p" && !supportsTwo) {
          return false;
        }
        if (state.players === "1p" && supportsTwo && !pText.includes("1")) {
          return false;
        }
      }
      if (query) {
        const haystack = [
          game.title,
          game.tagline,
          game.description,
          game.category,
          ...(Array.isArray(game.tags) ? game.tags : [])
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });

    const sorted = filtered.slice();
    sorted.sort((a, b) => {
      if (state.sort === "title") {
        return a.title.localeCompare(b.title);
      }
      if (state.sort === "newest") {
        return String(b.addedAt || "").localeCompare(String(a.addedAt || ""));
      }
      if (state.sort === "most-played") {
        const diff = getPlayCount(b.id) - getPlayCount(a.id);
        return diff !== 0 ? diff : a.title.localeCompare(b.title);
      }
      // "featured" default
      const featDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      return featDiff !== 0 ? featDiff : a.title.localeCompare(b.title);
    });

    return sorted;
  }

  function createGameCard(game, index) {
    const card = document.createElement("article");
    card.className = "game-card";
    card.dataset.gameId = game.id;
    card.dataset.cat = String(game.category || "arcade").toLowerCase();
    card.dataset.index = String(index);
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Play ${game.title}`);

    const media = document.createElement("div");
    media.className = "card-media";

    const img = document.createElement("img");
    img.loading = "lazy";
    img.src = sanitizeAssetUrl(game.thumbnail, createFallbackThumbnailDataUri(game.title));
    img.alt = `${game.title} thumbnail`;
    img.addEventListener("error", () => {
      img.src = createFallbackThumbnailDataUri(game.title);
    });

    const overlay = document.createElement("div");
    overlay.className = "card-play-overlay";
    overlay.innerHTML =
      '<span class="play-pill">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>' +
      "Play" +
      "</span>";

    const topBadges = document.createElement("div");
    topBadges.className = "card-top-badges";

    const badgeGroup = document.createElement("div");
    badgeGroup.className = "card-badge-group";

    const catBadge = document.createElement("span");
    catBadge.className = "badge card-cat-badge";
    catBadge.textContent = game.category || "Arcade";
    badgeGroup.appendChild(catBadge);

    if (String(game.players || "").includes("2")) {
      const pBadge = document.createElement("span");
      pBadge.className = "badge badge-coop";
      pBadge.textContent = "2P";
      badgeGroup.appendChild(pBadge);
    }
    if (Array.isArray(game.tags) && game.tags.includes("daily")) {
      const dBadge = document.createElement("span");
      dBadge.className = "badge badge-daily";
      dBadge.textContent = "DAILY";
      badgeGroup.appendChild(dBadge);
    } else if (game.addedAt && String(game.addedAt) >= "2026-12-30") {
      const nBadge = document.createElement("span");
      nBadge.className = "badge badge-new";
      nBadge.textContent = "NEW";
      badgeGroup.appendChild(nBadge);
    }
    if (window.GamePadGoals) {
      const gProg = window.GamePadGoals.getProgress(game.id);
      if (gProg.total > 0) {
        const gBadge = document.createElement("span");
        const allDone = gProg.done >= gProg.total;
        gBadge.className = "badge badge-goal" + (allDone ? " is-done" : "");
        gBadge.textContent = allDone ? `🏆 ${gProg.done}/${gProg.total}` : `🎯 ${gProg.done}/${gProg.total}`;
        badgeGroup.appendChild(gBadge);
      }
    }

    const isFav = state.favorites.has(game.id);
    const favBtn = document.createElement("button");
    favBtn.type = "button";
    favBtn.className = "fav-card-btn" + (isFav ? " is-fav" : "");
    favBtn.setAttribute("aria-label", `Favorite ${game.title}`);
    favBtn.setAttribute("aria-pressed", String(isFav));
    favBtn.title = isFav ? "Remove from favorites" : "Add to favorites";
    favBtn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
      '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>";
    favBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorite(game.id);
    });

    topBadges.append(favBtn);
    topBadges.style.justifyContent = "flex-end";
    media.append(img, overlay, topBadges);

    const body = document.createElement("div");
    body.className = "card-body";

    const titleRow = document.createElement("div");
    titleRow.className = "card-title-row";

    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = game.title;
    titleRow.appendChild(title);

    const plays = getPlayCount(game.id);
    if (plays > 0) {
      const playsEl = document.createElement("span");
      playsEl.className = "card-plays";
      playsEl.textContent = `${plays}×`;
      playsEl.title = `Played ${plays} ${plays === 1 ? "time" : "times"}`;
      titleRow.appendChild(playsEl);
    }

    const tagline = document.createElement("p");
    tagline.className = "card-tagline";
    tagline.textContent = game.tagline || "";

    const tagRow = document.createElement("div");
    tagRow.className = "tag-row";
    const tags = Array.isArray(game.tags) ? game.tags.slice(0, 3) : [];
    tags.forEach((tag) => {
      const chip = document.createElement("span");
      chip.className = "tag-chip";
      chip.textContent = `#${tag}`;
      tagRow.appendChild(chip);
    });

    body.append(badgeGroup, titleRow, tagline, tagRow);
    card.append(media, body);

    card.addEventListener("click", () => openGame(game.id));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openGame(game.id);
      }
    });

    return card;
  }

  function sanitizeHash(rawHash) {
    if (typeof rawHash !== "string") return "";
    const trimmed = rawHash.trim();
    if (!trimmed || !trimmed.startsWith("#")) return "";
    return /^#[a-zA-Z0-9_.,=+/-]{1,20000}$/.test(trimmed) ? trimmed : "";
  }

  function applyFiltersAndRender() {
    renderFeaturedBanner();
    renderRecentStrip();

    state.filteredGames = getFilteredAndSortedGames();
    state.gpFocusedIndex = -1;
    dom.gamesGrid.innerHTML = "";
    if (dom.classicGrid) dom.classicGrid.innerHTML = "";

    const total = state.filteredGames.length;
    dom.resultsCount.textContent = `${total} ${total === 1 ? "game" : "games"}`;

    if (total === 0) {
      if (dom.originalsHead) dom.originalsHead.classList.add("hidden");
    if (dom.classicShelf) dom.classicShelf.classList.add("hidden");
      if (state.collection === "favorites" && state.favorites.size === 0 && !state.search.trim()) {
        dom.emptyTitle.textContent = "No favorites saved yet";
        dom.emptySubtitle.textContent = "Click the heart icon on any game card to pin it here.";
      } else {
        dom.emptyTitle.textContent = "No matching games found";
        dom.emptySubtitle.textContent = "Try clearing your search or choosing another category.";
      }
      dom.emptyState.classList.remove("hidden");
      return;
    }

    dom.emptyState.classList.add("hidden");

    const useSplitShelf =
      dom.classicShelf &&
      dom.classicGrid &&
      !state.search.trim() &&
      state.collection === "all" &&
      state.category === "All" &&
      state.players === "all";

    if (useSplitShelf) {
      const originals = state.filteredGames.filter((g) => g.tier !== "classic");
      const classics = state.filteredGames.filter((g) => g.tier === "classic");

      const origFrag = document.createDocumentFragment();
      originals.forEach((game, idx) => origFrag.appendChild(createGameCard(game, idx)));
      dom.gamesGrid.appendChild(origFrag);
      if (dom.originalsHead) {
        dom.originalsHead.classList.remove("hidden");
        if (dom.originalsCount) dom.originalsCount.textContent = String(originals.length);
      }

      if (classics.length > 0) {
        const clsFrag = document.createDocumentFragment();
        classics.forEach((game, idx) => clsFrag.appendChild(createGameCard(game, originals.length + idx)));
        dom.classicGrid.appendChild(clsFrag);
        if (dom.classicSummary) {
          dom.classicSummary.textContent = `Classic Starters (${classics.length})`;
        }
        dom.classicShelf.classList.remove("hidden");
      } else {
        dom.classicShelf.classList.add("hidden");
      }
      return;
    }

    if (dom.originalsHead) dom.originalsHead.classList.add("hidden");
    if (dom.classicShelf) dom.classicShelf.classList.add("hidden");
    const frag = document.createDocumentFragment();
    state.filteredGames.forEach((game, idx) => {
      frag.appendChild(createGameCard(game, idx));
    });
    dom.gamesGrid.appendChild(frag);
  }

  function setAspectRatioClass(ratio) {
    dom.frameWrapper.classList.remove(
      "ratio-16-10",
      "ratio-16-9",
      "ratio-4-3",
      "ratio-1-1",
      "ratio-responsive"
    );
    const map = {
      "16:10": "ratio-16-10",
      "16:9": "ratio-16-9",
      "4:3": "ratio-4-3",
      "1:1": "ratio-1-1",
      "responsive": "ratio-responsive"
    };
    dom.frameWrapper.classList.add(map[ratio] || "ratio-16-10");
  }

  function focusGameFrame() {
    window.setTimeout(() => {
      try {
        dom.gameFrame.focus();
        if (dom.gameFrame.contentWindow) {
          dom.gameFrame.contentWindow.focus();
        }
      } catch (_err) {
        // Ignore cross-origin focus limitations
      }
    }, 60);
  }

  function openGame(gameId, options = {}) {
    const game = state.games.find((g) => g.id === gameId);
    if (!game) {
      closePlayer({ updateHistory: false });
      return;
    }

    const entryUrl = sanitizeAssetUrl(game.entry, "");
    if (!entryUrl) {
      return;
    }

    state.activeGameId = game.id;
    if (!options.skipRecordPlay) {
      recordPlay(game.id);
    }

    dom.playerTitle.textContent = game.title;
    dom.playerCategory.textContent = game.category || "Arcade";
    dom.playerPlayers.textContent = game.players || "1 Player";
    dom.playerDescription.textContent = game.description || game.tagline || "";

    dom.playerTags.innerHTML = "";
    if (Array.isArray(game.tags)) {
      game.tags.forEach((tag) => {
        const chip = document.createElement("span");
        chip.className = "tag-chip";
        chip.textContent = `#${tag}`;
        dom.playerTags.appendChild(chip);
      });
    }

    dom.playerControls.innerHTML = "";
    const controls = Array.isArray(game.controls) && game.controls.length
      ? game.controls
      : ["Use keyboard, mouse, or touch controls inside the game frame."];
    controls.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      dom.playerControls.appendChild(li);
    });

    if (dom.playerGoals) {
      dom.playerGoals.innerHTML = "";
      if (window.GamePadGoals) {
        const gDefs = window.GamePadGoals.getDefs(game.id);
        const gDone = new Set(window.GamePadGoals.getDone(game.id));
        if (gDefs.length > 0) {
          gDefs.forEach((d) => {
            const li = document.createElement("li");
            const done = gDone.has(d.id);
            if (done) li.className = "is-done";
            li.textContent = `${done ? "✓" : "○"} ${d.icon} ${d.label}`;
            dom.playerGoals.appendChild(li);
          });
        } else {
          const li = document.createElement("li");
          li.textContent = "Classic starter — play for high score!";
          dom.playerGoals.appendChild(li);
        }
      }
    }

    dom.controlsDrawer.classList.add("hidden");
    dom.toggleControlsBtn.setAttribute("aria-expanded", "false");

    const safeHash = sanitizeHash(options.hash || "");
    const fullEntryUrl = entryUrl + safeHash;

    dom.standaloneLink.href = fullEntryUrl;
    setAspectRatioClass(game.aspectRatio);
    updateFavoriteIndicators();

    dom.browseView.classList.add("hidden");
    dom.playerView.classList.remove("hidden");

    dom.frameLoader.classList.remove("hidden");
    dom.gameFrame.src = fullEntryUrl;
    dom.gameFrame.title = `${game.title} — Game Viewport`;

    document.title = `${game.title} — ${state.portalTitle}`;

    if (options.pushUrl !== false) {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("game", game.id);
      nextUrl.hash = safeHash;
      window.history.pushState({ game: game.id }, "", nextUrl);
    }

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function closePlayer(options = {}) {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    dom.stageContainer.classList.remove("is-theater");

    state.activeGameId = null;
    dom.gameFrame.src = "about:blank";
    dom.playerView.classList.add("hidden");
    dom.browseView.classList.remove("hidden");
    document.title = `${state.portalTitle} — Static HTML5 Arcade`;

    if (options.updateHistory !== false) {
      const nextUrl = new URL(window.location.href);
      if (nextUrl.searchParams.has("game") || nextUrl.hash) {
        nextUrl.searchParams.delete("game");
        nextUrl.hash = "";
        window.history.pushState({}, "", nextUrl);
      }
    }

    applyFiltersAndRender();
  }

  function restartActiveGame() {
    if (!state.activeGameId) return;
    const game = state.games.find((g) => g.id === state.activeGameId);
    if (!game) return;
    const entryUrl = sanitizeAssetUrl(game.entry, "");
    if (!entryUrl) return;

    dom.frameLoader.classList.remove("hidden");
    dom.gameFrame.src = "about:blank";
    const fullEntryUrl = entryUrl + sanitizeHash(window.location.hash);
    window.setTimeout(() => {
      dom.gameFrame.src = fullEntryUrl;
    }, 30);
  }

  function toggleFullscreen() {
    const stage = dom.stageContainer;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      return;
    }
    if (stage.requestFullscreen) {
      stage.requestFullscreen().catch(() => {
        stage.classList.toggle("is-theater");
      });
    } else {
      stage.classList.toggle("is-theater");
    }
    focusGameFrame();
  }

  function showLoadError(message, isFileProtocol) {
    dom.errorState.innerHTML = "";
    const heading = document.createElement("h3");
    heading.textContent = isFileProtocol
      ? "Local Web Server Required"
      : "Could Not Load Game Catalog";

    const body = document.createElement("p");
    if (isFileProtocol) {
      body.innerHTML =
        "Browsers block <code>fetch('./data/games.json')</code> on <code>file://</code> URLs. Start a local static server from the repository root with <code>python3 -m http.server 8080</code> and open <code>http://localhost:8080</code>, or deploy to GitHub Pages.";
    } else {
      body.textContent = message;
    }

    dom.errorState.append(heading, body);
    dom.errorState.classList.remove("hidden");
  }

  async function initCatalog() {
    try {
      const response = await fetch("./data/games.json", { cache: "no-cache" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} while loading data/games.json`);
      }
      const catalog = await response.json();

      if (catalog.portal) {
        if (catalog.portal.title) {
          state.portalTitle = catalog.portal.title;
          dom.portalTitle.textContent = catalog.portal.title;
        }
        if (catalog.portal.tagline) {
          state.portalTagline = catalog.portal.tagline;
          dom.footerTagline.textContent = catalog.portal.tagline;
        }
      }

      state.games = Array.isArray(catalog.games)
        ? catalog.games.filter((g) => g && g.id && g.title && g.entry)
        : [];

      buildCategories();
      updateFavoriteIndicators();
      applyFiltersAndRender();

      const initialGame = new URLSearchParams(window.location.search).get("game");
      if (initialGame) {
        openGame(initialGame, { pushUrl: false, hash: window.location.hash });
      }
    } catch (err) {
      const isFileProto = window.location.protocol === "file:";
      showLoadError(err && err.message ? err.message : "Failed to load catalog.", isFileProto);
    }
  }

  /* Gamepad API navigation when browsing the portal grid */
  function updateGamepadHighlight() {
    const cards = dom.gamesGrid.querySelectorAll(".game-card");
    cards.forEach((card, idx) => {
      card.classList.toggle("gp-selected", idx === state.gpFocusedIndex);
    });
    if (state.gpFocusedIndex >= 0 && cards[state.gpFocusedIndex]) {
      cards[state.gpFocusedIndex].scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  function pollGamepad(now) {
    if (!navigator.getGamepads) return;
    const pads = Array.from(navigator.getGamepads()).filter(Boolean);
    if (pads.length === 0) {
      state.gamepadRaf = null;
      return;
    }

    if (!state.activeGameId && !dom.addGameDialog.open && state.filteredGames.length > 0) {
      const pad = pads[0];
      const axesX = pad.axes[0] || 0;
      const axesY = pad.axes[1] || 0;
      const dLeft = (pad.buttons[14] && pad.buttons[14].pressed) || axesX < -0.55;
      const dRight = (pad.buttons[15] && pad.buttons[15].pressed) || axesX > 0.55;
      const dUp = (pad.buttons[12] && pad.buttons[12].pressed) || axesY < -0.55;
      const dDown = (pad.buttons[13] && pad.buttons[13].pressed) || axesY > 0.55;
      const btnA = pad.buttons[0] && pad.buttons[0].pressed;

      if (now - state.lastGamepadNavAt > 200) {
        const count = state.filteredGames.length;
        if (dRight || dDown) {
          state.gpFocusedIndex = (state.gpFocusedIndex + 1) % count;
          updateGamepadHighlight();
          state.lastGamepadNavAt = now;
        } else if (dLeft || dUp) {
          state.gpFocusedIndex = state.gpFocusedIndex <= 0 ? count - 1 : state.gpFocusedIndex - 1;
          updateGamepadHighlight();
          state.lastGamepadNavAt = now;
        } else if (btnA && state.gpFocusedIndex >= 0) {
          const chosen = state.filteredGames[state.gpFocusedIndex];
          if (chosen) {
            state.lastGamepadNavAt = now + 250;
            openGame(chosen.id);
          }
        }
      }
    }

    state.gamepadRaf = window.requestAnimationFrame(pollGamepad);
  }

  function refreshGamepadStatus() {
    if (!navigator.getGamepads) return;
    const pads = Array.from(navigator.getGamepads()).filter(Boolean);
    if (pads.length > 0) {
      dom.gamepadStatus.classList.add("connected");
      const label = pads[0].id.split("(")[0].trim() || "Controller Connected";
      dom.gamepadStatusText.textContent = `Controller: ${label}`;
      if (!state.gamepadRaf) {
        state.gamepadRaf = window.requestAnimationFrame(pollGamepad);
      }
    } else {
      dom.gamepadStatus.classList.remove("connected");
      dom.gamepadStatusText.textContent = "Controller: Ready";
      if (state.gamepadRaf) {
        window.cancelAnimationFrame(state.gamepadRaf);
        state.gamepadRaf = null;
      }
    }
  }

  function bindEvents() {
    dom.brandHome.addEventListener("click", (e) => {
      e.preventDefault();
      if (state.activeGameId) {
        closePlayer();
      } else {
        state.search = "";
        state.category = "All";
        state.players = "all";
        state.collection = "all";
        dom.searchInput.value = "";
        if (dom.playersSelect) dom.playersSelect.value = "all";
        dom.clearSearch.classList.add("hidden");
        dom.tabButtons.forEach((b) => {
          const active = b.dataset.collection === "all";
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        buildCategories();
        applyFiltersAndRender();
      }
    });

    dom.searchInput.addEventListener("input", () => {
      state.search = dom.searchInput.value;
      dom.clearSearch.classList.toggle("hidden", !state.search);
      if (state.activeGameId) {
        closePlayer();
      } else {
        applyFiltersAndRender();
      }
    });

    dom.clearSearch.addEventListener("click", () => {
      state.search = "";
      dom.searchInput.value = "";
      dom.clearSearch.classList.add("hidden");
      applyFiltersAndRender();
      dom.searchInput.focus();
    });

    dom.tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.collection = btn.dataset.collection || "all";
        dom.tabButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        applyFiltersAndRender();
      });
    });

    if (dom.playersSelect) {
      dom.playersSelect.addEventListener("change", () => {
        state.players = dom.playersSelect.value;
        applyFiltersAndRender();
      });
    }

    dom.sortSelect.addEventListener("change", () => {
      state.sort = dom.sortSelect.value;
      applyFiltersAndRender();
    });

    dom.resetFiltersBtn.addEventListener("click", () => {
      state.search = "";
      state.category = "All";
      state.players = "all";
      state.collection = "all";
      dom.searchInput.value = "";
      if (dom.playersSelect) dom.playersSelect.value = "all";
      dom.clearSearch.classList.add("hidden");
      dom.tabButtons.forEach((b) => {
        const active = b.dataset.collection === "all";
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      buildCategories();
      applyFiltersAndRender();
    });

    dom.randomGameBtn.addEventListener("click", () => {
      const pool = state.filteredGames.length > 0 ? state.filteredGames : state.games;
      if (pool.length === 0) return;
      const candidates =
        pool.length > 1 && state.activeGameId
          ? pool.filter((g) => g.id !== state.activeGameId)
          : pool;
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      if (pick) openGame(pick.id);
    });

    dom.clearRecentBtn.addEventListener("click", () => {
      state.history = {};
      saveHistory();
      applyFiltersAndRender();
    });

    dom.backBtn.addEventListener("click", () => closePlayer());

    dom.playerFavBtn.addEventListener("click", () => {
      if (state.activeGameId) {
        toggleFavorite(state.activeGameId);
      }
    });

    dom.toggleControlsBtn.addEventListener("click", () => {
      const willOpen = dom.controlsDrawer.classList.contains("hidden");
      dom.controlsDrawer.classList.toggle("hidden", !willOpen);
      dom.toggleControlsBtn.setAttribute("aria-expanded", String(willOpen));
    });

    dom.restartBtn.addEventListener("click", restartActiveGame);
    dom.fullscreenBtn.addEventListener("click", toggleFullscreen);

    dom.gameFrame.addEventListener("load", () => {
      if (state.activeGameId) {
        dom.frameLoader.classList.add("hidden");
        focusGameFrame();
      }
    });

    dom.openGuideBtn.addEventListener("click", () => {
      if (typeof dom.addGameDialog.showModal === "function") {
        dom.addGameDialog.showModal();
      }
    });

    dom.closeGuideBtn.addEventListener("click", () => {
      dom.addGameDialog.close();
    });

    dom.addGameDialog.addEventListener("click", (e) => {
      if (e.target === dom.addGameDialog) {
        dom.addGameDialog.close();
      }
    });

    dom.copySnippetBtn.addEventListener("click", async () => {
      const text = dom.sampleJsonSnippet.textContent || "";
      try {
        await navigator.clipboard.writeText(text);
        dom.copySnippetBtn.textContent = "Copied!";
        window.setTimeout(() => {
          dom.copySnippetBtn.textContent = "Copy JSON";
        }, 1600);
      } catch (_err) {
        dom.copySnippetBtn.textContent = "Select & Copy";
      }
    });

    window.addEventListener("popstate", () => {
      const nextGame = new URLSearchParams(window.location.search).get("game");
      if (nextGame) {
        openGame(nextGame, { pushUrl: false, skipRecordPlay: true, hash: window.location.hash });
      } else if (state.activeGameId) {
        closePlayer({ updateHistory: false });
      }
    });

    window.addEventListener("keydown", (e) => {
      if (
        e.key === "/" &&
        !state.activeGameId &&
        !dom.addGameDialog.open &&
        document.activeElement !== dom.searchInput &&
        document.activeElement.tagName !== "INPUT" &&
        document.activeElement.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        dom.searchInput.focus();
      } else if (e.key === "Escape" && dom.stageContainer.classList.contains("is-theater")) {
        dom.stageContainer.classList.remove("is-theater");
      }

      // Prevent arrow keys & space from scrolling the outer page while playing
      if (
        state.activeGameId &&
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)
      ) {
        const activeTag = document.activeElement ? document.activeElement.tagName : "";
        if (activeTag !== "INPUT" && activeTag !== "TEXTAREA" && activeTag !== "SELECT") {
          e.preventDefault();
        }
      }
    });

    window.addEventListener("gamepadconnected", refreshGamepadStatus);
    window.addEventListener("gamepaddisconnected", refreshGamepadStatus);
  }

  loadPersistence();
  bindEvents();
  refreshGamepadStatus();
  initCatalog();
})();
