/**
 * RenderSystem - Canvas 2D rendering engine
 * Handles all drawing operations for entities, UI, and effects
 */

import { Config } from '../utils/Config.js?v=2.0';

export class RenderSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    // Debug: Check Config
    console.log('RenderSystem - Config loaded:', Config);
    console.log('RenderSystem - Config.COLORS:', Config.COLORS);

    // Rendering state
    this.camera = { x: 0, y: 0 };
    this.particles = []; // Visual effects particles

    // Sprites
    this.sprites = null;

    // Performance tracking
    this.renderTime = 0;

    // Configure context for pixel-perfect rendering
    this.ctx.imageSmoothingEnabled = false;
  }

  /**
   * Load sprite images
   */
  loadSprites(sprites) {
    this.sprites = sprites;
    console.log('RenderSystem - Sprites loaded:', Object.keys(sprites));
  }

  /**
   * Clear the canvas
   */
  clear() {
    this.ctx.fillStyle = Config.COLORS.BACKGROUND;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /**
   * Main render method - draws all game entities and UI
   * @param {Object} gameState - Current game state with all entities
   */
  render(gameState) {
    const startTime = performance.now();

    // Clear canvas
    this.clear();

    // Save context state
    this.ctx.save();

    // Apply camera transform (if needed for screen shake, etc.)
    this.ctx.translate(this.camera.x, this.camera.y);

    // Draw game entities in z-order
    this.drawObstacles(gameState.obstacles || []);
    this.drawBullets(gameState.bullets || []);
    this.drawPowerUps(gameState.powerUps || []);
    this.drawEnemies(gameState.enemies || []);
    this.drawFortress(gameState.fortress);
    this.drawPlayer(gameState.player);

    // Draw particles (explosions, effects)
    this.drawParticles();

    // Restore context
    this.ctx.restore();

    // Draw UI (no camera transform)
    this.drawUI(gameState);

    // Track render time
    this.renderTime = performance.now() - startTime;

    // Warn if render exceeds budget
    if (this.renderTime > Config.PERFORMANCE.RENDER_BUDGET) {
      console.warn(`Render time exceeded budget: ${this.renderTime.toFixed(2)}ms`);
    }
  }

  /**
   * Draw player tank
   */
  drawPlayer(player) {
    if (!player || !player.isAlive) return;

    this.ctx.save();
    this.ctx.translate(player.position.x, player.position.y);
    this.ctx.rotate(player.rotation);

    if (this.sprites && this.sprites.playerTank) {
      // Draw sprite
      this.ctx.drawImage(
        this.sprites.playerTank,
        -player.width / 2,
        -player.height / 2,
        player.width,
        player.height
      );
    } else {
      // Fallback to rectangles
      this.ctx.fillStyle = Config.COLORS.PLAYER;
      this.ctx.fillRect(
        -player.width / 2,
        -player.height / 2,
        player.width,
        player.height
      );
      this.ctx.fillRect(0, -3, player.width / 2, 6);
    }

    this.ctx.restore();

    // Draw health bar above tank
    this.drawHealthBar(
      player.position.x,
      player.position.y - player.height / 2 - 10,
      player.width,
      player.health,
      player.maxHealth,
      Config.COLORS.PLAYER
    );
  }

  /**
   * Draw enemy tank
   */
  drawEnemies(enemies) {
    enemies.forEach((enemy) => {
      if (!enemy.isAlive) return;

      this.ctx.save();
      this.ctx.translate(enemy.position.x, enemy.position.y);
      this.ctx.rotate(enemy.rotation);

      if (this.sprites && this.sprites.enemyTank) {
        // Draw sprite
        this.ctx.drawImage(
          this.sprites.enemyTank,
          -enemy.width / 2,
          -enemy.height / 2,
          enemy.width,
          enemy.height
        );
      } else {
        // Fallback to rectangles - use enemy type color
        const enemyColor = enemy.getColor ? enemy.getColor() : Config.COLORS.ENEMY;
        this.ctx.fillStyle = enemyColor;
        this.ctx.fillRect(
          -enemy.width / 2,
          -enemy.height / 2,
          enemy.width,
          enemy.height
        );
        this.ctx.fillRect(0, -3, enemy.width / 2, 6);
      }

      this.ctx.restore();

      // Draw health bar with enemy type color
      const enemyColor = enemy.getColor ? enemy.getColor() : Config.COLORS.ENEMY;
      this.drawHealthBar(
        enemy.position.x,
        enemy.position.y - enemy.height / 2 - 10,
        enemy.width,
        enemy.health,
        enemy.maxHealth,
        enemyColor
      );
    });
  }

  /**
   * Draw fortress
   */
  drawFortress(fortress) {
    if (!fortress || !fortress.isAlive) return;

    if (this.sprites && this.sprites.fortress) {
      // Draw sprite
      this.ctx.drawImage(
        this.sprites.fortress,
        fortress.position.x - fortress.width / 2,
        fortress.position.y - fortress.height / 2,
        fortress.width,
        fortress.height
      );
    } else {
      // Fallback to rectangles
      this.ctx.fillStyle = Config.COLORS.FORTRESS;
      this.ctx.fillRect(
        fortress.position.x - fortress.width / 2,
        fortress.position.y - fortress.height / 2,
        fortress.width,
        fortress.height
      );

      this.ctx.fillStyle = '#1a1a1a';
      this.ctx.fillRect(
        fortress.position.x - fortress.width / 4,
        fortress.position.y - fortress.height / 4,
        fortress.width / 2,
        fortress.height / 2
      );
    }

    // Draw health bar
    this.drawHealthBar(
      fortress.position.x,
      fortress.position.y - fortress.height / 2 - 15,
      fortress.width * 1.5,
      fortress.health,
      fortress.maxHealth,
      Config.COLORS.FORTRESS
    );
  }

  /**
   * Draw bullets
   */
  drawBullets(bullets) {
    bullets.forEach((bullet) => {
      if (!bullet.isActive) return;

      this.ctx.save();
      this.ctx.translate(bullet.position.x, bullet.position.y);
      this.ctx.rotate(bullet.rotation);

      if (this.sprites && this.sprites.bullet) {
        // Draw sprite
        this.ctx.drawImage(
          this.sprites.bullet,
          -bullet.width / 2,
          -bullet.height / 2,
          bullet.width,
          bullet.height
        );
      } else {
        // Fallback to rectangles with color
        this.ctx.fillStyle = bullet.owner === 'player'
          ? Config.COLORS.PLAYER_BULLET
          : Config.COLORS.ENEMY_BULLET;

        this.ctx.fillRect(
          -bullet.width / 2,
          -bullet.height / 2,
          bullet.width,
          bullet.height
        );
      }

      this.ctx.restore();
    });
  }

  /**
   * Draw power-ups
   */
  drawPowerUps(powerUps) {
    powerUps.forEach((powerUp) => {
      if (!powerUp.isActive) return;

      const info = powerUp.getInfo();

      // Calculate pulse effect
      const pulse = Math.sin(powerUp.pulsePhase) * 0.2 + 1.0;
      const size = powerUp.width * pulse;

      this.ctx.save();
      this.ctx.translate(powerUp.position.x, powerUp.position.y);

      // Draw glow effect
      this.ctx.globalAlpha = 0.3;
      this.ctx.fillStyle = info.color;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, size / 2 + 5, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.globalAlpha = 1.0;

      // Draw power-up box
      this.ctx.fillStyle = info.color;
      this.ctx.fillRect(-size / 2, -size / 2, size, size);

      // Draw border
      this.ctx.strokeStyle = '#ffffff';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(-size / 2, -size / 2, size, size);

      // Draw icon/symbol based on type
      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = 'bold 16px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';

      let symbol;
      switch (powerUp.type) {
        case 'bulletSpeed':
          symbol = '⚡';
          break;
        case 'speed':
          symbol = '▶';
          break;
        case 'freeze':
          symbol = '❄';
          break;
        case 'rapidFire':
          symbol = '⚡⚡';
          break;
        case 'shield':
          symbol = '🛡';
          break;
        case 'health':
          symbol = '❤';
          break;
        default:
          symbol = '?';
      }

      this.ctx.fillText(symbol, 0, 0);

      this.ctx.restore();
    });
  }

  /**
   * Draw obstacles (rivers, walls)
   */
  drawObstacles(obstacles) {
    obstacles.forEach((obstacle) => {
      const sprite = obstacle.type === 'river'
        ? this.sprites?.river
        : this.sprites?.wall;

      if (sprite) {
        // Draw sprite (tiled if necessary)
        const x = obstacle.position.x - obstacle.width / 2;
        const y = obstacle.position.y - obstacle.height / 2;

        // Tile the sprite to fill the obstacle area
        const spriteWidth = sprite.width;
        const spriteHeight = sprite.height;

        for (let dx = 0; dx < obstacle.width; dx += spriteWidth) {
          for (let dy = 0; dy < obstacle.height; dy += spriteHeight) {
            const w = Math.min(spriteWidth, obstacle.width - dx);
            const h = Math.min(spriteHeight, obstacle.height - dy);

            this.ctx.drawImage(
              sprite,
              0, 0, w, h,
              x + dx, y + dy, w, h
            );
          }
        }
      } else {
        // Fallback to colored rectangles
        let fillColor;
        switch (obstacle.type) {
          case 'river':
            fillColor = Config.COLORS.RIVER;
            break;
          case 'jungle':
            fillColor = '#1a4d1a'; // Dark green
            break;
          case 'mud':
            fillColor = '#8b6914'; // Brown
            break;
          case 'wall':
          default:
            fillColor = Config.COLORS.WALL;
            break;
        }
        this.ctx.fillStyle = fillColor;

        this.ctx.fillRect(
          obstacle.position.x - obstacle.width / 2,
          obstacle.position.y - obstacle.height / 2,
          obstacle.width,
          obstacle.height
        );

        // Draw border for walls
        if (obstacle.type === 'wall') {
          // Adjust opacity based on health for destructible walls
          const healthPercent = obstacle.getHealthPercent();
          this.ctx.strokeStyle = obstacle.isDestructible && healthPercent < 1
            ? `rgba(102, 102, 102, ${healthPercent})`
            : '#666666';
          this.ctx.lineWidth = 2;
          this.ctx.strokeRect(
            obstacle.position.x - obstacle.width / 2,
            obstacle.position.y - obstacle.height / 2,
            obstacle.width,
            obstacle.height
          );
        }
        // Draw pattern for jungle
        else if (obstacle.type === 'jungle') {
          this.ctx.fillStyle = '#267326'; // Lighter green overlay
          this.ctx.globalAlpha = 0.5;
          for (let i = 0; i < 5; i++) {
            const x = obstacle.position.x - obstacle.width / 2 + Math.random() * obstacle.width;
            const y = obstacle.position.y - obstacle.height / 2 + Math.random() * obstacle.height;
            this.ctx.fillRect(x, y, 4, 4);
          }
          this.ctx.globalAlpha = 1.0;
        }
        // Draw pattern for mud
        else if (obstacle.type === 'mud') {
          this.ctx.fillStyle = '#6b5310'; // Darker brown
          this.ctx.globalAlpha = 0.3;
          for (let i = 0; i < 3; i++) {
            const x = obstacle.position.x - obstacle.width / 2 + Math.random() * obstacle.width;
            const y = obstacle.position.y - obstacle.height / 2 + Math.random() * obstacle.height;
            this.ctx.fillRect(x, y, 6, 6);
          }
          this.ctx.globalAlpha = 1.0;
        }
      }
    });
  }

  /**
   * Draw health bar above entity
   */
  drawHealthBar(x, y, width, health, maxHealth, color) {
    const barWidth = width;
    const barHeight = 4;
    const healthPercent = Math.max(0, health / maxHealth);

    // Background
    this.ctx.fillStyle = '#333333';
    this.ctx.fillRect(x - barWidth / 2, y, barWidth, barHeight);

    // Health fill
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x - barWidth / 2, y, barWidth * healthPercent, barHeight);

    // Border
    this.ctx.strokeStyle = '#000000';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(x - barWidth / 2, y, barWidth, barHeight);
  }

  /**
   * Draw UI elements (score, wave, etc.)
   */
  drawUI(gameState) {
    // Score is handled by HUD HTML element
    // This method can draw additional in-game UI if needed

    // Draw debug info if enabled
    if (Config.DEBUG.SHOW_COLLISIONS) {
      this.drawDebugCollisions(gameState);
    }
  }

  /**
   * Draw debug collision boxes
   */
  drawDebugCollisions(gameState) {
    this.ctx.strokeStyle = '#ff0000';
    this.ctx.lineWidth = 1;

    const drawBox = (entity) => {
      if (!entity || !entity.isAlive) return;
      this.ctx.strokeRect(
        entity.position.x - entity.width / 2,
        entity.position.y - entity.height / 2,
        entity.width,
        entity.height
      );
    };

    // Draw all collision boxes
    drawBox(gameState.player);
    drawBox(gameState.fortress);
    (gameState.enemies || []).forEach(drawBox);
    (gameState.obstacles || []).forEach(drawBox);
  }

  /**
   * Create explosion particle effect
   */
  createExplosion(x, y, color = '#ff6600', count = 12) {
    // Add explosion sprite if available
    if (this.sprites && this.sprites.explosion) {
      this.particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        life: 1.0,
        decay: 0.04,
        type: 'explosion-sprite',
        size: 30,
        rotation: Math.random() * Math.PI * 2,
      });
    }

    // Add particle effects
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = 50 + Math.random() * 50;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        decay: 0.02,
        color,
        size: 3 + Math.random() * 3,
        type: 'particle',
      });
    }
  }

  /**
   * Create muzzle flash effect
   */
  createMuzzleFlash(x, y, angle) {
    for (let i = 0; i < 5; i++) {
      const spread = (Math.random() - 0.5) * 0.5;
      const speed = 100 + Math.random() * 50;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle + spread) * speed,
        vy: Math.sin(angle + spread) * speed,
        life: 0.3,
        decay: 0.05,
        color: '#ffff00',
        size: 2,
      });
    }
  }

  /**
   * Draw and update particles
   */
  drawParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];

      // Update particle
      p.x += p.vx * 0.016; // Assume 60fps
      p.y += p.vy * 0.016;
      p.life -= p.decay;

      // Remove dead particles
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.globalAlpha = p.life;

      // Draw particle based on type
      if (p.type === 'explosion-sprite' && this.sprites?.explosion) {
        // Draw explosion sprite
        this.ctx.save();
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate(p.rotation || 0);
        this.ctx.drawImage(
          this.sprites.explosion,
          -p.size / 2,
          -p.size / 2,
          p.size,
          p.size
        );
        this.ctx.restore();
      } else {
        // Draw regular particle
        this.ctx.fillStyle = p.color || '#ff6600';
        this.ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
    }
    this.ctx.globalAlpha = 1.0;
  }

  /**
   * Draw loading screen
   */
  drawLoadingScreen(progress) {
    this.clear();

    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '24px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(
      'Loading...',
      this.canvas.width / 2,
      this.canvas.height / 2 - 20
    );

    // Progress bar
    const barWidth = 300;
    const barHeight = 20;
    const x = this.canvas.width / 2 - barWidth / 2;
    const y = this.canvas.height / 2 + 10;

    this.ctx.fillStyle = '#333333';
    this.ctx.fillRect(x, y, barWidth, barHeight);

    this.ctx.fillStyle = '#00ff00';
    this.ctx.fillRect(x, y, barWidth * progress, barHeight);

    this.ctx.strokeStyle = '#ffffff';
    this.ctx.strokeRect(x, y, barWidth, barHeight);
  }

  /**
   * Apply screen shake effect
   */
  screenShake(intensity = 5, duration = 200) {
    const startTime = performance.now();

    const shake = () => {
      const elapsed = performance.now() - startTime;
      if (elapsed < duration) {
        this.camera.x = (Math.random() - 0.5) * intensity;
        this.camera.y = (Math.random() - 0.5) * intensity;
        requestAnimationFrame(shake);
      } else {
        this.camera.x = 0;
        this.camera.y = 0;
      }
    };

    shake();
  }

  /**
   * Get render performance time
   */
  getRenderTime() {
    return this.renderTime;
  }
}
