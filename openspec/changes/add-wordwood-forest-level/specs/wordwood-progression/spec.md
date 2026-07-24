## ADDED Requirements

### Requirement: Three implemented levels appear in roadmap order

The game SHALL present Sunny Trail, Number Caverns, and Wordwood Forest as playable roadmap positions one through three, followed by noninteractive Coming Soon cards for Science Station and Castle of Knowledge.

#### Scenario: Player opens level selection

- **WHEN** a character reaches level selection
- **THEN** all five roadmap cards appear in order and only the first three can become playable

### Requirement: Wordwood unlock is character-specific

The game SHALL unlock Wordwood Forest for a character when that same character has completed Number Caverns.

#### Scenario: Nova completes Number Caverns

- **WHEN** Nova's Number Caverns completion is saved and Ty's is not
- **THEN** Nova can play Wordwood Forest and Ty still sees its supportive prerequisite message

#### Scenario: Existing completion is loaded

- **WHEN** a saved record already marks Number Caverns complete for the selected character
- **THEN** Wordwood Forest is unlocked without requiring a replay

### Requirement: Development unlocking remains guarded

The game SHALL provide a development/test-only way to unlock implemented levels without exposing that control in production navigation.

#### Scenario: Normal production menu opens

- **WHEN** the application runs without a development or test guard
- **THEN** no developer unlock action appears
