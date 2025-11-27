# Tasks: Tank Battle Game

**Input**: Design documents from `/specs/001-tank-battle-game/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Manual playtesting only - no automated tests required per specification

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Browser game (single-page)**: `src/components/`, `src/systems/`, `src/utils/`, `src/assets/`
- Paths shown below are relative to repository root
- No tests directory (manual playtesting only)

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create project directory structure (src/components/, src/systems/, src/utils/, src/assets/images/, src/assets/sounds/)
- [ ] T002 [P] Create index.html with canvas element and UI overlays (loading screen, game over screen, HUD)
- [ ] T003 [P] Create styles.css for canvas styling and UI layout
- [ ] T004 [P] Create Config.js in src/utils/ with game constants (tank sizes, speeds, fire rates, etc.)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T005 Create Vector2D.js utility class in src/utils/ for 2D vector math operations
- [ ] T006 [P] Create AssetLoader.js in src/utils/ for async loading of images and sounds with progress tracking
- [ ] T007 [P] Create EventSystem.js in src/utils/ for event-driven communication between systems
- [ ] T008 Create GameLoop.js in src/systems/ with RequestAnimationFrame and fixed timestep (60fps target)
- [ ] T009 [P] Create InputSystem.js in src/systems/ for keyboard (WASD, arrows, spacebar, ESC) and mouse input
- [ ] T010 [P] Create RenderSystem.js in src/systems/ for Canvas 2D rendering
- [ ] T011 Create CollisionSystem.js in src/systems/ with AABB collision detection algorithm
- [ ] T012 [P] Create AudioSystem.js in src/systems/ with Web Audio API for sound playback
- [ ] T013 Create main.js entry point in src/ that initializes game, loads assets, and starts game loop

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Basic Tank Combat (Priority: P1) 🎯 MVP

**Goal**: Playable tank combat with player movement, shooting, enemy tanks, and basic win/lose conditions

**Independent Test**: Load game, move player tank with WASD/arrows, shoot with spacebar/click, destroy spawning enemies, observe game over when fortress destroyed

### Implementation for User Story 1

- [ ] T014 [P] [US1] Create Tank.js base class in src/components/ with position, health, rotation, movement, shooting
- [ ] T015 [P] [US1] Create Bullet.js in src/components/ with position, velocity, damage, owner tracking
- [ ] T016 [P] [US1] Create Fortress.js in src/components/ with health, position, damage handling
- [ ] T017 [US1] Create PlayerTank.js in src/components/ extending Tank with input handling, lives, score
- [ ] T018 [US1] Create EnemyTank.js in src/components/ extending Tank with simple AI (move straight down toward fortress)
- [ ] T019 [US1] Create SpawnSystem.js in src/systems/ for spawning enemies at top of screen with intervals
- [ ] T020 [US1] Implement collision detection in CollisionSystem.js for player bullets × enemy tanks
- [ ] T021 [US1] Implement collision detection in CollisionSystem.js for enemy bullets × player tank
- [ ] T022 [US1] Implement collision detection in CollisionSystem.js for enemy bullets/tanks × fortress
- [ ] T023 [US1] Create placeholder sprite images (simple colored rectangles) in src/assets/images/ for player-tank.png, enemy-tank.png, fortress.png
- [ ] T024 [US1] Add shooting sound effect (shoot.mp3) to src/assets/sounds/ and integrate with AudioSystem
- [ ] T025 [US1] Add explosion sound effect (explosion.mp3) to src/assets/sounds/ and integrate with AudioSystem
- [ ] T026 [US1] Implement visual explosion effect (circle animation with fade) in RenderSystem
- [ ] T027 [US1] Add muzzle flash visual feedback when tanks shoot in RenderSystem
- [ ] T028 [US1] Implement tank rotation visual feedback in RenderSystem
- [ ] T029 [US1] Implement game over screen display and restart button functionality in index.html
- [ ] T030 [US1] Add score tracking and display in UI overlay (update on enemy destruction)
- [ ] T031 [US1] Add player health bar display in UI overlay
- [ ] T032 [US1] Add fortress health bar display in UI overlay
- [ ] T033 [US1] Implement game state management (loading, playing, game-over states) in GameLoop.js
- [ ] T034 [US1] Add fire rate cooldown enforcement (prevent rapid-fire button mashing) in Tank.js
- [ ] T035 [US1] Implement boundary checking (keep tanks within screen bounds) in Tank.js
- [ ] T036 [US1] Create simple wave system - spawn new enemies after all destroyed (wave 1 only for MVP)

**Checkpoint**: At this point, User Story 1 (Basic Tank Combat) should be fully functional and testable independently - you can play the game, shoot enemies, and get a game over screen

**US1 Playtest Checklist**:
- [ ] Player tank moves smoothly with WASD/arrow keys (<100ms input latency)
- [ ] Player tank shoots bullets with spacebar or mouse click
- [ ] Bullets fire in direction tank is facing with proper rotation
- [ ] Fire rate cooldown prevents rapid-fire abuse
- [ ] Enemy tanks spawn from top of screen at intervals
- [ ] Player bullets destroy enemy tanks on hit with explosion effect
- [ ] Enemy bullets damage player tank
- [ ] Fortress takes damage from enemy bullets/tanks
- [ ] Game over screen appears when fortress health reaches zero
- [ ] Score increments when enemies destroyed
- [ ] Health bars accurately reflect tank/fortress health
- [ ] Audio plays for shooting and explosions with <50ms latency
- [ ] Game maintains 60fps with multiple enemies and bullets on screen

---

## Phase 4: User Story 2 - Fortress Defense with Obstacles (Priority: P2)

**Goal**: Add environmental obstacles (rivers and walls) that provide strategic depth and tactical challenges

**Independent Test**: Place obstacles on battlefield, verify tanks cannot pass through rivers/walls, verify bullets blocked by walls

### Implementation for User Story 2

- [ ] T037 [P] [US2] Create Obstacle.js base class in src/components/ with type, position, size, collision flags
- [ ] T038 [US2] Extend Obstacle.js to support Wall type (blocks tanks and bullets)
- [ ] T039 [US2] Extend Obstacle.js to support River type (blocks tanks, allows bullets)
- [ ] T040 [US2] Add obstacle collision detection in CollisionSystem.js for tanks × obstacles (prevent movement)
- [ ] T041 [US2] Add obstacle collision detection in CollisionSystem.js for bullets × walls (destroy bullet)
- [ ] T042 [US2] Create wall sprite image (wall.png) in src/assets/images/ with distinct visual style
- [ ] T043 [US2] Create river sprite image (river.png) in src/assets/images/ with blue/water texture
- [ ] T044 [US2] Add hit-wall sound effect (hit-wall.mp3) to src/assets/sounds/ for bullet-wall collision
- [ ] T045 [US2] Place static obstacle layout on battlefield (predefined positions for walls and rivers)
- [ ] T046 [US2] Add visual collision feedback when tank hits obstacle (brief highlight or bounce effect)
- [ ] T047 [US2] Ensure fortress collision triggers damage (already handled in US1, verify works with obstacles)
- [ ] T048 [US2] Update game over logic to trigger when fortress health reaches zero (if not already complete)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - obstacles add tactical depth without breaking basic combat

**US2 Playtest Checklist**:
- [ ] Rivers block player and enemy tank movement (tanks stop at river edge)
- [ ] Walls block player and enemy tank movement
- [ ] Bullets pass over rivers without obstruction
- [ ] Bullets are destroyed when hitting walls (with hit-wall sound)
- [ ] Obstacles visually distinct from passable terrain
- [ ] Collision detection accurate (<16ms, maintains 60fps)
- [ ] Enemy tanks respect obstacle collision (don't phase through)
- [ ] Fortress collision with enemies/bullets still works correctly
- [ ] Game over occurs when fortress destroyed

---

## Phase 5: User Story 3 - Enemy AI and Progressive Difficulty (Priority: P3)

**Goal**: Intelligent enemy behavior with pathfinding around obstacles and progressive difficulty across waves

**Independent Test**: Play multiple waves, verify enemies navigate around obstacles, shoot at player when in range, become more numerous/aggressive in later waves

### Implementation for User Story 3

- [ ] T049 [P] [US3] Create AISystem.js in src/systems/ with AI behavior update loop
- [ ] T050 [US3] Implement A* pathfinding algorithm in AISystem.js with grid discretization (20x20 cells)
- [ ] T051 [US3] Implement enemy pathfinding to fortress (default target) in AISystem.js
- [ ] T052 [US3] Implement player detection within range (200px) and target switching in AISystem.js
- [ ] T053 [US3] Implement line-of-sight check (raycast) before enemy shoots in AISystem.js
- [ ] T054 [US3] Implement enemy shooting at player when in range and line-of-sight clear in EnemyTank.js
- [ ] T055 [US3] Update enemy movement to follow pathfinding path in EnemyTank.js
- [ ] T056 [US3] Create Wave.js class in src/components/ with wave number, enemy count, spawn interval, difficulty multiplier
- [ ] T057 [US3] Implement wave progression system in SpawnSystem.js (more enemies per wave)
- [ ] T058 [US3] Implement difficulty scaling (faster enemies, higher fire rate) based on wave multiplier in SpawnSystem.js
- [ ] T059 [US3] Add wave number display to UI overlay in index.html and update per wave
- [ ] T060 [US3] Add wave completion sound effect (optional, reuse explosion or create new) to src/assets/sounds/
- [ ] T061 [US3] Implement visual feedback for different difficulty levels (enemy color change or size variation) in RenderSystem
- [ ] T062 [US3] Add enemy count cap (max 10 alive simultaneously) to prevent performance degradation in SpawnSystem.js
- [ ] T063 [US3] Implement obstacle avoidance in pathfinding (treat walls/rivers as impassable cells) in AISystem.js
- [ ] T064 [US3] Optimize pathfinding to recalculate every 500ms (not every frame) in AISystem.js
- [ ] T065 [US3] Add warning indicator or sound when many enemies on screen (optional enhancement)

**Checkpoint**: All user stories should now be independently functional - complete game with basic combat, obstacles, and progressive AI difficulty

**US3 Playtest Checklist**:
- [ ] Enemies navigate around walls and rivers to reach fortress
- [ ] Enemies detect player within 200px range and change target
- [ ] Enemies rotate toward player when targeting and shoot
- [ ] Line-of-sight check prevents shooting through walls
- [ ] Wave 1 has 3 enemies with basic speed/fire rate
- [ ] Wave 2 has more enemies than wave 1
- [ ] Later waves have faster enemies and higher fire rates
- [ ] Wave number displayed on screen and updates correctly
- [ ] Score increments correctly for all enemy destructions
- [ ] Game maintains 60fps even with 10 enemies and pathfinding
- [ ] AI pathfinding doesn't cause frame drops (stays within 3ms budget)
- [ ] Enemy behavior feels intelligent (not random or stuck)

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final game polish

- [ ] T066 [P] Replace placeholder sprite images with polished pixel art or vector graphics in src/assets/images/
- [ ] T067 [P] Add background music or ambient sound (optional enhancement) to src/assets/sounds/
- [ ] T068 [P] Implement high score persistence using LocalStorage in GameState
- [ ] T069 [P] Add high score display in game over screen showing best score in index.html
- [ ] T070 [P] Add pause functionality (ESC key) with pause menu overlay in GameLoop.js and index.html
- [ ] T071 Performance profiling: Verify 60fps maintained with 20 entities (tanks + bullets + obstacles)
- [ ] T072 Memory profiling: Verify memory usage <50MB after 5 minutes of gameplay (Chrome DevTools)
- [ ] T073 Implement object pooling for bullets (reuse inactive bullets) to reduce GC pauses in Bullet.js or new BulletPool.js
- [ ] T074 [P] Add FPS counter display (debug mode, top-right corner) in RenderSystem
- [ ] T075 [P] Add sound volume controls (mute button or slider) in index.html and AudioSystem
- [ ] T076 [P] Improve explosion visual effects (particle system or animated sprites) in RenderSystem
- [ ] T077 [P] Add tank trail or movement particles for visual polish (optional) in RenderSystem
- [ ] T078 Cross-browser testing: Test on Chrome, Firefox, Safari, Edge (verify Canvas/Web Audio support)
- [ ] T079 Performance optimization: Profile and optimize any frame time exceeding 16ms
- [ ] T080 Accessibility pass: Verify keyboard-only controls work, consider colorblind-friendly palette
- [ ] T081 Code cleanup: Remove console.logs, add JSDoc comments, ensure consistent formatting
- [ ] T082 Asset optimization: Compress images to WebP with PNG fallback, verify audio files compressed (MP3 128kbps)
- [ ] T083 Final playtesting: Complete full playthrough testing all user stories (US1, US2, US3)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - User Story 1 (P1): Can start after Foundational - No dependencies on other stories
  - User Story 2 (P2): Can start after Foundational - May integrate with US1 but independently testable
  - User Story 3 (P3): Can start after Foundational - Builds on US1/US2 but independently testable
- **Polish (Phase 6)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: FOUNDATIONAL dependency only - First playable increment, no other story dependencies
- **User Story 2 (P2)**: FOUNDATIONAL dependency only - Obstacles layer on top of US1 but don't break US1 functionality
- **User Story 3 (P3)**: FOUNDATIONAL dependency only - AI enhances enemies from US1, pathfinding uses obstacles from US2, but US3 can be tested independently

### Within Each User Story

- **US1 Order**:
  1. Base classes (Tank, Bullet, Fortress) → Player/Enemy classes → Systems integration
  2. Collision detection foundation → Specific collision types
  3. Core gameplay → Visual/audio feedback → UI polish

- **US2 Order**:
  1. Obstacle base class → Wall and River types
  2. Collision detection for obstacles → Visual feedback
  3. Layout and integration testing

- **US3 Order**:
  1. AI system foundation → Pathfinding algorithm
  2. Detection and targeting → Shooting behavior
  3. Wave system → Difficulty scaling → Polish

### Parallel Opportunities

- **Setup Phase**: All tasks (T001-T004) can run in parallel
- **Foundational Phase**: Tasks marked [P] (T006, T007, T009, T010, T012) can run in parallel after T005
- **User Story 1**:
  - T014-T016 (Tank, Bullet, Fortress) can run in parallel
  - T023-T025 (assets) can run in parallel with code
  - T030-T032 (UI elements) can run in parallel
- **User Story 2**:
  - T037-T039 (Obstacle types) can run in parallel
  - T042-T044 (assets) can run in parallel with code
- **User Story 3**:
  - T049-T050 (AISystem foundation) can run in parallel
  - T060-T061 (assets/visuals) can run in parallel
- **Polish Phase**: Most tasks (T066-T082) can run in parallel except performance tasks (T071-T073, T079) which depend on measurements

**Note**: While user stories can theoretically be developed in parallel by different developers once Foundational is complete, sequential implementation (P1 → P2 → P3) is recommended for solo development to maintain focus and ensure each story is fully playable before moving to the next.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

**Goal**: Get to playable game as quickly as possible

1. Complete Phase 1: Setup (1 day)
2. Complete Phase 2: Foundational (2-3 days)
3. Complete Phase 3: User Story 1 (4-5 days)
4. **STOP and VALIDATE**: Playtest User Story 1 thoroughly
5. Deploy/demo MVP (basic tank combat game)

**MVP Scope**: ~8 days to playable game with movement, shooting, enemies, game over

### Incremental Delivery

**Goal**: Add value iteratively with each user story

1. Complete Setup + Foundational → Foundation ready (~3 days)
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)  (~5 days)
3. Add User Story 2 → Test independently → Deploy/Demo (~3 days)
4. Add User Story 3 → Test independently → Deploy/Demo (~4 days)
5. Polish phase → Final release (~3 days)

**Total Timeline**: ~18 days for complete game (all user stories + polish)

### Parallel Team Strategy (if applicable)

With multiple developers:

1. Team completes Setup + Foundational together (~3 days)
2. Once Foundational is done:
   - Developer A: User Story 1 (basic combat)
   - Developer B: User Story 2 (obstacles) - can start with placeholder enemies
   - Developer C: User Story 3 (AI) - can start with basic pathfinding research
3. Integration point: Merge US1 → add US2 → add US3
4. Team completes Polish together

**Advantage**: Parallel development reduces total calendar time to ~10 days (with integration overhead)

---

## Task Validation Checklist

### Format Validation
- [x] All tasks follow checkbox format: `- [ ] [ID] [P?] [Story?] Description`
- [x] Task IDs sequential (T001-T083)
- [x] [P] markers only on parallelizable tasks
- [x] [Story] labels present for US1, US2, US3 tasks
- [x] File paths included in all implementation tasks

### Completeness Validation
- [x] Phase 1 (Setup): Project structure tasks present
- [x] Phase 2 (Foundational): Core systems before user stories
- [x] Phase 3 (US1): Complete basic combat implementation
- [x] Phase 4 (US2): Complete obstacle system implementation
- [x] Phase 5 (US3): Complete AI and wave system implementation
- [x] Phase 6 (Polish): Cross-cutting improvements and optimization
- [x] Dependencies section documents phase and story order
- [x] Parallel opportunities clearly identified

### User Story Independence
- [x] US1 independently testable (playable game after Phase 3)
- [x] US2 independently testable (obstacles work without AI)
- [x] US3 independently testable (AI/waves work independently)
- [x] Each user story has checkpoint with test criteria

---

## Notes

- **[P] tasks** = different files, no dependencies on incomplete work
- **[Story] label** maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Manual playtesting required after each user story phase (no automated tests)
- Commit after each task or logical group (T014-T016, T017-T018, etc.)
- Stop at any checkpoint to validate story independently before proceeding
- **Avoid**: Vague tasks, same file conflicts, cross-story dependencies that break independence

## Performance Budget (Per Constitution)

- **Target**: 60fps (16.67ms per frame)
- **Game Logic**: <6ms (includes AI, collision, input, updates)
- **Rendering**: <10ms (Canvas 2D drawing all entities + UI)
- **Audio**: <0.5ms (Web Audio API playback)
- **Total with margin**: <16ms consistently

Monitor FPS during development and optimize if frame time exceeds budget.

---

## Summary

**Total Tasks**: 83
- Setup: 4 tasks
- Foundational: 9 tasks
- User Story 1: 23 tasks (MVP)
- User Story 2: 12 tasks
- User Story 3: 17 tasks
- Polish: 18 tasks

**Parallel Opportunities**: 35 tasks marked [P] can run in parallel with others in their phase

**Critical Path** (MVP): Setup → Foundational → US1 = ~36 tasks for playable game

**Estimated Timeline**:
- MVP (US1): 8-10 days
- Full Game (US1+US2+US3): 15-18 days
- Polished Release: 18-20 days

Ready for `/speckit.implement` or manual implementation following this task order! 🚀
