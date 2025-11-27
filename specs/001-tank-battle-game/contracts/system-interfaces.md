# System Interfaces Contract: Tank Battle Game

**Date**: 2025-11-25
**Feature**: Tank Battle Game
**Branch**: 001-tank-battle-game

## Overview

This document defines the interfaces (contracts) between game systems. Since this is a client-side single-player game with no backend API, these contracts represent the communication protocols between JavaScript modules. All systems must adhere to these interfaces to maintain modularity (Constitution Principle I).

## Component Interface Contracts

All game components (entities) must implement the following base interface:

### IGameEntity Interface

```javascript
/**
 * Base interface for all game entities
 * All components must implement these methods
 */
interface IGameEntity {
  // Required properties
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  active: boolean;

  // Required methods
  update(deltaTime: number): void;
  getBounds(): Rectangle;
  isActive(): boolean;
}

/**
 * Rectangle for collision detection (AABB)
 */
interface Rectangle {
  x: number;      // Top-left X
  y: number;      // Top-left Y
  width: number;  // Width
  height: number; // Height
}
```

**Contract Guarantees**:
- `update(deltaTime)` will be called exactly once per frame at 60fps (16.67ms intervals)
- `getBounds()` must return current position and size (no caching allowed, must reflect current state)
- `active` property determines if entity participates in game logic (inactive entities skipped)

---

### IDrawable Interface

```javascript
/**
 * Interface for entities that can be rendered
 */
interface IDrawable extends IGameEntity {
  // Required additional properties
  sprite: HTMLImageElement;
  rotation: number;  // Radians

  // Required additional methods
  draw(ctx: CanvasRenderingContext2D): void;
}
```

**Contract Guarantees**:
- `draw(ctx)` will be called once per frame after all `update()` calls complete
- `sprite` must be loaded and ready before `draw()` is called (loaded during game initialization)
- `rotation` in radians, clockwise from right (0 = facing right, π/2 = facing down)

---

### IDamageable Interface

```javascript
/**
 * Interface for entities that can take damage
 */
interface IDamageable extends IGameEntity {
  // Required additional properties
  health: number;
  maxHealth: number;

  // Required additional methods
  takeDamage(amount: number): boolean;  // Returns true if destroyed
  getHealthPercent(): number;           // Returns health/maxHealth [0-1]
  isAlive(): boolean;                   // Returns health > 0
}
```

**Contract Guarantees**:
- `takeDamage()` returns `true` if entity destroyed (health <= 0), `false` otherwise
- `health` never exceeds `maxHealth`
- `health` never goes below 0 (clamped to 0)

---

### IAIControlled Interface

```javascript
/**
 * Interface for entities with AI behavior
 */
interface IAIControlled extends IGameEntity {
  // Required additional methods
  updateAI(deltaTime: number, gameState: IGameState): void;
}
```

**Contract Guarantees**:
- `updateAI()` called before entity `update()` each frame
- `gameState` provides read-only access to player, fortress, obstacles for decision-making
- AI must not directly modify other entities (only through damage/collision systems)

---

## System Interface Contracts

### 1. GameLoop System

**Purpose**: Main game loop using RequestAnimationFrame, coordinates all system updates

**Interface**:
```javascript
interface IGameLoop {
  start(): void;
  stop(): void;
  pause(): void;
  resume(): void;
  getFrameRate(): number;
}
```

**Contract**:
- **Input**: None (self-driven)
- **Output**: Calls `update(deltaTime)` on all systems at 60fps
- **Guarantees**:
  - `deltaTime` always passed in milliseconds
  - Systems called in fixed order: Input → AI → Physics → Collision → Spawn → Render
  - Frame rate monitored, logs warning if drops below 55fps
  - Loop paused when tab loses focus (visibility API)

**Usage**:
```javascript
const gameLoop = new GameLoop(gameState);
gameLoop.start();  // Begin main loop
```

---

### 2. InputSystem

**Purpose**: Captures keyboard and mouse input, translates to game commands

**Interface**:
```javascript
interface IInputSystem {
  initialize(canvas: HTMLCanvasElement): void;
  getInputState(): IInputState;
  dispose(): void;
}

interface IInputState {
  keys: {
    up: boolean;      // W or Arrow Up
    down: boolean;    // S or Arrow Down
    left: boolean;    // A or Arrow Left
    right: boolean;   // D or Arrow Right
    shoot: boolean;   // Spacebar
    pause: boolean;   // ESC (edge-triggered)
  };
  mouse: {
    x: number;        // Canvas-relative X
    y: number;        // Canvas-relative Y
    leftButton: boolean;
    rightButton: boolean;
  };
}
```

