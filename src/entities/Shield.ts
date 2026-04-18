import { SHIELD_W, SHIELD_H } from '../constants.js';
import { buildShieldPixelMap } from '../sprites/sprites.js';

export class Shield {
  readonly x: number;
  readonly y: number;
  readonly w = SHIELD_W;
  readonly h = SHIELD_H;
  pixelMap: Uint8Array;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.pixelMap = buildShieldPixelMap();
  }

  reset(): void {
    this.pixelMap = buildShieldPixelMap();
  }

  isPixelSet(px: number, py: number): boolean {
    if (px < 0 || px >= this.w || py < 0 || py >= this.h) return false;
    return (this.pixelMap[py * this.w + px] ?? 0) === 1;
  }

  erode(localX: number, localY: number, radius: number): void {
    const r2 = radius * radius;
    const x0 = Math.max(0, Math.floor(localX - radius));
    const x1 = Math.min(this.w - 1, Math.ceil(localX + radius));
    const y0 = Math.max(0, Math.floor(localY - radius));
    const y1 = Math.min(this.h - 1, Math.ceil(localY + radius));

    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const dx = px - localX;
        const dy = py - localY;
        if (dx * dx + dy * dy <= r2) {
          this.pixelMap[py * this.w + px] = 0;
        }
      }
    }
  }

  destroy(): void {
    this.pixelMap.fill(0);
  }

  overlapsEntity(ex: number, ey: number, ew: number, eh: number): boolean {
    const lx = Math.max(0, Math.floor(ex - this.x));
    const ly = Math.max(0, Math.floor(ey - this.y));
    const rx = Math.min(this.w - 1, Math.floor(ex + ew - this.x));
    const ry = Math.min(this.h - 1, Math.floor(ey + eh - this.y));

    for (let py = ly; py <= ry; py++) {
      for (let px = lx; px <= rx; px++) {
        if ((this.pixelMap[py * this.w + px] ?? 0) === 1) return true;
      }
    }
    return false;
  }
}
