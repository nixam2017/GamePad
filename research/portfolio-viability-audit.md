# GamePad Portfolio Commercial & Viral Viability Audit

**Reviewer:** Game Viability Critic (Hit Publisher & Greenlight Lead)  
**Audit Date:** December 29, 2026  
**Scope:** All **10 GamePad titles** (`7` live in `games/` + `3` unbuilt pitches in `research/`)  
**Rubric:** [6-Gate Hit Scorecard](../.agents/plugins/gamepad-studio/skills/game-viability-gate/references/hit-scorecard.md) (`0–100`)  
**Status:** Read-only audit — **no changes made to `games/` or `data/games.json`**.

> **Brutal Bottom Line:** GamePad builds **genuinely polished toys**—far cleaner and safer than ad-riddled Poki/CrazyGames bootlegs—**but right now it ships like a craft studio, not a hit publisher.** Every Studio build bloated **1.7×–2.5×** past its pitch LOC (`2,114–2,473` total LOC), the featured flagship (`SnapJar`) has **zero share loop and zero daily seed**, `Song Tide` burned `2,466` LOC on *Hot Cross Buns*, and all 3 existing `#code=` share buttons **leak friends into dead-end raw iframe URLs** that bypass the GamePad portal entirely. Stop building more modes. Fix the viral pipes, launch one tight **6-track `Oops Express!` slice**, and demote the 3 generic starter clones.

---

## 1. Master Portfolio Scorecard (`0–100`)

| Rank | Title | Status | Total LOC *(JS)* | Pull `/15` | 10s Hook `/20` | Core Peak `/20` | D1/D7 `/15` | Share `/15` | ROI `/15` | **Total** | **Verdict** | Key Trigger(s) Fired |
| :-: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **1** | **Oops Express!** (`oops-express`) | Unbuilt Pitch | *Est. 850–1,050*\* | 15 | 18 | 19 | 12 | 13 | 6 | **83** | **`GREENLIGHT`** *(Slice Gate)* | High-scope risk (18 tracks + physics) — *cap at 6 tracks first!* |
| **2** | **SproutLab** (`sprout-lab`) | Live | `2,114` *(`1,419`)* | 12 | 16 | 15 | 10 | 11 | 11 | **75** | **`GREENLIGHT`** | Mild LOC creep; zero daily prompt |
| **3** | **Beatbox Barn** (`beatbox-barn`) | Live | `1,750` *(`1,039`)* | 14 | 16 | 13 | 7 | 12 | 12 | **74** | **`PIVOT / CUT SCOPE`** | Weak D1/D7; shallow 4-sound solo loop |
| **4** | **SnapJar** (`snap-jar`) ⭐ | Live (`featured`) | `2,473` *(`1,842`)* | 13 | 17 | 18 | 11 | 4 | 10 | **73** | **`PIVOT / CUT SCOPE`** | **Zero Share Artifact** + 2.5× LOC bloat |
| **5** | **Clue Bakery** (`clue-bakery`) | Unbuilt Pitch | *JSON stub only* | 11 | 9 | 12 | 10 | 10 | 8 | **60** | **`PIVOT / CUT SCOPE`** | High text-wall risk; no daily/share spec yet |
| **6** | **Song Tide v2** (`song-tide`) | Live | `2,466` *(`1,765`)* | 9 | 16 | 10 | 7 | 9 | 6 | **57** | **`PIVOT / CUT SCOPE`** | **Played Once**, **High Scope / Low Hook**, Chrome Music Lab incumbent |
| **7** | **Echo Origami** (`echo-origami`) | Unbuilt Pitch | *JSON stub only* | 8 | 11 | 10 | 5 | 6 | 6 | **46** | **`KILL / ARCHIVE`** | **Played Once**, **Zero Share**, hidden polygon math cost |
| **8** | **Neon Pulse Snake** (`neon-snake`) | Live Starter | `778` *(`476`)* | 4 | 11 | 10 | 3 | 1 | 13 | **42** | **`KILL / ARCHIVE`** | **Weak Demand vs. Google Snake**, **Zero Share**, generic thumb |
| **9** | **Prism Breaker** (`brick-breaker`) | Live Starter | `871` *(`614`)* | 4 | 11 | 10 | 3 | 1 | 13 | **42** | **`KILL / ARCHIVE`** | **Weak Demand vs. Competition**, **Zero Share**, 3 recycled patterns |
| **10** | **Astro 2048** (`astro-2048`) | Live Starter | `582` *(`277`)* | 4 | 10 | 10 | 3 | 1 | 14 | **42** | **`KILL / ARCHIVE`** | **Weak Demand vs. `play2048.co`**, **Zero Share**, zero audio |

*\*Historical calibration warning: every built Studio title shipped at **1.7×–2.5×** its pitched JS estimate (`SnapJar`: 1,842 vs. 600–750; `SproutLab`: 1,419 vs. 800–950). Assume full-scope `Oops Express!` becomes **1,800–2,500+ LOC** unless hard-capped.*

---

## 2. Portfolio-Wide Systemic Discovery: The Broken Share Funnel

Before diving into individual titles, code inspection exposed **one cross-portfolio growth bug** that hits `Beatbox Barn`, `Song Tide`, and `SproutLab` simultaneously:

- Each game constructs share links using `window.location.href.split("#")[0] + "#..."` (`games/beatbox-barn/game.js:975`, `games/song-tide/game.js:1734`, `games/sprout-lab/game.js:1330`).
- Inside GamePad's `<iframe>`, that points a friend directly to `./games/<slug>/index.html#...`—**completely stripping the GamePad portal shell**, navigation, Favorites, and cross-game discovery.
- Meanwhile, `assets/js/app.js:753` only reads `?game=<id>` and does **not** forward `#hash` payloads or `?code=` parameters into the active iframe.
- **Result:** Even when a kid shares a link, GamePad captures **zero brand impressions and zero second-game sessions**.

