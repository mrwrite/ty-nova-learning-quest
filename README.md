# Ty & Nova’s Learning Quest

A static browser educational platform game built with Phaser 3, strict TypeScript, and Vite. Choose Ty or Nova, select an adventure, traverse an original side-scrolling level, collect treasures, activate a checkpoint, solve three grade-aligned questions, and reach the finish.

Implemented levels:

1. **Sunny Trail** — bright outdoor mathematics practice with 18 stars
2. **Number Caverns** — welcoming cave number practice with 18 numbered crystals
3. **Wordwood Forest** — enchanted forest language-arts practice with 18 Word Leaves

Science Station and Castle of Knowledge are visibly listed as Coming Soon and cannot be entered.

The game has no backend, accounts, analytics, tracking, ads, chat, payments, or remote runtime dependencies. Progress stays only in the current browser.

## Status and OpenSpec

- Completed foundation: `build-sunny-trail-vertical-slice`
- Completed Level 2 change: `add-number-caverns-level`
- Current Level 3 change: `add-wordwood-forest-level`
- Expected next change: `add-science-station-level`

Number Caverns normally unlocks separately for each character after that character completes Sunny Trail. Existing version-1 Sunny Trail saves migrate automatically and unlock the cave when appropriate.
Wordwood Forest unlocks separately after that character completes Number Caverns. Existing version-2 completion records unlock the forest automatically.

## Setup and commands

Requirements: Node.js 20+, npm 10+, and a current browser.

```powershell
cd C:\Users\aquin\source\repos\ty-nova-learning-quest
npm install
npm run dev
```

Vite normally serves `http://127.0.0.1:4173`.

```powershell
npm run typecheck     # strict TypeScript
npm run lint          # ESLint with zero warnings
npm run format        # write Prettier formatting
npm run format:check  # verify formatting
npm run test          # Vitest unit suite
npm run test:e2e      # Playwright desktop and mobile-landscape flows
npm run build         # type-check and create static dist/
npm run preview       # serve the production build
```

If Chromium is missing on a clean machine:

```powershell
npx playwright install chromium
```

## Static deployment

`npm run build` creates `dist/`. Upload its contents to any static host. Vite uses a relative asset base, so deployment can live below a domain path. No environment variables, API, server routing, or database are required.

After the local assets are loaded, gameplay, learning, saving, and parent progress have no network dependency.

## Game flow and progression

The normal flow is:

```text
Main Menu → Character Selection → Level Selection → Selected Level
```

Level selection shows completion and best collectibles for the selected character:

- Sunny Trail is always available.
- Number Caverns unlocks when that character completes Sunny Trail.
- Wordwood Forest unlocks when that character completes Number Caverns.
- Ty and Nova unlock independently.
- Science Station and Castle of Knowledge remain disabled Coming Soon cards.

Returning from gameplay or a summary preserves the selected character and refreshes level progress. Development/test builds can use `?unlock=all`; this override has no production menu control.

## Controls

### Desktop

- Move: Left/Right Arrow or A/D
- Jump: Up Arrow, W, or Space
- Double jump: release and press a jump control again while airborne
- Pause: Escape

### Touch

Large Left, Right, Jump, and Pause targets appear on touch-capable or narrow screens. Direction and jump use independent pointer state, so movement and jumping work simultaneously. Tap Jump again while airborne to double jump. Controls prevent page scrolling and text selection and respect safe-area insets.

Menus, level cards, question answers, help, pause, completion, and parent progress support keyboard, pointer, and touch. Fullscreen is offered where supported.

## Level 1 — Sunny Trail

- 6,400-pixel original procedural outdoor route
- Grass/trail platforms, forgiving gaps, logs, puddles, and patrolling critters
- 18 stars, three hearts, midpoint checkpoint, Learning Gate, locked exit, and celebration
- Grade-1 Nova and grade-5 Ty Sunny Trail banks with 20 questions each

Sunny Trail remains the prerequisite and regression baseline for later levels.

## Level 2 — Number Caverns

Number Caverns is an original 7,200-pixel deep-blue and violet environment designed to be mysterious but bright and readable rather than frightening.

It includes:

