## Context

The current static Phaser/Vite game has one implemented level, one pair of character-specific question banks, and a version-1 progress document whose fields are named for Sunny Trail. Real-time gameplay is isolated in `SunnyTrailScene`, while accessible menus and Learning Gate interaction use semantic DOM in `main.ts`. Shared character, player, input, health, checkpoint, audio, question-selection, and persistence boundaries are already working and fully tested.

Number Caverns must add a complete second loop without destabilizing Sunny Trail or building abstractions for three unavailable levels. The largest cross-cutting concerns are typed level identity, level-specific question routing, per-level summaries and persistence, and predictable moving/crumbling platform mechanics.

## Goals / Non-Goals

**Goals:**

- Preserve the current Sunny Trail behavior, controls, approved character artwork, and existing saved data.
- Add a clear character → level selection → gameplay flow with per-character unlock derivation.
- Deliver a readable four-to-six-minute cave level that uses the shared controller and recovery systems.
- Make question selection and storage explicitly level-aware while keeping content and calculations Phaser-independent.
- Add reusable, testable configuration/state for moving and crumbling platforms without creating a general engine.
- Verify desktop, tablet, and touch-mobile layouts and critical multi-level browser journeys.

**Non-Goals:**

- Implementing Wordwood Forest or later levels, making Coming Soon cards interactive, adding a backend/PWA, changing approved character art, or claiming curriculum certification.
- Converting Sunny Trail wholesale to a generic scene superclass when small shared helpers and typed contracts suffice.
- Adding third-party runtime libraries or remote art/audio.

## Decisions

### Typed five-entry level registry

A `LevelConfig` registry is the single source for IDs, display strings, order, scene key, subject/theme, collectible name/target, question-bank ID, prerequisite, availability, environment, and gate/checkpoint/exit labels. Only `sunny-trail` and `number-caverns` have scene keys and playable availability. This avoids scattered literals in navigation/storage while not modeling unimplemented geometry.

### Character-first selection and derived unlocks

The main menu opens character selection, then level selection for that character. Number Caverns availability is derived from that character's Sunny Trail completion rather than persisted redundantly. A test/development query override can unlock it for verification, but no production control or normal menu action exposes the override. Derived unlocks make migrated version-1 completions immediately effective and prevent Ty/Nova leakage.

### Dedicated Number Caverns scene using existing boundaries

`NumberCavernsScene` reuses `PlayerController`, `TouchInputState`, `HealthState`, `CheckpointState`, character animations, event bus, audio, and DOM challenge/completion UI. It owns cave-specific geometry and procedural textures. A large scene superclass is rejected because the two layouts have materially different mechanisms and a premature inheritance contract would be harder to maintain than a few shared typed helpers.

### Reusable platform behavior state

Moving platforms use declarative endpoints, duration, and axis with Phaser tweens configured as predictable yoyo loops; Arcade immovable bodies update with the game object and impart platform velocity. Crumbling platforms use a small pure state model (`stable → warning → fallen → resetting → stable`) with configurable warning/reset timing. The scene adapter changes tint/alpha/body state and restores the platform after delay or respawn. Reduced-motion lengthens/softens warning presentation without removing the text/shape cue.

### Numbered procedural crystals and readable cave visuals

Crystal textures, stone, pools, vents, glow bugs, bridge supports, lanterns, and walls are original Phaser shapes. Each collectible includes a visible numeral rendered beside/over the crystal and the HUD says “Crystals.” Deep blue/violet backgrounds are paired with light stone edges, amber guides, cyan crystals, and text signs so navigation does not rely on glow or color alone.

### Level-aware question schema and banks

`Question` gains required `levelId`. Existing Sunny Trail content is updated with `sunny-trail`; new banks live under `content/questions/numberCaverns/`. The bank registry is keyed by level and character, and global validation checks 80 IDs together. Selection and answer evaluation remain unchanged and seeded.

### Version-2 per-level storage with explicit migration

Version 2 contains, per character, a `levels` record for Sunny Trail and Number Caverns. Each level stores completion, best collectible count, sessions, attempted/correct totals, skills, and last-played time. Character-level fields store last played level and latest activity. `parseProgress` detects version 1 and maps every legacy Sunny Trail field—completion, stars, sessions, attempts, correct totals, skills, and timestamp—into the Sunny Trail level record while initializing Number Caverns. Mute and last selection are retained. Unknown/malformed values are sanitized as before.

### Level-aware event summaries and UI

Run summaries use `levelId`, `collectibles`, `totalCollectibles`, and attempts. Gate-open events include `levelId`; the DOM challenge chooses the matching bank and wording. Completion and parent views read level configuration for labels. Sunny Trail scene emissions are adapted without changing gameplay behavior.

### Deterministic browser milestones

Test-mode helpers can select/unlock a level, reach either gate, and finish an already-unlocked scene. They remain guarded by Vite test mode plus the E2E query. Normal physics, academic evaluation, storage, and production menus remain unchanged.

## Risks / Trade-offs

- [Moving platform passengers can slip under Arcade Physics] → Use slow horizontal/vertical paths, broad landing surfaces, immovable bodies, direct body synchronization, and forgiving surrounding recovery platforms.
- [Crumbling timing could strand a child] → Telegraph before falling, provide a nearby safe route/landing, reset automatically, and restore on respawn.
- [Migration could lose aggregate legacy data] → Preserve every version-1 field in the Sunny Trail record and add fixture-level migration tests.
- [Main DOM module can grow] → Extract typed level configuration and progress/card calculations; retain rendering in the established shell for this change.
- [Dark cave palette can reduce readability] → Keep luminance high around platforms, use strong outlines/text signs, and inspect three required viewport classes.
- [Two scenes duplicate some orchestration] → Accept modest scene-level duplication now; extract only proven reusable platform state and typed contracts.

## Migration Plan

1. Deploy code that parses both schema versions but always writes version 2.
2. On first load, migrate a valid version-1 document in memory and persist it on the next update.
3. Derive Number Caverns unlock from migrated Sunny Trail completion.
4. Preserve the existing storage key, mute preference, last character, and all Sunny Trail records.
5. Rollback to version 1 is not guaranteed to read version 2 Number Caverns fields, but its defensive parser will not crash; the parent reset remains available.

## Open Questions

No blocking questions remain. Child play-testing will determine final platform timings and four-to-six-minute pacing. The intentionally deferred next change is `add-wordwood-forest-level`.
