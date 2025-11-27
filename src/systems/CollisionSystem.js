/**
 * CollisionSystem - AABB collision detection and resolution
 * Handles collision detection between all game entities
 */

import { Config } from '../utils/Config.js';

export class CollisionSystem {
  constructor() {
    // Spatial partitioning grid for optimization
    this.gridSize = 100;
    this.grid = new Map();

    // Collision statistics
    this.checksThisFrame = 0;
    this.collisionsThisFrame = 0;
  }

  /**
   * Check all collisions for current frame
   * @param {Object} gameState - Current game state with all entities
   * @returns {Array} - Array of collision objects
   */
  checkCollisions(gameState) {
    this.checksThisFrame = 0;
    this.collisionsThisFrame = 0;
    const collisions = [];

    // Rebuild spatial grid
    this.rebuildGrid(gameState);

    // Check bullet collisions
    collisions.push(...this.checkBulletCollisions(gameState));

    // Check entity boundary collisions
    collisions.push(...this.checkBoundaryCollisions(gameState));

    // Check enemy-fortress collisions
    collisions.push(...this.checkEnemyFortressCollisions(gameState));

    // Check player-obstacle collisions
    collisions.push(...this.checkObstacleCollisions(gameState));

    // Check tank-to-tank collisions
    collisions.push(...this.checkTankCollisions(gameState));

    // Check power-up collisions
    collisions.push(...this.checkPowerUpCollisions(gameState));

    this.collisionsThisFrame = collisions.length;
    return collisions;
  }

  /**
   * Check AABB collision between two entities
   * @param {Object} a - First entity
   * @param {Object} b - Second entity
   * @returns {boolean} - True if collision detected
   */
  checkAABB(a, b) {
    this.checksThisFrame++;

    const aLeft = a.position.x - a.width / 2;
    const aRight = a.position.x + a.width / 2;
    const aTop = a.position.y - a.height / 2;
    const aBottom = a.position.y + a.height / 2;

    const bLeft = b.position.x - b.width / 2;
    const bRight = b.position.x + b.width / 2;
    const bTop = b.position.y - b.height / 2;
    const bBottom = b.position.y + b.height / 2;

    return !(
      aRight < bLeft ||
      aLeft > bRight ||
      aBottom < bTop ||
      aTop > bBottom
    );
  }

  /**
   * Check collision between point and entity
   * @param {Vector2D} point
   * @param {Object} entity
   * @returns {boolean}
   */
  checkPointAABB(point, entity) {
    this.checksThisFrame++;

    return (
      point.x >= entity.position.x - entity.width / 2 &&
      point.x <= entity.position.x + entity.width / 2 &&
      point.y >= entity.position.y - entity.height / 2 &&
      point.y <= entity.position.y + entity.height / 2
    );
  }

  /**
   * Check bullet collisions with all entities
   */
  checkBulletCollisions(gameState) {
    const collisions = [];
    const bullets = gameState.bullets || [];

    bullets.forEach((bullet) => {
      if (!bullet.isActive) return;

      // Player bullets hit enemies
      if (bullet.owner === 'player') {
        (gameState.enemies || []).forEach((enemy) => {
          if (enemy.isAlive && this.checkAABB(bullet, enemy)) {
            collisions.push({
              type: 'bullet-enemy',
              bullet,
              enemy,
            });
          }
        });

        // Player bullets hit obstacles (walls and jungle block bullets)
        (gameState.obstacles || []).forEach((obstacle) => {
          if (obstacle.shouldBlockBullets() && this.checkAABB(bullet, obstacle)) {
            collisions.push({
              type: 'bullet-obstacle',
              bullet,
              obstacle,
            });
          }
        });
      }

      // Enemy bullets hit player
      if (bullet.owner === 'enemy') {
        if (gameState.player?.isAlive && this.checkAABB(bullet, gameState.player)) {
          collisions.push({
            type: 'bullet-player',
            bullet,
            player: gameState.player,
          });
        }

        // Enemy bullets hit fortress
        if (gameState.fortress?.isAlive && this.checkAABB(bullet, gameState.fortress)) {
          collisions.push({
            type: 'bullet-fortress',
            bullet,
            fortress: gameState.fortress,
          });
        }

        // Enemy bullets hit obstacles (walls and jungle block bullets)
        (gameState.obstacles || []).forEach((obstacle) => {
          if (obstacle.shouldBlockBullets() && this.checkAABB(bullet, obstacle)) {
            collisions.push({
              type: 'bullet-obstacle',
              bullet,
              obstacle,
            });
          }
        });
      }
    });

    return collisions;
  }

