import type { BulletOwner } from '../types.js';
import { BULLET_W, BULLET_H, BULLET_SPEED_PLAYER, BULLET_SPEED_ENEMY } from '../constants.js';

export class Bullet {
  x: number;
  y: number;
  readonly owner: BulletOwner;
  readonly w = BULLET_W;
  readonly h = BULLET_H;
  active = true;

  constructor(x: number, y: number, owner: BulletOwner) {
    this.x = x;
    this.y = y;
    this.owner = owner;
  }

  update(dt: number): void {
    const speed = this.owner === 'PLAYER' ? BULLET_SPEED_PLAYER : BULLET_SPEED_ENEMY;
    const dir = this.owner === 'PLAYER' ? -1 : 1;
    this.y += speed * dir * dt;
  }

  isOffScreen(canvasH: number): boolean {
    return this.y + this.h < 0 || this.y > canvasH;
  }
}
