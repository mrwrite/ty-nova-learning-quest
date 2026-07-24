## ADDED Requirements

### Requirement: Wordwood Forest is a complete readable platforming level

The game SHALL provide an original, welcoming forest route with a safe clearing, root and branch platforms, forgiving gaps, hollow-tree passage, bridge, checkpoint, Word Gate, library-tree exit, camera tracking, safe boundaries, and fall recovery.

#### Scenario: Either character traverses the route

- **WHEN** Ty or Nova plays Wordwood Forest
- **THEN** the character can reach the Word Gate and exit using the existing movement configuration without precision-only jumps

### Requirement: Word Leaves are separate collectibles

Wordwood Forest SHALL contain at least 18 accessible language-themed Word Leaves that update a labeled counter, disappear on collection, reset on replay, appear in the summary, and save a per-character best total without changing stars or crystals.

#### Scenario: Player collects and completes

- **WHEN** a player collects Word Leaves and completes Wordwood Forest
- **THEN** the summary and saved Wordwood record contain the collected total while prior level collectible records remain unchanged

### Requirement: Forest platform behaviors are predictable and recoverable

The level SHALL contain at least two reusable forest-specific behaviors, including slow swaying branches and stateful bloom platforms, that communicate state without sound and reset safely after respawn.

#### Scenario: Player approaches a bloom platform

- **WHEN** the character enters its configured activation range
- **THEN** the platform visibly opens, becomes usable with adequate reaction time, and later resets without permanently blocking progress

#### Scenario: Player uses a swaying branch

- **WHEN** the character lands on the branch
- **THEN** it follows a slow predictable path, carries the character, and cannot crush or trap them

### Requirement: Forest damage and recovery reuse shared safety rules

The level SHALL use three hearts, readable child-friendly hazards, brief invulnerability, hurt feedback, midpoint checkpoint recovery, and safe fall/final-heart respawning.

#### Scenario: Player contacts a forest hazard

- **WHEN** a non-invulnerable character touches a seed pod, sap, vine, creature, acorn, gust, or shallow hazard
- **THEN** exactly one heart is removed and rapid repeated damage is prevented

#### Scenario: Player falls after checkpoint activation

- **WHEN** the character enters the fall zone after reaching the midpoint checkpoint
- **THEN** they return to that checkpoint with a valid route forward and current-run checkpoint progress intact

### Requirement: Completion celebrates and preserves roadmap truth

The level SHALL lock input, play the selected character's approved celebration state, save completion, show leaves and gate results, and offer replay, level selection, or main menu while Science Station remains Coming Soon.

#### Scenario: Player enters the open library-tree exit

- **WHEN** the Word Gate has been completed and the character enters the exit
- **THEN** the completion summary appears and no action implies Science Station is playable
