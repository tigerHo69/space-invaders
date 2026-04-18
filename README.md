# Space Invaders

A faithful Space Invaders clone built with TypeScript and HTML5 Canvas. No game engine, no runtime dependencies — just a browser.

![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue) ![Vite](https://img.shields.io/badge/Vite-5.2-646cff) ![Tests](https://img.shields.io/badge/tests-62%20passing-brightgreen)

## Play

Open `index.html` via the dev server or production build — runs entirely in the browser.

## Controls

| Key | Action |
|-----|--------|
| `←` / `→` | Move left / right |
| `Space` | Shoot |
| `P` | Pause |
| `Enter` or `Space` | Start / restart |

## Getting Started

```bash
npm install
npm run dev       # dev server at localhost:5173
npm run build     # production build → dist/
npm run preview   # preview production build
npm test          # run test suite (62 tests)
```

## Features

- 5×11 enemy grid with classic marching behaviour — accelerates as enemies die
- 4 destructible shields with pixel-level erosion on bullet impact
- UFO appears periodically for bonus points (50 / 100 / 150 / 300)
- High score persisted in `localStorage`
- Synthesized audio via Web Audio API — no audio files
- CRT aesthetic: scanlines, vignette, star field, sprite glow
- Responsive scaling via CSS `transform` — no layout reflow

## Tech Stack

- **Language:** TypeScript (strict, `noUncheckedIndexedAccess`)
- **Build:** Vite — single bundle, < 80 kb gzipped
- **Rendering:** HTML5 Canvas 2D — all visuals including HUD
- **Audio:** Web Audio API (lazy-init on first keydown)
- **Tests:** Vitest + jsdom — 62 tests across 5 suites

## Architecture

```
src/
  main.ts          Entry point — wires systems, game loop, and FSM
  constants.ts     Game tuning values (speeds, colors, timings)
  core/            Input handling, StateMachine logic, and Main Loop
  entities/        Class-based actors: Player, Enemy, Shield, Bullet
  systems/         Collision, Score calculation, and Enemy Wave logic
  renderer/        Canvas-layer-based rendering (Layered for CRT effects)
  audio/           Real-time Web Audio API frequency oscillator logic
  sprites/         Bitmaps defined as number arrays for pixel-perfect rendering
```

## State Machine

The game transitions through four primary states:
- **START**: Menu screen with high score display.
- **PLAYING**: The active game loop.
- **LEVEL_CLEARED**: Brief pause before the next wave (faster enemies).
- **GAME_OVER**: Final score display and restart option.

## Visual Effects & CRT Aesthetic

To maintain the Atari feel, the renderer applies:
- **Scanlines**: A CSS/Canvas overlay for that retro monitor look.
- **Sprite Glow**: Subtle shadow manipulation on enemies and the player.
- **Pixel Disintegration**: The shields erode on a grid-basis when hit, creating unique defensive holes.
- **Responsive Canvas**: Automatic scaling that preserves the 224:256 aspect ratio regardless of window size.

## Audio Engine

No `.mp3` or `.wav` files are used. All sounds are synthesized on the fly:
- **Shoot**: A rapid frequency drop (Square wave).
- **Explosion**: White noise filtering.
- **Movement**: Harmonic oscillation that increases in frequency as the enemy grid moves faster.

## License

MIT License - feel free to use this code for learning or building your own clones.