- Stone and stepped platforms with forgiving gaps
- A labeled wooden bridge section
- Two slow predictable moving platforms: one horizontal and one vertical
- One labeled crumbling stone with a warning phase, fall interval, and automatic/respawn reset
- 18 cyan number crystals with visible numerals and a labeled Crystals counter
- Deterministic pools, crystal vents, and gently patrolling glow bugs
- Three hearts using shared damage, knockback, and invulnerability
- A midpoint crystal checkpoint and fall/final-heart recovery
- A solid Number Gate, locked bright exit chamber, celebration, and level-specific summary
- Replay, Level Select, and Main Menu completion actions

Moving platform endpoints, axes, and speeds are configured in `src/content/levels/numberCaverns.ts`. The pure helpers in `src/game/systems/platformBehaviors.ts` govern bounds and the reusable `stable → warning → fallen → resetting` crumbling lifecycle. Moving platforms reset to safe starting positions on recovery.

The Number Gate pauses physics and blocks passage. It selects three unique level/character questions, shuffles choices, permits unlimited supportive retries, explains incorrect responses, never changes health for academic mistakes, and opens only after three correct completions.

## Level 3 — Wordwood Forest

Wordwood Forest is an original 7,500-pixel warm green and teal environment focused on words, reading, and language. It includes:

- A safe clearing, tree-root route, branch platforms, forgiving gaps, wooden bridge, and labeled hollow-tree passage
- Two slow predictable swaying branch platforms that carry the player and reset after recovery
- Two proximity-triggered bloom platforms with clear dormant, opening, ready, and resetting states
- 18 gold Word Leaves labeled with letters or a short reading word
- Deterministic mud, thorn vines, rolling seed pods, and clearly cycling falling acorns
- Shared three-heart damage, invulnerability, midpoint checkpoint, fall recovery, and final-heart recovery
- A solid Word Gate, locked library-tree exit, approved celebration animation, and level-specific summary
- Replay, Level Select, and Main Menu completion actions while Science Station remains Coming Soon

Swaying branch endpoints and bloom positions are configured in `src/content/levels/wordwoodForest.ts`. `BloomPlatformState` in `src/game/systems/platformBehaviors.ts` provides a pure, tested lifecycle. Both mechanics reset on respawn; reduced-motion mode shortens branch travel and slows the bloom transition.

The Word Gate reuses the semantic DOM learning overlay. It supports optional separately rendered reading passages, level/character question routing, shuffled choices, unlimited supportive retries, explanations, native focus, scrolling where needed, and three-correct-answer completion without academic health penalties.

## Character behavior and artwork

Nova has slightly slower movement with wider coyote-time and jump-buffer windows. Ty is subtly faster. Both have one configurable mid-air jump and share `PlayerController`, input, health, checkpoint, animation, and recovery code.

Runtime sheets and the machine-readable manifest are in `public/assets/characters/`; source-package notes and the approved illustrated reference sheet are under `docs/character-assets/`.

Each 1536×1024 sheet contains a 4×2 grid of 384×512 frames:

| Index | State        |
| ----: | ------------ |
|     0 | Idle         |
|     1 | Run contact  |
|     2 | Run passing  |
|     3 | Run airborne |
|     4 | Jump rising  |
|     5 | Falling      |
|     6 | Hurt/recoil  |
|     7 | Celebration  |

Run uses `[1, 2, 3, 2]` at 10 fps; other states use one supplied frame. Source art faces right and left movement uses `flipX`. Collision bodies are sized/offset separately from transparent padding so standing feet align with platforms.

Ty and Nova’s artwork is private, project-specific approved illustrated artwork and must not be redistributed separately. Original family photographs are not game assets and must never be committed. The repository contains approved illustrations, not original family photographs. The original parent-workspace archive is not modified by installation or builds.

## Architecture

```text
src/
  game/
    config/       Phaser, characters, and five-level registry
    entities/     Shared PlayerController
    scenes/       Boot, three playable levels, development diagnostic
    systems/      Input, health/checkpoint, collectibles, cave/forest platform behavior
  content/
    levels/       Declarative Sunny Trail, Number Caverns, and Wordwood layouts
    questions/    Separate level/character question banks
  services/      Audio, typed event bridge, seeded question selection, runtime
  storage/       Version-3 progress parser, migrations, calculations, persistence
  types/         Character, level, run, and curriculum contracts
  utils/         Seeded randomness and shuffling
tests/
  unit/           Config/content/platform/storage/domain tests
  e2e/            Multi-level desktop and touch-mobile journeys
```

Phaser owns real-time physics, animation, collision, camera, and procedural rendering. Semantic DOM owns accessible menus, level selection, learning overlays, pause, completion, parent progress, and touch controls. The typed event bus bridges them.

