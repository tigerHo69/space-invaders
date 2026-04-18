import {
  GRID, ENEMY_START_X, ENEMY_START_Y, ENEMY_MARCH_DROP,
  ENEMY_SPEED_BASE, ENEMY_SPEED_PER_WAVE, ENEMY_SPEED_MAX_BONUS,
  ENEMY_ANIM_INTERVAL, ENEMY_FIRE_RATE_BASE, ENEMY_FIRE_RATE_PER_WAVE,
  CANVAS,
} from '../constants.js';
import type { EnemyType } from '../types.js';
import { Enemy } from './Enemy.js';
import { Bullet } from './Bullet.js';
import { AudioEngine } from '../audio/AudioEngine.js';

const ROW_TYPES: EnemyType[] = ['SQUID', 'CRAB', 'CRAB', 'OCTOPUS', 'OCTOPUS'];
const MARGIN = 24;

export class EnemyGrid {
  readonly enemies: Enemy[][] = [];
  private dirX = 1;
  private animTimer = 0;
  private totalEnemies: number;
  private wave = 1;

  constructor() {
    this.totalEnemies = GRID.ROWS * GRID.COLS;
    this.buildGrid();
  }

  private buildGrid(): void {
    this.enemies.length = 0;
    // Use a dummy enemy just to read dimensions
    const dummy = new Enemy(0, 0, 'SQUID');
    const stepX = dummy.w + GRID.GAP_X;
    const stepY = dummy.h + GRID.GAP_Y;

    for (let row = 0; row < GRID.ROWS; row++) {
      const rowArr: Enemy[] = [];
      const type = ROW_TYPES[row] ?? 'OCTOPUS';
      for (let col = 0; col < GRID.COLS; col++) {
        rowArr.push(new Enemy(
          ENEMY_START_X + col * stepX,
          ENEMY_START_Y + row * stepY,
          type,
        ));
      }
      this.enemies.push(rowArr);
    }
  }

  reset(wave: number): void {
    this.wave = wave;
    this.dirX = 1;
    this.animTimer = 0;
    this.totalEnemies = GRID.ROWS * GRID.COLS;
    this.buildGrid();
  }

  private get speed(): number {
    const alive = this.aliveCount();
    const killBonus = (1 - alive / this.totalEnemies) * ENEMY_SPEED_MAX_BONUS;
    return ENEMY_SPEED_BASE + (this.wave - 1) * ENEMY_SPEED_PER_WAVE + killBonus;
  }

  private get fireRate(): number {
    const extra = Math.max(0, this.wave - 5) * ENEMY_FIRE_RATE_PER_WAVE;
    return ENEMY_FIRE_RATE_BASE + extra;
  }

  aliveCount(): number {
    let count = 0;
    for (const row of this.enemies) {
      for (const e of row) {
        if (e.alive) count++;
      }
    }
    return count;
  }

  aliveRatio(): number {
    const alive = this.aliveCount();
    return this.totalEnemies > 0 ? alive / this.totalEnemies : 0;
  }

  allDead(): boolean {
    return this.aliveCount() === 0;
  }

  lowestY(): number {
    let maxY = 0;
    for (const row of this.enemies) {
      for (const e of row) {
        if (e.alive) maxY = Math.max(maxY, e.y + e.h);
      }
    }
    return maxY;
  }

  update(dt: number, bullets: Bullet[]): void {
    // Animate frames
    this.animTimer += dt;
    if (this.animTimer >= ENEMY_ANIM_INTERVAL) {
      this.animTimer -= ENEMY_ANIM_INTERVAL;
      AudioEngine.playMarch(this.aliveRatio());
      for (const row of this.enemies) {
        for (const e of row) {
          if (e.alive) e.frame = e.frame === 0 ? 1 : 0;
        }
      }
    }

    // March: check projected bounds before moving to avoid overshoot
    const dx = this.dirX * this.speed * dt;
    let minX = Infinity;
    let maxX = -Infinity;
    for (const row of this.enemies) {
      for (const e of row) {
        if (!e.alive) continue;
        minX = Math.min(minX, e.x + dx);
        maxX = Math.max(maxX, e.x + e.w + dx);
      }
    }

    if (minX < MARGIN || maxX > CANVAS.WIDTH - MARGIN) {
      this.dirX *= -1;
      for (const row of this.enemies) {
        for (const e of row) {
          if (e.alive) e.y += ENEMY_MARCH_DROP;
        }
      }
    } else {
      for (const row of this.enemies) {
        for (const e of row) {
          if (e.alive) e.x += dx;
        }
      }
    }

    // Random enemy fires from bottom of each column
    if (Math.random() < this.fireRate * dt) {
      const shooter = this.pickShooter();
      if (shooter !== null) {
        bullets.push(new Bullet(
          shooter.x + shooter.w / 2 - 1,
          shooter.y + shooter.h,
          'ENEMY',
        ));
      }
    }
  }

  private pickShooter(): Enemy | null {
    const candidates: Enemy[] = [];
    for (let col = 0; col < GRID.COLS; col++) {
      for (let row = GRID.ROWS - 1; row >= 0; row--) {
        const e = this.enemies[row]?.[col];
        if (e?.alive) {
          candidates.push(e);
          break;
        }
      }
    }
    if (candidates.length === 0) return null;
    return candidates[Math.floor(Math.random() * candidates.length)] ?? null;
  }
}
