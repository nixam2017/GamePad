---
name: game-idea-validator
description: >-
  Validates new GamePad game concepts for originality, least intersection
  (orthogonality) against existing games in data/games.json and backlog pitches,
  age 8-10 safety, and static GitHub Pages feasibility. Use when brainstorming
  new games, checking whether a pitch duplicates existing titles, or scoring
  candidate ideas before building.
---

# Game Idea Validator

A repeatable, deterministic validation gate that checks whether a proposed **GamePad** game idea genuinely expands the catalog instead of rehashing mechanics, genres, controls, or aesthetics already hosted in `data/games.json`.

## Workflow Steps

### 1. Gather Catalog & Backlog Fingerprints
1. Read `data/games.json` to inspect every live GamePad game (title, category, tags, players, aspect ratio, controls).
2. Read `research/magic-sauce-pitches.md` (if present) so unbuilt backlog pitches are also checked when aiming for zero overlap across the roadmap.
3. Read [orthogonality-rubric.md](./references/orthogonality-rubric.md) for the **7-Dimension Orthogonality Model** and hard pass/fail gates.

### 2. Draft Structured Idea Candidate JSON
Normalize every proposed game idea into a candidate JSON object (single object or array) with:
- `id`, `title`, `category`, `players` (`"1 Player"` or `"1–2 Players"` / `"2 Players"`)
- `aspectRatio` (`"16:10"`, `"4:3"`, `"1:1"`, `"16:9"`, or `"responsive"`)
- `primaryVerbs` (2–4 core verbs, e.g., `["listen", "tap-beat", "compose"]`)
- `worldSpace` (e.g., `"concert-stage"`, `"grid"`, `"gravity-jar"`, `"cellular-tank"`, `"parlor-storybook"`, `"track"`)
- `tensionType` (e.g., `"rhythm-timing"`, `"logical-deduction"`, `"spatial-overflow"`, `"self-collision"`, `"none-curiosity"`)
- `inputStyle` (e.g., `"rhythm-pads"`, `"click-choices"`, `"drag-aim"`, `"directional-steer"`, `"free-paint"`)
- `audioRole` (`"core-gameplay"`, `"cue-assist"`, `"optional-juice"`)
- `palette` (e.g., `"bright-coral-stage"`, `"dark-neon"`, `"warm-honey"`, `"storybook-pastel"`, `"cedar-slate"`)
- `tags` (array)
- `safety`: `{ "noChat": true, "noAds": true, "noGore": true, "offlineStatic": true, "mutedPlayable": true }`

### 3. Run the Deterministic Validator Script
Execute [validate_idea.py](./scripts/validate_idea.py) against the candidate JSON file (e.g. saved in `/tmp` or `research/`):

```bash
python3 .agents/plugins/gamepad-studio/skills/game-idea-validator/scripts/validate_idea.py \
  --catalog data/games.json \
  --candidates research/idea-candidates.json
```

Pass `--include-backlog` with a JSON file of unbuilt pitches (or `--json` for machine-readable output) when comparing against upcoming sprint ideas too.

### 4. Interpret Score & Hard Gates
- **Hard Gates (must all pass):**
  - `offlineStatic`, `noChat`, `noAds`, `noGore` must all be `true` for ages 8–10 on GitHub Pages.
  - No duplicate `id` or normalized `title` in `data/games.json`.
  - If `audioRole == "core-gameplay"`, `mutedPlayable` must be `true` (visual beat/cue equivalents for silent classrooms or deaf players!).
- **Orthogonality Score (0–100):**
  - **80–100 (`STRONG ADDITION`)**: Minimal intersection across catalog; opens genuinely new territory.
  - **60–79 (`ACCEPTABLE VARIANT`)**: Shares 1–2 familiar traits; needs a clear signature twist to justify building.
  - **< 60 (`HIGH OVERLAP — REDESIGN`)**: Collides too closely with an existing GamePad title; change category, verbs, world space, or player mode before coding.

### 5. Present Recommendation
Always show:
1. Ranking table comparing candidates (`Orthogonality Score`, `Closest Existing Game`, `Max Pairwise Overlap`, `Hard Gates`, `Verdict`).
2. Dimension-by-dimension breakdown explaining **why** the winner has the least intersection.
3. Concrete polish/risk checks (e.g., silent-mode readability for rhythm games, reading-level balance for deduction games) before building into `games/<slug>/`.
