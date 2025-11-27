/**
 * Main - Entry point and game initialization
 * Coordinates all systems and manages game state
 */

import { Config } from './utils/Config.js?v=2.0';
import { Vector2D } from './utils/Vector2D.js?v=2.0';
import { AssetLoader } from './utils/AssetLoader.js?v=2.0';
import { EventSystem, GameEvents } from './utils/EventSystem.js?v=2.0';
import { GameLoop } from './systems/GameLoop.js?v=2.0';
import { InputSystem } from './systems/InputSystem.js?v=2.0';
import { RenderSystem } from './systems/RenderSystem.js?v=6.0';
import { CollisionSystem } from './systems/CollisionSystem.js?v=5.0';
import { AudioSystem } from './systems/AudioSystem.js?v=2.0';
import { SpawnSystem } from './systems/SpawnSystem.js?v=5.0';
import { AISystem } from './systems/AISystem.js?v=2.0';
import { PlayerTank } from './components/PlayerTank.js?v=3.2';
import { EnemyTank } from './components/EnemyTank.js?v=5.0';
import { Bullet } from './components/Bullet.js?v=2.0';
import { Fortress } from './components/Fortress.js?v=4.2';
import { Obstacle } from './components/Obstacle.js?v=6.0';
import { PowerUp } from './components/PowerUp.js?v=1.0';
import { BulletPool } from './utils/BulletPool.js?v=2.0';
import { HighScore } from './utils/HighScore.js?v=2.0';
import { SpriteGenerator } from './utils/SpriteGenerator.js?v=2.0';

/**
 * Main game class
 */
class Game {
  constructor() {
    // Get canvas
    this.canvas = document.getElementById('game-canvas');
    if (!this.canvas) {
      throw new Error('Canvas element not found');
    }

    // Set canvas size
    this.canvas.width = Config.CANVAS_WIDTH;
    this.canvas.height = Config.CANVAS_HEIGHT;

    // Initialize systems
    this.inputSystem = new InputSystem(this.canvas);
    this.renderSystem = new RenderSystem(this.canvas);
    this.collisionSystem = new CollisionSystem();
    this.audioSystem = new AudioSystem();
    this.eventSystem = new EventSystem();
    this.spawnSystem = new SpawnSystem();
    this.aiSystem = new AISystem(Config.CANVAS_WIDTH, Config.CANVAS_HEIGHT);
    this.gameLoop = new GameLoop(
      this.update.bind(this),
      this.render.bind(this)
    );

    // Asset loader
    this.assetLoader = new AssetLoader();

    // Bullet pool for performance
    this.bulletPool = new BulletPool(50);

    // High score system
    this.highScore = new HighScore();

    // Game state
    this.state = 'loading'; // loading, menu, playing, paused, gameover
    this.gameState = {
      player: null,
      enemies: [],
      bullets: [],
      obstacles: [],
      powerUps: [],
      fortress: null,
      score: 0,
      wave: 1,
      lives: Config.PLAYER.LIVES,
    };

    // UI elements
    this.ui = {
      loading: document.getElementById('loading-screen'),
      gameOver: document.getElementById('game-over-screen'),
      pause: document.getElementById('pause-menu'),
      victory: document.getElementById('victory-screen'),
      score: document.getElementById('score-value'),
      wave: document.getElementById('wave-value'),
      enemies: document.getElementById('enemies-value'),
      playerHealth: document.getElementById('player-health'),
      fortressHealth: document.getElementById('fortress-health'),
      finalScore: document.getElementById('final-score-value'),
      finalWave: document.getElementById('final-wave-value'),
      highScoreDisplay: document.getElementById('high-score-display'),
      highScoreMessage: document.getElementById('high-score-message'),
      victoryScore: document.getElementById('victory-score-value'),
      victoryWave: document.getElementById('victory-wave-value'),
      restartBtn: document.getElementById('restart-btn'),
      resumeBtn: document.getElementById('resume-btn'),
      nextWaveBtn: document.getElementById('next-wave-btn'),
      volumeSlider: document.getElementById('volume-slider'),
      muteBtn: document.getElementById('mute-btn'),
    };

    // Bind UI events
    this.bindUIEvents();

    // Setup event listeners
    this.setupEventListeners();

    // Initialize
    this.init();
  }

