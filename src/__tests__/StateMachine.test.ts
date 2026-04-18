import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StateMachine } from '../core/StateMachine.js';
import type { GameState } from '../types.js';

describe('StateMachine', () => {
  let fsm: StateMachine;

  beforeEach(() => {
    fsm = new StateMachine();
  });

  it('starts in MENU state before init is called', () => {
    // StateMachine initialises to MENU by default
    expect(fsm.is('MENU')).toBe(true);
  });

  it('is() returns true for current state', () => {
    expect(fsm.is('MENU')).toBe(true);
  });

  it('is() returns false for non-current state', () => {
    expect(fsm.is('PLAYING')).toBe(false);
  });

  it('getState returns the current state string', () => {
    expect(fsm.getState()).toBe('MENU');
  });

  it('init calls onEnter for the initial state', () => {
    const onEnter = vi.fn();
    fsm.register('MENU', { onEnter });
    fsm.init();
    expect(onEnter).toHaveBeenCalledOnce();
  });

  it('transition moves to target state', () => {
    fsm.register('MENU', {});
    fsm.register('PLAYING', {});
    fsm.init();
    fsm.transition('PLAYING');
    expect(fsm.is('PLAYING')).toBe(true);
  });

  it('transition calls onExit of old state', () => {
    const onExit = vi.fn();
    fsm.register('MENU', { onExit });
    fsm.register('PLAYING', {});
    fsm.init();
    fsm.transition('PLAYING');
    expect(onExit).toHaveBeenCalledOnce();
  });

  it('transition calls onEnter of new state', () => {
    const onEnter = vi.fn();
    fsm.register('MENU', {});
    fsm.register('PLAYING', { onEnter });
    fsm.init();
    fsm.transition('PLAYING');
    expect(onEnter).toHaveBeenCalledOnce();
  });

  it('transition to same state is a no-op', () => {
    const onExit = vi.fn();
    fsm.register('MENU', { onExit });
    fsm.init();
    fsm.transition('MENU');
    expect(onExit).not.toHaveBeenCalled();
  });

  it('update calls the handler for the current state', () => {
    const update = vi.fn();
    fsm.register('MENU', { update });
    fsm.init();
    fsm.update(0.016);
    expect(update).toHaveBeenCalledWith(0.016);
  });

  it('update does not call handler of a previous state', () => {
    const menuUpdate = vi.fn();
    const playUpdate = vi.fn();
    fsm.register('MENU', { update: menuUpdate });
    fsm.register('PLAYING', { update: playUpdate });
    fsm.init();
    fsm.transition('PLAYING');
    fsm.update(0.016);
    expect(menuUpdate).not.toHaveBeenCalled();
    expect(playUpdate).toHaveBeenCalledOnce();
  });

  it('can chain register calls', () => {
    const result = fsm.register('MENU', {}).register('PLAYING', {});
    expect(result).toBe(fsm);
  });
});
