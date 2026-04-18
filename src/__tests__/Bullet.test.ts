import { describe, it, expect } from 'vitest';
import { Bullet } from '../entities/Bullet.js';
import { BULLET_W, BULLET_H, CANVAS } from '../constants.js';

describe('Bullet', () => {
  it('stores initial position and owner', () => {
    const b = new Bullet(400, 300, 'PLAYER');
    expect(b.x).toBe(400);
    expect(b.y).toBe(300);
    expect(b.owner).toBe('PLAYER');
  });

  it('player bullet travels upward (y decreases)', () => {
    const b = new Bullet(400, 300, 'PLAYER');
    b.update(0.016);
    expect(b.y).toBeLessThan(300);
  });

  it('enemy bullet travels downward (y increases)', () => {
    const b = new Bullet(400, 300, 'ENEMY');
    b.update(0.016);
    expect(b.y).toBeGreaterThan(300);
  });

  it('x position does not change during update', () => {
    const b = new Bullet(400, 300, 'PLAYER');
    b.update(0.1);
    expect(b.x).toBe(400);
  });

  it('displacement is proportional to dt', () => {
    const b1 = new Bullet(400, 300, 'PLAYER');
    const b2 = new Bullet(400, 300, 'PLAYER');
    b1.update(0.016);
    b2.update(0.032);
    const d1 = 300 - b1.y;
    const d2 = 300 - b2.y;
    expect(Math.abs(d2 / d1 - 2)).toBeLessThan(0.01);
  });

  it('isOffScreen returns false when bullet is on screen', () => {
    const b = new Bullet(400, 300, 'PLAYER');
    expect(b.isOffScreen(CANVAS.HEIGHT)).toBe(false);
  });

  it('isOffScreen returns true when bullet exits top', () => {
    const b = new Bullet(400, -BULLET_H - 1, 'PLAYER');
    expect(b.isOffScreen(CANVAS.HEIGHT)).toBe(true);
  });

  it('isOffScreen returns true when bullet exits bottom', () => {
    const b = new Bullet(400, CANVAS.HEIGHT + BULLET_H + 1, 'ENEMY');
    expect(b.isOffScreen(CANVAS.HEIGHT)).toBe(true);
  });

  it('active flag starts true', () => {
    const b = new Bullet(400, 300, 'PLAYER');
    expect(b.active).toBe(true);
  });

  it('bullet width and height match constants', () => {
    const b = new Bullet(400, 300, 'PLAYER');
    expect(b.w).toBe(BULLET_W);
    expect(b.h).toBe(BULLET_H);
  });
});
