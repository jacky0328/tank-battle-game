# Data Model: Tank Battle Game

**Date**: 2025-11-25
**Feature**: Tank Battle Game
**Branch**: 001-tank-battle-game

## Overview

This document defines the data structures for all game entities in the tank battle game. All entities are represented as ES6 classes with properties, methods, and state transitions. No database or persistence layer required (client-side only game state).

## Core Entities

### 1. Tank (Base Class)

**Purpose**: Abstract base class for all tank types (player and enemy)

**Properties**:
```javascript
{
  id: String,              // Unique identifier
  x: Number,               // X position (pixels)
  y: Number,               // Y position (pixels)
  width: Number,           // Hitbox width (default: 40px)
  height: Number,          // Hitbox height (default: 40px)
  rotation: Number,        // Rotation angle in radians (0 = facing right)
  health: Number,          // Current health points (0-100)
  maxHealth: Number,       // Maximum health (default: 100)
  speed: Number,           // Movement speed (pixels/second)
  fireRate: Number,        // Shots per second
  lastShotTime: Number,    // Timestamp of last shot (ms)
  active: Boolean,         // Is tank alive/active
  sprite: HTMLImageElement // Tank sprite image
}
```

**Methods**:
```javascript
update(deltaTime)        // Update tank state per frame
move(dx, dy)             // Move tank by delta x/y
rotate(angle)            // Set rotation angle
shoot()                  // Fire bullet (returns Bullet instance or null if cooldown)
takeDamage(amount)       // Reduce health, return true if destroyed
getBounds()              // Return AABB for collision detection
isAlive()                // Return health > 0
```

**Validation Rules**:
- x, y must be within canvas bounds (0 to canvas width/height)
- health cannot exceed maxHealth
- health cannot be negative (min: 0)
- rotation normalized to 0-2π radians
- fireRate cooldown enforced (cannot shoot faster than fireRate allows)

**Relationships**:
- Owns 0-1 Bullet instances (when shooting)
- Checked against all Obstacle instances (collision detection)
- Checked against all enemy Bullet instances (taking damage)

---

### 2. PlayerTank (extends Tank)

**Purpose**: Player-controlled tank with keyboard/mouse input

**Additional Properties**:
```javascript
{
  lives: Number,           // Remaining lives (default: 3)
  score: Number,           // Points earned from destroying enemies
  inputEnabled: Boolean    // Can receive input (false during game-over)
}
```

**Additional Methods**:
```javascript
handleInput(inputState)  // Process keyboard/mouse input
addScore(points)         // Increment score
loseLife()               // Decrement lives, return true if game over
respawn(x, y)            // Reset position and health after death
```

**Default Values**:
```javascript
{
  x: canvas.width / 2,
  y: canvas.height - 80,   // Near bottom of screen
  width: 40,
  height: 40,
  rotation: Math.PI / 2,   // Facing up initially
  health: 100,
  maxHealth: 100,
  speed: 150,              // pixels/second
  fireRate: 2.0,           // 2 shots/second
  lives: 3,
  score: 0,
  sprite: 'player-tank.png'
}
```

**State Transitions**:
- **Idle** → **Moving**: Player presses WASD/arrows
- **Moving** → **Idle**: Player releases all movement keys
- **Idle/Moving** → **Shooting**: Player presses spacebar/click and cooldown elapsed
- **Alive** → **Dead**: health reaches 0
- **Dead** → **Respawning**: After 2-second delay (if lives > 0)
- **Respawning** → **Alive**: Respawn at starting position

---

### 3. EnemyTank (extends Tank)

**Purpose**: AI-controlled enemy tank that moves toward fortress and shoots at player

**Additional Properties**:
```javascript
{
  targetX: Number,         // Current movement target X
  targetY: Number,         // Current movement target Y
  pathfindingTimer: Number,// Time since last pathfinding (ms)
  pathfindingInterval: Number, // How often to recalculate path (ms, default: 500)
  detectionRange: Number,  // How close to detect player (pixels, default: 200)
  difficulty: Number,      // Difficulty multiplier (1.0 = normal, affects speed/fireRate)
  pointValue: Number       // Score awarded when destroyed
}
```

**Additional Methods**:
```javascript
updateAI(deltaTime, player, fortress, obstacles) // AI behavior
findPathToTarget(targetX, targetY, obstacles)   // A* pathfinding
detectPlayer(player)                            // Check if player in range
shootAtTarget(target)                           // Aim and shoot at target
```

