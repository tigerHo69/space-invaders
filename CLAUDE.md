# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install       # Install dev deps (vite, typescript only)
npm run dev       # Dev server at localhost:5173
npm run build     # Type-check + production build → dist/
npm run preview   # Preview production build
```

## Architecture

TypeScript + Vite + HTML5 Canvas. Zero runtime dependencies. All game visuals via `CanvasRenderingContext2D`. Audio synthesized via Web Audio API — no audio files.

```
src/
  main.ts          Entry: wires all systems, FSM + GameLoop, gated on document.fonts.ready
  constants.ts     All tuning values — change here only, never inline magic numbers
  types.ts         Shared interfaces and union types
  core/            GameLoop (rAF + capped delta-time), StateMachine (FSM), InputHandler (key state)
  entities/        Player, EnemyGrid, Enemy, Bullet, Shield, Explosion
  systems/         CollisionSystem, ScoreSystem, WaveSystem
  renderer/        Renderer (orchestrator), SpriteRenderer, FXRenderer, UIRenderer, ShieldRenderer
  audio/           AudioEngine (Web Audio API, lazy-init on first keydown)
  sprites/         Pixel maps as { w, h, frames: number[][] }
```

## Key Constraints

- No runtime npm dependencies.
- Canvas only for game visuals — no DOM elements for in-game UI.
- JS budget < 80kb gzipped. Verify with `npm run build`.
- TypeScript strict + `noUncheckedIndexedAccess` — always bounds-check array access.
- Delta-time physics — every `update()` takes `dt: number` (seconds). Nothing frame-rate-dependent.
- All tuning values in `constants.ts`. No magic numbers elsewhere.

## Game Loop Order (every frame)

```
StateMachine.update(dt)
  └─ PLAYING state:
       EnemyGrid.update(dt, bullets)    ← march, animate, enemy fire
       Player.update(dt, input, bullets)
       Bullet.update(dt) for each
       Explosion.update(dt) for each
       WaveSystem.update(dt)            ← UFO spawning/movement
       CollisionSystem.run()            ← returns CollisionEvent[]
       processEvents(events)            ← score, lives, state transitions
Renderer.render(...)
```

## State Machine Transitions

```
MENU       → PLAYING     (Space / Enter)
PLAYING    → PAUSED      (P)
PLAYING    → WAVE_CLEAR  (all enemies dead)
PLAYING    → GAME_OVER   (lives = 0 or enemies reach player row)
PAUSED     → PLAYING     (P)
WAVE_CLEAR → PLAYING     (2s auto delay)
GAME_OVER  → MENU        (Space / Enter)
```

## Performance Rules

- Scanlines and vignette pre-rendered to `OffscreenCanvas` at `FXRenderer` init — never recreated per frame.
- `putImageData` max 4× per frame (one per shield). `ImageData` pre-allocated; `Uint8ClampedArray` mutated in place.
- `SpriteRenderer` pre-builds `ImageData` for all sprite/frame/color combos at construction.
- `shadowBlur` only on enemy sprites, player, and key UI text.
- Star field drawn once to `OffscreenCanvas`, composited with a single `drawImage` each frame.

## Sprite Format

Defined in `src/sprites/sprites.ts`:
```ts
interface Sprite { w: number; h: number; frames: number[][]; }
// frames[n]: flat row-major array, 0 = transparent, 1 = solid
// Color applied per-entity-type at render time — not encoded in sprites
// All sprites rendered at SCALE = 3 (3× pixel size)
```

## Audio

`AudioEngine.init()` must be called inside a user gesture. `InputHandler.onFirstInput()` fires it on the first keydown. Never call from module top-level.

## Shield Pixel Maps

`Shield.pixelMap` is a `Uint8Array` (44×32). Erosion mutates it in place. `ShieldRenderer` pre-allocates one `ImageData` per shield and mutates `Uint8ClampedArray` before each `putImageData` call.
