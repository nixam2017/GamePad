# Song Tide v2 — Final Locked Design Blueprint

**Status:** Locked Blueprint (Cycle 3 — Resolving all PM Cycle 2 Blockers & Must-Fixes)  
**Target:** `games/song-tide/` (static HTML5 Canvas 2D + procedural Web Audio, zero external assets/CDNs, `16:10` iframe)  
**Audience:** Ages 8–10 (solo, desktop keyboard/mouse + tablet/phone touch, 100% playable muted)  
**Orthogonality vs. `Beatbox Barn`:** `Beatbox Barn` owns **Rhythm & Percussion** (4-voice drum/beatbox patterns, 2P Duet, 16-step groove). `Song Tide v2` owns **Melody & Voice** (pitch contour, short-vs-long phrasing, and Sunny/Spooky mode coloring of the *same* melody).

---

## PM Cycle 2 Locked Rulings (Enforced Everywhere)

1. **Q1 — Dynamics Cut:** `Whisper (p)` and `Sing Loud (f)` are **100% removed** from v2. One unified gesture rules everything: **Press & Drag Y = Sing a Wave**.
2. **Q2 — Real Tunes First:** Lead with 4 recognizable public-domain melodies strictly inside `C4–C5` (*Hot Cross Buns*, *Mary Had a Little Lamb*, *Ode to Joy*, *Twinkle, Twinkle Little Star*) plus 2 original upbeat ocean songs (**6 handcrafted songs total**).
3. **Q3 — No Staff Overlay:** The 5-line treble staff is **100% removed** from v2. Pitch is taught via Boomwhacker-inspired color lanes + optional micro-labels (`C–C'`).
4. **Q4 — Exactly 2 Tight Modes (+ 3 Cosmetics):** Cut `2P Pass-the-Wave` and cut `Echo Tide`. Ship ONLY:
   - **`Wave Run`** (6 scrolling songs, embedded Ghost-Pip preview, live `☀ Sunny / ☾ Spooky` Tide Switch, instant Mood-Flip Replay)
   - **`Ribbon Studio`** (16-step quantized continuous ribbon canvas, live `☀/☾` switch, 3 voices `Whale` / `Marimba` / `Jelly`, validated `#song=` share codes)
   - Rewards capped at **3 visual cosmetics** (`Pirate Hat`, `Aurora Tail`, `Star Crown & Spout`).

---

## 1. Player Promise & 3 Locked Learning Objectives

### One-Sentence Player Promise
> **Press and glide Pip the singing whale up and down glowing ocean currents to pop short notes, trace smooth melodies, and flip any song between Sunny and Spooky moods.**

### 3 Measurable Learning Objectives (Zero Jargon in Active Play UI)

| ID | What the Player Feels & Does | Active Play Words (Kid-Friendly) | Measurable Pass Gate | Discovery Card Unlocked *After* Passing |
| :--- | :--- | :--- | :--- | :--- |
| **LO1** | **Pitch Height & Contour:** Up = higher note, down = lower note; trace rising, falling, and leaping song shapes along glowing color lanes. | *"Swim high / Swim low"*, *"Follow the wave"* | Actively **sing** (not silent drift!) through ≥50% of song notes (`>= 1★`); ≥75% for `2★`. | **Pitch Contour** *(Clear Song 1 or 2 with `>= 2★`)* & **Steps & Leaps** *(Clear Song 4 or 6 with `>= 2★`)* |
| **LO2** | **Short Pop vs. Long Glide:** Feel note length physically through press-and-release duration using the **exact same single gesture**. | *"Pop!"* (Bubble), *"Hold & Glide!"* (Wave Tube) | **Anti-hold Pop** (`<= 320ms` release on fresh press) + **Glide Coverage** (`>= 75%` sung time inside lane). | **Staccato (`Short Pop`)** *(>=80% pops on any `>= 1★` clear)* & **Legato (`Smooth Glide`)** *(>=75% avg coverage on glides of any `>= 1★` clear)* |
| **LO3** | **Mode Transformation:** Hear how bending just 3 lanes (`E/A/B → E♭/A♭/B♭`) flips the *exact same* melody from bright to mysterious. | *"☀ Sunny"* / *"☾ Spooky"* | Trigger the **Tide Switch** (`☀↔☾`) to compare/replay any cleared song (or clear a song in `☾ Spooky` mode). | **Major vs. Minor** *(Complete any `>= 1★` clear AND experience the Mood Flip replay or Spooky clear)* |

> **Rule:** Technical words (`staccato`, `legato`, `contour`, `Major`, `Minor`, `steps/leaps`) **never** appear on buttons, lane obstacles, or pre-play tips. They appear strictly inside earned **Discovery Cards** after the player physically experiences the concept.

---

## 2. Shell Layout, Controls & Input State Machine

### Clean Frame-1 Live UI (`<= 3` Topbar Controls + Zero Blocking Boot Modal!)
- **Topbar (`42px` max height):**
  1. Left cluster: `Song Tide` wordmark + **2-tab Mode Switch**: `[Wave Run]` | `[Ribbon Studio]`
  2. Right cluster (**strictly 3 utility controls**):
     - `[☀ Sunny / ☾ Spooky]` **Tide Switch** (instant live mood toggle across both modes — shifts colors, coral/jelly faces, flat lane tint, and chord bed immediately!)
     - `[Songs]` drawer button (compact star/cosmetics/discovery count badge e.g. `Songs 0/18★`, houses Song Picker + 3 Cosmetics + 5 Discovery Cards cleanly in one drawer!) — *wait: to stay crisp on `390×844` phone width, collapse icon-label cleanly while keeping exactly 3 right-side buttons: `Tide (☀/☾)`, `Rewards/Songs`, `Sound (M)`!*
     - `[Sound: On]` (`M` mute toggle; switches to `Sound: Off` while keeping 100% visual cues)
  - Note: **Retry (`R`)** and **Song Selector pills** live subtly in the thin bottom song strip during `Wave Run` (or end-of-song card), NEVER cluttering the canvas or floating over `lane 0–1`.
- **Frame 1 Behavior (Immediate Tactile Toy):**
  - On page load, **NO modal blocks the canvas**. Pip floats alive inside the sunlit 8-lane ocean (`Wave Run` idle/free-sing state).
  - Clicking/dragging anywhere on the ocean (or pressing `Space` + `↑/↓`) **immediately snaps Pip and sings that note with a warm vocal wave + rainbow ribbon trail!**
  - A compact, non-blocking floating pill (`[▶ Play: Hot Cross Buns]` + song chevron `< >`) sits cleanly at the top-center sky strip above `lane 7` (`y: 12..56`) so the entire swimming field (`lane 0..7`) is 100% unobstructed and playable on frame 1.

### Exact Pointer & Multi-Input State Machine

```js
// Single source of truth for singing input
const input = {
  activePointerId: null,   // null when no pointer is currently holding the ocean
  pointerSinging: false,   // true ONLY while activePointerId is down on canvas
  keySinging: false,       // true ONLY while Space is held (and not inside input/modal)
  keyRepeatTimer: null,
  activePressId: 0,        // increments monotonically on EVERY fresh false -> true transition of isSinging()
  pressStartMs: 0,         // performance.now() when current sing press began
  pressLane: 3,            // lane where current press started
  consumedPopIds: new Set(), // note ids already attempted/hit by current press
  targetY: yForLane(3),
  whaleY: yForLane(3),
  snapRemainingMs: 0       // <= 80ms fast glide snap on click/touch down
};
```