**Contract**:
- **Input**: Browser keyboard/mouse events
- **Output**: `IInputState` object reflecting current input
- **Guarantees**:
  - Input state updated before `PlayerTank.update()` called
  - Mouse coordinates relative to canvas top-left (0, 0)
  - Edge-triggered keys (pause) only trigger once per press (not held)
  - Level-triggered keys (movement) trigger continuously while held
  - All event listeners cleaned up on `dispose()`

**Usage**:
```javascript
const inputSystem = new InputSystem();
inputSystem.initialize(canvas);
const input = inputSystem.getInputState();
player.handleInput(input);
```

---

### 3. RenderSystem

**Purpose**: Draws all game entities to canvas

**Interface**:
```javascript
interface IRenderSystem {
  render(ctx: CanvasRenderingContext2D, entities: IDrawable[], uiData: IUIData): void;
  clear(ctx: CanvasRenderingContext2D): void;
}

interface IUIData {
  score: number;
  waveNumber: number;
  playerHealth: number;
  playerHealthMax: number;
  fortressHealth: number;
  fortressHealthMax: number;
  fps: number;
}
```

**Contract**:
- **Input**: Canvas context, array of drawable entities, UI data
- **Output**: Rendered frame on canvas
- **Guarantees**:
  - Canvas cleared before each frame (solid background color)
  - Entities drawn in order: obstacles → fortress → tanks → bullets → UI
  - UI always drawn on top (HUD overlay)
  - All drawing operations complete within 10ms (leaves 6ms for logic in 16ms frame)
  - No DOM manipulation (canvas only)

**Usage**:
```javascript
const renderSystem = new RenderSystem();
renderSystem.clear(ctx);
renderSystem.render(ctx, allEntities, uiData);
```

---

### 4. CollisionSystem

**Purpose**: Detects collisions between entities and resolves them

**Interface**:
```javascript
interface ICollisionSystem {
  checkAll(entities: ICollisionData): ICollisionResult[];
}

interface ICollisionData {
  playerBullets: Bullet[];
  enemyBullets: Bullet[];
  player: PlayerTank;
  enemies: EnemyTank[];
  obstacles: Obstacle[];
  fortress: Fortress;
}

interface ICollisionResult {
  type: 'bullet-tank' | 'bullet-obstacle' | 'bullet-fortress' | 'tank-obstacle';
  entityA: IGameEntity;
  entityB: IGameEntity;
  resolved: boolean;  // Was collision handled
}
```

**Contract**:
- **Input**: All entities that can collide
- **Output**: Array of collision results
- **Guarantees**:
  - Uses AABB (Axis-Aligned Bounding Box) algorithm
  - No false negatives (will not miss collisions)
  - Max 0.1% false positives acceptable (due to AABB vs pixel-perfect)
  - Collision resolution order: bullets first, then tanks
  - Each collision handled exactly once per frame
  - Execution time < 2ms per frame (with 20 entities)

**Usage**:
```javascript
const collisionSystem = new CollisionSystem();
const collisions = collisionSystem.checkAll({
  playerBullets,
  enemyBullets,
  player,
  enemies,
  obstacles,
  fortress
});

for (const collision of collisions) {
  // Handle collision (damage, deactivate, etc.)
}
```

---

### 5. AudioSystem

**Purpose**: Plays sound effects using Web Audio API

**Interface**:
```javascript
interface IAudioSystem {
  initialize(): Promise<void>;
  play(soundName: string, volume?: number): void;
  setMasterVolume(volume: number): void;
  getMasterVolume(): number;
}
```

**Contract**:
- **Input**: Sound name (key) and optional volume [0-1]
- **Output**: Audio playback
- **Guarantees**:
  - All sounds preloaded during `initialize()`
  - Playback latency < 50ms (Web Audio API AudioBuffer)
  - Concurrent playback supported (up to 32 simultaneous sounds)
  - Graceful degradation if audio context blocked (Chrome autoplay policy)
  - Volume [0-1] where 0 = mute, 1 = full volume

**Available Sounds**:
```javascript
{
  'shoot': 'sounds/shoot.mp3',
  'explosion': 'sounds/explosion.mp3',
  'hit-wall': 'sounds/hit-wall.mp3',
  'game-over': 'sounds/game-over.mp3'
}
```

