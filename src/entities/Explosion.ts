import { EXPLOSION_LIFETIME, EXPLOSION_PARTICLES, EXPLOSION_RADIUS } from '../constants.js';

interface Particle {
  angle: number;
  dist: number;
}

export class Explosion {
  readonly x: number;
  readonly y: number;
  readonly color: string;
  private elapsed = 0;
  readonly particles: Particle[];
  active = true;

  constructor(x: number, y: number, color: string) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.particles = Array.from({ length: EXPLOSION_PARTICLES }, (_, i) => ({
      angle: (i / EXPLOSION_PARTICLES) * Math.PI * 2,
      dist: 0,
    }));
  }

  update(dt: number): void {
    this.elapsed += dt;
    if (this.elapsed >= EXPLOSION_LIFETIME) {
      this.active = false;
      return;
    }
    const progress = this.elapsed / EXPLOSION_LIFETIME;
    for (const p of this.particles) {
      p.dist = progress * EXPLOSION_RADIUS;
    }
  }

  get alpha(): number {
    return Math.max(0, 1 - this.elapsed / EXPLOSION_LIFETIME);
  }
}
