## ADDED Requirements

### Requirement: Development character diagnostic

Development mode SHALL provide a non-child-facing diagnostic capable of showing both characters' required states, horizontal flip, rendered scale, collision body size/offset, and ground alignment.

#### Scenario: Diagnostic query

- **WHEN** a developer opens the documented diagnostic in development mode
- **THEN** Ty and Nova animation/frame controls and visible body guides are available

### Requirement: Automated quality gates

The project SHALL configure and run strict type checking, ESLint, Prettier verification, Vitest, production building, and essential Playwright browser flows.

#### Scenario: Verification suite

- **WHEN** the documented verification commands run in a supported development environment
- **THEN** character/content/storage/domain tests and critical browser journeys complete successfully

### Requirement: Static responsive delivery

The application SHALL build into static browser files and remain usable at representative desktop, tablet, and mobile-landscape viewports with no remote runtime dependency.

#### Scenario: Production build

- **WHEN** the Vite production build completes and `dist/` is served statically
- **THEN** local assets load and the complete Sunny Trail flow is available

### Requirement: Accessible and motion-aware feedback

Essential information SHALL use text in addition to color, sound, or animation; controls SHALL have accessible names and visible focus; and reduced-motion preferences SHALL suppress nonessential motion where feasible.

#### Scenario: Muted reduced-motion play

- **WHEN** audio is muted and reduced motion is requested
- **THEN** instructions, damage, gate state, stars, and completion remain understandable and playable

### Requirement: Complete project documentation

The README SHALL document setup, running, build/static deployment, controls, architecture, private asset provenance and non-redistribution, manifest mapping, content and level extension, storage/migration, tests, accessibility, browser-only progress, grade alignment limits, and known limitations.

#### Scenario: New contributor setup

- **WHEN** a contributor follows the README from a clean checkout with the private runtime artwork present
- **THEN** they can install, run, test, build, and understand how to extend the game safely
