import { COLORS, BULLET_W, BULLET_H } from '../constants.js';
import { SQUID, CRAB, OCTOPUS, PLAYER, UFO, type Sprite } from '../sprites/sprites.js';
import type { EnemyGrid } from '../entities/EnemyGrid.js';
import type { Player } from '../entities/Player.js';
import type { Bullet } from '../entities/Bullet.js';
import type { Explosion } from '../entities/Explosion.js';
import type { Ufo } from '../systems/WaveSystem.js';
import type { EnemyType } from '../types.js';

const SCALE = 3;

function buildImageData(sprite: Sprite, frame: number, color: string): ImageData {
  const w = sprite.w * SCALE;
  const h = sprite.h * SCALE;
  const data = new ImageData(w, h);
  const pixels = data.data;

  const r = parseInt(color.slice(1, 3), 16);
  const g = parseInt(color.slice(3, 5), 16);
  const b = parseInt(color.slice(5, 7), 16);

  const frameData = sprite.frames[frame] ?? sprite.frames[0] ?? [];

  for (let sy = 0; sy < sprite.h; sy++) {
    for (let sx = 0; sx < sprite.w; sx++) {
      if (frameData[sy * sprite.w + sx] !== 1) continue;
      for (let dy = 0; dy < SCALE; dy++) {
        for (let dx = 0; dx < SCALE; dx++) {
          const idx = ((sy * SCALE + dy) * w + (sx * SCALE + dx)) * 4;
          pixels[idx] = r;
          pixels[idx + 1] = g;
          pixels[idx + 2] = b;
          pixels[idx + 3] = 255;
        }
      }
    }
  }
  return data;
}

type SpriteCache = Record<EnemyType, [ImageData, ImageData]>;

function buildEnemyCache(): SpriteCache {
  return {
    SQUID: [buildImageData(SQUID, 0, COLORS.SQUID), buildImageData(SQUID, 1, COLORS.SQUID)],
    CRAB: [buildImageData(CRAB, 0, COLORS.CRAB), buildImageData(CRAB, 1, COLORS.CRAB)],
    OCTOPUS: [buildImageData(OCTOPUS, 0, COLORS.OCTOPUS), buildImageData(OCTOPUS, 1, COLORS.OCTOPUS)],
  };
}

export class SpriteRenderer {
  private readonly enemyCache: SpriteCache;
  private readonly playerImg: ImageData;
  private readonly ufoImg: ImageData;

  constructor() {
    this.enemyCache = buildEnemyCache();
    this.playerImg = buildImageData(PLAYER, 0, COLORS.PLAYER);
    this.ufoImg = buildImageData(UFO, 0, COLORS.UFO);
  }

  drawEnemies(ctx: CanvasRenderingContext2D, grid: EnemyGrid): void {
    for (const row of grid.enemies) {
      for (const enemy of row) {
        if (!enemy.alive) continue;
        const frames = this.enemyCache[enemy.type];
        const img = frames[enemy.frame] ?? frames[0];
        ctx.shadowBlur = 8;
        ctx.shadowColor = COLORS[enemy.type];
        ctx.putImageData(img, Math.round(enemy.x), Math.round(enemy.y));
      }
    }
    ctx.shadowBlur = 0;
  }

  drawPlayer(ctx: CanvasRenderingContext2D, player: Player): void {
    if (!player.alive || !player.isVisible()) return;
    ctx.shadowBlur = 10;
    ctx.shadowColor = COLORS.OCTOPUS;
    ctx.putImageData(this.playerImg, Math.round(player.x), Math.round(player.y));
    ctx.shadowBlur = 0;
  }

  drawBullets(ctx: CanvasRenderingContext2D, bullets: Bullet[]): void {
    for (const b of bullets) {
      if (!b.active) continue;
      const isPlayer = b.owner === 'PLAYER';
      ctx.fillStyle = isPlayer ? COLORS.BULLET_PLAYER : COLORS.BULLET_ENEMY;
      if (isPlayer) {
        ctx.shadowBlur = 6;
        ctx.shadowColor = '#00ffff';
      }
      ctx.fillRect(Math.round(b.x), Math.round(b.y), BULLET_W, BULLET_H);
      ctx.shadowBlur = 0;
    }
  }

  drawUfo(ctx: CanvasRenderingContext2D, ufo: Ufo | null): void {
    if (!ufo?.active) return;
    const trailLen = 80;
    const trailDir = ufo.dirX > 0 ? -1 : 1;
    const trailX = trailDir > 0 ? ufo.x : ufo.x + ufo.w;
    const grad = ctx.createLinearGradient(trailX, 0, trailX + trailDir * trailLen, 0);
    grad.addColorStop(0, COLORS.UFO);
    grad.addColorStop(1, 'rgba(255,51,51,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(trailX, ufo.y + ufo.h / 2 - 2, trailDir * trailLen, 4);

    ctx.shadowBlur = 12;
    ctx.shadowColor = COLORS.UFO;
    ctx.putImageData(this.ufoImg, Math.round(ufo.x), Math.round(ufo.y));
    ctx.shadowBlur = 0;
  }

  drawExplosions(ctx: CanvasRenderingContext2D, explosions: Explosion[]): void {
    for (const ex of explosions) {
      if (!ex.active) continue;
      ctx.globalAlpha = ex.alpha;
      ctx.fillStyle = ex.color;
      for (const p of ex.particles) {
        const px = ex.x + Math.cos(p.angle) * p.dist;
        const py = ex.y + Math.sin(p.angle) * p.dist;
        ctx.fillRect(px - 1, py - 1, 3, 3);
      }
      ctx.globalAlpha = 1;
    }
  }
}
