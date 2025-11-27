/**
 * AISystem - AI behavior and pathfinding for enemies
 * Implements A* pathfinding with obstacle avoidance
 */

import { Vector2D } from '../utils/Vector2D.js';
import { Config } from '../utils/Config.js';

export class AISystem {
  constructor(canvasWidth, canvasHeight) {
    // Grid for pathfinding (20x20 cells as per spec)
    this.gridCols = 20;
    this.gridRows = 20;
    this.cellWidth = canvasWidth / this.gridCols;
    this.cellHeight = canvasHeight / this.gridRows;

    // Pathfinding grid (0 = walkable, 1 = blocked)
    this.grid = [];

    // Pathfinding cache (recalculate every 500ms)
    this.pathCache = new Map();
    this.lastPathUpdate = 0;
    this.pathUpdateInterval = 500; // ms

    // Initialize grid
    this.initializeGrid();
  }

  /**
   * Initialize empty grid
   */
  initializeGrid() {
    this.grid = [];
    for (let y = 0; y < this.gridRows; y++) {
      this.grid[y] = [];
      for (let x = 0; x < this.gridCols; x++) {
        this.grid[y][x] = 0; // Walkable
      }
    }
  }

  /**
   * Update grid with obstacle positions
   * @param {Array} obstacles - Array of obstacle objects
   */
  updateGrid(obstacles) {
    // Reset grid
    this.initializeGrid();

    // Mark obstacles as blocked
    obstacles.forEach((obstacle) => {
      const startX = Math.floor((obstacle.position.x - obstacle.width / 2) / this.cellWidth);
      const endX = Math.ceil((obstacle.position.x + obstacle.width / 2) / this.cellWidth);
      const startY = Math.floor((obstacle.position.y - obstacle.height / 2) / this.cellHeight);
      const endY = Math.ceil((obstacle.position.y + obstacle.height / 2) / this.cellHeight);

      for (let y = Math.max(0, startY); y < Math.min(this.gridRows, endY); y++) {
        for (let x = Math.max(0, startX); x < Math.min(this.gridCols, endX); x++) {
          this.grid[y][x] = 1; // Blocked
        }
      }
    });
  }

  /**
   * Update AI system
   * @param {number} deltaTime - Time since last update (ms)
   * @param {Object} gameState - Current game state
   */
  update(deltaTime, gameState) {
    const currentTime = performance.now();

    // Update grid periodically
    if (currentTime - this.lastPathUpdate >= this.pathUpdateInterval) {
      this.updateGrid(gameState.obstacles || []);
      this.pathCache.clear(); // Clear cache when grid updates
      this.lastPathUpdate = currentTime;
    }

    // Update each enemy's AI
    gameState.enemies.forEach((enemy) => {
      if (!enemy.isAlive) return;

      // Calculate path if needed
      if (enemy.target) {
        const path = this.findPath(enemy.position, enemy.target);
        enemy.path = path;
      }
    });
  }

  /**
   * A* pathfinding algorithm
   * @param {Vector2D} start - Start position
   * @param {Vector2D} goal - Goal position
   * @returns {Array<Vector2D>} - Path waypoints
   */
  findPath(start, goal) {
    // Convert positions to grid coordinates
    const startCell = this.positionToGrid(start);
    const goalCell = this.positionToGrid(goal);

    // Check cache
    const cacheKey = `${startCell.x},${startCell.y}-${goalCell.x},${goalCell.y}`;
    if (this.pathCache.has(cacheKey)) {
      return this.pathCache.get(cacheKey);
    }

    // Check if start or goal is blocked
    if (this.isCellBlocked(startCell.x, startCell.y) ||
        this.isCellBlocked(goalCell.x, goalCell.y)) {
      return [goal]; // Direct path if blocked (will collide and resolve)
    }

    // A* implementation
    const openSet = [startCell];
    const closedSet = new Set();
    const cameFrom = new Map();
    const gScore = new Map();
    const fScore = new Map();

    const key = (cell) => `${cell.x},${cell.y}`;
    gScore.set(key(startCell), 0);
    fScore.set(key(startCell), this.heuristic(startCell, goalCell));

    while (openSet.length > 0) {
      // Get cell with lowest fScore
      let current = openSet[0];
      let currentIdx = 0;
      for (let i = 1; i < openSet.length; i++) {
        if (fScore.get(key(openSet[i])) < fScore.get(key(current))) {
          current = openSet[i];
          currentIdx = i;
        }
      }

      // Check if reached goal
      if (current.x === goalCell.x && current.y === goalCell.y) {
        const path = this.reconstructPath(cameFrom, current);
        this.pathCache.set(cacheKey, path);
        return path;
      }

      // Move current from open to closed
      openSet.splice(currentIdx, 1);
      closedSet.add(key(current));

      // Check neighbors
      const neighbors = this.getNeighbors(current);
      for (const neighbor of neighbors) {
        const neighborKey = key(neighbor);

        if (closedSet.has(neighborKey)) continue;

        const tentativeGScore = gScore.get(key(current)) + 1;

        if (!openSet.some((cell) => cell.x === neighbor.x && cell.y === neighbor.y)) {
          openSet.push(neighbor);
        } else if (tentativeGScore >= (gScore.get(neighborKey) || Infinity)) {
          continue;
        }

        cameFrom.set(neighborKey, current);
        gScore.set(neighborKey, tentativeGScore);
        fScore.set(neighborKey, tentativeGScore + this.heuristic(neighbor, goalCell));
      }
    }

    // No path found, return direct path
    const directPath = [goal];
    this.pathCache.set(cacheKey, directPath);
    return directPath;
  }

