/**
 * PlayerTank - Player-controlled tank
 * Extends Tank with input handling, lives, and score
 */

import { Tank } from './Tank.js?v=3.1';
import { Vector2D } from '../utils/Vector2D.js';
import { Config } from '../utils/Config.js';

export class PlayerTank extends Tank {
  constructor(x, y) {
    super(x, y, {
      speed: Config.PLAYER.SPEED,
      health: Config.PLAYER.HEALTH,
      width: Config.PLAYER.WIDTH,
      height: Config.PLAYER.HEIGHT,
      fireRate: Config.PLAYER.FIRE_RATE,
      bulletSpeed: Config.BULLET.SPEED,
      bulletDamage: Config.BULLET.DAMAGE,
      type: 'player',
    });

    // Player-specific properties
    this.lives = Config.PLAYER.LIVES;
    this.score = 0;

    // Input state (updated from InputSystem)
    this.input = {
      up: false,
      down: false,
      left: false,
      right: false,
      shoot: false,
      mouseX: 0,
      mouseY: 0,
    };

    // Movement smoothing
    this.acceleration = 1000; // px/s²
    this.friction = 0.85;

    // 4-direction shooting
    this.lastDirection = 'up'; // up, down, left, right
    this.rotation = 0; // Start facing up (barrel at top of sprite)
  }

  /**
   * Update player tank with input
   * @param {number} deltaTime - Time since last update (ms)
   * @param {Object} inputState - Input state from InputSystem
   */
  update(deltaTime, inputState) {
    if (!this.isAlive) return;

    // Update input state
    this.input = inputState;

    // Handle movement and direction
    this.handleMovement(deltaTime);

    // Call parent update
    super.update(deltaTime);
  }

  /**
   * Handle player movement with WASD/arrows - 4 directions only
   */
  handleMovement(deltaTime) {
    const dt = deltaTime / 1000;
    let isMoving = false;

    // Priority-based 4-direction movement (no diagonals)
    if (this.input.keys.up) {
      this.velocity.set(0, -this.speed);
      this.lastDirection = 'up';
      this.rotation = 0; // Barrel points up
      isMoving = true;
    } else if (this.input.keys.down) {
      this.velocity.set(0, this.speed);
      this.lastDirection = 'down';
      this.rotation = Math.PI; // Barrel points down
      isMoving = true;
    } else if (this.input.keys.left) {
      this.velocity.set(-this.speed, 0);
      this.lastDirection = 'left';
      this.rotation = -Math.PI / 2; // Barrel points left
      isMoving = true;
    } else if (this.input.keys.right) {
      this.velocity.set(this.speed, 0);
      this.lastDirection = 'right';
      this.rotation = Math.PI / 2; // Barrel points right
      isMoving = true;
    }

    if (!isMoving) {
      // Apply friction when no input
      this.velocity.mult(this.friction);

      // Stop if velocity is very small
      if (this.velocity.mag() < 1) {
        this.velocity.set(0, 0);
      }

      // Keep rotation based on last direction
      switch (this.lastDirection) {
        case 'up':
          this.rotation = 0;
          break;
        case 'down':
          this.rotation = Math.PI;
          break;
        case 'left':
          this.rotation = -Math.PI / 2;
          break;
        case 'right':
          this.rotation = Math.PI / 2;
          break;
      }
    }
  }


  /**
   * Attempt to shoot (called when shoot input is pressed)
   * @param {number} currentTime - Current time (ms)
   * @returns {Object|null} - Bullet data or null
   */
  tryShoot(currentTime) {
    if (!this.input.keys.shoot) return null;

    return this.shoot(currentTime);
  }

  /**
   * Add score points
   * @param {number} points - Points to add
   */
  addScore(points) {
    this.score += points;
  }

  /**
   * Lose a life
   * @returns {boolean} - True if no lives remaining
   */
  loseLife() {
    this.lives--;
    return this.lives <= 0;
  }

  /**
   * Gain a life
   */
  gainLife() {
    this.lives++;
  }

  /**
   * Respawn player at position
   * @param {number} x
   * @param {number} y
   */
  respawn(x, y) {
    this.reset(x, y);
    this.lives = Math.max(0, this.lives); // Don't restore lives on respawn
  }

  /**
   * Reset player to initial state
   */
  resetPlayer() {
    const startX = Config.CANVAS_WIDTH / 2;
    const startY = Config.CANVAS_HEIGHT - 100;
    this.reset(startX, startY);
    this.lives = Config.PLAYER.LIVES;
    this.score = 0;
    this.rotation = 0; // Point up (barrel at top of sprite)
    this.lastDirection = 'up';
  }

  /**
   * Get player stats
   */
  getStats() {
    return {
      health: this.health,
      maxHealth: this.maxHealth,
      lives: this.lives,
      score: this.score,
      isAlive: this.isAlive,
    };
  }
}
