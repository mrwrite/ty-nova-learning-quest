## ADDED Requirements

### Requirement: Defensive versioned persistence

The application SHALL access a versioned typed localStorage document only through a storage service and SHALL safely handle first use, unavailable storage, missing/malformed data, unsupported values, and known older versions.

#### Scenario: Malformed saved value

- **WHEN** the configured storage key contains malformed or unsupported data
- **THEN** the application starts with sanitized defaults and does not crash

### Requirement: Separate anonymous progress

The service SHALL separately persist each character's Sunny Trail completion, best stars, gate sessions, attempted/correct totals, per-skill results, and last-played timestamp, plus last selection, mute preference, and schema version.

#### Scenario: Ty and Nova records

- **WHEN** Ty and Nova complete different runs
- **THEN** each character retains independent completion and academic aggregates after refresh

### Requirement: Parent progress view

The main menu SHALL link to a concise parent view showing each character's completion, best stars, sessions, attempted total, correct percentage, practiced skills, per-skill results when available, last played date, and a browser-only storage notice.

#### Scenario: Read progress

- **WHEN** a parent opens Progress
- **THEN** readable separate Ty and Nova summaries appear without raw JSON, diagnostics, or personal information

### Requirement: Confirmed reset

The parent view SHALL isolate progress reset as a destructive action and SHALL require explicit confirmation before erasing progress while retaining a development-only reset hook outside normal child navigation.

#### Scenario: Cancel reset

- **WHEN** a parent opens reset confirmation and cancels
- **THEN** all saved progress remains unchanged

### Requirement: Privacy boundary

The application MUST NOT collect or transmit names, photographs, birth dates, locations, contact details, device identifiers, behavioral analytics, or any data outside the current browser.

#### Scenario: Offline run

- **WHEN** already-loaded game assets are available and the network is unavailable
- **THEN** gameplay, learning, saving, and parent progress remain functional
