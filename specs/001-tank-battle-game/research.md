# Technical Research: Tank Battle Game

**Date**: 2025-11-25
**Feature**: Tank Battle Game
**Branch**: 001-tank-battle-game

## Overview

This document captures technical research and decisions for implementing the tank battle game using vanilla HTML5, CSS3, and JavaScript. All decisions prioritize browser-native APIs, zero external dependencies, and 60fps performance.

## Technology Stack Decisions

### Decision 1: Vanilla JavaScript vs Framework

**Decision**: Use vanilla JavaScript ES6+ with no framework

**Rationale**:
- Constitution Principle III mandates browser-native standards and minimal dependencies
- Game is simple enough (<2000 LOC) that framework overhead not justified
- Frameworks add bundle size (React ~40KB, Vue ~33KB) impacting 3-second load time goal
- Canvas rendering performance better without virtual DOM overhead
- ES6 classes provide sufficient structure for component organization

**Alternatives Considered**:
- **Phaser.js**: Full-featured game framework, but 1.2MB minified - violates load time constraint and Constitution Principle III (max 3 dependencies)
- **PixiJS**: Excellent Canvas/WebGL abstraction, but 450KB - unnecessary for simple 2D rendering
- **React + React-Konva**: Framework overhead + learning curve, overkill for single-page game
- **Vanilla JS**: ✓ Selected - zero overhead, full control, aligns with constitution

### Decision 2: Canvas 2D vs WebGL

**Decision**: Use Canvas 2D Context

**Rationale**:
- 20 entities max (tanks + bullets + obstacles) easily handled by Canvas 2D at 60fps
- WebGL requires shader programming, adds complexity without performance benefit at this scale
- Canvas 2D API simpler for basic sprite rendering, rotations, and transparency
- Constitution Principle II: "avoid known performance anti-patterns" - Canvas 2D sufficient
- Wider browser support (Canvas 2D available since 2010, WebGL requires hardware acceleration)

**Alternatives Considered**:
- **WebGL**: Overkill for 2D sprite game with <20 entities, adds shader complexity
- **SVG/DOM**: Too slow for 60fps game loop with frequent updates
- **Canvas 2D**: ✓ Selected - perfect balance of simplicity and performance

### Decision 3: Game Loop Architecture

**Decision**: RequestAnimationFrame with fixed timestep physics

**Rationale**:
- Constitution Principle II explicitly requires RequestAnimationFrame (no setInterval/setTimeout)
- Variable timestep (deltaTime-based) can cause physics inconsistencies at different frame rates
- Fixed timestep with frame accumulator ensures consistent collision detection and movement
- 60fps target means 16.67ms budget per frame easily achievable with <20 entities

**Implementation Pattern**:
```javascript
let lastTime = 0;
const fixedTimeStep = 1000 / 60; // 16.67ms

function gameLoop(currentTime) {
  const deltaTime = currentTime - lastTime;
  lastTime = currentTime;

  // Fixed timestep physics
  accumulatedTime += deltaTime;
  while (accumulatedTime >= fixedTimeStep) {
    update(fixedTimeStep); // Physics/logic
    accumulatedTime -= fixedTimeStep;
  }

  render(); // Always render latest state
  requestAnimationFrame(gameLoop);
}
```

**Alternatives Considered**:
- **Variable timestep**: Simpler but causes frame-dependent physics bugs
- **setInterval**: Not browser-optimized, wastes CPU when tab inactive, violates Constitution
- **RAF with fixed timestep**: ✓ Selected - best of both worlds

### Decision 4: Collision Detection Algorithm

**Decision**: Axis-Aligned Bounding Box (AABB) with spatial partitioning

**Rationale**:
- AABB provides 99%+ accuracy (per Success Criteria SC-009) for rectangular entities
- O(n²) brute force acceptable with <20 entities (~190 checks per frame, <1ms overhead)
- Spatial grid partitioning optional optimization if needed (divide battlefield into cells)
- Simple rect-rect intersection: efficient and sufficient for tank/bullet collisions

**Implementation**:
```javascript
function checkAABBCollision(entity1, entity2) {
  return entity1.x < entity2.x + entity2.width &&
         entity1.x + entity1.width > entity2.x &&
         entity1.y < entity2.y + entity2.height &&
         entity1.y + entity1.height > entity2.y;
}
```

**Alternatives Considered**:
- **Circle collision**: Inaccurate for rectangular tanks/walls
- **Pixel-perfect collision**: Overkill, performance overhead for no UX benefit
- **SAT (Separating Axis Theorem)**: Unnecessary for axis-aligned rectangles
- **AABB**: ✓ Selected - fast, accurate, sufficient

### Decision 5: Audio Implementation

**Decision**: Web Audio API with audio sprite technique