**Usage**:
```javascript
const audioSystem = new AudioSystem();
await audioSystem.initialize();
audioSystem.play('shoot', 0.8);  // Play at 80% volume
```

---

### 6. SpawnSystem

**Purpose**: Manages enemy spawning based on wave parameters

**Interface**:
```javascript
interface ISpawnSystem {
  update(deltaTime: number, wave: Wave): EnemyTank | null;
}
```

**Contract**:
- **Input**: Delta time and current wave configuration
- **Output**: New EnemyTank instance or null (if not time to spawn)
- **Guarantees**:
  - Returns enemy only when spawn interval elapsed
  - Enemy spawned at random X position in top 20% of screen
  - Enemy difficulty scales with wave.difficultyMultiplier
  - Max 10 enemies alive simultaneously (returns null if limit reached)
  - Spawn locations checked to avoid spawning inside obstacles

**Usage**:
```javascript
const spawnSystem = new SpawnSystem(canvas.width, canvas.height);
const newEnemy = spawnSystem.update(deltaTime, currentWave);
if (newEnemy) {
  enemies.push(newEnemy);
}
```

---

### 7. AISystem

**Purpose**: Controls enemy AI behavior (pathfinding, targeting, shooting)

**Interface**:
```javascript
interface IAISystem {
  updateAll(deltaTime: number, enemies: EnemyTank[], gameState: IAIGameState): void;
}

interface IAIGameState {
  player: PlayerTank;
  fortress: Fortress;
  obstacles: Obstacle[];
  canvasWidth: number;
  canvasHeight: number;
}
```

**Contract**:
- **Input**: Enemy tanks and game state
- **Output**: Updates enemy positions, rotations, and shoots bullets
- **Guarantees**:
  - Pathfinding recalculated every 500ms per enemy (not every frame)
  - A* pathfinding with grid discretization (battlefield divided into 20x20 cells)
  - Line-of-sight check before shooting (raycast to detect walls)
  - Enemies prioritize player if in detectionRange (200px), otherwise move to fortress
  - All AI logic completes in <3ms per frame (for 10 enemies)

**Usage**:
```javascript
const aiSystem = new AISystem();
aiSystem.updateAll(deltaTime, enemies, {
  player,
  fortress,
  obstacles,
  canvasWidth: canvas.width,
  canvasHeight: canvas.height
});
```

---

## Event System Contract

**Purpose**: Decouple systems via event-driven communication

**Interface**:
```javascript
interface IEventSystem {
  on(eventName: string, callback: Function): void;
  off(eventName: string, callback: Function): void;
  emit(eventName: string, data?: any): void;
}
```

**Standard Events**:
```javascript
// Fired when entity takes damage
'entity:damaged' → { entity: IGameEntity, damage: number }

// Fired when entity destroyed
'entity:destroyed' → { entity: IGameEntity, pointValue: number }

// Fired when wave completed
'wave:completed' → { waveNumber: number }

// Fired when new wave starts
'wave:started' → { waveNumber: number, enemyCount: number }

// Fired when player shoots
'player:shoot' → { x: number, y: number, rotation: number }

// Fired when enemy shoots
'enemy:shoot' → { enemyId: string, x: number, y: number, rotation: number }

// Fired when fortress destroyed
'fortress:destroyed' → { }

// Fired when player dies
'player:died' → { livesRemaining: number }

// Fired when game over
'game:over' → { score: number, waveNumber: number }
```

**Contract Guarantees**:
- Events emitted synchronously in same frame as action
- Multiple listeners supported per event
- Listeners execute in registration order
- Event data immutable (listeners cannot modify)
- All listeners must complete in <1ms combined

**Usage**:
```javascript
// Register listener
eventSystem.on('entity:destroyed', (data) => {
  if (data.entity instanceof EnemyTank) {
    audioSystem.play('explosion');
    player.addScore(data.pointValue);
  }
});

// Emit event
eventSystem.emit('entity:destroyed', {
  entity: enemy,
  pointValue: 100
});
```

---

## Asset Loading Contract

**Purpose**: Asynchronous asset loading with progress tracking

**Interface**:
```javascript
interface IAssetLoader {
  loadAll(assetManifest: IAssetManifest): Promise<ILoadedAssets>;
  getProgress(): number;  // Returns [0-1]
}

interface IAssetManifest {
  images: { [key: string]: string };  // key → path
  sounds: { [key: string]: string };  // key → path
}

interface ILoadedAssets {
  images: { [key: string]: HTMLImageElement };
  sounds: { [key: string]: AudioBuffer };
}
```

