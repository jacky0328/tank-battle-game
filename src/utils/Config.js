/**
 * Game Configuration Constants
 * All game balance and technical parameters centralized here
 */

console.log('[Config.js] Loading configuration... Version 2.0');

export const Config = {
  // Canvas dimensions
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 600,

  // Performance
  FPS_TARGET: 60,
  FRAME_TIME: 1000 / 60, // 16.67ms per frame

  // Player Tank
  PLAYER: {
    WIDTH: 40,
    HEIGHT: 40,
    SPEED: 150, // pixels/second
    FIRE_RATE: 2.0, // shots/second
    FIRE_COOLDOWN: 500, // milliseconds (1000 / FIRE_RATE)
    HEALTH: 100,
    MAX_HEALTH: 100,
    LIVES: 3,
    START_X: 400, // Center horizontally
    START_Y: 520, // Near bottom
    COLOR: '#4CAF50', // Green for player
  },

  // Enemy Tank
  ENEMY: {
    WIDTH: 40,
    HEIGHT: 40,
    SPEED: 80, // pixels/second (slower than player)
    FIRE_RATE: 0.5, // shots/second (slower than player)
    FIRE_COOLDOWN: 2000, // milliseconds
    HEALTH: 50,
    MAX_HEALTH: 50, // Less health than player
    POINT_VALUE: 100, // Score awarded when destroyed
    DETECTION_RANGE: 200, // pixels - range to detect player
    SPAWN_Y: 40, // Near top of screen
    COLOR: '#f44336', // Red for enemies
  },

  // Bullet
  BULLET: {
    WIDTH: 8,
    HEIGHT: 8,
    SPEED: 300, // pixels/second
    DAMAGE: 25, // Damage dealt on hit
    LIFETIME: 3000, // milliseconds before auto-destroy
    COLOR_PLAYER: '#FFD700', // Gold for player bullets
    COLOR_ENEMY: '#FF4500', // Orange-red for enemy bullets
  },

  // Fortress
  FORTRESS: {
    WIDTH: 60,
    HEIGHT: 60,
    HEALTH: 500,
    MAX_HEALTH: 500,
    X: 370, // Center horizontally (400 - 30)
    Y: 530, // Bottom of screen
    COLOR: '#2196F3', // Blue
  },

  // Obstacles
  OBSTACLE: {
    WALL: {
      WIDTH: 40,
      HEIGHT: 40,
      COLOR: '#8B4513', // Brown
      BLOCKS_TANKS: true,
      BLOCKS_BULLETS: true,
    },
    RIVER: {
      WIDTH: 60,
      HEIGHT: 60,
      COLOR: '#1E90FF', // Dodger blue
      BLOCKS_TANKS: true,
      BLOCKS_BULLETS: false,
    },
  },

  // Wave System
  WAVE: {
    INITIAL_COUNT: 3, // Enemies in first wave
    SPAWN_INTERVAL: 2000, // milliseconds between spawns
    MAX_ALIVE: 10, // Cap to prevent performance issues
    DIFFICULTY_INCREMENT: 0.1, // Multiplier increase per wave
    // Wave formula: enemyCount = INITIAL_COUNT + (wave - 1) * 2
    // Difficulty: 1.0 + (wave - 1) * DIFFICULTY_INCREMENT
  },

  // Game States
  STATE: {
    LOADING: 'loading',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAME_OVER: 'gameover',
  },

  // Input Keys
  KEYS: {
    // Movement
    UP: ['KeyW', 'ArrowUp'],
    DOWN: ['KeyS', 'ArrowDown'],
    LEFT: ['KeyA', 'ArrowLeft'],
    RIGHT: ['KeyD', 'ArrowRight'],
    // Actions
    SHOOT: ['Space'],
    PAUSE: ['Escape'],
  },

  // Audio
  AUDIO: {
    MAX_VOLUME: 1.0,
    DEFAULT_VOLUME: 0.7,
    MASTER_VOLUME: 0.8,
  },

  // Collision Detection
  COLLISION: {
    // AABB collision with small tolerance
    TOLERANCE: 0.1,
  },

  // Visual Effects
  EFFECTS: {
    EXPLOSION_DURATION: 500, // milliseconds
    EXPLOSION_MAX_RADIUS: 30,
    MUZZLE_FLASH_DURATION: 100, // milliseconds
    MUZZLE_FLASH_LENGTH: 15,
  },

  // Performance Budgets (for monitoring)
  PERFORMANCE: {
    MAX_FRAME_TIME: 20, // milliseconds (warn if exceeded)
    TARGET_FRAME_TIME: 16.67, // 60fps target
    RENDER_BUDGET: 10, // milliseconds for rendering
    MEMORY_WARNING_MB: 50,
  },

  // Colors
  COLORS: {
    BACKGROUND: '#1a1a1a',
    PLAYER: '#4CAF50',
    ENEMY: '#f44336',
    FORTRESS: '#2196F3',
    WALL: '#8B4513',
    RIVER: '#1E90FF',
    PLAYER_BULLET: '#FFD700',
    ENEMY_BULLET: '#FF4500',
  },

  // Debug
  DEBUG: {
    SHOW_FPS: false, // Toggle FPS counter
    SHOW_COLLISIONS: false, // Toggle collision boxes
    LOG_COLLISIONS: false,
    GOD_MODE: false, // Player invincible
    ENABLED: false,
  },
};

// Freeze config to prevent accidental modifications
Object.freeze(Config);
Object.freeze(Config.PLAYER);
Object.freeze(Config.ENEMY);
Object.freeze(Config.BULLET);
Object.freeze(Config.FORTRESS);
Object.freeze(Config.OBSTACLE);
Object.freeze(Config.WAVE);
Object.freeze(Config.STATE);
Object.freeze(Config.KEYS);
Object.freeze(Config.AUDIO);
Object.freeze(Config.COLLISION);
Object.freeze(Config.EFFECTS);
Object.freeze(Config.PERFORMANCE);
Object.freeze(Config.COLORS);
Object.freeze(Config.DEBUG);

console.log('[Config.js] Configuration loaded successfully!');
console.log('[Config.js] Config.COLORS =', Config.COLORS);