**Rationale**:
- Constitution Principle III: use native Web Audio API (no Howler.js or audio libraries)
- Audio sprites (single file with multiple sounds) reduce HTTP requests for faster loading
- Web Audio API provides low-latency playback (<50ms per SC-006) vs HTML5 <audio> tag
- AudioContext with buffered playback prevents audio lag during gameplay

**Implementation**:
```javascript
// Load audio buffer once
const audioContext = new AudioContext();
const soundBuffer = await loadAudioBuffer('sounds/game-audio-sprite.mp3');

// Play specific sound
function playSound(offset, duration) {
  const source = audioContext.createBufferSource();
  source.buffer = soundBuffer;
  source.connect(audioContext.destination);
  source.start(0, offset, duration);
}
```

**Alternatives Considered**:
- **HTML5 <audio> tag**: Higher latency (100-300ms), not suitable for fast-paced gameplay
- **Howler.js library**: Violates zero-dependency constraint
- **Web Audio API**: ✓ Selected - low latency, native, full control

### Decision 6: Asset Loading Strategy

**Decision**: Asynchronous preload with progress bar, block gameplay until complete

**Rationale**:
- Constitution Principle II: "Asset loading MUST be asynchronous with progress feedback"
- Success Criteria SC-001: 3-second load time requires optimization
- Preload all assets before game start ensures no mid-game loading hitches (maintains 60fps)
- Progress bar provides user feedback during load (Constitution Principle V)

**Asset Budget**:
- 5 sprite images @ ~10KB each = 50KB
- 4 audio files @ ~30KB each MP3 = 120KB
- Total: ~170KB = <1 second on 3G connection (meets 3-second goal with margin)

**Implementation**:
```javascript
async function preloadAssets(onProgress) {
  const assets = [
    loadImage('player-tank.png'),
    loadImage('enemy-tank.png'),
    loadSound('shoot.mp3'),
    loadSound('explosion.mp3')
  ];

  let loaded = 0;
  for (const assetPromise of assets) {
    await assetPromise;
    loaded++;
    onProgress(loaded / assets.length);
  }
}
```

**Alternatives Considered**:
- **Lazy loading**: Causes mid-game hitches, breaks 60fps goal
- **No progress indicator**: Poor UX, user doesn't know game is loading
- **Preload with progress**: ✓ Selected - aligns with constitution

## Architecture Patterns

### Pattern 1: Component-System Architecture

**Decision**: Separate components (entities) from systems (behaviors)

**Rationale**:
- Constitution Principle I: "Modular Game Components" with clear responsibilities
- Components hold state (Tank, Bullet, Fortress), systems process behavior (Collision, Render, AI)
- Enables independent development of systems (e.g., RenderSystem works with any drawable entity)
- Facilitates testing and debugging (can test CollisionSystem in isolation)

**Structure**:
- **Components**: Tank.js, Bullet.js, Fortress.js, Obstacle.js (data + basic methods)
- **Systems**: CollisionSystem.js, RenderSystem.js, InputSystem.js, AISystem.js (cross-cutting behavior)
- **Communication**: Event-driven (custom EventEmitter pattern or native CustomEvent)

### Pattern 2: State Machine for Game States

**Decision**: Use simple state machine for game states (loading, playing, paused, game-over)

**Rationale**:
- Clear separation between game states prevents logic bugs (e.g., input during game-over)
- Each state has explicit enter/exit/update methods
- Simplifies pause functionality and UI overlay management

**States**:
- **Loading**: Show progress bar, preload assets
- **Playing**: Main game loop active, input enabled
- **Paused**: Game loop suspended, pause menu visible
- **GameOver**: Display score, restart option

### Pattern 3: Object Pooling for Bullets

**Decision**: Implement object pool for bullet instances

**Rationale**:
- Frequent bullet creation/destruction causes garbage collection pauses (impacts 60fps)
- Pre-allocate 50 bullet objects, reuse inactive bullets when shooting
- Reduces memory allocation overhead and GC pressure
- Common game development pattern for frequently spawned/destroyed entities

**Implementation**:
```javascript
class BulletPool {
  constructor(size = 50) {
    this.bullets = Array(size).fill(null).map(() => new Bullet());
    this.active = [];
  }

  acquire() {
    const bullet = this.bullets.find(b => !b.active);
    if (bullet) {
      bullet.active = true;
      this.active.push(bullet);
    }
    return bullet;
  }

  release(bullet) {
    bullet.active = false;
    const index = this.active.indexOf(bullet);
    if (index > -1) this.active.splice(index, 1);
  }
}
```

## Performance Optimizations

### Optimization 1: Dirty Rectangle Rendering

**Decision**: Only redraw changed areas of canvas (optional, if needed)

**Rationale**:
- Full canvas clear + redraw 60 times/second is ~600,000 pixels/frame @ 800x600
- Most optimizations premature for <20 entities, but dirty rectangles easy to add later
- Constitution Principle II: "Profile before optimizing" - implement only if FPS drops

