import type { Shield } from '../entities/Shield.js';
import { SHIELD_W, SHIELD_H } from '../constants.js';

const SR = 0x00;
const SG = 0xff;
const SB = 0x41; // #00ff41

export class ShieldRenderer {
  private readonly imageDataPool: ImageData[];

  constructor(shieldCount: number) {
    this.imageDataPool = Array.from(
      { length: shieldCount },
      () => new ImageData(SHIELD_W, SHIELD_H),
    );
  }

  draw(ctx: CanvasRenderingContext2D, shields: Shield[]): void {
    for (let i = 0; i < shields.length; i++) {
      const shield = shields[i];
      const img = this.imageDataPool[i];
      if (!shield || !img) continue;

      const pixels = img.data;
      const map = shield.pixelMap;

      for (let j = 0; j < map.length; j++) {
        const base = j * 4;
        if (map[j] === 1) {
          pixels[base] = SR;
          pixels[base + 1] = SG;
          pixels[base + 2] = SB;
          pixels[base + 3] = 255;
        } else {
          pixels[base + 3] = 0;
        }
      }

      ctx.putImageData(img, shield.x, shield.y);
    }
  }
}
