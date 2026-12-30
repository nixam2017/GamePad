---
name: game-viability-gate
description: >-
  Evaluates GamePad game concepts and live games for commercial, viral, and
  retention viability using a ruthless 6-gate Hit Scorecard, ROI tiering, and
  explicit GREENLIGHT / PIVOT / KILL verdicts. Use before investing in a new
  game or when deciding which live games deserve polish versus sunsetting.
---

# Game Viability Gate

A disciplined publishing & greenlight framework designed to stop building forgettable "pretty good" games and concentrate engineering effort only on titles with genuine breakout potential.

## Workflow Steps

### 1. Gather Evidence & Define the Target Player
1. Inspect `data/games.json` and the target game folder (or pitch blueprint in `research/`).
2. State clearly: **Who clicks this?** (exact player, context: school Chromebook break / couch / parent bookmark / group chat) and **What existing habit or hit does it replace/beat?**
3. Cross-check real competition via `research/trending-games.md` or targeted `search_web` queries.

### 2. Score the 6-Gate Hit Scorecard
Apply [hit-scorecard.md](./references/hit-scorecard.md) across all 6 weighted dimensions (`0–100` total):
1. **3-Second Thumbnail & Title Pull (15 pts)** — Would a bored kid pick this card out of a crowded grid of 20 games?
2. **10-Second Cold-Start Hook (20 pts)** — Instant gratification with zero text wall, zero login, zero lag on first load.
3. **Core Loop Addictiveness & Emotional Peak (20 pts)** — Real "one more try!" urge, shareable fail/triumph moments (*funny physics, near-miss cascade, dramatic reveal*).
4. **Day-1 / Day-7 Retention Without Dark Patterns (15 pts)** — Daily seed/challenge, escalating mastery, meaningful unlocks, or beat-my-best ladder.
5. **Organic Shareability / Viral Loop (15 pts)** — Zero-backend growth lever: spoiler-free emoji score card, `#code=` challenge link, same-screen 2P magnet, or watchable moment.
6. **Build Cost & Maintenance ROI (15 pts)** — Lines of code, tuning/level-authoring risk, asset cost, Chromebook performance, and cross-portal embeddability (Poki/itch.io/GitHub Pages).

### 3. Apply Automatic Kill / Pivot Triggers
Flag immediately if ANY trigger fires:
- **"Played Once, Done Forever"**: No replay driver beyond completing static levels once.
- **Zero Share Artifact**: No way to show off, challenge a friend, or trigger a laugh beside a sibling.
- **High Scope / Low Hook**: Estimated `>1,200 LOC` or `>15` handcrafted levels *before* the core 15-second toy is proven irresistible.
- **Invisible Value on Thumbnail**: Generic cover/title that fails to explain the fantasy instantly.
- **Weak Demand vs. Competition**: Free web incumbents already deliver the exact experience better without major friction.

### 4. Output a Decisive Publishing Memo
Always produce:
- **Verdict**: `GREENLIGHT` (`>= 75` & zero kill triggers), `PIVOT / CUT SCOPE` (`55–74` or fixable trigger), or `KILL / ARCHIVE` (`< 55` or fatal trigger).
- **Scorecard Table** (all 6 gates + concrete evidence per score).
- **Top 3 Reasons It Could Flop** (no sugar-coating!).
- **Highest-ROI 1–3 Fixes** (if `GREENLIGHT`/`PIVOT`) **OR** **Where to Redirect Focus** (if `KILL`).
- **Explicit Scope Cap** (*what NOT to build* to keep investment tight!).
