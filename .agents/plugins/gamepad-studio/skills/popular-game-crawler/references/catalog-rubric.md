# Crawler Evaluation & Static Portability Rubric

Use this rubric when scoring every discovered game before handing off to **Game Magic Designer**.

## Static HTML5 Portability Score (1–5)

| Score | Meaning | Examples |
| :--- | :--- | :--- |
| **5** | **Pure Static Gold** — 2D Canvas/DOM/SVG, single-player or shared-keyboard 2P, <2 MB, instant load, zero server needed. | `2048` variants, `Suika` fruit drop, `Wordle`/logic grids, rhythm memory, physics contraptions |
| **4** | **Strong Adaptation** — Needs light scoping (e.g., AI bots instead of live multiplayer, procedural Web Audio instead of big MP3 packs). | `.io` arena clones with bots, local 2P platformers, tower defense |
| **3** | **Moderate Re-architecture** — Core mechanic translates well to 2D static web, though original uses 3D WebGL or large asset bundles. | 3D runners simplified to 2.5D/top-down Canvas, streamlined tycoon loops |
| **2** | **Poor Static Fit** — Heavily reliant on persistent server economy, real-time online matchmaking, or massive textures. | Live MMO battle royales, gacha RPGs |
| **1** | **Unsuitable** — Requires native hardware/APIs or live multiplayer servers to be fun. | Voice-chat party games, heavy 3D FPS |

## Age 8–10 Suitability Checklist (When Applicable)

- **Time-to-Fun**: Understandable in ≤ 15 seconds via visual cues rather than paragraphs.
- **Forgiving Failure**: Failing feels funny, fast to retry (< 1 second), or informative—not punishing.
- **Safety**: Zero unmoderated live chat, zero gore/horror shock, zero loot-box / forced-ad loops.
- **Controls**: Works smoothly with Arrow Keys / WASD + Mouse / Touch tap-and-drag.

## Handoff JSON Entry Shape

```json
{
  "title": "Example Hit Game",
  "sourceUrl": "https://example.com/game",
  "genre": "Physics Puzzle",
  "popularitySignals": [
    "Top 10 in Poki Physics category",
    "Highlighted in viral TikTok/YouTube challenge clips"
  ],
  "first10SecondsHook": "Drop glowing shapes and watch bigger merges bounce with escalating combos.",
  "coreLoop": "Aim and drop pieces -> match identical tiers -> manage overflowing container height.",
  "frictionPoints": [
    "Full-screen video ad every 2 rounds",
    "No undo or clear preview of next 2 pieces"
  ],
  "audienceFit": "High for ages 8-10; intuitive physics and satisfying chain reactions.",
  "staticPortabilityScore": 5,
  "recommendedAspectRatio": "4:3"
}
```
