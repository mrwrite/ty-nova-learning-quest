## ADDED Requirements

### Requirement: Sunny Trail regression protection

The existing Sunny Trail journey, approved character integration, double jump, ground alignment, controls, learning challenge, persistence, parent reporting, and accessibility behavior SHALL remain functional.

#### Scenario: Existing browser journey

- **WHEN** the Sunny Trail Playwright flow runs after Number Caverns is added
- **THEN** selection, gate retry/unlock, completion, refresh, and separate-character reporting still pass

### Requirement: Responsive accessible cave experience

Level selection, cave HUD, controls, Number Gate, completion, and parent views SHALL remain keyboard/touch accessible with visible focus, large targets, readable contrast, text labels, mute-independent cues, reduced-motion accommodation, focus-loss pause, fullscreen support, and landscape-safe placement.

#### Scenario: Touch mobile gate

- **WHEN** a touch-enabled 844×390 viewport enters Number Caverns and reaches the Number Gate
- **THEN** movement/jump/pause controls remain usable without obstructing the player, HUD, or challenge

### Requirement: Automated multi-level verification

Unit and Playwright tests SHALL cover level order/availability, character-specific unlocks, question validation/routing, global IDs, platform state, crystals, checkpoint recovery, migration, per-level metrics, parent calculations, completion persistence, and desktop/mobile critical journeys.

#### Scenario: Complete verification

- **WHEN** formatting, type checking, lint, Vitest, production build, Playwright, and strict OpenSpec validation run
- **THEN** every applicable command completes successfully or an exact environment-only limitation is reported

### Requirement: Number Caverns documentation

Documentation SHALL cover level selection/unlocks, cave mechanics, crystals, Number Gate curriculum, typed level/question extension, version-2 migration, parent reporting, tests, accessibility, provenance, limitations, and the deferred Wordwood Forest change.

#### Scenario: Contributor extension

- **WHEN** a contributor follows the updated level and question instructions
- **THEN** they can identify the required configuration, content, storage, scene, validation, and browser-test integration points
