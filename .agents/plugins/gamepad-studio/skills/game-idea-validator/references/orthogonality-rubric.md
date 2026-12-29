# 7-Dimension Orthogonality Rubric

The validator measures how distinct a proposed GamePad idea is from **every** existing game in `data/games.json` (and optional backlog pitches). Lower pairwise similarity = higher **Orthogonality Score (0–100)**.

## Pairwise Similarity Weights (Sum = 100)

| Dimension | Weight | What It Compares | Example Distinct Values |
| :--- | :---: | :--- | :--- |
| **1. Primary Verbs** | **25** | Jaccard overlap on core player actions | `steer`/`dodge`, `deflect`/`bounce`, `slide`/`fuse`, `drop`/`merge`/`unbolt`, `paint`/`mix`, `listen`/`tap-beat`/`compose`, `deduce`/`interrogate`/`accuse` |
| **2. World & Spatial Model** | **20** | Exact / family match of spatial representation | `discrete-grid`, `arena-bounce`, `turn-grid-4x4`, `gravity-jar`, `cellular-tank`, `side-track`, `concert-stage`, `storybook-parlor`, `paper-fold` |
| **3. Tension & Failure Model** | **15** | Core pressure/risk loop | `collision-speed`, `drop-lives`, `no-moves-left`, `overflow-rim`, `none-curiosity`, `rhythm-timing`, `clue-budget`, `flip-prank` |
| **4. Input & Control Modality** | **12** | Primary interaction pattern | `dpad-steer`, `paddle-track`, `swipe-grid`, `aim-drop`, `free-paint`, `rhythm-pads`, `clue-choice`, `fold-cut` |
| **5. Category & Tags** | **10** | Category exact match + tag Jaccard overlap | `Arcade`, `Action`, `Puzzle`, `Sandbox`, `Physics`, `Music`, `Mystery`, `Word`, `Craft` |
| **6. Player Mode & Audio Role** | **10** | Solo vs 1–2P + whether audio is core gameplay vs garnish | `1 Player` vs `1–2 Players`; `optional-juice` vs `core-gameplay` |
| **7. Visual Palette Family** | **8** | Dominant aesthetic/mood grouping | `dark-neon`, `warm-honey`, `cedar-slate`, `sky-cardboard`, `bright-stage`, `storybook-pastel` |

## Scoring Formula

For a candidate `C` compared against each existing game `E` in the catalog:
- Compute `similarity(C, E) ∈ [0, 100]` as the weighted sum across all 7 dimensions.
- Compute `avgSimilarity = mean(similarity(C, E))` and `maxSimilarity = max(similarity(C, E))`.
- Blend worst-case collision heavily so a clone of *one* existing game cannot hide behind 4 unrelated games:
  - `effectiveOverlap = 0.65 * maxSimilarity + 0.35 * avgSimilarity`
  - `orthogonalityScore = round(100 - effectiveOverlap)`

## Verdict Bands

- **80–100 (`STRONG ADDITION`)**: True catalog expansion with minimal overlap.
- **60–79 (`ACCEPTABLE VARIANT`)**: Viable if the signature twist clearly separates it from the closest neighbor.
- **0–59 (`HIGH OVERLAP`)**: Too close to an existing title — pivot verb, space, or tension before building.

## Hard Safety & Static Gates (Ages 8–10 + GitHub Pages)

Every candidate MUST pass all gates regardless of score:
1. Unique `id` and normalized `title` (not already in `data/games.json`).
2. `offlineStatic === true` (zero backend server, zero live LLM API calls, zero external CDNs/MP3s).
3. `noChat === true` (no unmoderated stranger chat).
4. `noAds === true` and `noGore === true`.
5. If `audioRole === "core-gameplay"`, `mutedPlayable === true` (visual timing cues must keep the game fun and winnable even on muted school Chromebooks!).
