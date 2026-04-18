import { describe, it, expect, beforeEach } from 'vitest';
import { Shield } from '../entities/Shield.js';
import { SHIELD_W, SHIELD_H } from '../constants.js';

describe('Shield', () => {
  let shield: Shield;

  beforeEach(() => {
    shield = new Shield(100, 400);
  });

  it('initialises at the given position', () => {
    expect(shield.x).toBe(100);
    expect(shield.y).toBe(400);
  });

  it('pixelMap has correct length (w × h)', () => {
    expect(shield.pixelMap.length).toBe(SHIELD_W * SHIELD_H);
  });

  it('pixelMap is a Uint8Array', () => {
    expect(shield.pixelMap).toBeInstanceOf(Uint8Array);
  });

  it('freshly built shield has at least one solid pixel', () => {
    const hasSolid = Array.from(shield.pixelMap).some((v) => v === 1);
    expect(hasSolid).toBe(true);
  });

  it('erode clears the targeted pixel', () => {
    // Find a solid pixel to target
    let tx = -1;
    let ty = -1;
    outer: for (let y = 0; y < SHIELD_H; y++) {
      for (let x = 0; x < SHIELD_W; x++) {
        if (shield.pixelMap[y * SHIELD_W + x] === 1) {
          tx = x;
          ty = y;
          break outer;
        }
      }
    }
    expect(tx).toBeGreaterThanOrEqual(0);
    shield.erode(tx, ty, 1);
    expect(shield.isPixelSet(tx, ty)).toBe(false);
  });

  it('erode does not clear pixels far from the center', () => {
    shield.pixelMap.fill(1);
    // Erode top-left corner with tiny radius
    shield.erode(0, 0, 1);
    // Far corner should still be solid
    expect(shield.isPixelSet(SHIELD_W - 1, SHIELD_H - 1)).toBe(true);
  });

  it('erode handles out-of-bounds center gracefully (no throw)', () => {
    expect(() => shield.erode(-5, -5, 3)).not.toThrow();
    expect(() => shield.erode(SHIELD_W + 5, SHIELD_H + 5, 3)).not.toThrow();
  });

  it('destroy zeros the entire pixelMap', () => {
    shield.destroy();
    const allZero = Array.from(shield.pixelMap).every((v) => v === 0);
    expect(allZero).toBe(true);
  });

  it('isPixelSet returns false after destroy', () => {
    shield.destroy();
    expect(shield.isPixelSet(5, 5)).toBe(false);
  });

  it('isPixelSet returns correct value for a manually set pixel', () => {
    shield.pixelMap.fill(0);
    shield.pixelMap[5] = 1;
    expect(shield.isPixelSet(5, 0)).toBe(true);
    expect(shield.isPixelSet(4, 0)).toBe(false);
  });
});
