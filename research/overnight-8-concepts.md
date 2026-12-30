# GamePad Overnight Concept Slate — 8 Original Designs

> **Prepared by**: Game Magic Designer (`game-magic-designer` skill)
> **Grounded in**: [`data/games.json`](../data/games.json) (8 live titles excluded — zero clones), [`research/overnight-trends-2026.md`](./overnight-trends-2026.md) (10-game multi-source trend sweep), [`research/backlog-pitches.json`](./backlog-pitches.json), and [`games/_template/`](../games/_template/).
> **Deterministic Orthogonality Verification**: [`research/overnight-candidates.json`](./overnight-candidates.json) validated via `validate_idea.py` — **all 8 pass hard gates**, scoring **86–92/100 (`STRONG ADDITION`)** against 9 existing/backlog titles with **max pairwise overlap of 11.5/100** among the 8 concepts themselves (`0.0` overlap on `primaryVerbs`, `worldSpace`, `tensionType`, `inputStyle`, and `palette` against every live game).
> **Hard Platform Constraints (All 8)**: Zero-build static HTML5/Canvas (`./` relative paths), iframe-safe, zero external CDNs/MP3s (100% procedural Web Audio API + Mute toggle + full muted visual cues), zero ads/chat/accounts/gore, zero text walls, keyboard + mouse + touch (`e.preventDefault()` on arrows/Space), `<10s` cold-start joy, Chromebook 60 FPS, and strict **`<850 JS LOC`** vertical-slice budget.

---

## Executive Portfolio Overview

