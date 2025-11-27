# Quickstart Guide: Tank Battle Game

**Date**: 2025-11-25
**Feature**: Tank Battle Game
**Branch**: 001-tank-battle-game

## Overview

This guide helps developers set up and start implementing the tank battle game. The game is built with vanilla HTML5, CSS3, and JavaScript (ES6+) with zero external dependencies.

## Prerequisites

### Required
- Modern web browser (Chrome 90+, Firefox 88+, Safari 14+, or Edge 90+)
- Text editor or IDE (VS Code, Sublime Text, Atom, etc.)
- Basic web server for local development (see Development Setup below)

### Recommended
- Git for version control
- Chrome DevTools or Firefox DevTools for debugging
- Basic knowledge of HTML5 Canvas API and JavaScript ES6+ features

### Not Required
- No Node.js (unless using optional live-server for development)
- No build tools or transpilers
- No package managers (npm, yarn)
- No frameworks or libraries

## Project Structure

```
web_game/
├── index.html                 # Main HTML file
├── src/
│   ├── components/            # Game entities
│   │   ├── Tank.js
│   │   ├── PlayerTank.js
│   │   ├── EnemyTank.js
│   │   ├── Bullet.js
│   │   ├── Fortress.js
│   │   └── Obstacle.js
│   ├── systems/               # Game systems
│   │   ├── GameLoop.js
│   │   ├── InputSystem.js
│   │   ├── RenderSystem.js
│   │   ├── CollisionSystem.js
│   │   ├── AudioSystem.js
│   │   ├── SpawnSystem.js
│   │   └── AISystem.js
│   ├── utils/                 # Utilities
│   │   ├── Vector2D.js
│   │   ├── Config.js
│   │   ├── AssetLoader.js
│   │   └── EventSystem.js
│   └── assets/                # Media files
│       ├── images/
│       │   ├── player-tank.png
│       │   ├── enemy-tank.png
│       │   ├── fortress.png
│       │   ├── wall.png
│       │   └── river.png
│       └── sounds/
│           ├── shoot.mp3
│           ├── explosion.mp3
│           ├── hit-wall.mp3
│           └── game-over.mp3
└── styles.css                 # CSS for canvas and UI
```

## Development Setup

### Option 1: Python Simple HTTP Server (Recommended)

```bash
# Python 3.x (most systems have this pre-installed)
cd web_game
python -m http.server 8000

# Open browser to http://localhost:8000
```

### Option 2: VS Code Live Server Extension

1. Install "Live Server" extension in VS Code
2. Right-click `index.html` and select "Open with Live Server"
3. Browser automatically opens to game

### Option 3: Node.js live-server (Optional)

```bash
# If you have Node.js installed
npm install -g live-server
cd web_game
live-server --port=8000
```

**⚠️ Important**: You must use a web server (not `file://` protocol) because:
- ES6 modules require HTTP/HTTPS protocol
- Web Audio API may be blocked on `file://`
- CORS restrictions prevent loading assets

## Quick Start Implementation

### Step 1: Create index.html

Create the main HTML file with canvas element:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tank Battle Game</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div id="game-container">
    <canvas id="game-canvas" width="800" height="600"></canvas>
    <div id="loading-screen">
      <h1>Tank Battle</h1>
      <div id="loading-bar">
        <div id="loading-progress"></div>
      </div>
      <p id="loading-text">Loading assets...</p>
    </div>
    <div id="ui-overlay">
      <div id="score">Score: <span id="score-value">0</span></div>
      <div id="wave">Wave: <span id="wave-value">1</span></div>
      <div id="health-bar">
        <div id="player-health"></div>
      </div>
      <div id="fortress-health-bar">
        <div id="fortress-health"></div>
      </div>
    </div>
    <div id="game-over-screen" class="hidden">
      <h1>Game Over</h1>
      <p>Score: <span id="final-score">0</span></p>
      <p>Wave: <span id="final-wave">1</span></p>
      <button id="restart-button">Play Again</button>
    </div>
  </div>

  <!-- Main game entry point -->
  <script type="module" src="src/main.js"></script>
