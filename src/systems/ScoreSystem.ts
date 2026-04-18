import { POINTS, HIGH_SCORE_KEY, LIVES_START } from '../constants.js';
import type { EnemyType } from '../types.js';

export class ScoreSystem {
  score = 0;
  highScore: number;
  lives: number;

  constructor() {
    this.lives = LIVES_START;
    const stored = localStorage.getItem(HIGH_SCORE_KEY);
    this.highScore = stored !== null ? parseInt(stored, 10) : 0;
  }

  addPoints(type: EnemyType | 'UFO'): void {
    if (type === 'UFO') {
      const vals = POINTS.UFO_VALUES;
      this.score += vals[Math.floor(Math.random() * vals.length)] ?? 100;
    } else {
      this.score += POINTS[type];
    }
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem(HIGH_SCORE_KEY, String(this.highScore));
    }
  }

  loseLife(): void {
    this.lives = Math.max(0, this.lives - 1);
  }

  addWaveBonus(wave: number): void {
    this.score += wave * 100;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem(HIGH_SCORE_KEY, String(this.highScore));
    }
  }

  reset(): void {
    this.score = 0;
    this.lives = LIVES_START;
  }
}