  /**
   * Reconstruct path from A* result
   */
  reconstructPath(cameFrom, current) {
    const path = [this.gridToPosition(current)];
    const key = (cell) => `${cell.x},${cell.y}`;

    while (cameFrom.has(key(current))) {
      current = cameFrom.get(key(current));
      path.unshift(this.gridToPosition(current));
    }

    return path;
  }

  /**
   * Get valid neighbors of a cell
   */
  getNeighbors(cell) {
    const neighbors = [];
    const directions = [
      { x: 0, y: -1 }, // Up
      { x: 1, y: 0 },  // Right
      { x: 0, y: 1 },  // Down
      { x: -1, y: 0 }, // Left
    ];

    for (const dir of directions) {
      const nx = cell.x + dir.x;
      const ny = cell.y + dir.y;

      if (nx >= 0 && nx < this.gridCols && ny >= 0 && ny < this.gridRows) {
        if (!this.isCellBlocked(nx, ny)) {
          neighbors.push({ x: nx, y: ny });
        }
      }
    }

    return neighbors;
  }

  /**
   * Heuristic function (Manhattan distance)
   */
  heuristic(a, b) {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }

  /**
   * Check if cell is blocked
   */
  isCellBlocked(x, y) {
    if (x < 0 || x >= this.gridCols || y < 0 || y >= this.gridRows) {
      return true;
    }
    return this.grid[y][x] === 1;
  }

  /**
   * Convert world position to grid coordinates
   */
  positionToGrid(position) {
    return {
      x: Math.floor(position.x / this.cellWidth),
      y: Math.floor(position.y / this.cellHeight),
    };
  }

  /**
   * Convert grid coordinates to world position (center of cell)
   */
  gridToPosition(cell) {
    return new Vector2D(
      cell.x * this.cellWidth + this.cellWidth / 2,
      cell.y * this.cellHeight + this.cellHeight / 2
    );
  }

  /**
   * Check line-of-sight between two positions
   * @param {Vector2D} from
   * @param {Vector2D} to
   * @param {Array} obstacles
   * @returns {boolean} - True if clear line of sight
   */
  checkLineOfSight(from, to, obstacles) {
    // Simple raycast through obstacles
    for (const obstacle of obstacles) {
      if (obstacle.type === 'wall') {
        if (this.lineIntersectsRect(from, to, obstacle)) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * Check if line intersects rectangle
   */
  lineIntersectsRect(p1, p2, rect) {
    const bounds = rect.getBounds();

    // Check if either endpoint is inside rect
    if (this.pointInRect(p1, bounds) || this.pointInRect(p2, bounds)) {
      return true;
    }

    // Check line intersection with each edge
    const edges = [
      { x1: bounds.left, y1: bounds.top, x2: bounds.right, y2: bounds.top },
      { x1: bounds.right, y1: bounds.top, x2: bounds.right, y2: bounds.bottom },
      { x1: bounds.right, y1: bounds.bottom, x2: bounds.left, y2: bounds.bottom },
      { x1: bounds.left, y1: bounds.bottom, x2: bounds.left, y2: bounds.top },
    ];

    for (const edge of edges) {
      if (this.lineIntersectsLine(p1.x, p1.y, p2.x, p2.y, edge.x1, edge.y1, edge.x2, edge.y2)) {
        return true;
      }
    }

    return false;
  }

  /**
   * Check if point is in rectangle
   */
  pointInRect(point, bounds) {
    return (
      point.x >= bounds.left &&
      point.x <= bounds.right &&
      point.y >= bounds.top &&
      point.y <= bounds.bottom
    );
  }

  /**
   * Check if two line segments intersect
   */
  lineIntersectsLine(x1, y1, x2, y2, x3, y3, x4, y4) {
    const denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
    if (denom === 0) return false;

    const ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / denom;
    const ub = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / denom;

    return ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1;
  }

  /**
   * Get debug grid visualization data
   */
  getDebugGrid() {
    return {
      grid: this.grid,
      cellWidth: this.cellWidth,
      cellHeight: this.cellHeight,
    };
  }
}