</body>
</html>
```

### Step 2: Create styles.css

Add basic styling:

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: Arial, sans-serif;
  background-color: #1a1a1a;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}

#game-container {
  position: relative;
  width: 800px;
  height: 600px;
}

#game-canvas {
  border: 2px solid #333;
  background-color: #2a2a2a;
  display: block;
}

#loading-screen {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.9);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: white;
}

#loading-bar {
  width: 300px;
  height: 30px;
  border: 2px solid #4CAF50;
  margin: 20px 0;
}

#loading-progress {
  width: 0%;
  height: 100%;
  background-color: #4CAF50;
  transition: width 0.3s;
}

#ui-overlay {
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  color: white;
  font-size: 18px;
  pointer-events: none;
}

#score, #wave {
  display: inline-block;
  margin-right: 20px;
}

.hidden {
  display: none !important;
}

#game-over-screen {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.8);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: white;
}

#restart-button {
  margin-top: 20px;
  padding: 10px 30px;
  font-size: 18px;
  cursor: pointer;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 5px;
}

#restart-button:hover {
  background-color: #45a049;
}
```

### Step 3: Create Config (src/utils/Config.js)

Define game constants:

```javascript
export const Config = {
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 600,
  FPS_TARGET: 60,

  PLAYER: {
    WIDTH: 40,
    HEIGHT: 40,
    SPEED: 150,  // pixels/second
    FIRE_RATE: 2.0,  // shots/second
    MAX_HEALTH: 100,
    LIVES: 3
  },

  ENEMY: {
    WIDTH: 40,
    HEIGHT: 40,
    SPEED: 80,
    FIRE_RATE: 0.5,
    MAX_HEALTH: 50,
    POINT_VALUE: 100,
    DETECTION_RANGE: 200
  },

  BULLET: {
    WIDTH: 8,
    HEIGHT: 8,
    SPEED: 300,
    DAMAGE: 25,
    LIFETIME: 3000  // milliseconds
  },

  FORTRESS: {
    WIDTH: 60,
    HEIGHT: 60,
    MAX_HEALTH: 500
  },

  WAVE: {
    INITIAL_COUNT: 3,
    SPAWN_INTERVAL: 2000,  // ms
    DIFFICULTY_INCREMENT: 0.1
  }
};
```

### Step 4: Create Main Entry Point (src/main.js)

Bootstrap the game:

```javascript
import { AssetLoader } from './utils/AssetLoader.js';
import { GameLoop } from './systems/GameLoop.js';
import { Config } from './utils/Config.js';

// Main game initialization
async function init() {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // Show loading screen
  const loadingScreen = document.getElementById('loading-screen');
  const loadingProgress = document.getElementById('loading-progress');

  try {
    // Load all assets
    const assetLoader = new AssetLoader();
    assetLoader.onProgress = (progress) => {
      loadingProgress.style.width = `${progress * 100}%`;
    };

    const assets = await assetLoader.loadAll({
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
    });

    // Hide loading screen
    loadingScreen.style.display = 'none';

    // Initialize game
    const gameLoop = new GameLoop(canvas, ctx, assets);
    gameLoop.start();

  } catch (error) {
    console.error('Failed to initialize game:', error);
    document.getElementById('loading-text').textContent =
      'Error loading game. Please refresh.';
  }
}

// Start game when DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
```

## Implementation Order (Following User Stories)

### P1: Basic Tank Combat (MVP)

**Recommended Implementation Order**:

1. **Foundation** (Day 1-2):
   - ✓ Create project structure
   - ✓ Implement Config.js with game constants
   - ✓ Implement Vector2D.js for 2D math
   - ✓ Implement AssetLoader.js for loading images/sounds
   - ✓ Create index.html with canvas and loading screen

2. **Core Entities** (Day 3-4):
   - Implement Tank.js (base class)
   - Implement PlayerTank.js (extends Tank)
   - Implement Bullet.js
   - Implement Fortress.js (simplified, just health for now)

3. **Core Systems** (Day 5-6):
   - Implement GameLoop.js (RequestAnimationFrame)
   - Implement InputSystem.js (keyboard/mouse)
   - Implement RenderSystem.js (draw entities to canvas)
   - Implement CollisionSystem.js (AABB algorithm)

4. **Enemy Logic** (Day 7-8):
   - Implement EnemyTank.js (simple AI - move down toward fortress)
   - Implement SpawnSystem.js (spawn enemies at intervals)
   - Implement basic shooting for enemies

5. **Polish P1** (Day 9-10):
   - Implement AudioSystem.js (Web Audio API)
   - Add explosion effects (simple circle + fade)
   - Add game over screen
   - Playtest and fix bugs

**P1 Playtest Checklist**:
- [ ] Player tank moves with WASD/arrows
- [ ] Player tank shoots with spacebar/click
- [ ] Enemies spawn from top
- [ ] Bullets destroy enemies
- [ ] Enemy bullets damage player
- [ ] Fortress takes damage
- [ ] Game over when fortress destroyed
- [ ] Audio plays for shooting and explosions

---

### P2: Fortress Defense with Obstacles

**Recommended Implementation Order**:

