## ADDED Requirements

### Requirement: Separate level-specific banks

The application SHALL store at least 20 new Number Caverns questions for Nova and 20 for Ty outside scenes, with globally unique IDs, required level/character/grade/skill/difficulty metadata, and automatic validation.

#### Scenario: Global validation

- **WHEN** all Sunny Trail and Number Caverns banks are validated together
- **THEN** all 80 or more IDs are unique and every correct answer, choice set, level, character, grade, skill, and difficulty is valid

### Requirement: Nova number curriculum

Nova's Number Caverns bank SHALL provide concise grade-1 practice across counting within 120, sequences, two-digit comparisons, tens and ones, operations within 20, patterns, equality, and number word problems.

#### Scenario: Nova gate routing

- **WHEN** Nova activates the Number Gate
- **THEN** every session question belongs to Number Caverns, is tagged grade 1 and Nova, and avoids fifth-grade fraction or decimal arithmetic

### Requirement: Ty number curriculum

Ty's Number Caverns bank SHALL provide a balanced grade-5 mix of whole-number and decimal place value, decimal comparison/operations, fraction equivalence/comparison/compatible operations, whole-number multiplication of fractions, fractions as division, and manageable word problems.

#### Scenario: Ty gate routing

- **WHEN** Ty activates the Number Gate
- **THEN** every session question belongs to Number Caverns, is tagged grade 5 and Ty, and includes appropriate fraction/decimal concepts across the bank

### Requirement: Supportive Number Gate challenge

The Number Gate SHALL select three unique questions for the selected level and character, support seeded randomness, shuffle choices, allow unlimited retries, explain incorrect responses supportively, preserve health, and open after exactly three correct completions.

#### Scenario: Incorrect then correct

- **WHEN** the player selects an incorrect answer and later selects the correct answer
- **THEN** both attempts are recorded, only the correct choice advances the session, health is unchanged, and supportive reasoning remains available
