# GamePad — Static HTML5 Game Portal

**GamePad** is a zero-build static HTML5 game portal designed to be hosted directly on **GitHub Pages**. Each game lives in its own self-contained folder under `games/<slug>/` and is registered in a single JSON catalog (`data/games.json`).

## Features

- **Zero Build Step**: Pure HTML, CSS, and vanilla JavaScript — works directly from the repository root or via GitHub Actions.
- **Subpath-Safe for GitHub Pages**: Uses relative paths everywhere (`./assets/...`, `./games/...`) plus `.nojekyll` and a custom `404.html`, so it works both at `https://<user>.github.io/` and `https://<user>.github.io/<repo>/`.
- **Modern Dark Arcade Hub**: Featured game spotlight, category filters, instant search (`/` shortcut), sorting, favorites, and recently played history stored in `localStorage`.
- **Embedded Player View**: Aspect-ratio-aware viewport, fullscreen mode, restart button, collapsible controls drawer, standalone tab launcher, and automatic iframe focus for keyboard controls.
- **Controller Support**: Detects connected USB/Bluetooth gamepads via the browser Gamepad API for grid navigation.
- **3 Playable Starter Games Included**:
  - **Neon Pulse Snake** (`games/neon-snake/`) — Cyber-grid snake with combo streaks, bonus orbs, wall toggle, and touch D-pad.
  - **Prism Breaker** (`games/brick-breaker/`) — Multi-stage neon brick smasher with power-up capsules and multi-ball splits.
  - **Astro 2048** (`games/astro-2048/`) — Cosmic 4x4 tile puzzle with move undo and endless high-score mode.

---

## Project Structure

```text
GamePad/
├── .github/workflows/pages.yml   # GitHub Actions Pages deployment workflow
├── .nojekyll                     # Disables Jekyll processing on GitHub Pages
├── 404.html                      # Subpath-aware 404 page
├── index.html                    # Portal shell
├── assets/
│   ├── css/styles.css            # Dark arcade portal styles
│   ├── icons/favicon.svg         # Portal icon
│   └── js/app.js                 # Catalog loader, filtering, player, persistence
├── data/
│   └── games.json                # Central game catalog manifest
└── games/
    ├── _template/                # Copy-ready starter template for new games
    ├── neon-snake/               # Starter game 1
    ├── brick-breaker/            # Starter game 2
    └── astro-2048/               # Starter game 3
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
