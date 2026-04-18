export const CANVAS = { WIDTH: 800, HEIGHT: 600 } as const;

export const GRID = { COLS: 11, ROWS: 5, GAP_X: 16, GAP_Y: 20 } as const;

export const ENEMY_START_X = 80;
export const ENEMY_START_Y = 80;
export const ENEMY_MARCH_DROP = 16; // px to drop when hitting a wall

export const ENEMY_SPEED_BASE = 30; // px/s at wave 1
export const ENEMY_SPEED_PER_WAVE = 8; // px/s added per wave
export const ENEMY_SPEED_MAX_BONUS = 90; // px/s bonus when only 1 enemy remains

export const ENEMY_ANIM_INTERVAL = 0.5; // seconds per animation frame toggle
export const ENEMY_FIRE_RATE_BASE = 0.6; // shots/s across the whole grid
export const ENEMY_FIRE_RATE_PER_WAVE = 0.1; // added per wave beyond 5

export const PLAYER_SPEED = 200; // px/s
export const PLAYER_Y_OFFSET = 60; // px from bottom of canvas
export const PLAYER_INVINCIBLE_DURATION = 2.0; // seconds
export const PLAYER_INVINCIBLE_FLASHES = 8;

export const BULLET_SPEED_PLAYER = 450; // px/s
export const BULLET_SPEED_ENEMY = 180; // px/s
export const BULLET_W = 3;
export const BULLET_H = 9;

export const SHOOT_COOLDOWN = 0.5; // seconds between player shots

export const SHIELD_COUNT = 4;
export const SHIELD_W = 44;
export const SHIELD_H = 32;
export const SHIELD_Y_OFFSET = 110; // px from bottom

export const LIVES_START = 3;

export const POINTS = {
  SQUID: 30,
  CRAB: 20,
  OCTOPUS: 10,
  UFO_VALUES: [50, 100, 150, 300],
} as const;

export const WAVE_CLEAR_DELAY = 2.0; // seconds before next wave starts
export const WAVE_SHIELD_PERSIST_AFTER = 3; // shields stop resetting after this wave

export const UFO_INTERVAL_MIN = 20; // seconds
export const UFO_INTERVAL_MAX = 35; // seconds
export const UFO_SPEED = 120; // px/s

export const EXPLOSION_LIFETIME = 0.4; // seconds
export const EXPLOSION_PARTICLES = 8;
export const EXPLOSION_RADIUS = 16; // px

export const HIGH_SCORE_KEY = 'space-invaders-hi';

export const COLORS = {
  BG: '#000000',
  SQUID: '#ff00ff',
  CRAB: '#00ffff',
  OCTOPUS: '#00ff41',
  PLAYER: '#ffffff',
  BULLET_PLAYER: '#ffffff',
  BULLET_ENEMY: '#ffb000',
  UFO: '#ff3333',
  SHIELD: '#00ff41',
  UI_TEXT: '#ffffff',
  UI_DIM: '#555555',
  STAR_DIM: 'rgba(255,255,255,0.35)',
  STAR_BRIGHT: 'rgba(255,255,255,0.75)',
} as const;

export const FONT_FAMILY = "'Press Start 2P', monospace";