| # | Title (`slug`) | Category | Players | Ratio | Palette Theme | Inspired By | Orthogonality | Share Loop | Est. JS LOC | Build Wave |
| :---: | :--- | :--- | :---: | :---: | :--- | :--- | :---: | :--- | :---: | :---: |
| 1 | **Boing Putt!** (`boing-putt`) | `Sports` | 1P | `16:10` | Mint & Terracotta | *Sling Kong* × *Golf Zero* | **91/100** | Daily 3-Hole Cup + `#bp=` seed + Emoji card | ~720 | **Tonight (#3)** |
| 2 | **Bento Belt!** (`bento-belt`) | `Action` | 1–2P | `16:10` | Matcha & Cherry Lacquer | *Good Pizza, Great Pizza* | **91/100** | 2P couch co-op + Daily Rush `#bb=` + receipt | ~760 | **Tonight (#4)** |
| 3 | **Bloop Blitz!** (`bloop-blitz`) | `Arcade` | 1P | `4:3` | Pop-Art Canary & Magenta | *Dumb Ways to Die* × *WarioWare* | **90/100** | Daily 10-Gag Deck `#bl=` + hot-seat pass | ~800 | Wave 2 |
| 4 | **Flick Turf** (`flick-turf`) | `Strategy` | 1–2P | `1:1` | Birchwood, Linen, Coral & Cobalt | *Carrom Multiplayer* × *Paper.io 2* | **92/100** | **2P couch magnet** + Daily Board `#ft=` + 4×4 map | ~740 | **Tonight (#2)** |
| 5 | **Tiara Bandit** (`tiara-bandit`) | `Stealth` | 1P | `16:10` | Velvet Plum, Blush Marble & Brass | *Bob the Robber* × *Tiny Heist* | **91/100** | Daily Vault `#tb=` + Ghost-run emoji badge | ~800 | Wave 2 |
| 6 | **Critter Clues!** (`critter-clues`) | `Deduction` | 1P | `1:1` | Linen Cream, Cork & Jamberry | *Clues by Sam* × *Mini-Murdle* | **90/100** | **Daily UTC grid** + spoiler-free emoji card + `#cc=` | ~690 | **Tonight (#1)** |
| 7 | **Pole-Pop!** (`pole-pop`) | `Physics` | 1P | `4:3` | Dry-Erase Enamel, Cobalt & Cherry | *Cut the Rope* × *Incredible Machine* | **90/100** | `#pp=` trick-route code + star strip | ~790 | Wave 2 |
| 8 | **Pebble Isle** (`pebble-isle`) | `Sandbox` | 1P | `16:10` | Cerulean Lagoon & Pine Terracotta | *Dorfromantik* × *Townscaper* | **86/100** | Daily Island `#pi=` snapshot link + postcard | ~770 | Runner-Up (#5) |

### Visual Gallery Contrast Audit (Zero Dark Neon Clones)
Every new tile brings a distinct tactile craft surface—no two concepts share a dominant hue family with each other or with existing starters (*Neon Pulse Snake*, *Prism Breaker*, *Astro 2048*) or studio originals (*SnapJar* honey, *Oops Express!* cardboard canyon, *SproutLab* cedar-slate, *Song Tide* ocean wave, *Beatbox Barn* coral stage):
1. **Boing Putt!** — Botanical felt `#d7f2e3` / `#5ec28d`, terracotta `#d96b43`, lemon brass `#f5c542`, cream `#fbf7ee`
2. **Bento Belt!** — Bamboo `#f2dfb6`, glossy matcha `#59b56c`, cherry lacquer `#e84855`, yuzu `#ffbe0b`, rice-white `#fffdf8`
3. **Bloop Blitz!** — Comic canary `#ffe047`, bubblegum `#ff4d8d`, ink indigo `#1d2b53`, lime `#70e000`, paper `#fffdf5`
4. **Flick Turf** — Pale birch `#e8c89e`, woven linen `#f3efe6`, coral `#f25c54`, cobalt-teal `#1f7a8c`, marigold `#f4a261`
5. **Tiara Bandit** — Velvet plum `#6d597a`, blush marble `#f4e4dc`, butter-gold `#e9c46a`, fern `#4a9d7c`, crimson `#c84b60`
6. **Critter Clues!** — Linen `#faf6ef`, cork `#d9b88c`, jamberry `#e0457b`, butter-star `#f2b705`, robin-sage `#4d9b8a`
7. **Pole-Pop!** — Enamel whiteboard `#f4f7fb`, cobalt `S` `#2563eb`, cherry `N` `#ef4444`, copper star `#f59e0b`, graphite `#1e293b`
8. **Pebble Isle** — Lagoon `#4ba3c3`, seafoam `#bde0dc`, meadow `#7cc47f`, pine `#2d6a4f`, roof clay `#e07a5f`, sand `#f6ebd4`

---

## Detailed 8-Card Design Blueprints

---

### 1. Boing Putt! (`games/boing-putt/`)
- **Category / Players / Ratio**: `Sports` · `1 Player` · `16:10` · **Palette**: `mint-terracotta`
- **Orthogonality**: **91/100** (`STRONG ADDITION`; closest neighbor: *Song Tide* `10.44`, zero mechanical/palette overlap)
- **Upgrade Formula**:
  - **Core Hook**: Slingshot pull-stretch-release (*Sling Kong*) + exhilarating slow-mo mid-air redirect shot (*Golf Zero*).
  - **Fresh Theme & Toy**: Sunlit botanical greenhouse tabletop mini-golf—fluffy mint felt greens, terracotta walls, springy red-cap toadstool bumpers, spinning brass pinwheels, sticky moss Velcro pads, and a squishy **googly-eyed foam frog ball** that squints while stretched!
  - **Signature Rule Twist — "Dewdrop Re-Sling + Bank-Shot Multiplier"**: You always carry **1 mid-air Bullet-Time Re-Sling** (refreshed every time you bonk a floating **Dewdrop Ring** or **Toadstool Bumper**!). Each distinct bumper struck *before* sinking stamps a rainbow ring and multiplies your hole score (`2×`, `3×`, `5× BANK!`), transforming safe taps into outrageous pinball trick shots.
  - **Friction Fix**: Replaces *Golf Zero*'s awkward split jump+shoot keys and wall-aim frustration with **one unified drag-anywhere slingshot** (or Arrow aim + Space hold/release). Zero video ads, `<120ms` `R` instant retry showing a **dotted ghost arc of your previous shot**, forgiving magnetic "victory lip" around the cup, and safe bounce-back recovery from water troughs.
- **3-Second Thumbnail Fantasy (`cover.svg`)**: Diagonal mint-green felt island against sunlit chalk-cream sky; a stretched-oval smiling foam frog-ball trailing a dotted lemon-brass arc off a polka-dot terracotta toadstool right toward a fluttering golden party-horn flag, ringed by `×3!` confetti sparks.
- **10-Second Cold-Start Hook**: Title overlay floats *above* live Hole 1—a single pulsing stretch chevron sits right on the frog ball. Drag back anywhere → ball squishes, eyes squeeze shut, glowing trajectory dots curve cleanly off the toadstool straight toward the cup. Release → *BOING!→DING!→PLOP!* Party horn pops in under 3 seconds.
- **6-Lens Magic Sauce**:
  - *Tactile Toy*: Rubber squash-and-stretch proportional to impulse, 25ms hit-stop on golden rings, pentatonic bounce chimes climbing with bank count.
  - *3s Micro-Tension*: Safe 2-putt par vs. greedy mid-air slow-mo re-sling aiming through 3 bumpers before gravity pulls you past the cup!
  - *Low Floor / High Ceiling*: Hole-in-2 works effortlessly; chasing `3×`–`5×` Eagle Bank Chains separates masters.
  - *Delight*: Frog ball wears surprised `O_O` eyes on huge rebounds and bursts leafy confetti when sinking from mid-air.
  - *Replay*: **9 handcrafted Greenhouse Holes** + **Daily 3-Hole Cup** (UTC seed) + `localStorage` best stars/bank chain + 4 unlockable foam-ball critters (Frog, Acorn, Bee, Strawberry).
  - *Friction Killed*: Ads, clunky dual-input wall aims, pixel-lip heartbreaks, blind hole layouts.
- **30-Second Loop & Controls**: Pull-back aim → release → optional **click/hold or Space mid-air** to trigger 0.2× slow-mo Re-Sling (limited 1.6s grace ring) → chain bumpers → sink in cup → `Next Hole` or instant `R` retry with ghost arc. **Desktop**: Mouse drag anywhere + `Left/Right` aim, `Space` hold-charge/re-sling, `R` retry, `M` mute. **Touch**: Drag anywhere on canvas (thumb never hides ball thanks to indirect sling anchoring!). Always `e.preventDefault()` on Arrows/Space.
- **Procedural Audio & Unlocks**: Filtered sine *twang* (pitch tracks pull tension), hollow woody *bonk* on pots, rubber *boing* (pitch rises per bumper combo), crisp water *bloop*, cheerful brass party-horn *toot* on sink. Full visual ripple/stretch equivalents when muted.
- **Organic Share Loop**: Daily 3-Hole Cup spoiler-free emoji card (`⛳ Boing Putt #12: 🟢×3 🟡×2 🔵×5 · Par -2`) + **`#bp=<seed>`** URL hash so friends load the exact 3 seeded trick holes and race bank totals.
- **Vertical-Slice LOC Budget (~720 JS LOC)**: Physics + bumper/slope/magnet-lip solver (`240`), 9 handcrafted holes + seeded Daily Cup generator (`160`), Canvas craft renderer + ghost arc + particle juice (`210`), Web Audio + `localStorage` + `#bp=` share (`110`).
- **Catalog Entry (`data/games.json`)**:
```json
{
  "id": "boing-putt",
  "title": "Boing Putt!",
  "tagline": "Slingshot a squishy frog ball off toadstools with slow-mo mid-air re-slings and bank multipliers.",
  "description": "Pull, stretch, and bounce across 9 sunlit greenhouse mini-golf holes plus a Daily 3-Hole Cup! Trigger mid-air bullet-time re-slings, chain toadstool bumpers for 5× bank bonuses, race your dotted ghost arc with instant retries, and share #bp= trick-shot seeds—zero ads.",
  "category": "Sports",
  "tags": ["sports", "golf", "slingshot", "daily", "touch-ready"],
  "entry": "./games/boing-putt/index.html",
  "thumbnail": "./games/boing-putt/cover.svg",
  "controls": [
    "Drag anywhere (Mouse / Touch) — Pull back slingshot with live bounce preview",
    "Hold & drag mid-air — Slow-mo Re-Sling (refreshed by Dewdrop Rings)",
    "Arrow Keys — Aim · Hold/Release Space — Shoot or trigger mid-air Re-Sling",
    "R — Instant retry with ghost arc · M — Mute sound"
  ],
  "aspectRatio": "16:10",
  "players": "1 Player",
  "featured": false,
  "addedAt": "2026-12-30",
  "author": "GamePad Studio"
}
```

---

### 2. Bento Belt! (`games/bento-belt/`)
- **Category / Players / Ratio**: `Action` · `1–2 Players` · `16:10` · **Palette**: `matcha-lacquer`
- **Orthogonality**: **91/100** (`STRONG ADDITION`; closest neighbor: *Oops Express!* `11.0`, zero mechanical/palette overlap)
- **Upgrade Formula**:
  - **Core Hook**: Tactile, frantic order assembly with adorable expressive customer reactions (*Good Pizza, Great Pizza* / *Papa's Freezeria*).
  - **Fresh Theme & Toy**: Pastel-pop Japanese lunchbox shop—lacquered red & matcha bento trays gliding along a bamboo conveyor belt, plump smiling snacks (**Kitty Onigiri, Octo-Sausage, Egg Roll, Strawberry Mochi, Edamame Pod, Star Tamago**), wooden lid-stamps, and a sleepy counter hamster who munches mistakes!
  - **Signature Rule Twist — "Belt-Flip + Golden Bell Stamp (with 2P Tag-Team!)"**: Toggle the **Belt-Flip lever** (`Shift` / Flip button) to speed up or reverse trays back under your hands! Fill the pictured compartments, then **slam the wooden stamp-lid** inside the glowing **Golden Bell Zone** for a `2×` combo sparkle! Every 5th order is a **Funny Guest**—a Sleepy Sloth (slow-motion wave bonus) or a Sneezing Dragon who flicks a bouncing spicy chili onto the belt you swipe away! In **2P Couch Mode**, P1 packs left savory bins + Belt-Flip; P2 packs right sweet bins + Stamp-Lid.
  - **Friction Fix**: Eliminates *Good Pizza*'s cryptic English riddle orders (**100% pure zero-text icon order bubbles** like `[🍙][🐙][🍓]` readable in 0.2s at age 8!), zero forced ads between shifts, forgiving **Tap-Mistake-to-Hamster** (never scrap an entire tray for 1 wrong item!), and silky tap-to-drop *plus* drag-and-drop *plus* hotkeys (`1–6`).
- **3-Second Thumbnail Fantasy (`cover.svg`)**: Vibrant matcha-and-bamboo counter; a glossy cherry-red bento tray zooming under a raised wooden star stamp, stuffed with a winking rice-ball cat, pink strawberry mochi, and curly octo-sausage, framed by a bold speech bubble showing 3 huge snack icons and a happy Shiba chef cheering.
- **10-Second Cold-Start Hook**: Tray #1 slides gently into center spotlight with a glowing dotted slot and bouncing `[🍙]` arrow above the rice-ball bin. Tap once → snack arcs into tray with a squishy *plop*. Tap the pulsing wooden stamp → *THWACK-DING!* Confetti + happy Shiba face + `+100`! Zero instructions read.
- **6-Lens Magic Sauce**:
  - *Tactile Toy*: Squishy arc-flight physics when snacks pop into compartments, spring-loaded stamp rebound + screen bump (`2px`), hamster chomp wiggle on discarded mistakes.
  - *3s Micro-Tension*: Slam early for safety (`1×`) vs. flip-hold the tray right into the shimmering Golden Bell Zone for `2×` streak while Tray #2 enters from the left!
  - *Low Floor / High Ceiling*: 1-item & 2-item orders teach effortlessly; 3-item + Chili-Flick + Double-Stamp chains turn a 90s shift into flow-state electricity.
  - *Delight*: Customers hop with heart-eyes or pout with comic sweat-drops; hamster cheek-pouches visibly puff up when eating spare snacks.
  - *Replay*: **90-second Rush Shifts**, **Endless Chill**, **Daily Shift Seed**, **2P Co-op Kitchen**, plus `localStorage` unlockable bento box patterns & apron badges.
  - *Friction Killed*: Riddle text, ad interruptions, harsh full-order trash penalties, tiny touch targets.
- **30-Second Loop & Controls**: Read giant icon bubble → tap/drag snacks (or click wrong slot to toss to hamster) → optional Belt-Flip to buy time or align Golden Bell → slam wooden lid (`Space`/`Stamp`) → watch Shiba/Fox/Bear/Sloth react → streak climbs! **1P Desktop**: Mouse click/drag OR `1–6` bins, `Shift`/`F` flip belt, `Space` stamp closest tray, `M` mute. **2P Shared Keyboard**: P1 `Q/W/E` (savory) + `A` flip; P2 `U/I/O` (sweet) + `Enter` stamp (generously spaced opposite sides!). **Touch**: Fat thumb-friendly bottom tray bins + top flip/stamp buttons (supports simultaneous 2-kid tablet taps via multi-touch pointer IDs!).
- **Procedural Audio & Unlocks**: Soft *pop-squish* per snack (rising pentatonic step per slot filled), bamboo clack for Belt-Flip, punchy low-pass *THWACK!* + metallic harmonic bell *DING!* on stamp, tiny squeak *nom-nom* for hamster. Full pulsing rings/steam cues when muted.
- **Organic Share Loop**: **2P Couch Co-op Magnet** (siblings/friends yelling "FLIP IT! STAMP!") + **Daily Rush Seed (`#bb=<seed>`)** generating identical customer order waves + spoiler-free Emoji Receipt (`🍱 Bento Belt #12 · 19 Boxes · ⭐96% · 🔥×7`).
- **Vertical-Slice LOC Budget (~760 JS LOC)**: Conveyor physics + order/streak/guest state machine + 2P input (`220`), fat-hitbox drag/tap + hamster mistake sink (`170`), Canvas glossy snack & animal customer renderer + confetti/steam (`240`), Web Audio + `localStorage` + Daily `#bb=` share (`130`).
- **Catalog Entry (`data/games.json`)**:
```json
{
  "id": "bento-belt",
  "title": "Bento Belt!",
  "tagline": "Pack smiling icon lunchboxes on a reversible belt—solo rush or 2P couch tag-team!",
  "description": "Slide, pack, and stamp adorable Japanese bento orders from zero-text picture bubbles! Flip the bamboo belt to catch the Golden Bell for 2× combos, flick away spicy chilies from sneezing dragons, feed mistakes to the hungry hamster, or team up on one screen in 2-player co-op—zero ads.",
  "category": "Action",
  "tags": ["kitchen", "sorting", "co-op", "rush", "touch-ready"],
  "entry": "./games/bento-belt/index.html",
  "thumbnail": "./games/bento-belt/cover.svg",
  "controls": [
    "1P: Click / Tap bins (or drag) or keys 1–6 — Pack snacks into trays",
    "1P: Space — Stamp lid · Shift / F — Reverse belt",
    "2P P1: Q / W / E savory bins · A flip belt · P2: U / I / O sweet bins · Enter stamp",
    "Tap a wrong slot to toss it to the hamster · M — Mute sound"
  ],
  "aspectRatio": "16:10",
  "players": "1–2 Players",
  "featured": false,
  "addedAt": "2026-12-30",
  "author": "GamePad Studio"
}
```

---

### 3. Bloop Blitz! (`games/bloop-blitz/`)
- **Category / Players / Ratio**: `Arcade` · `1 Player` · `4:3` · **Palette**: `pop-canary`
- **Orthogonality**: **90/100** (`STRONG ADDITION`; closest neighbor: *Neon Pulse Snake* `11.94`, zero mechanical/palette overlap)
- **Upgrade Formula**:
  - **Core Hook**: Nonstop 4-second microgame velocity + escalating tempo adrenaline (*Dumb Ways to Die* × *WarioWare*).
  - **Fresh Theme & Toy**: Saturday-morning pop-art stickerbook carnival hosted by **Pip-Pop**, a goofy spring-necked toaster mascot! Thick indigo ink outlines, halftone polka-dots, sunny canary yellow, electric bubblegum, and bouncy squash-and-stretch doodles.
  - **Signature Rule Twist — "100% Kid-Safe Slapstick + Universal One-Verb Deck + Boss Heart-Back"**: Every microgame uses a **giant 1-word verb stamp** (`CATCH!`, `POP!`, `BOOP!`, `HIDE!`, `SHOO!`, `HUSH!`) and the **exact same pointer/Space+Arrow controls**—zero learning pause between gags! Failing triggers a **giggle-worthy cartoon bonk** (custard pie splat, sunglasses sheep stampede, squeaky duck bounce—**zero death, zero morbidity, zero gore**). Every 4th round triggers a **7-second Boss Remix** (`UMBRELLA!`) that **restores +1 Heart** when cleared!
  - **12 Built-In Parameterized Microgames** (all on 1 shared loop engine):
    1. `CATCH!` — Slide plate under falling stack of pancakes
    2. `POP!` — Tap floating sneeze-bubbles before they drift away
    3. `BOOP!` — Poke the snoozing sheep's nose (avoid the awake goat!)
    4. `HIDE!` — Drag cardboard bush over giggling raccoon before spotlight sweep
    5. `STACK!` — Drop 3 wiggly jelly cubes on the dish
    6. `SHOO!` — Swipe buzz-bees off the honey sandwich
    7. `MATCH!` — Tap the single goofy hat making a different face
    8. `BALANCE!` — Tap L/R to keep frog balanced on beachball
    9. `HUSH!` — Stop moving/holding when the sleepy dragon peeks!
    10. `ZIP!` — Slide zipper shut before sock confetti escapes
    11. `SQUIRT!` — Rapid-tap ketchup bottle to frost the corn dog
    12. `BOUNCE!` *(Boss)* — Slide umbrella to deflect 5 bouncing rainclouds!
  - **Friction Fix**: Eliminates *Dumb Ways to Die*'s infamous ads between 30-second runs, fixes missed taps with **90ms input buffering + generous hitboxes**, eliminates morbid imagery for ages 8–10, and adds a crisp **progress pie-fuse** so players always feel exact BPM beats left.
- **3-Second Thumbnail Fantasy (`cover.svg`)**: Explosive canary-yellow comic panel bursting with magenta starbursts; Pip-Pop the wide-eyed toaster firing heart-toast while a sheep in sunglasses, a frog on a beachball, and a giant bold **`BOOP!`** ink stamp pop off the frame.
- **10-Second Cold-Start Hook**: Click `PLAY` → *BEEP-BEEP-BEEP-SNAP!* giant stamp `POP!` slams in for 0.6s → 4 giant bubblegum bubbles bob upward right under your cursor. Pop-pop-pop-pop! `NICE! +1` → BPM ticks from `96` to `104` and `CATCH!` instantly drops pancakes! You laugh before 8 seconds pass.
- **6-Lens Magic Sauce**:
  - *Tactile Toy*: Chunky comic frame-shake, halftone iris-wipe transitions synced strictly to BPM beats, spring-loaded rubber stamp lettering.
  - *3s Micro-Tension*: Fuse-bomb pie shrinks strictly on the beat—finish in 1.2s and dance, or panic-tap with 0.3s left!
  - *Low Floor / High Ceiling*: 1-word verbs + pulsing arrows guarantee instant wins at 96 BPM; surviving **168+ BPM speed tiers** requires pure rhythmic nerve.
  - *Delight*: Every win & bonk displays a goofy 1-second Pip-Pop reaction face (confetti toast vs. whipped-cream wig!).
  - *Replay*: **Endless BPM Rush**, **Daily 10-Gag Sprint** (seeded order), `localStorage` best BPM/streak + 5 sticker trophies.
  - *Friction Killed*: Interstitial ads, dropped inputs, gruesome death jokes, tutorial walls.
- **30-Second Loop & Controls**: Beat intro bumper (`SPEED UP!` every 3 gags) → giant verb stamp (`0.55s`) → 4s microgame (7s Boss) → slapstick pass/bonk toast (`0.65s`) → next gag! **Desktop**: Mouse click/drag/hover + `Arrows/WASD` + `Space`. **Touch**: Direct tap/drag on thick comic targets (minimum 56px hitboxes!). Always `e.preventDefault()` on Arrows/Space.
- **Procedural Audio & Unlocks**: Dynamic BPM-synced Web Audio chip-bass & rimshot groove (pitches up a semitone every speed-up!), bouncy kazoo fanfare on win, silly slide-whistle + rubber *squeak* on bonk. Strong visual metronome border pulses when muted.
- **Organic Share Loop**: **Daily 10-Gag Deck** (`#bl=<seed>`) + spoiler-free Emoji Reel (`⚡ Bloop Blitz #12: 🟢🟢🟢⭐(BOSS)🔴🟢🟢🟢🟢🟢 · 164 BPM!`) + hot-seat couch passing (`<0.3s` instant restart).
- **Vertical-Slice LOC Budget (~800 JS LOC)**: Microgame deck runner + BPM clock + 90ms input buffer (`180`), 12 parameterized gag modules sharing comic draw helpers (`380`), iris transitions + Pip-Pop mascot reactions + hearts (`130`), procedural BPM groove synth + `#bl=` share + `localStorage` (`110`).
- **Catalog Entry (`data/games.json`)**:
```json
{
  "id": "bloop-blitz",
  "title": "Bloop Blitz!",
  "tagline": "Survive 12 silly 4-second cartoon microgames as the BPM blasts off—100% kid-safe slapstick!",
  "description": "BOOP snoring sheep, HIDE giggling raccoons, SHOO bees, and survive 12 rapid-fire pop-art microgames hosted by Pip-Pop the toaster! Every round ramps up the beat, Boss Remixes earn hearts back, and every miss ends in a goofy pie-splat instead of gore—with Daily 10-Gag sprints and zero ads.",
  "category": "Arcade",
  "tags": ["microgames", "comedy", "party", "daily", "touch-ready"],
  "entry": "./games/bloop-blitz/index.html",
  "thumbnail": "./games/bloop-blitz/cover.svg",
  "controls": [
    "Click / Tap / Drag (Mouse or Touch) — Match the giant 1-word action stamp",
    "Arrow Keys / WASD + Space — Alternate keyboard control for all 12 gags",
    "R — Instant restart · M — Mute sound (beat pulse stays visible)"
  ],
  "aspectRatio": "4:3",
  "players": "1 Player",
  "featured": false,
  "addedAt": "2026-12-30",
  "author": "GamePad Studio"
}
```

---

### 4. Flick Turf (`games/flick-turf/`)
- **Category / Players / Ratio**: `Strategy` · `1–2 Players` · `1:1` · **Palette**: `birch-linen`
- **Orthogonality**: **92/100** (`STRONG ADDITION` — **highest-scoring concept in the entire slate!** Closest neighbor: *Beatbox Barn* `10.0`, zero mechanical/palette overlap)
- **Upgrade Formula**:
  - **Core Hook**: Tabletop wooden disc flick physics (*Carrom Multiplayer*) × exhilarating territory loop-capture (*Paper.io 2*).
  - **Fresh Theme & Toy**: Heirloom craft-shop **birchwood carrom table** stretched with crisp cream woven linen! Two rival wooden-token teams (**Coral Foxes** vs. **Cobalt Penguins**, 3 plump painted pucks each) leave wet **washable chalk-ink trails** as they skate!
  - **Signature Rule Twist — "Chalk-Ribbon Loop Enclosure (Zero Eliminations!)"**: Pull back any of your 3 pucks and *FLICK!* As it caroms off wooden corner **Spring Bumpers** and rivals, it paints a chalk trail behind it. When the trail crosses your own turf—or snaps cleanly into **another friendly puck**—the entire enclosed polygon **flood-fills with your team color in a crisp confetti *POP!*** Collision-shoving an opponent's puck **snips their unclosed ribbon** or bounces them onto **2× Gold Star Pegs**! Highest turf % after **8 alternating turns each** (or instant **60% sweep!**) wins.
  - **Friction Fix**: Eliminates *Carrom Multiplayer*'s dead matchmaking lobbies, *Paper.io 2*'s frustrating instant-death wipes + heavy ads, AND cramped shared-keyboard keys! Ships **turn-based pass-and-flick** (zero keyboard collision on laptops or tablets!) + **3 charming 1P AI Bots** (Bumpy Bear, Sly Owl, Snapper Crab) + live chalk bounce-preview arc.
- **3-Second Thumbnail Fantasy (`cover.svg`)**: Overhead square birch-framed linen board; a vibrant coral fox-disc ricocheting off a brass corner peg while trailing a swooping chalk ribbon that wraps around a shimmering gold star, racing against a cobalt penguin-disc leaving bold teal splashes—clean, gallery-worthy board game energy.
- **10-Second Cold-Start Hook**: Tap `1P vs Bot` or `2P Couch`. Turn indicator gently pulses a coral ring around your nearest Fox puck. Pull back → crisp dotted ricochet preview line shows the exact corner bank + dashed projected chalk loop! Release → *CLACK! WHOOOSH! POP!* Instantly claims a satisfying 14% wedge of linen!
- **6-Lens Magic Sauce**:
  - *Tactile Toy*: Authentic low-friction carrom slide damping, crisp hardwood *CLACK* scaled to collision impulse, wet-chalk particle spray while skating, snappy stamp animation on captured turf polygons.
  - *3s Micro-Tension*: Tiny conservative safe loop (+6%) vs. daring cross-board bank shot (+22% + bump rival off the Gold Star!) with an open trail.
  - *Low Floor / High Ceiling*: First flick always captures *something*; pros master double-bank pinches connecting all 3 friendly pucks in a single giant triangle sweep!
  - *Delight*: Fox/Penguin painted eyes spin dizzy briefly on big knocks, corner bumpers flex like brass trampolines, winning tile erupts in chalk dust confetti.
  - *Replay*: **2P Pass-and-Flick**, **3 AI Bot tiers**, **Daily Trick-Board Seed** (seeded center pegs & bonus stars), `localStorage` win streaks + 3 wooden board inlays (Birch, Sage Felt, Walnut).
  - *Friction Killed*: Online lag/lobbies, ad breaks, cramped two-hand keyboard layouts, frustrating instant elimination.
- **30-Second Loop & Controls**: Select 1 of 3 active team pucks → drag back (live 1-bounce chalk preview) → release → pucks slide, collide, paint → enclosed regions snap solid → territory % ticker jumps → next turn! **Mouse / Touch**: Click/drag any friendly puck (`pointerdown` pull opposite flick direction). **Keyboard**: `Tab`/`1–3` pick puck, `Arrows` aim, `Hold/Release Space` power, `R` rematch, `M` mute.
- **Procedural Audio & Unlocks**: Filtered wooden *CLACK* (higher pitch for peg hits, deeper thump for puck-to-puck), silky chalk brush *swish* modulated by speed, bright marimba chord whose pitch scales with `% captured`, cheering crowd rattle on win. Full ripple/number pops when muted.
- **Organic Share Loop**: **Built-in 2P Couch / Classroom Tablet Magnet** (zero accounts, instant rematch!) + **Daily Trick-Board (`#ft=<seed>`)** + compact spoiler-free **4×4 Emoji Territory Map**:
  ```
  🎯 Flick Turf #12 · 64% 🟥 vs 36% 🟦
  🟥🟥🟥🟦
  🟥🟥🟨🟦
  🟥🟦🟦🟦
  🟥🟥🟦🟦
  ```
- **Vertical-Slice LOC Budget (~740 JS LOC)**: Elastic disc + peg/wall bounce physics (`190`), `64×64` grid trail-paint & flood-fill enclosure engine (`180`), 3-tier AI bot shot evaluator + 2P turn flow (`140`), Canvas birch/linen/chalk texture & ripple renderer (`130`), Web Audio + `#ft=` share + `localStorage` (`100`).
- **Catalog Entry (`data/games.json`)**:
```json
{
  "id": "flick-turf",
  "title": "Flick Turf",
  "tagline": "Carrom disc-flicking meets loop-capture turf wars—1P vs clever bots or 2P pass-and-flick!",
  "description": "Pull, bank, and flick painted wooden Fox and Penguin pucks across a woven linen board! Every glide paints a wet chalk ribbon—loop back to your color or connect two teammates to pop-claim huge territory, shove rivals off bonus stars, and play 2P couch duels or Daily Trick-Boards with zero ads.",
  "category": "Strategy",
  "tags": ["strategy", "2p-local", "flick", "territory", "touch-ready"],
  "entry": "./games/flick-turf/index.html",
  "thumbnail": "./games/flick-turf/cover.svg",
  "controls": [
    "Click / Touch & drag any team puck — Aim with live bounce preview, release to flick",
    "Tab or 1–3 — Pick puck · Arrows — Aim · Hold/Release Space — Flick power",
    "R — Instant rematch · M — Mute sound"
  ],
  "aspectRatio": "1:1",
  "players": "1–2 Players",
  "featured": false,
  "addedAt": "2026-12-30",
  "author": "GamePad Studio"
}
```

---

### 5. Tiara Bandit (`games/tiara-bandit/`)
- **Category / Players / Ratio**: `Stealth` · `1 Player` · `16:10` · **Palette**: `velvet-gallery`
- **Orthogonality**: **91/100** (`STRONG ADDITION`; closest neighbor: *SnapJar* `11.0`, zero mechanical/palette overlap)
- **Upgrade Formula**:
  - **Core Hook**: Sweeping vision-cone suspense, sneaky hiding, and joyful treasure grabs (*Bob the Robber* × *Tiny Heist*).
  - **Fresh Theme & Toy**: Cozy Wes-Anderson-meets-dollhouse plush museum! Meet **Barnaby the Plump Badger-Butler** (tiny domino mask & squeaky polka-dot slippers) "borrowing back" goofy golden snacks (**The Cheese Tiara, Royal Cupcake, Disco Pickle, Golden Pretzel**) past **sleepy Robot-Mops, snoring Pigeon-Guards, and velvet rope lasers**! Zero weapons, zero police violence, zero dark-gritty burglary vibe.
  - **Signature Rule Twist — "Pizzicato Tip-Toe + Pop-Up Cardboard Box + 0.4s Whistle-Bonk"**: Hold `Shift` (or drag gently) to **Tip-Toe** noiselessly with musical pizzicato footsteps (normal running puffs visible Sound Ripples!). Hit `Space` to duck inside a **Pop-Up Delivery Box** right in front of guards—they pause, show a cartoon `?`, shrug, and wander on! Each room grants **1 Squeak-Cheese Decoy** (`E` / tap) to turn guards around. Getting spotted triggers a hilarious **party-whistle waddle** and **0.4s elastic bonk back to the room's welcome mat**—never wiping your whole run!
  - **Friction Fix**: Eliminates *Tiny Heist*'s brutal full-tower wipe, *Cat Bandit*'s fussy vase-drain timer, and *Bob the Robber*'s awkward mobile joypad! Ships crisp **tap-to-walk / swipe / Arrow+WASD**, unmistakable **3-color sightline cones** (cream = chill, amber = `?`, coral = `!`), and **8 bite-sized gallery rooms** + **Daily Vault**.
- **3-Second Thumbnail Fantasy (`cover.svg`)**: Overhead warm velvet-plum gallery with blush-marble checkerboard floor; Barnaby peeks wide-eyed out of a tilted cardboard box beside a glowing butter-gold pedestal holding a jeweled **Cheese Tiara**, while a snoring pigeon guard's warm-cream flashlight cone sweeps safely inches past a potted fern!
- **10-Second Cold-Start Hook**: Gallery Room 1 opens immediately with Barnaby on the red welcome mat, 2 feet from a potted fern and the gleaming **Golden Pretzel** behind one lazy Robot-Mop sweeping left/right. Step, duck into the box as the cone sweeps over (`?` pops over guard!), dash grab *SPARKLE!*, glide to the glowing exit skylight in 9 seconds!
- **6-Lens Magic Sauce**:
  - *Tactile Toy*: Soft animated slipper prints fading on marble, box-lid *flop* squash-and-stretch, expanding chalk Sound Ripples when trotting, bouncy velvet rope snap.
  - *3s Micro-Tension*: Dash loudly across open marble before the Pigeon turns back, or wait inside the box with heartbeat tick-tock as amber `?` shrinks?
  - *Low Floor / High Ceiling*: Casual players clear rooms with forgiving 0.4s whistle-bonk retries; perfectionists chase **0-Alert Ghost Ribbons + All 3 Cookie Coins**!
  - *Delight*: Barnaby's plump badger tail wiggles out behind tiny potted ferns; confused guards scratch their feathers; stolen snacks bob on a golden pillow above Barnaby's head.
  - *Replay*: **8 handcrafted Museum Rooms**, **Daily Seeded Vault**, `localStorage` Ghost Ribbon badges, speedrun personal bests, and 3 unlockable disguises (Cardboard Box, Laundry Basket, Potted Fern-Hat).
  - *Friction Killed*: Full-tower deaths, punishing noise-bar drains, cramped virtual joysticks, dark unreadable silhouettes.
- **30-Second Loop & Controls**: Read guard cones → tiptoe/run between pillars & ferns → toss 1 Squeak-Cheese decoy if tight → box-disguise on close calls → grab Cookie Coins + Main Golden Snack → dash through skylight! **Desktop**: `WASD / Arrows` move, hold `Shift` Tip-Toe, `Space` Pop-Up Box disguise, `E` toss Cheese Decoy, `R` retry room, `M` mute. **Touch**: Tap/hold anywhere to smoothly steer (short drag = tiptoe, far drag = trot) + 2 chunky bottom-right icon pills (Box / Cheese).
- **Procedural Audio & Unlocks**: Comedic plucked pizzicato bass sneaking notes, soft *sqeak* decoy whistle, hollow cardboard *thump*, slide-whistle party-toot on spot, shimmering harp arpeggio on skylight escape. Visual ripples + `!` / `?` icons cover 100% muted play.
- **Organic Share Loop**: **Daily Vault (`#tb=<seed>`)** speedrun & zero-alert bragging rights + spoiler-free Emoji Card (`🎩 Tiara Bandit #12 · 00:21.4 · 🙈 Ghost! · 🍪🍪🍪`).
- **Vertical-Slice LOC Budget (~800 JS LOC)**: Tile collision + 2D wall-occluded raycast sightline cones (`190`), guard patrol/peek/waddle/decoy/box AI (`200`), 8 compact museum rooms + Daily Vault generator (`160`), Canvas plush gallery renderer + footprints/ripples/hats (`150`), Web Audio + `#tb=` share + `localStorage` (`100`).
- **Catalog Entry (`data/games.json`)**:
```json
{
  "id": "tiara-bandit",
  "title": "Tiara Bandit",
  "tagline": "Tip-toe as a plump badger-butler, hide in cardboard boxes, and snatch goofy golden snacks!",
  "description": "Sneak through 8 velvet-pastel museum rooms and a Daily Vault to rescue the Cheese Tiara and Disco Pickle! Tip-toe silently past sleepy pigeon guards, toss rubber squeak-cheese decoys, freeze inside a pop-up cardboard box, and bounce back in 0.4 seconds on goofy whistle-bonks—zero weapons, zero ads.",
  "category": "Stealth",
  "tags": ["stealth", "comedy", "heist", "daily", "touch-ready"],
  "entry": "./games/tiara-bandit/index.html",
  "thumbnail": "./games/tiara-bandit/cover.svg",
  "controls": [
    "WASD / Arrows (or Touch & drag) — Sneak through gallery",
    "Hold Shift (or drag close) — Silent Tip-Toe Waltz",
    "Space — Pop-Up Cardboard Box disguise · E — Toss Squeak-Cheese decoy",
    "R — Instant room retry · M — Mute sound"
  ],
  "aspectRatio": "16:10",
  "players": "1 Player",
  "featured": false,
  "addedAt": "2026-12-30",
  "author": "GamePad Studio"
}
```

---

### 6. Critter Clues! (`games/critter-clues/`)
- **Category / Players / Ratio**: `Deduction` · `1 Player` · `1:1` · **Palette**: `sage-cork`
- **Orthogonality**: **90/100** (`STRONG ADDITION`; closest neighbor: *Astro 2048* `11.0`, zero mechanical/palette overlap — *also completely distinct from `Clue Bakery` backlog: zero story parlor, zero English prose!*)
- **Upgrade Formula**:
  - **Core Hook**: The sublime "aha!" cascade of pure **zero-guessing logical deduction** (*Clues by Sam* × *Mini-Murdle* × *LinkedIn Queens*).
  - **Fresh Theme & Toy**: Crisp Scandinavian **enamel-pin & corkboard** puzzle grid! **3×3** (Daily Warmup) or **4×4** (Main Daily Case) chunky rounded animal portrait cards (**Fox, Frog, Owl, Octo, Bear, Cat, Duck, Crab** wearing visual badge tags like **👑 Crown, 🧢 Cap, 🧣 Scarf, 👓 Specs**). The playful mystery: **Who dipped into the jam jar?** Flip every critter card to **Clean-Paws (`✨` teal badge)** or **Jam-Hands (`🍓` jamberry badge)**!
  - **Signature Rule Twist — "100% Zero-Text Icon Equations + Hover Highlight Links + Proof-Guard Hint"**:
    - Every revealed card displays a **tiny crystal-clear pictorial clue badge**—zero English paragraphs! Examples:
      - `↔ R2 : 2🍓` (Row 2 has exactly 2 Jam-Hands)
      - `↕ C3 : 1✨` (Column 3 has exactly 1 Clean-Paws)
      - `⊞ : 3✨` (3 adjacent neighbor cards touching this card are Clean-Paws)
      - `👑 = 🍓` (All Crown wearers have Jam-Hands)
      - `🦊 ≠ 🐸` or `↔ Pair =` (This pair shares or opposes status!)
    - **Hover / Focus any clue card** → the board instantly illuminates *every* referenced row, column, neighbor ring, or matching hat badge in warm gold!
    - **Auto-Dim Satisfied Clues** + gentle **Guess-Guard** (on by default: if a card isn't *mathematically forced yet*, it gives a silly `🤔` wobble with no harsh penalty, and the **Magnifier button** spotlights the *exact 1–2 clue cards* that prove the next move—teaching deduction instead of spoiling!).
  - **Friction Fix**: Shatters *Clues by Sam*'s English-paragraph barrier (ages 8–10 & global players solve immediately!), breaks the 1-puzzle-per-day wall with **unlimited procedural Practice Cases** alongside the **UTC Daily Case**, includes built-in **pencil-dot corner tags**, unlimited Undo, and zero ads/paywalls.
- **3-Second Thumbnail Fantasy (`cover.svg`)**: Clean Nordic corkboard framing a crisp `3×3` linen grid of smiling enamel-pin animals; one revealed Frog card shines a tiny `⊞ 2🍓` icon badge lighting golden dotted brackets around its neighbors while a Fox card flips dramatically to show sparkling jamberry paws!
- **10-Second Cold-Start Hook**: Warmup `3×3` starts with **2 revealed starter cards**, one flashing softly: `↔ R1 : 2🍓`. Hover or tap it → Row 1 glows gold, 1 card is already `🍓` and 1 is `✨`? Wait—that forces the 3rd card *instantly!* Tap → **flip `🍓!` *CHIME!* → reveals a NEW clue that unlocks the next card!** Chain-flip dopamine in 6 seconds!
- **6-Lens Magic Sauce**:
  - *Tactile Toy*: Smooth 3D CSS/Canvas card-flip scaleX animation, crisp enamel-pin stamp thud, gold bracket glow linking clue → targets, fluttering paper checkmarks as clues solve and dim.
  - *3s Micro-Tension*: Scanning the shrinking pool of lit clues to spot the single card that snaps logically into place without guessing!
  - *Low Floor / High Ceiling*: `3×3` Warmup teaches every icon glyph visually in <30s; `4×4` Daily & `4×4` Expert (multi-clue overlap chains) keep parents genuinely hooked!
  - *Delight*: Revealed Jam-Hands critters blush sheepishly with cute pink nose smudges; solving a board stamps **`CASE CLOSED!`** in sparkling wax seal confetti.
  - *Replay*: **Daily UTC Case (`3×3` + `4×4`)**, **Unlimited Seeded Cases**, `localStorage` daily calendar streak + fast solve times + 0-hint Golden Magnifier badge.
  - *Friction Killed*: Reading walls, guessing frustration, 1-per-day dead end, missing pencil marks, ad popups.
- **30-Second Loop & Controls**: Hover/focus lit clue → read glowing cells → mark corner pencil dot or stamp `✨ Clean` / `🍓 Jam` → **Proof-Guard confirms** → card flips revealing the next clue → earlier satisfied clues auto-dim → repeat to crisp wax-seal finale! **Mouse / Touch**: Tap card (cycles or opens radial `✨ / 🍓 / pencil` toggle — or quick-select active stamp pill at bottom!). **Keyboard**: `Arrows` move cursor, `1/C` Clean-Paws, `2/J` Jam-Hands, `H` highlight next logical clue-pair, `Z` undo, `M` mute.
- **Procedural Audio & Unlocks**: Crisp card-stock *flick*, wooden rubber-stamp *thump*, rising kalimba notes as chain flips cascade, soft muted marimba wobble on `🤔` unforced guess, triumphant chime chord on `CASE CLOSED!`. 100% playable muted.
- **Organic Share Loop**: **Peak Daily Ritual Virality** — spoiler-free Emoji Grid + time + hint count:
  ```
  🔎 Critter Clues #12 (4×4)
  ✨🍓✨🍓
  ✨🍓✨🍓
  ... (spoiler-free status: 🟩 = first-try proof, 🟨 = hint/guard)
  ⏱ 01:14 · 0 hints · #cc=12
  ```
  Plus **`#cc=<seed>`** links so families challenge the exact same board!
- **Vertical-Slice LOC Budget (~690 JS LOC — smallest in the entire slate!)**: Pure constraint-propagation solver + *guaranteed-unique zero-guess* generator (`240`), Canvas/DOM enamel-card grid + icon-clue renderer + live hover highlights (`220`), Proof-Guard, hint-pair highlighter, pencil dots & Undo (`130`), Web Audio + UTC Daily `#cc=` share + `localStorage` (`100`). *(Note: solver runs offline-fast `<15ms` per `4×4` board on Chromebooks via incremental unit propagation + single-step lookahead proof check!)*
- **Catalog Entry (`data/games.json`)**:
```json
{
  "id": "critter-clues",
  "title": "Critter Clues!",
  "tagline": "Zero-text daily animal deduction grid—every single flip is logically guaranteed, zero guessing!",
  "description": "Crack who dipped into the jam jar on a cozy enamel-pin corkboard! Hover any icon clue to light up its exact row, column, or neighbor ring—zero English paragraphs needed. Includes a gentle Proof-Guard, smart pair-hints, Daily UTC 3×3 & 4×4 cases, unlimited practice boards, and spoiler-free emoji shares—zero ads.",
  "category": "Deduction",
  "tags": ["deduction", "logic", "daily", "zero-text", "touch-ready"],
  "entry": "./games/critter-clues/index.html",
  "thumbnail": "./games/critter-clues/cover.svg",
  "controls": [
    "Click / Tap a card — Flip Clean-Paws (✨) or Jam-Hands (🍓) with active stamp pill",
    "Hover / Focus a clue — Highlights referenced cells automatically",
    "Arrow Keys — Move cursor · 1 / C = ✨ · 2 / J = 🍓 · H = Pair Hint",
    "Z — Undo · R — New practice board · M — Mute sound"
  ],
  "aspectRatio": "1:1",
  "players": "1 Player",
  "featured": false,
  "addedAt": "2026-12-30",
  "author": "GamePad Studio"
}
```

---

### 7. Pole-Pop! (`games/pole-pop/`)
- **Category / Players / Ratio**: `Physics` · `1 Player` · `4:3` · **Palette**: `enamel-cobalt`
- **Orthogonality**: **90/100** (`STRONG ADDITION`; closest neighbor: *Astro 2048* `11.0`; completely distinct from *Oops Express!* driving physics & *SnapJar* merge-drop!)
- **Upgrade Formula**:
  - **Core Hook**: Contraption anticipation and sparkling domino physics (*Cut the Rope* × *The Incredible Machine*).
  - **Fresh Theme & Toy**: Bright sunlit **magnetic dry-erase fridge-door workshop**! Crisp graph-dotted porcelain-white enamel board studded with chunky glossy **Red (`N`) & Blue (`S`) horseshoe magnets**, copper pinball bumpers, snip-string pins, and **Gimble**—a grinning magnetic chrome-marble hamster!
  - **Signature Rule Twist — "Live Polarity Flip + Gravity Invert Lever"**: Unlike passive drop-and-pray *Cut the Rope*, players command **real-time electromagnetic switches**!
    1. **Tap any horseshoe magnet (or `1–4`)** to *CLACK!* flip its polarity (`N`↔`S`). Dashed **magnetic field arcs** switch smoothly from pulling-inward swirls to pushing-outward chevrons *right before your eyes!*
    2. **Trigger Gravity Flip (`Space` / Brass Lever)** (1–2 arrow charges per puzzle!) to invert Gimble's pull straight to the ceiling and swing clean through **3 Golden Paperclip Stars** into the **Cozy Charging Basket**!
    3. **Persistent Setup Retry**: Reset snaps Gimble back to the pin *keeping every magnet polarity you tweaked*, turning experimentation into instant 1-second micro-adjustments!
  - **Friction Fix**: Eliminates *Cut the Rope*'s banner/interstitial ads, Ruffle *Bad Piggies* stutter (native 60 FPS sub-stepped physics with zero tunneling!), opaque hidden forces (live dashed push/pull field lines!), and tedious level rebuilds on retry.
- **3-Second Thumbnail Fantasy (`cover.svg`)**: Clean porcelain whiteboard with subtle teal graph dots; Gimble the glossy chrome hamster-ball whips along a curved cobalt magnetic arc between a red `N` horseshoe magnet and blue `S` magnet, sweeping 2 glowing amber paperclip stars straight toward a smiling woven charging basket!
- **10-Second Cold-Start Hook**: Level 1 starts with Gimble hanging on a single pin beside **1 giant pulsing `S` magnet** aiming right through 3 paperclip stars into the basket. Tap the magnet → *CLACK!* red/blue curved arcs turn into bold forward arrows pushing right! Click **`GO!`** (or snip pin) → *ZOOOOM-TING-TING-TING-BLOOP!* 3 stars in 5 seconds!
- **6-Lens Magic Sauce**:
  - *Tactile Toy*: Satisfying heavy fridge-magnet *CLACK*, glowing electric halo lines proportional to pull inverse-square force (soft-clamped for kid-friendly predictability!), shiny ribbon trail behind Gimble.
  - *3s Micro-Tension*: Timing that single mid-flight Gravity Flip or mid-pass polarity toggle to snatch the high-risk 3rd Paperclip Star!
  - *Low Floor / High Ceiling*: Levels 1–4 teach snip + flip visually; Levels 9–12 chain oscillating polarity slingshots + ceiling gravity arcs; plus **1-Extra-Magnet Sandbox Remix** after clearing!
  - *Delight*: Gimble grins wider as speed peaks, eyes spin when trapped in twin-magnet orbit, and charging basket pops joyful little copper sparks on catch.
  - *Replay*: **12 handcrafted Contraptions**, **Daily Contraption Seed**, `localStorage` 3-Star strip + **0-Flip Challenge Badge**, and 3 Gimble shell tints (Chrome, Bubblegum, Mint).
  - *Friction Killed*: Mid-level ads, laggy emulators, invisible force fields, tedious full reset.
- **30-Second Loop & Controls**: Preview field lines → tap magnets to set `N`/`S` → snip pin (`GO!`) → optionally toggle magnets (`1–4` / tap) or invert Gravity (`Space`) mid-flight → scoop 3 stars → land in basket (or instant `R` keep-setup retry!). **Mouse / Touch**: Tap magnets to flip, tap pin/GO to launch, tap gravity lever to flip. **Keyboard**: `1–4` flip magnets, `Space` launch / Gravity Flip, `R` reset keeping setup, `Shift+R` factory reset, `M` mute.
- **Procedural Audio & Unlocks**: Punchy magnetic *CLACK-THUMP*, soft harmonic hum ramping with magnetic force proximity, crisp *snip*, metallic paperclip *TING!* ascending pitch across 3 stars, woozy downward/upward *WHOOP* on gravity flip. Full dashed arrows + animated halo rings when muted.
- **Organic Share Loop**: **`#pp=<code/seed>`** URL hash encoding magnet layout & Daily Contraption challenge + **Emoji Star Strip** (`🧲 Pole-Pop! · 12/12 Cleared · Daily #12: ⭐⭐⭐ (1 Flip!)`).
- **Vertical-Slice LOC Budget (~790 JS LOC)**: Sub-stepped clamped-dipole/gravity/spring/pin solver (`250`), 12 handcrafted contraptions + verified Daily generator (`220`), Canvas enamel whiteboard + live field-arc renderer + squash/ribbon (`210`), Web Audio + `#pp=` code + `localStorage` (`110`).
- **Catalog Entry (`data/games.json`)**:
```json
{
  "id": "pole-pop",
  "title": "Pole-Pop!",
  "tagline": "Flip fridge magnets and invert gravity to slingshot a chrome hamster through paperclip stars!",
  "description": "Set colorful N/S horseshoe magnets on a dry-erase workshop board, preview the live curved field lines, snip the pin, and flip gravity mid-flight! Solve 12 handcrafted magnetic contraptions plus a Daily Contraption, reset in <0.1s while keeping your tweaked magnet setup, and share #pp= trick routes—zero ads.",
  "category": "Physics",
  "tags": ["physics", "magnets", "contraption", "puzzle", "touch-ready"],
  "entry": "./games/pole-pop/index.html",
  "thumbnail": "./games/pole-pop/cover.svg",
  "controls": [
    "Click / Tap magnets (or keys 1–4) — Flip N / S polarity anytime",
    "Click pin / GO (or Space) — Launch Gimble into motion",
    "Space or Gravity Lever mid-flight — Invert board gravity",
    "R — Instant reset keeping your magnet setup · M — Mute sound"
  ],
  "aspectRatio": "4:3",
  "players": "1 Player",
  "featured": false,
  "addedAt": "2026-12-30",
  "author": "GamePad Studio"
}
```

---

### 8. Pebble Isle (`games/pebble-isle/`)
- **Category / Players / Ratio**: `Sandbox` · `1 Player` · `16:10` · **Palette**: `lagoon-ceramic`
- **Orthogonality**: **86/100** (`STRONG ADDITION`; closest neighbor: *SproutLab* `16.94`, zero mechanical/palette overlap — extruded hex tile-matching vs. cellular falling-sand alchemy!)
- **Upgrade Formula**:
  - **Core Hook**: Meditative, tactile "click-snap" edge matching & living miniature world building (*Dorfromantik* × *Townscaper*).
  - **Fresh Theme & Toy**: Hand-painted **ceramic & wooden archipelago tiles** gently bobbing inside a shimmering turquoise lagoon! Extruded 2.5D flat-top hexagons with 4 cozy edge types: **Meadow (tiny wildflowers & sheep)**, **Pine Grove (puff evergreens)**, **Cottage Quay (terracotta roofs with curling smoke)**, and **Canal Stream (sparkling curved brook)**—plus rare **Windmill & Lighthouse** landmarks!
  - **Signature Rule Twist — "Chime-Streak Stacks + Quest Bubbles + Daily Island Postcard"**:
    1. Click-snapping a tile emits a warm **pentatonic marimba chord** stacked by matched edges (`1–6`). Nail a **6/6 `PERFECT!`** and the tile blooms instantly with a spinning **tiny windmill / cherry blossom / leaping dolphin** and grants **+1 bonus tile!**
    2. Floating **Quest Bubbles** (e.g., `[🌲 × 4]`, `[🏠 × 3]`) hover over clusters—match that exact connected count to earn **+4 bonus tiles & flying seagull confetti!**
    3. Toggle **Classic Stack** (finite deck chasing high score) or **Endless Breeze** (infinite cozy building + unlimited Undo) right on the top bar.
  - **Friction Fix**: Eliminates *Dorfromantik*'s desktop-download prototype wall (instant browser iframe HTML5!), adds gentle goals & living quest rewards missing from *Townscaper*'s blank web demo, ships **1-click Undo**, **smooth ghost rotation**, and **subtle sparkling edge glow dots** showing valid matching seams so 8-year-olds spot sweet placements in 0.5 seconds!
- **3-Second Thumbnail Fantasy (`cover.svg`)**: Overhead slightly tilted cerulean lagoon glistening with sunlit ripples; 7 extruded wooden hex tiles snug together forming a miniature island with terracotta cottages, miniature puff pines, a sparkling curving canal, a tiny spinning cream windmill, and two paper-white seagulls circling above `+120!` chime sparks.
- **10-Second Cold-Start Hook**: Start on a gorgeous pre-placed **Center Meadow-Harbor Hex** surrounded by 6 gently bobbing seafoam outlines. Tile #1 hovers under your cursor snapping magnetically to the nearest slot—tap `Q/E` or `Right-Click` (or tap Rotate badge) → edges light bright gold! Click → *CLACK-DING!* Water ripple spreads outward, a little sheep bounces onto the meadow, and `+40` floats upward! Instant zen joy.
- **6-Lens Magic Sauce**:
  - *Tactile Toy*: Soft extruded hex bevel drop-shadow, gentle bob-in settle animation on snap, concentric lagoon water rings, tiny animated chimney smoke & windmill blades.
  - *3s Micro-Tension*: Connect the meadow right now for an easy `+20`, or hold out 1 rotation to seal a `5/6` pocket near the `[🏠 × 3]` Quest Bubble?
  - *Low Floor / High Ceiling*: Every empty border hex accepts any tile (zero frustrating unplayable deadlocks!); pros chain multi-cluster quests and `6/6` Perfect streaks to balloon a 30-tile deck past 80 tiles!
  - *Delight*: Every finished cluster spawns tiny living details (bobbing rowboats in canals, tiny white gulls, flickering cottage windows!).
  - *Replay*: **Daily Island Seed** (identical 30-tile deck worldwide!), **Endless Breeze**, `localStorage` saved island snapshots + high-score gallery + 2 unlockable water tints (Coral Cove, Sunset Apricot).
  - *Friction Killed*: Desktop download barrier, blank zero-goal sandbox drift, harsh placement locks, missing Undo, cramped rotation controls.
- **30-Second Loop & Controls**: Preview next hex + deck count → drag/hover onto pulsing seafoam slot → rotate (`Right-Click` / `Q/E` / wheel / Tap ring) checking golden match pips → click/tap to snap → chime chord + water ripple + living props sprout → close Quest Bubbles for bonus tiles! **Desktop**: Mouse move/click, `Right-Click` or `Q/E` or `Space` or scroll wheel rotate, `WASD/Arrows` pan, `Z` undo, `R` new island, `M` mute. **Touch**: Tap slot to preview ghost → tap again to rotate or tap green **Place ✓** check (zero accidental mis-drops!) + pinch/button zoom.
- **Procedural Audio & Unlocks**: Warm wooden-marimba chord (pentatonic scale stacking 1 note per matched edge!), soft splashing shore *whoosh*, airy wind-chime cascade on `PERFECT 6/6!`, gentle gull-squeak chirp on Quest clear. Full gold-pip highlights & floating sparkle bursts when muted.
- **Organic Share Loop**: **Daily Island Seed (UTC)** + **`#pi=<compact-base64>`** live island snapshot link (encodes axial coords + tile type + rotation in ~100 chars so parents/friends open your *actual built island*!) + **Emoji Postcard**: `🏝 Pebble Isle #12 · 2,840 pts · 4✨ Perfects · 22 tiles`.
- **Vertical-Slice LOC Budget (~770 JS LOC)**: Axial hex math + BFS connected-cluster quest engine + Undo stack (`220`), extruded 2.5D procedural Canvas renderer (trees, cottages, canals, smoke, windmills, ripples, gulls) (`280`), pointer/touch ghost placement + rotation + Daily deck (`140`), Web Audio pentatonic marimba + `#pi=` serializer + `localStorage` (`130`).
- **Catalog Entry (`data/games.json`)**:
```json
{
  "id": "pebble-isle",
  "title": "Pebble Isle",
  "tagline": "Snap painted ceramic hex tiles into a living lagoon island with rising marimba chords!",
  "description": "Rotate and place cozy meadow, pine, cottage, and canal hex tiles to grow a miniature diorama island in the browser! Complete floating Quest Bubbles for bonus tiles, nail 6/6 Perfect matches to sprout spinning windmills, toggle Endless Breeze with Undo, and share #pi= live links to your Daily Island—zero ads.",
  "category": "Sandbox",
  "tags": ["cozy", "hex-builder", "diorama", "daily", "touch-ready"],
  "entry": "./games/pebble-isle/index.html",
  "thumbnail": "./games/pebble-isle/cover.svg",
  "controls": [
    "Hover / Tap empty seafoam hex — Preview tile & gold match sparks",
    "Right-Click / Q / E / Space / Wheel — Rotate tile (Tap again on touch)",
    "Click / Tap Place ✓ — Snap tile · WASD / Arrows — Pan camera",
    "Z — Undo last tile · R — New island · M — Mute sound"
  ],
  "aspectRatio": "16:10",
  "players": "1 Player",
  "featured": false,
  "addedAt": "2026-12-30",
  "author": "GamePad Studio"
}
```

---

## Builder Handoff: Shared Technical Guardrails (All 8 Games)
- Copy structural shell from [`games/_template/`](../games/_template/) (`index.html`, `style.css`, `game.js`, `cover.svg`) using relative `./` paths only.
- Wrap all `localStorage` reads/writes in `try { ... } catch {}` with versioned keys (`gamepad_<slug>_v1`).
- Use `devicePixelRatio` capped at `2` (Chromebook 60 FPS safety!) and fixed-timestep clamping (`dt <= 0.05s`) for physics/motion games.
- Keep `cover.svg` clean, sunlit, bold, readable at **260px card width**, and faithful to each game's exact craft palette.
- Every `#code=` hash parser must safely validate/truncate input so malformed links silently fall back to today's Daily Seed (zero crashes, zero XSS via DOM text nodes only).

---

## Top 4 Recommendations to Build Tonight

Optimize tonight's sprint for **highest retention per LOC**, **maximum portfolio diversity**, **organic zero-backend sharing**, and **lowest physics/tuning risk**:

1. **`critter-clues` — Critter Clues! (`Deduction`, `1P`, `1:1`, ~690 JS LOC)**
   - **Why first**: Smallest codebase in the slate, zero physics/collision tuning risk, fills a completely empty **Daily Logic** ritual slot, rides the exploding *Clues by Sam* / *Queens* trend while **solving English clue friction** for ages 8–10 worldwide, and ships a killer spoiler-free emoji share grid.
2. **`flick-turf` — Flick Turf (`Strategy`, `1–2P`, `1:1`, ~740 JS LOC)**
   - **Why second**: Highest orthogonality score (**92/100**) and fills GamePad's #1 missing **competitive 2P couch/tablet strategy** slot! Zero keyboard crowding, gorgeous birch-and-linen shelf appeal, and instant "one more flick!" replayability for families.
3. **`boing-putt` — Boing Putt! (`Sports`, `1P`, `16:10`, ~720 JS LOC)**
   - **Why third**: Opens the brand-new `Sports` shelf with instant 3-second thumb/mouse joy, crisp visual bank-shot comedy, unified slingshot + slow-mo re-sling (fixing *Golf Zero*'s #1 complaint), and tight `Daily 3-Hole Cup` replays.
4. **`bento-belt` — Bento Belt! (`Action`, `1–2P`, `16:10`, ~760 JS LOC)**
   - **Why fourth**: Replaces starter `Action` feel with vibrant, laughing, zero-text food-sorting chaos AND adds **2P Couch Co-op Assembly Line**! Unbeatable thumbnail pop next to the calmer linen/corkboard tiles.

> **Total estimated JS budget across all 4 Tonight builds**: **~2,910 LOC** across 4 completely distinct categories (`Deduction`, `Strategy`, `Sports`, `Action`), 4 utterly non-overlapping craft palettes, 2 solo + 2 local 1–2P games, and zero external dependencies!
> **Runner-Up (#5 if time allows)**: **`pebble-isle`** (`Sandbox`, ~770 JS LOC) adds calm cozy contrast right beside the punchy energy of the Top 4. Save **`bloop-blitz`**, **`tiara-bandit`**, and **`pole-pop`** for Wave 2 so their 12 microgames, raycast sightlines, and dipole physics get full balance polish!
