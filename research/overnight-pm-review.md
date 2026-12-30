# GamePad Overnight PM Review & Acceptance-Criteria Spec

> **Reviewer**: Product Manager (Ages 8–10 UX, First-10-Seconds, Scope & Fairness)
> **Source Reviewed**: [`research/overnight-8-concepts.md`](./overnight-8-concepts.md), [`research/overnight-candidates.json`](./overnight-candidates.json), [`data/games.json`](../data/games.json)
> **Empirical Repo Benchmark (`wc -l games/*/game.js`)**: `oops-express` shipped cleanly at **`731` LOC**; recent feature-rich originals blew past the `850` LOC cap (`beatbox-barn` `1,059`, `sprout-lab` `1,439`, `song-tide` `1,785`, `snap-jar` `2,085`). **Every scope cut below exists to keep tonight's builds strictly `<850` JS LOC *and* genuinely playable by an 8-year-old with zero prose.**

---

## 1. Executive Portfolio Verdict (All 8 Concepts)

| Rank | Concept (`slug`) | Category / Players / Ratio | 5s Cold-Start (No Prose) | Control Load | Fairness / Colorblind Risk | Realistic v1 JS LOC | PM Verdict |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **#1** | **Critter Clues!** (`critter-clues`) | Deduction · 1P · `1:1` | **FIX** (drop `R2`/`C3` + add tap-to-highlight) | **Pass** (3–4) | **FIX** (Proof-Guard vs mashing, spoiler bug, SVG paws) | `700–810` | **GREENLIGHT — Tonight #1** |
| **#2** | **Flick Turf** (`flick-turf`) | Strategy · 1–2P · `1:1` | **FIX** (open-trail rule & Turn-1 preview) | **Pass** (1–3) | **FIX** (Gold Star wording, hatch/dot patterns) | `730–830` | **GREENLIGHT — Tonight #2** |
| **#3** | **Boing Putt!** (`boing-putt`) | Sports · 1P · `16:10` | **FIX** (teach Re-Sling on Hole 2) | **Pass** (1–2) | **FIX** (yellow-on-cream dots, red/green mushroom contrast) | `710–820` | **GREENLIGHT — Tonight #3** |
| **#4** | **Bento Belt!** (`bento-belt`) | Action · 1–2P · `16:10` | **Pass** (strongest icon bubble) | **TRIM** (9–10 zones → 6) | **FIX** (red/green snacks, unstamped tray rule, 2P multi-touch) | `740–840` | **GREENLIGHT w/ Trim — Tonight #4** |
| **#5** | **Pebble Isle** (`pebble-isle`) | Sandbox · 1P · `16:10` | **FIX** (ghost ring + auto-fit board) | **TRIM** (cut pan/zoom) | **FIX** (meadow vs pine green, `>=` quest count not `==`) | `720–830` | **GREENLIGHT w/ Trim — Runner-Up #5** |
| — | **Bloop Blitz!** (`bloop-blitz`) | Arcade · 1P · `4:3` | **FAIL** (`HUSH!` / `BOOP!` text + mode switches) | **FAIL** (6 hidden gestures) | **FAIL** (passive-win `HUSH!`; 31 LOC/gag is unrealistic) | `1,100+` | **DEFER → Wave 2 (`PIVOT / CUT`)** |
| — | **Tiara Bandit** (`tiara-bandit`) | Stealth · 1P · `16:10` | **MIXED** (`Shift` tiptoe + `E` decoy hidden) | **FAIL** (4+ verbs on touch) | **RISK** (raycast/box cheese, muted sound ripples) | `1,150+` | **DEFER → Wave 2** |
| — | **Pole-Pop!** (`pole-pop`) | Physics · 1P · `4:3` | **FIX** (steel marble vs `N/S` science bug) | **MIXED** (plan + twitch) | **RISK** (unverified procedural Daily physics!) | `1,100+` | **DEFER → Wave 2** |

**Gallery Cadence Win**: Live `data/games.json` has zero `1:1` square tiles and zero `Deduction`, `Strategy`, or `Sports` titles. Building #1 (`1:1`), #2 (`1:1`), #3 (`16:10`), #4 (`16:10`)—plus optional #5 (`16:10`)—maximizes visual contrast and fills 3–4 open shelves with zero overlap.

---

