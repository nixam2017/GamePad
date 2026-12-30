# GamePad Cognitive Portfolio Plan — Top 5 Games & Admin Telemetry Spec

**Sprint:** GamePad Cognitive Development Overnight Program — Sprint 2  
**Date:** December 30, 2026  
**Companion Research:** [`research/cognitive-development-review.md`](./cognitive-development-review.md)

---

## 1. Full Portfolio Cognitive Mapping (All 12 Live Studio Originals)

| Game (`slug`) | Category | Primary Cognitive Domain | Secondary Skills | Best Brain Profile Fit | Selected? |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **`critter-clues`** | Deduction | **Deductive Logic & Working Memory** | Proof-Guard self-monitoring, zero-text symbol parsing | High-Calibre / 2e · Dyslexia-friendly · Typical | **TOP 5 (#1)** |
| **`bento-belt`** | Action | **Selective Attention & Task Switching** | Inhibitory Bell timing, error recovery, 2P social co-regulation | ADHD (crisp Go/Bell timing) · Typical | **TOP 5 (#2)** |
| **`boing-putt`** | Sports | **Spatial Projection & Precision Inhibition** | Mental bank-angle estimation, mid-air re-sling stop/re-plan | STEM Spatial (`g = 0.47`) · High-Calibre | **TOP 5 (#3)** |
| **`pebble-isle`** | Sandbox | **Mental Rotation & Calm Self-Regulation** | Multi-constraint planning (`≥N`), Undo reflection, low sensory load | Autism / Sensory-Sensitive · Cool-Down | **TOP 5 (#4)** |
| **`sprout-lab`** | Sandbox | **Divergent Creativity & Hypothesis Testing** | Emergent cause-effect modeling, curiosity persistence | Gifted / 2e · Autism Systems Thinking | **TOP 5 (#5)** |
| `snap-jar` | Puzzle | Physics Planning & Near-Miss Resilience | Swap/Undo foresight, cascade spatial reading | Typical · Casual | Runner-up |
| `flick-turf` | Strategy | 2P Tactical Simulation & Spatial Enclosures | Opponent modeling, impulse control (flick cancel) | Social 2P · Gifted/Strategic | Runner-up |
| `beatbox-barn` | Music | Auditory Working Memory & Rhythm Entrainment | Sequential motor timing, creative loop composition | Dyslexia (rhythm/timing) · Creative | Honorable Mention |
| `bloop-blitz` | Arcade | Rapid Set-Shifting & Speeded Inhibition | 4s micro-rule switching (`HOLD!` vs `POP!`) | High-energy ADHD short bursts *(watch over-arousal!)* | Honorable Mention |
| `tiara-bandit` | Stealth | Visual-Spatial Anticipation & Delay-of-Gratification | Patrol timing, `Hold-Box` impulse brake | Typical · Spatial | Secondary |
| `oops-express` | Physics | Predictive Timing & Productive-Failure Comedy | Visual cue detection (*Giggle Tells*), 2P Co-Pilot | Typical · Sibling Co-Op | Secondary |
| `song-tide` | Music | Pitch-Contour Tracking & Affective Mapping | Major/Minor mood literacy, motor glide control | Early elementary · Gentle play | Secondary |

*(Classic Starters — `neon-snake`, `brick-breaker`, `astro-2048` — remain collapsed on the portal and excluded from developmental telemetry priority.)*

---

## 2. Highlighted Top 5 Games — Targeted Aims & Silent Session Metrics

All 5 games silently emit **Shute Stealth Assessment** events into local-only `gamepad_telemetry_v1` via [`assets/js/telemetry.js`](../assets/js/telemetry.js). **Zero cognitive numbers, labels, or alerts appear to the child.**

### #1 · `critter-clues` — *Deductive Logic, Working Memory & Self-Monitoring*
- **Targeted Aim:** Solve zero-guess boards with fewer Proof-Guard wobbles and blue pair-hints while tightening decision consistency.
- **Silent Metrics Monitored:** `flips`, `wobbles` (invalid deduction attempts), `hints` (pair-hint reliance), `undos`, `solved`, `maxSize` (`3×3` vs `4×4`), `lastSolveMs`, per-flip decision RT (`rtSamples`).
- **Primary Proxy Formula:** `Self-Reliance Score (%) = max(10, 100 - min(80, wobbles×12 + hints×18))` on solved boards (scaled by flip count if incomplete).
- **Flags Tracked:** `ceiling_mastery` (`4×4` solved with `0` wobbles & `0` hints → stretch candidate for high-calibre kids), `retry_burst` (`≥5` wobbles), `fatigue_drift`, `prolonged_block`.

### #2 · `bento-belt` — *Selective Attention, Task Switching & Inhibitory Control*
- **Targeted Aim:** Maintain high packing accuracy while timing belt reversals for the `2×` Golden Bell Zone and recovering cleanly via the counter hamster.
- **Silent Metrics Monitored:** `packsOk`, `packsErr`, `flips` (rule/direction switches), `hamsterTosses` (self-corrections!), `boxes`, `bells`, `maxStreak`, `score`, inter-pack RT (`rtSamples`).
- **Primary Proxy Formula:** `Packing Accuracy (%) = packsOk / (packsOk + packsErr) × 100`; Secondary: `Bell Hit Rate (%) = bells / boxes × 100`.
- **Flags Tracked:** `ceiling_mastery` (`≥8` boxes, `≤1` error, `≥4` bells), `retry_burst` (`≥6` pack errors), `fatigue_drift`, `prolonged_block`.

### #3 · `boing-putt` — *Spatial Projection, Angle Estimation & Precision Inhibition*
- **Targeted Aim:** Lower strokes relative to par by reading mirror-bank bounces accurately and timing deliberate mid-air Re-Slings instead of rushing shots.
- **Silent Metrics Monitored:** `shots`, `bankHits`, `reSlings`, `waterResets`, `holesCleared`, `parSum`, `threeStars`, shot-aim decision RT (`rtSamples`).
- **Primary Proxy Formula:** `Course Efficiency (%) = clamp(0..100, 80 - avgParDelta×15 - waterResets×4 + bankHits×3)`; Secondary: `Avg Par Delta`.
- **Flags Tracked:** `ceiling_mastery` (`≥2` 3★ holes, `0` water resets), `retry_burst` (`≥5` water resets), `fatigue_drift`, `prolonged_block`.

### #4 · `pebble-isle` — *Mental Rotation, Multi-Constraint Planning & Calm Self-Regulation*
- **Targeted Aim:** Improve hex edge-match efficiency (`/6`), earn more `6/6 PERFECT!` placements, and clear `≥N` Quest Bubbles with deliberate rotation & Undo planning.
- **Silent Metrics Monitored:** `tilesPlaced`, `touchedSum`, `matchedSum`, `perfectTiles`, `rotations`, `questsCleared`, `undos`, placement decision RT (`rtSamples`). *Automatically tagged `calmMode: true` as a low-sensory restorative game!*
- **Primary Proxy Formula:** `Match Quality (%) = matchedSum / touchedSum × 100`; Secondary: `Perfect Rate (%) = perfectTiles / tilesPlaced × 100`.
- **Flags Tracked:** `ceiling_mastery` (`≥10` tiles, `≥4` perfects), `fatigue_drift`, `prolonged_block`.

### #5 · `sprout-lab` — *Divergent Creativity, Hypothesis Testing & Scientific Curiosity*
- **Targeted Aim:** Broaden unique brush exploration, uncover emergent reaction secrets & phenomena, and fulfill Animal Visitor recipe hypotheses.
- **Silent Metrics Monitored:** `strokes`, `uniqueBrushCount` (distinct elements tested), `newSecrets`, `newPhenom`, `visitorsDone`, `undos`, stroke cadence (`rtSamples`).
- **Primary Proxy Formula:** `Exploration Breadth (%) = min(100, uniqueBrushCount×8 + discoveries×18 + visitorsDone×20)`; Secondary: `Discoveries + Visitors`.
- **Flags Tracked:** `ceiling_mastery` (`≥3` discoveries OR `≥10` unique brushes), `prolonged_block`.

*(Plus **#6: New Future-View Flagship** — finalized in Sprint 2 by `game-magic-designer` + `product-manager` + `game-viability-critic`!)*

---

## 3. Prolonged-Play & Healthy Development Guardrails (All Tracked Silently)

- **Continuous Play Chain (`prolonged_block`):** Groups back-to-back sessions separated by `≤ 3 min`; flags when continuous play reaches the Admin threshold (default **`20 min`**).
- **Daily Screen Cap (`dailyLimitAlert`):** Sums today's real (non-sample) sessions against the Admin daily target (default **`30 min`**).
- **Intra-Session Fatigue Drift (`fatigue_drift`):** Compares late-half median RT vs. early-half median RT (`≥ 6` samples); flags slowing **`≥ +22%`** so an adult spots cognitive fatigue *even inside* a short session!
- **Under-Stimulation Signal (`ceiling_mastery`):** Highlights high-calibre/fast learners repeatedly clearing top tiers cleanly — prompting an adult to introduce harder structural challenges or offline projects.
- **Frustration Signal (`retry_burst`):** Flags clusters of invalid moves/errors so an adult can step in calmly (co-regulation, NOT punitive game lockouts).

---

## 4. Hidden Administrator View & Future Role Roadmap

- **Current V1 (Static GitHub Pages, Zero Backend):**
  - Discreet entry (`Admin` subtle footer link on portal → `admin.html`).
  - Protected by a **local client-side kid-guard passcode** (minimum 4 chars, salted JS hash stored locally — *prevents accidental kid browsing, explicitly labeled as NOT enterprise server authentication*).
  - Supports **Anonymous Profile Slots** (e.g., `Player A`, `Player B` — zero real names or diagnoses required!), **JSON / CSV export**, configurable daily/continuous thresholds, retention pruning (`90` days, `250` sessions ring buffer), **explicit opt-in Sample Preview** (`sample: true`, clearly badged & removable without deleting real data), and **1-click Wipe All**.
- **Future Multi-Role Architecture (Post-Static V2, Opt-In):**
  - **Guardian / Parent:** Single-household view, bedtime/chapter timer defaults, gentle conversation prompts tied to games played.
  - **Educator / Specialist:** Classroom-anonymous seat codes (`Desk-01..30`), longitudinal CSV cohorts, accommodations presets (`Calm` default, extra cue time, zero-text lock).
  - **Researcher (IRB / Consent-Gated):** De-identified aggregated cohort export with explicit parental opt-in, zero ad-tech, validated pre/post external benchmarks (never conflating gameplay proxies with IQ).
