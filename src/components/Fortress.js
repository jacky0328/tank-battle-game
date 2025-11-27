/**
 * Fortress - Central structure to defend
 * Handles health and damage tracking
 */

import { Vector2D } from '../utils/Vector2D.js';
import { Config } from '../utils/Config.js';

export class Fortress {
  constructor(x, y) {
    // Position
    this.position = new Vector2D(x, y);

    // Dimensions
    this.width = Config.FORTRESS.WIDTH;
    this.height = Config.FORTRESS.HEIGHT;

    // Health
    this.health = Config.FORTRESS.HEALTH;
    this.maxHealth = Config.FORTRESS.HEALTH;
    this.isAlive = true;

    // Type
    this.type = 'fortress';

    // Visual state
    this.damageFlashTime = 0; // For visual feedback when hit
  }

  /**
   * Update fortress state
   * @param {number} deltaTime - Time since last update (ms)
   */
  update(deltaTime) {
    // Update damage flash timer
    if (this.damageFlashTime > 0) {
      this.damageFlashTime -= deltaTime;
    }
  }

  /**
   * Take damage
   * @param {number} damage - Amount of damage
   * @returns {boolean} - True if fortress destroyed
   */
  takeDamage(damage) {
    if (!this.isAlive) return false;

    this.health -= damage;
    this.damageFlashTime = 100; // Flash for 100ms

    if (this.health <= 0) {
      this.health = 0;
      this.isAlive = false;
      return true; // Fortress destroyed
    }

    return false;
  }

  /**
   * Repair fortress
   * @param {number} amount - Amount to repair
   */
  repair(amount) {
    if (!this.isAlive) return;

    this.health = Math.min(this.health + amount, this.maxHealth);
  }

  /**
   * Heal fortress (alias for repair)
   * @param {number} amount - Amount to heal
   */
  heal(amount) {
    this.repair(amount);
  }

  /**
   * Reset fortress to initial state
   */
  reset() {
    this.health = this.maxHealth;
    this.isAlive = true;
    this.damageFlashTime = 0;
  }

  /**
   * Get fortress bounds for collision detection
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
   * Check if point is inside fortress
   * @param {Vector2D} point
   * @returns {boolean}
   */
  containsPoint(point) {
    const bounds = this.getBounds();
    return (
      point.x >= bounds.left &&
      point.x <= bounds.right &&
      point.y >= bounds.top &&
      point.y <= bounds.bottom
    );
  }

  /**
   * Get health percentage
   * @returns {number} - 0 to 1
   */
  getHealthPercent() {
    return this.health / this.maxHealth;
  }

  /**
   * Check if fortress is taking damage (for visual feedback)
   * @returns {boolean}
   */
  isDamageFlashing() {
    return this.damageFlashTime > 0;
  }
}
