# Build log — The Last Light of Gull Rock

## What was built
A one-room point-and-click mystery in a lighthouse keeper's study at dusk.
Wren the apprentice must relight the great lamp before a ship hits the rocks.
All art is painted in code on a 1280×720 canvas; all sound is synthesized
WebAudio blips; no images, audio files, or network requests anywhere.

Puzzle chain (story-driven, in order): desk drawer → Brass Key + keeper's
note → sea chest (unlocked with the key) → Oil Can → oil the lamp → talk to
Mira the gull, who remembers the oiled lamp and gives Flint & Steel → strike
the flint on the lamp → beacon lit, ship saved, win screen.

## Files
- `game/index.html`, `game/src/main.js` (boot, mouse/keyboard, loop)
- `game/src/art.js` (all canvas painting: scene, Wren, Mira, UI)
- `game/src/state.js` (game state + puzzle chain, DOM-free)
- `game/src/dialog.js` (dialogue lines, Mira's memory, objectives)
- `game/src/audio.js` (synthesized sound effects)
- `game/src/shots.js` (`?shot=cover|drawer|talk|beacon` scenes)
- `main.ts`, `serve.ts`, `README.md`, `LICENSE` (MIT, SPDX line),
  `.makefun/owner.json`, `shots.json`, `screenshots/` (4 JPEGs, 1280×720)

## Verification
- Play-tested the full chain in Node (state machine): drawer → key →
  chest → oil → lamp oiled → Mira gives flint → lamp lit → won, plus the
  failure paths (locked chest, dry wick, Mira before oiling, stuck door).
- Served game/ on port 8123 and took all 4 screenshots with headless
  Chromium; read each one and fixed what I saw (see Revisions).
- `MAKEFUN_OUTPUT_DIR=out node main.ts` exits 0 and writes dossier.json;
  run twice (out, out2) — bytes identical.

## Revisions (found while looking at the screenshots)
1. The subtitle "A lighthouse mystery in one room" collided with the window
   frame — moved the window down 16 px and Mira with it, and moved her
   hotspot to match.
2. The open chest lid rendered as a stray diagonal plank — redrawn as a
   raised slab hinged behind the chest mouth.
3. The inventory hint text overlapped the empty inventory slots — moved the
   slots to start right of the INVENTORY label so the hint has clear room.
