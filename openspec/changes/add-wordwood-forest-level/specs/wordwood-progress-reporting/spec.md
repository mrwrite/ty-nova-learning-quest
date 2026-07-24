## ADDED Requirements

### Requirement: Versioned progress preserves prior levels

The progress service SHALL add Wordwood Forest records while preserving version-1 Sunny Trail data, version-2 Sunny Trail and Number Caverns data, mute preference, character separation, and safe recovery from malformed or inaccessible storage.

#### Scenario: Version 2 record migrates

- **WHEN** a valid version-2 record is parsed
- **THEN** all Sunny Trail and Number Caverns values remain and a safe default Wordwood record is added

#### Scenario: Version 1 record migrates

- **WHEN** a production-shaped version-1 record is parsed
- **THEN** Sunny Trail values remain, later levels receive safe defaults, and the result uses the current version

#### Scenario: One level is malformed

- **WHEN** one saved level contains unsupported values
- **THEN** that level is sanitized without erasing valid character, sibling-level, or mute data

### Requirement: Wordwood results remain independent

The game SHALL persist completion, best Word Leaves, sessions, attempts, correct answers, skills, last level, and timestamps independently by character and level.

#### Scenario: Ty completes Wordwood Forest

- **WHEN** Ty's completion is recorded
- **THEN** Ty's Wordwood record updates without changing Nova or either character's stars and crystals

### Requirement: Parent progress reports three levels

The parent view SHALL show each character's overall completed count and separate Sunny Trail, Number Caverns, and Wordwood Forest status, collectible, sessions, attempts, percentage when meaningful, skills, and recent activity.

#### Scenario: Wordwood has not started

- **WHEN** a character has no Wordwood activity
- **THEN** the view says Not started and does not show a misleading percentage

#### Scenario: Parent resets progress

- **WHEN** the parent chooses reset
- **THEN** a clear confirmation is required before all browser-local progress is erased