**Default Values**:
```javascript
{
  width: 40,
  height: 40,
  health: 50,              // Less health than player
  maxHealth: 50,
  speed: 80,               // Slower than player
  fireRate: 0.5,           // Shoots less frequently than player
  detectionRange: 200,
  pathfindingInterval: 500,
  difficulty: 1.0,
  pointValue: 100,
  sprite: 'enemy-tank.png'
}
```

**AI Behavior States**:
- **MoveToFortress**: Default state, pathfind toward fortress
- **ChasePlayer**: If player within detectionRange, prioritize player
- **AvoidObstacle**: Navigate around obstacle in path
- **ShootAtTarget**: If line-of-sight to player/fortress, stop and shoot

**State Transitions**:
- **MoveToFortress** → **ChasePlayer**: Player enters detectionRange
- **ChasePlayer** → **MoveToFortress**: Player exits detectionRange
- Any state → **ShootAtTarget**: Clear line-of-sight to target and fireRate allows
- **ShootAtTarget** → Previous state: After shot fired
- Any state → **Dead**: health reaches 0

---

### 4. Bullet

**Purpose**: Projectile fired by tanks, travels in straight line until collision

**Properties**:
```javascript
{
  id: String,              // Unique identifier
  x: Number,               // X position (pixels)
  y: Number,               // Y position (pixels)
  width: Number,           // Hitbox width (default: 8px)
  height: Number,          // Hitbox height (default: 8px)
  velocityX: Number,       // X velocity (pixels/second)
  velocityY: Number,       // Y velocity (pixels/second)
  speed: Number,           // Bullet speed (pixels/second, default: 300)
  damage: Number,          // Damage dealt on hit (default: 25)
  ownerId: String,         // ID of tank that fired this bullet
  ownerType: String,       // 'player' or 'enemy' (determines who it can hit)
  active: Boolean,         // Is bullet in flight
  lifetime: Number,        // Max time bullet can exist (ms, default: 3000)
  spawnTime: Number        // Timestamp when bullet created (ms)
}
```

**Methods**:
```javascript
update(deltaTime)        // Update position based on velocity
checkBounds(width, height) // Check if bullet left screen, deactivate if true
getBounds()              // Return AABB for collision detection
deactivate()             // Mark bullet inactive (for object pool reuse)
```

**Validation Rules**:
- velocityX and velocityY must satisfy: sqrt(vx² + vy²) = speed
- active bullets removed if lifetime exceeded or left screen bounds
- Cannot hit tank with same ownerId
- Cannot hit tanks of same ownerType (player bullets don't hit player, enemy bullets don't hit enemies)

**Relationships**:
- Fired by exactly one Tank instance (ownerId reference)
- Checked against all Tank instances (opposite ownerType) for collision
- Checked against all Obstacle instances (walls block bullets)

---

### 5. Fortress

**Purpose**: Static structure at bottom of screen that player defends

**Properties**:
```javascript
{
  id: String,              // Unique identifier
  x: Number,               // X position (pixels, centered horizontally)
  y: Number,               // Y position (pixels, near bottom)
  width: Number,           // Hitbox width (default: 60px)
  height: Number,          // Hitbox height (default: 60px)
  health: Number,          // Current health points
  maxHealth: Number,       // Maximum health (default: 500)
  active: Boolean,         // Is fortress alive
  sprite: HTMLImageElement // Fortress sprite image
}
```

**Methods**:
```javascript
takeDamage(amount)       // Reduce health, return true if destroyed
getBounds()              // Return AABB for collision detection
getHealthPercent()       // Return health / maxHealth (for UI health bar)
isDestroyed()            // Return health <= 0
```

**Default Values**:
```javascript
{
  x: canvas.width / 2 - 30,  // Centered
  y: canvas.height - 70,     // Bottom of screen
  width: 60,
  height: 60,
  health: 500,
  maxHealth: 500,
  sprite: 'fortress.png'
}
```

**Validation Rules**:
- Fortress is stationary (x, y do not change after initialization)
- health cannot exceed maxHealth
- health cannot be negative (min: 0)
- Game ends when health reaches 0

**Relationships**:
- Checked against all enemy Bullet instances (takes damage)
- Checked against all EnemyTank instances (collision damages fortress)

**State Transitions**:
- **Active** → **Destroyed**: health reaches 0 (triggers game over)

---

### 6. Obstacle (Base Class)

**Purpose**: Environmental element that affects tank movement and/or bullet passage