1. **Per-`pointerId` Capture (`Wave Run` Canvas):**
   - `pointerdown`: If `input.activePointerId !== null`, ignore secondary touches (zero multi-touch fighting!). Otherwise:
     - `e.preventDefault()`; `canvas.setPointerCapture(e.pointerId)`
     - Blur any focused button (`document.activeElement?.blur?.()`) so subsequent `Space` never re-clicks topbar controls!
     - Compute logical `(lx, ly)` accounting for `object-fit: contain` letterboxing.
     - Snap `input.targetY = clampY(ly)` and set fast snap interpolation (`<= 80ms` to reach within 2px of target lane — e.g. exponential smooth or linear snap capped at `80ms`).
     - Set `input.activePointerId = e.pointerId`, `input.pointerSinging = true`, start fresh press (`startSingPress()`).
   - `pointermove`: **CRITICAL BLOCKER FIX:**
     ```js
     if (e.pointerId !== input.activePointerId || !input.pointerSinging) return;
     updateTargetFromClientY(e.clientY);
     ```
     **Unpressed `pointermove` (mouse hover) NEVER moves Pip!**
   - `pointerup` / `pointercancel`:
     - Only act if `e.pointerId === input.activePointerId`.
     - Release capture safely (`try { canvas.releasePointerCapture(e.pointerId); } catch {}`).
     - Clear `input.activePointerId = null`, `input.pointerSinging = false`, invoke `endSingPress()` if `!input.keySinging`.
   - `lostpointercapture`: Same safe release path as `pointercancel`.

2. **Keyboard Controls (Zero Overlap, Full Scroll Prevention):**
   - Always call `e.preventDefault()` on `["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "]` when focus is outside `<input>`/`<textarea>`.
   - **`ArrowUp` / `W`**: Step `targetLane = clamp(targetLane + 1, 0, 7)` (1 lane per initial keydown; if held, repeat every `145ms` after `220ms` delay; ignore browser auto-repeat events so speed is uniform across OSes). Snap `<= 80ms`.
   - **`ArrowDown` / `S`**: Step `targetLane = clamp(targetLane - 1, 0, 7)` (same repeat rules).
   - **`Space`**:
     - If a drawer/modal (`Songs/Rewards`) is open → ignore (never leak into gameplay!).
     - If song-complete overlay is open → advance/replay? Better: require explicit button click OR `Enter` to replay/advance so releasing/tapping `Space` at the tail of a song never accidentally dismisses the results card!
     - During `freeplay` or `playing`: on initial `!e.repeat && !input.keySinging`, set `input.keySinging = true`, call `startSingPress()`. On `keyup`: set `input.keySinging = false`, call `endSingPress()`.
   - **`R`**: Instant restart current song in `Wave Run` — **STRICTLY IGNORED** when any modal/drawer is open or focus is inside `<input>`.
   - **`M`**: Toggle mute (`saveData.muted`). Also persists in `localStorage`.
   - **`T`**: Optional shortcut to toggle `☀ Sunny / ☾ Spooky` Tide Switch (blurs active button).
   - **Header Button Focus Safety:** Every `<button>` click handler calls `btn.blur()` immediately after running, so pressing `Space` to sing never re-activates `Sound`, `Tide`, or `Play`.

3. **Global Stuck-Note Failsafes (`window.blur` & `visibilitychange`):**
   - Both `window.addEventListener("blur", forceReleaseAll)` and `document.addEventListener("visibilitychange", () => { if (document.hidden) forceReleaseAll(); })`:
     - Clear `input.activePointerId`, `input.pointerSinging = false`, `input.keySinging = false`, clear `keyRepeatTimer`, finalize `endSingPress()`, smoothly ramp master synth gain to `0` within `25ms`.

4. **`Wave Run` Lane Snapping (Forgiving Pitch Targeting):**
   - Continuous pointer `ly` maps linearly to `floatLane = clamp(7 - (ly - TOP_Y) / LANE_STEP, 0, 7)`.
   - Gentle magnetic assist for **visual/audio polish ONLY** inside `±0.25` lane of an integer lane (pulls audio smoothly toward exact scale pitch once player is already close — **never** pulls from `> 0.45` lane away!). See Section 5 for the exact honest-pitch rule.
   - `snapRemainingMs` guarantees clicking/tapping a distant lane reaches `targetY` in **`<= 80ms`** (never sluggishly lagging past a fast note!).

---

## 3. Exact Zero-Passive-Win Scoring & Articulation Math

### Coordinate & Timing Constants
- Logical canvas: **`800 × 500`** (`16:10`).
- Ocean playfield: `LANE_COUNT = 8`, `LANE_STEP = 44`, `TOP_Y = 92` (lane 7 = `92`, lane 0 = `400`).
  - Top sky/HUD band: `y: 0..64` (keeps `lane 7` completely clear!).
  - Sand/coral reef floor band: `y: 432..500` (houses decorative coral buddies + thin beat timeline bar — NO gameplay controls floating over lanes!).
- `WHALE_X = 185` (more look-ahead space: `615px` visible to the right!).
- Scroll speed: `PX_PER_BEAT = 132` (at `92 BPM`, `1 beat = 652ms`, scroll = `202 px/s`, visible lead-ahead = `615 / 132 = 4.66 beats` ≈ **`3.0s`** of sightreading!).
- Ghost-Pip swims at `WHALE_X` offset visually as a **translucent glowing echo whale** riding **1.5 beats ahead** (`x = WHALE_X + 1.5 * PX_PER_BEAT = 383px`) during the lead-in and song—showing upcoming pitch contour AND pulsing when each note starts/ends! *(During `freeplay`, Ghost-Pip gently fades out.)*

### Exact Scoring Rules per Note (`isSinging = pointerSinging || keySinging`)

Every note `n` starts with `state: "pending"`, `scored: false`, `sungMs: 0`, `gapGraceMs: 0`, `hitRatio: 0`. **Silent drifting (`!isSinging`) awards `0` points and `0%` credit on EVERY note type.**

#### A. Bubble-Pop Note (`type: "pop"` — teaches *staccato* by feel!)
- Timing center: `noteTimeMs = (n.beat * 60000) / song.bpm`
- Hit window: **`|pressTimeMs - noteTimeMs| <= 180ms`**
- Lane window: **`|pressFloatLane - n.lane| <= 0.55`**
- **Anti-Hold Gate (CRITICAL):**
  - Only a **fresh `startSingPress()`** event (`!wasSinging && isSinging`) can latch onto a `pop` note!
  - If the player was *already* holding Sing before entering the window, the `pop` **cannot** trigger (`state -> "missed"` once song clock passes `noteTimeMs + 180ms`, visual wobble `"Let go & pop!"`).
  - Tie-breaker when two `pop` notes' windows overlap: match the **earliest `"pending"` `pop` note** whose window contains `pressTimeMs` and lane matches.
