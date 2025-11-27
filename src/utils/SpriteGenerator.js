/**
 * SpriteGenerator - Generate pixel art sprites using Canvas
 * Creates retro 8-bit style graphics for the game
 */

export class SpriteGenerator {
  constructor() {
    this.sprites = {};
  }

  /**
   * Generate all game sprites
   * @returns {Object} - Object containing all sprite images
   */
  generateAll() {
    return {
      playerTank: this.generatePlayerTank(),
      enemyTank: this.generateEnemyTank(),
      fortress: this.generateFortress(),
      wall: this.generateWall(),
      river: this.generateRiver(),
      bullet: this.generateBullet(),
      explosion: this.generateExplosion(),
    };
  }

  /**
   * Create a canvas for sprite generation
   */
  createCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { canvas, ctx };
  }

  /**
   * Generate player tank sprite (40x40)
   */
  generatePlayerTank() {
    const { canvas, ctx } = this.createCanvas(40, 40);

    // Tank body - green
    ctx.fillStyle = '#2d5016';
    ctx.fillRect(8, 12, 24, 20);

    // Tank outline
    ctx.fillStyle = '#1a3d0a';
    ctx.fillRect(6, 10, 28, 2);
    ctx.fillRect(6, 30, 28, 2);
    ctx.fillRect(6, 12, 2, 18);
    ctx.fillRect(32, 12, 2, 18);

    // Tracks
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(4, 10, 4, 24);
    ctx.fillRect(32, 10, 4, 24);

    // Track details
    ctx.fillStyle = '#2a2a2a';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(4, 12 + i * 4, 4, 2);
      ctx.fillRect(32, 12 + i * 4, 4, 2);
    }

    // Turret base
    ctx.fillStyle = '#3d6b1f';
    ctx.fillRect(12, 16, 16, 12);

    // Turret outline
    ctx.fillStyle = '#2d5016';
    ctx.fillRect(12, 16, 16, 2);
    ctx.fillRect(12, 26, 16, 2);

    // Barrel
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(18, 4, 4, 14);

    // Barrel tip
    ctx.fillStyle = '#6a6a6a';
    ctx.fillRect(18, 4, 4, 2);

    // Hatch
    ctx.fillStyle = '#5a8a2f';
    ctx.fillRect(16, 20, 8, 4);

    // Star emblem
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(19, 21, 2, 2);

    return canvas;
  }

  /**
   * Generate enemy tank sprite (40x40)
   */
  generateEnemyTank() {
    const { canvas, ctx } = this.createCanvas(40, 40);

    // Tank body - red
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(8, 12, 24, 20);

    // Tank outline
    ctx.fillStyle = '#5a0000';
    ctx.fillRect(6, 10, 28, 2);
    ctx.fillRect(6, 30, 28, 2);
    ctx.fillRect(6, 12, 2, 18);
    ctx.fillRect(32, 12, 2, 18);

    // Tracks
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(4, 10, 4, 24);
    ctx.fillRect(32, 10, 4, 24);

    // Track details
    ctx.fillStyle = '#1a1a1a';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(4, 12 + i * 4, 4, 2);
      ctx.fillRect(32, 12 + i * 4, 4, 2);
    }

    // Turret base
    ctx.fillStyle = '#a52a2a';
    ctx.fillRect(12, 16, 16, 12);

    // Turret outline
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(12, 16, 16, 2);
    ctx.fillRect(12, 26, 16, 2);

    // Barrel
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(18, 4, 4, 14);

    // Barrel tip
    ctx.fillStyle = '#6a6a6a';
    ctx.fillRect(18, 4, 4, 2);

    // Skull emblem
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(18, 20, 4, 4);
    ctx.fillRect(17, 21, 1, 2);
    ctx.fillRect(22, 21, 1, 2);

    return canvas;
  }

  /**
   * Generate fortress sprite (60x60)
   */
  generateFortress() {
    const { canvas, ctx } = this.createCanvas(60, 60);

    // Main building
    ctx.fillStyle = '#4a6fa5';
    ctx.fillRect(5, 10, 50, 45);

    // Building outline
    ctx.fillStyle = '#2a4f85';
    ctx.fillRect(5, 10, 50, 3);
    ctx.fillRect(5, 52, 50, 3);
    ctx.fillRect(5, 10, 3, 45);
    ctx.fillRect(52, 10, 3, 45);

    // Battlements
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#5a7fb5';
      ctx.fillRect(8 + i * 10, 5, 6, 8);
    }

    // Windows
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(12, 18, 8, 10);
    ctx.fillRect(40, 18, 8, 10);
    ctx.fillRect(26, 18, 8, 10);

    // Door
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(22, 38, 16, 17);

    // Door details
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(22, 38, 16, 2);
    ctx.fillRect(29, 38, 2, 17);

    // Flag pole
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(28, 0, 4, 12);

    // Flag
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(32, 2, 8, 6);

    return canvas;
  }

  /**
   * Generate wall sprite (40x40)
   */
  generateWall() {
    const { canvas, ctx } = this.createCanvas(40, 40);

    // Base color
    ctx.fillStyle = '#8b7355';
    ctx.fillRect(0, 0, 40, 40);

    // Brick pattern
    const brickColor = '#6b5335';
    const mortarColor = '#9b8365';

    // Draw bricks
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) {
        const x = col * 14 + (row % 2) * 7;
        const y = row * 8;

        // Brick
        ctx.fillStyle = brickColor;
        ctx.fillRect(x, y, 12, 7);

        // Mortar
        ctx.fillStyle = mortarColor;
        ctx.fillRect(x, y + 7, 12, 1);
        ctx.fillRect(x + 12, y, 1, 8);
      }
    }

    // Damage/cracks
    ctx.fillStyle = '#5b4325';
    ctx.fillRect(8, 12, 2, 4);
    ctx.fillRect(25, 28, 3, 2);
    ctx.fillRect(15, 20, 1, 3);

    return canvas;
  }

  /**
   * Generate river sprite (60x60)
   */
  generateRiver() {
    const { canvas, ctx } = this.createCanvas(60, 60);

    // Base water color
    ctx.fillStyle = '#1e5a8e';
    ctx.fillRect(0, 0, 60, 60);

    // Water waves - lighter blue
    ctx.fillStyle = '#2e6a9e';
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 6; col++) {
        if ((row + col) % 2 === 0) {
          ctx.fillRect(col * 10 + 2, row * 10 + 2, 6, 6);
        }
      }
    }

    // Wave highlights
    ctx.fillStyle = '#4e8abe';
    for (let i = 0; i < 8; i++) {
      const x = (i * 15) % 60;
      const y = (i * 12) % 60;
      ctx.fillRect(x, y, 2, 2);
      ctx.fillRect(x + 4, y + 2, 2, 2);
    }

    // Dark water patches
    ctx.fillStyle = '#0e4a7e';
    ctx.fillRect(10, 15, 8, 8);
    ctx.fillRect(35, 40, 10, 6);
    ctx.fillRect(45, 10, 6, 12);

    return canvas;
  }

  /**
   * Generate bullet sprite (8x8)
   */
  generateBullet() {
    const { canvas, ctx } = this.createCanvas(8, 8);

    // Bullet body
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(2, 1, 4, 6);

    // Bullet tip
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(2, 1, 4, 2);

    // Bullet outline
    ctx.fillStyle = '#b8860b';
    ctx.fillRect(1, 2, 1, 4);
    ctx.fillRect(6, 2, 1, 4);
    ctx.fillRect(2, 7, 4, 1);

    return canvas;
  }

  /**
   * Generate explosion sprite (30x30)
   */
  generateExplosion() {
    const { canvas, ctx } = this.createCanvas(30, 30);

    // Outer explosion - orange
    ctx.fillStyle = '#ff4500';
    ctx.fillRect(8, 8, 14, 14);
    ctx.fillRect(6, 10, 18, 10);
    ctx.fillRect(10, 6, 10, 18);

    // Inner explosion - yellow
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(10, 10, 10, 10);
    ctx.fillRect(8, 12, 14, 6);
    ctx.fillRect(12, 8, 6, 14);

    // Hot core - white
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(13, 13, 4, 4);

    return canvas;
  }
}
