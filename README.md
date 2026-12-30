# GamePad — Static HTML5 Game Portal

**GamePad** is a zero-build static HTML5 game portal designed to be hosted directly on **GitHub Pages**. Each game lives in its own self-contained folder under `games/<slug>/` and is registered in a single JSON catalog (`data/games.json`).

## Features

- **Zero Build Step**: Pure HTML, CSS, and vanilla JavaScript — works directly from the repository root or via GitHub Actions.
- **Subpath-Safe for GitHub Pages**: Uses relative paths everywhere (`./assets/...`, `./games/...`) plus `.nojekyll` and a custom `404.html`, so it works both at `https://<user>.github.io/` and `https://<user>.github.io/<repo>/`.
- **Modern Dark Arcade Hub**: Featured game spotlight, category filters, **Players filter** (`All`, `1 Player`, `1–2 / 2P`), instant search (`/` shortcut), sorting, favorites, and recently played history stored in `localStorage`.
- **Embedded Player View**: Aspect-ratio-aware viewport, fullscreen mode, restart button, collapsible controls drawer, standalone tab launcher, and automatic iframe focus for keyboard controls.
- **Controller Support**: Detects connected USB/Bluetooth gamepads via the browser Gamepad API for grid navigation.
- **16 Playable Static HTML5 Games Across 11 Categories** (13 Studio Originals with **39 persistent Objectives** + 3 collapsed Classic Starters):
  - **Owlbeam!** (`games/owlbeam/`, *Flight* · `1P`) — *Future-View Flagship:* twilight paper-cutout skyflight with Fenn the aviator owl, dual-coded charm lanterns, decoupled Rule-Depth × Pace adaptive engine, frame-1 Calm / Low-Sensory Mode, Daily `#ob=` postcards, 3 scarf unlocks, and a 4-minute Starlight Nest chapter stop.
  - **SnapJar** (`games/snap-jar/`, *Puzzle* · `1P` · *Featured*) — Sunlit drop-and-merge tinker jar with pinned acrylic shelves, Star-Bolts, Daily Seeded Jar, emoji score cards, `#s=` friend challenges, and 16 Blueprint Jars.
  - **Oops Express!** (`games/oops-express/`, *Physics* · `1–2P`) — Cardboard Canyon delivery physics with Giggle Tells, Brass Peg Bungee-Hops, `<0.25s` ghost retries, 2P Buddy Co-Pilot Freeze-Bell, and `#ox=` time challenges.
  - **Critter Clues!** (`games/critter-clues/`, *Deduction* · `1P`) — Zero-text daily animal deduction grid with custom enamel-pin SVGs, mini-grid strip icons, strict Proof-Guard, blue pair-hints, and spoiler-free `#cc=` emoji cards.
  - **Bento Belt!** (`games/bento-belt/`, *Action* · `1–2P`) — Tactile Japanese lunchbox rush with 4 silhouette-distinct snacks, reversible bamboo belt, Golden Bell `2×` stamp zone, hungry hamster sink, 2P couch co-op, and `#bb=` receipts.
  - **Flick Turf** (`games/flick-turf/`, *Strategy* · `1–2P`) — Carrom wooden disc flicking meets chalk-loop turf enclosure (`48×48` BFS flood-fill), colorblind-safe Fox/Penguin patterns, 2 AI bots, 2P pass-and-flick, and `#ft=` maps.
  - **Boing Putt!** (`games/boing-putt/`, *Sports* · `1P`) — Sunlit greenhouse slingshot mini-golf with Dewdrop mid-air slow-mo re-slings, toadstool bank multipliers, ghost arc retries, 6 holes, and Daily 3-Hole `#bp=` cups.
  - **Pebble Isle** (`games/pebble-isle/`, *Sandbox* · `1P`) — Extruded 2.5D ceramic hex archipelago (`37` auto-fit slots) with rising marimba chords, spinning windmill Perfects, `≥N` Quest Bubbles, Undo, and live `#pi=` island links.
  - **Bloop Blitz!** (`games/bloop-blitz/`, *Arcade* · `1P`) — 6 rapid-fire, 100% kid-safe pop-art microgames hosted by Pip-Pop the toaster, escalating BPM pulse, Boss Heart-Back round, and Daily 6-Gag `#bl=` sprints.
  - **Tiara Bandit** (`games/tiara-bandit/`, *Stealth* · `1P`) — Plush velvet-marble museum snack heist with 2 clean verbs (Walk + Cardboard Box disguise), tile-grid vision cones, `0.4s` whistle-bonk retries, 5 rooms, and Daily Vault `#tb=` badges.
  - **Beatbox Barn** (`games/beatbox-barn/`, *Music* · `1–2P`) — Synthesized animal beatbox choir with Copy-Cat Show, 2P Pass-the-Mic Duet, and 16-step Jam Studio (`#beat=` portal links).
  - **SproutLab** (`games/sprout-lab/`, *Sandbox* · `1P`) — 60 FPS `160×100` falling-sand pixel terrarium with 24 brushes, 30 offline discovery stickers, and `#lab=` portal links.
  - **Song Tide** (`games/song-tide/`, *Music* · `1P`) — One-gesture singing whale melody game across 6 tunes with Sunny/Spooky (`Major`/`Minor`) mood flipping and Ribbon Studio (`#song=` portal links).
  - *Classic Starters (collapsed shelf):* **Neon Pulse Snake** (`games/neon-snake/`), **Prism Breaker** (`games/brick-breaker/`), **Astro 2048** (`games/astro-2048/`).
