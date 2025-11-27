<!--
Sync Impact Report - Constitution Update
Version: 1.0.0 (Initial ratification)
Date: 2025-11-25

Modified Principles:
- All principles (initial creation)

Added Sections:
- I. Modular Game Components
- II. Performance-First Rendering
- III. Browser-Native Standards
- IV. Incremental Feature Development
- V. Player Experience Validation
- Development Workflow
- Quality Standards
- Governance

Removed Sections:
- None (initial version)

Template Updates Required:
- ✅ plan-template.md - Constitution Check section references these principles
- ✅ spec-template.md - User scenarios align with player experience principle
- ✅ tasks-template.md - Task organization supports modular development
- ⚠ All command files - Should reference constitution for agent guidance (review recommended)

Follow-up TODOs:
- None (all placeholders filled)
-->

# Web Game Constitution

## Core Principles

### I. Modular Game Components

Every game feature MUST be built as a self-contained, reusable module:

- Components MUST have clear, single responsibilities (rendering, input, physics, state)
- Each module MUST be independently testable without full game context
- Modules MUST communicate through well-defined interfaces (events, APIs)
- No direct coupling between unrelated game systems
- Configuration-driven behavior preferred over hard-coded logic

**Rationale**: Browser games grow complex quickly. Modular architecture enables parallel development,
easier debugging, and component reuse across different game modes or future games.

### II. Performance-First Rendering

Game loop and rendering MUST maintain 60fps under normal gameplay conditions:

- Frame budget: 16ms per frame (includes game logic + rendering)
- Use RequestAnimationFrame for game loop (no setInterval/setTimeout for main loop)
- Profile before optimizing, but avoid known performance anti-patterns from the start
- Canvas-based rendering for 2D games; consider WebGL for complex graphics
- Asset loading MUST be asynchronous with progress feedback
- Minimize DOM manipulation during game loop; batch updates when necessary

**Rationale**: Smooth gameplay is non-negotiable for player experience. Poor performance causes
player frustration and abandonment. Browser games compete with native apps and must feel responsive.

### III. Browser-Native Standards

Leverage modern browser APIs and standards; minimize external dependencies:

- Use Canvas API, Web Audio API, Gamepad API where applicable
- Prefer vanilla JavaScript or minimal framework (avoid heavy libraries for simple tasks)
- ES6+ features are acceptable for modern browser targets
- LocalStorage/IndexedDB for persistence when needed
- Progressive enhancement: core gameplay works without cutting-edge features
- Document browser compatibility requirements clearly

**Rationale**: Browser APIs are well-optimized and maintained. Heavy frameworks add download time,
complexity, and potential compatibility issues. Native APIs ensure longevity and performance.

### IV. Incremental Feature Development

Features MUST be delivered as independently playable increments:

- Each user story in spec.md MUST produce a playable game state
- First story (P1) MUST be a complete minimal playable experience
- Subsequent stories add gameplay depth without breaking existing features
- Prefer feature toggles over long-lived branches
- Every increment MUST be demonstrable and testable by players

**Rationale**: Games are experiential—seeing it work is essential for feedback. Incremental delivery
enables rapid playtesting, early pivots, and continuous validation of fun factor.

### V. Player Experience Validation

Player-facing changes MUST include usability and feedback validation:

- Visual feedback for all player actions (button states, sound effects, animations)
- Error states MUST be communicated clearly (e.g., "Not enough coins" vs silent failure)
- Accessibility considerations: keyboard controls, colorblind-friendly palettes, text readability
- Playtest each user story with at least one external tester before marking complete
- Input latency MUST feel responsive (<100ms from action to visual feedback)

**Rationale**: Games are built for players, not developers. What seems obvious in code may confuse
players. Early validation prevents building features players won't understand or enjoy.

## Development Workflow

### Feature Lifecycle

1. **Specification** (`/speckit.specify`): Define user stories as playable scenarios
2. **Planning** (`/speckit.plan`): Research technical approach, define architecture
3. **Task Breakdown** (`/speckit.tasks`): Organize by user story for incremental delivery
4. **Implementation** (`/speckit.implement`): Build in priority order (P1 → P2 → P3)
5. **Validation**: Playtest each story independently before moving to next

### Branch Strategy

- Feature branches: `###-feature-name` format
- Branch per user story for large features
- Merge to main after playtest validation
- No long-lived development branches (merge or toggle incomplete features)

### Testing Requirements

Tests are OPTIONAL unless explicitly requested in feature specifications. When included:

- Unit tests for game logic (scoring, collision detection, state machines)
- Integration tests for multi-component interactions (physics + rendering + input)
- Manual playtest required for all player-facing features (automated UI tests optional)

## Quality Standards

### Code Organization

- `src/` for game code: components/, systems/, utils/, assets/
- `tests/` if testing requested
- `docs/` for player guides, technical architecture
- Keep game loop separate from individual game systems

### Performance Budgets

- Initial page load: <3 seconds to interactive gameplay
- Asset loading: Show progress, never block rendering thread
- Memory: Profile and prevent leaks (especially with canvas/audio contexts)
- FPS: Maintain 60fps with up to 100 active game entities (adjust based on game complexity)

### Complexity Constraints

- Avoid over-engineering: Build for current requirements, not hypothetical future
- Justify any addition of build tools, transpilers, or frameworks (explain why browser APIs insufficient)
- Maximum 3 external runtime dependencies for core gameplay (polyfills/dev tools don't count)
- Prefer composition over inheritance for game entities

## Governance

### Amendment Process

- Constitution changes require documented rationale and impact assessment
- Version bump reflects scope: MAJOR (breaking governance), MINOR (new principle), PATCH (clarification)
- All amendments MUST update dependent templates (plan, spec, tasks) to maintain consistency
- Approval required from project maintainer before ratification

### Compliance Review

- All feature PRs MUST verify alignment with principles I-V
- Complexity violations MUST be justified in plan.md Complexity Tracking section
- Performance regressions MUST be profiled and explained
- Player experience validation MUST be documented for user-facing changes

### Version Control

This constitution is the authoritative source for project governance. In case of conflict between
constitution and other documentation, the constitution takes precedence. Use semantic versioning
for amendments.

**Version**: 1.0.0 | **Ratified**: 2025-11-25 | **Last Amended**: 2025-11-25
