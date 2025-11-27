/**
 * GameLoop - Main game loop using RequestAnimationFrame
 * Handles fixed timestep physics and variable rendering
 */

import { Config } from '../utils/Config.js';

export class GameLoop {
  constructor(updateCallback, renderCallback) {
    this.updateCallback = updateCallback; // Called for game logic
    this.renderCallback = renderCallback; // Called for rendering

    this.isRunning = false;
    this.isPaused = false;

    this.lastTime = 0;
    this.accumulatedTime = 0;
    this.fixedTimeStep = Config.FRAME_TIME; // 16.67ms for 60fps

    // FPS tracking
    this.fps = 60;
    this.frameCount = 0;
    this.lastFpsUpdate = 0;

    // Request ID for cancellation
    this.requestId = null;

    // Bind loop to this context
    this.loop = this.loop.bind(this);
  }

  /**
   * Start the game loop
   */
  start() {
    if (!this.isRunning) {
      this.isRunning = true;
      this.lastTime = performance.now();
      this.requestId = requestAnimationFrame(this.loop);
    }
  }

  /**
   * Stop the game loop
   */
  stop() {
    this.isRunning = false;
    if (this.requestId) {
      cancelAnimationFrame(this.requestId);
      this.requestId = null;
    }
  }

  /**
   * Pause the game loop (stops updates but not rendering)
   */
  pause() {
    this.isPaused = true;
  }

  /**
   * Resume the game loop
   */
  resume() {
    this.isPaused = false;
    this.lastTime = performance.now(); // Reset to prevent time jump
  }

  /**
   * Toggle pause state
   */
  togglePause() {
    if (this.isPaused) {
      this.resume();
    } else {
      this.pause();
    }
  }

  /**
   * Main game loop - called every frame by RAF
   */
  loop(currentTime) {
    if (!this.isRunning) {
      return;
    }

    // Calculate delta time
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // Update FPS counter
    this.updateFPS(currentTime, deltaTime);

    // Warn if frame time exceeds budget
    if (deltaTime > Config.PERFORMANCE.MAX_FRAME_TIME) {
      console.warn(`Frame time exceeded budget: ${deltaTime.toFixed(2)}ms`);
    }

    // Fixed timestep update (only if not paused)
    if (!this.isPaused) {
      this.accumulatedTime += deltaTime;

      // Clamp accumulated time to prevent spiral of death
      if (this.accumulatedTime > 100) {
        this.accumulatedTime = 100;
      }

      // Update game logic at fixed intervals
      while (this.accumulatedTime >= this.fixedTimeStep) {
        if (this.updateCallback) {
          this.updateCallback(this.fixedTimeStep);
        }
        this.accumulatedTime -= this.fixedTimeStep;
      }
    }

    // Always render (even when paused)
    if (this.renderCallback) {
      this.renderCallback();
    }

    // Continue loop
    this.requestId = requestAnimationFrame(this.loop);
  }

  /**
   * Update FPS counter
   */
  updateFPS(currentTime, deltaTime) {
    this.frameCount++;

    if (currentTime - this.lastFpsUpdate >= 1000) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.lastFpsUpdate = currentTime;

      // Update FPS display if debug mode enabled
      if (Config.DEBUG.SHOW_FPS) {
        const fpsElement = document.getElementById('fps-value');
        if (fpsElement) {
          fpsElement.textContent = this.fps;
        }
      }
    }
  }

  /**
   * Get current FPS
   */
  getFrameRate() {
    return this.fps;
  }
}