  /**
   * Check boundary collisions (entities leaving play area)
   */
  checkBoundaryCollisions(gameState) {
    const collisions = [];
    const bounds = {
      left: 0,
      right: Config.CANVAS_WIDTH,
      top: 0,
      bottom: Config.CANVAS_HEIGHT,
    };

    // Check player boundary
    if (gameState.player?.isAlive) {
      const p = gameState.player;
      const collision = this.checkEntityBoundary(p, bounds);
      if (collision) {
        collisions.push({
          type: 'player-boundary',
          player: p,
          side: collision,
        });
      }
    }

    // Check enemy boundaries
    (gameState.enemies || []).forEach((enemy) => {
      if (enemy.isAlive) {
        const collision = this.checkEntityBoundary(enemy, bounds);
        if (collision) {
          collisions.push({
            type: 'enemy-boundary',
            enemy,
            side: collision,
          });
        }
      }
    });

    // Check bullet boundaries
    (gameState.bullets || []).forEach((bullet) => {
      if (bullet.isActive) {
        const collision = this.checkEntityBoundary(bullet, bounds);
        if (collision) {
          collisions.push({
            type: 'bullet-boundary',
            bullet,
            side: collision,
          });
        }
      }
    });

    return collisions;
  }

  /**
   * Check if entity is outside boundaries
   */
  checkEntityBoundary(entity, bounds) {
    const left = entity.position.x - entity.width / 2;
    const right = entity.position.x + entity.width / 2;
    const top = entity.position.y - entity.height / 2;
    const bottom = entity.position.y + entity.height / 2;

    if (left < bounds.left) return 'left';
    if (right > bounds.right) return 'right';
    if (top < bounds.top) return 'top';
    if (bottom > bounds.bottom) return 'bottom';

    return null;
  }

  /**
   * Check enemy collisions with fortress
   */
  checkEnemyFortressCollisions(gameState) {
    const collisions = [];
    const fortress = gameState.fortress;

    if (!fortress || !fortress.isAlive) return collisions;

    (gameState.enemies || []).forEach((enemy) => {
      if (enemy.isAlive && this.checkAABB(enemy, fortress)) {
        collisions.push({
          type: 'enemy-fortress',
          enemy,
          fortress,
        });
      }
    });

    return collisions;
  }

  /**
   * Check player/enemy collisions with obstacles
   */
  checkObstacleCollisions(gameState) {
    const collisions = [];
    const obstacles = gameState.obstacles || [];

    // Check player-obstacle collisions
    if (gameState.player?.isAlive) {
      obstacles.forEach((obstacle) => {
        if (this.checkAABB(gameState.player, obstacle)) {
          collisions.push({
            type: 'player-obstacle',
            player: gameState.player,
            obstacle,
          });
        }
      });
    }

    // Check enemy-obstacle collisions
    (gameState.enemies || []).forEach((enemy) => {
      if (enemy.isAlive) {
        obstacles.forEach((obstacle) => {
          if (this.checkAABB(enemy, obstacle)) {
            collisions.push({
              type: 'enemy-obstacle',
              enemy,
              obstacle,
            });
          }
        });
      }
    });

    return collisions;
  }

