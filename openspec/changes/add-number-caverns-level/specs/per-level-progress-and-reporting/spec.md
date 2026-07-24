## ADDED Requirements

### Requirement: Version-2 per-level progress

The storage service SHALL persist separate Sunny Trail and Number Caverns completion, best collectible, learning sessions, attempted/correct totals, skill results, and timestamps for each character, plus last level, last character, mute, and schema version.

#### Scenario: Distinct collectibles

- **WHEN** Ty records 15 Sunny Trail stars and 12 Number Caverns crystals
- **THEN** both best values remain independently available after refresh

### Requirement: Lossless version-1 migration

The parser SHALL explicitly migrate a valid current version-1 document into version 2 without losing Sunny Trail completion, stars, learning totals, skill results, timestamps, mute, or last selection.

#### Scenario: Existing production record

- **WHEN** a version-1 Ty record is parsed
- **THEN** every legacy metric appears under Ty's Sunny Trail record and Ty's Number Caverns record receives safe defaults

### Requirement: Defensive migration and separation

The storage service SHALL continue safely for first use, malformed/unsupported data, missing fields, or unavailable storage and SHALL never merge Ty and Nova or reset valid progress merely because the schema changes.

#### Scenario: Partially malformed version 2

- **WHEN** one level record contains unsupported values
- **THEN** that record is sanitized while valid sibling character and level records remain intact

### Requirement: Level-aware completion and unlock persistence

Completing either level SHALL update only that character and level's completion, best collectible, recent activity, and last level; Number Caverns unlock SHALL derive from that character's Sunny Trail completion.

#### Scenario: Nova-only unlock

- **WHEN** Nova completes Sunny Trail and Ty has not
- **THEN** only Nova can enter Number Caverns and neither character's other metrics are overwritten

### Requirement: Parent multi-level report

The parent view SHALL show each character's total completed levels, separate Sunny Trail stars and Number Caverns crystals, per-level status/sessions/attempts/percentages/skills, and recent level/date without showing misleading zero-attempt percentages or raw data.

#### Scenario: Unstarted Number Caverns

- **WHEN** a character has no Number Caverns activity
- **THEN** the report says “Not started,” labels crystals distinctly, and omits a correctness percentage

### Requirement: Confirmed browser-local reset

The existing parent reset SHALL clear the version-2 document only after confirmation while preserving the browser-local privacy notice and guarded test reset behavior.

#### Scenario: Cancel reset

- **WHEN** a parent cancels the reset confirmation
- **THEN** progress for both characters and both levels remains unchanged