  /**
   * Initialize game
   */
  async init() {
    console.log('[Main] Starting initialization...');

    try {
      // Show loading screen
      console.log('[Main] Showing loading screen...');
      this.showLoading();

      // Load assets
      console.log('[Main] About to load assets...');
      await this.loadAssets();
      console.log('[Main] Assets loaded successfully');

      // Initialize input
      console.log('[Main] Initializing input system...');
      this.inputSystem.initialize();

      // Initialize audio (requires user interaction)
      console.log('[Main] Initializing audio system...');
      this.audioSystem.initialize();

      // Hide loading screen
      console.log('[Main] Hiding loading screen...');
      this.hideLoading();

      // Start game
      console.log('[Main] Starting game...');
      this.startGame();

      console.log('[Main] Initialization complete!');
    } catch (error) {
      console.error('[Main] Failed to initialize game:', error);
      console.error('[Main] Error stack:', error.stack);
      alert('Failed to load game. Please refresh the page.');
    }
  }

  /**
   * Load game assets
   */
  async loadAssets() {
    console.log('[Main] Starting asset loading...');

    try {
      // Generate pixel art sprites
      console.log('[Main] Generating sprites...');
      const spriteGen = new SpriteGenerator();
      const sprites = spriteGen.generateAll();
      console.log('[Main] Sprites generated successfully');

      // Pass sprites to render system
      this.renderSystem.loadSprites(sprites);
      console.log('[Main] Sprites loaded to RenderSystem');

      this.updateLoadingProgress(0.5);

      // Generate procedural sounds
      console.log('[Main] Generating sounds...');
      const sounds = {
        shoot: await this.generateSound('shoot'),
        explosion: await this.generateSound('explosion'),
        hit: await this.generateSound('hit'),
        powerup: await this.generateSound('powerup'),
        collision: await this.generateSound('collision'),
        bgm: await this.generateBackgroundMusic(),
      };
      console.log('[Main] Sounds generated successfully');

      // Pass sounds directly to audio system
      this.audioSystem.loadSounds(sounds);
      console.log('[Main] Sounds loaded to AudioSystem');

      // Update loading progress
      this.updateLoadingProgress(1.0);
      console.log('[Main] Asset loading complete');
    } catch (error) {
      console.error('[Main] Error loading assets:', error);
      throw error;
    }

    // If you have actual image/sound files to load, use this:
    // const manifest = {
    //   images: { player: 'assets/sprites/player.png' },
    //   sounds: { shoot: 'assets/sounds/shoot.mp3' },
    // };
    // this.assetLoader.onProgress = (progress) => {
    //   this.updateLoadingProgress(progress);
    // };
    // const assets = await this.assetLoader.loadAll(manifest);
    // this.audioSystem.loadSounds(assets.sounds);
  }

  /**
   * Generate retro-style background music
   */
  async generateBackgroundMusic() {
    console.log('[Main] Generating background music...');

    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const sampleRate = audioContext.sampleRate;
      const duration = 8; // 8-second loop
      const length = sampleRate * duration;
      const buffer = audioContext.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);

