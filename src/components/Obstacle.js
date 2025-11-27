/**
 * Obstacle - Environmental obstacles (walls and rivers)
 * Provides strategic depth and tactical challenges
 */

import { Vector2D } from '../utils/Vector2D.js';

export class Obstacle {
  constructor(x, y, width, height, type = 'wall') {
    // Position
    this.position = new Vector2D(x, y);

    // Dimensions
    this.width = width;
    this.height = height;

    // Type: 'wall', 'river', 'jungle', 'mud'
    this.type = type;

    // Collision properties based on type
    this.blocksTanks = (type === 'wall' || type === 'river'); // Walls and rivers block tanks
    this.blocksBullets = (type === 'wall' || type === 'jungle'); // Walls and jungle block bullets
    this.slowsTanks = (type === 'mud'); // Mud slows tank movement
    this.hidesUnits = (type === 'jungle'); // Jungle hides units (blocks line of sight)

    // Destructible properties (only walls)
    this.isDestructible = (type === 'wall');
    this.health = this.isDestructible ? 100 : Infinity;
    this.maxHealth = this.health;

    // Visual state
    this.isAlive = true;
  }

  /**
   * Update obstacle (for visual effects if needed)
   * @param {number} deltaTime - Time since last update (ms)
   */
  update(deltaTime) {
    // Obstacles are static, but this method exists for consistency
  }

  /**
   * Get obstacle bounds for collision detection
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
   * Check if point is inside obstacle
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
   * Take damage (only for destructible obstacles)
   * @param {number} damage - Amount of damage
   * @returns {boolean} - True if obstacle destroyed
   */
  takeDamage(damage) {
    if (!this.isDestructible || !this.isAlive) return false;

    this.health -= damage;

    if (this.health <= 0) {
      this.health = 0;
      this.isAlive = false;
      return true; // Obstacle destroyed
    }

    return false;
  }

  /**
   * Get health percentage
   * @returns {number} - 0 to 1
   */
  getHealthPercent() {
    return this.health / this.maxHealth;
  }

  /**
   * Check if obstacle blocks tanks
   * @returns {boolean}
   */
  shouldBlockTanks() {
    return this.blocksTanks && this.isAlive;
  }

  /**
   * Check if obstacle blocks bullets
   * @returns {boolean}
   */
  shouldBlockBullets() {
    return this.blocksBullets && this.isAlive;
  }

  /**
   * Check if obstacle slows tanks
   * @returns {boolean}
   */
  shouldSlowTanks() {
    return this.slowsTanks && this.isAlive;
  }

  /**
   * Check if obstacle hides units
   * @returns {boolean}
   */
  shouldHideUnits() {
    return this.hidesUnits && this.isAlive;
  }

  /**
   * Get movement speed multiplier
   * @returns {number} - Speed multiplier (e.g., 0.5 for mud)
   */
  getSpeedMultiplier() {
    if (this.type === 'mud' && this.isAlive) {
      return 0.5; // 50% speed in mud
    }
    return 1.0;
  }

  /**
   * Get obstacle type
   * @returns {string} - 'wall', 'river', 'jungle', or 'mud'
   */
  getType() {
    return this.type;
  }

  /**
   * Create wall obstacle
   * @param {number} x
   * @param {number} y
   * @param {number} width
   * @param {number} height
   * @returns {Obstacle}
   */
  static createWall(x, y, width, height) {
    return new Obstacle(x, y, width, height, 'wall');
  }

  /**
   * Create river obstacle
   * @param {number} x
   * @param {number} y
   * @param {number} width
   * @param {number} height
   * @returns {Obstacle}
   */
  static createRiver(x, y, width, height) {
    return new Obstacle(x, y, width, height, 'river');
  }

  /**
   * Create jungle obstacle
   * @param {number} x
   * @param {number} y
   * @param {number} width
   * @param {number} height
   * @returns {Obstacle}
   */
  static createJungle(x, y, width, height) {
    return new Obstacle(x, y, width, height, 'jungle');
  }

  /**
   * Create mud obstacle
   * @param {number} x
   * @param {number} y
   * @param {number} width
   * @param {number} height
   * @returns {Obstacle}
   */
  static createMud(x, y, width, height) {
    return new Obstacle(x, y, width, height, 'mud');
  }