`src/game/config/levels.ts` is the single source for level identity, order, display, scene, availability, subject, collectible, question bank, prerequisite, environment, checkpoint, gate, and exit metadata. `ProgressStorage` is the only direct `localStorage` boundary.

## Questions and curriculum

Every `Question` includes:

- globally unique `id`
- `levelId`
- `characterId` and `grade`
- `subject`, `skill`, and `difficulty`
- optional separate `passage` for concise reading content
- `prompt`
- four distinct `choices`
- `correctAnswer`
- supportive `explanation`
- optional `standardsReference`

Totals:

- Nova Sunny Trail: 20 grade-1 questions
- Ty Sunny Trail: 20 grade-5 questions
- Nova Number Caverns: 20 new grade-1 questions
- Ty Number Caverns: 20 new grade-5 questions
- Nova Wordwood Forest: 20 new grade-1 language-arts questions
- Ty Wordwood Forest: 20 new grade-5 language-arts questions

The game contains 120 globally unique questions.

Nova’s cave bank covers counting forward/backward within 120, missing sequences, two-digit comparison, tens/ones, operations within 20, patterns, equality, and concise word problems.

Ty’s cave bank balances whole-number place value, decimals through thousandths, decimal comparison and operations, fraction equivalence/comparison/compatible operations, multiplying fractions by whole numbers, fractions as division, and manageable word problems.

Nova’s Wordwood bank covers beginning and ending sounds, short vowels, consonant blends, rhyming, high-frequency words, familiar meanings, nouns, verbs, plurals, capitalization, punctuation, sentence order/completion, and direct comprehension.

Ty’s Wordwood bank balances vocabulary in context, prefixes, suffixes, roots, synonyms, antonyms, multiple-meaning words, main idea, details, inference, theme, cause/effect, structure, figurative language, agreement, tense, revision, fragments/run-ons, and editing.

All Wordwood passages and examples are original project content. Additions must be original or safely public-domain, short enough for the learning overlay, and stored in the question bank rather than a Phaser scene.

Tennessee grade-level expectations are a practical reference. Content is grade-aligned practice, not formal certification, endorsement, assessment, or complete curriculum coverage.

### Add level-specific questions

1. Add entries under the correct level and character folder in `src/content/questions/`.
2. Use the exact `levelId`, character, and grade.
3. Give each question a globally unique stable ID, skill, difficulty, four distinct choices, exact answer, and short explanation.
4. Register a new bank in `src/content/questions/index.ts`.
5. Run `npm test` to validate all banks together, global uniqueness, routing, deterministic selection, and choices.

### Add a character-specific bank

Extend `CharacterId`/`CharacterConfig`, integrate approved local artwork using the existing manifest conventions, add typed banks for each implemented level, update storage defaults/migration, and extend tests. Do not duplicate controller or scene code.

## Add a level

1. Start a new OpenSpec change.
2. Add typed metadata to `src/game/config/levels.ts`.
3. Create declarative geometry/content under `src/content/levels/`.
4. Reuse player, input, health, checkpoint, audio, collectibles, event, storage, and DOM challenge boundaries.
5. Add a scene only for level-specific orchestration and mechanics.
6. Add level/character question banks and register them.
7. Extend versioned progress records/migration if the schema changes.
8. Add unit and critical Playwright coverage plus required viewport inspection.

The next planned change is `add-science-station-level`; it is intentionally not implemented here.

## Local progress schema and migration

Storage key: `ty-nova-learning-quest.progress`

Version 3 stores:

- schema version, last selected character, and mute preference
- separate Ty and Nova records:
  - last played level and latest timestamp
  - Sunny Trail record
  - Number Caverns record
  - Wordwood Forest record
- each level record contains:
  - completion
  - best collectible total
  - learning sessions
  - attempted/correct totals
  - per-skill attempted/correct totals
  - last-played timestamp

`parseProgress` treats storage as unknown data. It explicitly detects the production version-1 shape and maps every Sunny Trail value into version 3 while defaulting later levels. It explicitly migrates version-2 Sunny Trail and Number Caverns records without loss and adds a safe Wordwood record. Version-3 levels are sanitized independently so one malformed record does not erase a valid sibling level, character selection, or mute setting. Blocked storage falls back to in-memory play.

