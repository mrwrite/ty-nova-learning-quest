## ADDED Requirements

### Requirement: Configured playable characters

The game SHALL load the approved Ty and Nova sprite sheets using supplied metadata and SHALL drive shared movement with typed per-character grade, speed, acceleration, drag, jump, coyote, buffer, collision, animation, and question-bank values.

#### Scenario: Character movement differences

- **WHEN** Ty and Nova are selected in separate runs
- **THEN** Ty is subtly faster while Nova has wider coyote and jump-buffer timing, and both can complete the same layout

### Requirement: Stable movement and animation

The player SHALL accelerate, decelerate, fall under gravity, collide with platforms, use variable-height jump, one configurable mid-air jump, coyote time, and jump buffering, and display stable idle, run, jump, fall, hurt, and celebration states.

#### Scenario: Double jump

- **WHEN** the player presses a jump control, releases it, and presses jump again while airborne
- **THEN** the character performs one additional upward jump before landing

#### Scenario: Face left

- **WHEN** the player moves left
- **THEN** the approved right-facing sprite is flipped horizontally without stretching or replacing its artwork

### Requirement: Sunny Trail layout

Sunny Trail SHALL include a safe start and finish, grass/trail platforms, forgiving gaps, logs, puddles, patrolling hazards, at least 15 stars, world bounds, guidance, camera follow, one midpoint checkpoint, one Learning Gate, and one initially locked exit.

#### Scenario: Gate remains locked

- **WHEN** the player reaches the end before earning three correct gate answers
- **THEN** the solid closed gate and locked finish prevent level completion

### Requirement: Health and recovery

The run SHALL begin with three hearts, briefly protect and visibly react after damage, apply readable knockback, recover falls at the latest checkpoint, and preserve an activated checkpoint through health loss.

#### Scenario: Fall after checkpoint

- **WHEN** the player activates the midpoint checkpoint and later enters the fall zone
- **THEN** one heart is removed and the player safely respawns at that checkpoint

#### Scenario: Hearts reach zero

- **WHEN** damage removes the final heart
- **THEN** the run recovers with three hearts at the latest checkpoint rather than losing checkpoint activation

### Requirement: Collectible feedback

The level SHALL provide at least 15 collectible stars that disappear, update a visible counter, provide non-audio-dependent feedback, reset on replay, and contribute to per-character best results.

#### Scenario: Collect a star

- **WHEN** the player overlaps an uncollected star
- **THEN** it disappears, the current counter increments exactly once, and visual feedback appears
