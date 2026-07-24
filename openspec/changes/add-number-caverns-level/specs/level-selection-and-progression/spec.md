## ADDED Requirements

### Requirement: Typed level registry

The application SHALL define Sunny Trail, Number Caverns, Wordwood Forest, Science Station, and Castle of Knowledge in ordered typed configuration containing identity, display, theme, collectible, question-bank, prerequisite, availability, checkpoint, gate, and exit metadata.

#### Scenario: Roadmap ordering

- **WHEN** level configuration is sorted for display
- **THEN** the five levels appear in roadmap order with only Sunny Trail and Number Caverns marked playable

### Requirement: Character-first multi-level navigation

The normal child flow SHALL proceed from main menu to character selection to level selection to the chosen implemented scene and SHALL retain the selected character when returning from a level.

#### Scenario: Return from a level

- **WHEN** a player returns to level selection from Sunny Trail or Number Caverns
- **THEN** the same character remains selected and updated per-level progress is displayed

### Requirement: Character-specific Number Caverns unlock

Number Caverns SHALL unlock for a character when that character has completed Sunny Trail and SHALL remain locked for the other character until their independent prerequisite is complete.

#### Scenario: Migrated completion unlocks

- **WHEN** existing saved data shows Nova completed Sunny Trail
- **THEN** Nova's Number Caverns card is playable without requiring another Sunny Trail run

#### Scenario: Supportive locked state

- **WHEN** the selected character has not completed Sunny Trail
- **THEN** Number Caverns is disabled and explains that finishing Sunny Trail opens the cave

### Requirement: Coming Soon levels

Wordwood Forest, Science Station, and Castle of Knowledge SHALL be visibly labeled “Coming Soon” and MUST NOT initiate navigation or gameplay.

#### Scenario: Future card interaction

- **WHEN** a player navigates the level-selection screen
- **THEN** each future card is visibly disabled and has no Play action

### Requirement: Guarded development unlock

Development and test builds SHALL support an explicit non-navigation unlock override, and production child-facing UI MUST NOT expose developer controls.

#### Scenario: Production menu

- **WHEN** the application runs in production mode
- **THEN** no force-unlock action or diagnostic control appears in menus