  /**
   * Create layout based on wave number
   * @param {number} canvasWidth - Canvas width
   * @param {number} canvasHeight - Canvas height
   * @param {number} wave - Current wave number
   * @returns {Array<Obstacle>} - Array of obstacles
   */
  static createLayoutForWave(canvasWidth, canvasHeight, wave) {
    const layoutIndex = ((wave - 1) % 5) + 1;

    switch (layoutIndex) {
      case 1:
        return Obstacle.createLayout1(canvasWidth, canvasHeight);
      case 2:
        return Obstacle.createLayout2(canvasWidth, canvasHeight);
      case 3:
        return Obstacle.createLayout3(canvasWidth, canvasHeight);
      case 4:
        return Obstacle.createLayout4(canvasWidth, canvasHeight);
      case 5:
        return Obstacle.createLayout5(canvasWidth, canvasHeight);
      default:
        return Obstacle.createLayout1(canvasWidth, canvasHeight);
    }
  }

  /**
   * Layout 1: Horizontal river with side walls
   */
  static createLayout1(canvasWidth, canvasHeight) {
    const obstacles = [];

    // Horizontal river through middle
    obstacles.push(
      Obstacle.createRiver(canvasWidth / 2, canvasHeight / 2 - 80, 600, 40)
    );

    // Wall barriers on sides
    obstacles.push(
      Obstacle.createWall(150, 200, 40, 100),
      Obstacle.createWall(150, 400, 40, 100),
      Obstacle.createWall(canvasWidth - 150, 200, 40, 100),
      Obstacle.createWall(canvasWidth - 150, 400, 40, 100)
    );

    // Center walls for cover
    obstacles.push(
      Obstacle.createWall(canvasWidth / 2 - 100, canvasHeight / 2 + 80, 80, 40),
      Obstacle.createWall(canvasWidth / 2 + 100, canvasHeight / 2 + 80, 80, 40)
    );

    // Jungle patches on sides (for cover)
    obstacles.push(
      Obstacle.createJungle(100, canvasHeight / 2, 80, 120),
      Obstacle.createJungle(canvasWidth - 100, canvasHeight / 2, 80, 120)
    );

    // Mud patches near river
    obstacles.push(
      Obstacle.createMud(canvasWidth / 2 - 200, canvasHeight / 2 - 40, 100, 60),
      Obstacle.createMud(canvasWidth / 2 + 200, canvasHeight / 2 - 40, 100, 60)
    );

    return obstacles;
  }

  /**
   * Layout 2: Vertical rivers with scattered walls
   */
  static createLayout2(canvasWidth, canvasHeight) {
    const obstacles = [];

    // Two vertical rivers
    obstacles.push(
      Obstacle.createRiver(canvasWidth * 0.3, canvasHeight / 2, 40, 400),
      Obstacle.createRiver(canvasWidth * 0.7, canvasHeight / 2, 40, 400)
    );

    // Scattered walls
    obstacles.push(
      Obstacle.createWall(canvasWidth / 2, 150, 100, 40),
      Obstacle.createWall(canvasWidth / 2, canvasHeight - 150, 100, 40),
      Obstacle.createWall(200, canvasHeight / 2, 40, 80),
      Obstacle.createWall(canvasWidth - 200, canvasHeight / 2, 40, 80)
    );

    // Jungle clusters between rivers
    obstacles.push(
      Obstacle.createJungle(canvasWidth * 0.5, 250, 120, 80),
      Obstacle.createJungle(canvasWidth * 0.5, canvasHeight - 250, 120, 80)
    );

    // Mud patches on sides
    obstacles.push(
      Obstacle.createMud(150, 200, 80, 100),
      Obstacle.createMud(canvasWidth - 150, 200, 80, 100),
      Obstacle.createMud(150, canvasHeight - 200, 80, 100),
      Obstacle.createMud(canvasWidth - 150, canvasHeight - 200, 80, 100)
    );

    return obstacles;
  }