- **Release Window Check (True Short-Note Detection!):**
  - Let `maxReleaseMs = Math.min(320, gapToNextNoteMs - 20)` (for `>= 0.5` beat at `<= 92 BPM`, `gap >= 326ms`, so `maxReleaseMs = 306..320ms`).
  - When latched (`state: "latched"`), wait for `endSingPress()` **OR** `nowMs - pressStartMs > maxReleaseMs`:
    - Released within `<= maxReleaseMs` (short crisp tap!) → **`"hit"` (`credit = 1.0`, `+100 pts`)** — bubble bursts into sparkling ring + `"POP!"` + happy Pip squirt!
    - Still held past `maxReleaseMs` (held too long!) → **`"partial"` (`credit = 0.25`, `+25 pts`)** — bubble stretches and pops awkwardly with subtle `"Too long!"` wobble! *(Cannot earn 3★ or the Staccato Discovery Card by holding through pops!)*
    - Never pressed inside window → **`"missed"` (`credit = 0.0`, `+0 pts`)**.

#### B. Wave-Glide Note (`type: "glide"` — teaches *legato* by feel!)
- Start/End: `[startMs, endMs]` where `durMs = (n.durBeats * 60000) / song.bpm`
- Active zone: Every simulation frame while `songTimeMs` is inside `[startMs, endMs]`:
  - Check **both**: `isSinging === true` **AND** `|currentFloatLane - n.lane| <= 0.55`.
  - If **in-tune & singing**:
    - `n.sungMs += dtMs`; `n.gapGraceMs = 0`; live golden progress ribbon fills the tube inside Pip's wake (`tubeFill = clamp(n.sungMs / durMs, 0, 1)`).
  - If **released OR off-pitch (`> 0.55` lane)**:
    - `n.gapGraceMs += dtMs`
    - While `n.gapGraceMs <= 75`: micro-gap grace preserves continuous shimmer (prevents accidental 1-frame finger jitter from punishing kids).
    - Once `n.gapGraceMs > 75`: tube **instantly dims/cracks visually**, Pip stops glowing the tube, and `n.sungMs` **stops accruing** (and if drifting off-pitch, show `↑` or `↓` arrow beside Pip pointing toward `n.lane`!).
- Finalization when `songTimeMs > endMs`:
  - `coverage = n.sungMs / durMs`
  - `coverage >= 0.75` → **`"hit"` (`credit = 1.0`, `+120 pts`, burst + `"SMOOTH!"`)**
  - `0.40 <= coverage < 0.75` → **`"partial"` (`credit = coverage`, scaled points, gentle `"Almost!"`)**
  - `coverage < 0.40` → **`"missed"` (`credit = 0.0`, `+0 pts`)**
  - **Note:** A player who taps briefly inside a glide tube gets `~200ms / 1300ms = 15%` coverage → **`0.0` credit (`missed`)!** Choppy tapping cannot pass glides!

### Accuracy Percentage & Star Thresholds

```js
const accuracy = totalCredit / Math.max(1, song.notes.length); // 0.0 .. 1.0
const pct = Math.round(accuracy * 100);
const stars = pct >= 90 ? 3 : pct >= 75 ? 2 : pct >= 50 ? 1 : 0;
```

| Accuracy | Stars | Overlay Heading | Fanfare | Stars / Cosmetics / Badges Granted? |
| :--- | :---: | :--- | :--- | :--- |
| **`< 50%`** | **`0★`** | `"Try Again!"` *(friendly goofy whale puff!)* | Soft descending ocean bloop (NOT fanfare!) | **NO stars, NO cosmetics progress, NO Discovery Cards!** Primary CTA = `"Retry Song"` |
| **`50–74%`** | **`1★`** | `"Nice Splash!"` | Short upbeat 3-note chime | Keeps best star count (max across runs) + eligible Discovery Cards |
| **`75–89%`** | **`2★`** | `"Great Melody!"` | Bright 4-note major/minor chord | Same + eligible Discovery Cards |
| **`90–100%`** | **`3★`** | `"Wave Master!"` | Sparkling full fanfare + confetti spout! | Same + eligible Discovery Cards |

- **AFK Guarantee:** Doing nothing (`0%` accuracy) always ends at **`0★` `"Try Again!"`** with **0 points, 0 stars, 0 cards, 0 unlocks**.

