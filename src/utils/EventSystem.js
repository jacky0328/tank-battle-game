/**
 * EventSystem - Simple event emitter for decoupled communication
 * Allows systems to communicate without direct references
 */

export class EventSystem {
  constructor() {
    this.events = new Map(); // Map<eventName, Set<callback>>
  }

  /**
   * Register event listener
   * @param {string} eventName - Name of event to listen for
   * @param {Function} callback - Function to call when event fires
   */
  on(eventName, callback) {
    if (!this.events.has(eventName)) {
      this.events.set(eventName, new Set());
    }
    this.events.get(eventName).add(callback);
  }

  /**
   * Unregister event listener
   * @param {string} eventName - Name of event
   * @param {Function} callback - Callback to remove
   */
  off(eventName, callback) {
    if (this.events.has(eventName)) {
      this.events.get(eventName).delete(callback);
    }
  }

  /**
   * Emit event to all listeners
   * @param {string} eventName - Name of event to emit
   * @param {*} data - Data to pass to listeners
   */
  emit(eventName, data) {
    if (this.events.has(eventName)) {
      this.events.get(eventName).forEach((callback) => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${eventName}:`, error);
        }
      });
    }
  }

  /**
   * Remove all listeners for an event
   * @param {string} eventName - Name of event to clear
   */
  clear(eventName) {
    if (eventName) {
      this.events.delete(eventName);
    } else {
      this.events.clear();
    }
  }

  /**
   * Check if event has listeners
   * @param {string} eventName
   * @returns {boolean}
   */
  hasListeners(eventName) {
    return this.events.has(eventName) && this.events.get(eventName).size > 0;
  }
}

// Standard game events (documentation)
export const GameEvents = {
  // Entity events
  ENTITY_DAMAGED: 'entity:damaged',
  ENTITY_DESTROYED: 'entity:destroyed',

  // Wave events
  WAVE_COMPLETED: 'wave:completed',
  WAVE_STARTED: 'wave:started',

  // Combat events
  PLAYER_SHOOT: 'player:shoot',
  ENEMY_SHOOT: 'enemy:shoot',

  // Game state events
  FORTRESS_DESTROYED: 'fortress:destroyed',
  PLAYER_DIED: 'player:died',
  GAME_OVER: 'game:over',
  GAME_PAUSED: 'game:paused',
  GAME_RESUMED: 'game:resumed',

  // Score events
  SCORE_CHANGED: 'score:changed',
};
