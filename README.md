# Lumen Harvest

![Lumen Harvest](https://make.fun/badge/best-arcade-game-20261201-2000.svg)
![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/aldisahreva28-tech/best-arcade-game-20261201-2000/rank.svg)
![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/aldisahreva28-tech/best-arcade-game-20261201-2000/reward.svg)

An original arcade game for the [Make the best arcade game](https://make.fun/bounty/best-arcade-game-20261201-2000) bounty on make.fun.

## The game

You steer a little lantern-ship across a night sky. Embers rain down from the
dark — catch them in the lantern's glow to harvest their light. Chain catches
without dropping one and your combo climbs up to **x5**. Beware the void orbs:
they swallow a flame, and three lost flames end the night.

- **Ember** — worth 10 points (times your combo)
- **Azure wisp** — worth 25 points, rarer and quicker
- **Golden comet** — worth 50 points, streaks across the sky, hard to catch
- **Void orb** — costs one life on contact

Every 15 catches the **wave** rises and the night falls faster: more items,
higher speed. Missing an ember breaks your combo, so every catch is a small
risk-reward decision — chase the golden comet across the screen, or hold your
position and keep the chain alive.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network is needed — all art is drawn on canvas and all sounds are
synthesised with WebAudio.

| Control | Action |
| --- | --- |
| ← → or A / D | Steer the lantern ship |
| Mouse | Steer by gliding |
| Space / click | Start the game |
| R / click | Restart after game over |
| P | Pause |
| M | Mute |

## HUD

- **Score** — top centre, big and always visible
- **Lives** (and credits) — top left, as lantern flames
- **Wave** — top right
- **Combo meter** — under the score while a chain is running

## Files

- `main.ts` — the make.fun entry program: copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json` with `buildDossier`
- `game/index.html` — the playable game page
- `game/src/main.js` — game loop and screen wiring
- `game/src/config.js` — every tuning number in one place
- `game/src/world.js` — game state: ship, falling light, scoring, waves, lives
- `game/src/render.js` — all canvas drawing: sky, ship, items, HUD, screens
- `game/src/input.js` — keyboard and mouse controls
- `game/src/audio.js` — synthesised sound effects (WebAudio, no audio files)
- `game/src/random.js` — seeded RNG for deterministic staged scenes
- `game/src/shots.js` — staged screenshot scenes (`?shot=start|play|end&seed=1`)
- `screenshots/` — real renders of the game's own code in a browser

## Screenshots

The three staged scenes are reproducible: open the game with
`?shot=start&seed=1` (title), `?shot=play&seed=1` (mid-game: score, lives,
wave and combo on screen) or `?shot=end&seed=1` (game over with final score).

## License

MIT — see `LICENSE`.
