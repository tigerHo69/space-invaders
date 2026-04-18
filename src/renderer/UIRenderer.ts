import { CANVAS, COLORS, FONT_FAMILY } from '../constants.js';
import type { GameState } from '../types.js';

export class UIRenderer {
  draw(
    ctx: CanvasRenderingContext2D,
    score: number,
    highScore: number,
    lives: number,
    wave: number,
    state: GameState,
  ): void {
    if (state === 'PLAYING' || state === 'PAUSED' || state === 'WAVE_CLEAR') {
      this.drawHud(ctx, score, highScore, lives, wave);
    }
    if (state === 'MENU') this.drawMenu(ctx, highScore);
    if (state === 'GAME_OVER') this.drawGameOver(ctx, score, highScore);
    if (state === 'PAUSED') this.drawPaused(ctx);
    if (state === 'WAVE_CLEAR') this.drawWaveClear(ctx, wave);
  }

  private drawHud(
    ctx: CanvasRenderingContext2D,
    score: number,
    highScore: number,
    lives: number,
    wave: number,
  ): void {
    ctx.font = `10px ${FONT_FAMILY}`;
    ctx.fillStyle = COLORS.UI_TEXT;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE  ${String(score).padStart(6, '0')}`, 16, 20);

    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.UI_DIM;
    ctx.fillText(`HI  ${String(highScore).padStart(6, '0')}`, CANVAS.WIDTH / 2, 20);

    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.UI_TEXT;
    ctx.fillText(`WAVE ${wave}`, CANVAS.WIDTH - 16, 20);

    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.OCTOPUS;
    ctx.fillText(`LIVES ${'< '.repeat(Math.max(0, lives)).trim()}`, 16, CANVAS.HEIGHT - 12);

    ctx.strokeStyle = 'rgba(0,255,65,0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, CANVAS.HEIGHT - 26);
    ctx.lineTo(CANVAS.WIDTH, CANVAS.HEIGHT - 26);
    ctx.stroke();
  }

  private drawMenu(ctx: CanvasRenderingContext2D, highScore: number): void {
    const cx = CANVAS.WIDTH / 2;

    // Layered glow title
    for (const [offset, alpha] of [[4, 0.15], [2, 0.3]] as [number, number][]) {
      ctx.font = `28px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(255,0,255,${alpha})`;
      ctx.fillText('SPACE', cx + offset, 180 + offset);
      ctx.fillText('INVADERS', cx + offset, 220 + offset);
    }
    ctx.font = `28px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.shadowBlur = 16;
    ctx.shadowColor = '#ff00ff';
    ctx.fillStyle = COLORS.UI_TEXT;
    ctx.fillText('SPACE', cx, 180);
    ctx.fillText('INVADERS', cx, 220);
    ctx.shadowBlur = 0;

    ctx.font = `10px ${FONT_FAMILY}`;
    ctx.fillStyle = COLORS.OCTOPUS;
    ctx.fillText('PRESS SPACE TO START', cx, 310);

    if (highScore > 0) {
      ctx.fillStyle = COLORS.UI_DIM;
      ctx.fillText(`HI-SCORE  ${String(highScore).padStart(6, '0')}`, cx, 350);
    }

    ctx.fillStyle = COLORS.UI_DIM;
    ctx.font = `8px ${FONT_FAMILY}`;
    ctx.fillText('ARROW KEYS MOVE   SPACE FIRE   P PAUSE', cx, 410);
  }

  private drawGameOver(ctx: CanvasRenderingContext2D, score: number, highScore: number): void {
    const cx = CANVAS.WIDTH / 2;
    ctx.textAlign = 'center';

    ctx.font = `24px ${FONT_FAMILY}`;
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#ff3333';
    ctx.fillStyle = '#ff3333';
    ctx.fillText('GAME OVER', cx, 220);
    ctx.shadowBlur = 0;

    ctx.font = `10px ${FONT_FAMILY}`;
    ctx.fillStyle = COLORS.UI_TEXT;
    ctx.fillText(`SCORE  ${String(score).padStart(6, '0')}`, cx, 280);

    if (score > 0 && score >= highScore) {
      ctx.fillStyle = COLORS.SQUID;
      ctx.fillText('NEW HIGH SCORE!', cx, 310);
    }

    ctx.fillStyle = COLORS.OCTOPUS;
    ctx.fillText('PRESS SPACE TO CONTINUE', cx, 370);
  }

  private drawPaused(ctx: CanvasRenderingContext2D): void {
    ctx.textAlign = 'center';
    ctx.font = `16px ${FONT_FAMILY}`;
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#ffffff';
    ctx.fillStyle = COLORS.UI_TEXT;
    ctx.fillText('PAUSED', CANVAS.WIDTH / 2, CANVAS.HEIGHT / 2);
    ctx.shadowBlur = 0;
  }

  private drawWaveClear(ctx: CanvasRenderingContext2D, wave: number): void {
    ctx.textAlign = 'center';
    ctx.font = `14px ${FONT_FAMILY}`;
    ctx.shadowBlur = 10;
    ctx.shadowColor = COLORS.CRAB;
    ctx.fillStyle = COLORS.CRAB;
    ctx.fillText(`WAVE ${wave} CLEAR`, CANVAS.WIDTH / 2, CANVAS.HEIGHT / 2);
    ctx.shadowBlur = 0;
  }
}
