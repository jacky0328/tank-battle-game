/**
 * Bullet - Projectile fired by tanks
 * Handles position, velocity, damage, and lifetime
 */

import { Vector2D } from '../utils/Vector2D.js';
import { Config } from '../utils/Config.js';

export class Bullet {
  constructor(position, velocity, rotation, damage, owner) {
    // Position and movement
    this.position = position.clone();
    this.velocity = velocity.clone();
    this.rotation = rotation;

    // Dimensions
    this.width = Config.BULLET.WIDTH;
    this.height = Config.BULLET.HEIGHT;

    // Damage
    this.damage = damage || Config.BULLET.DAMAGE;

    // Owner tracking (player or enemy)
    this.owner = owner || 'player';

    // Lifetime tracking
    this.isActive = true;
    this.createdAt = performance.now();
    this.lifetime = Config.BULLET.LIFETIME; // ms
  }

  /**
   * Update bullet position and check lifetime
   * @param {number} deltaTime - Time since last update (ms)
   * @returns {boolean} - True if bullet is still active
   */
  update(deltaTime) {
    if (!this.isActive) return false;

    // Update position
    const dt = deltaTime / 1000; // Convert to seconds
    this.position.x += this.velocity.x * dt;
    this.position.y += this.velocity.y * dt;

    // Check lifetime
    const age = performance.now() - this.createdAt;
    if (age >= this.lifetime) {
      this.isActive = false;
      return false;
    }

    return true;
  }

  /**
   * Deactivate bullet (on collision or out of bounds)
   */
  deactivate() {
    this.isActive = false;
  }

  /**
   * Reset bullet for object pooling
   */
  reset(position, velocity, rotation, damage, owner) {
    this.position = position.clone();
    this.velocity = velocity.clone();
    this.rotation = rotation;
    this.damage = damage || Config.BULLET.DAMAGE;
    this.owner = owner || 'player';
    this.isActive = true;
    this.createdAt = performance.now();
  }

  /**
   * Get bullet bounds for collision detection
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
   * Check if bullet is out of screen bounds
   * @param {number} width - Screen width
   * @param {number} height - Screen height
   * @returns {boolean}
   */
  isOutOfBounds(width, height) {
    return (
      this.position.x < -this.width ||
      this.position.x > width + this.width ||
      this.position.y < -this.height ||
      this.position.y > height + this.height
    );
  }

  /**
   * Get remaining lifetime percentage
   * @returns {number} - 0 to 1
   */
  getLifetimePercent() {
    const age = performance.now() - this.createdAt;
    return Math.max(0, 1 - age / this.lifetime);
  }
}
