import {
  UFO_INTERVAL_MIN, UFO_INTERVAL_MAX, UFO_SPEED, CANVAS,
} from '../constants.js';
import { AudioEngine } from '../audio/AudioEngine.js';

export interface Ufo {
  x: number;
  y: number;
  w: number;
  h: number;
  dirX: number;
  active: boolean;
}

export class WaveSystem {
  wave = 1;
  private ufoTimer = 0;
  private nextUfoIn: number;
  ufo: Ufo | null = null;

  constructor() {
    this.nextUfoIn = this.randomUfoInterval();
  }

  private randomUfoInterval(): number {
    return UFO_INTERVAL_MIN + Math.random() * (UFO_INTERVAL_MAX - UFO_INTERVAL_MIN);
  }

  nextWave(): void {
    this.wave++;
  }

  reset(): void {
    this.wave = 1;
    this.ufoTimer = 0;
    this.nextUfoIn = this.randomUfoInterval();
    this.ufo = null;
  }

  update(dt: number): void {
    this.ufoTimer += dt;
    if (this.ufo === null && this.ufoTimer >= this.nextUfoIn) {
      this.spawnUfo();
      this.ufoTimer = 0;
      this.nextUfoIn = this.randomUfoInterval();
    }

    if (this.ufo !== null && this.ufo.active) {
      this.ufo.x += this.ufo.dirX * UFO_SPEED * dt;
      if (this.ufo.x + this.ufo.w < 0 || this.ufo.x > CANVAS.WIDTH) {
        this.ufo.active = false;
        this.ufo = null;
        AudioEngine.stopUfo();
      }
    }
  }

  private spawnUfo(): void {
    const fromLeft = Math.random() < 0.5;
    const w = 48; // 16px sprite × scale 3
    const h = 21; // 7px sprite × scale 3
    this.ufo = {
      x: fromLeft ? -w : CANVAS.WIDTH,
      y: 32,
      w,
      h,
      dirX: fromLeft ? 1 : -1,
      active: true,
    };
    AudioEngine.startUfo();
  }

  killUfo(): void {
    if (this.ufo !== null) {
      this.ufo.active = false;
      this.ufo = null;
      AudioEngine.stopUfo();
    }
  }
}
