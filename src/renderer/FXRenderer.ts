import { CANVAS, COLORS } from '../constants.js';

export class FXRenderer {
  private readonly starField: OffscreenCanvas;
  private readonly scanlines: OffscreenCanvas;
  private readonly vignette: OffscreenCanvas;

  constructor() {
    this.starField = this.buildStarField();
    this.scanlines = this.buildScanlines();
    this.vignette = this.buildVignette();
  }

  private buildStarField(): OffscreenCanvas {
    const oc = new OffscreenCanvas(CANVAS.WIDTH, CANVAS.HEIGHT);
    const ctx = oc.getContext('2d')!;
    ctx.fillStyle = COLORS.BG;
    ctx.fillRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);

    const rng = (min: number, max: number) => min + Math.random() * (max - min);
    for (let i = 0; i < 80; i++) {
      const bright = i < 20;
      ctx.fillStyle = bright ? COLORS.STAR_BRIGHT : COLORS.STAR_DIM;
      const size = bright ? 2 : 1;
      ctx.fillRect(Math.floor(rng(0, CANVAS.WIDTH)), Math.floor(rng(0, CANVAS.HEIGHT)), size, size);
    }
    return oc;
  }

  private buildScanlines(): OffscreenCanvas {
    const oc = new OffscreenCanvas(CANVAS.WIDTH, CANVAS.HEIGHT);
    const ctx = oc.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let y = 0; y < CANVAS.HEIGHT; y += 3) {
      ctx.fillRect(0, y, CANVAS.WIDTH, 1);
    }
    return oc;
  }

  private buildVignette(): OffscreenCanvas {
    const oc = new OffscreenCanvas(CANVAS.WIDTH, CANVAS.HEIGHT);
    const ctx = oc.getContext('2d')!;
    const grad = ctx.createRadialGradient(
      CANVAS.WIDTH / 2, CANVAS.HEIGHT / 2, CANVAS.HEIGHT * 0.2,
      CANVAS.WIDTH / 2, CANVAS.HEIGHT / 2, CANVAS.WIDTH * 0.75,
    );
    grad.addColorStop(0, 'rgba(0,0,20,0)');
    grad.addColorStop(1, 'rgba(0,0,20,0.55)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
    return oc;
  }

  drawBackground(ctx: CanvasRenderingContext2D): void {
    ctx.drawImage(this.starField, 0, 0);
  }

  drawScanlines(ctx: CanvasRenderingContext2D): void {
    ctx.drawImage(this.scanlines, 0, 0);
  }

  drawVignette(ctx: CanvasRenderingContext2D): void {
    ctx.drawImage(this.vignette, 0, 0);
  }
}