---

## 3. Market Benchmark Anchors (Public Signals — No Fabricated Stats)

- **Physics Drop/Sort Puzzle Wave:** *Block Blast!* self-reported **70M DAU / 300M MAU** in early 2026 (`research/trending-games.md`); *Suika Game* and *Screw Out* remain sustained web/mobile staples poisoned by forced ads and perceived RNG rigging.
- **Micro-Chaos Comedy & 2P Co-Op Wave:** On Poki, *Stickman Hook* (~**6.5M upvotes**), *Level Devil* (**3M+ upvotes**, 4.4★), and *Drive Mad* (**2.5M+ upvotes**, 4.3★) dominate 5–20s replay loops and short-form video clips; *Fireboy & Watergirl* remains a perennial school-lab 2P staple (`research/trending-games.md`).
- **Music-Toy Viral Wave:** *Incredibox Sprunki* drove sustained 2025–2026 browser traffic on CrazyGames because mixing avatar sound loops triggers **surprise transformation secrets**—though its horror/gore elements got it pulled from Scratch, leaving a huge gap for **kid-safe surprise-combo beatboxing**.
- **Daily Seed & Spoiler-Free Emoji Loops:** *Wordle*, *Connections*, *Nerdle*, and *Murdle* (plus *Mini-Murdle*, backed by #1 bestselling books) sustain daily D1/D7 habit loops strictly via **UTC-seeded global daily puzzles** + **spoiler-free emoji share grids** with zero accounts or dark patterns.
- **Sandbox Creation Wave:** *Sandboxels* (Neal.fun) thrives on emergent chemistry curiosity without needing PvP; *PolyTrack* (~4.7★ itch.io) fuels sharing via URL-hash creation codes.
- **Niche / Saturated Reality Check:** Paper-fold/kirigami games (*Fold*, *Monkiri*) stay small calm/ASMR mobile & itch.io niches; generic *Snake*, *Breakout*, and *2048* face unbeatable zero-ad incumbents (**Google Snake**, **Atari/Google Breakout**, **`play2048.co`**).

---

## 4. Title-by-Title Viability Memos

---

### #1 · `snap-jar` — **SnapJar** *(Live · `featured: true`)*

- **Target Player & Habit Replaced:** Ages 8–10 and casual puzzle fans on Chromebook breaks or couch; replaces ad-heavy *Suika Game* bootlegs and slot-rigged *Screw Out* clones.
- **6-Gate Score: `73 / 100` → `PIVOT / CUT SCOPE`** *(1 tiny sprint away from `86+ GREENLIGHT`!)*

| Gate | Score | Evidence From Code, Cover & Market |
| :--- | :---: | :--- |
| **1. 3-Sec Thumbnail & Title Pull** | **13/15** | Warm sunlit honey jar, cute critter faces, tilted acrylic shelf + red Star-Bolt pop massively against dark neon cards. Loses 2 pts: `"SnapJar"` doesn't say merge/drop immediately, and `"ZERO ADS"` green pill wastes the climax corner instead of showing a popping cascade (`"×5 POP!"`). |
| **2. 10-Sec Cold-Start Hook** | **17/20** | Frame-1 live jar (`startRound("endless")`, zero blocking modal!), downward dotted match-preview sweep, instant *plop* + merge. Loses 3 pts: `index.html` renders **10 buttons** (`Endless Fizz`, `Blueprint Jars`, duplicate `Jars (16)`, `Shelf 0★`, `Sound`, `Pause`, `Reset` + `Swap/Undo/Bump`), crowding compact embeds; touch drag lacks vertical offset so fingers cover the dropping orb. |
| **3. Core Loop & Emotional Peak** | **18/20** | Unquestionably GamePad's strongest live loop: 4-substep circle solver, Star-Bolt shelf-drop avalanches, Wrench agency, Fair Bag RNG, Swap Pocket, Undo, Jar Bump wobble, and `3.0s` Rim Saver grace countdown create real *"WHOA!!"* near-miss cascades tied to global #1 puzzle demand. |
| **4. D1 / D7 Retention (Fair)** | **11/15** | 16 Blueprint Jars (`1–3★`), 4 themes (`0–30★`), 8 orb discoveries, 5 badges, Endless best. Loses 4 pts: uses `Math.random()` (`shuffle`)—**zero Daily Seeded Jar**, zero streak calendar, no post-`30★` goal. |
| **5. Organic Shareability** | **4/15** | **FATAL TRIGGER:** Literally **zero** share button, **zero** `#code=` challenge link, **zero** emoji score card across `1,842` lines of JS. Pure solo dead end! |
| **6. Build & Maintenance ROI** | **10/15** | Locked 60 FPS Chromebook-safe (`MAX_ORBS = 65`, `dt <= 0.033s`). **However, `1,842` JS / `2,473` total LOC** is **2.5×** the pitch estimate (`600–750`), raising bug/tuning friction. |

- **Top 3 Concrete Flop Risks:**
  1. **Zero Viral Coefficient:** Players beat Jar 16 or hit an insane 6× shelf avalanche and have **nothing to copy/send to a friend**. High fun, zero spread.
  2. **Content Exhaustion & No Tomorrow Hook:** Without a deterministic Daily Jar, returning players face the exact same 16 static blueprints and random Endless runs.
  3. **HUD Noise + Touch Occlusion:** Duplicate `Blueprint Jars` / `Jars (16)` controls add visual clutter; thumbs cover the orb during mobile horizontal drags.
- **Highest-ROI 3 Fixes:**
  1. **Add `"Daily Fizz"` Seeded Jar + Spoiler-Free Emoji Cascade Card:** Replace `Math.random()` with a UTC-date `mulberry32` PRNG for a 1-drop-per-day shared bag (`SnapJar #42 · 4,820 pts · Peak 🍊 · Max ×5 · 🔥3`) + 1-tap `Copy Result`.
  2. **Add Friend-Beat URL Hash (`?game=snap-jar#s=<seed>-<score>`):** End-of-run card offers *"Challenge a Friend"* that replays the exact orb bag and displays a live score line to beat!
  3. **Trim Chrome + Cover Upgrade:** Merge `Blueprint Jars` + `Jars (16)` into one button, hide redundant text on narrow viewports, shift touch aim dot slightly above the thumb, and replace `"ZERO ADS"` on `cover.svg` with an explosive cascade action badge (`"×5 CASCADE!"`).
- **Explicit Scope Cap:** **FREEZE new Blueprint Jars (no Jars 17–32), NO new orb tiers, NO extra themes, NO physics engine rewrite.** Invest strictly in share/daily/chrome cleanup (`<180 LOC` delta).

---

### #2 · `sprout-lab` — **SproutLab** *(Live)*

- **Target Player & Habit Replaced:** Curious 8–10 year olds, classroom science-break tabs, cozy tinkerers; beats *Sandboxels* (500-button clutter + lag) and *Infinite Craft* (unsafe AI outputs + online requirement).
- **6-Gate Score: `75 / 100` → `GREENLIGHT`** *(Borderline — zero bloat allowed!)*

| Gate | Score | Evidence From Code, Cover & Market |
| :--- | :---: | :--- |
| **1. 3-Sec Thumbnail & Title Pull** | **12/15** | Clean cedar-wood pixel terrarium showing pond, volcano, cloud, rainbow, bee, and glowshroom. Loses 3 pts: dark slate interior blends into GamePad's dark portal theme, and `"60 FPS LAB"` badge speaks to devs, not kids (`"MIX & DISCOVER!"` pulls harder). |
| **2. 10-Sec Cold-Start Hook** | **16/20** | Living `meadow` diorama boots immediately with zero modal wall, plus `38px` touch-offset drawing and rotating Animal Visitor recipe prompts. Loses 4 pts: **~26 buttons/tabs** visible simultaneously (`5` topbar + `4` dioramas + `5` tabs + `8` util buttons + `6` brushes) create immediate visual friction. |
| **3. Core Loop & Emotional Peak** | **15/20** | Magic emergent moments (*Seed+Fire→Popcorn*, *Rain+Breeze→Rainbow*, *Bee+Flower→Honeycomb*) spark joyful side-by-side giggles. Loses 5 pts: sandbox lacks risk/reward tension, fail comedy, or *"one more try!"* adrenaline peak. |
| **4. D1 / D7 Retention (Fair)** | **10/15** | `30` offline stickers (`16` secrets + `14` phenomena), `12` animal visitors, `5` brush toys, `3` local shelf saves. Loses 5 pts: once `30/30` stickers finish (1–2 sessions), **zero Daily Mystery Recipe** pulls players back. Also `checkVisitorOrders()` (`game.js:969`) checks pre-discovered `saveData.secrets.includes(v.target)` across tank pixels, so newly rotated orders can auto-clear without fresh discovery play. |
| **5. Organic Shareability** | **11/15** | **Strongest live share tech in GamePad!** Compact RLE `#lab=` diorama links let kids send living tanks with zero backend. Loses 4 pts: raw iframe URL leak (`game.js:1330`), no PNG postcard export, no emoji Sticker progress card (`"🧪 18/30"`). |
| **6. Build & Maintenance ROI** | **11/15** | Pure `160×100` `Uint8Array` simulation (`~80 KB` RAM, `<2ms/frame` locked on Chromebooks, zero fragile collision bugs). Loses 4 pts for `1,419` JS / `2,114` total LOC (**1.7×** over pitch estimate). |

- **Top 3 Concrete Flop Risks:**
  1. **Toolbar Overload:** 26+ visible chrome elements undermine its exact promise (*"cure Sandboxels' menu fatigue"*).
  2. **Post-Sticker Drop-Off:** With no daily lab prompt or challenge timer, retention falls off a cliff once 30 stickers are checked off.
  3. **Broken Portal Attribution:** Shared `#lab=` links bypass GamePad's homepage completely; RLE codes look intimidatingly long in kid chat/texts.
- **Highest-ROI 3 Fixes:**
  1. **Route `#lab=` Through GamePad Portal + Add 1-Tap PNG Snapshot:** Copy `?game=sprout-lab#lab=...` so shared terrariums land inside GamePad, and add `canvas.toDataURL("image/png")` postcard download alongside spoiler-free emoji badge flex (`"SproutLab 18/30 · 🌈🍿"`).
  2. **Add `"Daily Critter Request"`:** One UTC-seeded combo goal each day (e.g., *Build a Rainbow above 3 Frogs*) awarding a calendar streak badge—zero new elements needed!
  3. **Collapse Secondary Chrome:** Tuck `Empty/Meadow/Volcano/Crystal`, `Lamp`, and `Step` into a single `Lab` menu pill so the canvas breathes cleanly; swap `"60 FPS LAB"` on `cover.svg` to `"MIX & DISCOVER"`.
- **Explicit Scope Cap:** **ZERO new elements beyond the existing `40` (`24` starter + `16` secret), NO `500`-element creep, NO physics rigid-bodies, NO accounts/cloud gallery.**

---

### #3 · `beatbox-barn` — **Beatbox Barn** *(Live)*

- **Target Player & Habit Replaced:** Ages 8–10 on Chromebooks, friends/siblings sharing one keyboard or tablet; captures the **massive *Incredibox / Sprunki* browser beatbox craze** *without* horror/gore/Scratch-ban risks.
- **6-Gate Score: `74 / 100` → `PIVOT / CUT SCOPE`** *(Huge upside if refocused!)*

| Gate | Score | Evidence From Code, Cover & Market |
| :--- | :---: | :--- |
| **1. 3-Sec Thumbnail & Title Pull** | **14/15** | **Best click-pull cover in the live catalog.** Bright coral/mint curtains, 4 adorable critters (`Bass Frog`, `Clap Chick`, `Snare Cat`, `Synth Duck`), spotlight cones, bold `A/S/D/F` pads. Screams instant silly noise! |
| **2. 10-Sec Cold-Start Hook** | **16/20** | Live concert stage on frame 1; pressing `A/S/D/F` or tapping critters fires crisp synthesized beats immediately. Loses 4 pts: **defaults to `"Copy-Cat Show"` (Simon Says)**, hiding the far more viral `Jam Studio` and `2P Duet` behind tabs! |
| **3. Core Loop & Emotional Peak** | **13/20** | Split quality: **2P Pass-the-Mic Duet** is a real laugh-generator! **But** solo `Copy-Cat Show` is dated Simon Says, and `Jam Studio` offers only **4 basic lanes**—far shallower than *Incredibox/Sprunki*'s secret character transformations & layered harmonic drops. |
| **4. D1 / D7 Retention (Fair)** | **7/15** | `4` simple outfits (`0, 3, 8, 15★`) unlock in ~10 minutes, plus `solo.bestScore`. **Zero** Daily Beat Prompt, **zero** unlockable hidden sound combos/secret stage events. |
| **5. Organic Shareability** | **12/15** | **Two real viral engines!** Working `#beat=` URL share codes **AND** local 2-player `Pass-the-Mic Duet` couch magnet. Loses 3 pts: copies raw iframe URL bypassing GamePad shell, no emoji beat-pattern preview. |
| **6. Build & Maintenance ROI** | **12/15** | Cleanest Studio build (`1,039` JS / `1,750` total LOC), zero physics risk, zero MP3 assets, 100% muted-playable. Easy to evolve cheaply. |

- **Top 3 Concrete Flop Risks:**
  1. **Buried Magic Sauce:** Opening on Simon Says (`Copy-Cat Show`) instead of the creative toy loses kids looking for *Incredibox*/*Sprunki*-style instant groove play.
  2. **No "OMG Secret!" Moment:** Viral music toys explode on YouTube/playgrounds because specific sound combos trigger **hilarious surprise transformations** (disco lights, floating aliens, crazy solos). Four plain loops alone feel flat after 5 minutes.
  3. **Raw Iframe Share Leak:** Shared `#beat=` links never funnel recipients back into GamePad.
- **Highest-ROI 3 Fixes:**
  1. **Pivot Default Landing to `Jam Studio` + Add 4 Kid-Safe `"Secret Barn Combos"`:** Keep zero horror/gore—instead, triggering specific active-step combos (e.g., all 4 critters on steps 1+5+9+13, or Duck melody + Frog bounce) triggers **over-the-top surprise stage gags** (*Disco UFO Barn*, *Rubber Duck Stampede*, *Pixel Firework Drop*) tracked as `0/4 Secrets`!
  2. **Wrap `#beat=` Through GamePad Portal + Emoji Beat Card:** Share `?game=beatbox-barn#beat=<code>` plus compact 4-emoji beat summary (`🐸·🐥·🐱·🦆 112BPM`).
  3. **Add `"Daily Remix Seed"`:** Daily 4-bar starter groove kids remix and share links to compare.
- **Explicit Scope Cap:** **Freeze/demote `Copy-Cat Show` (no new Simon rounds, no AI opponents), cap at `4` critters + `4` secret combo gags, NO MP3 uploads, NO microphone recording (privacy/kid-safety risk).**

---

### #4 · `song-tide` — **Song Tide v2** *(Live)*

- **Target Player & Habit Replaced:** Early-elementary kids (ages 7–9), parents, or music teachers. Competes directly against **Google's Chrome Music Lab** (free, iconic, zero-ad, classroom-entrenched) and **GamePad's own `Beatbox Barn`**.
- **6-Gate Score: `57 / 100` → `PIVOT / CUT SCOPE`** *(Freeze immediately — Hold / Minimal Fix Only!)*

| Gate | Score | Evidence From Code, Cover & Market |
| :--- | :---: | :--- |
| **1. 3-Sec Thumbnail & Title Pull** | **9/15** | Clean ocean art and cute whale Pip, **but** reads visually like an elementary school app/PBS Kids activity rather than a breakout arcade hit for ages 8–10. |
| **2. 10-Sec Cold-Start Hook** | **16/20** | Exemplary engineering: zero boot modal, strictly `3` topbar controls, instant singing on press/drag, immediate `☀/☾` mood flip. Loses 4 pts: giant sky CTA reads **`"▶ Play: 1. Hot Cross Buns"`**—instant cool-factor killer for 9–10 year olds! |
| **3. Core Loop & Emotional Peak** | **10/20** | Textbook **"Cute/Nice" ≠ "Go Viral"** trap. `Sunny ↔ Spooky` Major/Minor flip is genuinely clever once, **but** singing *Hot Cross Buns*, *Mary Had a Little Lamb*, *Ode to Joy*, and *Twinkle, Twinkle* (`game.js:43–155`) generates zero adrenaline, zero comedy, zero heartbreak tension. |
| **4. D1 / D7 Retention (Fair)** | **7/15** | `6` songs (`18★` max), `3` whale hats, `5` Discovery Cards—completely exhausted in **~15 minutes**. Zero daily or endless loop. |
| **5. Organic Shareability** | **9/15** | Real `#song=` Ribbon Studio codes exist—**but** sit hidden behind Tab 2, bypass the GamePad portal shell, and lack a funny meme-worthy share hook vs. Chrome Music Lab's Song Maker. |
| **6. Build & Maintenance ROI** | **6/15** | **Severe ROI inversion:** **`1,765` JS / `2,466` total LOC** (virtually equal to `SnapJar`!) plus a 639-line design blueprint spent on **6 short tunes**. Directly crowds `Beatbox Barn` in the small `Music` category. |

- **Top 3 Concrete Flop Risks:**
  1. **"Homework Energy" Instant Bounce:** Leading with *Hot Cross Buns* and *Mary Had a Little Lamb* tells 9–10 year olds *"this is a baby recorder lesson."*
  2. **Played Once, Done Forever:** 6 songs + 5 theory cards have a hard ~15-minute ceiling and zero replay urge tomorrow.
  3. **Sunk-Cost Black Hole:** Further song/curriculum investment fights Google Chrome Music Lab head-on for tiny viral return while starving `SnapJar`, `Beatbox Barn`, and `Oops Express!`.
- **Highest-ROI 1–2 Fixes *(Strictly Minimal — Freeze New Content!)*:**
  1. **15-Minute Default Swap:** Reorder default landing song away from *Hot Cross Buns* to the punchiest upbeat track (`Pop Reef Bounce` or `Tide Finale`) and label `☀/☾` as **`"Flip Sunny ↔ Spooky!"`** so the game's one genuinely magical trick hits in 3 seconds.
  2. **Portal-Wrap `#song=`** as part of the single shared GamePad portal hash-forwarder fix (0 extra song-specific effort).
- **Explicit Scope Cap:** **DO NOT author Songs 7–20, DO NOT add staff notation/mic pitch detection, DO NOT build extra modes/cosmetics.** Leave live as a polished cozy/music bonus title; allocate **0% of feature sprints** here unless ever re-pitched as a tiny `"Spookify Classic Arcade Riffs"` meme toy.

---

### #5 · `neon-snake` — **Neon Pulse Snake** *(Live Starter)*

- **Target Player & Habit Replaced:** Generic `"snake game"` searchers—a category **100% dominated by Google's zero-ad built-in Doodle Snake**, Coolmath, and Poki.
- **6-Gate Score: `42 / 100` → `KILL / ARCHIVE`** *(Demote to `"Classic Starters"` shelf; 0 hours invested)*

| Gate | Score | Evidence From Code, Cover & Market |
| :--- | :---: | :--- |
| **1. 3-Sec Thumbnail & Title Pull** | **4/15** | Flat dark navy grid + plain gradient line + 2 dots (`cover.svg`). Screams 2014 coding tutorial clone. |
| **2. 10-Sec Cold-Start Hook** | **11/20** | Standard blocking modal (`Start Game`). Instant familiarity helps, zero visual/tactile surprise. |
| **3. Core Loop & Emotional Peak** | **10/20** | Classic Snake + combo streak + gold core + wall-wrap toggle. Timeless baseline, **zero signature twist**. |
| **4. D1 / D7 Retention (Fair)** | **3/15** | Single `BEST` integer in `localStorage`. Nothing else. |
| **5. Organic Shareability** | **1/15** | Zero share artifact, zero 2P battle mode. |
| **6. Build & Maintenance ROI** | **13/15** | Already built, tiny (`476` JS / `778` total LOC), near-zero upkeep—only reason not to delete immediately. |

- **Top 3 Concrete Flop Risks:** (1) Unbeatable free incumbent (**Google Snake**); (2) Invisible differentiation on grid; (3) Zero viral/daily pull.
- **Where to Redirect Focus:** **Spend `0` hours upgrading.** Keep archived/demoted under a collapsed `"Classic Starters"` section so it stops diluting GamePad's original-hit brand identity; move every hour to `SnapJar` / `Oops Express!`.
- **Explicit Scope Cap:** **Hard freeze — bugfixes only if broken.**

---

### #6 · `brick-breaker` — **Prism Breaker** *(Live Starter)*

- **Target Player & Habit Replaced:** Nostalgic Arkanoid players—crushed by Google/Atari Breakout and modern BBTAN/roguelite brick-breakers on Poki/CrazyGames.
- **6-Gate Score: `42 / 100` → `KILL / ARCHIVE`** *(Demote to `"Classic Starters"` shelf; 0 hours invested)*

| Gate | Score | Evidence From Code, Cover & Market |
| :--- | :---: | :--- |
| **1. 3-Sec Thumbnail & Title Pull** | **4/15** | Generic dark purple box with 12 stock rectangles, 1 ball, 1 paddle. Zero fantasy or twist. |
| **2. 10-Sec Cold-Start Hook** | **11/20** | Blocking `Launch Stage` modal; familiar paddle bounce, no immediate spectacle. |
| **3. Core Loop & Emotional Peak** | **10/20** | Literally **`3` recycled brick patterns** (`pattern = (stageNum - 1) % 3`, `game.js:116`) + standard wide/multi-ball/shield capsules. Multi-ball feels decent for 10 seconds, stale by stage 4. |
| **4. D1 / D7 Retention (Fair)** | **3/15** | Single `BEST` integer only; no stage select, bosses, or meta perks. |
| **5. Organic Shareability** | **1/15** | Zero share artifact, zero daily brick layout. |
| **6. Build & Maintenance ROI** | **13/15** | Small (`614` JS / `871` total LOC), stable, zero upkeep. |

- **Top 3 Concrete Flop Risks:** (1) Pure commodity clone; (2) Only 3 cycling layouts = instant boredom; (3) Zero share/daily hook.
- **Where to Redirect Focus:** **Spend `0` hours upgrading.** Move to `"Classic Starters"` shelf. If GamePad ever wants a Breakout hit in the future, pitch a fresh roguelite/pinball hybrid separately—do *not* patch this starter.
- **Explicit Scope Cap:** **Hard freeze — `0` new features.**

---

### #7 · `astro-2048` — **Astro 2048** *(Live Starter)*

- **Target Player & Habit Replaced:** 2048 players—completely owned by ad-free original `play2048.co` and thousands of clones.
- **6-Gate Score: `42 / 100` → `KILL / ARCHIVE`** *(Demote to `"Classic Starters"` shelf; 0 hours invested)*

| Gate | Score | Evidence From Code, Cover & Market |
| :--- | :---: | :--- |
| **1. 3-Sec Thumbnail & Title Pull** | **4/15** | Standard `512 / 1024 / 2048` square on dark indigo. `"Astro"` theme is barely a background circle. |
| **2. 10-Sec Cold-Start Hook** | **10/20** | No blocking modal (good!), **but ZERO audio (`AudioContext` completely absent!)** and bare DOM squares with zero juice/particles. |
| **3. Core Loop & Emotional Peak** | **10/20** | Vanilla 4×4 2048 (`90% 2 / 10% 4`) + 1 undo. Zero unique rule twist or cosmic hazard. |
| **4. D1 / D7 Retention (Fair)** | **3/15** | Single `BEST` integer only. |
| **5. Organic Shareability** | **1/15** | Zero shareable end-board emoji card or challenge seed. |
| **6. Build & Maintenance ROI** | **14/15** | Tiny (`277` JS / `582` total LOC), dead-simple DOM, zero bugs. |

- **Top 3 Concrete Flop Risks:** (1) Zero differentiation vs. `play2048.co`; (2) Lifeless silent feedback; (3) Zero viral/daily pull.
- **Where to Redirect Focus:** **Spend `0` hours upgrading.** Demote to `"Classic Starters"` shelf; push puzzle traffic straight to **SnapJar**!
- **Explicit Scope Cap:** **Hard freeze — `0` new features.**

---

### #8 · `oops-express` — **Oops Express!** *(Unbuilt Pitch — Full Blueprint in `research/magic-sauce-pitches.md`)*

- **Target Player & Habit Replaced:** Ages 8–10 on Chromebooks, sibling/friend couch pairs, short-clip-native kids who devour *Drive Mad* (2.5M+ Poki upvotes), *Level Devil* (3M+), *Stickman Hook* (~6.5M), and *Fireboy & Watergirl*—without ad breaks or blind unfair deaths.
- **6-Gate Score: `83 / 100` → `GREENLIGHT` *(CONDITIONAL VERTICAL-SLICE GATE!)***

| Gate | Score | Evidence From Blueprint & Market |
| :--- | :---: | :--- |
| **1. 3-Sec Thumbnail & Title Pull** | **15/15** | **Highest breakout pull in the entire 10-title portfolio.** Wobbly cardboard truck hauling a birthday cake over a cracking plank bridge with cartoon blinking eyes + overhead bungee peg! Screams *"CLICK ME!"* in <1 second and explodes with warmth against dark cards. |
| **2. 10-Sec Cold-Start Hook** | **18/20** | Spawns straight onto taped bridge, bobbing `◀ ▶` arrows, waving mailbox, blinking plank Giggle Tell → spring-hop over snap into confetti in <10s! *(Minor risk: wheel physics feel must be tuned buttery on build 1.)* |
| **3. Core Loop & Emotional Peak** | **19/20** | Synthesizes **3 multi-million-upvote Poki loops** + fair `"Giggle Tells"` + runaway sneaker finish flags + Bungee-Hop saves + `<0.2s` ghost retries + goofy crash captions (*"Pancake Mode!"*). Pure laugh-out-loud Shorts/classroom energy! |
| **4. D1 / D7 Retention (Fair)** | **12/15** | `18` tracks (`54★`), `Prank Buster` 1st-try badges, `5` silly unlockable rigs, PB ghost racing. *(Add a Daily Track seed post-MVP for 14/15.)* |
| **5. Organic Shareability** | **13/15** | **Natural viral multiplier:** **2P shared-keyboard `"Buddy Co-Pilot"`** (P1 drives, P2 hooks & rings Prank-Freeze Bell!) turns 1 kid into 2 players laughing beside a Chromebook—plus instant clip-worthy slapstick gags! |
| **6. Build & Maintenance ROI** | **6/15** | **BIGGEST RISK — SCOPE BLOAT:** Pitch estimates `850–1,050 LOC`, **but** GamePad's actual Studio average bloat is **1.7×–2.5×**. Building spring-raycast suspension + bungee pendulum + 18 tracks + 3 biomes + 5 rigs + 2P Co-Pilot in one shot risks a **2,000–2,500+ LOC physics-tuning swamp**! |

- **Top 3 Concrete Flop Risks:**
  1. **Scope Explosion / Physics Jitter:** Trying to build 18 levels, 3 biomes, and 5 vehicles *before* the 15-second drive-hop-giggle feel is fun will stall engineering or ship floaty/frustrating collisions (the exact trap *Drive Mad* players complain about).
  2. **Mushy Touch Controls on Chromebooks/Tablets:** Simultaneous steering + bungee timing fails hard on phones unless the smart magnetic hook reticle feels razor forgiving.
  3. **Zero Link-Share Artifact in Spec:** The blueprint has great couch 2P and ghost PB—**but forgot** a copyable time/badge challenge URL (`?game=oops-express#t=1-8.4s`) and spoiler-free emoji delivery card!
- **Highest-ROI 3 Fixes (Bake Into Vertical Slice!):**
  1. **Enforce a Ruthless 6-Track Vertical Slice First:** Ship **`Cardboard Canyon` ONLY** (`1` rig = *Cardboard Kart*, `6` razor-tuned escalating prank tracks, `1P + 2P Buddy Co-Pilot`, `<1,000` JS LOC). Only greenlight Tracks 7–18 and Rigs 2–5 **after** real kids laugh and replay Track 1–6!
  2. **Add Spoiler-Free Delivery Card + Time-Trial Challenge Link:** End-of-track copies `🎂 Oops Express #3 — 0 Crashes · 11.4s · 3★! Beat me: ?game=oops-express#c=3-114`.
  3. **Add `localStorage` Daily Rig-Modifier Later (Post-Slice):** e.g., Daily Track replay with goofy modifier (*Extra-Bouncy Cake* / *Slippery Butter*) for D7 return without authoring more maps.
- **Explicit Scope Cap (Vertical Slice Gate):** **MAX `6` tracks, `1` biome (`Cardboard Canyon`), `1` rig (`Cardboard Kart`), `0` custom level editor, `0` 3D/WebGL, hard cap `<1,000` JS LOC.** Prove the 15-second comedy physics toy before expanding!

---

### #9 · `echo-origami` — **Echo Origami** *(Unbuilt Pitch — 12-Line Stub in `research/idea-candidates.json`)*

- **Target Player & Habit Replaced:** Calm craft/symmetry lovers; competes with small ASMR mobile apps (*Paper Fold*, *Monkiri*) and niche itch.io jam games—**not** a mass Poki/CrazyGames breakout wave.
- **6-Gate Score: `46 / 100` → `KILL / ARCHIVE`**

| Gate | Score | Evidence From Spec & Market |
| :--- | :---: | :--- |
| **1. 3-Sec Thumbnail & Title Pull** | **8/15** | Warm paper palette contrasts dark cards, **but** `"Echo Origami"` + fold-then-cut stencil concept isn't readable in one static glance. |
| **2. 10-Sec Cold-Start Hook** | **11/20** | Unfolding symmetry is neat once, **but** requires spatial folding/reflection mental math before the first payoff. |
| **3. Core Loop & Emotional Peak** | **10/20** | Low-stakes cozy reveal; zero near-miss, zero cascade, zero comedy, zero *"one more try!"* compulsion. |
| **4. D1 / D7 Retention (Fair)** | **5/15** | No daily mode, no collection/progression, no blueprint beyond 12 lines of JSON. Classic *"played once, done forever"* stencil puzzle. |
| **5. Organic Shareability** | **6/15** | Custom folded snowflakes/masks *could* generate images someday, **but** zero sharing loop is designed yet and ceiling is niche. |
| **6. Build & Maintenance ROI** | **6/15** | **Sneaky math trap:** Real-time 2D polygon clipping across multi-folded crease layers + accurate stencil-match scoring in pure Canvas = brittle edge cases & high LOC for weak market pull. |

- **Top 3 Concrete Flop Risks:** (1) Invisible click value on static thumbnail; (2) Brittle polygon-fold geometry bugs eating days of dev time; (3) Small, low-replay market ceiling vs. physics/merge/comedy hits.
- **Where to Redirect Focus:** **Kill / Archive immediately.** Do not write a full design doc or start coding. Reallocate 100% of hours to `SnapJar` share loop, `Beatbox Barn` secret combos, and `Oops Express!` 6-track slice.
- **Explicit Scope Cap:** **`0` hours — archive in backlog.**

---

### #10 · `clue-bakery` — **Clue Bakery** *(Unbuilt Pitch — 12-Line Stub in `research/idea-candidates.json`)*

- **Target Player & Habit Replaced:** Ages 8–10 mystery readers & cozy logic puzzle fans; kid-safe *Murdle* ("who stole the cupcake?" instead of murder).
- **6-Gate Score: `60 / 100` → `PIVOT / CUT SCOPE`** *(Park behind top 4! Do NOT build yet.)*

| Gate | Score | Evidence From Spec & Market |
| :--- | :---: | :--- |
| **1. 3-Sec Thumbnail & Title Pull** | **11/15** | Storybook pastel bakery + magnifying glass stands out warmly on GamePad's dark shelf; lower instant excitement than *Oops Express!* or *SnapJar*. |
| **2. 10-Sec Cold-Start Hook** | **9/20** | **High bounce risk:** `interrogate → eliminate → deduce` normally means **dialogue paragraphs**. Kids on Poki close text-walls inside 8 seconds! |
| **3. Core Loop & Emotional Peak** | **12/20** | The dramatic **`"ACCUSE!"`** reveal (guilty frosted whiskers!) has real charm, **but** pacing depends heavily on clue readability and zero-frustration UX. |
| **4. D1 / D7 Retention (Fair)** | **10/15** | Strong validated benchmark (*Murdle* + *Mini-Murdle* prove daily logic-grid habit loops work!). **However**, zero daily-seed generator exists in the stub yet. |
| **5. Organic Shareability** | **10/15** | *Murdle*/*Wordle*-style spoiler-free emoji case cards are a natural viral fit—*if explicitly designed*; otherwise drops to `2/15`. |
| **6. Build & Maintenance ROI** | **8/15** | Building a bug-free **unique-solution procedural CSP puzzle generator** + crisp icon-clue UI takes real craft; hand-authoring cases manually kills ROI fast. |

- **Top 3 Concrete Flop Risks:**
  1. **Reading Fatigue:** Any sentence longer than 6 words kills 8–10 year old Chromebook cold-start conversion.
  2. **Ambiguous / Boring Procedural Clues:** Weak generators spawn either unsolvable guesses or repetitive cookie-cutter logic grids.
  3. **Queue Opportunity Cost:** GamePad already has 2 puzzle/sandbox hits live and **0 physics/comedy action games**—building a logic mystery before `Oops Express!` starves catalog variety.
- **Highest-ROI Pivot (Only If Un-Parked Later!):**
  1. **Reframe Strictly as `"Mini-Murdle for Kids"` (Zero-Text Icon Mode):** `3×3` grid ONLY (3 suspects · 3 treats · 3 spots), pure visual icon clues (`🦊 ≠ 🧁`, `🐸 @ 🏠`), zero prose paragraphs!
  2. **Deterministic Daily Case (`#day`) + Emoji Share Card:** `🧁 Clue Bakery #19 · Solved in 3 Clues! · 🕵️✅` + streak counter.
- **Explicit Scope Cap:** **PARK for now (`0` hours this cycle).** If un-parked after `Oops Express!` ships, cap at **`3×3` visual daily grid, zero branching dialogue, `<500` JS LOC**.

---

## 5. Tight Portfolio Focus Plan

### Tier 1 — Flagship Core (**80% of Engineering Effort**)
1. **`SnapJar`** (`73 → 87+` potential): Already has GamePad's #1 live core loop—ship its **Daily Seeded Jar + Emoji Score Card + Friend-Beat `#s=` challenge link** + minor chrome cleanup.
2. **`Oops Express!` (6-Track Vertical Slice)** (`83`): GamePad's #1 unbuilt breakout swing—fills the missing **slapstick physics comedy + 2P couch co-op** pillar backed by Poki's biggest multi-million-upvote hits.
3. **`Beatbox Barn`** (`74 → 82+` potential): Already has GamePad's #1 cover thumb + local 2P Duet—flip default to `Jam Studio` and add **4 kid-safe *Sprunki*-style secret combo stage gags** + portal-wrapped `#beat=` link.
4. **`SproutLab`** (`75 → 82+` potential): Already has working `#lab=` RLE sharing—add **Daily Critter Request**, portal-wrapped share link, PNG snapshot, and trim toolbar clutter. *(Zero new elements!)*

### Tier 2 — Hold / Minimal Fix Only (**~10% Maintenance / 0% New Features**)
- **`Song Tide v2`** (`57`): Keep live as a clean, teacher-friendly Music option. One 15-minute tweak (move default off *Hot Cross Buns* to an upbeat song + route `#song=` via portal) and **freeze authoring**.
- **`Clue Bakery`** (`60`, unbuilt): **Park** in backlog behind Tier 1. Only revisit as a `<500 LOC` zero-text `3×3` daily *Mini-Murdle* once `Oops Express!` ships.

### Tier 3 — Sunset / Demote to `"Classic Starters"` Shelf (**0% Effort**)
- **`Neon Pulse Snake`** (`42`), **`Prism Breaker`** (`42`), **`Astro 2048`** (`42`): Stop giving generic 2014-era clones equal grid billing beside GamePad's originals! Move all 3 into a collapsed/secondary `"Classic Starters"` section (no code edits needed beyond a shelf flag later).
- **`Echo Origami`** (`46`, unbuilt): **Archive / Kill** — remove from active design queue.

---

## 6. Next 2 Breakout Moves (Highest Popularity Jump Per Hour Invested)

1. **Breakout Move #1 — Ship the Shared `"Portal Viral Pipe"` + `SnapJar` Daily/Friend-Beat Upgrade *(~3–5 hours total — Highest ROI in the Repo!)***
   - Update `assets/js/app.js` (~30 lines) to **forward URL hash/query payloads into game iframes** so `?game=beatbox-barn#beat=...`, `?game=sprout-lab#lab=...`, `?game=song-tide#song=...`, and `?game=snap-jar#s=...` ALL land inside the branded GamePad shell (instant cross-game discovery funnel!).
   - Simultaneously give **`SnapJar`** its missing viral loop: UTC-seeded **Daily Fizz Jar**, spoiler-free **Emoji Cascade Card**, and **Friend-Beat `#s=<seed>-<score>` challenge link**.
   - **Why first:** Turns GamePad's *already-built* best 4 games into **networked, shareable acquisition engines** in **one afternoon**—zero new game risk!

2. **Breakout Move #2 — Build the `Oops Express!` 6-Track Vertical Slice *(`Cardboard Canyon`, 1 Rig, 1P+2P, `<1,000 LOC`)* ** *(Highest New-Ceiling Bet!)***
   - Validates whether GamePad can own the **biggest underserved Poki/classroom niche** (*Drive Mad* × *Level Devil* × *Stickman Hook* × *Fireboy & Watergirl*, zero ads, fair Giggle Tells) *before* committing to 18 tracks or extra rigs.
   - **Why second:** Adds laugh-out-loud video-clip watchability and true sibling/friend 2P arcade chaos—the exact breakout spark missing from the current puzzle/cozy-heavy catalog.
