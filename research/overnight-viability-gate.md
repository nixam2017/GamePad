# GamePad Overnight Viability Gate — Publishing & Greenlight Memo

> **Reviewer**: Game Viability Critic (`game-viability-gate` skill)
> **Input Slate**: [`research/overnight-8-concepts.md`](./overnight-8-concepts.md) (8 pitches) · [`research/overnight-trends-2026.md`](./overnight-trends-2026.md) · [`data/games.json`](../data/games.json) (8 live titles) · live web checks across Poki, CrazyGames, Coolmath, itch.io, and Reddit.
> **Core Bias**: Skeptical tab-closer standard. Every stranger leaves inside **10 seconds** unless frame 1 earns minute 1. "Cute/nice" ≠ "replayed tomorrow & texted to a friend." Designer LOC estimates are discounted **+20–100%** to reflect real physics, solver, QA, and tuning cost.

---

## Executive Verdict Matrix (Sorted by Hit Score)

| Rank | Game (`slug`) | Category | Players | Pull `/15` | Hook `/20` | Peak `/20` | D1/D7 `/15` | Share `/15` | ROI `/15` | **Total** | Designer LOC → Real Cap | Verdict |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | **Bento Belt!** (`bento-belt`) | `Action` | 1–2P | 15 | 18 | 17 | 11 | 14 | 11 | **86** | ~760 → **≤850** | **`GREENLIGHT`** |
| 2 | **Flick Turf** (`flick-turf`) | `Strategy` | 1–2P | 13 | 18 | 18 | 10 | 15 | 10 | **84** | ~740 → **≤950** | **`GREENLIGHT`** |
| 3 | **Critter Clues!** (`critter-clues`) | `Deduction` | 1P | 11 | 16 | 16 | 14 | 13 | 11 | **81** | ~690 → **≤900** | **`GREENLIGHT`** |
| 4 | **Boing Putt!** (`boing-putt`) | `Sports` | 1P | 12 | 18 | 16 | 12 | 11 | 11 | **80** | ~720 → **≤850** | **`GREENLIGHT`** |
| 5 | **Pebble Isle** (`pebble-isle`) | `Sandbox` | 1P | 14 | 16 | 14 | 13 | 12 | 10 | **79** | ~770 → **≤950** | **`GREENLIGHT`** |
| 6 | **Bloop Blitz!** (`bloop-blitz`) | `Arcade` | 1P | 14 | 17 | 18 | 10 | 11 | 6 | **76** | ~800 → **1,800+** | **`PIVOT / CUT SCOPE`** *(Trigger)* |
| 7 | **Tiara Bandit** (`tiara-bandit`) | `Stealth` | 1P | 14 | 14 | 14 | 10 | 9 | 7 | **68** | ~800 → **1,400+** | **`PIVOT / CUT SCOPE`** |
| 8 | **Pole-Pop!** (`pole-pop`) | `Physics` | 1P | 9 | 12 | 13 | 7 | 6 | 7 | **54** | ~790 → **1,200+** | **`KILL / ARCHIVE`** |

**Portfolio Reality Check vs. `data/games.json`**:
- Already shipped: **2 Physics** (*SnapJar* featured, *Oops Express!*), **2 Music** (*Song Tide*, *Beatbox Barn*), **1 Sandbox** (*SproutLab* falling-sand), plus **3 classic starters** (*Neon Pulse Snake*, *Prism Breaker*, *Astro 2048*).
- Empty high-demand shelves: **`Deduction`**, **`Strategy` (2P local)**, **`Sports`**, and a modern **`Action`** flagship to outclass *Prism Breaker*.
- **Bottom line**: **5 Greenlights**, **2 Pivots (Wave 2)**, **1 Kill**. Zero polite rubber stamps—even every Greenlight ships tonight *only* under the hard scope caps below.

---

## Individual Gate Reviews (All 8 Concepts)

