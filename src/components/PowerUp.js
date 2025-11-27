/**
 * PowerUp - Collectible power-ups with various effects
 * Spawned when walls are destroyed
 */

import { Vector2D } from '../utils/Vector2D.js';

export class PowerUp {
  constructor(x, y, type = 'speed') {
    // Position
    this.position = new Vector2D(x, y);

    // Type determines the effect
    this.type = type;

    // Dimensions
    this.width = 30;
    this.height = 30;

    // State
    this.isActive = true;
    this.lifetime = 10000; // 10 seconds before disappearing
    this.spawnTime = performance.now();

    // Visual
    this.pulsePhase = 0;
  }

  /**
   * Update power-up
   * @param {number} deltaTime - Time since last update (ms)
   */
  update(deltaTime) {
    if (!this.isActive) return;

    // Update pulse animation
    this.pulsePhase += deltaTime * 0.005;

    // Check lifetime
    const elapsed = performance.now() - this.spawnTime;
    if (elapsed >= this.lifetime) {
      this.isActive = false;
    }
  }

  /**
   * Deactivate power-up
   */
  deactivate() {
    this.isActive = false;
  }

  /**
   * Get power-up bounds for collision detection
   */
  getBounds() {
    return {
      left: this.position.x - this.width / 2,
      right: this.position.x + this.width / 2,
      top: this.position.y - this.height / 2,
      bottom: this.position.y + this.height / 2,
    };
  }

  /**
   * Get power-up info
   * @returns {Object}
   */
  getInfo() {
    return PowerUp.getTypeInfo(this.type);
  }

  /**
   * Get power-up type information
   * @param {string} type
   * @returns {Object}
   */
  static getTypeInfo(type) {
    const types = {
      // Increase bullet speed
      bulletSpeed: {
        name: '快速子彈',
        color: '#FFD700',
        duration: 8000, // 8 seconds
        effect: { bulletSpeed: 1.5 },
      },
      // Increase tank speed
      speed: {
        name: '加速',
        color: '#00FF00',
        duration: 10000, // 10 seconds
        effect: { speed: 1.3 },
      },
      // Freeze all enemies
      freeze: {
        name: '冰凍',
        color: '#00BFFF',
        duration: 5000, // 5 seconds
        effect: { freezeEnemies: true },
      },
      // Increase fire rate
      rapidFire: {
        name: '連發',
        color: '#FF4500',
        duration: 8000, // 8 seconds
        effect: { fireRate: 2.0 },
      },
      // Shield (temporary invincibility)
      shield: {
        name: '護盾',
        color: '#9370DB',
        duration: 6000, // 6 seconds
        effect: { shield: true },
      },
      // Heal
      health: {
        name: '生命',
        color: '#FF1493',
        duration: 0, // Instant effect
        effect: { heal: 50 },
      },
    };

    return types[type] || types.speed;
  }

  /**
   * Create random power-up
   * @param {number} x
   * @param {number} y
   * @returns {PowerUp}
   */
  static createRandom(x, y) {
    const types = ['bulletSpeed', 'speed', 'freeze', 'rapidFire', 'shield', 'health'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    return new PowerUp(x, y, randomType);
  }
}
