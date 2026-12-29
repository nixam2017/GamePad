# The 6-Lens Magic Sauce Framework

Use these six lenses to decode why top games retain players—and how to build cleaner, punchier HTML5 originals for GamePad.

## Lens 1: The 5-Second Tactile Toy
Before rules or scores matter, the primary verb (`drag`, `flick`, `merge`, `flip`, `bounce`, `draw`) must feel physically satisfying:
- **Visual juice**: Squash-and-stretch on impact, hit-stop micro-pauses (20–40ms), glowing trails, particle pops scaled to combo size.
- **Audio pitch climbing**: Web Audio API notes that rise up a pentatonic scale during consecutive combos (`440 * 2^(step/12)`), creating unmistakable dopamine escalation with zero MP3 files.

## Lens 2: The 3-Second Micro-Tension
Boring games have long stretches with zero decisions. Great arcade games force tiny exciting choices every few seconds:
- **Push-your-luck**: Grab one more deeper coin before oxygen/time runs out?
- **Spatial squeeze**: Clear space before tiles/blocks cross the danger line?
- **Combo clock**: Risk a faster path to keep the multiplier bar alive?

## Lens 3: Low Floor, High Ceiling
- **Low Floor**: First action works with 1 button or mouse drag; visual feedback teaches the rule instead of a 4-screen tutorial.
- **High Ceiling**: Hidden mastery layers—bank shots, multi-merges, conservation of momentum, clean optimization—that separate a 500-point run from a 5,000-point run.

## Lens 4: Delight, Comedy & Expressiveness
Especially for ages 8–10, *personality* multiplies retention:
- Give failures charm (e.g., goofy facial expressions, silly wobbles, confetti explosions, funny failure captions).
- Add small unexpected variants (golden rare drops, weather/gravity gusts, mystery power-up capsules).

## Lens 5: Sub-Second Replay & Local Progression
- **Restart latency < 0.3s**: One click or `Space`/`R` immediately drops back into play—no countdown fluff.
- **`localStorage` progression**: Personal bests, 3-star stage ratings, unlockable visual themes/skins/parts earned purely through play.

## Lens 6: Commercial Friction Removal Checklist
When reinventing popular commercial web/mobile games for static GitHub Pages:
- Strip forced video ads, cooldown energy bars, fake multiplayer lag, and nagging "rate us" modals.
- Fix common usability gripes: add Undo in puzzle games, add Next-Piece previews, widen forgiving hitboxes slightly in favor of the player ("coyote time" & corner forgiveness), and provide instant touch controls on mobile viewports.

## Pitch Output Template

```markdown
### Concept: <Original Title> (`games/<slug>/`)
- **Inspired By**: <Crawler Hit 1> + <Crawler Hit 2>
- **The Magic Sauce**: <Why the core loop feels irresistible>
- **Our Signature Twist**: <What makes this original and better>
- **Friction Fixed**: <Annoyances removed vs. commercial hits>
- **First 5 Seconds**: <Exact player experience on load>
- **Controls**: <Keyboard/Mouse + Touch>
- **Juice & Unlocks**: <Audio/visual feel + localStorage progression>
- **Aspect Ratio**: `16:10` | `4:3` | `1:1`
```
