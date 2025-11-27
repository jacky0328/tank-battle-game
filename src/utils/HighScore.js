/**
 * HighScore - LocalStorage persistence for high scores
 * Manages saving and loading high score data
 */

const STORAGE_KEY = 'tankBattleHighScore';

export class HighScore {
  constructor() {
    this.highScore = this.load();
    this.highWave = this.loadWave();
  }

  /**
   * Load high score from LocalStorage
   * @returns {number}
   */
  load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        return data.score || 0;
      }
    } catch (error) {
      console.error('Failed to load high score:', error);
    }
    return 0;
  }

  /**
   * Load high wave from LocalStorage
   * @returns {number}
   */
  loadWave() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        return data.wave || 1;
      }
    } catch (error) {
      console.error('Failed to load high wave:', error);
    }
    return 1;
  }

  /**
   * Save high score to LocalStorage
   * @param {number} score
   * @param {number} wave
   */
  save(score, wave) {
    try {
      const data = {
        score,
        wave,
        date: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      this.highScore = score;
      this.highWave = wave;
    } catch (error) {
      console.error('Failed to save high score:', error);
    }
  }

  /**
   * Check if score is a new high score and save if so
   * @param {number} score
   * @param {number} wave
   * @returns {boolean} - True if new high score
   */
  checkAndSave(score, wave) {
    if (score > this.highScore) {
      this.save(score, wave);
      return true;
    }
    return false;
  }

  /**
   * Get current high score
   * @returns {number}
   */
  getScore() {
    return this.highScore;
  }

  /**
   * Get high wave
   * @returns {number}
   */
  getWave() {
    return this.highWave;
  }

  /**
   * Reset high score
   */
  reset() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      this.highScore = 0;
      this.highWave = 1;
    } catch (error) {
      console.error('Failed to reset high score:', error);
    }
  }
}
