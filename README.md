# Tank Battle Game

A browser-based tank defense game built with vanilla JavaScript, HTML5 Canvas, and Web Audio API.

## Game Overview

Defend your fortress from waves of enemy tanks! Control your tank with WASD/arrow keys, aim with your mouse, and shoot with spacebar or left-click. Survive as many waves as possible to achieve a high score.

## Features

### Core Gameplay (Phase 1-3)
- **Player Tank**: Smooth WASD/arrow key movement with mouse aiming
- **Enemy Tanks**: AI-controlled enemies that spawn in waves
- **Combat System**: Bullet-based combat with collision detection
- **Wave System**: Progressive difficulty with more enemies per wave
- **Score Tracking**: Points awarded for destroying enemies
- **Lives System**: Player has 3 lives before game over
- **Health Bars**: Visual health indicators for player, enemies, and fortress

### Environmental Obstacles (Phase 4)
- **Walls**: Block both tanks and bullets
- **Rivers**: Block tanks but allow bullets to pass
- **Tactical Depth**: Use obstacles for cover and strategic positioning

### Advanced AI (Phase 5)
- **A* Pathfinding**: Enemies navigate around obstacles intelligently
- **Line-of-Sight**: Enemies only shoot when they can see their target
- **Target Switching**: Enemies detect and chase the player within range
- **Progressive Difficulty**: Enemies get faster and shoot more frequently in later waves

### Polish & Performance (Phase 6)
- **High Score Persistence**: LocalStorage saves your best score
- **Object Pooling**: Optimized bullet system reduces garbage collection
- **Volume Controls**: Adjustable volume slider and mute button
- **Pause Menu**: Press ESC to pause/resume
- **Visual Effects**: Explosions, muzzle flashes, and particle effects
- **Screen Shake**: Impact feedback for fortress hits

## How to Play

### Setup
1. Open `index.html` in a modern web browser (Chrome, Firefox, Edge, Safari)
2. Or use a local web server:
   ```bash
   python -m http.server 8080
   ```
   Then visit `http://localhost:8080`

### Controls
- **Movement**: WASD or Arrow Keys
- **Aim**: Mouse
- **Shoot**: Spacebar or Left Mouse Click
- **Pause**: ESC key

### Objective
- Defend the fortress at the center of the screen
- Destroy enemy tanks before they reach the fortress
- Survive as many waves as possible
- Beat your high score!

## Architecture

### Project Structure
```
web_game/
├── index.html              # Main HTML entry point
├── styles.css              # Game styling
├── src/
│   ├── main.js            # Game initialization and coordination
│   ├── components/        # Game entities
│   │   ├── Tank.js       # Base tank class
│   │   ├── PlayerTank.js # Player-controlled tank
│   │   ├── EnemyTank.js  # AI-controlled enemy
│   │   ├── Bullet.js     # Projectiles
│   │   ├── Fortress.js   # Central structure to defend
│   │   └── Obstacle.js   # Walls and rivers
│   ├── systems/           # Core game systems
│   │   ├── GameLoop.js   # RequestAnimationFrame loop
│   │   ├── InputSystem.js # Keyboard and mouse handling
│   │   ├── RenderSystem.js # Canvas 2D rendering
│   │   ├── CollisionSystem.js # AABB collision detection
│   │   ├── AudioSystem.js # Web Audio API sound
│   │   ├── SpawnSystem.js # Enemy wave spawning
│   │   └── AISystem.js   # Pathfinding and AI behavior
│   └── utils/             # Utility classes
│       ├── Config.js     # Game configuration constants
│       ├── Vector2D.js   # 2D vector math
│       ├── EventSystem.js # Event emitter
│       ├── AssetLoader.js # Async asset loading
│       ├── BulletPool.js # Object pooling
│       └── HighScore.js  # LocalStorage persistence
```

### Technical Details
- **Zero Dependencies**: Pure vanilla JavaScript ES6+
- **Canvas Rendering**: Hardware-accelerated 2D graphics
- **Fixed Timestep**: Consistent 60 FPS physics
- **AABB Collision**: Efficient rectangular collision detection
- **Spatial Partitioning**: Grid-based optimization for collision checks
- **A* Pathfinding**: Efficient enemy navigation (20x20 grid)
- **Object Pooling**: Bullet reuse to minimize GC pauses

## Performance

Target specifications:
- **Frame Rate**: 60 FPS maintained with 20+ entities
- **Frame Budget**: <16.67ms total, <10ms render
- **Memory**: <50MB after 5 minutes of gameplay
- **Pathfinding**: <3ms per frame for all enemies
- **Input Latency**: <100ms

## Configuration

Edit `src/utils/Config.js` to adjust game parameters:
- Player speed, health, fire rate
- Enemy behavior and difficulty
- Bullet speed and damage
- Wave progression
- Canvas dimensions
- Performance budgets

## Development

### Built With
- HTML5 Canvas API
- Web Audio API
- JavaScript ES6 Modules
- LocalStorage API

### Browser Compatibility
- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Requires ES6 module support

## License

This project was generated as a demonstration of browser game development.

## Credits

Game design and implementation following specifications for a tank battle defense game with progressive difficulty, obstacle-based tactics, and intelligent AI pathfinding.
