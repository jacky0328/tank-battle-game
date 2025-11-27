/**
 * SpawnSystem - Enemy spawning and wave management
 * Handles enemy creation, spawn timing, and wave progression
 */

import { EnemyTank } from '../components/EnemyTank.js';
import { Config } from '../utils/Config.js';

export class SpawnSystem {
  constructor() {
    // Wave state
    this.currentWave = 1;
    this.enemiesThisWave = Config.WAVE.INITIAL_COUNT;
    this.enemiesSpawned = 0;
    this.enemiesAlive = 0;
    this.maxEnemiesAlive = Config.WAVE.MAX_ALIVE;

    // Spawn timing
    this.spawnInterval = Config.WAVE.SPAWN_INTERVAL; // ms
    this.lastSpawnTime = 0;

    // Spawn locations (top of screen)
    this.spawnPoints = [
      { x: Config.CANVAS_WIDTH * 0.2, y: -20 },
      { x: Config.CANVAS_WIDTH * 0.4, y: -20 },
      { x: Config.CANVAS_WIDTH * 0.6, y: -20 },
      { x: Config.CANVAS_WIDTH * 0.8, y: -20 },
    ];

    // Wave state
    this.waveActive = false;
    this.waveCompleted = false;
  }

  /**
   * Start a new wave
   * @param {number} waveNumber - Wave number to start
   * @param {Object} fortress - Fortress object for enemy targeting
   * @returns {Array} - All enemies for this wave
   */
  startWave(waveNumber, fortress) {
    this.currentWave = waveNumber;
    this.enemiesThisWave = Config.WAVE.INITIAL_COUNT + (waveNumber - 1) * 2;
    this.enemiesSpawned = 0;
    this.enemiesAlive = 0;
    this.waveActive = true;
    this.waveCompleted = false;

    // Spawn all enemies at once at the start of the wave
    const enemies = [];
    for (let i = 0; i < this.enemiesThisWave; i++) {
      const enemy = this.spawnEnemy(fortress);
      if (enemy) {
        enemies.push(enemy);
        this.enemiesSpawned++;
        this.enemiesAlive++;
      }
    }

    return enemies;
  }

  /**
   * Update spawn system
   * @param {number} deltaTime - Time since last update (ms)
   * @param {Array} enemies - Current enemy array
   * @returns {Array} - Empty array (no new spawns after wave starts)
   */
  update(deltaTime, enemies) {
    if (!this.waveActive) return [];

    // Update alive count
    this.enemiesAlive = enemies.filter(e => e.isAlive).length;

    // Check if wave is complete (all enemies destroyed)
    if (this.enemiesAlive === 0) {
      this.waveCompleted = true;
      this.waveActive = false;
    }

    return [];
  }

  /**
   * Spawn a single enemy
   * @param {Object} fortress - Fortress object for targeting
   * @returns {EnemyTank} - New enemy tank
   */
  spawnEnemy(fortress) {
    // Spread enemies across spawn points to avoid overlap
    const spawnIndex = this.enemiesSpawned % this.spawnPoints.length;
    const baseSpawn = this.spawnPoints[spawnIndex];

    // Add some randomness to avoid exact same positions
    const offsetX = (Math.random() - 0.5) * 50;
    const offsetY = Math.random() * 30;

    // Choose enemy type based on wave and randomness
    const enemyType = this.chooseEnemyType();

    // Create enemy
    const enemy = new EnemyTank(
      baseSpawn.x + offsetX,
      baseSpawn.y + offsetY,
      this.currentWave,
      enemyType
    );

    // Set fortress as target
    if (fortress) {
      enemy.setFortressTarget(fortress.position);
    }

    return enemy;
  }

  /**
   * Choose enemy type based on wave and randomness
   * @returns {string} - Enemy type ('scout', 'normal', 'heavy')
   */
  chooseEnemyType() {
    const rand = Math.random();

    // Early waves: mostly normal enemies
    if (this.currentWave <= 2) {
      return rand < 0.7 ? 'normal' : (rand < 0.85 ? 'scout' : 'heavy');
    }
    // Mid waves: balanced mix
    else if (this.currentWave <= 5) {
      return rand < 0.4 ? 'normal' : (rand < 0.7 ? 'scout' : 'heavy');
    }
    // Late waves: more heavy enemies
    else {
      return rand < 0.3 ? 'normal' : (rand < 0.55 ? 'scout' : 'heavy');
    }
  }

  /**
   * Notify that an enemy was destroyed
   */
  onEnemyDestroyed() {
    this.enemiesAlive = Math.max(0, this.enemiesAlive - 1);
  }

  /**
   * Check if wave is completed
   * @returns {boolean}
   */
  isWaveComplete() {
    return this.waveCompleted;
  }

  /**
   * Get next wave number
   * @returns {number}
   */
  getNextWave() {
    return this.currentWave + 1;
  }

  /**
   * Get current wave number
   * @returns {number}
   */
  getCurrentWave() {
    return this.currentWave;
  }

  /**
   * Get wave progress
   * @returns {Object}
   */
  getWaveProgress() {
    return {
      wave: this.currentWave,
      spawned: this.enemiesSpawned,
      total: this.enemiesThisWave,
      alive: this.enemiesAlive,
      completed: this.waveCompleted,
    };
  }

  /**
   * Reset spawn system
   */
  reset() {
    this.currentWave = 1;
    this.enemiesThisWave = Config.WAVE.INITIAL_COUNT;
    this.enemiesSpawned = 0;
    this.enemiesAlive = 0;
    this.waveActive = false;
    this.waveCompleted = false;
    this.lastSpawnTime = 0;
  }
}
