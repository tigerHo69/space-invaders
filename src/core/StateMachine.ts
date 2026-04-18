import type { GameState } from '../types.js';

type StateHandler = {
  onEnter?: () => void;
  onExit?: () => void;
  update?: (dt: number) => void;
};

export class StateMachine {
  private current: GameState = 'MENU';
  private readonly handlers = new Map<GameState, StateHandler>();

  register(state: GameState, handler: StateHandler): this {
    this.handlers.set(state, handler);
    return this;
  }

  getState(): GameState {
    return this.current;
  }

  is(state: GameState): boolean {
    return this.current === state;
  }

  transition(next: GameState): void {
    if (next === this.current) return;
    this.handlers.get(this.current)?.onExit?.();
    this.current = next;
    this.handlers.get(this.current)?.onEnter?.();
  }

  update(dt: number): void {
    this.handlers.get(this.current)?.update?.(dt);
  }

  init(): void {
    this.handlers.get(this.current)?.onEnter?.();
  }
}