### Mood Flip Rule & LO3 Replay Hook
- When switching `☀ Sunny` (C Major) ↔ `☾ Spooky` (C Natural Minor):
  - **All 8 lanes stay at the exact same Y coordinate!** (Kids visually learn that minor doesn't move the whole song up/down — it lowers specific degrees.)
  - Lanes **`2` (`E → E♭`), `5` (`A → A♭`), and `6` (`B → B♭`)** smoothly tint **soft twilight-violet (`#a78bfa` wash)** with a crisp **`☾ E♭` / `☾ A♭` / `☾ B♭`** flat pill on the left edge — making the exact 3 changed notes unmistakable even when muted!
- On **Song Complete** (`>= 1★` — AND even on `0★` players can audition it without earning the card!):
  - Prominent side-by-side button: **`"Hear it Spooky! ☾"`** (when finished Sunny) or **`"Hear it Sunny! ☀"`** (when finished Spooky)!
  - Tapping it launches an **auto-sung 1-click Encore Replay** (Pip swims & performs the *song* smoothly in the opposite mood with dramatic lighting swap & chord bed, zero grading pressure — pure ear-opening magic!). Completing/watching that replay after a `>= 1★` clear (or clearing the song directly in `☾ Spooky`) unlocks the **`Major vs. Minor`** Discovery Card!

### Exact 3 Cosmetic Unlocks (18 Max Stars = `6 songs × 3★`)

| # | Cosmetic | Total Best-Stars Required | Visual Change on Pip |
| :---: | :--- | :---: | :--- |
| 1 | **Pirate Hat** | **`3★`** *(achievable on Song 1–2!)* | Cute angled navy tricorn hat with gold trim + tiny skull-note patch (`♪`) |
| 2 | **Aurora Tail** | **`8★`** *(mid-journey reward)* | Shimmering rainbow gradient tail & iridescent ribbon trail sparkle particles |
| 3 | **Star Crown & Spout** | **`14★`** *(capstone reward)* | Golden 3-point crown + fountain of tiny golden star particles on every hit! |

### 5 Earned Discovery Cards (Real Music Words — Strictly Post-Play!)
1. **Staccato (`Short Pop`)** — *"`Pop!` notes are short and bouncy—musicians call that **staccato**."* (`>= 80%` pop accuracy on any `>= 1★` clear)
2. **Legato (`Smooth Glide`)** — *"Holding notes cleanly end-to-end creates smooth, connected singing called **legato**."* (`>= 75%` avg glide coverage on any `>= 1★` clear)
3. **Pitch Contour (`Song Shape`)** — *"The rising and falling line of your glowing ribbon is the song's **pitch contour**."* (Clear Song 1 or 2 with `>= 2★`)
4. **Steps & Leaps (`Moving Notes`)** — *"Moving to a neighbor lane is a **step**; jumping across lanes is a **leap**."* (Clear Song 4 or 6 with `>= 2★`)
5. **Major vs. Minor (`Sunny vs. Spooky`)** — *"Lowering just **E♭, A♭, and B♭** flips a bright **Major** tune into a mysterious **Minor** mood!"* (`>= 1★` clear + Mood-Flip replay or `☾ Spooky` clear)

*(Best stars per song, equipped cosmetic, unlocked cards, mute state, and last mood persist under `localStorage` key `"gamepad_song_tide_v2"`.)*

---

## 4. Exact Note & Beat Charts for ALL 6 Songs

### Scale Lane Reference (`0..7`)
| Lane | Sunny (C Major) | Freq (Hz) | Spooky (C Nat. Minor) | Freq (Hz) | Color (Boomwhacker-Inspired) |
| :---: | :---: | :---: | :---: | :---: | :--- |
| `0` | `C` | `261.63` | `C` | `261.63` | Coral Red `#f87171` |
| `1` | `D` | `293.66` | `D` | `293.66` | Warm Orange `#fb923c` |
| `2` | `E` | `329.63` | **`E♭`** *(moon-tint!)* | `311.13` | Sunny Gold `#facc15` |
| `3` | `F` | `349.23` | `F` | `349.23` | Fresh Mint `#4ade80` |
| `4` | `G` | `392.00` | `G` | `392.00` | Ocean Teal `#2dd4bf` |
| `5` | `A` | `440.00` | **`A♭`** *(moon-tint!)* | `415.30` | Sky Blue `#38bdf8` |
| `6` | `B` | `493.88` | **`B♭`** *(moon-tint!)* | `466.16` | Indigo `#818cf8` |
| `7` | `C'` | `523.25` | `C'` | `523.25` | Soft Violet `#c084fc` |

> **All 6 songs start at `beat: 4` (`leadInBeats: 4` = 1 full 4/4 count-in bar with gentle woodblock/bubble pulse + Ghost-Pip showing upcoming note 1!).** Every song has **`leadIn >= 2.50s`** AND minimum note gap **`>= 326ms`** (`> 320ms` release cap!) across all 6 tracks!

```json
[
  {
    "id": "hot-cross-buns",
    "title": "1. Hot Cross Buns",
    "bpm": 76,
    "leadInBeats": 4,
    "leadInSec": 3.16,
    "activeLanes": [0, 1, 2],
    "endBeat": 20,
    "notes": [
      { "beat": 4.0,  "lane": 2, "type": "glide", "durBeats": 1.0 },
      { "beat": 5.0,  "lane": 1, "type": "glide", "durBeats": 1.0 },
      { "beat": 6.0,  "lane": 0, "type": "glide", "durBeats": 2.0 },
      { "beat": 8.0,  "lane": 2, "type": "glide", "durBeats": 1.0 },
      { "beat": 9.0,  "lane": 1, "type": "glide", "durBeats": 1.0 },
      { "beat": 10.0, "lane": 0, "type": "glide", "durBeats": 2.0 },
      { "beat": 12.0, "lane": 0, "type": "pop",   "durBeats": 0.5 },
      { "beat": 12.5, "lane": 0, "type": "pop",   "durBeats": 0.5 },
      { "beat": 13.0, "lane": 0, "type": "pop",   "durBeats": 0.5 },
      { "beat": 13.5, "lane": 0, "type": "pop",   "durBeats": 0.5 },
      { "beat": 14.0, "lane": 1, "type": "pop",   "durBeats": 0.5 },
      { "beat": 14.5, "lane": 1, "type": "pop",   "durBeats": 0.5 },
      { "beat": 15.0, "lane": 1, "type": "pop",   "durBeats": 0.5 },
      { "beat": 15.5, "lane": 1, "type": "pop",   "durBeats": 0.5 },
      { "beat": 16.0, "lane": 2, "type": "glide", "durBeats": 1.0 },
      { "beat": 17.0, "lane": 1, "type": "glide", "durBeats": 1.0 },
      { "beat": 18.0, "lane": 0, "type": "glide", "durBeats": 2.0 }
    ]
  },
  {
    "id": "mary-lamb",
    "title": "2. Mary Had a Little Lamb",
    "bpm": 90,
    "leadInBeats": 4,
    "leadInSec": 2.67,
    "activeLanes": [0, 1, 2, 4],
    "endBeat": 35,
    "notes": [
      { "beat": 4.0,  "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 5.0,  "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 6.0,  "lane": 0, "type": "pop",   "durBeats": 1.0 },
      { "beat": 7.0,  "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 8.0,  "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 9.0,  "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 10.0, "lane": 2, "type": "glide", "durBeats": 2.0 },
      { "beat": 12.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 13.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 14.0, "lane": 1, "type": "glide", "durBeats": 2.0 },
      { "beat": 16.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 17.0, "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 18.0, "lane": 4, "type": "glide", "durBeats": 2.0 },
      { "beat": 20.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 21.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 22.0, "lane": 0, "type": "pop",   "durBeats": 1.0 },
      { "beat": 23.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 24.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 25.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 26.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 27.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 28.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 29.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 30.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 31.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 32.0, "lane": 0, "type": "glide", "durBeats": 3.0 }
    ]
  },
  {
    "id": "ode-to-joy",
    "title": "3. Ode to Joy",
    "bpm": 92,
    "leadInBeats": 4,
    "leadInSec": 2.61,
    "activeLanes": [0, 1, 2, 3, 4],
    "endBeat": 36,
    "notes": [
      { "beat": 4.0,  "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 5.0,  "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 6.0,  "lane": 3, "type": "pop",   "durBeats": 1.0 },
      { "beat": 7.0,  "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 8.0,  "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 9.0,  "lane": 3, "type": "pop",   "durBeats": 1.0 },
      { "beat": 10.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 11.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 12.0, "lane": 0, "type": "pop",   "durBeats": 1.0 },
      { "beat": 13.0, "lane": 0, "type": "pop",   "durBeats": 1.0 },
      { "beat": 14.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 15.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 16.0, "lane": 2, "type": "glide", "durBeats": 1.5 },
      { "beat": 17.5, "lane": 1, "type": "pop",   "durBeats": 0.5 },
      { "beat": 18.0, "lane": 1, "type": "glide", "durBeats": 2.0 },
      { "beat": 20.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 21.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 22.0, "lane": 3, "type": "pop",   "durBeats": 1.0 },
      { "beat": 23.0, "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 24.0, "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 25.0, "lane": 3, "type": "pop",   "durBeats": 1.0 },
      { "beat": 26.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 27.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 28.0, "lane": 0, "type": "pop",   "durBeats": 1.0 },
      { "beat": 29.0, "lane": 0, "type": "pop",   "durBeats": 1.0 },
      { "beat": 30.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 31.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 32.0, "lane": 1, "type": "glide", "durBeats": 1.5 },
      { "beat": 33.5, "lane": 0, "type": "pop",   "durBeats": 0.5 },
      { "beat": 34.0, "lane": 0, "type": "glide", "durBeats": 2.0 }
    ]
  },
  {
    "id": "twinkle",
    "title": "4. Twinkle, Twinkle",
    "bpm": 92,
    "leadInBeats": 4,
    "leadInSec": 2.61,
    "activeLanes": [0, 1, 2, 3, 4, 5],
    "endBeat": 52,
    "notes": [
      { "beat": 4.0,  "lane": 0, "type": "pop",   "durBeats": 1.0 },
      { "beat": 5.0,  "lane": 0, "type": "pop",   "durBeats": 1.0 },
      { "beat": 6.0,  "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 7.0,  "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 8.0,  "lane": 5, "type": "pop",   "durBeats": 1.0 },
      { "beat": 9.0,  "lane": 5, "type": "pop",   "durBeats": 1.0 },
      { "beat": 10.0, "lane": 4, "type": "glide", "durBeats": 2.0 },
      { "beat": 12.0, "lane": 3, "type": "pop",   "durBeats": 1.0 },
      { "beat": 13.0, "lane": 3, "type": "pop",   "durBeats": 1.0 },
      { "beat": 14.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 15.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 16.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 17.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 18.0, "lane": 0, "type": "glide", "durBeats": 2.0 },
      { "beat": 20.0, "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 21.0, "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 22.0, "lane": 3, "type": "pop",   "durBeats": 1.0 },
      { "beat": 23.0, "lane": 3, "type": "pop",   "durBeats": 1.0 },
      { "beat": 24.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 25.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 26.0, "lane": 1, "type": "glide", "durBeats": 2.0 },
      { "beat": 28.0, "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 29.0, "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 30.0, "lane": 3, "type": "pop",   "durBeats": 1.0 },
      { "beat": 31.0, "lane": 3, "type": "pop",   "durBeats": 1.0 },
      { "beat": 32.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 33.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 34.0, "lane": 1, "type": "glide", "durBeats": 2.0 },
      { "beat": 36.0, "lane": 0, "type": "pop",   "durBeats": 1.0 },
      { "beat": 37.0, "lane": 0, "type": "pop",   "durBeats": 1.0 },
      { "beat": 38.0, "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 39.0, "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 40.0, "lane": 5, "type": "pop",   "durBeats": 1.0 },
      { "beat": 41.0, "lane": 5, "type": "pop",   "durBeats": 1.0 },
      { "beat": 42.0, "lane": 4, "type": "glide", "durBeats": 2.0 },
      { "beat": 44.0, "lane": 3, "type": "pop",   "durBeats": 1.0 },
      { "beat": 45.0, "lane": 3, "type": "pop",   "durBeats": 1.0 },
      { "beat": 46.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 47.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 48.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 49.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 50.0, "lane": 0, "type": "glide", "durBeats": 2.0 }
    ]
  },
  {
    "id": "pop-reef-bounce",
    "title": "5. Pop Reef Bounce",
    "bpm": 92,
    "leadInBeats": 4,
    "leadInSec": 2.61,
    "activeLanes": [0, 1, 2, 4, 5, 7],
    "endBeat": 29,
    "notes": [
      { "beat": 4.0,  "lane": 0, "type": "pop",   "durBeats": 0.5 },
      { "beat": 4.5,  "lane": 2, "type": "pop",   "durBeats": 0.5 },
      { "beat": 5.0,  "lane": 4, "type": "pop",   "durBeats": 0.5 },
      { "beat": 5.5,  "lane": 2, "type": "pop",   "durBeats": 0.5 },
      { "beat": 6.0,  "lane": 4, "type": "glide", "durBeats": 2.0 },
      { "beat": 8.0,  "lane": 5, "type": "pop",   "durBeats": 0.5 },
      { "beat": 8.5,  "lane": 4, "type": "pop",   "durBeats": 0.5 },
      { "beat": 9.0,  "lane": 2, "type": "pop",   "durBeats": 0.5 },
      { "beat": 9.5,  "lane": 1, "type": "pop",   "durBeats": 0.5 },
      { "beat": 10.0, "lane": 0, "type": "glide", "durBeats": 2.0 },
      { "beat": 12.0, "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 13.0, "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 14.0, "lane": 5, "type": "glide", "durBeats": 2.0 },
      { "beat": 16.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 17.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 18.0, "lane": 0, "type": "glide", "durBeats": 2.0 },
      { "beat": 20.0, "lane": 0, "type": "pop",   "durBeats": 0.5 },
      { "beat": 20.5, "lane": 2, "type": "pop",   "durBeats": 0.5 },
      { "beat": 21.0, "lane": 4, "type": "pop",   "durBeats": 0.5 },
      { "beat": 21.5, "lane": 7, "type": "pop",   "durBeats": 0.5 },
      { "beat": 22.0, "lane": 7, "type": "glide", "durBeats": 2.0 },
      { "beat": 24.0, "lane": 5, "type": "glide", "durBeats": 1.0 },
      { "beat": 25.0, "lane": 4, "type": "glide", "durBeats": 1.0 },
      { "beat": 26.0, "lane": 2, "type": "pop",   "durBeats": 0.5 },
      { "beat": 26.5, "lane": 1, "type": "pop",   "durBeats": 0.5 },
      { "beat": 27.0, "lane": 0, "type": "glide", "durBeats": 2.0 }
    ]
  },
  {
    "id": "tide-finale",
    "title": "6. Tide Finale",
    "bpm": 92,
    "leadInBeats": 4,
    "leadInSec": 2.61,
    "activeLanes": [0, 1, 2, 3, 4, 5, 6, 7],
    "endBeat": 36,
    "notes": [
      { "beat": 4.0,  "lane": 0, "type": "glide", "durBeats": 1.0 },
      { "beat": 5.0,  "lane": 1, "type": "glide", "durBeats": 1.0 },
      { "beat": 6.0,  "lane": 2, "type": "glide", "durBeats": 1.0 },
      { "beat": 7.0,  "lane": 3, "type": "glide", "durBeats": 1.0 },
      { "beat": 8.0,  "lane": 4, "type": "pop",   "durBeats": 0.5 },
      { "beat": 8.5,  "lane": 4, "type": "pop",   "durBeats": 0.5 },
      { "beat": 9.0,  "lane": 5, "type": "pop",   "durBeats": 1.0 },
      { "beat": 10.0, "lane": 6, "type": "glide", "durBeats": 2.0 },
      { "beat": 12.0, "lane": 7, "type": "pop",   "durBeats": 0.5 },
      { "beat": 12.5, "lane": 6, "type": "pop",   "durBeats": 0.5 },
      { "beat": 13.0, "lane": 5, "type": "pop",   "durBeats": 0.5 },
      { "beat": 13.5, "lane": 4, "type": "pop",   "durBeats": 0.5 },
      { "beat": 14.0, "lane": 2, "type": "glide", "durBeats": 2.0 },
      { "beat": 16.0, "lane": 3, "type": "pop",   "durBeats": 1.0 },
      { "beat": 17.0, "lane": 1, "type": "pop",   "durBeats": 1.0 },
      { "beat": 18.0, "lane": 0, "type": "glide", "durBeats": 2.0 },
      { "beat": 20.0, "lane": 0, "type": "pop",   "durBeats": 0.5 },
      { "beat": 20.5, "lane": 2, "type": "pop",   "durBeats": 0.5 },
      { "beat": 21.0, "lane": 4, "type": "pop",   "durBeats": 0.5 },
      { "beat": 21.5, "lane": 6, "type": "pop",   "durBeats": 0.5 },
      { "beat": 22.0, "lane": 7, "type": "glide", "durBeats": 2.0 },
      { "beat": 24.0, "lane": 6, "type": "glide", "durBeats": 1.0 },
      { "beat": 25.0, "lane": 5, "type": "glide", "durBeats": 1.0 },
      { "beat": 26.0, "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 27.0, "lane": 2, "type": "pop",   "durBeats": 1.0 },
      { "beat": 28.0, "lane": 3, "type": "pop",   "durBeats": 0.5 },
      { "beat": 28.5, "lane": 4, "type": "pop",   "durBeats": 0.5 },
      { "beat": 29.0, "lane": 5, "type": "pop",   "durBeats": 0.5 },
      { "beat": 29.5, "lane": 6, "type": "pop",   "durBeats": 0.5 },
      { "beat": 30.0, "lane": 7, "type": "glide", "durBeats": 1.0 },
      { "beat": 31.0, "lane": 4, "type": "pop",   "durBeats": 1.0 },
      { "beat": 32.0, "lane": 2, "type": "glide", "durBeats": 1.0 },
      { "beat": 33.0, "lane": 1, "type": "glide", "durBeats": 1.0 },
      { "beat": 34.0, "lane": 0, "type": "glide", "durBeats": 2.0 }
    ]
  }
]
```

> **Chart Audit Check:**
> - **Song 1:** 17 notes, active `[0, 1, 2]` (**3 lanes only**), `leadIn = 3.16s` (`>= 2.5s`), min gap `395ms` (`> 320ms`), total `16.6s`.
> - **Song 2:** 26 notes, active `[0, 1, 2, 4]` (**4 lanes**), `leadIn = 2.67s`, min gap `667ms`, total `24.1s`.
> - **Song 3:** 30 notes, active `[0, 1, 2, 3, 4]` (**5 lanes**), `leadIn = 2.61s`, min gap `326ms`, total `24.3s`.
> - **Song 4:** 42 notes, active `[0, 1, 2, 3, 4, 5]` (**6 lanes** — both `E` & `A` bend in Spooky!), `leadIn = 2.61s`, min gap `652ms`, total `34.7s`.
> - **Song 5:** 26 notes, active `[0, 1, 2, 4, 5, 7]` (**6 lanes**), `leadIn = 2.61s`, min gap `326ms`, total `19.7s`.
> - **Song 6:** 34 notes, active `[0, 1, 2, 3, 4, 5, 6, 7]` (**all 8 lanes** — features `Cmaj7` vs. `Cm7` arpeggio in Bar 5!), `leadIn = 2.61s`, min gap `326ms`, total `24.3s`.
> - Finish screen triggers cleanly `0.8s` after `endBeat` (zero empty dead-ocean outro!).
> - Inactive lanes on Songs 1–5 are rendered softly dimmed (`alpha: 0.22`), with active lanes glowing bright so kids immediately see the melody's home range!

---

## 5. Web Audio Warm Synth Recipe + 4/4 Chord Bed

### Honest Off-Target Pitch Rule (NO Secret Auto-Correct!)
- Compute `floatLane = clamp(7 - (whaleY - TOP_Y) / LANE_STEP, 0, 7)`.
- Nearest scale lane `nearest = Math.round(floatLane)`.
- **If `|floatLane - nearest| <= 0.45`:** play exact scale pitch `scale[nearest]` (keeps chords consonant when kids are reasonably close!).
- **If `|floatLane - nearest| > 0.45`:** play the **continuous un-snapped logarithmic pitch** between `scale[Math.floor(floatLane)]` and `scale[Math.ceil(floatLane)]`! (So sitting squarely *between* two lanes sounds noticeably "bent/in-between", giving authentic ear feedback — never silently cheating players into tune!)

### 3 Voices (`Whale`, `Marimba`, `Jelly`) — Shared by `Wave Run` (`Whale` default) & `Ribbon Studio`
All voices route through a `DynamicsCompressor` (`threshold: -14, ratio: 3`) + `masterGain` (`<= 0.55`) to prevent clipping when chord bed + voice overlap. **Zero clickless pops:** every attack uses `linearRampToValueAtTime` (`>= 10ms`), every release uses `setTargetAtTime(0, now, 0.03)` (`>= 25ms`).

1. **`Whale` (Warm Vocal Formant Choir — default):**
   - Osc 1: `triangle` at `freq` (fundamental, gain `0.65`)
   - Osc 2: `sine` at `freq * 0.5` (true **sub-octave** warmth!, gain `0.25`) — *fixes v1's misnamed `freq * 2` screech!*
   - Vibrato LFO: `sine` at `5.2 Hz`, depth `±0.5%` of `freq` (`freq * 0.005`), softly delayed `180ms` during held glides so pops stay crisp and long glides *sing*!
   - Formant low-pass filter: `BiquadFilter(lowpass)`, `Q: 2.2`, cutoff dynamically warms with pitch (`freq * 2.4 + 280`, clamped `600..2600 Hz`) — warm *"oooh-aaah"* whale tone!
   - Envelope: attack `0.018s`, sustain `0.20`, release `0.055s`.
2. **`Marimba` (Wooden Reef Percussion — crisp & plucky for `Pop` & `Ribbon Studio`):**
   - Osc 1: `sine` at `freq` (gain `0.75`)
   - Osc 2: `triangle` at `freq * 4` (classic 2-octave overtone bar knock, gain `0.18`, fast decay `0.045s`)
   - Envelope: attack `0.005s`, exponential decay to `0.001` over `0.26s` (on sustained glides in Studio, softly re-rolls subtle swell or rings cleanly `0.42s`).
3. **`Jelly` (Dreamy Electric Bell-Synth):**
   - Osc 1: `sine` at `freq` + Osc 2: `sine` at `freq * 2.004` (gentle detuned shimmer!) through `lowpass` (`1600 Hz`, gentle `Q: 1.5`).
   - Envelope: attack `0.025s`, release `0.14s`, subtle stereo-like shimmer (`5.8 Hz` tremolo depth `0.08`).

### Soft 4/4 Chord Bed & Count-In Pulse (Syncs Live with `☀ / ☾`!)
- Scheduled cleanly via `audioCtx.currentTime` lookahead (`100ms` window, `25ms` timer — rock-solid timing, zero `setTimeout` drift!).
- **Beat 0 (`1`):** Soft tonic bass `C3 (130.81 Hz)` sine (`gain 0.10`, `0.55s`) + crisp woodblock-tock (`880 Hz` bandpass burst, `0.03s`, `gain 0.08`).
- **Beats 1, 2, 3 (`2, 3, 4`):** Soft bubble-tock (`620 Hz`, `gain 0.045`) so tempo is unmistakably felt.
- **Warm Sustained Tonic Chord Pad** (softly re-struck every 4 beats on beat 0, immediately crossfading on `☀ ↔ ☾` Tide Switch!):
  - **☀ Sunny (`C Maj`):** `[C3 130.81, E3 164.81, G3 196.00]` filtered triangle pad (`lowpass 650 Hz`, `gain 0.042`).
  - **☾ Spooky (`C Min`):** `[C3 130.81, E♭3 155.56, G3 196.00]` filtered triangle pad (`lowpass 540 Hz`, `gain 0.046`).
  - *(Pure tonic root/3rd/5th triad — guarantees zero dissonance against any melody note in all 6 songs or any user-painted `Ribbon Studio` tune!)*
- **Count-In (`beats 0..3`):** Play clear gentle `1-2-3-4` ocean-block clicks + show subtle floating **`3... 2... 1...`** bubble pulses beside Ghost-Pip on beats `1, 2, 3`.
- **Muted Behavior:** When `saveData.muted === true`, **all** audio scheduling silences cleanly, `audioCtx` is never needlessly spun up, and 100% of gameplay feedback stays bright on canvas.

---

## 6. Muted-Chromebook Visual & Art Spec

### Ocean & Mood Palette
- **☀ Sunny (Major):** Vertical water gradient `#0ea5e9 → #0284c7 → #0f766e` · golden diagonal sunbeams · warm sandy floor `#fde68a` · **smiling** swaying pink/mint corals & happy floating starfishes!
- **☾ Spooky (Minor):** Vertical water gradient `#312e81 → #4c1d95 → #1e1b4b` · soft lavender moonbeams · glowing indigo sand `#3730a3` · playful **goofy glowing-eye** kelp sprouts, floating purple firefly bubbles, & smiling mischievous moon-jellyfish bobbing at bottom! *(Always silly/cozy, never scary for ages 8–10!)*

### 8 Color-Coded Pitch Lanes + Moon-Tint Rule
- Each lane (`0..7`) draws a crisp translucent horizontal water current stripe (`height: 36px`, `alpha: 0.14` active / `0.04` inactive, boosted to `0.42` when Pip or Ghost-Pip sings inside it!).
- Left-edge rounded pill labels (`x: 8..44`): compact micro-labels `C, D, E, F, G, A, B, C'` tinted with the lane's Boomwhacker color (`#f87171 .. #c084fc`).
- **Moon-Tint Rule (`☾ Spooky` active):**
  - Lanes `2`, `5`, `6` remain at their **EXACT same Y coordinate**!
  - Their stripe overlays a soft **twilight-violet tint (`rgba(167, 139, 250, 0.28)`)** with a subtle dashed edge shimmer.
  - Their left pill switches cleanly to **`E♭☾`, `A♭☾`, `B♭☾`** with high-contrast cream ink — visually teaching *which exact 3 notes lowered* even with sound off!
- Vertical 4/4 beat gridlines drift across at `alpha: 0.16` (beat 0 thicker `alpha: 0.28`) so players see timing & phrase structure visually!

### Pop vs. Glide Silhouettes (Unmistakable Without Reading!)
- **Bubble-Pop (`"pop"`):** Plump iridescent pearl sphere (`r: 17px`) matching its lane color, thick white rim, tiny bouncing `•` highlight + **animated concentric tap-ring** pulsing inside `±180ms` of arrival. On hit: expands + shatters into 10 bright droplets + `"POP!"` burst. On held-too-long: squishes flat (`"Too long!"`). On miss: sinks dimly with little `x` puff.
- **Wave-Glide (`"glide"`):** Rounded horizontal glass wave-tube (`height: 30px`, `width: durBeats * PX_PER_BEAT`), outer shell tinted lane color, subtle rightward chevron ripples (`› › ›`), start cap dot, end star cap.
  - **Live Fill Bar:** Singing in-lane fills the tube with glowing cream-gold liquid from left to right behind Pip!
  - **Instant Break Feedback:** Releasing or drifting off-lane (`> 75ms`) snaps a subtle jagged hairline crack/dim state on the unfilled edge so the player *immediately* feels "hold steady!"
- **Ghost-Pip Preview:** Semi-transparent glowing silhouette whale (`alpha: 0.38`) swimming `1.5` beats ahead of Pip, opening her mouth & pulsing a dotted guide ribbon between upcoming notes!

### Pip the Whale — Expressive Character & Muted Signifiers
- **Idle / Silent:** Soft relaxed tail wag, closed happy smile, gentle bob (`±3px`), muted outline.
- **Singing:** Squash-and-stretch pop on fresh press (`scale 1.15, 0.88 → 1`), wide open joyful `"O"` mouth, glowing radial sonar rings + **musical blowhole water spout** (`♪` + bubbles rising taller on higher lanes!), vertical tilt tracking velocity (`clamp(vy, -0.25, 0.25)`).
- **Live Singing Ribbon Trail:** Stores last `1.8s` of `(x, y, laneColor, singing)` points behind Pip (`WHALE_X - 42`). Solid glowing wave ribbon while singing; broken tiny bubbles when silent — **draws the player's actual melody contour in real time!**
- **Off-Pitch Direction Cue:** Whenever Pip is actively singing inside a `glide` window (or within `0.35s` of an upcoming `pop`) and `|floatLane - target.lane| > 0.55`, draw a chunky high-contrast pulsing **`↑`** (above Pip) or **`↓`** (below Pip) arrow in gold/white so muted players know *instantly* which way to swim!

---

## 7. `Ribbon Studio` Mode & Compact `#song=` Share Code Spec

### `Ribbon Studio` Interaction (Same Single Toy!)
- **16-Step Quantized Ocean Grid** (2 bars of 4/4 = `8 beats` total, `0.5 beat` per step `0..15`), rendered directly on the same colorful 8-lane ocean canvas!
- **One gesture composes both articulations:**
  - **Tap** a cell → places/toggles a **Bubble-Pop (`pop`)** sphere (previews its note immediately!).
  - **Press & drag across adjacent beats** (`col` `i → i+1 → ...`) → paints a **connected Wave-Glide tube** across those steps (`start` on first cell, seamless `continuation` on dragged cells—even diagonally for slurs!).
  - **Tap an existing cell** → clears it (simple 1-tap erase).
- **Studio Bottom Bar (compact, 2 rows max, fits cleanly on `390×844`!):**
  - `[▶ Play / Stop]` · BPM slider (`70–130`, default `92`) · Voice pills: `[Whale] [Marimba] [Jelly]` · `[Preset ▾]` (`Hot Cross Loop`, `Twinkle Riff`, `Spooky Groove`) · `[Clear]` · `[Share #song=]` + small paste/load input.
- Clicking **Play** sends Pip physically swimming left-to-right across your 16 steps over the live `☀/☾` chord bed, singing every pop and glide you painted with full spout/ribbon/bubble juice!

### Compact `#song=` Share Code Format & Validation Bounds
Format (strictly URL-safe, case-sensitive):
```text
#song=<bpm>-<mood>-<voice>-<16chars>
```
- `<bpm>`: integer clamped/validated **`70` to `130`** (2–3 ASCII digits).
- `<mood>`: `0` (`☀ Sunny` / C Major) or `1` (`☾ Spooky` / C Minor).
- `<voice>`: `0` (`Whale`), `1` (`Marimba`), `2` (`Jelly`).
- `<16chars>`: **exactly 16 characters** (steps `0..15`, each step = `0.5` beat):
  - `.` = rest
  - `0`–`7` = Bubble-Pop on lane `0..7`
  - `a`–`h` = Wave-Glide **start** on lane `0..7` (`a=0, b=1, c=2, d=3, e=4, f=5, g=6, h=7`)
  - `A`–`H` = Wave-Glide **tie/continuation** from previous step on lane `0..7`

Example (*Hot Cross Buns* 16-step loop — 80 BPM, Sunny, Whale):
`#song=80-0-0-cCbBaAAAcCbBaAAA`

**Strict Validation & Sanitization Rules (`decodeSongCode`):**
1. Reject if raw input length `> 64` characters.
2. Strip leading text up to and including `#song=`, trim whitespace.
3. Match strict **case-sensitive** regex (NO `/i` flag!):
   ```js
   /^(\d{2,3})-([01])-([012])-([.0-7a-hA-H]{16})$/
   ```
4. Parse `bpm = Number(m[1])`; reject if `!Number.isInteger(bpm) || bpm < 70 || bpm > 130`.
5. Normalize orphan continuations safely (never throw): if step `i` is uppercase `A–H` and either `i === 0` or step `i-1` is `.` or `0–7`, rewrite step `i` to its lowercase start (`a–h`).
6. On invalid input: display concise inline message `"Invalid #song= code"` and keep the current composition intact. On valid URL hash `#song=...` at boot: decode safely and open directly into `Ribbon Studio`.

---

## 8. Exact Replacement `data/games.json` Entry & QA Matrix

### Replacement `data/games.json` Entry (Verbatim Match to Shipped v2 UI)
```json
{
  "id": "song-tide",
  "title": "Song Tide",
  "tagline": "Sing melodies with one wave gesture, pop short notes, trace smooth glides & flip Sunny/Spooky moods.",
  "description": "Press and glide Pip the whale across 8 rainbow pitch currents in 6 playable tunes—from Hot Cross Buns and Twinkle, Twinkle to Tide Finale—or paint looping melodies in Ribbon Studio with shareable #song= codes! Flip any song between Sunny (Major) and Spooky (Minor), unlock 3 whale cosmetics, and earn 5 music Discovery Cards—zero ads, zero MP3s, fully playable muted.",
  "category": "Music",
  "tags": ["music", "melody", "creative", "touch-ready"],
  "entry": "./games/song-tide/index.html",
  "thumbnail": "./games/song-tide/cover.svg",
  "controls": [
    "Click / Touch & drag Y on ocean — Sing & swim high or low (tap = Pop, hold = Glide)",
    "↑ / ↓ or W / S — Step pitch lane · Hold Space — Sing current lane",
    "Tide button (☀ / ☾) or T — Flip song live between Sunny and Spooky moods",
    "R — Retry song · M — Toggle synth sound (full visual cues stay active)"
  ],
  "aspectRatio": "16:10",
  "players": "1 Player",
  "featured": false,
  "addedAt": "2026-12-29",
  "author": "GamePad Studio"
}
```
*(Zero mention of Whisper, Loud, `p`, `f`, Staff, or 13 stages! Also update `games/song-tide/cover.svg` subtitle during implementation to match v2: `SING • POP • GLIDE • MOOD` / `6 SONGS + STUDIO`.)*

---

### Complete QA Verification Matrix (Must Pass 100% in Cycle 4/5 Build!)

| # | Test Case | Steps | Expected Pass Result |
| :---: | :--- | :--- | :--- |
| **1** | **Frame-1 Live Toy** | Open `games/song-tide/index.html` fresh (`localStorage` cleared). | NO blocking modal; Pip & 8 rainbow lanes visible; dragging ocean or pressing `Space` immediately sings & paints ribbon. Topbar has **<= 3** right-side utility controls. |
| **2** | **AFK = 0★ Zero Passive Win** | Click `Play` on Song 1 (*Hot Cross Buns*) and touch nothing until end. | Score `0`, Accuracy `0%`, **`0★` `"Try Again!"`**, soft descending bloop (NO fanfare), **0 stars added, 0 cosmetics, 0 Discovery Cards unlocked**. |
| **3** | **Anti-Hold Bubble-Pop** | On Song 1 beats `12–15.5` (`C,C,C,C,D,D,D,D`), start holding on beat `11.0` and keep holding through all 8 pops on lane `0`. | Prior continuous hold **does NOT hit** the 8 pops (`missed`/`partial`); pops require fresh press + release `<= maxReleaseMs` (`<= 320ms`). |
| **4** | **True Glide Coverage** | On Song 1 `E(1)-D(1)-C(2)`, (a) tap briefly (`~120ms`) inside `C(2)`, then (b) retry & hold cleanly inside `C(2)`. | (a) Tap scores `missed` (`<40%` coverage) with instant tube break/dim feedback; (b) steady hold fills gold bar `>= 75%` and hits `+120 pts`. |
| **5** | **Unpressed Mouse Hover** | Move desktop mouse freely from topbar to bottom bar without pressing down. | Pip stays completely still (does NOT track hover). |
| **6** | **Single-Click Snap + Multi-Touch** | Click `lane 7` from `lane 0`; on touch, start drag on canvas and tap a second finger elsewhere. | Pip snaps `<= 80ms` & sings on `pointerdown`; second finger neither steals control nor cancels active `pointerId`. |
| **7** | **Stuck-Note Failsafe** | Hold `Space` or pointer down, then switch tabs (`visibilitychange`) or blur window (`window.blur`). | Singing immediately silences & releases; returning does NOT leave drone humming or press latched. |
| **8** | **Space Blur & Modal `R` Guard** | Click `Sound` or `Tide` button then press `Space`; open `Songs/Rewards` drawer then press `R`. | `Space` sings (does NOT re-toggle button); `R` is ignored while drawer is open. |
| **9** | **Honest Pitch Playback** | Unmuted, position Pip halfway (`lane 3.50`) between `F4` and `G4` and sing. | Synth plays continuous in-between pitch (does NOT snap secretly to `F` or `G` outside `±0.45` lane). |
| **10** | **Mood Flip (Sunny↔Spooky)** | Toggle `☀/☾` live during play and press `"Hear it Spooky! ☾"` after clearing Song 1 (`>= 1★`). | Lanes `E/A/B` stay at **exact same Y**, turn twilight-violet labeled `E♭☾/A♭☾/B♭☾`; chord bed shifts `C Maj ↔ C Min`; coral/jelly faces swap; `Major vs. Minor` Discovery Card unlocks! |
| **11** | **Muted Playability** | Set `Sound: Off` (`M`). Play Song 1 & Song 6. | Every pop burst, glide fill bar, broken-hold dim, off-pitch `↑/↓` arrow, Ghost-Pip cue, ribbon trail, and `E♭/A♭/B♭` moon tint reads cleanly with zero sound. |
| **12** | **Studio + `#song=` Validation** | Paint pop + dragged diagonal glide; play with all 3 voices; test `#song=80-0-0-cCbBaAAAcCbBaAAA`, `#song=20-0-0-cCbBaAAAcCbBaAAA` (bad BPM), `#song=80-0-0-ZZZZZZZZZZZZZZZZ` (bad chars), `#song=80-0-0-ABC...` (orphan uppercase), and length `> 64`. | Valid code loads & plays identically; out-of-bounds BPM / bad chars / oversized string cleanly rejected with inline notice; orphan uppercase safely normalized to glide start without crash. |
| **13** | **Cosmetics Progression** | Accumulate `3★`, `8★`, `14★` across songs (max `18★`). | `Pirate Hat` unlocks at `3★`, `Aurora Tail` at `8★`, `Star Crown & Spout` at `14★` and visibly render on Pip immediately upon equipping; persist across reload. |
| **14** | **Responsive Viewports** | Render at `1280×720` (desktop `16:10` iframe) and `390×844` (mobile portrait). | Zero scrollbars, zero clipped buttons, no UI overlaying `lane 0–7` during `Wave Run`, legible touch controls in `Ribbon Studio`. |
| **15** | **Static & Console Cleanliness** | Serve locally with zero network requests & inspect DevTools Console. | Zero console errors, zero external font/CDN/MP3 requests, relative `./` paths only, valid JSON in `data/games.json`. |
