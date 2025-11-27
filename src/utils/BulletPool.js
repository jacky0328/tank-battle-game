/**
 * BulletPool - Object pool for bullets to reduce GC pressure
 * Reuses inactive bullets instead of creating new ones
 */

import { Bullet } from '../components/Bullet.js';

export class BulletPool {
  constructor(initialSize = 50) {
    this.pool = [];
    this.active = [];

    // Pre-allocate bullets
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(new Bullet(
        { x: 0, y: 0, clone: () => ({ x: 0, y: 0 }) },
        { x: 0, y: 0, clone: () => ({ x: 0, y: 0 }) },
        0,
        0,
        'player'
      ));
    }
  }

  /**
   * Get bullet from pool or create new one
   * @param {Vector2D} position
   * @param {Vector2D} velocity
   * @param {number} rotation
   * @param {number} damage
   * @param {string} owner
   * @returns {Bullet}
   */
  acquire(position, velocity, rotation, damage, owner) {
    let bullet;

    if (this.pool.length > 0) {
      // Reuse from pool
      bullet = this.pool.pop();
      bullet.reset(position, velocity, rotation, damage, owner);
    } else {
      // Create new bullet if pool is empty
      bullet = new Bullet(position, velocity, rotation, damage, owner);
    }

    this.active.push(bullet);
    return bullet;
  }

  /**
   * Return bullet to pool
   * @param {Bullet} bullet
   */
  release(bullet) {
    const index = this.active.indexOf(bullet);
    if (index !== -1) {
      this.active.splice(index, 1);
      bullet.deactivate();
      this.pool.push(bullet);
    }
  }

  /**
   * Update all active bullets
   * @param {number} deltaTime
   * @param {number} canvasWidth
   * @param {number} canvasHeight
   */
  updateAll(deltaTime, canvasWidth, canvasHeight) {
    for (let i = this.active.length - 1; i >= 0; i--) {
      const bullet = this.active[i];
      const stillActive = bullet.update(deltaTime);

      // Check if out of bounds
      if (stillActive && bullet.isOutOfBounds(canvasWidth, canvasHeight)) {
        bullet.deactivate();
      }

      // Return to pool if inactive
      if (!bullet.isActive) {
        this.active.splice(i, 1);
        this.pool.push(bullet);
      }
    }
  }

  /**
   * Get all active bullets
   * @returns {Array<Bullet>}
   */
  getActive() {
    return this.active;
  }

  /**
   * Release all active bullets
   */
  releaseAll() {
    this.active.forEach((bullet) => {
      bullet.deactivate();
      this.pool.push(bullet);
    });
    this.active = [];
  }

  /**
   * Get pool statistics
   */
  getStats() {
    return {
      pooled: this.pool.length,
      active: this.active.length,
      total: this.pool.length + this.active.length,
    };
  }
}
