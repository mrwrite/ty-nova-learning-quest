## Why

The existing roadmap stops after two mathematics adventures. Wordwood Forest adds the first reading and language-arts level while proving that the shared level, question, progress, and reporting architecture can support a third independently unlocked adventure without regressing Sunny Trail or Number Caverns.

## What Changes

- Make Wordwood Forest the third playable level, unlocked independently for each character after Number Caverns completion.
- Add an original, readable forest route with Word Leaves, hazards, checkpoint recovery, a bridge, hollow-tree passage, swaying branches, bloom platforms, a Word Gate, library-tree exit, and completion flow.
- Add separate banks of at least 20 first-grade language-arts questions for Nova and 20 fifth-grade language-arts questions for Ty.
- Extend typed level and question configuration for language arts and optional short passages.
- Extend browser-local progress, parent reporting, test helpers, and migration handling to preserve version-1 and version-2 records while adding Wordwood Forest.
- Add unit, Playwright, responsive-browser, accessibility, documentation, and verification evidence for all three implemented levels.
- Keep Science Station and Castle of Knowledge noninteractive and marked Coming Soon.

## Capabilities

### New Capabilities

- `wordwood-progression`: Third-level availability, character-specific unlocking, level selection, and Coming Soon behavior.
- `wordwood-gameplay`: Complete Wordwood Forest platforming, collectibles, forest mechanics, hazards, recovery, Word Gate, exit, and completion.
- `wordwood-learning`: Level- and character-specific language-arts banks, validation, selection, retry, feedback, and gate completion.
- `wordwood-progress-reporting`: Browser-local Wordwood progress, backward-compatible parsing, separate collectibles, and parent summaries.
- `wordwood-quality`: Accessibility, responsive layouts, regression coverage, browser inspection, documentation, and verification evidence.

### Modified Capabilities

None. The prior changes remain complete historical records; this change adds new capability contracts for the third level.

## Impact

The change affects the typed level/question contracts, level registry, progress parser/defaults, parent view, DOM learning overlay, runtime scene registry, test helpers, shared audio and platform behavior utilities, curriculum content, tests, README, and OpenSpec documentation. It adds no backend, network service, account system, tracking, remote asset, or unnecessary runtime dependency. Approved Ty and Nova artwork remains unchanged.