      // Define a retro melody pattern (note frequencies in Hz)
      const melody = [
        { freq: 523.25, time: 0.0, duration: 0.3 },  // C5
        { freq: 659.25, time: 0.4, duration: 0.3 },  // E5
        { freq: 783.99, time: 0.8, duration: 0.3 },  // G5
        { freq: 659.25, time: 1.2, duration: 0.3 },  // E5
        { freq: 523.25, time: 1.6, duration: 0.3 },  // C5
        { freq: 392.00, time: 2.0, duration: 0.3 },  // G4
        { freq: 523.25, time: 2.4, duration: 0.6 },  // C5

        { freq: 587.33, time: 3.2, duration: 0.3 },  // D5
        { freq: 659.25, time: 3.6, duration: 0.3 },  // E5
        { freq: 783.99, time: 4.0, duration: 0.3 },  // G5
        { freq: 880.00, time: 4.4, duration: 0.3 },  // A5
        { freq: 783.99, time: 4.8, duration: 0.3 },  // G5
        { freq: 659.25, time: 5.2, duration: 0.3 },  // E5
        { freq: 587.33, time: 5.6, duration: 0.6 },  // D5

        { freq: 523.25, time: 6.4, duration: 0.3 },  // C5
        { freq: 659.25, time: 6.8, duration: 0.3 },  // E5
        { freq: 523.25, time: 7.2, duration: 0.6 },  // C5
      ];

      // Generate melody
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        let sample = 0;

        // Add each note to the mix
        for (const note of melody) {
          if (t >= note.time && t < note.time + note.duration) {
            const noteTime = t - note.time;
            const envelope = Math.max(0, 1 - noteTime / note.duration);
            sample += Math.sin(2 * Math.PI * note.freq * noteTime) * envelope * 0.3;
          }
        }

        // Add bass line (lower octave)
        const bassFreq = 130.81; // C3
        sample += Math.sin(2 * Math.PI * bassFreq * t) * 0.2 * (Math.sin(2 * Math.PI * t / 2) + 1) / 2;

