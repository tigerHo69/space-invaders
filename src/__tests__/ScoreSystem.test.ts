import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ScoreSystem } from '../systems/ScoreSystem.js';
import { HIGH_SCORE_KEY, LIVES_START, POINTS } from '../constants.js';

describe('ScoreSystem', () => {
  let score: ScoreSystem;

  beforeEach(() => {
    localStorage.clear();
    score = new ScoreSystem();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('initialises with zero score', () => {
    expect(score.score).toBe(0);
  });

  it('initialises lives from LIVES_START constant', () => {
    expect(score.lives).toBe(LIVES_START);
  });

  it('initialises highScore to 0 when localStorage is empty', () => {
    expect(score.highScore).toBe(0);
  });

  it('loads highScore from localStorage on construction', () => {
    localStorage.setItem(HIGH_SCORE_KEY, '1234');
    const s2 = new ScoreSystem();
    expect(s2.highScore).toBe(1234);
  });

  it('addPoints SQUID awards correct points', () => {
    score.addPoints('SQUID');
    expect(score.score).toBe(POINTS.SQUID);
  });

  it('addPoints CRAB awards correct points', () => {
    score.addPoints('CRAB');
    expect(score.score).toBe(POINTS.CRAB);
  });

  it('addPoints OCTOPUS awards correct points', () => {
    score.addPoints('OCTOPUS');
    expect(score.score).toBe(POINTS.OCTOPUS);
  });

  it('addPoints UFO awards one of the valid UFO values', () => {
    const valid = new Set(POINTS.UFO_VALUES);
    score.addPoints('UFO');
    expect(valid.has(score.score)).toBe(true);
  });

  it('accumulates score across multiple kills', () => {
    score.addPoints('SQUID');
    score.addPoints('CRAB');
    score.addPoints('OCTOPUS');
    expect(score.score).toBe(POINTS.SQUID + POINTS.CRAB + POINTS.OCTOPUS);
  });

  it('updates highScore when score exceeds previous high', () => {
    score.addPoints('SQUID');
    expect(score.highScore).toBe(POINTS.SQUID);
  });

  it('persists highScore to localStorage when beaten', () => {
    score.addPoints('SQUID');
    expect(localStorage.getItem(HIGH_SCORE_KEY)).toBe(String(POINTS.SQUID));
  });

  it('does not lower highScore when current score is lower', () => {
    localStorage.setItem(HIGH_SCORE_KEY, '9999');
    const s2 = new ScoreSystem();
    s2.addPoints('OCTOPUS');
    expect(s2.highScore).toBe(9999);
  });

  it('loseLife decrements lives by 1', () => {
    const before = score.lives;
    score.loseLife();
    expect(score.lives).toBe(before - 1);
  });

  it('loseLife does not go below 0', () => {
    for (let i = 0; i <= LIVES_START + 2; i++) score.loseLife();
    expect(score.lives).toBeGreaterThanOrEqual(0);
  });

  it('addWaveBonus adds positive amount to score', () => {
    const before = score.score;
    score.addWaveBonus(1);
    expect(score.score).toBeGreaterThan(before);
  });

  it('addWaveBonus scales with wave number', () => {
    const s1 = new ScoreSystem();
    const s2 = new ScoreSystem();
    s1.addWaveBonus(1);
    s2.addWaveBonus(3);
    expect(s2.score).toBeGreaterThan(s1.score);
  });

  it('reset zeroes score and restores lives', () => {
    score.addPoints('SQUID');
    score.loseLife();
    score.reset();
    expect(score.score).toBe(0);
    expect(score.lives).toBe(LIVES_START);
  });

  it('reset preserves highScore', () => {
    score.addPoints('SQUID');
    const hi = score.highScore;
    score.reset();
    expect(score.highScore).toBe(hi);
  });
});
