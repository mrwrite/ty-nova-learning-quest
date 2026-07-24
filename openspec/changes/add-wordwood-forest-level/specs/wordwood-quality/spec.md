## ADDED Requirements

### Requirement: Wordwood is accessible across supported input and viewports

The implementation SHALL preserve keyboard, mouse, touch, simultaneous touch movement/jump, focus visibility, labeled controls, contrast, mute, reduced motion, focus-loss pause, safe resumption, and fullscreen support.

#### Scenario: Mobile landscape player reaches the Word Gate

- **WHEN** the game runs at 844 by 390 with touch enabled
- **THEN** controls do not obscure essential gameplay and the Word Gate overlay remains operable

#### Scenario: Longer Ty content is shown

- **WHEN** a fifth-grade passage question appears on a supported screen
- **THEN** passage, prompt, answers, feedback, and intended controls remain readable and reachable

### Requirement: Automated regression covers all three levels

The repository SHALL retain existing tests and add unit and Playwright coverage for configuration, unlocks, questions, mechanics, collectibles, migration, reporting, gate retry/completion, persistence, separation, and mobile access.

#### Scenario: Required verification runs

- **WHEN** the completed change is verified
- **THEN** formatting, types, lint, unit tests, production build, essential Playwright flows, and strict OpenSpec validation succeed or an exact environment-only limitation is recorded

### Requirement: Documentation and evidence are current

The README SHALL document Wordwood gameplay, language content, progression, configuration, migration, reporting, tests, accessibility, provenance, limitations, and extension guidance, and the change SHALL include a final verification record.

#### Scenario: Change is ready for handoff

- **WHEN** implementation and verification finish
- **THEN** tasks match verified work and `verification.md` records commands, results, totals, viewports, limitations, deferred work, and the recommended next change
