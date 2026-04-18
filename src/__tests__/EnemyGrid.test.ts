import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EnemyGrid } from '../entities/EnemyGrid.js';
import { GRID } from '../constants.js';

// Silence AudioEngine.playMarch which uses Web Audio API unavailable in jsdom
vi.mock('../audio/AudioEngine.js', () => ({
  AudioEngine: { playMarch: vi.fn(), init: vi.fn() },
}));

describe('EnemyGrid', () => {
  let grid: EnemyGrid;

  beforeEach(() => {
    grid = new EnemyGrid();
  });

  it('creates ROWS × COLS enemies', () => {
    expect(grid.enemies.length).toBe(GRID.ROWS);
    for (const row of grid.enemies) {
      expect(row.length).toBe(GRID.COLS);
    }
  });

  it('all enemies start alive', () => {
    for (const row of grid.enemies) {
      for (const e of row) {
        expect(e.alive).toBe(true);
      }
    }
  });

  it('aliveCount returns total enemy count at start', () => {
    expect(grid.aliveCount()).toBe(GRID.ROWS * GRID.COLS);
  });

  it('aliveRatio is 1.0 at start', () => {
    expect(grid.aliveRatio()).toBeCloseTo(1.0);
  });

  it('aliveCount decrements after killing an enemy', () => {
    const total = GRID.ROWS * GRID.COLS;
    grid.enemies[0]![0]!.alive = false;
    expect(grid.aliveCount()).toBe(total - 1);
  });

  it('aliveRatio decrements after killing enemies', () => {
    grid.enemies[0]![0]!.alive = false;
    expect(grid.aliveRatio()).toBeLessThan(1.0);
  });

  it('allDead returns false initially', () => {
    expect(grid.allDead()).toBe(false);
  });

  it('allDead returns true when every enemy is killed', () => {
    for (const row of grid.enemies) {
      for (const e of row) {
        e.alive = false;
      }
    }
    expect(grid.allDead()).toBe(true);
  });

  it('lowestY returns a positive value after init', () => {
    const y = grid.lowestY();
    expect(y).toBeGreaterThan(0);
  });

  it('enemy x positions change after update (marching)', () => {
    const before = grid.enemies[0]![0]!.x;
    grid.update(0.1, []);
    const after = grid.enemies[0]![0]!.x;
    // Either x moved or direction reversed — in either case something happened
    expect(after).not.toBe(before);
  });

  it('reset rebuilds the grid with all enemies alive', () => {
    // Kill all, then reset
    for (const row of grid.enemies) for (const e of row) e.alive = false;
    grid.reset(2);
    expect(grid.aliveCount()).toBe(GRID.ROWS * GRID.COLS);
  });

  it('wave 2 has faster base speed than wave 1 after reset', () => {
    // Wave 1 grid: aliveRatio = 1, speed = BASE + 0 * PER_WAVE + 0 kill bonus = 30
    // Wave 2 grid: aliveRatio = 1, speed = BASE + 1 * PER_WAVE + 0 kill bonus = 38
    // We verify indirectly: with equal dt, wave-2 enemies travel farther per tick
    const g1 = new EnemyGrid();
    const g2 = new EnemyGrid();
    g2.reset(2);

    const x1before = g1.enemies[0]![0]!.x;
    const x2before = g2.enemies[0]![0]!.x;

    g1.update(0.1, []);
    g2.update(0.1, []);

    const d1 = Math.abs(g1.enemies[0]![0]!.x - x1before);
    const d2 = Math.abs(g2.enemies[0]![0]!.x - x2before);
    expect(d2).toBeGreaterThan(d1);
  });
});
