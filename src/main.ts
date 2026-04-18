import './style.css';
import { GameLoop } from './core/GameLoop.js';
import { InputHandler } from './core/InputHandler.js';
import { StateMachine } from './core/StateMachine.js';
import { Player } from './entities/Player.js';
import { EnemyGrid } from './entities/EnemyGrid.js';
import { Shield } from './entities/Shield.js';
import { Bullet } from './entities/Bullet.js';
import { Explosion } from './entities/Explosion.js';
import { CollisionSystem } from './systems/CollisionSystem.js';
import { ScoreSystem } from './systems/ScoreSystem.js';
import { WaveSystem } from './systems/WaveSystem.js';
import { Renderer } from './renderer/Renderer.js';
import { AudioEngine } from './audio/AudioEngine.js';
import {
  CANVAS, SHIELD_COUNT, SHIELD_W, SHIELD_H, SHIELD_Y_OFFSET,
  COLORS, WAVE_CLEAR_DELAY, WAVE_SHIELD_PERSIST_AFTER,
} from './constants.js';
import type { CollisionEvent } from './types.js';

// ── Canvas setup ─────────────────────────────────────────────────────────────
const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

function applyScale(): void {
  const scale = Math.min(window.innerWidth / CANVAS.WIDTH, window.innerHeight / CANVAS.HEIGHT, 1);
  document.documentElement.style.setProperty('--scale', String(scale));
}
applyScale();
window.addEventListener('resize', applyScale);

// ── Entities & systems ───────────────────────────────────────────────────────
const input = new InputHandler();
const player = new Player();
const grid = new EnemyGrid();
const scoreSystem = new ScoreSystem();
const waveSystem = new WaveSystem();
const renderer = new Renderer(ctx);
const fsm = new StateMachine();

let bullets: Bullet[] = [];
let explosions: Explosion[] = [];
let shields: Shield[] = [];
let waveClearTimer = 0;

function buildShields(): Shield[] {
  const gap = 40;
  const totalW = SHIELD_COUNT * SHIELD_W + (SHIELD_COUNT - 1) * gap;
  const startX = (CANVAS.WIDTH - totalW) / 2;
  const y = CANVAS.HEIGHT - SHIELD_Y_OFFSET - SHIELD_H;
  return Array.from({ length: SHIELD_COUNT }, (_, i) =>
    new Shield(startX + i * (SHIELD_W + gap), y),
  );
}

shields = buildShields();

// CollisionSystem holds refs to shared arrays — mutations are visible immediately
const collision = new CollisionSystem(player, grid, shields, waveSystem, bullets);

// Init audio on first user gesture (browser autoplay policy)
input.onFirstInput(() => AudioEngine.init());

// ── State machine ─────────────────────────────────────────────────────────────
fsm
  .register('MENU', {
    onEnter() {
      scoreSystem.reset();
      waveSystem.reset();
      grid.reset(1);
      player.reset();
      shields.length = 0;
      shields.push(...buildShields());
      bullets.length = 0;
      explosions.length = 0;
    },
    update() {
      if (input.wasPressed('Space') || input.wasPressed('Enter')) {
        fsm.transition('PLAYING');
      }
    },
  })
  .register('PLAYING', {
    update(dt: number) {
      if (input.wasPressed('KeyP')) { fsm.transition('PAUSED'); return; }

      grid.update(dt, bullets);
      player.update(dt, input, bullets);
      for (const b of bullets) b.update(dt);
      for (const ex of explosions) ex.update(dt);
      explosions = explosions.filter(e => e.active);
      waveSystem.update(dt);

      const events = collision.run();
      processEvents(events);

      if (grid.allDead()) {
        scoreSystem.addWaveBonus(waveSystem.wave);
        fsm.transition('WAVE_CLEAR');
      }
    },
  })
  .register('PAUSED', {
    update() {
      if (input.wasPressed('KeyP')) fsm.transition('PLAYING');
    },
  })
  .register('WAVE_CLEAR', {
    onEnter() { waveClearTimer = WAVE_CLEAR_DELAY; },
    update(dt: number) {
      waveClearTimer -= dt;
      if (waveClearTimer <= 0) {
        waveSystem.nextWave();
        grid.reset(waveSystem.wave);
        player.reset();
        bullets.length = 0;
        if (waveSystem.wave <= WAVE_SHIELD_PERSIST_AFTER) {
          shields.length = 0;
          shields.push(...buildShields());
        }
        fsm.transition('PLAYING');
      }
    },
  })
  .register('GAME_OVER', {
    update() {
      if (input.wasPressed('Space') || input.wasPressed('Enter')) {
        fsm.transition('MENU');
      }
    },
  });

fsm.init();

// ── Event processing ──────────────────────────────────────────────────────────
function processEvents(events: CollisionEvent[]): void {
  for (const ev of events) {
    switch (ev.kind) {
      case 'ENEMY_KILLED': {
        const color = ev.points === 30 ? COLORS.SQUID : ev.points === 20 ? COLORS.CRAB : COLORS.OCTOPUS;
        explosions.push(new Explosion(ev.x ?? 0, ev.y ?? 0, color));
        scoreSystem.addPoints(ev.points === 30 ? 'SQUID' : ev.points === 20 ? 'CRAB' : 'OCTOPUS');
        AudioEngine.playExplosion();
        break;
      }
      case 'PLAYER_HIT': {
        explosions.push(new Explosion(ev.x ?? 0, ev.y ?? 0, COLORS.PLAYER));
        scoreSystem.loseLife();
        if (scoreSystem.lives <= 0) fsm.transition('GAME_OVER');
        break;
      }
      case 'UFO_KILLED': {
        explosions.push(new Explosion(ev.x ?? 0, ev.y ?? 0, COLORS.UFO));
        scoreSystem.addPoints('UFO');
        AudioEngine.playUfoKill();
        break;
      }
      case 'ENEMY_REACHED_BOTTOM':
        fsm.transition('GAME_OVER');
        break;
    }
  }
}

// ── Game loop ─────────────────────────────────────────────────────────────────
const loop = new GameLoop(
  (dt) => fsm.update(dt),
  () => renderer.render(player, grid, shields, bullets, explosions, waveSystem, scoreSystem, fsm),
);

// Gate start until font is loaded — prevents FOUT on first canvas text draw
document.fonts.ready.then(() => loop.start());
