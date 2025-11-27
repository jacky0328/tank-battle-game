/**
 * InputSystem - Keyboard and mouse input handling
 * Captures and processes player input
 */

import { Config } from '../utils/Config.js';

export class InputSystem {
  constructor(canvas) {
    this.canvas = canvas;

    // Input state
    this.keys = new Set(); // Currently pressed keys
    this.mouse = {
      x: 0,
      y: 0,
      leftButton: false,
      rightButton: false,
    };

    // Edge-triggered keys (only fire once per press)
    this.pausePressed = false;

    // Bind event handlers
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleMouseDown = this.handleMouseDown.bind(this);
    this.handleMouseUp = this.handleMouseUp.bind(this);
    this.handleContextMenu = this.handleContextMenu.bind(this);
  }

  /**
   * Initialize input listeners
   */
  initialize() {
    // Keyboard events
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);

    // Mouse events
    this.canvas.addEventListener('mousemove', this.handleMouseMove);
    this.canvas.addEventListener('mousedown', this.handleMouseDown);
    this.canvas.addEventListener('mouseup', this.handleMouseUp);
    this.canvas.addEventListener('contextmenu', this.handleContextMenu);
  }

  /**
   * Clean up event listeners
   */
  dispose() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.canvas.removeEventListener('mousemove', this.handleMouseMove);
    this.canvas.removeEventListener('mousedown', this.handleMouseDown);
    this.canvas.removeEventListener('mouseup', this.handleMouseUp);
    this.canvas.removeEventListener('contextmenu', this.handleContextMenu);
  }

  /**
   * Handle key down
   */
  handleKeyDown(e) {
    this.keys.add(e.code);

    // Prevent default for game keys
    if (this.isGameKey(e.code)) {
      e.preventDefault();
    }
  }

  /**
   * Handle key up
   */
  handleKeyUp(e) {
    this.keys.delete(e.code);

    // Reset edge-triggered keys
    if (Config.KEYS.PAUSE.includes(e.code)) {
      this.pausePressed = false;
    }
  }

  /**
   * Handle mouse move
   */
  handleMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = e.clientX - rect.left;
    this.mouse.y = e.clientY - rect.top;
  }

  /**
   * Handle mouse down
   */
  handleMouseDown(e) {
    if (e.button === 0) {
      this.mouse.leftButton = true;
    } else if (e.button === 2) {
      this.mouse.rightButton = true;
    }
    e.preventDefault();
  }

  /**
   * Handle mouse up
   */
  handleMouseUp(e) {
    if (e.button === 0) {
      this.mouse.leftButton = false;
    } else if (e.button === 2) {
      this.mouse.rightButton = false;
    }
  }

  /**
   * Prevent context menu on right click
   */
  handleContextMenu(e) {
    e.preventDefault();
  }

  /**
   * Check if key is a game control key
   */
  isGameKey(code) {
    return (
      Config.KEYS.UP.includes(code) ||
      Config.KEYS.DOWN.includes(code) ||
      Config.KEYS.LEFT.includes(code) ||
      Config.KEYS.RIGHT.includes(code) ||
      Config.KEYS.SHOOT.includes(code) ||
      Config.KEYS.PAUSE.includes(code)
    );
  }

  /**
   * Get current input state
   */
  getInputState() {
    const state = {
      keys: {
        up: Config.KEYS.UP.some((k) => this.keys.has(k)),
        down: Config.KEYS.DOWN.some((k) => this.keys.has(k)),
        left: Config.KEYS.LEFT.some((k) => this.keys.has(k)),
        right: Config.KEYS.RIGHT.some((k) => this.keys.has(k)),
        shoot: Config.KEYS.SHOOT.some((k) => this.keys.has(k)) || this.mouse.leftButton,
        pause: false, // Edge-triggered
      },
      mouse: {
        x: this.mouse.x,
        y: this.mouse.y,
        leftButton: this.mouse.leftButton,
        rightButton: this.mouse.rightButton,
      },
    };

    // Handle edge-triggered pause
    if (Config.KEYS.PAUSE.some((k) => this.keys.has(k)) && !this.pausePressed) {
      state.keys.pause = true;
      this.pausePressed = true;
    }

    return state;
  }
}
