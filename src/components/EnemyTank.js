/**
 * EnemyTank - AI-controlled enemy tank
 * Extends Tank with simple AI (move toward fortress, shoot at player when in range)
 */

import { Tank } from './Tank.js?v=3.1';
import { Vector2D } from '../utils/Vector2D.js';
import { Config } from '../utils/Config.js';

export class EnemyTank extends Tank {
  constructor(x, y, wave = 1, enemyType = 'normal') {
    // Get stats based on enemy type
    const typeStats = EnemyTank.getTypeStats(enemyType);

    // Scale difficulty based on wave
    const difficultyMultiplier = 1 + (wave - 1) * 0.1;

    super(x, y, {
      speed: typeStats.speed * difficultyMultiplier,
      health: typeStats.health * difficultyMultiplier,
      width: Config.ENEMY.WIDTH,
      height: Config.ENEMY.HEIGHT,
      fireRate: typeStats.fireRate * difficultyMultiplier,
      bulletSpeed: Config.BULLET.SPEED,
      bulletDamage: Config.BULLET.DAMAGE,
      type: 'enemy',
    });

    // Store enemy type
    this.enemyType = enemyType;

    // AI properties
    this.target = null; // Current target (fortress or player)
    this.defaultTarget = null; // Fortress position
    this.detectionRange = Config.ENEMY.DETECTION_RANGE;
    this.shootingRange = 300; // px
    this.wave = wave;

    // Behavior state
    this.state = 'moving'; // moving, attacking, idle
    this.thinkInterval = 500; // ms between AI decisions
    this.lastThinkTime = 0;

    // Pathfinding
    this.path = []; // Current path waypoints
    this.currentWaypoint = 0;
    this.waypointReachedDistance = 20; // px

    // Line of sight
    this.hasLineOfSight = false;

    // Score value based on type
    this.scoreValue = typeStats.scoreValue;

    // 4-direction movement
    this.lastDirection = 'down'; // up, down, left, right
  }

  /**
   * Update enemy AI
   * @param {number} deltaTime - Time since last update (ms)
   * @param {Object} gameState - Current game state
   */
  update(deltaTime, gameState) {
    if (!this.isAlive) return;

    const currentTime = performance.now();

    // AI thinking (don't recalculate every frame)
    if (currentTime - this.lastThinkTime >= this.thinkInterval) {
      this.think(gameState);
      this.lastThinkTime = currentTime;
    }

    // Execute current behavior
    this.executeBehavior(deltaTime);

    // Call parent update
    super.update(deltaTime);
  }

  /**
   * AI decision making
   */
  think(gameState) {
    // Set default target to fortress
    if (!this.defaultTarget && gameState.fortress) {
      this.defaultTarget = gameState.fortress.position;
    }

    // Check if player is in detection range
    const player = gameState.player;
    if (player && player.isAlive) {
      const distToPlayer = this.position.dist(player.position);

      if (distToPlayer <= this.detectionRange) {
        // Target player
        this.target = player.position;
        this.state = 'attacking';
      } else {
        // Target fortress
        this.target = this.defaultTarget;
        this.state = 'moving';
      }
    } else {
      // No player, target fortress
      this.target = this.defaultTarget;
      this.state = 'moving';
    }
  }

  /**
   * Execute current AI behavior - with 4-direction movement
   */
  executeBehavior(deltaTime) {
    if (!this.target) return;

    // Move along path if available
    if (this.path && this.path.length > 0) {
      this.followPath();
    } else {
      // Fallback to direct movement
      this.moveTowardTarget();
    }

    // Shoot if in range and line of sight
    if (this.state === 'attacking') {
      const distToTarget = this.position.dist(this.target);
      if (distToTarget <= this.shootingRange && this.hasLineOfSight) {
        // Will be handled by game logic calling shoot()
      }
    }
  }

  /**
   * Follow pathfinding waypoints - 4 directions only
   */
  followPath() {
    if (!this.path || this.path.length === 0) return;

    // Get current waypoint
    const waypoint = this.path[this.currentWaypoint];
    if (!waypoint) return;

    // Check if reached waypoint
    const dist = this.position.dist(waypoint);
    if (dist < this.waypointReachedDistance) {
      this.currentWaypoint++;
      if (this.currentWaypoint >= this.path.length) {
        // Reached end of path
        this.currentWaypoint = 0;
        this.path = [];
        return;
      }
    }

    // Move toward waypoint in 4 directions
    const direction = Vector2D.sub(waypoint, this.position);
    if (direction.mag() > 0) {
      this.setVelocityIn4Directions(direction);
    }
  }