Unlocking derives from prerequisite completion: Sunny Trail opens Number Caverns, and Number Caverns opens Wordwood Forest for the same character. The parent view shows all three levels separately, distinguishes stars, crystals, and Word Leaves, omits misleading percentages when there are no attempts, and shows recent activity. Reset remains visually separated and requires confirmation.

No names, photos, birth dates, precise ages, addresses, locations, contact data, device identifiers, or behavioral analytics are collected or transmitted.

## Testing

Vitest covers:

- Character configuration, double jump configuration, and ground baseline
- Five-level order, three-level availability, Coming Soon behavior, and separate unlock rules
- 120 globally unique valid questions, subject validation, passages, and level/character/grade routing
- Seeded no-duplicate selection and answer evaluation
- Health, invulnerability, and checkpoint state
- Number Caverns geometry, 18 crystal placements, collection/replay reset
- Moving-platform bounds and crumbling warning/fall/reset state
- Wordwood geometry, 18 leaves, two branches, two blooms, and deterministic hazards
- Bloom opening/ready/reset state and branch bounds
- Explicit version-1 and realistic version-2 migration fixtures, malformed recovery, and blocked storage
- Separate character/level completion, collectibles, percentages, skills, and completed-level counts

Playwright covers:

1. Existing Sunny Trail and Number Caverns regression flows
2. Wordwood locked before Number Caverns and unlocked by real completion
3. Independent Ty and Nova prerequisites
4. Nova grade-1 Word Gate, supportive retry, completion, and refresh persistence
5. Ty grade-5 Word Gate and separate character progress
6. Separate stars, crystals, and Word Leaves in parent reporting
7. Science Station and Castle of Knowledge Coming Soon behavior
8. Touch-enabled 844×390 Wordwood entry, controls, and Word Gate

Test helpers are available only under Vite test mode and an explicit E2E query. The optional development/test `?unlock=all` override is not present in production navigation.

## Accessibility

- Semantic headings, cards, buttons, dialogs, descriptions, and status regions
- Keyboard, pointer, and touch navigation with visible focus
- Large touch targets and simultaneous movement/jump pointers
- Text labels for hearts, collectibles, checkpoints, gates, hazards, warnings, sound, and progress
- Bright platform edges and amber text guidance against the cavern palette
- Number numerals on crystals rather than color/glow alone
- Letters/word labels on Word Leaves and text labels for branch, bloom, bridge, hollow tree, checkpoint, gate, and exit guidance
- Text toast plus tint warning for the crumbling platform
- Visible bloom states, acorn reset cycles, and reduced branch travel without requiring sound
- Mute-independent gameplay and persistent generated-audio preference
- Reduced-motion CSS plus a longer/static crumble warning window
- Pause on document hiding and intentional safe resume
- Landscape safe areas and a non-blocking portrait suggestion

Canvas platforming is visual and directional; all learning and navigation UI retains native DOM accessibility.

## Development diagnostic

In development:

```text
http://127.0.0.1:4173/?diagnostic
```

The guarded diagnostic shows both approved characters across frames 0–7, flip behavior, scale, ground alignment, and scaled physics-body dimensions/offsets. It is not linked from child-facing navigation and stops outside development mode.

## Assets and provenance

- Characters: private approved project-specific illustrated sheets from `ty-nova-codex-character-assets.zip`
- Sunny Trail: original procedural Phaser geometry
- Number Caverns: original procedural cavern, stone, bridge, lantern, crystal, pool, vent, glow-bug, gate, and exit geometry
- Wordwood Forest: original procedural canopy, roots, leaves, branch, bloom, bridge, hollow tree, seed pod, mud, thorn, acorn, gate, and library-tree geometry
- Audio: original Web Audio oscillator cues generated locally at runtime
- UI: original responsive HTML/CSS

No third-party game art, music, sound effects, protected layouts, branded clothing, or remote asset downloads are used.

## Known limitations

- All three environments use coherent original procedural placeholder art pending a later production-art pass.
- Number Caverns pacing, moving-platform speed, and crumble warning need broader child play-testing to confirm the four-to-six-minute target.
- Wordwood pacing, branch speed, bloom timing, and language difficulty need broader child play-testing to confirm the four-to-six-minute target.
- Character sheets contain the supplied MVP frame count rather than extended in-between animation.
- Offline use after first load depends on the current page/browser cache; no service worker or PWA install flow is included.
- Phaser remains one static bundle, producing a non-failing Vite chunk-size advisory.