        data[i] = Math.max(-1, Math.min(1, sample));
      }

      console.log('[Main] Background music generated successfully');
      return buffer;
    } catch (error) {
      console.error('[Main] Error generating background music:', error);
      throw error;
    }
  }

  /**
   * Generate procedural sound (placeholder for actual sound files)
   */
  async generateSound(type) {
    console.log(`[Main] Generating ${type} sound...`);

    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const sampleRate = audioContext.sampleRate;
      let duration, frequency, decay;

    switch (type) {
      case 'shoot':
        duration = 0.1;
        frequency = 800;
        decay = 0.05;
        break;
      case 'explosion':
        duration = 0.5;
        frequency = 100;
        decay = 0.2;
        break;
      case 'hit':
        duration = 0.15;
        frequency = 400;
        decay = 0.08;
        break;
      case 'powerup':
        duration = 0.3;
        frequency = 1000;
        decay = 0.15;
        break;
      case 'collision':
        duration = 0.2;
        frequency = 200;
        decay = 0.1;
        break;
      default:
        duration = 0.1;
        frequency = 440;
        decay = 0.05;
    }

      const length = sampleRate * duration;
      const buffer = audioContext.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const envelope = Math.exp(-t / decay);
        data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope;
      }

      console.log(`[Main] ${type} sound generated successfully`);
      return buffer;
    } catch (error) {
      console.error(`[Main] Error generating ${type} sound:`, error);
      throw error;
    }
  }

  /**
   * Start new game
   */
  startGame() {
    // Initialize game state
    this.initializeGameState();

    // Start game loop
    this.state = 'playing';
    this.gameLoop.start();

    // Resume audio context and play BGM
    this.audioSystem.resume();
    this.audioSystem.playSound('bgm', { loop: true, volume: 0.3 });
  }

  /**
   * Initialize game state
   */
  initializeGameState() {
    // Create player
    const playerX = Config.CANVAS_WIDTH / 2;
    const playerY = Config.CANVAS_HEIGHT - 100;
    this.gameState.player = new PlayerTank(playerX, playerY);

    // Create fortress at center-bottom
    const fortressX = Config.CANVAS_WIDTH / 2;
    const fortressY = Config.CANVAS_HEIGHT - 80;
    this.gameState.fortress = new Fortress(fortressX, fortressY);

    // Reset arrays
    this.gameState.enemies = [];
    this.gameState.bullets = [];

    // Create obstacles based on wave
    this.gameState.obstacles = Obstacle.createLayoutForWave(
      Config.CANVAS_WIDTH,
      Config.CANVAS_HEIGHT,
      this.gameState.wave
    );

    // Reset game stats
    this.gameState.score = this.gameState.player.score;
    this.gameState.wave = 1;
    this.gameState.lives = this.gameState.player.lives;

    // Start first wave - spawn all enemies at once
    this.spawnSystem.reset();
    const initialEnemies = this.spawnSystem.startWave(1, this.gameState.fortress);
    this.gameState.enemies = initialEnemies;

    // Update UI
    this.updateUI();
  }

  /**
   * Update game logic (called by GameLoop at fixed timestep)
   */
  update(deltaTime) {
    // Get input state
    const input = this.inputSystem.getInputState();

    // Handle pause
    if (input.keys.pause) {
      this.togglePause();
      return;
    }

    // Don't update if paused
    if (this.state === 'paused') {
      return;
    }

    // Update player
    this.updatePlayer(deltaTime, input);

    // Update fortress
    if (this.gameState.fortress) {
      this.gameState.fortress.update(deltaTime);
    }

    // Update AI system (pathfinding)
    this.aiSystem.update(deltaTime, this.gameState);

    // Update enemies
    this.updateEnemies(deltaTime);

    // Update bullets
    this.updateBullets(deltaTime);

    // Update power-ups
    this.updatePowerUps(deltaTime);

    // Check collisions
    const collisions = this.collisionSystem.checkCollisions(this.gameState);
    this.handleCollisions(collisions);

    // Update UI
    this.updateUI();

    // Check win/lose conditions
    this.checkGameState();
  }

  /**
   * Update player
   */
  updatePlayer(deltaTime, input) {
    const player = this.gameState.player;
    if (!player || !player.isAlive) return;

    // Update player with input
    player.update(deltaTime, input);

    // Try to shoot
    const currentTime = performance.now();
    const bulletData = player.tryShoot(currentTime);
    if (bulletData) {
      const bullet = this.bulletPool.acquire(
        bulletData.position,
        bulletData.velocity,
        bulletData.rotation,
        bulletData.damage,
        bulletData.owner
      );
      this.gameState.bullets.push(bullet);

      // Play shoot sound
      this.audioSystem.playShoot('player');

      // Muzzle flash effect
      this.renderSystem.createMuzzleFlash(
        bulletData.position.x,
        bulletData.position.y,
        bulletData.rotation
      );
    }
  }

  /**
   * Update enemies
   */
  updateEnemies(deltaTime) {
    const currentTime = performance.now();

    // Update existing enemies
    this.gameState.enemies.forEach((enemy) => {
      if (!enemy.isAlive) return;

      // Check line of sight to target (for shooting)
      if (enemy.target && this.gameState.player) {
        const hasLOS = this.aiSystem.checkLineOfSight(
          enemy.position,
          enemy.target,
          this.gameState.obstacles
        );
        enemy.setLineOfSight(hasLOS);
      }

      // Update enemy AI
      enemy.update(deltaTime, this.gameState);

      // Try to shoot
      const bulletData = enemy.tryShoot(currentTime);
      if (bulletData) {
        const bullet = this.bulletPool.acquire(
          bulletData.position,
          bulletData.velocity,
          bulletData.rotation,
          bulletData.damage,
          bulletData.owner
        );
        this.gameState.bullets.push(bullet);

        // Play shoot sound
        this.audioSystem.playShoot('enemy');

        // Muzzle flash effect
        this.renderSystem.createMuzzleFlash(
          bulletData.position.x,
          bulletData.position.y,
          bulletData.rotation
        );
      }
    });

    // Update spawn system (check wave completion)
    this.spawnSystem.update(deltaTime, this.gameState.enemies);

    // Remove dead enemies
    this.gameState.enemies = this.gameState.enemies.filter((e) => e.isAlive);
  }

  /**
   * Update bullets
   */
  updateBullets(deltaTime) {
    // Use bullet pool's update method
    this.bulletPool.updateAll(deltaTime, Config.CANVAS_WIDTH, Config.CANVAS_HEIGHT);

    // Sync with game state (reference pool's active bullets)
    this.gameState.bullets = this.bulletPool.getActive();
  }

  /**
   * Update power-ups
   */
  updatePowerUps(deltaTime) {
    const powerUps = this.gameState.powerUps;

    // Update each power-up
    for (let i = powerUps.length - 1; i >= 0; i--) {
      const powerUp = powerUps[i];
      powerUp.update(deltaTime);

      // Remove inactive power-ups
      if (!powerUp.isActive) {
        powerUps.splice(i, 1);
      }
    }
  }

  /**
   * Handle collision events
   */
  handleCollisions(collisions) {
    collisions.forEach((collision) => {
      switch (collision.type) {
        case 'bullet-enemy':
          // Damage enemy
          const enemyDestroyed = collision.enemy.takeDamage(collision.bullet.damage);
          collision.bullet.deactivate();

          // Play hit sound
          this.audioSystem.playHit();

          if (enemyDestroyed) {
            // Add score
            this.gameState.player.addScore(collision.enemy.getScoreValue());
            this.gameState.score = this.gameState.player.score;

            // Explosion effect
            this.renderSystem.createExplosion(
              collision.enemy.position.x,
              collision.enemy.position.y,
              Config.COLORS.ENEMY
            );

            // Play explosion sound
            this.audioSystem.playExplosion();

            // Notify spawn system
            this.spawnSystem.onEnemyDestroyed();

            // Emit event
            this.eventSystem.emit(GameEvents.ENTITY_DESTROYED, {
              type: 'enemy',
              position: collision.enemy.position,
            });
          }
          break;

        case 'bullet-player':
          // Damage player
          const playerDestroyed = collision.player.takeDamage(collision.bullet.damage);
          collision.bullet.deactivate();

          // Play hit sound
          this.audioSystem.playHit();

          if (playerDestroyed) {
            // Explosion effect
            this.renderSystem.createExplosion(
              collision.player.position.x,
              collision.player.position.y,
              Config.COLORS.PLAYER
            );

            // Play explosion sound
            this.audioSystem.playExplosion();

            // Emit event
            this.eventSystem.emit(GameEvents.PLAYER_DIED);
          }
          break;

        case 'bullet-fortress':
          // Damage fortress
          const fortressDestroyed = collision.fortress.takeDamage(collision.bullet.damage);
          collision.bullet.deactivate();

          // Play hit sound
          this.audioSystem.playHit();

          // Screen shake
          this.renderSystem.screenShake(3, 100);

          if (fortressDestroyed) {
            // Explosion effect
            this.renderSystem.createExplosion(
              collision.fortress.position.x,
              collision.fortress.position.y,
              Config.COLORS.FORTRESS
            );

            // Play explosion sound
            this.audioSystem.playExplosion();

            // Emit event
            this.eventSystem.emit(GameEvents.FORTRESS_DESTROYED);
          }
          break;

        case 'enemy-fortress':
          // Enemy colliding with fortress (ramming damage)
          collision.fortress.takeDamage(Config.BULLET.DAMAGE);
          collision.enemy.takeDamage(collision.enemy.health); // Destroy enemy

          // Explosion
          this.renderSystem.createExplosion(
            collision.enemy.position.x,
            collision.enemy.position.y,
            Config.COLORS.ENEMY
          );

          // Play explosion sound
          this.audioSystem.playExplosion();

          // Notify spawn system
          this.spawnSystem.onEnemyDestroyed();
          break;

        case 'player-boundary':
        case 'enemy-boundary':
          // Clamp to boundary
          const entity = collision.player || collision.enemy;
          this.collisionSystem.clampToBoundary(entity, {
            left: 0,
            right: Config.CANVAS_WIDTH,
            top: 0,
            bottom: Config.CANVAS_HEIGHT,
          });
          break;

        case 'bullet-boundary':
          // Deactivate bullet
          collision.bullet.deactivate();
          break;

        case 'player-obstacle':
          // Push player out of obstacle
          this.collisionSystem.resolveCollision(
            collision.player,
            collision.obstacle
          );
          break;

        case 'enemy-obstacle':
          // Push enemy out of obstacle
          this.collisionSystem.resolveCollision(
            collision.enemy,
            collision.obstacle
          );
          break;

        case 'bullet-obstacle':
          // Deactivate bullet
          collision.bullet.deactivate();
          this.audioSystem.playHit();

          // Damage destructible obstacles (walls)
          if (collision.obstacle.isDestructible) {
            const obstacleDestroyed = collision.obstacle.takeDamage(collision.bullet.damage);

            if (obstacleDestroyed) {
              // Create explosion effect
              this.renderSystem.createExplosion(
                collision.obstacle.position.x,
                collision.obstacle.position.y,
                Config.COLORS.WALL
              );

              // Play explosion sound
              this.audioSystem.playExplosion();

              // Spawn power-up at random location near destroyed wall
              const offsetX = (Math.random() - 0.5) * 100;
              const offsetY = (Math.random() - 0.5) * 100;
              const powerUp = PowerUp.createRandom(
                collision.obstacle.position.x + offsetX,
                collision.obstacle.position.y + offsetY
              );
              this.gameState.powerUps.push(powerUp);

              console.log('[Main] Wall destroyed, spawned power-up:', powerUp.type);
            }
          }
          break;

        case 'player-powerup':
          // Player collected power-up
          collision.powerUp.deactivate();

          // Apply power-up effect
          const info = collision.powerUp.getInfo();
          console.log('[Main] Power-up collected:', info.name);

          // Play pickup sound (using hit sound for now)
          this.audioSystem.playSound('hit', { volume: 0.3 });

          // Apply effect based on type
          if (info.effect.heal) {
            // Instant heal
            collision.player.heal(info.effect.heal);
          } else if (info.effect.shield) {
            // Apply shield (temporary invincibility)
            console.log('[Main] Shield effect - TODO: implement shield system');
          } else if (info.effect.speed) {
            // Speed boost
            console.log('[Main] Speed boost effect - TODO: implement timed effects');
          } else if (info.effect.bulletSpeed) {
            // Bullet speed boost
            console.log('[Main] Bullet speed boost - TODO: implement timed effects');
          } else if (info.effect.fireRate) {
            // Fire rate boost
            console.log('[Main] Fire rate boost - TODO: implement timed effects');
          } else if (info.effect.freezeEnemies) {
            // Freeze all enemies
            console.log('[Main] Freeze enemies - TODO: implement freeze effect');
          }
          break;

        case 'tank-tank':
          // Tanks colliding with each other - push them apart
          this.collisionSystem.resolveCollision(collision.tank1, collision.tank2);

          // Play collision sound
          this.audioSystem.playSound('collision', { volume: 0.5 });
          break;

        default:
          break;
      }
    });
  }

  /**
   * Check game state (win/lose conditions)
   */
  checkGameState() {
    // Check if fortress destroyed
    if (this.gameState.fortress && !this.gameState.fortress.isAlive) {
      this.gameOver();
      return;
    }

    // Check if player destroyed
    if (this.gameState.player && !this.gameState.player.isAlive) {
      const noLivesLeft = this.gameState.player.loseLife();
      this.gameState.lives = this.gameState.player.lives;

      if (!noLivesLeft) {
        // Respawn player
        this.gameState.player.respawn(
          Config.CANVAS_WIDTH / 2,
          Config.CANVAS_HEIGHT - 100
        );
      } else {
        this.gameOver();
      }
      return;
    }

    // Check if all enemies destroyed (victory condition)
    const aliveEnemies = this.gameState.enemies.filter(e => e.isAlive).length;
    const waveProgress = this.spawnSystem.getWaveProgress();

    // Debug logging
    if (aliveEnemies === 0) {
      console.log('[Main] All enemies dead! Wave progress:', waveProgress);
    }

    // Only trigger victory if wave was active and all enemies spawned and killed
    if (aliveEnemies === 0 && waveProgress.spawned > 0 && this.spawnSystem.isWaveComplete()) {
      this.victory();
    }
  }

  /**
   * Start next wave
   */
  startNextWave() {
    const nextWave = this.spawnSystem.getNextWave();
    this.gameState.wave = nextWave;
    this.spawnSystem.startWave(nextWave);

    // Emit wave started event
    this.eventSystem.emit(GameEvents.WAVE_STARTED, { wave: nextWave });
  }

  /**
   * Render game (called by GameLoop every frame)
   */
  render() {
    this.renderSystem.render(this.gameState);
  }

  /**
   * Toggle pause state
   */
  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.gameLoop.pause();
      this.showPause();
      this.eventSystem.emit(GameEvents.GAME_PAUSED);
    } else if (this.state === 'paused') {
      this.state = 'playing';
      this.gameLoop.resume();
      this.hidePause();
      this.eventSystem.emit(GameEvents.GAME_RESUMED);
      this.audioSystem.resume();
    }
  }

  /**
   * Game over
   */
  gameOver() {
    this.state = 'gameover';
    this.gameLoop.stop();

    // Check and save high score
    const score = this.gameState.player ? this.gameState.player.score : 0;
    const wave = this.gameState.wave;
    const isNewHighScore = this.highScore.checkAndSave(score, wave);

    this.showGameOver(isNewHighScore);
    this.eventSystem.emit(GameEvents.GAME_OVER);
  }

  /**
   * Restart game
   */
  restart() {
    this.hideGameOver();
    this.startGame();
  }

  /**
   * Victory - wave complete
   */
  victory() {
    console.log('[Main] Victory! Wave completed');
    this.state = 'victory';
    this.gameLoop.stop();

    this.showVictory();
    this.eventSystem.emit('WAVE_COMPLETE');
  }

  /**
   * Start next wave
   */
  nextWave() {
    this.hideVictory();

    // Increment wave
    this.gameState.wave++;

    // Heal player and fortress a bit
    if (this.gameState.player) {
      this.gameState.player.heal(50);
    }
    if (this.gameState.fortress) {
      this.gameState.fortress.heal(100);
    }

    // Clear remaining bullets
    this.gameState.bullets = [];

    // Create new obstacle layout for this wave
    this.gameState.obstacles = Obstacle.createLayoutForWave(
      Config.CANVAS_WIDTH,
      Config.CANVAS_HEIGHT,
      this.gameState.wave
    );

    // Start new wave - spawn all enemies at once
    const newEnemies = this.spawnSystem.startWave(this.gameState.wave, this.gameState.fortress);
    this.gameState.enemies = newEnemies;

    // Resume game
    this.state = 'playing';
    this.gameLoop.start();
  }

  /**
   * Update UI elements
   */
  updateUI() {
    if (this.ui.score && this.gameState.player) {
      this.ui.score.textContent = this.gameState.player.score;
    }
    if (this.ui.wave) {
      this.ui.wave.textContent = this.gameState.wave;
    }
    if (this.ui.enemies) {
      const aliveEnemies = this.gameState.enemies.filter(e => e.isAlive).length;
      this.ui.enemies.textContent = aliveEnemies;
    }
    if (this.ui.playerHealth && this.gameState.player) {
      const percent = this.gameState.player.getHealthPercent() * 100;
      this.ui.playerHealth.style.width = `${Math.max(0, percent)}%`;
    }
    if (this.ui.fortressHealth && this.gameState.fortress) {
      const percent = this.gameState.fortress.getHealthPercent() * 100;
      this.ui.fortressHealth.style.width = `${Math.max(0, percent)}%`;
    }
  }

  /**
   * Update loading progress
   */
  updateLoadingProgress(progress) {
    const progressBar = document.getElementById('loading-progress');
    if (progressBar) {
      progressBar.style.width = `${progress * 100}%`;
    }
  }

  /**
   * Show/hide UI screens
   */
  showLoading() {
    if (this.ui.loading) {
      this.ui.loading.classList.add('active');
      console.log('[Main] Loading screen shown');
    }
  }

  hideLoading() {
    if (this.ui.loading) {
      this.ui.loading.classList.remove('active');
      console.log('[Main] Loading screen hidden');
    }
  }

  showGameOver(isNewHighScore = false) {
    if (this.ui.gameOver) {
      this.ui.gameOver.classList.add('active');
      if (this.ui.finalScore && this.gameState.player) {
        this.ui.finalScore.textContent = this.gameState.player.score;
      }
      if (this.ui.finalWave) {
        this.ui.finalWave.textContent = this.gameState.wave;
      }
      if (this.ui.highScoreDisplay) {
        this.ui.highScoreDisplay.textContent = this.highScore.getScore();
      }
      if (this.ui.highScoreMessage) {
        this.ui.highScoreMessage.textContent = isNewHighScore ? 'NEW HIGH SCORE!' : '';
        this.ui.highScoreMessage.style.display = isNewHighScore ? 'block' : 'none';
      }
    }
  }

  hideGameOver() {
    if (this.ui.gameOver) this.ui.gameOver.classList.remove('active');
  }

  showVictory() {
    console.log('[Main] Showing victory screen');
    if (this.ui.victory) {
      this.ui.victory.classList.remove('hidden');
      console.log('[Main] Victory screen class removed');
      if (this.ui.victoryScore && this.gameState.player) {
        this.ui.victoryScore.textContent = this.gameState.player.score;
      }
      if (this.ui.victoryWave) {
        this.ui.victoryWave.textContent = this.gameState.wave;
      }
    } else {
      console.error('[Main] Victory UI element not found!');
    }
  }

  hideVictory() {
    if (this.ui.victory) this.ui.victory.classList.add('hidden');
  }

  showPause() {
    if (this.ui.pause) this.ui.pause.classList.add('active');
  }

  hidePause() {
    if (this.ui.pause) this.ui.pause.classList.remove('active');
  }

  /**
   * Bind UI button events
   */
  bindUIEvents() {
    if (this.ui.restartBtn) {
      this.ui.restartBtn.addEventListener('click', () => this.restart());
    }
    if (this.ui.resumeBtn) {
      this.ui.resumeBtn.addEventListener('click', () => this.togglePause());
    }
    if (this.ui.nextWaveBtn) {
      this.ui.nextWaveBtn.addEventListener('click', () => this.nextWave());
    }
    if (this.ui.volumeSlider) {
      this.ui.volumeSlider.addEventListener('input', (e) => {
        const volume = e.target.value / 100;
        this.audioSystem.setMasterVolume(volume);
      });
    }
    if (this.ui.muteBtn) {
      this.ui.muteBtn.addEventListener('click', () => {
        const isMuted = this.audioSystem.toggleMute();
        this.ui.muteBtn.textContent = isMuted ? 'Unmute' : 'Mute';
      });
    }
  }

  /**
   * Setup global event listeners
   */
  setupEventListeners() {
    // Handle window blur/focus
    window.addEventListener('blur', () => {
      if (this.state === 'playing') {
        this.togglePause();
      }
    });

    // Handle visibility change
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.state === 'playing') {
        this.togglePause();
      }
    });
  }

  /**
   * Clean up resources
   */
  dispose() {
    this.gameLoop.stop();
    this.inputSystem.dispose();
    this.audioSystem.dispose();
  }
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
  try {
    const game = new Game();

    // Make game accessible for debugging
    if (Config.DEBUG.ENABLED) {
      window.game = game;
    }
  } catch (error) {
    console.error('Failed to start game:', error);
  }
});
