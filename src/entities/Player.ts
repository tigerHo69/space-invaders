import {
  CANVAS, PLAYER_SPEED, PLAYER_Y_OFFSET, PLAYER_INVINCIBLE_DURATION,
  PLAYER_INVINCIBLE_FLASHES, SHOOT_COOLDOWN,
} from '../constants.js';
import { PLAYER as SPRITE } from '../sprites/sprites.js';
import type { InputHandler } from '../core/InputHandler.js';
import { Bullet } from './Bullet.js';
import { AudioEngine } from '../audio/AudioEngine.js';

const SCALE = 3;

export class Player {
  x: number;
  readonly y: number;
  readonly w = SPRITE.w * SCALE;
  readonly h = SPRITE.h * SCALE;
  alive = true;

  private shootTimer = 0;
  private invincibleTimer = 0;
  private invincible = false;

  constructor() {
    this.x = (CANVAS.WIDTH - this.w) / 2;
    this.y = CANVAS.HEIGHT - PLAYER_Y_OFFSET - this.h;
  }

  update(dt: number, input: InputHandler, bullets: Bullet[]): void {
    if (!this.alive) return;

    if (input.isHeld('ArrowLeft')) {
      this.x = Math.max(0, this.x - PLAYER_SPEED * dt);
    }
    if (input.isHeld('ArrowRight')) {
      this.x = Math.min(CANVAS.WIDTH - this.w, this.x + PLAYER_SPEED * dt);
    }

    this.shootTimer = Math.max(0, this.shootTimer - dt);
    const noPlayerBullet = !bullets.some(b => b.owner === 'PLAYER' && b.active);
    if (input.wasPressed('Space') && this.shootTimer === 0 && noPlayerBullet) {
      bullets.push(new Bullet(this.x + this.w / 2 - 1, this.y, 'PLAYER'));
      this.shootTimer = SHOOT_COOLDOWN;
      AudioEngine.playShoot();
    }

    if (this.invincible) {
      this.invincibleTimer -= dt;
      if (this.invincibleTimer <= 0) {
        this.invincible = false;
        this.invincibleTimer = 0;
      }
    }
  }

  hit(): void {
    if (this.invincible) return;
    this.invincible = true;
    this.invincibleTimer = PLAYER_INVINCIBLE_DURATION;
  }

  isInvincible(): boolean {
    return this.invincible;
  }

  isVisible(): boolean {
    if (!this.invincible) return true;
    const flashInterval = PLAYER_INVINCIBLE_DURATION / (PLAYER_INVINCIBLE_FLASHES * 2);
    return Math.floor(this.invincibleTimer / flashInterval) % 2 === 0;
  }

  reset(): void {
    this.x = (CANVAS.WIDTH - this.w) / 2;
    this.alive = true;
    this.invincible = false;
    this.invincibleTimer = 0;
    this.shootTimer = 0;
  }
}