**Deferral Decision**: Implement only if profiling shows rendering bottleneck

### Optimization 2: Spatial Grid for Collision Detection

**Decision**: Deferred - only if profiling shows collision bottleneck

**Rationale**:
- AABB O(n²) with 20 entities = 190 comparisons @ ~0.1ms = <2% frame budget
- Spatial grid adds complexity with negligible benefit at this scale
- Constitution Quality Standards: "Avoid over-engineering"

**Deferral Decision**: Implement only if collision detection exceeds 2ms per frame

### Optimization 3: Asset Compression

**Decision**: Use compressed image formats (WebP with PNG fallback) and MP3 audio

**Rationale**:
- WebP reduces image size 25-35% vs PNG with same quality
- MP3 @ 128kbps sufficient for game sound effects (vs WAV uncompressed)
- Meets 3-second load time budget (170KB total assets)

**Implementation**: Progressive enhancement - try WebP, fallback to PNG if unsupported

## Browser Compatibility

### Target Browsers

**Minimum Versions**:
- Chrome 90+ (April 2021)
- Firefox 88+ (April 2021)
- Safari 14+ (September 2020)
- Edge 90+ (April 2021)

**Rationale**: These versions support all required APIs without polyfills:
- Canvas 2D Context: Universal support
- Web Audio API: Universal in target browsers
- ES6 Classes: Universal in target browsers
- RequestAnimationFrame: Universal in target browsers

**Polyfill Decision**: None required - target modern browsers only (Constitution Principle III: "Progressive enhancement" but core gameplay doesn't need legacy support)

## Security Considerations

### Decision: Content Security Policy (CSP)

**Decision**: Implement CSP headers if hosting on server

**Rationale**:
- No eval() or inline scripts used in codebase
- All assets loaded from same origin
- Prevents XSS attacks if game embedded in larger site

**CSP Recommendation**:
```
Content-Security-Policy: default-src 'self'; img-src 'self'; media-src 'self'; script-src 'self'
```

### Decision: No User-Generated Content

**Rationale**:
- Single-player game with no text input reduces attack surface
- No localStorage of sensitive data (high scores only, client-side)
- No network calls (no CSRF, no backend vulnerabilities)

## Open Questions Resolved

### Q1: Sprite Graphics vs Procedural Shapes?

**Answer**: Sprite graphics (PNG images)

**Rationale**:
- More polished visual appearance (Constitution Principle V: clear visual feedback)
- Easier for non-programmers to create/modify assets
- Minimal size overhead (5 sprites @ 10KB = 50KB)
- Procedural shapes (Canvas primitives) acceptable for MVP prototyping but sprites for final

### Q2: Tank Movement - Grid-Based vs Continuous?

**Answer**: Continuous pixel-based movement

**Rationale**:
- Smoother gameplay feel, meets Constitution Principle V (<100ms responsiveness)
- Player expects free movement in modern games (not 8-directional grid)
- Continuous movement with rotation provides better combat feel
- Grid movement would simplify collision but reduces player skill expression

### Q3: Enemy Pathfinding Algorithm?

**Answer**: Simple A* pathfinding with grid discretization

**Rationale**:
- Enemies need to navigate around obstacles (rivers, walls) to reach fortress
- A* guarantees shortest path, widely understood algorithm
- Battlefield divided into grid (e.g., 20x20 cells) for pathfinding, enemies move continuously
- Performance acceptable: A* runs on-demand when enemy spawns or obstacle hit, not every frame

### Q4: Audio Format Support?

**Answer**: MP3 for maximum compatibility

**Rationale**:
- MP3 supported universally across target browsers
- OGG Vorbis (open format) requires fallback for Safari/iOS
- WebM Opus (best quality/size) not supported in Safari
- MP3 @ 128kbps sufficient for game audio (explosion, shooting sounds)

## Summary of Key Technologies

| Technology | Purpose | Rationale |
|------------|---------|-----------|
| HTML5 Canvas 2D | Rendering | Native, fast, sufficient for 2D sprites |
| Web Audio API | Sound effects | Low latency, native, no dependencies |
| JavaScript ES6+ | Game logic | Modern syntax, classes, modules |
| RequestAnimationFrame | Game loop | Browser-optimized, 60fps, Constitution required |
| AABB Collision | Physics | Fast, accurate for rectangular entities |
| A* Pathfinding | Enemy AI | Optimal paths around obstacles |
| Object Pooling | Memory management | Reduces GC pauses, maintains 60fps |
| Async/Await | Asset loading | Clean async code, progress feedback |

**Total External Dependencies**: 0 (zero)
**Total Lines of Code Estimate**: 1500-2000 LOC
**Total Asset Size**: ~170KB (meets 3-second load goal)

All decisions align with Web Game Constitution v1.0.0 principles and success criteria from spec.md.