**Properties**:
```javascript
{
  id: String,              // Unique identifier
  x: Number,               // X position (pixels)
  y: Number,               // Y position (pixels)
  width: Number,           // Hitbox width
  height: Number,          // Hitbox height
  type: String,            // 'wall' or 'river'
  blocksTanks: Boolean,    // Does obstacle block tank movement
  blocksBullets: Boolean,  // Does obstacle block bullets
  sprite: HTMLImageElement // Obstacle sprite image
}
```

**Methods**:
```javascript
getBounds()              // Return AABB for collision detection
canPass(entity)          // Check if entity can pass (depends on type)
```

**Validation Rules**:
- Obstacles are stationary (x, y do not change)
- type must be 'wall' or 'river'

**Relationships**:
- Checked against all Tank instances (blocks movement if blocksTanks)
- Checked against all Bullet instances (destroys bullet if blocksBullets)

---

### 7. Wall (extends Obstacle)

**Purpose**: Barrier that blocks both tanks and bullets

**Default Values**:
```javascript
{
  type: 'wall',
  blocksTanks: true,
  blocksBullets: true,
  sprite: 'wall.png'
}
```

**Behavior**:
- Tanks cannot move through walls (collision detection stops movement)
- Bullets are destroyed on impact with walls (audio: hit-wall.mp3)
- Walls are indestructible (no health, do not take damage)

---

### 8. River (extends Obstacle)

**Purpose**: Impassable terrain that blocks tanks but allows bullets

**Default Values**:
```javascript
{
  type: 'river',
  blocksTanks: true,
  blocksBullets: false,
  sprite: 'river.png'
}
```

**Behavior**:
- Tanks cannot move through rivers (collision detection stops movement)
- Bullets pass over rivers unaffected
- Visual distinction: blue color/texture (vs brown walls)

---

### 9. Wave

**Purpose**: Game progression unit that defines enemy spawn parameters

**Properties**:
```javascript
{
  waveNumber: Number,      // Current wave number (starts at 1)
  enemyCount: Number,      // Total enemies to spawn this wave
  enemiesSpawned: Number,  // Enemies spawned so far this wave
  enemiesAlive: Number,    // Enemies currently alive
  spawnInterval: Number,   // Time between spawns (ms)
  lastSpawnTime: Number,   // Timestamp of last spawn (ms)
  difficultyMultiplier: Number, // Multiplies enemy speed/fireRate (starts 1.0)
  completed: Boolean       // All enemies spawned and destroyed
}
```

**Methods**:
```javascript
shouldSpawn(currentTime) // Check if time to spawn next enemy
getNextEnemy()           // Create enemy with current difficulty
markEnemyDestroyed()     // Decrement enemiesAlive
isComplete()             // Return enemiesSpawned == enemyCount && enemiesAlive == 0
```

**Difficulty Progression**:
```javascript
waveNumber = 1: enemyCount = 3,  spawnInterval = 2000ms, difficultyMultiplier = 1.0
waveNumber = 2: enemyCount = 5,  spawnInterval = 1800ms, difficultyMultiplier = 1.1
waveNumber = 3: enemyCount = 7,  spawnInterval = 1600ms, difficultyMultiplier = 1.2
waveNumber = 4: enemyCount = 9,  spawnInterval = 1400ms, difficultyMultiplier = 1.3
waveNumber = 5+: enemyCount = 10, spawnInterval = 1200ms, difficultyMultiplier = 1.0 + (waveNumber * 0.1)
```

**State Transitions**:
- **Active** → **Completed**: All enemies spawned and all destroyed
- **Completed** → **NextWave**: Increment waveNumber, reset counters, start new wave

**Relationships**:
- Creates EnemyTank instances based on wave parameters
- Tracks active EnemyTank instances to determine wave completion

---

### 10. GameState

**Purpose**: Top-level state machine managing game lifecycle

**Properties**:
```javascript
{
  currentState: String,    // 'loading', 'playing', 'paused', 'gameover'
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  player: PlayerTank,
  enemies: Array<EnemyTank>,
  bullets: Array<Bullet>,
  obstacles: Array<Obstacle>,
  fortress: Fortress,
  wave: Wave,
  score: Number,
  highScore: Number,       // Loaded from localStorage
  deltaTime: Number,       // Time since last frame (ms)
  isPaused: Boolean
}
```

