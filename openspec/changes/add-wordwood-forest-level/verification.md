# Verification Record

## Baseline

Date: 2026-07-23

The pre-change baseline was run from:

`C:\Users\aquin\source\repos\ty-nova-learning-quest`

| Command                                                       | Baseline result                                                                                                                     |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `npm run format:check`                                        | Passed.                                                                                                                             |
| `npm run typecheck`                                           | Passed.                                                                                                                             |
| `npm run lint`                                                | Passed with zero warnings.                                                                                                          |
| `npm run test`                                                | Passed: 8 files and 26 tests.                                                                                                       |
| `npm run build`                                               | Passed: Vite transformed 34 modules.                                                                                                |
| `npm run test:e2e`                                            | Passed after resolving the environment conflict: 4 applicable tests passed and 4 project-specific viewport duplicates were skipped. |
| `openspec validate build-sunny-trail-vertical-slice --strict` | Passed.                                                                                                                             |
| `openspec validate add-number-caverns-level --strict`         | Passed.                                                                                                                             |

The first baseline Playwright attempt could not start because port 4173 was
held by a Vite process from the earlier project session. The listener was
identified as this project's `vite.js` process, stopped, and the unchanged
suite was rerun successfully. This was an environment-only conflict, not an
application failure.

## Final required verification

| Command                                                | Final result                                                                                             |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `npm run format:check`                                 | Passed. Prettier reported that all matched files use Prettier code style.                                |
| `npm run typecheck`                                    | Passed. The strict TypeScript project build completed without errors.                                    |
| `npm run lint`                                         | Passed with zero ESLint warnings or errors.                                                              |
| `npm run test`                                         | Passed: 9 test files and 36 tests.                                                                       |
| `npm run build`                                        | Passed. Vite transformed 38 modules and generated the static `dist/` output.                             |
| `npm run test:e2e`                                     | Passed: 5 applicable tests passed and 5 project-specific viewport duplicates were intentionally skipped. |
| `openspec validate add-wordwood-forest-level --strict` | Passed: `Change 'add-wordwood-forest-level' is valid`.                                                   |

The production build emitted Vite's non-failing advisory that the primary
Phaser bundle is larger than 500 kB. The build completed successfully, and no
new runtime dependency was added.

## Automated coverage

Vitest verified:

- five-level ordering, three implemented levels, Coming Soon behavior, and
  character-specific unlocks
- 120 globally unique valid questions, grade/level/subject routing, optional
  passages, deterministic selection, no-duplicate sessions, and answer
  evaluation
- character configuration, double jump, body baseline, health,
  invulnerability, and checkpoint state
- 18 Number Caverns crystals and 18 Wordwood Word Leaves
- moving/crumbling cave mechanics, swaying branch bounds, and bloom
  opening/ready/reset state
- explicit production-shaped version-1 and realistic version-2 migrations
- version-3 parsing, malformed recovery, blocked storage, character/level
  separation, percentages, skills, completion counts, and separate
  collectibles

Playwright verified:

- Sunny Trail and Number Caverns regression flows
- Wordwood locked before Number Caverns completion
- real prerequisite completion unlocking Wordwood for one character only
- noninteractive Science Station and Castle of Knowledge cards
- Nova's first-grade Word Gate, supportive incorrect-answer retry, completion,
  parent reporting, and refresh persistence
- Ty's fifth-grade Word Gate, completion, and separation from Nova
- level-specific stars, crystals, and Word Leaves labels
- touch-enabled mobile-landscape entry, controls, and Word Gate access

## Visual and functional inspection

The following sizes were inspected:

- 1440 by 900 desktop
- 1024 by 768 tablet landscape
- 844 by 390 touch-enabled mobile landscape

The inspection covered:

- Wordwood locked and development-unlocked level cards
- horizontal level-card access and Coming Soon cards at constrained widths
- forest contrast, foreground/background separation, collectible labels, and
  character scale
- swaying branch travel and player landing
- bloom dormant/open/ready signaling
- bridge, hollow-tree passage, hazards, checkpoint, Word Gate, and
  library-tree guidance
- labeled hearts and Word Leaf HUD
- Ty's longer original passage layout
- Nova's concise grade-1 prompt
- completion summary and all three actions
- three-level parent progress layout
- mobile touch-control placement and simultaneous-control space

Visual inspection found and corrected two presentation issues:

1. The mobile-landscape Word Gate initially clipped the lower answer row. A
   compact landscape layout and modal scrolling now keep all answers reachable.
2. A branch guidance label overlapped the moving platform. It was moved above
   the traversal space.

## Verified content totals

- Nova Wordwood Forest bank: 20 new first-grade language-arts questions
- Ty Wordwood Forest bank: 20 new fifth-grade language-arts questions
- Whole-game question total: 120 globally unique questions
- Wordwood collectibles: 18 Word Leaves
- Swaying branch platforms: 2
- Bloom platforms: 2
- Midpoint checkpoints: 1
- Word Gates: 1

All Wordwood passages and examples are original project content.

## Character assets

The supplied approved Ty and Nova sprite sheets, manifest-driven animation
mapping, scaling, horizontal flipping, and independent collision bodies are
reused without modification. No character artwork was redrawn or replaced,
and no original family photograph was added.

## Remaining limitations

- Wordwood uses original procedural placeholder environment artwork pending a
  future production-art pass.
- Four-to-six-minute pacing, branch speed, bloom timing, and curriculum
  difficulty still benefit from broader child playtesting.
- Offline use after initial load relies on the browser cache because the
  project does not yet include a service worker.
- Phaser remains in the main static bundle and produces the documented
  non-failing Vite size advisory.

## Deferred work

Science Station and Castle of Knowledge remain noninteractive Coming Soon
roadmap cards. No Level 4 gameplay is included in this change.

The recommended next OpenSpec change is:

`add-science-station-level`