  /**
   * Move toward current target - 4 directions only
   */
  moveTowardTarget() {
    if (!this.target) return;

    // Calculate direction to target
    const direction = Vector2D.sub(this.target, this.position);

    // Stop if very close to target
    if (direction.mag() < 10) {
      this.stop();
      return;
    }

    // Set velocity in 4 directions
    this.setVelocityIn4Directions(direction);
  }

  /**
   * Set velocity to one of 4 cardinal directions based on input direction
   * @param {Vector2D} direction - Desired movement direction
   */
  setVelocityIn4Directions(direction) {
    // Determine which cardinal direction is closest
    const absX = Math.abs(direction.x);
    const absY = Math.abs(direction.y);

    if (absX > absY) {
      // Move horizontally
      if (direction.x > 0) {
        this.velocity.set(this.speed, 0);
        this.rotation = Math.PI / 2; // Barrel points right
        this.lastDirection = 'right';
      } else {
        this.velocity.set(-this.speed, 0);
        this.rotation = -Math.PI / 2; // Barrel points left
        this.lastDirection = 'left';
      }
    } else {
      // Move vertically
      if (direction.y > 0) {
        this.velocity.set(0, this.speed);
        this.rotation = Math.PI; // Barrel points down
        this.lastDirection = 'down';
      } else {
        this.velocity.set(0, -this.speed);
        this.rotation = 0; // Barrel points up
        this.lastDirection = 'up';
      }
    }
  }

  /**
   * Check if enemy should shoot
   * @param {number} currentTime - Current time (ms)
   * @returns {boolean}
   */
  shouldShoot(currentTime) {
    if (!this.target || this.state !== 'attacking') return false;

    const distToTarget = this.position.dist(this.target);
    return (
      distToTarget <= this.shootingRange &&
      this.hasLineOfSight &&
      this.canShoot(currentTime)
    );
  }

  /**
   * Set line of sight status
   * @param {boolean} hasLOS
   */
  setLineOfSight(hasLOS) {
    this.hasLineOfSight = hasLOS;
  }

  /**
   * Reset pathfinding state
   */
  resetPath() {
    this.path = [];
    this.currentWaypoint = 0;
  }

  /**
   * Attempt to shoot at target
   * @param {number} currentTime - Current time (ms)
   * @returns {Object|null} - Bullet data or null
   */
  tryShoot(currentTime) {
    if (!this.shouldShoot(currentTime)) return null;

    return this.shoot(currentTime);
  }

  /**
   * Get score value for destroying this enemy
   */
  getScoreValue() {
    return this.scoreValue * this.wave;
  }

  /**
   * Set fortress as default target
   * @param {Vector2D} fortressPosition
   */
  setFortressTarget(fortressPosition) {
    this.defaultTarget = fortressPosition;
    if (!this.target) {
      this.target = fortressPosition;
    }
  }

  /**
   * Get enemy state for debugging
   */
  getState() {
    return {
      state: this.state,
      target: this.target,
      health: this.health,
      wave: this.wave,
      type: this.enemyType,
    };
  }

  /**
   * Get stats for different enemy types
   * @param {string} type - Enemy type (scout, normal, heavy)
   * @returns {Object} - Stats object
   */
  static getTypeStats(type) {
    const types = {
      // Fast, low health, high fire rate
      scout: {
        speed: Config.ENEMY.SPEED * 1.5,
        health: Config.ENEMY.HEALTH * 0.6,
        fireRate: Config.ENEMY.FIRE_RATE * 1.3,
        scoreValue: 80,
        color: '#ff6b6b', // Red
      },
      // Balanced stats
      normal: {
        speed: Config.ENEMY.SPEED,
        health: Config.ENEMY.HEALTH,
        fireRate: Config.ENEMY.FIRE_RATE,
        scoreValue: 100,
        color: '#f44336', // Dark red
      },
      // Slow, high health, low fire rate
      heavy: {
        speed: Config.ENEMY.SPEED * 0.7,
        health: Config.ENEMY.HEALTH * 1.8,
        fireRate: Config.ENEMY.FIRE_RATE * 0.7,
        scoreValue: 150,
        color: '#8b0000', // Dark brown-red
      },
    };

    return types[type] || types.normal;
  }

  /**
   * Get color based on enemy type
   */
  getColor() {
    const typeStats = EnemyTank.getTypeStats(this.enemyType);
    return typeStats.color;
  }
}
