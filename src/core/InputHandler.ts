export class InputHandler {
  private readonly held = new Set<string>();
  private readonly pressed = new Set<string>();
  private firstInputCallbacks: Array<() => void> = [];
  private firstInputFired = false;

  constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if (!this.firstInputFired) {
      this.firstInputFired = true;
      for (const cb of this.firstInputCallbacks) cb();
      this.firstInputCallbacks = [];
    }
    if (!this.held.has(e.code)) {
      this.pressed.add(e.code);
    }
    this.held.add(e.code);
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
  };

  private readonly onKeyUp = (e: KeyboardEvent): void => {
    this.held.delete(e.code);
  };

  onFirstInput(cb: () => void): void {
    if (this.firstInputFired) {
      cb();
    } else {
      this.firstInputCallbacks.push(cb);
    }
  }

  isHeld(code: string): boolean {
    return this.held.has(code);
  }

  wasPressed(code: string): boolean {
    const v = this.pressed.has(code);
    this.pressed.delete(code);
    return v;
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }
}
