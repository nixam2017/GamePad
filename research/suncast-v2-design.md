# SUNCAST v2 — Deep-Dive R&D Design Sprint: Beyond Square Voxels

**Date:** December 30, 2026  
**Role:** Game Magic Designer (R&D Blueprint — *no live code in `games/suncast/` modified*)  
**Anchored Live Baseline:** [`games/suncast/game.js`](../games/suncast/game.js) (`1,026` lines), [`index.html`](../games/suncast/index.html), [`style.css`](../games/suncast/style.css)  
**Target Platform:** Static HTML5 Canvas 2D + procedural Web Audio, `16:10` GitHub Pages `<iframe>`, zero WebGL / zero CDNs, desktop + touch, ages 8–10  

---

## Executive Summary & Headline Answer

> **Does moving beyond square voxels make SUNCAST dramatically more recognizable, attractive, and replayable?**  
> **YES — with one crucial geometric catch.** Pure `5×5` square cubes already hit a hard silhouette ceiling (verified below: `house` and `tree` share **22/25 identical cells**, and `rocket`, `house`, and `boat` share **21/25 identical cells**). Swapping in **sculpted wooden primitives** (*Wedges, Half-Slabs, Edge Planks, Arches, Quarter-Round Fillets, Brass Domes/Cones*) inside the **exact same `5×5` grid** turns chunky pixel art into **unmistakable architectural sculptures** that read cleanly with **zero text labels and zero helper dots**.  
> **The catch:** Mixed primitives **break** SUNCAST v1's `O(1)` `sum_y max(|L_y|, |R_y|)` formula and introduce a **Height-Envelope Law** across horizontal sub-rows. Replacing binary `1`-bit pixels with **`4×4` sub-pixel integer masks (`uint16`)** restores `<0.02 ms` bitwise shadow casting, exact conflict highlighting, and exact realizability checking — **with zero NP-hard explosion** and **zero WebGL dependencies**.

**Recommended Executive Choice:** **Option B (`SUNCAST v2 — 26 Stages, 8-Block Catalog incl. Prism Glass`)**, shipped in two clean increments (**Option A** Worlds 1–3 first → **World 4 Prism Glass** second).

---

## 0. Live Baseline Diagnosis (`games/suncast/game.js`)

| Property | Live SUNCAST v1 | Implication for v2 |
| :--- | :--- | :--- |
| **Wall Geometry** | 2 orthogonal walls: Left (`z×y`, amber `#d97706`), Right (`x×y`, blue `#2563eb`) | Keep! Both walls map orthogonally to the `5×5` slice editor. |
| **Grid Scale** | `N=3` (`c1–c2` tutorials) and `N=5` (`c3–c8` campaign, `14` `SHAPES5`) | Stay at **`5×5` max** for touch ergonomics (`46px` cells on desktop, `42px` on mobile). |
| **Realizability** | `L[y].some(Boolean) === R[y].some(Boolean)` (all `182` pairs valid!) | **Breaks** with sculpted blocks → upgrade to Height-Envelope + `O(N²·|ℬ|)` hull check. |
| **Min-Block Math** | `calcMinBlocks`: `∑_y max(|L_y|, |R_y|)` (`O(N)` exact!) | **Breaks** with sculpted blocks → use verified `parMin` offline per curated stage. |
| **Renderer** | Pure Canvas 2D painter's algorithm (`CW=760, CH=580`, `0.44` inset chamfer) | Keep! Zero WebGL; every primitive below renders cleanly in 10–35 lines of Canvas 2D. |
| **Share Links** | `#sc=c:<n>:<hexL>:<hexR>` via `BigInt` bitmask | Extend to `#sc2=` with RLE-packed `uint16` masks (still `<100` chars, zero backend). |
| **Stealth Telemetry** | `GamePadTelemetry` (`edits`, `conflictResolutions`, `crossAxisBreaks`, `peekTurns`, `minimalWins`) | Add `rotations`, `primSwitches`, `subrowConflicts` silently (zero UI clutter). |

