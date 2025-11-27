/**
 * Tank - Base class for all tanks (player and enemies)
 * Handles position, health, rotation, movement, and shooting
 */

import { Vector2D } from '../utils/Vector2D.js';
import { Config } from '../utils/Config.js';

export class Tank {
  constructor(x, y, config) {
    // Position and movement
    this.position = new Vector2D(x, y);
    this.velocity = new Vector2D(0, 0);
    this.rotation = 0; // Radians
    this.speed = config.speed || 100;

    // Dimensions
    this.width = config.width || 40;
    this.height = config.height || 40;

    // Health
    this.health = config.health || 100;
    this.maxHealth = config.health || 100;
    this.isAlive = true;

    // Shooting
    this.fireRate = config.fireRate || 1.0; // Shots per second
    this.lastFireTime = 0;
    this.bulletSpeed = config.bulletSpeed || Config.BULLET.SPEED;
    this.bulletDamage = config.bulletDamage || Config.BULLET.DAMAGE;

    // Type
    this.type = config.type || 'tank';
  }

  /**
   * Update tank state
   * @param {number} deltaTime - Time since last update (ms)
   */
  update(deltaTime) {
    if (!this.isAlive) return;

    // Update position based on velocity
    const dt = deltaTime / 1000; // Convert to seconds
    this.position.x += this.velocity.x * dt;
    this.position.y += this.velocity.y * dt;
  }

  /**
   * Move tank in direction
   * @param {Vector2D} direction - Normalized direction vector
   */
  move(direction) {
    if (!this.isAlive) return;

    // Set velocity based on direction and speed
    this.velocity = direction.clone().normalize().mult(this.speed);
  }

  /**
   * Rotate tank to face target
   * @param {Vector2D} target - Target position
   */
  rotateTo(target) {
    if (!this.isAlive) return;

    const dx = target.x - this.position.x;
    const dy = target.y - this.position.y;
    this.rotation = Math.atan2(dy, dx);
  }

  /**
   * Rotate tank by angle
   * @param {number} angle - Angle in radians
   */
  rotate(angle) {
    if (!this.isAlive) return;
    this.rotation += angle;
  }

  /**
   * Check if tank can shoot (fire rate cooldown)
   * @param {number} currentTime - Current time (ms)
   * @returns {boolean}
   */
  canShoot(currentTime) {
    if (!this.isAlive) return false;

    const timeSinceLastShot = currentTime - this.lastFireTime;
    const cooldown = 1000 / this.fireRate; // Convert fire rate to ms cooldown

    return timeSinceLastShot >= cooldown;
  }

  /**
   * Shoot bullet in direction tank is facing
   * @param {number} currentTime - Current time (ms)
   * @returns {Object|null} - Bullet data or null if can't shoot
   */
  shoot(currentTime) {
    if (!this.canShoot(currentTime)) return null;

    this.lastFireTime = currentTime;

    // Adjust rotation for sprite pointing up (default sprite barrel points up)
    // Sprite rotation=0 is UP, but Math.cos/sin expect rotation=0 to be RIGHT
    // So we subtract PI/2 to convert from sprite rotation to bullet direction
    const bulletAngle = this.rotation - Math.PI / 2;

    // Calculate bullet spawn position (at tank's gun barrel)
    const barrelLength = this.width / 2;
    const bulletX = this.position.x + Math.cos(bulletAngle) * barrelLength;
    const bulletY = this.position.y + Math.sin(bulletAngle) * barrelLength;

    // Calculate bullet velocity
    const bulletVelocity = new Vector2D(
      Math.cos(bulletAngle) * this.bulletSpeed,
      Math.sin(bulletAngle) * this.bulletSpeed
    );

    return {
      position: new Vector2D(bulletX, bulletY),
      velocity: bulletVelocity,
      rotation: this.rotation,
      damage: this.bulletDamage,
      owner: this.type,
    };
  }

  /**
   * Take damage
   * @param {number} damage - Amount of damage
   * @returns {boolean} - True if tank destroyed
   */
  takeDamage(damage) {
    if (!this.isAlive) return false;

    this.health -= damage;

    if (this.health <= 0) {
      this.health = 0;
      this.isAlive = false;
      return true; // Tank destroyed
    }

    return false;
  }

  /**
   * Heal tank
   * @param {number} amount - Amount to heal
   */
  heal(amount) {
    if (!this.isAlive) return;

    this.health = Math.min(this.health + amount, this.maxHealth);
  }

  /**
   * Reset tank to initial state
   */
  reset(x, y) {
    this.position.set(x, y);
    this.velocity.set(0, 0);
    this.rotation = 0;
    this.health = this.maxHealth;
    this.isAlive = true;
    this.lastFireTime = 0;
  }

  /**
   * Stop tank movement
   */
  stop() {
    this.velocity.set(0, 0);
  }

  /**
   * Get tank bounds for collision detection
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
   * Check if point is inside tank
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
}