- **Silent Cognitive-Proxy Telemetry & Admin Console (`admin.html`)**:
  - Informed by peer-reviewed cognitive development research ([`research/cognitive-development-review.md`](research/cognitive-development-review.md) & [`research/cognitive-portfolio-plan.md`](research/cognitive-portfolio-plan.md)), GamePad's **Top 5 + Owlbeam!** (`critter-clues`, `bento-belt`, `boing-putt`, `pebble-isle`, `sprout-lab`, `owlbeam`) silently log on-device behavioral proxies via `assets/js/telemetry.js` (`gamepad_telemetry_v1` — zero backend, zero PII, zero kid-facing clinical scores).
  - Discreetly accessible via the portal footer **`Admin`** link behind a client-side kid-guard passcode, showing baseline-vs-recent SVG trend sparklines, RT consistency, prolonged-play alerts, fatigue drift, CSV/JSON export, and explicit opt-in sample previews. *(Behavioral gameplay proxies only — not medical/clinical assessments.)*

---

## Project Structure

```text
GamePad/
├── .github/workflows/pages.yml   # GitHub Actions Pages deployment workflow
├── .nojekyll                     # Disables Jekyll processing on GitHub Pages
├── 404.html                      # Subpath-aware 404 page
├── index.html                    # Portal shell
├── admin.html                    # PIN-guarded local Administrator telemetry console
├── assets/
│   ├── css/styles.css            # Dark arcade portal styles
│   ├── css/admin.css             # Administrator console styles
│   ├── icons/favicon.svg         # Portal icon
│   └── js/
│       ├── app.js                # Catalog loader, filtering, player, persistence
│       ├── goals.js              # Shared 39 Objectives module (localStorage)
│       ├── telemetry.js          # Silent local-only Stealth Assessment engine
│       └── admin.js              # Admin trends, sparklines, filters, CSV/JSON export
├── data/
│   └── games.json                # Central game catalog manifest
├── research/                     # Research reviews, viability audits & design specs
└── games/
    ├── _template/                # Copy-ready starter template for new games
    ├── owlbeam/                  # Flight: Future-View adaptive skyflight (Calm Mode + #ob=)
    ├── snap-jar/                 # Puzzle: drop, merge & unbolt cascades
    ├── song-tide/                # Music: melody, Pop/Glide, Sunny/Spooky & Studio
    ├── beatbox-barn/             # Music: beatbox choir, 2P Duet & Jam Studio
    ├── sprout-lab/               # Sandbox: 60 FPS pixel terrarium & 30 stickers
    ├── neon-snake/               # Arcade: cyber-grid snake
    ├── brick-breaker/            # Action: multi-stage prism brick smasher
    └── astro-2048/               # Puzzle: cosmic 4x4 merge puzzle
```

---

## Running Locally

Because browsers restrict `fetch('./data/games.json')` over `file://`, preview the portal with any static file server from the project root:

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080>.

*(Alternative: `npx serve .`)*

---

## Adding a New Static Game

1. **Duplicate the template folder**:
   ```bash
   cp -r games/_template games/my-new-game
   ```
2. **Build or drop in your static game files** inside `games/my-new-game/`.
   - Keep all internal asset references relative (`./style.css`, `./game.js`, `./sprites/hero.png`).
   - Optionally replace `cover.svg` (or `cover.png`/`cover.webp`) with a 16:10 thumbnail.
   - Call `e.preventDefault()` on arrow keys / Space inside your game so keyboard play feels crisp.
3. **Register the game in `data/games.json`**:
   ```json
   {
     "id": "my-new-game",
     "title": "My New Game",
     "tagline": "Short hook shown on the portal card.",
     "description": "Full summary shown in the player Controls drawer.",
     "category": "Arcade",
     "tags": ["arcade", "keyboard"],
     "entry": "./games/my-new-game/index.html",
     "thumbnail": "./games/my-new-game/cover.svg",
     "controls": [
       "Arrow Keys — Move",
       "Space — Action"
     ],
     "aspectRatio": "16:10",
     "players": "1 Player",
     "featured": false,
     "addedAt": "2026-12-29",
     "author": "Your Name"
   }
   ```
4. **Test locally**, then commit and push.

Supported `aspectRatio` values: `"16:10"`, `"16:9"`, `"4:3"`, `"1:1"`, or `"responsive"`.

---

## Deploying to GitHub Pages

1. Push this repository to GitHub (default branch `main`).
2. Open **Settings → Pages** in your GitHub repository.
3. Choose either:
   - **GitHub Actions** as the source (uses `.github/workflows/pages.yml` automatically on push to `main`), **or**
   - **Deploy from a branch** → select `main` and `/ (root)`.
4. Wait ~1 minute and visit your live GitHub Pages URL (`https://<username>.github.io/<repo>/`).