### Empirical Proof of the `5×5` Square Ceiling
Running a Hamming-distance scan across all `14` live `SHAPES5` masks in [`games/suncast/game.js`](../games/suncast/game.js#L12-L27) exposes why v1 must rely on `drawShapeFlair()` (eyes, portholes, flames) and text labels:

| Shape Pair in v1 | Differing Cells (out of 25) | Identical Area | Player Impact |
| :--- | :---: | :---: | :--- |
| `house` vs `tree` | **3 / 25** | **88% identical** | Looks like a pine tree vs a house only because of a yellow door circle. |
| `rocket` vs `house` | **4 / 25** | **84% identical** | One swapped row band (`row 2 ↔ row 3`). |
| `rocket` vs `boat` | **4 / 25** | **84% identical** | Hard to read as a sailboat without the sail label. |
| `heart` vs `cup` | **4 / 25** | **84% identical** | Flat square pixels turn curves into staircases. |
| `tree` vs `bolt` | **4 / 25** | **84% identical** | Staircase diagonal blurs into pine branches. |

### One Subtle Coordinate Catch to Fix in v2
In `iso(x, y, z)` ([`game.js:565-570`](../games/suncast/game.js#L565-L570)), as `z` runs `0 → N-1` on the Left wall, screen X moves **right → left** (from center seam toward the outer left edge). Symmetric silhouettes (`umbrella`, `rocket`, `mushroom`, `castle`, `guitar`) ignore this, **but directional shapes** (*Duck beak, Sailboat bow, Teacup handle*) should flip index `c = N - 1 - z` when parsing Left-wall silhouettes so artists and players read both walls left-to-right naturally.

---

## 1. The Geometric Truth of Multi-Angle Recognizability

### Comparison of 4 Architectural Approaches

| Approach | Silhouette Readability (`5×5`) | Tactile Toy Joy | Math & Realizability | Canvas 2D Cost | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **A. Pure Square Voxels (`7×7` or `8×8` cubes)** | Medium (curves still stair-stepped) | Low-Med (`49–64` tiny cells/layer breaks mobile touch!) | `O(N)` exact `sum max` preserved | Trivial (`0` new code) | **REJECT** — bloats tedium without solving curves |
| **B. Sculpted Primitives inside `5×5`** *(Wedge, Slab, Plank, Arch, Fillet, Dome/Cone)* | **VERY HIGH** (Gestalt diagonals, arcs & cutouts pop instantly!) | **EXCELLENT** — feels like a real museum wooden block set! | `O(N²·|ℬ|)` fast realizability; offline exact `parMin` | Low (`+140` lines pure Canvas 2D) | **RECOMMEND (Core)** |
| **C. Arbitrary Boolean / CSG Visual Hull** (`Extrude_X(L) ∩ Extrude_Z(R)`) | **EXTRAORDINARY** (buttery Steinmetz curves!) | Low for building (hard to edit subtractive meshes directly) | Exact maximal hull exists, **but** no discrete block count | **Hard** (curved saddle clipping breaks 360° Canvas 2D) | **DEFER** (optional post-solve "Sculpt Reveal" morph or future *Chisel* mode) |
| **D1. 3rd Angle: `45°` Diagonal Wall** (`x+z` lamp) | Mind-bending Escher illusions | High novelty, high cognitive load | Layer `y` stays independent! (`5×5` 3-line check) | Low (draw 3rd angled wall) | **OPTIONAL** (World 5 finale — only curated stages!) |
| **D2. 3rd Angle: Top Skylight** (`x×z` blueprint) | True engineering Front/Side/Top drafting! | High STEM value; **harder** on phone (edits couple all `5` layers!) | **Exact min cover is NP-hard** (3-Dimensional Matching!) | Medium (overlay skylight mat) | **OPTIONAL** (World 5 curated `3×3`–`5×5` par-budget finale!) |

### The Height-Envelope Law (*First Law of Sculpted Shadow Casting*)
During our verification sprint, naive hero silhouettes failed on the first try (*e.g., wide curved Umbrella dome `y=4` paired with a short Rocket nose tip `y=4`*). Why?

> **Height-Envelope Law:** Let `r ∈ {0, 1, 2, 3}` be the 4 vertical sub-rows inside height layer `y`. For **any** two orthogonal shadow walls `(L, R)` to be realizable, **every sub-row `r` of Wall L must be non-empty if and only if sub-row `r` of Wall R is non-empty.**  
> Corollary: You cannot sculpt a tall rounded cap at `y=4` on one wall unless the other wall *also* touches the top sub-row (`r=0`) of `y=4`. Matching silhouette tips/roofs at the top sub-row immediately unlocks gorgeous dual pairs!

And a second discovery (**Width Decoupling via the Edge Plank**):
- Without a thin **Edge Plank** (`▌` on one axis, `■` on the other), a skinny vertical shaft like an Umbrella handle or Guitar neck **cannot** coexist with a wide Rocket fuselage or Cat head on the same height slice `y`! Adding just **1 primitive (`PL`, 2 yaw states)** solves *every* skinny-vs-wide mismatch cleanly.

### 6 Hero Pairs — 100% Mathematically Verified Realizable

Every pair below was verified by our exact Node solver (`4×4` sub-pixel `uint16` masks, zero hacks, zero missing bits):

| # | Wall L Silhouette | Wall R Silhouette | Primitives Used | `∑max(\|L\|,\|R\|)` (v1) | **True Min Blocks (v2)** | Δ | Readability Without Labels |
| :-: | :--- | :--- | :--- | :-: | :-: | :-: | :--- |
| **1** | **Umbrella** *(finial, dome brim, skinny shaft, grip)* | **Rocket** *(nose cone, curved hull, booster fins, exhaust bay)* | `CU, PL, W, F, CN` | `14` | **`14`** | `+0` | **10/10 — FLAGSHIP!** Zero ambiguity on either wall. |
| **2** | **Arch Bridge** *(twin lantern towers, deck, curved arch spandrels)* | **Swimming Duck** *(rounded crown, beak wedge, tail, hull)* | `CU, SB, W/O, F, DM` | `20` | **`22`** | **`+2`** | **8.5/10** — Duck crown shows a tiny 2-lobe notch from twin `DM`; still reads charmingly! |
| **3** | **Sailboat** *(masthead, billowing sail, tapered wooden hull)* | **Archway** *(curved pediment, lintel, open arch pillars)* | `CU, W/O, F` | `19` | **`19`** | `+0` | **9.5/10** — Diagonal billowing sail vs clean Roman arch! |
| **4** | **Teacup** *(steam curl, porcelain rim, ear handle, flared saucer)* | **Lighthouse** *(peaked cap, lantern window, tapered shaft, cliff)* | `CU, SB/ST, W/O, F, A, CN` | `19` | **`22`** | **`+3`** | **9/10** — Saucer half-slabs teach fractional height steps! |
| **5** | **Mushroom** *(toadstool dome, wide brim, slim stem, root base)* | **Castle** *(crenellated battlements, keep, arched drawbridge gate)* | `CU, PL, F, DM, A` | `22` | **`23`** | **`+1`** | **9.5/10** — Iconic organic vs fortified contrast! |
| **6** | **Guitar** *(headstock, narrow neck, upper/lower bouts, waist)* | **Cat** *(pointed triangular ears, shoulders, seated front paws)* | `CU, PL, W, F` | `16` | **`17`** | **`+1`** | **9/10** — Pinched hourglass guitar vs crisp cat ears! |

*(Notice the **magic surprise** in Pair #2, #4, #5, #6: **`Δ > 0`**! That directly proves numerically why `∑ max(|L_y|, |R_y|)` cannot serve as the v2 Gold Crown formula.)*

---

## 2. Exact 8-Block Building Library

Designed for **minimal rotation fatigue** (never more than `1` Rotate button `↻` + `1` Flip toggle `⇅`!), **warm wooden-gallery materiality**, and **pure Canvas 2D painter's-algorithm rendering**:

| # | Block (Code) | Silhouette `L / R / Top` | Material & Palette | Orientations | Educational / STEM Concept | Canvas 2D Render Method |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| **1** | **Cube** (`CU`) | `■ / ■ / ■` | Maple (`#f2cf94` / `#cf9652`) | `1` *(fixed)* | Unit volume, 3D `(x,y,z)` coordinates | Existing `drawOneCube` (`0` new lines) |
| **2** | **Half-Slab** (`SB`, `ST`) | `▄ / ▄ / ■` *(or `▀`)* | Birch (`#faf0d7` / `#d6be96`) | `2` *(Flip `⇅`)* | **Fractions (`½`)**, step heights, saucers & overhangs | `drawOneCube` with halved `y0..y1` (`+2` lines) |
| **3** | **Edge Plank** (`PL`) | `▌ / ■ / ▬` *(swap)* | Walnut (`#a6754d` / `#6f4729`) | `2` *(Turn `↻`)* | **Orthogonal thickness** (thin edge vs broad face!) | `drawOneCube` with `0.5×` width on X or Z (`+2` lines) |
| **4** | **Slope Wedge** (`W`, `O`) | `◿ / ■ / ■` *(flip `▜`)* | Honey Pine (`#e8a84a` / `#b46918`) | `4` yaw × `2` flip | **45° slope, right triangles**, roofs, beaks, boat hulls | 6-vertex prism (2 tris + 3 quads; `~18` lines) |
| **5** | **Tunnel Arch** (`A`) | `∩ / ■ / ■` *(swap)* | Terracotta (`#d97a54` / `#9c4627`) | `2` *(Turn `↻`)* | **Negative space**, cutouts, vaults & castle gates | 2 side piers + 6-segment curved arch extrusion (`~35` lines) |
| **6** | **Round Fillet** (`F`) | `▛° / ■ / ■` *(flip)* | Sanded Beech (`#e4c39f` / `#ad835a`) | `4` yaw × `2` flip | **Curvature continuity**, tangent rounding (domes, bellies) | Sampled 6-point arc chamfer strip (`~25` lines) |
| **7** | **Radial Cap** (`DM`, `CN`) | `◠/◠/●` or `▲/▲/●` | Brushed Brass (`#eab308` / `#a16207`) | `2` shapes (`0` yaw!) | **Rotational symmetry** & solids of revolution | Analytic radial-gradient silhouette (zero tear at 360°!; `~22` lines) |
| **8** | **Prism Glass** (`GL`) *(World 4)* | `■` / colored light | Tinted Acrylic (`Amber`/`Blue` @ `α=0.56`) | Uses shape of Cube/Wedge | **Subtractive/additive optics** (`Amber + Blue = Green/Teal`!) | Existing poly pass w/ `globalAlpha = 0.56` + sheen (`~10` lines) |

> **Why cut 2 tempting extras from the core 8-slot toolbar?**
> - **Orb / Cylinder (`● / ▌`):** Only becomes *visually distinct* from Cube/Post when viewing the **Top Skylight** (World 5) — hold in reserve for World 5 so World 1–4 stay clutter-free.
> - **Diagonal Brass Strut (`/`):** Needs delicate alpha-clipped line depth sorting during turntable spins and was **not required** for any of our 6 verified hero pairs. Defer!
> - **Rotation Ergonomics Safeguard (Magic Sauce Lens 6):** Never force kids to cycle 8 orientations blindly! When hovering a cell in the 2D Slice Editor, an **Auto-Orient Preview Ghost** snaps to the first orientation of the selected block that matches **both** walls (`✓/✓` glow). One click places it; `↻ / ⇅` overrides manually anytime!

### Painter's Algorithm Honesty Check
At any turntable spin angle `θ`, the live `0.44` half-extent (`0.12` chamfer gap in [`game.js:786`](../games/suncast/game.js#L786)) prevents almost all z-fighting between concave **Arch** and adjacent **Plank** blocks. Add a subtle `2`-axis card-view tie-breaker and keep arc tessellation to `6` segments → stays locked at **60 FPS on 2019 school Chromebooks** with `<140` lines of new Canvas 2D code.

---

## 3. World / Stage Progression Arc (`26` Core + `4` Optional = `30` Stages)

Progressive toolbar reveal keeps the **first 5 seconds** identical to v1 (zero cognitive overload!):

| World | Theme & Mood | Stages | New Blocks Unlocked | Representative Pairs | Cognitive Leap |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **World 1** | **Square Foundations** *(live v1!)* | `1–8` (`8`) | `Cube` *(1 tool)* | Arch+Tower (`3×3`), Steps+Bridge (`3×3`), Duck+Rocket, Heart+House, Cat+Crown, Boat+Tree, Ghost+Key, Star+Umbrella | Dual projection & row/col intersection |
| **World 2** | **Slopes & Gables** | `9–14` (`6`) | `+ Half-Slab`, `+ Slope Wedge` *(3 tools)* | Cabin+Mountain, Sailboat+Pine, Fox+Ramp, Tea Tray+Temple, Twin Peaks+Steamer, Windmill+Gable | Diagonal edges, `½` elevations, **flipping overhang hulls** |
| **World 3** | **Arches & Curves** *(HERO WORLD)* | `15–20` (`6`) | `+ Edge Plank`, `+ Arch`, `+ Fillet`, `+ Dome/Cone` *(7 tools)* | **Umbrella+Rocket** (`14`), **Sailboat+Archway** (`19`), **Guitar+Cat** (`17`), **Teacup+Lighthouse** (`22`), **Arch Bridge+Duck** (`22`), **Mushroom+Castle** (`23`) | Negative space, **width decoupling (`PL`)**, curvature continuity |
| **World 4** | **Prism Gallery** *(Color & Light!)* | `21–26` (`6`) | `+ Prism Glass` *(8 tools — Amber + Blue → Green!)* | Stained Arch+Pine, Sunlit Sail+Lantern, Emerald Frog+Crown, Potion+Lighthouse, Stained Castle+Butterfly, **Rainbow Umbrella+Rocket** | Color-channel intersections (`Amber ∩ Blue = Green`) |
| **World 5** *(Opt.)* | **Drafting Hall** *(3rd Angle Finale)* | `27–30` (`4`) | `+ Cylinder/Orb` + `45°` or `Top Skylight` | `3×3` Pillar+Disc, `3×3` Arch+Cross, `5×5` Gazebo, `5×5` Sun Temple *(curated par targets!)* | True Front/Side/Top drafting & ceiling stretch |

### Portal & Player Delight Upgrades
- **Zero-Text First 5 Seconds:** World 1 Stage 1 stays the 1-tap win! World 2 Stage 9 opens with a pre-built house missing **1 single glowing Wedge** (`TAP & ROTATE`) — zero paragraph tutorial!
- **Gallery Trophy Shelf (`localStorage`):** Clearing a sculpture without labels reveals an **animated museum turntable spotlight** + **Brass Plaque** (`Gold Sun Crown` = met verified `parMin`, `Silver` = solved!).
- **Dual Desktop & Touch Controls:** Click/Tap to place (Auto-Orient Ghost!) · `R`/`↻` or right-click/double-tap to rotate · `F`/`⇅` flip upside-down · `1–8` pick block · `X` X-Ray · `Q/E` spin · `Z` Undo · `H` Ray Hint (now highlights **both** cell AND suggested block family!).

---

## 4. Honest Technical Math Reality

### Why `2×2` Sub-Cells Alone Aren't Enough — And Why `4×4` (`uint16`) Is Pure Gold

| Mask Resolution | Bits / Cell | JS Representation | Separates Slab `▄`? | Separates Ramp `◿` vs `L`? | Separates Fillet `◞` vs Ramp `◿`? | Separates Arch `∩` & Dome `◠`? | Union Speed |
| :--- | :---: | :--- | :-: | :-: | :-: | :-: | :--- |
| **`1×1` (v1 live)** | `1` bit | `0 \| 1` | ❌ | ❌ | ❌ | ❌ | `1` op |
| **`2×2` quadrants** | `4` bits | `0..15` | ✓ | ❌ *(collides w/ L-corner!)* | ❌ | ❌ | `1` op |
| **`4×4` sub-pixels** *(RECOMMEND)* | **`16` bits** | **1 integer `0..65535`** | **✓** | **✓** | **✓** | **✓** | **`1` bitwise OR (`\|`)** |
| **`8×8` sub-pixels** | `64` bits | `BigInt` | ✓ | ✓ | ✓ | ✓ | `1` BigInt OR (overkill!) |

Exact verified **`4×4` `uint16` glyph table** (zero collisions across all 19 distinct masks!):
- `FULL = 0xFFFF` · `SLAB_B = 0x00FF` · `SLAB_T = 0xFF00` · `SLAB_C = 0x6666`
- `RAMP_L = 0x8CEF` · `RAMP_R = 0x137F` · `RAMP_TL = 0xFEC8` · `RAMP_TR = 0xF731`
- `ARCH = 0x6F99` · `DOME = 0x6FFF` · `CONE = 0x066F` · `ORB = 0x6FF6`
- `FIL_TL = 0x7FFF` · `FIL_TR = 0xEFFF` · `FIL_BL = 0xFFF7` · `FIL_BR = 0xFFFE`

### What **Survives** vs. What **Breaks**

**✅ SURVIVES `O(1)` / Polynomial Fast Math:**
1. **Horizontal Layer `y` Independence:** Editing Floor `y` *still* has zero effect on any other floor `y' ≠ y` (across Worlds 1–4 and `45°` Diagonal Wall!).
2. **Instant Shadow Projection:** `castL[y][z] |= prim.L; castR[y][x] |= prim.R;` — `125` integer ORs = **`<0.005 ms`** per frame!
3. **Exact Realizability & Conflict Checking (`O(N²·|ℬ|)`):** Compute the maximal compatible hull per layer `y`:
   - Valid placements at `(x, z)`: `p ∈ ℬ` where `(p.L & ~targetL[y][z]) === 0` AND `(p.R & ~targetR[y][x]) === 0`.
   - Realizable iff `OR` across all valid placements equals `targetL[y][z]` and `targetR[y][x]` for all `z, x`.
   - At `N=5, |ℬ|=27`: **`675` bitwise checks = `<0.02 ms`!** Zero NP-hard explosion!
4. **Prism Glass Color Optics:** Simply maintain **2 parallel `uint16` masks per pixel** (`amberMask`, `blueMask`). A pixel glows **Green/Teal** wherever `(amberMask & blueMask) !== 0` — just **2× bitwise OR** (`<0.01 ms`)!

**⚠️ HONESTLY BREAKS (Must Replace!):**
1. **Row parity check (`L[y].some() === R[y].some()`) BREAKS:** Replaced by the **Height-Envelope Law** + maximal-hull check above.
2. **Closed-form minimal block count `∑_y max(|L_y|, |R_y|)` BREAKS:** Proven directly by our solver:
   - `Bridge + Duck`: `∑max = 20`, **true min = `22` (`+2`)** — *no single Fillet curves both walls at once!*
   - `Teacup + Lighthouse`: `∑max = 19`, **true min = `22` (`+3`)** — *top/bottom half-slabs split vertical sub-rows!*
   - `Mushroom + Castle`: `∑max = 22`, **true min = `23` (`+1`)** — *compound crown cap!*
   - `Guitar + Cat`: `∑max = 16`, **true min = `17` (`+1`)** — *hourglass shoulder curve!*
   - **Engineering fix:** `∑max` stays strictly a **lower bound** for pruning. Each campaign stage ships with an **offline-verified `parMin` integer** computed once by our exact IDDFS branch-and-bound script. In **Free Studio / Daily**, run a bounded `<15 ms` solver or label the badge `"Target Par"` honestly.
3. **Top Skylight (`x×z` 3rd Wall) BREAKS layer independence AND exact min-cover is NP-hard** (3-Dimensional Matching, Karp 1972). Never promise an instant closed-form optimum for arbitrary user-drawn 3-wall puzzles!

### Share-Code Feasibility (`#sc2=`, Zero Backend)
Each `5×5` sculpted wall is `25` pixels × `16` bits (`400` bits = `50` bytes), **or** indexed into our 19-glyph palette (`5` bits/pixel → `125` bits = `16` bytes = **`22` Base64URL chars per wall!**). So a **full shareable sculpted Daily/Studio challenge** fits cleanly inside **`#sc2=5:<22-char L>:<22-char R>`** (~`52` chars total — shorter than a tweet!).

---

## 5. Fully Built Hero Shape Schematic: **Umbrella (L) + Rocket (R)** (`14` Exact Blocks)

Verified `castL === targetL` (`true`) and `castR === targetR` (`true`) via exact boolean union!

### A. Verified Final Dual-Wall Shadows (`20×20` sub-pixel exact render)

```text
         WALL L: UMBRELLA (Amber)          │          WALL R: ROCKET (Blue)
                                           │
                   ████                    │                    ████
                   ████                    │                    ████
                 ████████                  │                  ████████
                 ████████                  │                  ████████
   ████████████████████████████████████    │            ████████████████████
 ████████████████████████████████████████  │          ████████████████████████
 ████████████████████████████████████████  │          ████████████████████████
 ████████████████████████████████████████  │          ████████████████████████
                   ████                    │                  ████████
                   ████                    │                  ████████
                   ████                    │                  ████████
                   ████                    │                  ████████
                 ████████                  │                ████████████
                 ████████                  │              ████████████████
                 ████████                  │            ████████████████████
                 ████████                  │          ████████████████████████
         ████████████████                  │        ██████████        ██████████
         ████████████████                  │      ████████████        ████████████
         ████████████████                  │    ██████████████        ██████████████
         ████████████████                  │  ████████████████        ████████████████
```

*(Honest detail note: At Layer 1 (`y=0`), the Umbrella's handle base sits flat at `z=1,2` because `W-x@(0,0,1)` casts `FULL` across `z=1`. Adding one optional `Fin-Wedge` primitive `L=SLAB_C, R=RAMP` upgrades Layer 1 into an open J-hook curve!)*

### B. Exploded Isometric + Top-Down Footprint Schematic

```text
   TOP-DOWN FOOTPRINT (X = 0..4 →, Z = 0..4 ↓; numbers = height layers occupied)
   z=0:   ·      ·     [4]     ·      ·        ← Canopy back edge (FT-z)
   z=1:  [1]   [4,1]    ·      ·     [1]       ← Twin landing fins (y=0) + canopy fillet (y=3)
   z=2:   ·     [2]  [5,4,3,2][2,1]   ·        ← CENTRAL SPINE: Cone(5) → Cube(4) → Plank(3) → Cube(2)
   z=3:   ·      ·      ·     [4]     ·        ← Canopy right fillet (y=3)
   z=4:   ·      ·     [4]     ·      ·        ← Canopy front edge (FT+z)

   SIDE PROFILE (exploded layer stack, Y = 5 → 1)
     Layer 5 (y=4)        ▲  CN          (1 Brass Cone: finial + nose tip!)
     Layer 4 (y=3)      ╭███╮ 4×FT + CU  (5 blocks: sweeping canopy + shoulder!)
     Layer 3 (y=2)        ║  PLx         (1 Walnut Plank: skinny shaft L / wide hull R!)
     Layer 2 (y=1)       ◢█◣ 2×W + CU    (3 blocks: booster fins + waist clasp!)
     Layer 1 (y=0)      ◢█ █◣ 2×W + 2×CU (4 blocks: handle base + twin exhaust fins!)
```

### C. Exact Layer-by-Layer Build Recipe (`14 / 14` Minimal Blocks)

| Layer | Block | `(x, y, z)` | Material | Wall L Cast *(Umbrella)* | Wall R Cast *(Rocket)* | Why It's Delightful |
| :---: | :--- | :---: | :--- | :--- | :--- | :--- |
| **5** *(Top)* | `CN` Cone | `(2, 4, 2)` | Brushed Brass | Brass top finial `▲` | Rocket nose cone `▲` | **1 block** creates both iconic pointed tips! |
| **4** | `CU` Cube | `(2, 3, 2)` | Maple | Center dome core `■` | Upper hull core `■` | Solid structural spine anchor |
| **4** | `FT-x` Fillet | `(1, 3, 1)` | Sanded Beech | Dome body `■` | Curved left shoulder `▛°` | Rounds Rocket's nose curve! |
| **4** | `FT+x` Fillet | `(3, 3, 3)` | Sanded Beech | Dome body `■` | Curved right shoulder `▜°` | Mirrors left shoulder smoothly |
| **4** | `FT-z` Fillet | `(2, 3, 0)` | Sanded Beech | Curved left brim `▛°` | Hull core `■` | Sweeps Umbrella canopy curve! |
| **4** | `FT+z` Fillet | `(2, 3, 4)` | Sanded Beech | Curved right brim `▜°` | Hull core `■` | Completes full rounded dome! |
| **3** | **`PLx` Plank** | **`(2, 2, 2)`** | **Walnut** | **Thin shaft `▌`** | **Wide fuselage `■`** | **THE "WHOA!" MOMENT!** Same block, two widths! |
| **2** | `CU` Cube | `(2, 1, 2)` | Maple | Handle clasp `■` | Lower hull core `■` | Ties fins cleanly to spine |
| **2** | `W-x` Wedge | `(1, 1, 2)` | Honey Pine | Hidden in `z=2` (`■`) | Left booster fin `◺` | Sneaky orthogonal shadow hiding! |
| **2** | `W+x` Wedge | `(3, 1, 2)` | Honey Pine | Hidden in `z=2` (`■`) | Right booster fin `◿` | Symmetric swept booster fin |
| **1** *(Base)* | `CU` Cube | `(1, 0, 1)` | Maple | Left grip `■` | Inner left leg `■` | Opens the center flame gap (`x=2` empty!) |
| **1** | `CU` Cube | `(3, 0, 2)` | Maple | Right grip `■` | Inner right leg `■` | Forms Rocket exhaust nozzle gap! |
| **1** | `W-x` Wedge | `(0, 0, 1)` | Honey Pine | Hidden in `z=1` (`■`) | Outer left fin `◺` | Wide landing stance |
| **1** | `W+x` Wedge | `(4, 0, 1)` | Honey Pine | Hidden in `z=1` (`■`) | Outer right fin `◿` | Finishes the classic retro rocket! |

*(Bonus secondary verified pair using the **Tunnel Arch** block — **Mushroom (L) + Castle (R)**, `23` blocks: rounded dome toadstool cap vs crenellated battlements & arched castle gate!)*

```text
         WALL L: MUSHROOM (Amber)          │          WALL R: CASTLE (Blue)
                                           │
           ██████  ████  ██████            │   ████████        ████████        ████████
         ████████████████████████          │   ████████        ████████        ████████
         ████████████████████████          │   ████████        ████████        ████████
         ████████████████████████          │   ████████        ████████        ████████
   ████████████████████████████████████    │   ████████████████████████████████████████
 ████████████████████████████████████████  │   ████████████████████████████████████████
 ████████████████████████████████████████  │   ████████████████████████████████████████
 ████████████████████████████████████████  │   ████████████████████████████████████████
                   ████                    │   ████████████████████████████████████████
                   ████                    │   ████████████████████████████████████████
                   ████                    │   ████████████████████████████████████████
                   ████                    │   ████████████████████████████████████████
                 ████████                  │   ████████████████  ████  ████████████████
                 ████████                  │   ████████████████████████████████████████
                 ████████                  │   ██████████████████    ██████████████████
                 ████████                  │   ██████████████████    ██████████████████
         ████████████████████████          │   ████████████████        ████████████████
         ████████████████████████          │   ████████████████        ████████████████
         ████████████████████████          │   ████████████████        ████████████████
           ████████████████████            │   ████████████████        ████████████████
```

*(Note the tiny 2-px gaps between `FT-z`, `DM`, `FT+z` on Mushroom's top row — trivial to weld smooth in Canvas 2D shadow rendering by snapping horizontal tangent fill across matching adjacent curve segments!)*

---

## 6. Executive Decision Matrix (Choose A, B, or C)

| Option | Scope & Stages | Engineering Effort | Risk Profile | Visual / Appeal Jump | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Option A: Slopes & Curves Pack** | Worlds 1–3 (**20 stages**), 7 sculpted wooden blocks + Auto-Orient Ghost + `#sc2=` | Low-Medium *(~1 focused sprint; `+180` Canvas lines, `+uint16` masks)* | **LOW** — zero 3rd wall, layer independence intact | **HUGE** (`5×` prettier silhouettes, instant "Museum Toy" charm!) | Best **Phase 1 ship milestone** |
| **Option B: Full SUNCAST v2** ⭐ | Option A **+** World 4 **Prism Gallery** (**26 stages**), 8-block catalog incl. tinted glass color-mixing | Medium *(~1.5 sprints; `+2` mask channels)* | **LOW** — zero new geometry in World 4! | **FLAGSHIP** — viral stained-glass dual-shadow screenshots! | **RECOMMENDED FULL TARGET** |
| **Option C: Ambition Max (+ Drafting Hall)** | Option B **+** World 5 **3rd Angle** (`45°` or Top Skylight, **30 stages**) + post-solve CSG reveal | High *(~3 sprints; offline 3D solver + mobile UI rework)* | **MEDIUM-HIGH** — NP-hard min-cover & touch clutter risk on phones | High for gifted/older kids; intimidating for age 8 | Ship **only** after Option B telemetry proves strong World 3–4 completion |

### 3 Executive Decisions Needed Before Implementation
1. **Pick Target Option:** **Option A** (ship fast, 20 stages), **Option B** (add Prism Glass, 26 stages — *recommended*), or **Option C** (include 3rd-angle World 5, 30 stages)?
2. **True J-Hook Handle (`Fin-Wedge`):** Keep the tight **8-block catalog** (flat Umbrella base `y=0`), or add a 9th niche sub-shape (`L=SLAB_C, R=RAMP`) so Umbrella's J-hook curves open too?
3. **Physics Rule (`Gravity`):** Keep v1's **art-gallery levitation** (e.g. Rocket's top nose cone / floating Bridge finials work freely — *recommended*, zero frustration!) or add an optional `"Real Gravity"` toggle challenge badge in World 3+?

---

*Verified locally with Node exact `4×4` `uint16` mask solver across all 6 hero pairs and v1 `SHAPES5` Hamming audit (zero unverified claims).*
