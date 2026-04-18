import type { CollisionEvent } from '../types.js';
import type { Player } from '../entities/Player.js';
import type { EnemyGrid } from '../entities/EnemyGrid.js';
import { Bullet } from '../entities/Bullet.js';
import type { Shield } from '../entities/Shield.js';
import type { WaveSystem } from './WaveSystem.js';
import { POINTS, CANVAS, PLAYER_Y_OFFSET } from '../constants.js';

function aabb(
  ax: number, ay: number, aw: number, ah: number,
  bx: number, by: number, bw: number, bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export class CollisionSystem {
  constructor(
    private readonly player: Player,
    private readonly grid: EnemyGrid,
    private readonly shields: Shield[],
    private readonly waveSystem: WaveSystem,
    private readonly bullets: Bullet[],
  ) {}

  run(): CollisionEvent[] {
    const events: CollisionEvent[] = [];

    for (const bullet of this.bullets) {
      if (!bullet.active) continue;

      if (bullet.owner === 'PLAYER') {
        // vs UFO
        const ufo = this.waveSystem.ufo;
        if (ufo?.active && aabb(bullet.x, bullet.y, bullet.w, bullet.h, ufo.x, ufo.y, ufo.w, ufo.h)) {
          bullet.active = false;
          const pts = POINTS.UFO_VALUES[Math.floor(Math.random() * POINTS.UFO_VALUES.length)] ?? 100;
          events.push({ kind: 'UFO_KILLED', x: ufo.x + ufo.w / 2, y: ufo.y, points: pts });
          this.waveSystem.killUfo();
          continue;
        }

        // vs enemies
        let hit = false;
        outer: for (const row of this.grid.enemies) {
          for (const enemy of row) {
            if (!enemy.alive) continue;
            if (aabb(bullet.x, bullet.y, bullet.w, bullet.h, enemy.x, enemy.y, enemy.w, enemy.h)) {
              enemy.alive = false;
              bullet.active = false;
              events.push({ kind: 'ENEMY_KILLED', x: enemy.x + enemy.w / 2, y: enemy.y + enemy.h / 2, points: POINTS[enemy.type] });
              hit = true;
              break outer;
            }
          }
        }
        if (hit) continue;

        // vs shields
        for (const shield of this.shields) {
          if (!aabb(bullet.x, bullet.y, bullet.w, bullet.h, shield.x, shield.y, shield.w, shield.h)) continue;
          const lx = bullet.x + bullet.w / 2 - shield.x;
          const ly = bullet.y - shield.y;
          if (shield.isPixelSet(Math.floor(lx), Math.floor(ly))) {
            shield.erode(lx, ly, 3);
            bullet.active = false;
            break;
          }
        }

      } else {
        // vs player
        if (
          this.player.alive &&
          !this.player.isInvincible() &&
          aabb(bullet.x, bullet.y, bullet.w, bullet.h, this.player.x, this.player.y, this.player.w, this.player.h)
        ) {
          bullet.active = false;
          this.player.hit();
          events.push({ kind: 'PLAYER_HIT', x: this.player.x + this.player.w / 2, y: this.player.y });
          continue;
        }

        // vs shields
        for (const shield of this.shields) {
          if (!aabb(bullet.x, bullet.y, bullet.w, bullet.h, shield.x, shield.y, shield.w, shield.h)) continue;
          const lx = bullet.x + bullet.w / 2 - shield.x;
          const ly = bullet.y + bullet.h - shield.y;
          if (shield.isPixelSet(Math.floor(lx), Math.floor(ly))) {
            shield.erode(lx, ly, 4);
            bullet.active = false;
            break;
          }
        }
      }
    }

    // Enemies touching shields — destroy shield on contact
    for (const row of this.grid.enemies) {
      for (const enemy of row) {
        if (!enemy.alive) continue;
        for (const shield of this.shields) {
          if (aabb(enemy.x, enemy.y, enemy.w, enemy.h, shield.x, shield.y, shield.w, shield.h)) {
            shield.destroy();
          }
        }
      }
    }

    // Enemies reaching player row — game over
    const playerRow = CANVAS.HEIGHT - PLAYER_Y_OFFSET;
    if (this.grid.lowestY() >= playerRow) {
      events.push({ kind: 'ENEMY_REACHED_BOTTOM' });
    }

    // Purge inactive / off-screen bullets in place
    const keep = this.bullets.filter(b => b.active && !b.isOffScreen(CANVAS.HEIGHT));
    this.bullets.length = 0;
    this.bullets.push(...keep);

    return events;
  }
}
