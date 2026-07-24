## ADDED Requirements

### Requirement: Complete welcoming cavern level

Number Caverns SHALL provide a clear start, original readable cave environment, stone/stepped platforms, forgiving gaps, bridge, guidance, camera, safe bounds, midpoint checkpoint, Number Gate, locked bright exit chamber, and a four-to-six-minute intended child journey.

#### Scenario: Full level journey

- **WHEN** Ty or Nova traverses the configured route, activates the checkpoint, completes the Number Gate, and enters the exit
- **THEN** normal input locks, the approved celebration state plays, and a Number Caverns summary appears

### Requirement: Reusable moving platforms

The level SHALL include at least two configurable slow moving platforms with predictable paths that carry the player without crushing, trapping, or creating an unrecoverable respawn state.

#### Scenario: Moving platform cycle

- **WHEN** a moving platform reaches either configured endpoint
- **THEN** it reverses along the same visible path and continues its predictable cycle

### Requirement: Reusable crumbling platform

The level SHALL include a configurable platform that enters a clearly visible warning state, waits before falling, disables collision safely, and resets after a delay or respawn.

#### Scenario: Platform reset

- **WHEN** the crumbling platform finishes its fallen interval
- **THEN** it returns to its original position and stable collision state

### Requirement: Cave hazards and recovery

Number Caverns SHALL use deterministic child-appropriate pools, rolling stones, glow creatures, drips or vents that remove one heart through existing invulnerability/hurt behavior, while falls recover at the latest checkpoint and academic mistakes never change health.

#### Scenario: Hazard contact after checkpoint

- **WHEN** the player touches a cave hazard after activating the midpoint checkpoint
- **THEN** at most one heart is removed during the immunity window and fall/final-heart recovery returns to that checkpoint

### Requirement: Number crystals

The level SHALL contain at least 18 numbered crystals that disappear once, update a labeled Crystals counter, provide visual/audio feedback, reset on replay, appear in completion, and persist a best total separate from Sunny Trail stars.

#### Scenario: Fresh replay

- **WHEN** Number Caverns begins as a new run after a prior completion
- **THEN** all crystals reappear and the current counter starts at zero without erasing the saved best

### Requirement: Number Gate and exit

The solid Number Gate and exit SHALL remain locked until the selected character completes three correct level-specific questions, after which the gate visibly opens and a short final route becomes playable.

#### Scenario: Attempt exit early

- **WHEN** the player reaches the gate before challenge completion
- **THEN** movement pauses for the Number Gate and the finish cannot be entered
