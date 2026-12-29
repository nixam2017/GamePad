---
name: popular-game-crawler
description: >-
  Structured web crawling and trend-scouting workflow to discover top popular
  browser, HTML5, and casual games, extract popularity signals and player
  friction, and score static HTML5 portability for GamePad. Use when asked to
  find trending games, top games for an age group or genre, or competitive web
  game research.
---

# Popular Game Crawler

A repeatable multi-source research workflow for surfacing top-performing web and casual games and packaging actionable intelligence for original GamePad game design.

## Workflow Steps

### 1. Ground in Current Portal & Brief
1. Read `data/games.json` to inspect existing GamePad titles, genres, and target specs.
2. Confirm the request's constraints: target age group (e.g., 8–10), genre focus, session length, or control style (solo vs. local 2-player, touch vs. keyboard).

### 2. Multi-Source Discovery Sweep
Run targeted `search_web` queries across at least 3 distinct ecosystems so results are not biased toward one site:
- **Browser Arcade Portals**: Poki popular/trending, CrazyGames top games, Coolmath Games top picks, Neal.fun viral micro-games.
- **Indie Web & Open Ecosystems**: itch.io top `html5` / `play-in-browser` games, GitHub trending HTML5 Canvas / JS games, js13kGames winners.
- **Crossover Casual / Mobile Charts & Communities**: App Store / Play Store top free puzzle/arcade mechanics, Reddit (`r/WebGames`, `r/incremental_games`, `r/itchio`) highly upvoted browser hits.

Run parallel, specific queries rather than one broad query—for example:
- `"most popular" browser games Poki CrazyGames <year> <genre or kids>`
- `site:itch.io "play in browser" popular OR top rated <genre>`
- `"viral browser game" OR "best web games" <year> puzzle arcade`
- `site:coolmathgames.com most popular games` (when targeting younger players)

### 3. Deep-Dive & Friction Extraction
For the strongest 8–12 candidates, search for gameplay breakdowns, player reviews, or comments to extract:
1. **Popularity Evidence**: Ranking, viral spread, play count/review signals, or award placement (cite URLs).
2. **The First-10-Seconds Hook**: What makes someone understand and enjoy the game within 10 seconds without a wall of text.
3. **Core Loop**: One clear sentence describing `Action -> Feedback -> Escalation`.
4. **Player Friction & Weaknesses**: Ads between rounds, pay-to-win walls, slow loading, unclear tutorials, clunky mobile controls, or late-game repetition.
5. **Age & Safety Fit** (especially when targeting kids 8–10): Flag chat exposure, gore, dark-pattern monetization, or overly complex controls.

### 4. Score & Package Output
Apply the scoring rubric in [catalog-rubric.md](./references/catalog-rubric.md) to rank candidates by **Trend Strength**, **Audience Fit**, and **Static HTML5 Portability (1–5)**.

Save a clean report (if writing artifacts is requested or preparing a handoff) to `research/trending-games.md` (and optionally `research/trending-games.json`) with:
- Executive Summary (Top 3 emerging mechanic patterns right now)
- Ranked Game Table (Title, Source URL, Genre, Hook, Static Score, Key Friction)
- Detailed Cards for the Top 6–10 Games ready for the **Game Magic Designer** agent.

## Verification Checklist
- [ ] Checked `data/games.json` to avoid duplicating existing GamePad games.
- [ ] Covered at least 3 distinct game discovery sources via `search_web`.
- [ ] Every listed game has verified URLs and observed popularity signals (zero fabricated stats).
- [ ] Every candidate includes both its core hook and concrete friction points / improvement opportunities.
- [ ] Included a Static Portability Score (`1–5`) per candidate.
