## Why

Sunny Trail proves the core game loop, but the game needs a second distinct level to validate character-specific progression, reusable platform mechanics, and durable per-level learning records. Number Caverns expands the child journey with welcoming cave exploration and focused number practice while preserving all existing progress and gameplay.

## What Changes

- Add a child-friendly level-selection flow containing Sunny Trail, Number Caverns, and three visibly non-interactive Coming Soon roadmap cards.
- Unlock Number Caverns separately for Ty and Nova after that character completes Sunny Trail, with a guarded development/test override.
- Add a complete original Number Caverns platforming scene with cave visuals, 18 numbered crystals, moving platforms, a bridge, a telegraphed reusable crumbling platform, cave hazards, checkpoint recovery, Number Gate, exit, celebration, and completion summary.
- Add 20 new grade-1 Number Caverns questions for Nova and 20 new grade-5 Number Caverns questions for Ty, selected by level and character through the existing seeded, non-repeating challenge service.
- Generalize typed level configuration, game events, summaries, collectible labels, and navigation only as needed for two implemented levels.
- Migrate browser-local progress from version 1 to version 2 with separate per-character, per-level completion, collectibles, learning totals, skills, last activity, and unlock calculations.
- Expand parent progress, unit/browser tests, accessibility verification, and documentation for multiple levels.

## Capabilities

### New Capabilities

- `level-selection-and-progression`: Typed level registry, character-specific unlock rules, level cards, navigation, availability, and Coming Soon behavior.
- `number-caverns-gameplay`: Complete Number Caverns environment, platforming, hazards, reusable moving/crumbling platform behaviors, crystals, checkpoint, gate, exit, and completion.
- `number-caverns-learning`: Level-specific Nova and Ty question banks, Number Gate routing, supportive retries, seeded selection, and grade-appropriate content validation.
- `per-level-progress-and-reporting`: Version-2 storage migration, per-level character records, unlock derivation, completion persistence, and parent summaries.
- `number-caverns-quality`: Accessibility, responsive/browser verification, regression coverage, static build quality, and extension documentation.

### Modified Capabilities

None. The prior Sunny Trail capability specs remain in their completed change and are preserved without reducing their requirements.

## Impact

- Adds one Phaser scene, level configuration/data, level-specific question banks, reusable platform behavior models/controllers, and multi-level DOM views.
- Changes the local progress document from schema version 1 to version 2 through an explicit lossless migration.
- Extends existing event and summary types from Sunny-Trail-specific fields to level-aware fields while retaining compatibility at the UI boundary.
- Adds no runtime dependency, backend, account, analytics, tracking, or remote asset.