### 1. Bento Belt! (`bento-belt`) — **86 / 100 · `GREENLIGHT`**
- **Who clicks it / Habit replaced**: Ages 8–13 & sibling pairs who love *Good Pizza, Great Pizza* (100M+ installs) and Poki/CrazyGames' evergreen *Papa's Gamerias* (*Freezeria/Sushiria*), fed up with multi-click ads and English riddle tickets.
- **Market signal**: Strongest commercial pull in the slate (*Papa's* series & *Goods Master* / sorting games anchor Poki & CrazyGames food shelves; zero-ad kawaii bento theme hits peak visual curiosity).
- **Scorecard Evidence**:
  - **Pull `15/15`**: Highest cold-start click magnet on the slate. Cherry lacquer, smiling kitty onigiri, octo-sausage, cheering Shiba, giant 3-icon bubble—1-second fantasy on a 260px card.
  - **10s Hook `18/20`**: Zero text, pulsing bin arrow, tap → squishy *plop* → slam stamp *THWACK-DING!* inside 5 seconds.
  - **Core Peak `17/20`**: Holding/reversing the belt to hit the moving Golden Bell Zone for `2×` creates crisp panic-flow; 2P couch yelling ("FLIP! STAMP!") is loud and watchable. Solo shifts flatten slightly after 2–3 runs.
  - **D1/D7 `11/15`**: 90s Rush + Daily `#bb=` shift seed + high-score chase—*lacks* a true day-by-day menu/shop meta like *Good Pizza*, so solo D7 drops unless 2P sessions carry it.
  - **Share `14/15`**: Built-in 2P co-op magnet (tablet multi-touch or spaced `Q/W/E/A` vs `U/I/O/Enter`) + cute Emoji Receipt + `#bb=` seed.
  - **ROI `11/15`**: Zero physics solver or procedural proof risks, pure deterministic state machine—*docked 4 pts* for feature creep (drag-and-drop + Dragon chili swipe + Sloth + badges in one night).
- **Triggers Fired**: *Watchlist (not fatal)* — **Kitchen-Sink Feature Creep** (6 stacked sub-mechanics in the pitch).
- **#1 Risk It Could Flop**: **Clumsy mixed inputs on trackpads + shallow solo replay.** Mixing tap, drag-and-drop, and chili-swiping on a moving belt causes unfair mis-taps; removing progression reduces solo stickiness past 15 minutes. *(Other flop risks: overly cramped 2P keyboard on small laptops; unrecognizable tiny snack icons at low res.)*
- **Highest-ROI Fixes**: (1) Make **tap-to-drop** the sole input (auto-arcs cleanly into matching tray slot). (2) Add a clear **VIP Gold-Tray wave** every 4th box for real pacing spikes without new minigames. (3) Keep the Shiba/Fox/Bear reactions big & juicy.
- **Hard Scope Cap (Tonight — ≤850 JS LOC)**:
  - **BUILD**: 5 ultra-distinct snacks, Belt-Flip lever, Golden Bell stamp zone, tap-mistake-to-Hamster, 90s Rush + Endless Chill + Daily `#bb=` seed + 1P & 2P co-op + emoji receipt.
  - **CUT**: **Drag-and-drop**, **Sneezing Dragon chili-flick minigame**, **Sleepy Sloth**, **unlockable bento box patterns & apron badges**.

---

### 2. Flick Turf (`flick-turf`) — **84 / 100 · `GREENLIGHT`**
- **Who clicks it / Habit replaced**: Friends/siblings on one Chromebook, tablet, or couch replacing *Carrom Multiplayer* (Poki, 25,400+ votes, dead matchmaking lobbies) and *Paper.io 2* (Poki hit, aggressive ads + instant-death rage).
- **Market signal**: Proven demand for both disc-flicking and territory capture; Poki/CrazyGames explicitly promote **local 2P** categories with zero accounts—pass-and-flick eliminates shared-keyboard crowding completely.
- **Scorecard Evidence**:
  - **Pull `13/15`**: Warm heirloom birch & linen board with Coral Fox vs Cobalt Penguin pucks and chalk loop around a gold star looks expensive and distinctive beside neon starters.
  - **10s Hook `18/20`**: Universal pull-back slingshot + live 1-bounce preview + immediate *CLACK → trail → POP! turf fill* inside 4 seconds.
  - **Core Peak `18/20`**: Giant bank-shot enclosures and bumping rivals off a Gold Star create real *"OHHH NO!"* couch highs and instant rematches.
  - **D1/D7 `10/15`**: Weak solo Daily hook—playing a seeded peg layout solo against a bot does *not* rival a true daily puzzle ritual. Long-term retention leans heavily on having a second human nearby.
  - **Share `15/15`**: **Best viral engine in the slate**—zero-friction same-screen 2P couch/classroom magnet + 4×4 emoji turf map + `#ft=<seed>` link.
  - **ROI `10/15`**: **Highest engineering bug risk among Greenlights.** Continuous disc collisions + arbitrary trail loop flood-fill + ribbon snipping + "connect friendly puck" bridging + 3 AI tiers is realistically **1,100–1,400 LOC** if built naively, not 740.
- **Triggers Fired**: *Watchlist (fixable tonight via Scope Cap)* — **High Scope / Flood-Fill Bug Risk** (ambiguous loop rules ruin territory games immediately).
- **#1 Risk It Could Flop**: **Broken or unreadable territory-fill logic.** One 1-pixel diagonal gap where a player *thought* they closed a loop—or an accidental board-wide fill—destroys trust in 15 seconds. *(Other flop risks: brain-dead AI shooting into walls; matches dragging past 2 minutes with 16 turns.)*
- **Highest-ROI Fixes**: (1) Back territory with a **discrete `48×48` integer grid** stamped via Bresenham segments (zero floating-point leaks!). (2) Resolve loops **at the end of every flick** (no fragile cross-turn dangling ribbons). (3) Power the AI bot with **16–24 headless simulated candidate flicks** maximizing real grid delta.
- **Hard Scope Cap (Tonight — ≤950 JS LOC)**:
  - **BUILD**: 1 birch/linen board + Daily peg/star layout (`#ft=`), 3 pucks/team, **6 turns each** (snappy ~90s matches!), 2P pass-and-flick, 1-engine Easy/Smart sampling Bot, 4×4 emoji turf card.
  - **CUT**: **Persistent cross-turn ribbon snipping**, **"connect-to-friendly-puck" special bridging rule** (stick to *one* unmistakable rule: trail reconnects to own turf OR closes its own loop!), **3 separate AI codepaths**, **3 unlockable wooden board inlays**.

---

### 3. Critter Clues! (`critter-clues`) — **81 / 100 · `GREENLIGHT`**
- **Who clicks it / Habit replaced**: Daily puzzle ritualists (parents, teachers, sharp ages 8–12) riding the viral *Clues by Sam* (`cluesbysam.com` / `r/CluesBySamHelp`), *Murdle*, and *LinkedIn Queens* wave—who get blocked by *Clues by Sam*'s dense English clue paragraphs and 1-puzzle-per-day wall.
- **Market signal**: Live web checks confirm genuine organic Reddit/Thinky Games traction for *pure zero-guess chain-deduction* daily puzzles with corner notes and Wordle-style time/status share cards.
- **Scorecard Evidence**:
  - **Pull `11/15`**: Clean corkboard & enamel pins read cozy, *but* static deduction grids lose impulsive click battles against action/slapstick cards in a crowded arcade. Title slightly risks reading "preschool flashcards."
  - **10s Hook `16/20`**: Starting a `3×3` board with 1 pulsing starter clue lighting up its exact row for an instant chain-flip *CHIME!* works fast—*only if* the icon grammar reads effortlessly without a legend.
  - **Core Peak `16/20`**: Pure "aha!" cascade + forgiving Proof-Guard wobble produces super crisp satisfaction (quiet dopamine, not screaming couch laughs).
  - **D1/D7 `14/15`**: **Best retention loop in the entire slate.** UTC Daily Case + streak calendar + solve time + unlimited practice boards earns a real *tomorrow morning* visit without a single dark pattern.
  - **Share `13/15`**: Spoiler-free emoji status grid + `0 hints` time badge + `#cc=<seed>` exact board link—high group-chat share rate among families/adults.
  - **ROI `11/15`**: Zero physics, *but* the designer's `~690 LOC` underestimates a **guaranteed-unique, zero-guess, non-trivial procedural clue generator** (realistically ~850–900 LOC including automated verification).
- **Triggers Fired**: *Watchlist* — **Hidden Solver Complexity** & **Mild Preschool Framing** (must emphasize *Jam-Jar Whodunit!* mystery beams, not toddler animal cards!).
- **#1 Risk It Could Flop**: **Cryptic icon algebra beats the kids it was built for.** Replacing English sentences with symbols like `⊞ : 3✨`, `👑 = 🍓`, and `🦊 ≠ 🐸` can be *harder* to parse than a 5-word sentence—causing instant tab-close at second 8 if the hover highlight doesn't explain the rule solo. *(Other flop risks: generator silently emitting ambiguous 50/50 boards; dry low-emotion thumbnail.)*
- **Highest-ROI Fixes**: (1) Replace abstract glyphs (`⊞`) with **miniature pictorial icons** (literally draw a tiny 3×3 neighbor dot-box or row-bar + strawberry!). (2) Write a **standalone Node CLI check verifying 365 consecutive UTC seeds** solve purely via step-by-step propagation (zero guessing!). (3) Add dramatic magnifying-glass spotlight beams on `cover.svg`.
- **Hard Scope Cap (Tonight — ≤900 JS LOC)**:
  - **BUILD**: DOM/SVG card-flip board (skip Canvas text bugs!), `3×3` Warmup + `4×4` Daily UTC + Practice toggle, **Proof-Guard**, hover cell-linking, corner pencil dots, Undo, **Pair-Hint magnifier**, emoji share + `#cc=`.
  - **CUT**: **Pairwise `🦊 ≠ 🐸` cross-links**, **multiple wearable traits** (at most *1* binary tag: Crown vs No Crown!), **separate Expert tier**, **cosmetic unlocks**. Strictly **≤4 dead-obvious clue types** in v1 (`Row count`, `Col count`, `Neighbor 3×3 icon`, `All Crowned =`).

---

### 4. Boing Putt! (`boing-putt`) — **80 / 100 · `GREENLIGHT`**
- **Who clicks it / Habit replaced**: Poki/mobile fans of *Golf Zero* (~4.4/5, notorious unskippable retry ads + awkward wall-aim), *Sling Kong*, and *100% Golf* (27,000+ votes) wanting clean 1-gesture trick-shot mini-golf.
- **Market signal**: Evergreen arcade-golf category on Poki/CrazyGames; zero-ad instant `<120ms` retry genuinely eliminates *Golf Zero*'s #1 player complaint.
- **Scorecard Evidence**:
  - **Pull `12/15`**: Mint felt, terracotta toadstools, squinting frog ball, dotted golden arc into flag reads cleanly in 1 second—appealing, though familiar mini-golf fantasy.
  - **10s Hook `18/20`**: One unified drag-anywhere slingshot + live arc off Hole 1's toadstool into the cup delivers an instant *BOING-PLOP!* inside 5 seconds.
  - **Core Peak `16/20`**: Chaining bumpers in 0.2× slow-mo re-sling for `×5 BANK!` is awesome and clip-worthy; drops off slightly if holes turn finicky or repetitive.
  - **D1/D7 `12/15`**: Daily 3-Hole Cup (`#bp=`) + bank-chain bests + ghost-arc chase work cleanly *provided* Daily holes are genuinely fun and completable.
  - **Share `11/15`**: Cup emoji card (`🟢×3 🟡×2 🔵×5`) + `#bp=` seed works, though solo golf scores spread less organically than Wordle grids or 2P couch games.
  - **ROI `11/15`**: GamePad **already hosts 2 physics games** (*SnapJar*, *Oops Express!*), so a 3rd physics build only justifies time if collision math stays dead simple and spotless.
- **Triggers Fired**: *Watchlist* — **Procedural Daily Hole Tuning Risk** (naive random holes produce impossible/boring duds!).
- **#1 Risk It Could Flop**: **Inaccurate trajectory preview or cheap wall-clips.** Players forgive physics jank in comedy rigs (*Oops Express!*), never in precision golf. If the dotted line lies by 5 pixels or the Daily Cup serves an unplayable hole, players close the tab instantly. *(Other flop risks: bullet-time trigger feeling clumsy on touch; overlapping SnapJar's bouncy-orb vibe slightly.)*
- **Highest-ROI Fixes**: (1) Drive the dotted preview by running the **exact physics step function headless**—100% truthful bounces! (2) Build the Daily 3-Hole Cup from **12–16 vetted hole templates** with safe jitter (never pure random geometry). (3) Keep a generous magnetic cup-lip catch radius.
- **Hard Scope Cap (Tonight — ≤850 JS LOC)**:
  - **BUILD**: Axis-aligned rects + circular toadstool bumpers + 1 water bounce-back hazard + **Dewdrop Re-Sling Rings** + forgiving cup lip + ghost arc + **6 handcrafted holes** + template-based Daily 3-Hole Cup + `#bp=`.
  - **CUT**: **Spinning brass pinwheels**, **sticky moss Velcro pads**, **angled curved slopes**, **holes 7–9**, and **4 unlockable critter skins** (ship only the ultra-expressive Frog ball!).

---

### 5. Pebble Isle (`pebble-isle`) — **79 / 100 · `GREENLIGHT`**
- **Who clicks it / Habit replaced**: Cozy diorama fans & parent bookmarks craving a browser-instant *Dorfromantik* (prototype is desktop-download only; commercial sits paid on Steam) with gentle goals that *Townscaper*'s blank WebGL demo lacks.
- **Market signal**: **Genuine market white space**—live web checks confirm Poki & CrazyGames feature color-stackers (*Hexa Sort*, *Hexa Stack*, *Hex FRVR*), **NOT** a crisp, ad-free HTML5 *Dorfromantik*-style living island builder!
- **Scorecard Evidence**:
  - **Pull `14/15`**: Turquoise lagoon, terracotta cottages, puff pines, spinning windmill, gulls—gorgeous gallery contrast against every arcade tile in `data/games.json`.
  - **10s Hook `16/20`**: Magnetic hex snap + golden seam pips + rising marimba chord + water ripple delivers instant calm click-joy inside 5 seconds.
  - **Core Peak `14/20`**: Honest distinction: *soothing groove*, NOT a high-adrenaline "scream with friends" peak. Warm and charming, rarely frantic or hilarious for high-energy 8–10-year-olds.
  - **D1/D7 `13/15`**: Daily 30-tile Island Seed + Endless Breeze zen mode creates real bookmarkable daily calm-ritual appeal.
  - **Share `12/15`**: `#pi=<snapshot>` opening a friend's actual built island + Emoji Postcard hits the *Townscaper* cozy-screenshot impulse nicely.
  - **ROI `10/15`**: Art-craft dependency is real—ugly flat polygons kill a cozy diorama dead—and **curving canal bitmask seams** + zoom/pan + `#pi=` serialization push realistic LOC to **1,050–1,350** without firm cuts. Note *SproutLab* already occupies `Sandbox` (though falling-sand ≠ hex-builder!).
- **Triggers Fired**: *Watchlist* — **Art-Polish Dependency & Canal-Seam Complexity**; Chromebook right-click rotate friction.
- **#1 Risk It Could Flop**: **Rushed "programmer-art" visuals + too sleepy for bored kids.** Cozy builders sell 80% on bevel depth, warm shadows, and tactile marimba polish; rushed hex art breaks the thumbnail promise instantly. *(Other flop risks: awkward trackpad rotation; players getting stuck on exact-count quests.)*
- **Highest-ROI Fixes**: (1) **Kill curving canals**—use 3 bold, zero-seam edge biomes (`Meadow`, `Pine`, `Village`) + lagoon border (cuts art/matching bugs in half!). (2) Make quests **`≥ N` connected tiles** (never punishing exact-count). (3) Support **click-same-slot-to-rotate** + big on-screen Rotate / Place `✓` pill (zero right-click reliance!).
- **Hard Scope Cap (Tonight as Conditional #5 — ≤950 JS LOC)**:
  - **BUILD**: 3 edge biomes (`Meadow`, `Pine`, `Village`), extruded 2.5D bevel hexes, `≥ N` Quest Bubbles, `6/6 PERFECT!` windmill bloom, Undo, Classic 30-tile Daily Seed + Endless Breeze toggle, compact `≤40`-tile `#pi=` snapshot link.
  - **CUT**: **Canal streams & animated rowboats**, **pinch/free zoom camera** (auto-fit bounding box dynamically!), **unlockable water tints**, **animated gulls/smoke polish bloat** until core tiles look postcard-crisp.

---

### 6. Bloop Blitz! (`bloop-blitz`) — **76 / 100 · `PIVOT / CUT SCOPE`** *(Deferred to Wave 2)*
- **Who clicks it / Habit replaced**: *Dumb Ways to Die* (HTML5 *DWTD2* already lives on CrazyGames with heavy ads) and *WarioWare* itch.io microgame fans looking for slapstick speed runs safe for ages 8–10.
- **Market signal**: Proven viral genre, ad-removal genuinely elevates the 30s run rhythm—*but* *Dumb Ways to Die 2* is already free in browsers.
- **Scorecard Evidence**:
  - **Pull `14/15`**: Explosive canary/magenta comic starburst + Pip-Pop toaster + **`BOOP!`** ink stamp pops loudly in any grid.
  - **10s Hook `17/20`**: Instant `POP!` → `NICE!` → faster BPM inside 8 seconds—great cold start.
  - **Core Peak `18/20`**: High-BPM panic + silly pie-splat fails create top-tier laugh-out-loud moments beside a friend.
  - **D1/D7 `10/15`**: With only 12 static microgames, novelty evaporates within **5 minutes**—pure reflex grind after memorization (whereas real *WarioWare* ships 200!).
  - **Share `11/15`**: Hot-seat laughs are real; emoji reel (`🟢🟢⭐🔴 · 164 BPM`) is mildly fun, not sticky.
  - **ROI `6/15`**: **Disqualifying tonight.** Pitch estimates `380 LOC` for **12 bespoke microgames** (**~31 lines per microgame** including art, animation, win/fail states, and mouse+touch+keyboard inputs!). Real bug-free build = **1,800–2,400+ LOC** and extreme QA risk (`HUSH!` trackpad jitter, `ZIP!` unwinnable at 168 BPM).
- **Triggers Fired**: **AUTO-TRIGGER: `HIGH SCOPE / LOW ROI` (>1,200 realistic LOC before core wrapper & 4–6 gags are proven razor-sharp).** Per rubric, triggers override a 76 raw score → **`PIVOT / CUT SCOPE`**.
- **#1 Risk It Could Flop**: **Rushed, unfair microgame timing kills the genre instantly.** *WarioWare* only works when every 4-second gag feels immaculate across mouse, touch, and keyboard; 12 rushed gags feel cheap and broken. *(Other flop risks: fast memorization fatigue; weak distinction vs free HTML5 Dumb Ways to Die 2.)*
- **Highest-ROI Pivot (Wave 2)**: Cut **12 gags → 6 ultra-polished, 1-pointer gags** (`POP`, `BOOP`, `CATCH`, `HIDE`, `SQUIRT`, + Boss `BOUNCE`) first, verify **all 6** pass 168 BPM stress-tests on mouse/touch/keyboard, *then* expand to 12 in a follow-up sprint.
- **Hard Scope Cap**: **DO NOT BUILD TONIGHT.** Wave 2 dedicated sprint, **≤1,400 LOC for 6 tight gags** (never 12 in 800!).

---

### 7. Tiara Bandit (`tiara-bandit`) — **68 / 100 · `PIVOT / CUT SCOPE`** *(Deferred to Wave 2)*
- **Who clicks it / Habit replaced**: Coolmath's *Bob the Robber* fans (4.7/5, hundreds of thousands of votes) and *Tiny Heist* itch.io players.
- **Market signal**: Strong stealth category demand, **but** *Bob the Robber* is already free, web-native, beloved, and far deeper in content than an 8-room slice.
- **Scorecard Evidence**:
  - **Pull `14/15`**: Barnaby peeking out of a cardboard box beside a glowing Cheese Tiara and snoring pigeon cone is arguably the most charming *character* pitch in the slate.
  - **10s Hook `14/20`**: 4 competing verbs on frame 1 (move, `Shift` tip-toe vs sound ripples, `Space` box hide, `E` cheese decoy) slow cold-start intuition.
  - **Core Peak `14/20`**: Soft 0.4s bonk-back removes real chase panic; cute gag once, flattens into low-stakes repetition fast.
  - **D1/D7 `10/15`**: 8 compact rooms = **4–6 minutes total**; procedural stealth Daily Vaults notoriously emit boring or broken sightlines.
  - **Share `9/15`**: Speedrun emoji card (`00:21.4 · Ghost!`) lacks broad kid-to-kid viral pull; zero 2P mode.
  - **ROI `7/15`**: Wall-occluded 2D raycast cones + guard investigation AI + decoy pathing + short/far touch-drag disambiguation + 8 handcrafted rooms + Daily Vault generator = **1,400–1,800 real LOC** (pitch claims 800).
- **Triggers Fired**: **`High Scope / Unproven Core`** + **`Weak Retention vs. Incumbent (*Bob the Robber*)`**.
- **#1 Risk It Could Flop**: **Corner-clipping raycast bugs + zero-tension brute-forcing.** Players either rage at sneaky cone bugs or sprint through all 8 rooms in 5 minutes via forgiving 0.4s bonks and never return. *(Other flop risks: procedural Daily Vault failing design quality; touch drag-speed misfires.)*
- **Highest-ROI Pivot (Wave 2)**: Strip down to a **2-verb Red-Light/Green-Light heist toy** (**Move + Hold-Box-Freeze**), swap polygon raycasts for **crisp tile-grid sightlines** (`<60 LOC`), and cut procedural Vaults until 8 handcrafted rooms prove hilarious.
- **Hard Scope Cap**: **DO NOT BUILD TONIGHT.** Wave 2 prototype capped at **≤900 LOC, 2 verbs, 1-room comedy test first**.

---

### 8. Pole-Pop! (`pole-pop`) — **54 / 100 · `KILL / ARCHIVE`**
- **Who clicks it / Habit replaced**: *Cut the Rope* (8.9/10 across ~150k CrazyGames votes) and *Incredible Machine* contraption puzzle fans.
- **Market signal**: *Cut the Rope* dominates this exact browser itch free on CrazyGames & mobile with unmatched character charm (*Om Nom*); magnet-diagram puzzles skew niche/academic rather than broad viral fun.
- **Scorecard Evidence**:
  - **Pull `9/15`**: Dry-erase white enamel board with `N/S` horseshoes reads like a **7th-grade science worksheet**, not an instant-click arcade toy.
  - **10s Hook `12/20`**: Forces players to parse magnetic attraction/repulsion + curved vectors + snip-pin `GO!` + mid-flight Gravity Flip (`Space`). Inverse-square curves regularly surprise players poorly.
  - **Core Peak `13/20`**: Clever *once* when a 3-star curve lands; more often fails into confusing perpetual orbits rather than funny chaos.
  - **D1/D7 `7/15`**: 12 static levels = ~12 minutes, done. Promising a "Daily Contraption Seed" for sensitive dipole orbits without a heavy Monte Carlo solver is unrealistic.
  - **Share `6/15`**: `⭐⭐⭐ (1 Flip!)` star strip has near-zero organic sharing pressure; strictly solo.
  - **ROI `7/15`**: Sub-stepped clamped-dipole solver + orbit-trap edge cases + tuning 12 physics levels + *already having 2 Physics originals* (`SnapJar`, `Oops Express!`) = **worst ROI in the entire slate**.
- **Triggers Fired**: **FATAL: `"Played Once, Done Forever"`** (12 static puzzles, unrealistic Daily claim) + **`Weak Demand/Differentiation vs. Cut the Rope`** + **`Portfolio Saturation (3rd Physics title)`**.
- **#1 Risk It Could Flop**: **Worksheet aesthetics + chaotic orbit jank + zero reason to reopen tomorrow.** Players click *Cut the Rope* instead—or bounce back to GamePad's own *SnapJar*. *(Other flop risks: fragile level tuning; zero social loop.)*
- **Redirect Focus**: **Archive permanently.** Put 100% of physics investment into **`boing-putt`** (way higher 10s feel & cleaner circle-bounce math) and ongoing polish on featured **`SnapJar`**.

---

## Ranked Top 5 Build Tonight Shortlist (Safe Core 4 + Conditional #5)

*Re-ordered vs. the designer's proposal to put **lowest bug risk + highest thumbnail pull + maximum breakout virality** up front.*

1. **`bento-belt` — Bento Belt! (`Action` · `1–2P` · `16:10` · ≤850 JS LOC)**
   - **Why #1 Tonight**: Highest click-pull (`15/15`), zero physics/solver risk, instant 2P couch laughter, upgrades GamePad's starter-heavy `Action` row immediately, and *ships cleanly* once drag-and-drop & chili-swipe are cut.
2. **`critter-clues` — Critter Clues! (`Deduction` · `1P` · `1:1` · ≤900 JS LOC)**
   - **Why #2 Tonight**: Strongest **D1/D7 Daily Ritual** (`14/15`) and family group-chat share card, zero physics bugs, fills GamePad's empty `Deduction` shelf—*ship ONLY with ≤4 dead-obvious pictorial clue types + automated 365-seed proof test!*
3. **`flick-turf` — Flick Turf (`Strategy` · `1–2P` · `1:1` · ≤950 JS LOC)**
   - **Why #3 Tonight**: Highest **organic 2P viral ceiling** (`15/15` share) and highest orthogonality (`92/100`), zero keyboard crowding—placed #3 strictly so the builder allocates full attention to the **`48×48` integer grid + Bresenham loop-fill + sampling Bot** (skip dangling ribbons & puck-bridging!).
4. **`boing-putt` — Boing Putt! (`Sports` · `1P` · `16:10` · ≤850 JS LOC)**
   - **Why #4 Tonight**: Opens `Sports` with instant 3-second thumb joy and clean Daily Cup chasing—*strictly* rects + toadstool circles + Dewdrop re-sling + exact headless preview + 6 holes + template Daily Cup (zero pinwheels/Velcro/slopes!).
5. **`pebble-isle` — Pebble Isle (`Sandbox` · `1P` · `16:10` · ≤950 JS LOC) — *Conditional #5***
   - **Build #5 ONLY if #1–#4 pass smoke tests cleanly and energy remains for crisp visual polish.** Fills the genuine HTML5 *Dorfromantik* white-space gap with museum-grade calm appeal—**cut canals**, enforce `≥ N` quests, and use click-to-rotate so nothing feels rushed.

### Portfolio Balance & Overnight Build Budget Summary
- **Categories Added**: `Action` · `Deduction` · `Strategy` · `Sports` *(+ cozy `Sandbox` #5)* — **zero overlaps** with live `Music` / `Physics` / falling-sand titles.
- **Player Mix**: **2 × `1–2P` local couch hits** + **2–3 × `1P` Daily-seed habits** (covers *both* classroom/couch virality AND tomorrow-morning retention!).
- **Total Realistic JS Cap**: **~3,550 LOC** for the Core 4 *(~4,500 LOC with #5)* — tight, zero external CDNs, 60 FPS Chromebook-safe, testable overnight.
- **Wave 2 Parking Lot**: **`bloop-blitz`** (rebuild as 6 tight gags first) & **`tiara-bandit`** (2-verb tile-LOS prototype first).
- **Cut Permanently**: **`pole-pop`**.