**Contract**:
- **Input**: Asset manifest (paths to all assets)
- **Output**: Promise resolving to loaded assets
- **Guarantees**:
  - All assets loaded before promise resolves
  - Progress updates at least once per asset (for progress bar)
  - Failed assets retry once, then throw error with details
  - Images converted to HTMLImageElement
  - Sounds decoded to AudioBuffer (ready for Web Audio API)
  - Total load time <3 seconds for ~170KB assets

**Asset Manifest Example**:
```javascript
const manifest = {
  images: {
    'player-tank': 'src/assets/images/player-tank.png',
    'enemy-tank': 'src/assets/images/enemy-tank.png',
    'fortress': 'src/assets/images/fortress.png',
    'wall': 'src/assets/images/wall.png',
    'river': 'src/assets/images/river.png'
  },
  sounds: {
    'shoot': 'src/assets/sounds/shoot.mp3',
    'explosion': 'src/assets/sounds/explosion.mp3',
    'hit-wall': 'src/assets/sounds/hit-wall.mp3',
    'game-over': 'src/assets/sounds/game-over.mp3'
  }
};
```

**Usage**:
```javascript
const assetLoader = new AssetLoader();
const assets = await assetLoader.loadAll(manifest);
// assets.images['player-tank'] → HTMLImageElement
// assets.sounds['shoot'] → AudioBuffer
```

---

## Object Pool Contract

**Purpose**: Reuse bullet objects to minimize garbage collection

**Interface**:
```javascript
interface IObjectPool<T> {
  acquire(): T | null;
  release(obj: T): void;
  getActiveCount(): number;
  getTotalCount(): number;
}
```

**Contract**:
- **Input**: None (pre-allocated on construction)
- **Output**: Reusable object instance
- **Guarantees**:
  - `acquire()` returns inactive object or null if pool exhausted
  - `release()` marks object inactive and returns to pool
  - Pool size fixed (50 bullets total)
  - No dynamic allocation after initialization
  - Thread-safe not required (single-threaded JavaScript)

**Usage**:
```javascript
const bulletPool = new ObjectPool(() => new Bullet(), 50);

// When shooting
const bullet = bulletPool.acquire();
if (bullet) {
  bullet.initialize(x, y, velocityX, velocityY);
}

// When bullet hits or expires
bulletPool.release(bullet);
```

---

## Performance Contracts

All systems must adhere to these performance budgets:

| System | Max Time per Frame | Max Memory |
|--------|-------------------|------------|
| InputSystem | <0.1ms | <1KB |
| AISystem | <3ms (10 enemies) | <100KB |
| CollisionSystem | <2ms (20 entities) | <10KB |
| RenderSystem | <10ms | <5MB |
| AudioSystem | <0.5ms per sound | <10MB (all buffers) |
| SpawnSystem | <0.1ms | <1KB |
| GameLoop | <1ms overhead | <10KB |
| **TOTAL BUDGET** | **<16ms (60fps)** | **<50MB** |

**Monitoring**:
- FPS displayed in debug mode (top-right corner)
- Console warning if frame time exceeds 20ms (missed frame)
- Memory profiling via Chrome DevTools recommended

---

## Validation & Testing Contracts

Since automated tests are not required for P1, manual validation must verify:

1. **Interface Compliance**: Each system implements required interface
2. **Performance Compliance**: Each system meets frame time budget
3. **Event Compliance**: Events emitted with correct data structure
4. **Collision Accuracy**: 99%+ collision detection accuracy (per spec SC-009)
5. **Input Responsiveness**: <100ms input latency (per spec SC-003)

**Validation Checklist** (run during playtesting):
- [ ] All systems initialized without errors
- [ ] Game maintains 60fps with 20 entities
- [ ] Input responds within 100ms
- [ ] Collisions detected accurately (bullets hit targets)
- [ ] Audio plays with <50ms latency
- [ ] Assets load in <3 seconds
- [ ] Memory usage <50MB after 5 minutes gameplay

---

## Summary

All contracts enforce:
- **Type safety**: Interfaces define expected types
- **Performance guarantees**: Time and memory budgets
- **Modularity**: Systems interact via contracts, not direct coupling (Constitution Principle I)
- **Testability**: Each system can be validated independently

These contracts ensure the game meets Constitution Principle I (Modular Game Components) and enables parallel development of systems.
