## Context

This is a new, static, browser-only educational platform game for two children using a supplied private sprite package. The first slice must prove a complete three-to-five-minute loop on desktop and touch devices while keeping curriculum, character tuning, level layout, persistence, and Phaser rendering independently maintainable. The application has no backend and must tolerate unavailable or malformed browser storage.

## Goals / Non-Goals

**Goals:**

- Deliver the full Sunny Trail journey for Ty and Nova with shared platform systems and character-specific configuration.
- Keep educational content typed, validated, deterministic under test, and independent of Phaser.
- Make keyboard, pointer, and simultaneous touch controls first-class.
- Persist only anonymous progress and preferences locally through a versioned boundary.
- Produce a static build with meaningful unit and browser coverage.

**Non-Goals:**

- Building the other four roadmap levels, accounts, networking, formal curriculum certification, analytics, multiplayer, or a generalized game engine.
- Producing new character art or modifying the approved child designs.
- Requiring audio, motion, a keyboard, or storage availability to understand and complete the game.

## Decisions

### Phaser canvas plus semantic DOM overlays

Phaser Arcade Physics owns real-time platforming, camera, animation, and collision. Menus, learning questions, parent progress, help, touch controls, pause, and completion use semantic DOM layered over the canvas. This gives native focus, screen-reader labeling, responsive layout, and reliable browser tests while avoiding inaccessible canvas-only forms. A Phaser-only UI was rejected because focus management and long text would require custom reimplementation.

### One gameplay scene backed by typed configuration

`SunnyTrailScene` consumes `CharacterConfig` and level constants; the shared `PlayerController` applies movement, coyote time, jump buffering, health feedback, and animation state. Ty and Nova differ only through typed data. Level geometry is created from declarative platform/hazard/star/checkpoint definitions so a later level can reuse systems without prematurely building a framework.

### Sprite sheets follow the supplied manifest

The two 1536×1024 sheets load as 384×512 frames. Frame order and timing come from the retained manifest. Sprites preserve aspect ratio, use a bottom-center origin, flip horizontally for left movement, and use character-specific Arcade bodies sized independently of transparent padding. The individual-frame approach was rejected because a single local sheet per character is simpler and equally faithful.

### DOM event bridge between shell and Phaser

A small typed event bus communicates character selection, gate opening, answers, pause commands, progress updates, and navigation. Application state remains in an explicit session store rather than scattered globals. The bridge lets unit-testable services remain Phaser-independent and lets Playwright drive deterministic browser flows through a development/test query mode.

### Data-driven learning content

Question objects use a reusable schema with IDs, grade, subject, skill, prompt, shuffled choices, correct answer, explanation, difficulty, and optional standards references. A seeded PRNG selects three unique questions. Evaluation accepts only the declared correct choice; academic mistakes keep the same question available, add an attempt, display supportive reasoning, and never touch health.

### Versioned local storage boundary

A single `ProgressStorage` service owns `localStorage`. It parses unknown input defensively, migrates known older shapes, sanitizes unsupported values, and falls back to in-memory defaults when access throws. Records are separate by character and store completions, best stars, learning totals, per-skill totals, and last-played timestamps. Version 1 contains no personal or device data.

### Original procedural environment and audio

Sunny Trail uses Phaser graphics primitives and locally rendered geometry for sky, hills, grass, signs, logs, puddles, stars, gate, and finish. A centralized Web Audio service synthesizes short original cues and degrades silently. This avoids remote dependencies and copyright ambiguity.

### Test layers

Vitest covers content/schema validation, deterministic selection, evaluation, movement-independent health/checkpoint models, metrics, storage parsing/migration, and separate-character persistence. Playwright covers menu/selection, entering the scene, gate grade correctness, supportive retry, three-answer unlock, deterministic completion, refresh persistence, and separate parent summaries. Test-only shortcuts are enabled only when `import.meta.env.MODE === "test"` or the Vite `?e2e=1` flag is present and do not appear in normal navigation.

## Risks / Trade-offs

- [Large transparent sprite cells can make collision feel inaccurate] → Use independent body dimensions/offsets and a development diagnostic with visible bodies and ground guides.
- [Mobile browser viewport and multitouch differences] → Use fixed overlay controls, pointer IDs, `touch-action: none`, landscape-friendly placement, resize observation, and representative Playwright viewports.
- [Autoplay policies can block Web Audio] → Initialize after user input, keep every cue optional, and provide persistent mute plus complete visual feedback.
- [Procedural environment is less detailed than final art] → Keep environment creation isolated and data-driven so art can replace shapes without changing gameplay.
- [`localStorage` can be disabled or corrupt] → Catch every access, sanitize parsed values, and continue the current session with safe defaults.
- [A deterministic test path could weaken production play] → Guard it behind an explicit E2E flag and exclude all shortcuts from menus and standard runs.

## Migration Plan

This is a new application with no production data. Deploy the generated `dist/` directory to any static host. Future schema changes increment the storage version and add migration functions; rollback remains safe because version 1 data contains only optional aggregate progress and can be reset from the parent view.

## Open Questions

No blocking questions remain. Child play-testing will determine final movement tuning, body offsets, level pacing, and the next OpenSpec change (`add-number-caverns-level`).
