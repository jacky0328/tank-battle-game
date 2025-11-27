/**
 * AssetLoader - Async asset loading with progress tracking
 * Loads images and sounds with progress callbacks
 */

export class AssetLoader {
  constructor() {
    this.onProgress = null; // Callback: (progress) => {} where progress is 0-1
    this.onComplete = null; // Callback: (assets) => {}
  }

  /**
   * Load all assets from manifest
   * @param {Object} manifest - { images: {key: path}, sounds: {key: path} }
   * @returns {Promise<Object>} - { images: {key: HTMLImageElement}, sounds: {key: AudioBuffer} }
   */
  async loadAll(manifest) {
    const assets = {
      images: {},
      sounds: {},
    };

    // Count total assets
    const imageKeys = Object.keys(manifest.images || {});
    const soundKeys = Object.keys(manifest.sounds || {});
    const total = imageKeys.length + soundKeys.length;
    let loaded = 0;

    // Update progress
    const updateProgress = () => {
      loaded++;
      if (this.onProgress) {
        this.onProgress(loaded / total);
      }
    };

    // Load images
    const imagePromises = imageKeys.map(async (key) => {
      const img = await this.loadImage(manifest.images[key]);
      assets.images[key] = img;
      updateProgress();
    });

    // Load sounds
    const soundPromises = soundKeys.map(async (key) => {
      const buffer = await this.loadSound(manifest.sounds[key]);
      assets.sounds[key] = buffer;
      updateProgress();
    });

    // Wait for all assets
    await Promise.all([...imagePromises, ...soundPromises]);

    if (this.onComplete) {
      this.onComplete(assets);
    }

    return assets;
  }

  /**
   * Load a single image
   * @param {string} path - Path to image file
   * @returns {Promise<HTMLImageElement>}
   */
  loadImage(path) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load image: ${path}`));
      img.src = path;
    });
  }

  /**
   * Load a single sound and decode to AudioBuffer
   * @param {string} path - Path to audio file
   * @returns {Promise<AudioBuffer>}
   */
  async loadSound(path) {
    try {
      const response = await fetch(path);
      if (!response.ok) {
        throw new Error(`Failed to fetch sound: ${path}`);
      }
      const arrayBuffer = await response.arrayBuffer();

      // Decode audio data
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

      return audioBuffer;
    } catch (error) {
      console.error(`Error loading sound ${path}:`, error);
      throw error;
    }
  }

  /**
   * Get current progress (0-1)
   */
  getProgress() {
    // This would need to track state, simplified for now
    return 0;
  }
}
