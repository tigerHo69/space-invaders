import { SHIELD_COUNT } from '../constants.js';
import { FXRenderer } from './FXRenderer.js';
import { SpriteRenderer } from './SpriteRenderer.js';
import { ShieldRenderer } from './ShieldRenderer.js';
import { UIRenderer } from './UIRenderer.js';
import type { Player } from '../entities/Player.js';
import type { EnemyGrid } from '../entities/EnemyGrid.js';
import type { Shield } from '../entities/Shield.js';
import type { Bullet } from '../entities/Bullet.js';
import type { Explosion } from '../entities/Explosion.js';
import type { WaveSystem } from '../systems/WaveSystem.js';
import type { ScoreSystem } from '../systems/ScoreSystem.js';
import type { StateMachine } from '../core/StateMachine.js';

export class Renderer {
  private readonly fx: FXRenderer;
  private readonly sprites: SpriteRenderer;
  private readonly shieldR: ShieldRenderer;
  private readonly ui: UIRenderer;

  constructor(private readonly ctx: CanvasRenderingContext2D) {
    this.fx = new FXRenderer();
    this.sprites = new SpriteRenderer();
    this.shieldR = new ShieldRenderer(SHIELD_COUNT);
    this.ui = new UIRenderer();
  }

  render(
    player: Player,
    grid: EnemyGrid,
    shields: Shield[],
    bullets: Bullet[],
    explosions: Explosion[],
    waveSystem: WaveSystem,
    scoreSystem: ScoreSystem,
    fsm: StateMachine,
  ): void {
    const ctx = this.ctx;
    const state = fsm.getState();

    // 1. Starfield background (covers previous frame)
    this.fx.drawBackground(ctx);

    if (state !== 'MENU') {
      // 2. Enemies
      this.sprites.drawEnemies(ctx, grid);
      // 3. Shields
      this.shieldR.draw(ctx, shields);
      // 4. Player
      this.sprites.drawPlayer(ctx, player);
      // 5. Bullets
      this.sprites.drawBullets(ctx, bullets);
      // 6. Explosions
      this.sprites.drawExplosions(ctx, explosions);
      // 7. UFO
      this.sprites.drawUfo(ctx, waveSystem.ufo);
    }

    // 8. Post-process overlays
    this.fx.drawScanlines(ctx);
    this.fx.drawVignette(ctx);

    // 9. HUD / menu / game-over screens
    this.ui.draw(
      ctx,
      scoreSystem.score,
      scoreSystem.highScore,
      scoreSystem.lives,
      waveSystem.wave,
      state,
    );
  }
}