## 2. Brutal PM Audit — All 8 Concepts (Exact Red Flags & Fixes)

### 1. Boing Putt! (`boing-putt`) — **GREENLIGHT (Tonight #3)**
- **Cold-start (5s)**: Drag-back slingshot works in 1 second. **Red flag**: Nothing teaches mid-air **Dewdrop Re-Sling** without words, and a kid tapping impatiently mid-roll could trigger slow-mo by accident.
  - **Fix**: Hole 1 is a pure 1-drag toadstool bank into the cup (instant win!). Hole 2 places a pulsing Dewdrop Ring mid-arc with a radial ring + animated pull-chevron icon showing mid-air drag.
- **UI restraint**: Keep visible play controls to **canvas slingshot drag + 3 utility icons (`R` Retry, `M` Mute, `Holes/Daily`)**. Zero power sliders or spin toggles.
- **Colorblind / Contrast**:
  - **BUG** ([lines 25, 48](./overnight-8-concepts.md#L25)): *"lemon brass `#f5c542`"* trajectory dots over *"cream `#fbf7ee`"* fail contrast! Give dots a dark `#2d4a3e` outline or use terracotta/espresso dots with cream halos.
  - **BUG** ([line 45](./overnight-8-concepts.md#L45)): Red-cap toadstools on mint felt risk deuteranopia blending. Add thick dark ink outlines, high-contrast white polka dots, and a pulsing white bounce halo.
- **Passive-win / Frustration check**: Cap water-trough penalty at **+1 stroke** (auto-bounce back to previous launch point—never infinite water loop). Require drag `>= 10px` before firing so accidental taps do not waste a stroke. Slow-mo Re-Sling requires a **shrinking circular timer halo** + subtle vignette for muted play.
- **Cut for `<850` LOC**: Cut spinning brass pinwheels, sticky moss Velcro pads, and 4 unlockable ball skins ([lines 45, 55](./overnight-8-concepts.md#L45)). Ship **1 ultra-expressive Frog ball**, felt walls, terracotta blocks, toadstool bumpers, Dewdrop Rings, water trough, and magnetic cup.

### 2. Bento Belt! (`bento-belt`) — **GREENLIGHT w/ Trim (Tonight #4)**
- **Cold-start (5s)**: Pure picture bubbles (`[🍙][🐙][🍓]`) are the fastest cold-start metaphor in the entire slate.
- **Control overload (CRITICAL)**: Pitch stacks **6 snack bins + Belt-Flip + Stamp-Lid + Hamster discard + Sneezing Dragon Chili flick** = **9–10 interactive zones** ([lines 94–95, 105](./overnight-8-concepts.md#L94)). That breaks the 3–4 primary control ceiling on Chromebooks/tablets and cannot fit cleanly inside `760 LOC`.
  - **Fix**: Ship **4 unmistakably shaped snack bins** in v1 (`Onigiri` triangle, `Octo-Sausage` round tentacled, `Star Tamago` 5-point star, `Berry Mochi` heart-oval) + **2 lever buttons** (`Flip Belt` + `Stamp`). Tap a wrong filled slot directly inside the tray to toss it to the hamster (contextual, no separate trash button).
- **Colorblind / Contrast**:
  - **BUG** ([line 94](./overnight-8-concepts.md#L94)): Matcha green (`#59b56c`) vs cherry red (`#e84855`) invites red-green confusion. Every snack must be legible by **silhouette alone**, and matched vs mismatched slots must use **✓ teal-blue check** vs **✗ amber-striped shake** (not red/green border flashes).
- **Fairness / Passive-win / Ambiguity**:
  - Unstamped tray reaching the exit is undefined in the pitch! **Lock rule**: Completed/incomplete tray hitting the right rubber bumper **bounces back once** with a wobbling `!` ring; exiting a **second time** costs **1 Heart** (`3` hearts total; shift ends cleanly when hearts hit `0` or timer hits `0`).
  - Slamming **Stamp** on an incomplete tray **must NOT score or clear the tray** — gentle rubber bounce + amber flash on the missing dotted slot(s).
  - **2P Ergonomics**: Split **1P keys (`1–4` bins, `F`/`Shift` flip, `Space` stamp)** and **2P keys (P1: `Q/W` + `A` flip; P2: `O/P` + `Enter` stamp — with `e.preventDefault()` on `Enter`/`Space`!)**. On tablets, pin P1 bins bottom-left and P2 bins bottom-right using **multi-touch `pointerId` tracking** and `touch-action: none` so simultaneous taps never drop!
- **Cut for `<850` LOC**: Cut Sleepy Sloth, Sneezing Dragon Chili flick, Endless Chill, unlockable aprons/boxes, and full 6-item drag-and-drop requirement ([lines 94, 103](./overnight-8-concepts.md#L94)). Keep **tap-to-drop** instant (optional drag bonus only if LOC allows), **60s 1P Rush**, **60s 2P Co-op**, and **Daily Seed (`#bb=`)**.

### 3. Bloop Blitz! (`bloop-blitz`) — **DEFER → Wave 2 (`PIVOT / CUT SCOPE`)**
- **Cold-start failure**: Pitch calls 1-word verbs "zero-reading" ([line 142](./overnight-8-concepts.md#L142)), yet `HUSH!` ("stop moving when dragon peeks!", [line 152](./overnight-8-concepts.md#L152)) and `BOOP!` ("avoid the awake goat") require English comprehension *plus* negative rules under a 4s fuse.
- **Hidden control switching**: Pitch claims a "universal one-verb deck," but its 12 gags mix **6 distinct gestures**: tap targets (`POP!`), horizontal slide (`CATCH!`), drag-onto-target (`HIDE!`), L/R balance (`BALANCE!`), **do nothing** (`HUSH!`), track-swipe (`ZIP!`), rapid-tap (`SQUIRT!`).
- **Passive-win bug**: Doing literally nothing beats `HUSH!`.
- **LOC reality check**: `380 LOC / 12 microgames = ~31 LOC per gag` (compare `neon-snake` at `476 LOC` for 1 game). Cannot ship with quality polish tonight.
- **Wave 2 Fix**: Cut v1 to **6 gags**, add **giant animated gesture icons** (hand-tap / drag-arrow / slide-arrows), replace `HUSH!` with an active `HOLD!→RELEASE!`, and budget `1,100+` LOC.

### 4. Flick Turf (`flick-turf`) — **GREENLIGHT (Tonight #2)**
- **Cold-start (5s) — CRITICAL AMBIGUITY**: Pitch contradicts itself: *"When the trail crosses your own turf—or snaps cleanly into another friendly puck—the entire enclosed polygon flood-fills"* ([line 202](./overnight-8-concepts.md#L202)) AND *"First flick always captures something"* ([line 209](./overnight-8-concepts.md#L209)). What if a puck stops in neutral linen without crossing turf?
  - **Locked v1 Rule**:
    1. While aiming, draw **both** a 1-bounce dotted trajectory preview **and** a faint shimmering **projected capture preview** if that shot closes a loop to your turf or another friendly puck!
    2. Turn-1 layout places P1's Fox pucks so a slight angled bank off a wall/teammate immediately lights a **big glowing `~12–18%` projected wedge**.
    3. Unclosed chalk ribbons **stay visible as dashed "stitch" trails** on the board until (a) a friendly puck crosses/connects them (`SNAP!` flood-fill!), OR (b) an enemy puck hits the puck or crosses the open trail (`SNIP!` dust puff, clears open tail only—never deletes locked turf!).
- **Rule wording bug**: Line 202 says *"bounces them onto `2×` Gold Star Pegs"*—bouncing an *opponent* onto a bonus peg helps them! **Lock rule**: Gold Star Pegs award **`+4%` instant star burst (or double next turn's capture)** strictly to **the team of the puck that strikes it**.
- **Colorblind safety**: Coral (`#f25c54`) vs Cobalt-Teal (`#1f7a8c`) already passes deuteranopia cleanly—add **diagonal stripes (`///`) on Coral turf + polka dots (`•••`) on Cobalt turf** and distinct **Fox ear / Penguin head silhouettes** on pucks so grayscale play stays 100% crisp.
- **Fairness / Pacing**: Cancel flick if drag `< 12px` (no accidental turn burn). Force smooth settle clamp by `3.2s` max slide time (no endless rolling). **AI Bot** eval runs `<300ms` with a `400ms` telegraph aim ring before shooting.
- **Cut for `<850` LOC**: Cut 3rd AI tier (`Snapper Crab`) and 3 wooden board inlays. Ship **2 AI tiers (`Bumpy Bear`, `Sly Owl`) + `2P Pass-and-Flick`**, 1 Birch & Linen board with Daily seeded pegs/stars, and `64×64` exterior-BFS flood-fill with **swept line sampling** so fast pucks never tunnel through ribbons.

### 5. Tiara Bandit (`tiara-bandit`) — **DEFER → Wave 2**
- **Cognitive load & touch clutter**: Move + **hold `Shift` tip-toe** + **`Space` box disguise** + **`E` cheese decoy** = 4 overlapping verbs on mobile/Chromebook.
- **Muted-play risk**: `audioRole: "cue-assist"` ([`overnight-candidates.json`](./overnight-candidates.json)) relies on hearing footsteps/decoy squeaks unless concentric ripple rings + dotted guard hearing halos are rock solid.
- **Colorblind risk**: Cream / amber / coral sightline cones ([line 257](./overnight-8-concepts.md#L257)) require distinct edge dashes + `?`/`!` icons inside the head/cone.
- **LOC & exploit risk**: 2D wall-occluded raycasting + box-inside-alert edge cases + 8 tuned stealth rooms + Daily Vault generator will easily exceed `1,150 LOC`. Save for Wave 2 (simplify to auto-tiptoe near guards + Box + 1 Decoy).

### 6. Critter Clues! (`critter-clues`) — **GREENLIGHT (Tonight #1)**
- **Cold-start (5s) — CRITICAL LITERACY FIXES**:
  - **BUG** ([lines 306–307](./overnight-8-concepts.md#L306)): **`R2` and `C3`** read like Excel coordinates—not kid-friendly zero-text! Replace with **tiny mini-grid strip icons** (3×3 or 4×4 mini-dots highlighting the exact row or column in gold) — zero letters!
  - **BUG** ([line 308](./overnight-8-concepts.md#L308)): `⊞` is ambiguous (4 orthogonal vs 8 including diagonals? Includes self?). Replace with an **8-dot hollow-center ring icon** AND illuminate the exact surrounding cells with gold brackets when selected!
  - **BUG** ([line 311](./overnight-8-concepts.md#L311), [line 348](./overnight-8-concepts.md#L348)): **"Hover / Focus any clue card" fails on touchscreens!** Lock interaction contract:
    - **Tap revealed card** → pins/highlights all referenced cells in warm gold (tap again to unpin).
    - **Tap unrevealed card** → applies active stamp pill (`Clean ✓` / `Jam ●` / optional `?` mark).
    - **Desktop hover** on revealed card previews highlights instantaneously without stealing pin.
- **Passive-win / Trial-and-error exploit**: If Proof-Guard only blocks *wrong* guesses, kids mash `Clean` then `Jam` and flip every card blindly! **Lock rule**: Proof-Guard checks **logical provability via unit propagation**—even tapping the *true* state on an **unforced** card wobbles (`?`), leaves the card hidden, and increments the guess/wobble counter (`🟨` on share card instead of `🟩`!). Hint (`H` / Magnifier) spotlights **only the 1–2 proving clue cards** (never auto-flips the answer).
- **Spoiler bug in share card** ([lines 328–330](./overnight-8-concepts.md#L328)): Example printed `✨🍓✨🍓` right above the note saying spoiler-free `🟩`/`🟨`! **NEVER print `✨`/`🍓` in clipboard text.** Print strictly accuracy tiles (`🟩` first-try proof, `🟨` hint/wobble) + time + seed!
- **Colorblind & OS-emoji consistency**: Yellow `✨` on cream linen (`#faf6ef`) has weak contrast and OS emoji glyphs differ across ChromeOS/macOS/Windows. Draw **custom crisp SVG/Canvas badges**:
  - **Clean-Paws**: Robin-Sage circle + dark border + bold white **checkmark paw (`✓`)**.
  - **Jam-Hands**: Jamberry scalloped badge + dark border + **berry-dot splat paw (`●`)**.
- **Clue grammar cap for Tonight**: Ship **4 crystal-clear types** — (1) Row count (mini-grid strip), (2) Col count (mini-grid strip), (3) 8-Neighbor count (hollow-center ring), (4) Trait/Hat rule (`ALL [👑] → [●]` or `[✓]`). **Hold `≠` / pair-equality** for Wave 2 / optional Expert toggle so 8-year-olds never parse 5 grammars in 10 seconds!
- **Guaranteed generator gate**: Must pass a **500-seed Node test** proving 100% deterministic zero-guess unit-propagation solvability in `<25ms` avg per `4×4` board!

### 7. Pole-Pop! (`pole-pop`) — **DEFER → Wave 2**
- **Scientific honesty bug** ([line 367](./overnight-8-concepts.md#L367)): Pitch calls Gimble a **"chrome-marble hamster"** reacting oppositely to `N` and `S` magnets. Real steel/chrome is attracted to *both* poles! Curious 9–10-year-olds will catch that immediately. Fix in Wave 2 by giving Gimble an explicit **painted `N` pole cap/visor** (or reframing poles cleanly as Pull vs Push coils).
- **Scope/tuning trap**: Inverse-square dipole tuning + 12 levels + **"verified Daily Contraption generator"** risks unsolvable daily physics puzzles and `>1,100 LOC`. Defer to Wave 2.

### 8. Pebble Isle (`pebble-isle`) — **GREENLIGHT w/ Trim (Runner-Up #5)**
- **Frustration bug** ([line 421](./overnight-8-concepts.md#L421)): Quest Bubbles requiring *"that **exact** connected count"* punish kids who accidentally attach 1 extra tree! **Lock rule**: Quests complete at **`>= N` connected tiles** (at least `N`), never `== N`!
- **Colorblind trap**: Meadow green vs Pine dark-green ([line 418](./overnight-8-concepts.md#L418))! Every edge wedge needs **unmistakable silhouette geometry**: Meadow = bright flat daisies/dots, Pine = spiky dark evergreen triangles, Cottage = terracotta peaked roofs + chimney, Canal = curving white-foam brook ribbon.
- **UI & scope bloat**: Pitch adds 5 desktop rotation binds + `WASD`/Arrow camera pan + touch pinch-zoom + 2 water-tint unlockables ([lines 431, 433](./overnight-8-concepts.md#L431)). **Cut pan/zoom completely!** Fit a fixed **radius-3 archipelago (`37` hex slots)** cleanly inside `16:10` with responsive auto-scaling—zero lost tiles, zero pinch bugs, saves `~120 LOC`!
- **Touch clarity** ([line 449](./overnight-8-concepts.md#L449)): Two-step touch confirm needs a visible **circular `↻` rotate ring around the ghost** + bold green **`✓` Place pill** beside it (never silently ignore a tap or auto-drop unexpectedly).

---

## 3. Tonight's Top 5 — Locked v1 Spec & Hard Cut Lists

| # | Game | Controls Visible During Play (Max 4) | Star / Win-Loss Thresholds (Exact Numbers) | Hard Cut List (**DO NOT BUILD TONIGHT**) |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Critter Clues!** | 1. Card grid (tap revealed=pin, hidden=stamp)<br>2. Stamp pills (`✓ Clean` / `● Jam`)<br>3. `Hint` magnifier<br>4. `Undo` (`Z`) + top `R`/`M` | **Loss**: None (cozy zero-fail).<br>**1★**: Case Closed (`>=1` hint/wobble)<br>**2★**: `<= 2` wobbles, `0` hints<br>**3★**: **`0` wobbles & `0` hints** (all `🟩`) | `R2`/`C3` letters, `≠` pair clues in v1, OS-dependent emoji badges, story prose, >2 grid sizes (`3×3` Warmup & `4×4` Daily/Practice only), login/accounts |
| **2** | **Flick Turf** | 1. Drag any friendly puck (auto-selected ring)<br>2. Mode pill (`1P Bear` / `1P Owl` / `2P`)<br>3. `R` Rematch<br>4. `M` Mute | **Turns**: `8` per side (`16` total) OR **instant `>= 60%` sweep**.<br>**Win**: Higher `%` turf (tie = golden draw rematch).<br>**1★**: Win match · **2★**: Win `>= 55%` · **3★**: Instant `>= 60%` sweep or `>= +20%` margin | 3rd bot (`Snapper Crab`), 3 board inlays, simultaneous keyboards, online lobbies, eliminations, permanent turf erasure on snip |
| **3** | **Boing Putt!** | 1. Unified drag slingshot (ground + mid-air re-sling)<br>2. `Holes / Daily` drawer<br>3. `R` Instant retry<br>4. `M` Mute | **Per Hole (`9` holes + `3`-hole Daily Cup)**:<br>**1★**: Sink ball (`any` strokes, soft cap `8` resets hole choice)<br>**2★**: `<= Par`<br>**3★**: **`<= Par - 1` OR `>= 3×` bank chain sink** | Spinning brass pinwheels, sticky moss Velcro pads, 4 unlockable ball skins, power sliders, spin controls, blind off-screen cups |
| **4** | **Bento Belt!** | 1. `4` large Snack Bins (`1–4` / `Q,W` + `O,P`)<br>2. `Flip Belt` (`F`/`Shift` / `A`)<br>3. `Stamp Lid` (`Space` / `Enter`)<br>4. Top `R`/`M` + `1P`/`2P` | **Hearts**: `3` (miss = tray exits right edge *twice*).<br>**Timer**: `60s` shift.<br>**Fail**: `0` hearts (honest retry card).<br>**1★**: `>= 4` boxes · **2★**: `>= 8` boxes (`>= 75%` Golden Bell or accuracy) · **3★**: `>= 12` boxes & `>= 2` hearts left | 6 snack bins, Sleepy Sloth, Sneezing Dragon Chili flick, Endless Chill, unlockable aprons/trays, separate Trash button, ungrouped mobile buttons |
| **5** | **Pebble Isle** *(Runner-Up)* | 1. Hex board tap/hover slot<br>2. `↻ Rotate` (`Q`/`E`/`Right-Click`)<br>3. `✓ Place` (touch confirm)<br>4. `Undo` (`Z`) + `Stack/Endless` | **Stack Mode**: `24` starter tiles (`+1` per `6/6` Perfect, `+3` per `>= N` Quest clear). Ends at `0` tiles left.<br>**1★**: `>= 400` pts · **2★**: `>= 800` pts or `>= 1` Quest · **3★**: `>= 1,400` pts or `>= 2` Perfects | Camera pan/zoom, pinch gestures, `==` exact quest locks, 2 unlockable water tints, multi-page gallery, >37 hexes (`radius-3` auto-fit) |

---

## 4. Shared Technical & UX Acceptance Criteria (All Built Titles)

Every built title **must** pass **all 10 gates** before being added to `data/games.json`:

1. **JS Size Budget**: `wc -l games/<slug>/game.js` strictly **`< 850` lines** (blank lines & comments included).
2. **Zero External Deps / Offline Safe**: `grep -rnE "https?://|\.mp3|\.wav|\.ogg|cdn\." games/<slug>/` returns **0 matches**; relative `./` paths only in `index.html`, `style.css`, `cover.svg`, `game.js`.
3. **Syntax & Boot Cleanliness**: `node --check games/<slug>/game.js` exits `0`. In headless Chrome (`1280×800` desktop + `390×844` mobile & `768×1024` tablet): **`0` console errors**, **`0` `pageerror`**, **`0` HTTP `>= 400`**, **`0` horizontal overflow** (`scrollWidth <= innerWidth + 1`).
4. **First-10-Seconds Visual Restraint**: Initial viewport shows live playable board (no dark full-screen rules modal). Total visible instructional text on first frame **`<= 25` words** (excluding buttons/numbers/title). Max **4** primary gameplay control groups visible.
5. **Key Scroll Safety**: Dispatching `Space`, `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight` calls `preventDefault()` (`window.scrollY` stays `0`).
6. **Touch Target Ergonomics**: Every interactive button/bin/pill has computed bounding box **`>= 44×44px`** on mobile/tablet (`>= 52×52px` preferred for primary action triggers like `Stamp`, `Flip`, `Clean/Jam`). `touch-action: none` set on drag canvases/2P touch zones.
7. **Muted-Play Equivalence**: Clicking Mute / pressing `M` flips sound button `aria-pressed` (or muted label) and persists safely; **all gameplay cues** (ripples, slow-mo ring, timer fuse, pin highlights, match pips, `!`/`?` states) remain 100% visible with Web Audio muted or unavailable.
8. **Storage Resilience**: Running page with `localStorage.getItem`/`setItem` mocked to throw `SecurityError` boots and plays with **`0` uncaught errors**.
9. **Malformed Share-Hash Safety**: Loading `#<code-key>=!!!<script>alert(1)</script>`, `#<code-key>=999999999999`, and `#<code-key>=%E0%A4%A` safely falls back to default/Daily state with **`0` errors** and **no HTML injection** (`textContent` only).
10. **Colorblind + Thumbnail Gate**: `cover.svg` renders cleanly at `260px` card width with distinct bright craft palette; grayscale screenshot check confirms every opposing entity/status/edge type differs by **shape/pattern/icon**, never hue alone.

---

## 5. Per-Game Verifiable Test Matrix (Node + Headless Chrome)

> **QA Hook Recommendation (tiny, read-only)**: Expose `window.__GAME_STATE__` (or `data-*` attributes on `#app`/HUD) returning *pure read-only snapshot fields* (score, phase, turn, seed, hearts, stars, etc.) so Playwright/CDP checks verify real state transitions deterministically without brittle pixel scraping.

| Game | Node Pure-Logic Verification (`node` CLI) | Headless Chrome / Playwright Verification (`1280×800` + `390×844` + `768×1024`) |
| :--- | :--- | :--- |
| **#1 Critter Clues!** (`critter-clues`) | • **500-seed generator proof**: Generate 250 `3×3` + 250 `4×4` seeded boards; assert **100%** solve strictly via unit propagation (`0` guesses, `0` contradictions, `0` ambiguous end states) and avg runtime **`< 25ms`** on `4×4`.<br>• **Deterministic Daily**: Same UTC date string → identical board; different date → different board.<br>• **Share card sanitizer**: Verify formatted clipboard string contains **zero** `✨`/`🍓`/`✓`/`●` answer glyphs—only `🟩`/`🟨` accuracy cells + seed + time. | • Click revealed clue card → target cells gain highlight class/style (works with **zero hover** on `390×844`!).<br>• Tap **unforced** hidden card with *correct* answer → Proof-Guard **blocks flip**, plays wobble state, marks tile `🟨` (guess counter increments!).<br>• Tap **logically forced** card with correct stamp → flips, increments solved count, dims satisfied clues.<br>• Click `Hint` → spotlights 1–2 proving clues **without** auto-flipping hidden card.<br>• Complete `3×3` Warmup → `CASE CLOSED` overlay shows `1–3★` matching exact wobble/hint rule.<br>• Verify `Undo` (`Z`) and `#cc=` round-trip + malformed hash fallback. |
| **#2 Flick Turf** (`flick-turf`) | • **Swept trail + exterior-BFS flood-fill test**: Test (a) simple wall-to-turf loop fills interior only, (b) puck-to-puck tether fills closed region, (c) enemy crossing open trail wipes **open tail only** (`lockedTurfCount` unchanged!), (d) high-speed segment does **not** skip thin trail cells.<br>• **Turf invariant**: `coralCells + cobaltCells + neutralCells === 64*64`; `0 <= pct <= 100`.<br>• **Star Peg ownership**: Hitting Gold Star Peg awards bonus strictly to **striker's team**, never opponent. | • Tiny drag `< 12px` cancels flick (turn counter unchanged!).<br>• Pull back Turn 1 Fox puck → live bounce preview **and** projected capture preview visibly render before release.<br>• Release flick → pucks move and **fully settle in `<= 3.5s`**; turns decrement strictly (`8→7`).<br>• Test `1P Owl` AI executes turn in **`< 1.0s`** with telegraph ring.<br>• Reach `>= 60%` or complete `8/8` turns → end card displays honest winner %, `4×4` emoji map, `1–3★`, and `R` resets cleanly to Turn 1.<br>• Verify `2P` mode alternates Coral/Cobalt on pointer drag (zero split keyboard required). |
| **#3 Boing Putt!** (`boing-putt`) | • **Physics bounds & NaN test**: Simulate 1,000 high-speed bounces at walls/toadstools (`dt = 1/60` and `dt = 0.05` clamp) → zero `NaN`, zero wall tunneling out of bounds.<br>• **All 9 holes reachability check**: Assert every hole's spawn, walls, cup, and `par` exist inside viewport bounds with unobstructed first shot and cup radius `>= ballRadius * 1.45`.<br>• **Daily `#bp=` determinism**: Same seed → identical 3-hole order & bumper multipliers. | • Zero-drag click `< 10px` does **not** fire or add stroke.<br>• Drag Hole 1 toward toadstool/cup → dark-outlined bounce dots render with readable contrast; release → ball collides, bank badge increments (`×2`), sinking triggers celebration & `1–3★` matching `par`/`bank` rules.<br>• Hole 2 displays clear pulsing Dewdrop Re-Sling ring; mid-air drag slows motion (`timeScale < 0.4`) with visible shrinking halo.<br>• Water trough drops ball safely back to last shot (`+1` stroke max, no loop).<br>• `R` resets in `< 200ms` leaving faint dotted ghost arc of prior shot. |
| **#4 Bento Belt!** (`bento-belt`) | • **Order & scoring invariants**: All orders use only v1's 4 distinct snack IDs (`<= 3` slots); stamping incomplete tray returns `accepted: false, points: 0, combo: unchanged`.<br>• **Bumper bounce state machine**: Tray reaching right edge once bounces back (`bounces === 1`, hearts unchanged); reaching right edge twice deducts **exactly 1 heart** (`3→2→1→0` ends shift).<br>• **Daily `#bb=` determinism**: Same seed → identical order queue sequence. | • Passive test: do nothing for full run → hearts reach `0` cleanly, **honest 0-box lose/retry overlay** (no fake win!).<br>• Spamming `Space` (Stamp) on empty tray → **`0` pts, `0` boxes, missing slot highlights amber**.<br>• Fill matching tray → tap Stamp in Golden Bell zone → `2×` burst, box count `+1`, score climbs.<br>• Wrong snack placed → tap filled wrong slot → hamster eats it (`slot` clears, tray NOT deleted!).<br>• **2P tablet multi-touch (`768×1024`)**: Verify P1 bins sit bottom-left, P2 bins bottom-right, all `>= 52×52px`, and simultaneous `pointerdown` with distinct `pointerId` both register without cancelling each other. |
| **#5 Pebble Isle** *(Runner-Up)* | • **Axial hex & quest math**: Radius-3 board holds exactly `37` hex coordinates; BFS connected-component count triggers Quest clear at **`>= target`** (verify `target + 1` still completes!).<br>• **Edge matching**: `0–6` matching seams counted symmetrically across shared neighbor edge pairs; `6/6` increments `tilesLeft += 1` + Perfect counter.<br>• **`#pi=` round-trip**: Encode 20 placed tiles → decode restores exact `(q, r, type, rot)`; malformed/oversized hash safely rejected. | • Initial load fits **all 37 slots** inside `1280×800` and `768×1024` with **zero clipping and zero pan/zoom required**.<br>• Selecting slot highlights golden seam pips on matching edges before placement.<br>• On touch (`390×844` / `768×1024`), tapping empty slot previews ghost with visible `↻` rotate ring & `✓` place pill; tapping `✓` snaps tile, updates score & deck count.<br>• `Undo` (`Z`) cleanly reverts last placement + restores `tilesLeft` & score.<br>• Exhausting `24`-tile Stack triggers honest end postcard with `1–3★` & `#pi=` share URL. |

---

## 6. Recommended Build Order & Gate Protocol

1. **Critter Clues!** (`#1`, `~750 LOC`) — fastest build, zero physics risk, highest Daily viral ceiling, locks in `1:1` shelf slot.
2. **Flick Turf** (`#2`, `~780 LOC`) — highest orthogonality (`92/100`), #1 missing competitive 2P couch strategy slot, pairs beside `#1` as twin `1:1` tiles.
3. **Boing Putt!** (`#3`, `~760 LOC`) — opens `Sports` shelf with instant 3-second thumb joy.
4. **Bento Belt!** (`#4`, `~800 LOC`) — bright joyful 1–2P co-op `Action` contrast tile; enforce 4-snack cap rigorously.
5. **Pebble Isle** (`#5`, `~780 LOC`) — build *only* after #1–#4 pass every Node + headless Chrome gate above!

> **Release Blocker**: Any build exceeding `850` lines in `game.js`, failing a Node invariant, showing `> 25` words on frame 1, or lacking colorblind-safe shapes/muted-play visual equivalents is **held back for trim/fix** — no exceptions.
