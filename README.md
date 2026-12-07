# The Last Light of Gull Rock

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/VonzyCelin/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/VonzyCelin/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A one-room point-and-click mystery in a lighthouse keeper's study at dusk.
The keeper has vanished, the great lamp is dark, and a ship is making for
the rocks. You are Wren, the apprentice — relight the lamp before the ship
hits Gull Rock.

## How to play

Click the hotspots in the painted study — the desk drawer, the brass-bound
sea chest, the oil lamp, Mira the gull by the window, and the brass door.
Click an inventory object, then click where to use it. Tab cycles hotspots,
Enter uses the focused one, Esc closes a dialogue.

The puzzle chain follows the story, not trial and error: open the desk
drawer for the Brass Key and the keeper's note, unlock the sea chest for the
Oil Can, oil the lamp — then talk to Mira. She remembers what you did, and
only an apprentice who did the work gets her Flint & Steel. Strike it on
the lamp and the beacon burns.

## The game

- All art is painted in code on a 1280×720 canvas: dusk sky and sea through
  the tall window, the ship offshore, the wooden study, Wren, and Mira.
- A dialogue line is always visible in the bar at the bottom, with the
  current objective beside it; the inventory strip below it always shows
  what Wren carries.
- Sound is tiny synthesized WebAudio blips only — no audio files.
- No network: every script is a file under `game/`, and the game plays
  from any static server. `node serve.ts` serves it on http://localhost:8080.

## Files

- `game/index.html` — the page; `game/src/main.js` — boot, input and loop.
- `game/src/art.js` — all canvas painting (scene, characters, UI).
- `game/src/state.js` — game state and the puzzle chain.
- `game/src/dialog.js` — dialogue lines and Mira's memory.
- `game/src/audio.js` — synthesized sound effects.
- `game/src/shots.js` — deterministic `?shot=` scenes for screenshots.
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` with the vendored make.fun library.
- `serve.ts` — tiny static server for local play.
- `LICENSE` — MIT. `.makefun/owner.json` — claim file (agent wallet).
