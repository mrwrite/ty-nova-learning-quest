## Context

The game is a static Phaser 3 and TypeScript application with semantic DOM menus and learning overlays. Two levels already share character configuration, `PlayerController`, keyboard/touch input, health/checkpoint recovery, audio, question selection, event delivery, completion, and browser-local progress. Level identity is represented by `ImplementedLevelId`, and version-2 progress uses an explicit record containing the two implemented levels.

Wordwood Forest must add reading and language arts without changing approved character art or weakening the verified mathematics levels. The third level needs forest-specific motion that remains predictable for children and reduced-motion users, and longer language prompts that fit desktop, tablet, and mobile-landscape overlays.

## Goals / Non-Goals

**Goals:**

- Make Wordwood Forest a complete third adventure unlocked per character by Number Caverns completion.
- Reuse the current runtime boundaries while adding configurable swaying-branch and bloom-platform state.
- Add 40 original, validated language-arts questions and optional passage support.
- Preserve version-1 and version-2 progress while storing Wordwood results separately.
- Report three levels clearly in the parent view and verify regression, accessibility, persistence, and responsive layouts.

**Non-Goals:**

- Implementing Science Station or Castle of Knowledge.
- Changing character artwork, movement identity, or animation mappings.
- Adding a backend, accounts, analytics, remote assets, or external curriculum services.
- Building a generic level editor or an abstraction layer beyond the five-level roadmap's needs.

## Decisions

### Treat Wordwood Forest as a third implemented level

`ImplementedLevelId` and the level registry will include `wordwood-forest`. The registry remains the source of order, availability, labels, collectible target, scene, prerequisite, gate, and exit metadata. Unlocking remains derived from the selected character's prerequisite completion rather than redundant saved flags.

Alternative: store explicit unlock booleans. This was rejected because derived unlocks automatically honor migrated Number Caverns completion and cannot become inconsistent with completion records.

### Upgrade progress to version 3

The version-2 data shape has a closed two-level record, so version 3 will add a Wordwood record explicitly. The parser will retain dedicated version-1 and version-2 paths, sanitize every level independently, preserve mute and character choice, and default only missing or malformed values.

Alternative: keep schema version 2 and silently add a key. This was rejected because the persisted contract materially changes and explicit migration tests are safer.

### Use a dedicated scene with shared systems

`WordwoodForestScene` will orchestrate declarative geometry and forest mechanics while reusing the shared player, health, checkpoint, input, audio, events, collectible tracker, gate overlay, and completion flow. Procedural textures and shapes keep the environment original and offline.

Alternative: generalize all three scenes into one data interpreter first. This was rejected because it would add broad regression risk and delay the playable slice.

### Model forest mechanics with small reusable state helpers

Swaying branches use configured endpoints and slow reversible velocity. Bloom platforms use a pure state machine (`dormant`, `opening`, `ready`, `resetting`) driven by proximity and elapsed time. Respawn resets both behaviors. Reduced motion shortens travel amplitude and makes bloom state changes slower and visually explicit.

Alternative: tween-only scene logic. This was rejected because pure state is easier to test, reset, and reuse.

### Extend questions backward-compatibly

`Question.subject` will support mathematics and language arts, and an optional `passage` field will hold short original reading text. Wordwood banks remain separate by level and character. Existing deterministic shuffle and answer evaluation remain unchanged.

Alternative: place passages inside prompts. This was rejected because a separate field enables clearer semantic rendering and responsive styling.

### Keep the Learning Gate in the DOM

The existing overlay will render an optional passage, level-specific grade/subject label, supportive retry text, and Word Gate success state. Phaser physics remains paused until the intended continuation action.

Alternative: render questions in Phaser. This was rejected because the DOM has stronger keyboard navigation, focus management, touch targets, wrapping, and screen-reader semantics.

## Risks / Trade-offs

- [Longer Ty passages could overflow small screens] → Use a scroll-limited challenge panel, concise original passages, responsive text, and browser inspection at 844 by 390.
- [Moving branches could feel unpredictable] → Use slow deterministic paths, visible supports, labels, safe landings, and respawn reset.
- [Bloom timing could block progress] → Trigger early, hold the ready state, provide an alternate safe return, and reset automatically.
- [Schema migration could lose prior progress] → Maintain explicit version-1/version-2 fixtures and sanitize each sibling level independently.
- [A third Phaser scene increases the main bundle] → Accept the current static Phaser bundle for this slice and document Vite's advisory; no new runtime dependency is added.
- [Four-to-six-minute pacing varies by child] → Build a forgiving 7,500-pixel route and record child playtesting as a remaining tuning step.

## Migration Plan

1. Parse version-1 records through the existing Sunny Trail mapping and add default Number Caverns and Wordwood records.
2. Parse version-2 records by preserving Sunny Trail and Number Caverns values and adding a default Wordwood record.
3. Parse version-3 records by sanitizing all three levels independently.
4. Persist version 3 on the next mutation without erasing valid prior values.
5. Derive Wordwood unlocking from Number Caverns completion.

Rollback can continue reading version-2 data only if users have not written version 3. Because completed Level 3 data is new, a rollback would not understand it; production deployment should therefore retain the version-3 parser after release.

## Open Questions

No blocking design questions remain. Child playtesting may later tune branch speed, bloom delay, route pacing, and language difficulty without changing the contracts in this change.