  /**
   * Check tank-to-tank collisions (player vs enemies, enemy vs enemy)
   */
  checkTankCollisions(gameState) {
    const collisions = [];
    const player = gameState.player;
    const enemies = gameState.enemies || [];

    // Check player vs each enemy
    if (player?.isAlive) {
      enemies.forEach((enemy) => {
        if (enemy.isAlive && this.checkAABB(player, enemy)) {
          collisions.push({
            type: 'tank-tank',
            tank1: player,
            tank2: enemy,
          });
        }
      });
    }

    // Check enemy vs enemy collisions
    for (let i = 0; i < enemies.length; i++) {
      for (let j = i + 1; j < enemies.length; j++) {
        if (enemies[i].isAlive && enemies[j].isAlive && this.checkAABB(enemies[i], enemies[j])) {
          collisions.push({
            type: 'tank-tank',
            tank1: enemies[i],
            tank2: enemies[j],
          });
        }
      }
    }

    return collisions;
  }

  /**
   * Check power-up collisions with player
   */
  checkPowerUpCollisions(gameState) {
    const collisions = [];
    const powerUps = gameState.powerUps || [];
    const player = gameState.player;

    if (!player || !player.isAlive) return collisions;

    powerUps.forEach((powerUp) => {
      if (powerUp.isActive && this.checkAABB(player, powerUp)) {
        collisions.push({
          type: 'player-powerup',
          player,
          powerUp,
        });
      }
    });

    return collisions;
  }

  /**
   * Resolve collision by pushing entity out of obstacle
   * @param {Object} entity - Entity to move
   * @param {Object} obstacle - Obstacle to move away from
   */
  resolveCollision(entity, obstacle) {
    // Calculate overlap on each axis
    const dx = entity.position.x - obstacle.position.x;
    const dy = entity.position.y - obstacle.position.y;

    const overlapX = (entity.width + obstacle.width) / 2 - Math.abs(dx);
    const overlapY = (entity.height + obstacle.height) / 2 - Math.abs(dy);

    // Push entity out on axis with smallest overlap
    if (overlapX < overlapY) {
      entity.position.x += dx > 0 ? overlapX : -overlapX;
    } else {
      entity.position.y += dy > 0 ? overlapY : -overlapY;
    }
  }

  /**
   * Clamp entity position to boundaries
   */
  clampToBoundary(entity, bounds) {
    const halfWidth = entity.width / 2;
    const halfHeight = entity.height / 2;

    if (entity.position.x - halfWidth < bounds.left) {
      entity.position.x = bounds.left + halfWidth;
    }
    if (entity.position.x + halfWidth > bounds.right) {
      entity.position.x = bounds.right - halfWidth;
    }
    if (entity.position.y - halfHeight < bounds.top) {
      entity.position.y = bounds.top + halfHeight;
    }
    if (entity.position.y + halfHeight > bounds.bottom) {
      entity.position.y = bounds.bottom - halfHeight;
    }
  }

  /**
   * Build spatial partitioning grid for optimization
   */
  rebuildGrid(gameState) {
    this.grid.clear();

    const addToGrid = (entity) => {
      if (!entity || !entity.isAlive) return;

      const cellX = Math.floor(entity.position.x / this.gridSize);
      const cellY = Math.floor(entity.position.y / this.gridSize);
      const key = `${cellX},${cellY}`;

      if (!this.grid.has(key)) {
        this.grid.set(key, []);
      }
      this.grid.get(key).push(entity);
    };

    // Add all entities to grid
    addToGrid(gameState.player);
    addToGrid(gameState.fortress);
    (gameState.enemies || []).forEach(addToGrid);
    (gameState.obstacles || []).forEach(addToGrid);
  }

  /**
   * Get nearby entities from spatial grid
   */
  getNearbyEntities(position, radius) {
    const nearby = [];
    const cellRadius = Math.ceil(radius / this.gridSize);
    const centerX = Math.floor(position.x / this.gridSize);
    const centerY = Math.floor(position.y / this.gridSize);

    for (let x = centerX - cellRadius; x <= centerX + cellRadius; x++) {
      for (let y = centerY - cellRadius; y <= centerY + cellRadius; y++) {
        const key = `${x},${y}`;
        if (this.grid.has(key)) {
          nearby.push(...this.grid.get(key));
        }
      }
    }

    return nearby;
  }

  /**
   * Get collision statistics
   */
  getStats() {
    return {
      checks: this.checksThisFrame,
      collisions: this.collisionsThisFrame,
    };
  }
}