**Methods**:
```javascript
init()                   // Initialize game, load assets
update(deltaTime)        // Update all entities
render()                 // Render all entities to canvas
handleInput(event)       // Delegate input to InputSystem
changeState(newState)    // Transition to new game state
resetGame()              // Reset for new game (after game over)
saveHighScore()          // Save to localStorage
loadHighScore()          // Load from localStorage
```

**State Transitions**:
- **Loading** → **Playing**: All assets loaded
- **Playing** → **Paused**: Player presses ESC key
- **Paused** → **Playing**: Player presses ESC key again
- **Playing** → **GameOver**: Fortress health reaches 0 OR player lives reach 0
- **GameOver** → **Playing**: Player clicks restart button

---

## Relationships Diagram

```
GameState
  ├── PlayerTank
  │     ├── shoots → Bullet (player-owned)
  │     └── collides with → Obstacle, EnemyBullet
  ├── EnemyTank[] (multiple)
  │     ├── shoots → Bullet (enemy-owned)
  │     ├── targets → PlayerTank, Fortress
  │     ├── navigates around → Obstacle
  │     └── collides with → Obstacle, PlayerBullet
  ├── Bullet[] (multiple)
  │     ├── collides with → Tank (opposite owner type)
  │     ├── collides with → Obstacle (if type = wall)
  │     └── collides with → Fortress (if enemy-owned)
  ├── Obstacle[] (multiple)
  │     ├── Wall: blocks Tank, blocks Bullet
  │     └── River: blocks Tank, allows Bullet
  ├── Fortress
  │     └── collides with → EnemyBullet, EnemyTank
  └── Wave
        └── spawns → EnemyTank[] (based on wave parameters)
```

## Data Flow

### Game Loop (60 FPS)
```
1. GameLoop.update(deltaTime)
   ├── InputSystem.processInput() → PlayerTank.handleInput()
   ├── PlayerTank.update(deltaTime)
   ├── EnemyTank[].update(deltaTime) → AISystem.updateAI()
   ├── Bullet[].update(deltaTime)
   ├── CollisionSystem.checkAll()
   │   ├── PlayerBullet × EnemyTank → EnemyTank.takeDamage()
   │   ├── EnemyBullet × PlayerTank → PlayerTank.takeDamage()
   │   ├── EnemyBullet × Fortress → Fortress.takeDamage()
   │   ├── Bullet × Wall → Bullet.deactivate()
   │   └── Tank × Obstacle → prevent movement
   ├── Wave.shouldSpawn() → SpawnSystem.spawnEnemy()
   └── GameState.checkWinLose()
2. RenderSystem.render()
   ├── Clear canvas
   ├── Draw Obstacles
   ├── Draw Fortress
   ├── Draw Tanks (player + enemies)
   ├── Draw Bullets
   └── Draw UI (health bars, score, wave number)
```

### Collision Detection Flow
```
CollisionSystem.checkAll():
  for each PlayerBullet:
    for each EnemyTank:
      if AABB(bullet, tank):
        tank.takeDamage(bullet.damage)
        bullet.deactivate()
        if tank.health <= 0:
          player.addScore(tank.pointValue)
          AudioSystem.play('explosion')

  for each EnemyBullet:
    if AABB(bullet, player):
      player.takeDamage(bullet.damage)
      bullet.deactivate()
    if AABB(bullet, fortress):
      fortress.takeDamage(bullet.damage)
      bullet.deactivate()

  for each Bullet:
    for each Wall:
      if AABB(bullet, wall):
        bullet.deactivate()
        AudioSystem.play('hit-wall')
```

## Persistence

**LocalStorage Keys**:
```javascript
'tankBattle_highScore': Number  // Best score achieved
```

**Persistence Strategy**:
- High score saved when game over (if current score > high score)
- Loaded on game initialization
- No session persistence (game state resets on page reload)

## Validation Summary

| Entity | Key Constraints |
|--------|-----------------|
| Tank | health [0, maxHealth], position in bounds, fireRate cooldown |
| PlayerTank | lives [0, 3], score >= 0 |
| EnemyTank | difficulty >= 1.0, pointValue > 0 |
| Bullet | speed > 0, lifetime < 3000ms, ownerType in ['player', 'enemy'] |
| Fortress | health [0, maxHealth], position fixed |
| Obstacle | type in ['wall', 'river'], position fixed |
| Wave | enemyCount > 0, spawnInterval > 0, waveNumber > 0 |
| GameState | currentState in ['loading', 'playing', 'paused', 'gameover'] |

All validation rules enforced in class methods, exceptions thrown for invalid states.
