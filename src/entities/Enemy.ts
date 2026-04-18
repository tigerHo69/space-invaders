import type { EnemyType } from '../types.js';

const SCALE = 3;
const SPRITE_W = 12;
const SPRITE_H = 8;

export class Enemy {
  x: number;
  y: number;
  readonly type: EnemyType;
  readonly w = SPRITE_W * SCALE;
  readonly h = SPRITE_H * SCALE;
  alive = true;
  frame = 0; // 0 or 1, toggled by EnemyGrid

  constructor(x: number, y: number, type: EnemyType) {
    this.x = x;
    this.y = y;
    this.type = type;
  }
}
