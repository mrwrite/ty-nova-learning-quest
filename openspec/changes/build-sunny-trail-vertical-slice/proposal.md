## Why

Ty and Nova need a safe, private, browser-based learning game that combines approachable platforming with grade-aligned practice and works without accounts or a backend. This first vertical slice establishes the reusable game foundation and proves the complete child and parent experience with one polished level.

## What Changes

- Add a responsive Phaser 3 platform game with title, character selection, Sunny Trail gameplay, pause/help, completion, and replay flows.
- Integrate the supplied approved Ty and Nova sprites using manifest-defined frames and typed, character-specific movement and curriculum configuration.
- Add forgiving platforming with keyboard and touch controls, stars, hearts, hazards, checkpoint recovery, a fall zone, a Learning Gate, and a locked finish.
- Add separate grade 1 and grade 5 typed math banks with at least 20 questions each, deterministic non-repeating selection, supportive retry feedback, and a three-correct-answer gate challenge.
- Add versioned, fault-tolerant local progress, persisted mute preference, and a parent-facing progress and confirmed-reset view.
- Add centralized generated audio hooks, accessibility accommodations, responsive layout, and a development-only animation/collision diagnostic.
- Add strict TypeScript, Vite, ESLint, Prettier, Vitest, Playwright, static deployment support, and complete project documentation.

## Capabilities

### New Capabilities

- `game-shell-and-navigation`: Loading, menu, character selection, help, pause, responsive controls, and completion navigation.
- `sunny-trail-platforming`: Configurable character movement, animation, collisions, stars, health, hazards, checkpoints, gate, exit, and completion.
- `learning-gate`: Typed grade-specific question content, selection, evaluation, accessible overlay interaction, retries, and gate unlocking.
- `local-progress-and-parent-view`: Versioned browser-only persistence, separate character metrics, skill summaries, mute state, parent display, and confirmed reset.
- `quality-and-diagnostics`: Development diagnostics, automated verification, accessibility requirements, static production output, and documentation.

### Modified Capabilities

None.

## Impact

- Adds a new self-contained Vite application under `ty-nova-learning-quest`.
- Runtime dependencies are limited to Phaser; development tooling includes TypeScript, Vite, Vitest, Playwright, ESLint, and Prettier.
- Uses only local approved character art and original procedural environment/audio assets.
- Stores non-identifying progress only in the current browser's `localStorage`; no network service, account, analytics, or backend is introduced.