1. **Obstacle System** (Day 11-12):
   - Implement Obstacle.js (base class)
   - Add Wall and River subclasses
   - Update CollisionSystem to handle obstacles
   - Place obstacles on battlefield (static layout)

2. **Enhanced Collision** (Day 13):
   - Bullets blocked by walls
   - Tanks blocked by rivers and walls
   - Enemies damage fortress on collision

3. **Polish P2** (Day 14):
   - Add visual distinction for obstacles
   - Add hit-wall sound effect
   - Playtest obstacle interactions

**P2 Playtest Checklist**:
- [ ] Tanks cannot pass through rivers
- [ ] Bullets blocked by walls
- [ ] Fortress health depletes on damage
- [ ] Game over when fortress health reaches 0

---

### P3: Enemy AI and Progressive Difficulty

**Recommended Implementation Order**:

1. **AI System** (Day 15-17):
   - Implement AISystem.js
   - Implement A* pathfinding (grid-based)
   - Enemies navigate around obstacles
   - Enemies target player when in range

2. **Wave System** (Day 18-19):
   - Implement Wave.js (wave management)
   - Progressive difficulty (more enemies, faster, higher fire rate)
   - UI updates (wave number, score)

3. **Polish P3** (Day 20):
   - Visual feedback for different difficulty levels
   - Wave completion sound
   - High score persistence (LocalStorage)
   - Final playtesting

**P3 Playtest Checklist**:
- [ ] Enemies navigate around obstacles to reach fortress
- [ ] Enemies shoot at player when in range
- [ ] Each wave has more/faster enemies
- [ ] Score increases when destroying enemies
- [ ] Wave number displayed on screen

## Development Tips

### Performance Profiling

Monitor frame rate in Chrome DevTools:
```javascript
// Add to GameLoop.js
let frameCount = 0;
let lastFpsUpdate = 0;

function updateFPS(currentTime) {
  frameCount++;
  if (currentTime - lastFpsUpdate >= 1000) {
    console.log(`FPS: ${frameCount}`);
    frameCount = 0;
    lastFpsUpdate = currentTime;
  }
}
```

### Debugging Collisions

Draw bounding boxes for debugging:
```javascript
// In RenderSystem.js
function drawBoundingBox(ctx, entity) {
  const bounds = entity.getBounds();
  ctx.strokeStyle = 'red';
  ctx.lineWidth = 2;
  ctx.strokeRect(bounds.x, bounds.y, bounds.width, bounds.height);
}
```

### Audio Context Autoplay Policy

Chrome blocks AudioContext until user interaction:
```javascript
// In AudioSystem.js
document.addEventListener('click', () => {
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
}, { once: true });
```

## Testing Checklist

### Functional Testing
- [ ] Player controls responsive (<100ms)
- [ ] Collisions accurate (99%+)
- [ ] Audio plays with low latency (<50ms)
- [ ] No memory leaks (check DevTools after 5 minutes)

### Performance Testing
- [ ] 60fps maintained with 20 entities
- [ ] Load time <3 seconds
- [ ] No frame drops during intense gameplay

### User Experience Testing
- [ ] Clear visual feedback for all actions
- [ ] Game understandable without instructions
- [ ] Game over state clearly communicated

## Troubleshooting

### Issue: "Failed to load module"
**Cause**: Not using web server, accessing via `file://`
**Solution**: Use Python SimpleHTTPServer or VS Code Live Server

### Issue: No audio playing
**Cause**: AudioContext blocked by autoplay policy
**Solution**: Resume AudioContext on first user click (see audio tip above)

### Issue: Images not loading
**Cause**: Incorrect asset paths
**Solution**: Check paths relative to index.html, use browser DevTools Network tab

### Issue: Frame rate drops below 60fps
**Cause**: Too many entities or slow rendering
**Solution**: Profile with Chrome DevTools Performance tab, implement object pooling

## Next Steps

After completing this quickstart:

1. Review [data-model.md](./data-model.md) for entity specifications
2. Review [contracts/system-interfaces.md](./contracts/system-interfaces.md) for system interfaces
3. Run `/speckit.tasks` to generate detailed task breakdown
4. Begin implementation following P1 → P2 → P3 priority order

## Resources

- [MDN Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [MDN Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [MDN RequestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame)
- [Game Loop Patterns](https://gameprogrammingpatterns.com/game-loop.html)
- [AABB Collision Detection](https://developer.mozilla.org/en-US/docs/Games/Techniques/2D_collision_detection)

## Support

For questions or issues, refer to:
- spec.md: Feature requirements and success criteria
- research.md: Technical decisions and rationale
- Constitution: Project governance and principles

Ready to start coding! 🚀🎮