  /**
   * Layout 3: Cross pattern
   */
  static createLayout3(canvasWidth, canvasHeight) {
    const obstacles = [];

    // Horizontal cross bar (river)
    obstacles.push(
      Obstacle.createRiver(canvasWidth / 2, canvasHeight / 2 - 50, canvasWidth * 0.8, 40)
    );

    // Vertical cross bar (walls)
    obstacles.push(
      Obstacle.createWall(canvasWidth / 2, canvasHeight / 2 + 100, 40, 200)
    );

    // Corner walls
    obstacles.push(
      Obstacle.createWall(150, 150, 60, 60),
      Obstacle.createWall(canvasWidth - 150, 150, 60, 60),
      Obstacle.createWall(150, canvasHeight - 150, 60, 60),
      Obstacle.createWall(canvasWidth - 150, canvasHeight - 150, 60, 60)
    );

    // Jungle in corners (for cover and hiding)
    obstacles.push(
      Obstacle.createJungle(100, 100, 100, 100),
      Obstacle.createJungle(canvasWidth - 100, 100, 100, 100),
      Obstacle.createJungle(100, canvasHeight - 100, 100, 100),
      Obstacle.createJungle(canvasWidth - 100, canvasHeight - 100, 100, 100)
    );

    // Mud patches in cross area
    obstacles.push(
      Obstacle.createMud(canvasWidth / 2, 150, 120, 60),
      Obstacle.createMud(canvasWidth / 2, canvasHeight - 150, 120, 60)
    );

    return obstacles;
  }

  /**
   * Layout 4: Maze-like pattern
   */
  static createLayout4(canvasWidth, canvasHeight) {
    const obstacles = [];

    // Create a maze-like structure
    obstacles.push(
      // Top section
      Obstacle.createWall(canvasWidth * 0.25, 150, 40, 120),
      Obstacle.createWall(canvasWidth * 0.5, 200, 120, 40),
      Obstacle.createWall(canvasWidth * 0.75, 150, 40, 120),

      // Middle section
      Obstacle.createRiver(canvasWidth * 0.35, canvasHeight / 2, 100, 40),
      Obstacle.createWall(canvasWidth * 0.65, canvasHeight / 2, 100, 40),

      // Bottom section
      Obstacle.createWall(200, canvasHeight - 180, 40, 100),
      Obstacle.createWall(canvasWidth - 200, canvasHeight - 180, 40, 100)
    );

    // Jungle corridors for hiding
    obstacles.push(
      Obstacle.createJungle(canvasWidth * 0.15, canvasHeight / 2, 80, 150),
      Obstacle.createJungle(canvasWidth * 0.85, canvasHeight / 2, 80, 150)
    );

    // Mud traps in pathways
    obstacles.push(
      Obstacle.createMud(canvasWidth * 0.5, canvasHeight / 2 - 100, 80, 60),
      Obstacle.createMud(canvasWidth * 0.5, canvasHeight / 2 + 100, 80, 60),
      Obstacle.createMud(canvasWidth * 0.5, canvasHeight - 100, 100, 60)
    );

    return obstacles;
  }

  /**
   * Layout 5: Diamond pattern
   */
  static createLayout5(canvasWidth, canvasHeight) {
    const obstacles = [];

    // Diamond pattern with walls
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2 - 50;

    obstacles.push(
      // Top point
      Obstacle.createWall(centerX, centerY - 120, 40, 80),
      // Left point
      Obstacle.createWall(centerX - 120, centerY, 80, 40),
      // Right point
      Obstacle.createWall(centerX + 120, centerY, 80, 40),
      // Bottom point (river)
      Obstacle.createRiver(centerX, centerY + 120, 40, 80),

      // Corner walls
      Obstacle.createWall(250, 200, 50, 50),
      Obstacle.createWall(canvasWidth - 250, 200, 50, 50)
    );

    // Jungle around diamond pattern
    obstacles.push(
      Obstacle.createJungle(centerX - 80, centerY - 80, 100, 80),
      Obstacle.createJungle(centerX + 80, centerY - 80, 100, 80),
      Obstacle.createJungle(centerX - 80, centerY + 80, 100, 80),
      Obstacle.createJungle(centerX + 80, centerY + 80, 100, 80)
    );

    // Mud patches in corners
    obstacles.push(
      Obstacle.createMud(150, 150, 80, 80),
      Obstacle.createMud(canvasWidth - 150, 150, 80, 80),
      Obstacle.createMud(150, canvasHeight - 150, 80, 80),
      Obstacle.createMud(canvasWidth - 150, canvasHeight - 150, 80, 80)
    );

    return obstacles;
  }

  /**
   * Create default layout (for backward compatibility)
   */
  static createDefaultLayout(canvasWidth, canvasHeight) {
    return Obstacle.createLayoutForWave(canvasWidth, canvasHeight, 1);
  }
}
