export type GameState = 'MENU' | 'PLAYING' | 'PAUSED' | 'WAVE_CLEAR' | 'GAME_OVER';

export type EnemyType = 'SQUID' | 'CRAB' | 'OCTOPUS';

export type BulletOwner = 'PLAYER' | 'ENEMY';

export interface Vec2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface GameContext {
  score: number;
  highScore: number;
  lives: number;
  wave: number;
}

export type CollisionEventKind =
  | 'ENEMY_KILLED'
  | 'PLAYER_HIT'
  | 'UFO_KILLED'
  | 'ENEMY_REACHED_BOTTOM';

export interface CollisionEvent {
  kind: CollisionEventKind;
  x?: number;
  y?: number;
  points?: number;
}
