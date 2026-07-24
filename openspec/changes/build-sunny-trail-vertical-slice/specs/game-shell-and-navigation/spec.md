## ADDED Requirements

### Requirement: Complete child journey

The application SHALL provide title/menu, character selection, Sunny Trail entry, completion summary, replay, and return-home navigation without an account or backend.

#### Scenario: Start and finish a run

- **WHEN** a player selects Ty or Nova, completes Sunny Trail, and enters the unlocked finish
- **THEN** the selected character celebrates and a summary offers replay and main-menu actions

### Requirement: Input access

The application SHALL support keyboard, pointer, and touch navigation, with large labeled controls, visible focus, responsive landscape layout, and no physical-keyboard requirement.

#### Scenario: Touch play

- **WHEN** the viewport is narrow or touch capable
- **THEN** simultaneous left/right and jump controls plus pause are visible and prevent page scrolling

#### Scenario: Keyboard menus

- **WHEN** a player navigates interactive menus with Tab, Enter, and Space
- **THEN** focus is visible and every required menu action can be activated

### Requirement: Pause and lifecycle handling

The application SHALL pause gameplay on Escape, touch pause, or lost document visibility and SHALL offer resume, restart, mute, and main-menu actions.

#### Scenario: Tab loses focus

- **WHEN** the browser document becomes hidden during gameplay
- **THEN** physics and hazardous gameplay pause until an intentional safe resume

### Requirement: Help and display controls

The application SHALL explain desktop and touch controls and SHALL provide mute and fullscreen controls where fullscreen is supported.

#### Scenario: Open help

- **WHEN** the player opens Help from the main menu
- **THEN** labeled movement, jumping, pause, stars, hearts, checkpoint, and Learning Gate instructions are shown
