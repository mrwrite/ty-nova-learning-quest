## ADDED Requirements

### Requirement: Typed grade-aligned banks

The application SHALL store at least 20 unique typed first-grade math questions for Nova and 20 unique typed fifth-grade math questions for Ty outside Phaser scenes, covering the requested skill scopes and documenting practical Tennessee standards references without claiming certification.

#### Scenario: Select character bank

- **WHEN** the Learning Gate opens for Nova or Ty
- **THEN** every presented question matches the selected character's grade and bank

### Requirement: Non-repeating testable selection

Question selection SHALL choose three unique questions per normal session, vary replay sessions, support injected seeded randomness, and shuffle answer ordering without a revealing fixed pattern.

#### Scenario: Seeded selection

- **WHEN** selection is run twice with the same bank and seed
- **THEN** it produces the same three unique questions and choice order

### Requirement: Supportive accessible challenge

The Learning Gate SHALL stop player movement and hazards, block passage, trap interaction in an accessible overlay, present large labeled answers, provide immediate supportive feedback and reasoning after an incorrect choice, and allow unlimited retries without health loss.

#### Scenario: Incorrect answer

- **WHEN** the player chooses an incorrect answer
- **THEN** the attempt is recorded, health is unchanged, encouraging feedback and the explanation appear, and the question is not counted complete

### Requirement: Three correct answers unlock progression

The Learning Gate SHALL require exactly three correctly completed questions before visibly opening the gate, resuming gameplay safely, and allowing finish entry.

#### Scenario: Complete challenge

- **WHEN** the player correctly completes the third unique question
- **THEN** the overlay announces success, the gate opens, and the finish becomes available
