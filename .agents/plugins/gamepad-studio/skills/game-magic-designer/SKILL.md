---
name: game-magic-designer
description: >-
  Deconstruct the magic sauce behind popular games and invent superior,
  original static HTML5 game designs and playable blueprints for GamePad. Use
  when analyzing hit games, extracting why games feel fun, designing better
  alternatives, or turning crawler research into GamePad games.
---

# Game Magic Designer

A structured game-design teardown and reinvention workflow that turns raw market hits into original, higher-craft static HTML5 games for **GamePad**.

## Workflow Steps

### 1. Load Context & Research Inputs
1. Read `data/games.json` and `games/_template/index.html` to align with GamePad's catalog schema and iframe constraints.
2. Read any crawler report (`research/trending-games.md`, `research/trending-games.json`, or user-supplied game list). If a reference game's mechanics are unclear, inspect or verify them cleanly via `search_web`.

### 2. Run the 6-Lens Magic Sauce Teardown
Analyze the reference hits using [magic-sauce-framework.md](./references/magic-sauce-framework.md):
1. **5-Second Tactile Toy**: What makes the raw input feel juicy immediately?
2. **Core Tension & Micro-Decision**: Where does excitement live every 3–5 seconds?
3. **Low Floor / High Ceiling**: How does a newcomer win in 10 seconds while experts chase mastery?
4. **Delight, Humor & Surprise**: What causes laughter, "whoa!" moments, or replay curiosity?
5. **Replay & Progression Hook**: What pulls the player back for "one more run"?
6. **Friction to Eliminate**: What ads, timers, clutter, or dead air hurt the original?

### 3. Synthesize Original Upgraded Alternatives
Never produce a 1:1 clone. Apply the **Upgrade Formula**:
> **Core Hook (from Hit)** + **Fresh Theme & Toy** + **1 Signature Rule Twist** + **Friction Fix** = **Original GamePad Concept**

For each concept pitch, produce:
- **Title & Slug** (lowercase kebab-case for `games/<slug>/`)
- **Magic Sauce Extraction**: Which feeling from the hit games it captures and *why* it works.
- **How It Beats the Original**: Concrete upgrades (e.g., cleaner controls, undo/preview tools, zero ads, instant restart, local 2P mode, procedural Web Audio juice).
- **30-Second Gameplay Loop & Controls** (Desktop keyboard/mouse + Touch support).
- **Juice & Progression Spec** (particle bursts, sound cues, `localStorage` unlocks/bests).
- **GamePad Catalog Entry**: Valid JSON block ready for `data/games.json`.

### 4. Prototype or Hand Off (When Requested)
If the user asks to **build** the winning concept:
1. Copy/follow the pattern in `games/_template/` under `games/<slug>/` (`index.html`, `style.css`, `game.js`, `cover.svg`) using relative `./` paths only.
2. Add procedural Web Audio feedback (respecting autoplay rules + Mute toggle) and prevent arrow/space scrolling (`e.preventDefault()`).
3. Register the new game in `data/games.json` and verify JSON + syntax + DOM rendering.

## Verification Checklist
- [ ] Identified concrete "magic sauce" mechanics rather than vague praise ("it's fun").
- [ ] Explicitly addressed and fixed friction points from the reference games.
- [ ] Every pitched concept has an original theme/title and a clear differentiating twist.
- [ ] Included complete `data/games.json`-compatible metadata and dual desktop + touch control schemes.
