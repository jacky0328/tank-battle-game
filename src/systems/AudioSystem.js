/**
 * AudioSystem - Web Audio API sound management
 * Handles sound playback with pooling and volume control
 */

import { Config } from '../utils/Config.js';

export class AudioSystem {
  constructor() {
    // Audio context
    this.audioContext = null;
    this.masterGain = null;

    // Loaded sound buffers
    this.sounds = {};

    // Active sound sources for cleanup
    this.activeSources = new Set();

    // Volume settings
    this.masterVolume = 0.5;
    this.sfxVolume = 0.7;
    this.musicVolume = 0.3;

    // Mute state
    this.isMuted = false;
  }

  /**
   * Initialize audio context (must be called after user interaction)
   */
  initialize() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.connect(this.audioContext.destination);
      this.masterGain.gain.value = this.masterVolume;

      // Resume context if suspended (browser autoplay policy)
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }

      return true;
    } catch (error) {
      console.error('Failed to initialize audio:', error);
      return false;
    }
  }

  /**
   * Load sound buffers from AssetLoader
   * @param {Object} soundBuffers - {key: AudioBuffer}
   */
  loadSounds(soundBuffers) {
    this.sounds = soundBuffers;
  }

  /**
   * Play a sound effect
   * @param {string} soundKey - Key of sound to play
   * @param {Object} options - {volume, loop, rate}
   */
  playSound(soundKey, options = {}) {
    if (!this.audioContext || this.isMuted) return null;
    if (!this.sounds[soundKey]) {
      console.warn(`Sound not found: ${soundKey}`);
      return null;
    }

    try {
      // Create source
      const source = this.audioContext.createBufferSource();
      source.buffer = this.sounds[soundKey];

      // Create gain node for volume control
      const gainNode = this.audioContext.createGain();
      const volume = (options.volume !== undefined ? options.volume : 1.0) * this.sfxVolume;
      gainNode.gain.value = volume;

      // Set playback rate (pitch)
      if (options.rate) {
        source.playbackRate.value = options.rate;
      }

      // Set loop
      if (options.loop) {
        source.loop = true;
      }

      // Connect nodes
      source.connect(gainNode);
      gainNode.connect(this.masterGain);

      // Play
      source.start(0);

      // Track active source
      this.activeSources.add(source);

      // Clean up when done
      source.onended = () => {
        this.activeSources.delete(source);
        source.disconnect();
        gainNode.disconnect();
      };

      return source;
    } catch (error) {
      console.error(`Error playing sound ${soundKey}:`, error);
      return null;
    }
  }

  /**
   * Stop a specific sound source
   */
  stopSound(source) {
    if (source) {
      try {
        source.stop();
      } catch (e) {
        // Already stopped
      }
    }
  }

  /**
   * Stop all active sounds
   */
  stopAll() {
    this.activeSources.forEach((source) => {
      try {
        source.stop();
      } catch (e) {
        // Already stopped
      }
    });
    this.activeSources.clear();
  }

  /**
   * Play shoot sound
   */
  playShoot(owner = 'player') {
    const pitch = owner === 'player' ? 1.0 : 0.8;
    return this.playSound('shoot', { volume: 0.3, rate: pitch });
  }

  /**
   * Play explosion sound
   */
  playExplosion() {
    return this.playSound('explosion', { volume: 0.5 });
  }

  /**
   * Play hit sound
   */
  playHit() {
    return this.playSound('hit', { volume: 0.4 });
  }

  /**
   * Play power-up sound
   */
  playPowerUp() {
    return this.playSound('powerup', { volume: 0.4, rate: 1.2 });
  }

  /**
   * Set master volume
   * @param {number} volume - 0.0 to 1.0
   */
  setMasterVolume(volume) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.masterGain) {
      this.masterGain.gain.value = this.masterVolume;
    }
  }

  /**
   * Set SFX volume
   * @param {number} volume - 0.0 to 1.0
   */
  setSFXVolume(volume) {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
  }

  /**
   * Toggle mute
   */
  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.isMuted ? 0 : this.masterVolume;
    }
    return this.isMuted;
  }

  /**
   * Set mute state
   */
  setMute(muted) {
    this.isMuted = muted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.isMuted ? 0 : this.masterVolume;
    }
  }

  /**
   * Resume audio context (needed for browser autoplay policy)
   */
  resume() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      return this.audioContext.resume();
    }
    return Promise.resolve();
  }

  /**
   * Get audio context state
   */
  getState() {
    return this.audioContext ? this.audioContext.state : 'closed';
  }

  /**
   * Clean up audio resources
   */
  dispose() {
    this.stopAll();

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    this.sounds = {};
    this.masterGain = null;
  }
}
